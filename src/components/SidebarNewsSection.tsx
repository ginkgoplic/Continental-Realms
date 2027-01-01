import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import type { SidebarNewsItem } from '../types';
import { isSafeHttpUrl } from '../utils/wikiLinkResolver';

interface SidebarNewsSectionProps {
  news: SidebarNewsItem[];
  editMode: boolean;
  onChangeNews?: (next: SidebarNewsItem[]) => void;
  fallbackContextName?: string;
}

function resolveEmbedVideoUrl(rawUrl: string): { kind: 'iframe' | 'video'; src: string } | null {
  if (!isSafeHttpUrl(rawUrl)) return null;
  try {
    const u = new URL(rawUrl.trim());
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (id) return { kind: 'iframe', src: `https://www.youtube.com/embed/${encodeURIComponent(id)}` };
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (u.pathname.startsWith('/embed/')) {
        return { kind: 'iframe', src: u.toString() };
      }
      const v = u.searchParams.get('v');
      if (v) return { kind: 'iframe', src: `https://www.youtube.com/embed/${encodeURIComponent(v)}` };
      if (u.pathname.startsWith('/shorts/')) {
        const id = u.pathname.split('/')[2];
        if (id) return { kind: 'iframe', src: `https://www.youtube.com/embed/${encodeURIComponent(id)}` };
      }
    }
    if (host === 'vimeo.com') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (/^\d+$/.test(id)) {
        return { kind: 'iframe', src: `https://player.vimeo.com/video/${id}` };
      }
    }
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(u.pathname)) {
      return { kind: 'video', src: u.toString() };
    }
  } catch {
    return null;
  }
  return null;
}

export function SidebarNewsSection({
  news,
  editMode,
  onChangeNews,
  fallbackContextName,
}: SidebarNewsSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftCard, setDraftCard] = useState<SidebarNewsItem | null>(null);

  const commitCard = (card: SidebarNewsItem, isNew = false) => {
    if (!onChangeNews) return;
    if (isNew) {
      onChangeNews([card, ...news]);
    } else {
      onChangeNews(news.map((item) => (item.id === card.id ? card : item)));
    }
    setEditingId(null);
    setDraftCard(null);
  };

  const handleStartNew = () => {
    const newId = `news-${Date.now()}`;
    const blank: SidebarNewsItem = {
      id: newId,
      headline: '',
      date: new Date().toISOString().slice(0, 10),
      source: '',
      summary: '',
      url: '',
      imageUrl: '',
      videoUrl: '',
    };
    setEditingId('__new__');
    setDraftCard(blank);
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    if (!onChangeNews) return;
    const target = index + delta;
    if (target < 0 || target >= news.length) return;
    const next = [...news];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    onChangeNews(next);
  };

  const removeItem = (id: string) => {
    if (!onChangeNews) return;
    onChangeNews(news.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setDraftCard(null);
    }
  };

  return (
    <section
      aria-label="News"
      className="pt-4 border-t border-[#D6CCBC] space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-[#1A1816]">News</h2>
        {editMode && onChangeNews && editingId !== '__new__' && (
          <button
            type="button"
            onClick={handleStartNew}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#4B2E6B]/30 bg-[#FAF8F4] hover:bg-[#EFEAE1] text-[11px] font-medium text-[#4B2E6B] cursor-pointer"
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>Add story</span>
          </button>
        )}
      </div>

      {editMode && editingId === '__new__' && draftCard && (
        <NewsCardEditor
          card={draftCard}
          isNew
          onSave={(c) => commitCard(c, true)}
          onCancel={() => {
            setEditingId(null);
            setDraftCard(null);
          }}
        />
      )}

      {news.length === 0 ? (
        <p className="text-xs text-[#6A6158] leading-relaxed">
          {editMode
            ? `No news stories pinned yet for ${fallbackContextName || 'this article'}. Add a story above or use the Gemini Assistant to find recent coverage.`
            : `No recent dispatches pinned for ${fallbackContextName || 'this article'}.`}
        </p>
      ) : (
        <div className="space-y-4">
          {news.map((item, idx) => {
            const isEditing = editMode && editingId === item.id && draftCard;
            if (isEditing && draftCard) {
              return (
                <NewsCardEditor
                  key={item.id}
                  card={draftCard}
                  isNew={false}
                  onSave={(c) => commitCard(c, false)}
                  onCancel={() => {
                    setEditingId(null);
                    setDraftCard(null);
                  }}
                />
              );
            }

            const videoMedia = item.videoUrl ? resolveEmbedVideoUrl(item.videoUrl) : null;
            const hasSafeImg = Boolean(item.imageUrl && isSafeHttpUrl(item.imageUrl));
            const hasSafeHref = Boolean(item.url && isSafeHttpUrl(item.url));

            return (
              <article
                key={item.id}
                className="rounded border border-[#D6CCBC] bg-[#F5F0E7] p-4 space-y-2.5 shadow-[0_1px_2px_rgba(26,24,22,0.04)]"
              >
                <div className="space-y-1">
                  <h3 className="font-display text-[17px] font-bold leading-snug text-[#1A1816] diacritic-safe">
                    {hasSafeHref ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#4B2E6B] hover:underline inline-flex items-baseline gap-1.5"
                      >
                        <span>{item.headline}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 inline opacity-70" aria-hidden="true" />
                      </a>
                    ) : (
                      item.headline
                    )}
                  </h3>
                  <p className="text-[11px] font-mono text-[#6A6158]">
                    {[item.date, item.source].filter(Boolean).join(' · ')}
                  </p>
                </div>

                {videoMedia ? (
                  <div className="rounded overflow-hidden border border-[#C9BFAF] bg-[#141210] aspect-video">
                    {videoMedia.kind === 'iframe' ? (
                      <iframe
                        src={videoMedia.src}
                        title={item.headline}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={videoMedia.src}
                        controls
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                ) : hasSafeImg ? (
                  <div className="rounded overflow-hidden border border-[#C9BFAF] bg-[#EAE3D5]">
                    <img
                      src={item.imageUrl}
                      alt={item.headline}
                      referrerPolicy="no-referrer"
                      className="w-full h-48 sm:h-52 object-cover block"
                    />
                  </div>
                ) : null}

                {item.summary && (
                  <p className="text-xs leading-relaxed text-[#3F3A34] diacritic-safe">
                    {item.summary}
                  </p>
                )}

                {editMode && onChangeNews && (
                  <div className="pt-2 border-t border-[#E5DDD0] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        title="Move story up"
                        className="p-1 rounded border border-[#D6CCBC] bg-[#FAF8F4] hover:bg-[#EFEAE1] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === news.length - 1}
                        title="Move story down"
                        className="p-1 rounded border border-[#D6CCBC] bg-[#FAF8F4] hover:bg-[#EFEAE1] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setDraftCard({ ...item });
                        }}
                        className="inline-flex items-center gap-1 text-[#4B2E6B] font-medium hover:underline cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit / Media</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="inline-flex items-center gap-1 text-[#A61C1C] font-medium hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function NewsCardEditor({
  card,
  isNew,
  onSave,
  onCancel,
}: {
  card: SidebarNewsItem;
  isNew: boolean;
  onSave: (card: SidebarNewsItem) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<SidebarNewsItem>(card);

  return (
    <div className="rounded border border-[#4B2E6B]/45 bg-[#FAF8F4] p-3.5 space-y-2.5 text-xs shadow-sm">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#4B2E6B] font-semibold">
          {isNew ? 'Add News Story' : 'Edit News Story'}
        </span>
        <button
          type="button"
          onClick={onCancel}
          className="p-0.5 text-[#6A6158] hover:text-[#1A1816] cursor-pointer"
          aria-label="Cancel story edit"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <input
        type="text"
        value={form.headline}
        onChange={(e) => setForm({ ...form, headline: e.target.value })}
        placeholder="Clickable headline"
        className="w-full px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816] font-medium"
      />

      <div className="grid grid-cols-2 gap-2">
        <input
          type="text"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          placeholder="Date (e.g. 2025-03-14)"
          className="px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
        />
        <input
          type="text"
          value={form.source ?? ''}
          onChange={(e) => setForm({ ...form, source: e.target.value })}
          placeholder="Source (e.g. CBC News)"
          className="px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
        />
      </div>

      <input
        type="url"
        value={form.url ?? ''}
        onChange={(e) => setForm({ ...form, url: e.target.value })}
        placeholder="Article link URL (https://...)"
        className="w-full px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
      />

      <div className="space-y-1.5 pt-1 border-t border-[#E5DDD0]">
        <div className="flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-[#6A6158] shrink-0" />
          <input
            type="url"
            value={form.imageUrl ?? ''}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="Featured image URL (https://...)"
            className="flex-1 px-2 py-1 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
          />
          {form.imageUrl && (
            <button
              type="button"
              onClick={() => setForm({ ...form, imageUrl: '' })}
              className="text-[10.5px] text-[#A61C1C] hover:underline px-1 cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Video className="w-3.5 h-3.5 text-[#6A6158] shrink-0" />
          <input
            type="url"
            value={form.videoUrl ?? ''}
            onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
            placeholder="Video URL (YouTube, Vimeo, or MP4)"
            className="flex-1 px-2 py-1 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
          />
          {form.videoUrl && (
            <button
              type="button"
              onClick={() => setForm({ ...form, videoUrl: '' })}
              className="text-[10.5px] text-[#A61C1C] hover:underline px-1 cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <textarea
        rows={2}
        value={form.summary}
        onChange={(e) => setForm({ ...form, summary: e.target.value })}
        placeholder="Brief story summary"
        className="w-full px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816] resize-y"
      />

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="px-2.5 py-1 rounded border border-[#D6CCBC] text-[#524B43] hover:bg-[#EFEAE1] cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!form.headline.trim()}
          onClick={() =>
            onSave({
              ...form,
              headline: form.headline.trim(),
              date: form.date.trim(),
              source: form.source?.trim() || undefined,
              url: form.url?.trim() || undefined,
              imageUrl: form.imageUrl?.trim() || undefined,
              videoUrl: form.videoUrl?.trim() || undefined,
              summary: form.summary.trim(),
            })
          }
          className="px-3 py-1 rounded bg-[#4B2E6B] text-[#FAF8F4] font-medium hover:bg-[#321C4A] disabled:opacity-45 cursor-pointer"
        >
          {isNew ? 'Add Card' : 'Apply'}
        </button>
      </div>
    </div>
  );
}
