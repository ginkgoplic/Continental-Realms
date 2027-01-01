import { useState } from 'react';
import { ChevronDown, ExternalLink, Loader2, Sparkles } from 'lucide-react';
import type { ArticleKind, ArticleSection, SidebarNewsItem } from '../types';
import { isSafeHttpUrl } from '../utils/wikiLinkResolver';

type AssistMode = 'draft' | 'cite' | 'find-news';

export interface ProposedCitationInput {
  title: string;
  authorOrPublisher?: string;
  date?: string;
  url?: string;
  doi?: string;
  formatted?: string;
}

interface GeminiAssistantPanelProps {
  articleTitle: string;
  articleKind: ArticleKind;
  sections: ArticleSection[];
  activeSectionId: string;
  onApplySectionDraft: (
    sectionId: string,
    draftMarkdown: string,
    citationsToAdd: ProposedCitationInput[]
  ) => void;
  onAddCitation: (citation: ProposedCitationInput) => void;
  onAddNewsItems: (items: SidebarNewsItem[]) => void;
}

export function GeminiAssistantPanel({
  articleTitle,
  articleKind,
  sections,
  activeSectionId,
  onApplySectionDraft,
  onAddCitation,
  onAddNewsItems,
}: GeminiAssistantPanelProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AssistMode>('draft');
  const [targetSectionId, setTargetSectionId] = useState<string>(activeSectionId || 'intro');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [draftResult, setDraftResult] = useState<{
    summary: string;
    draftMarkdown: string;
    citationsToAdd: ProposedCitationInput[];
    groundedSources: Array<{ url: string; title?: string }>;
  } | null>(null);

  const [citeResult, setCiteResult] = useState<{
    summary: string;
    citation: ProposedCitationInput | null;
    groundedSources: Array<{ url: string; title?: string }>;
  } | null>(null);

  const [newsResult, setNewsResult] = useState<{
    summary: string;
    news: Array<{
      headline?: string;
      date?: string;
      source?: string;
      summary?: string;
      url?: string;
      imageUrl?: string;
      videoUrl?: string;
    }>;
    groundedSources: Array<{ url: string; title?: string }>;
  } | null>(null);

  const effectiveSectionId =
    sections.find((s) => s.id === targetSectionId)?.id ??
    sections.find((s) => s.id === activeSectionId)?.id ??
    sections[0]?.id ??
    'intro';

  const handleRun = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setDraftResult(null);
    setCiteResult(null);
    setNewsResult(null);

    try {
      const targetSec = sections.find((s) => s.id === effectiveSectionId);
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          articleTitle,
          articleKind,
          sectionTitle: targetSec?.title ?? 'Intro',
          currentText: targetSec?.body ?? '',
          prompt: prompt.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Assistant request failed.');
      }

      if (mode === 'find-news') {
        setNewsResult({
          summary: data.summary || 'Recent stories found.',
          news: Array.isArray(data.news) ? data.news : [],
          groundedSources: Array.isArray(data.groundedSources) ? data.groundedSources : [],
        });
      } else if (mode === 'cite') {
        setCiteResult({
          summary: data.summary || 'Formatted citation.',
          citation: data.citation || null,
          groundedSources: Array.isArray(data.groundedSources) ? data.groundedSources : [],
        });
      } else {
        setDraftResult({
          summary: data.summary || 'Draft ready.',
          draftMarkdown: data.draftMarkdown || '',
          citationsToAdd: Array.isArray(data.citationsToAdd) ? data.citationsToAdd : [],
          groundedSources: Array.isArray(data.groundedSources) ? data.groundedSources : [],
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assistant request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded border border-[#C9BFAF] bg-[#F4EFE6]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-3.5 py-2.5 text-left hover:bg-[#ECE5D8] transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#4B2E6B]">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Writing &amp; Research Assistant</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#524B43] transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="p-3.5 border-t border-[#E5DDD0] space-y-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'draft', label: 'Draft / Revise' },
                { id: 'cite', label: 'Verify Citation' },
                { id: 'find-news', label: 'Find Latest News' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setError(null);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                  mode === tab.id
                    ? 'bg-[#4B2E6B] text-[#FAF8F4]'
                    : 'bg-[#FAF8F4] text-[#3F3A34] border border-[#D6CCBC] hover:bg-[#EFEAE1]'
                }`}
              >
                {tab.label}
              </button>
            ))}

            {mode === 'draft' && (
              <select
                value={effectiveSectionId}
                onChange={(e) => setTargetSectionId(e.target.value)}
                aria-label="Target section"
                className="ml-auto px-2 py-1 rounded border border-[#C9BFAF] bg-white text-[#1A1816] text-[11px]"
              >
                {sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    Section: {s.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !loading) {
                  e.preventDefault();
                  void handleRun();
                }
              }}
              placeholder={
                mode === 'find-news'
                  ? `Find recent 2024–2026 news for ${articleTitle}...`
                  : mode === 'cite'
                  ? 'Describe or paste a source to verify and format...'
                  : `Ask to draft or revise ${
                      sections.find((s) => s.id === effectiveSectionId)?.title ?? 'this section'
                    }...`
              }
              className="flex-1 px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
            />
            <button
              type="button"
              disabled={loading || !prompt.trim()}
              onClick={() => void handleRun()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#4B2E6B] text-[#FAF8F4] font-medium hover:bg-[#321C4A] disabled:opacity-45 cursor-pointer shrink-0"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              <span>{loading ? 'Searching…' : 'Run'}</span>
            </button>
          </div>

          {error && (
            <p className="text-[11px] text-[#A61C1C] bg-[#FDF2F2] border border-[#E5BABA] rounded px-2.5 py-1.5">
              {error}
            </p>
          )}

          {draftResult && (
            <div className="rounded border border-[#D6CCBC] bg-white p-3 space-y-2">
              <p className="font-medium text-[#1A1816]">{draftResult.summary}</p>
              <pre className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-[#2F2B26] max-h-56 overflow-y-auto atlas-scroll bg-[#FAF8F4] p-2.5 rounded border border-[#E5DDD0]">
                {draftResult.draftMarkdown}
              </pre>
              {draftResult.groundedSources.length > 0 && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-[#524B43]">
                  <span>Sources:</span>
                  {draftResult.groundedSources.slice(0, 5).map((src) =>
                    isSafeHttpUrl(src.url) ? (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#4B2E6B] hover:underline inline-flex items-center gap-0.5"
                      >
                        <span>{src.title || src.url}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ) : null
                  )}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onApplySectionDraft(
                      effectiveSectionId,
                      draftResult.draftMarkdown,
                      draftResult.citationsToAdd
                    );
                    setDraftResult(null);
                  }}
                  className="px-3 py-1 rounded bg-[#4B2E6B] text-[#FAF8F4] font-medium hover:bg-[#321C4A] cursor-pointer"
                >
                  Apply to Section
                </button>
              </div>
            </div>
          )}

          {citeResult && citeResult.citation && (
            <div className="rounded border border-[#D6CCBC] bg-white p-3 space-y-2">
              <p className="font-medium text-[#1A1816]">{citeResult.summary}</p>
              <p className="text-[12px] text-[#2F2B26] bg-[#FAF8F4] p-2 rounded border border-[#E5DDD0]">
                {citeResult.citation.formatted || citeResult.citation.title}
              </p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (citeResult.citation) {
                      onAddCitation(citeResult.citation);
                      setCiteResult(null);
                    }
                  }}
                  className="px-3 py-1 rounded bg-[#4B2E6B] text-[#FAF8F4] font-medium hover:bg-[#321C4A] cursor-pointer"
                >
                  Insert Citation
                </button>
              </div>
            </div>
          )}

          {newsResult && (
            <div className="rounded border border-[#D6CCBC] bg-white p-3 space-y-2">
              <p className="font-medium text-[#1A1816]">{newsResult.summary}</p>
              {newsResult.news.length === 0 ? (
                <p className="text-[#6A6158]">No structured news cards returned for that query.</p>
              ) : (
                <div className="space-y-2">
                  {newsResult.news.map((item, idx) => (
                    <div
                      key={`${item.headline}-${idx}`}
                      className="p-2 rounded bg-[#FAF8F4] border border-[#E5DDD0] flex items-start justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <p className="font-semibold text-[#1A1816]">{item.headline}</p>
                        <p className="text-[10.5px] font-mono text-[#6A6158]">
                          {[item.date, item.source].filter(Boolean).join(' · ')}
                        </p>
                        <p className="text-[11.5px] text-[#3F3A34]">{item.summary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!item.headline) return;
                          onAddNewsItems([
                            {
                              id: `news-${Date.now()}-${idx}`,
                              headline: item.headline,
                              date: item.date || new Date().toISOString().slice(0, 10),
                              source: item.source,
                              summary: item.summary || '',
                              url: item.url,
                              imageUrl: item.imageUrl || undefined,
                              videoUrl: item.videoUrl || undefined,
                            },
                          ]);
                        }}
                        className="px-2.5 py-1 rounded bg-[#4B2E6B] text-[#FAF8F4] text-[11px] font-medium hover:bg-[#321C4A] shrink-0 cursor-pointer"
                      >
                        Add Card
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
