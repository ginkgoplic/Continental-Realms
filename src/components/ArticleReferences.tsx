import { ExternalLink, Trash2 } from 'lucide-react';
import type { ArticleCitation } from '../types';
import { isSafeHttpUrl } from '../utils/wikiLinkResolver';

interface ArticleReferencesProps {
  citations: ArticleCitation[];
  editMode: boolean;
  onRemoveCitation?: (num: number) => void;
}

export function ArticleReferences({
  citations,
  editMode,
  onRemoveCitation,
}: ArticleReferencesProps) {
  if (citations.length === 0) return null;

  const sorted = [...citations].sort((a, b) => a.num - b.num);

  return (
    <section
      id="article-sec-references"
      className="pt-6 border-t border-[#E5DDD0] space-y-2.5 scroll-mt-20"
    >
      <h2 className="font-display text-base font-bold text-[#1A1816]">References</h2>
      <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-[11px] leading-[1.4] text-[#3F3A34]">
        {sorted.map((src) => {
          const links =
            src.extraLinks && src.extraLinks.length > 0
              ? src.extraLinks.filter((l) => isSafeHttpUrl(l.url))
              : src.url && isSafeHttpUrl(src.url)
              ? [{ text: src.authorOrPublisher || 'Source', url: src.url }]
              : [];

          return (
            <li
              key={src.num}
              id={`article-ref-${src.num}`}
              className="rounded px-1.5 py-0.5 -mx-1.5 transition-colors duration-300 flex items-start justify-between gap-2"
            >
              <div>
                <span className="font-mono font-semibold text-[#1A1816] mr-1">
                  {src.num}.
                </span>
                <span className="diacritic-safe">{src.formatted}</span>
                {links.length > 0 && (
                  <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 ml-1.5">
                    {links.map((lk) => (
                      <a
                        key={`${src.num}-${lk.url}`}
                        href={lk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[#4B2E6B] hover:underline font-medium"
                      >
                        <span>{lk.text}</span>
                        <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                      </a>
                    ))}
                  </span>
                )}
              </div>
              {editMode && onRemoveCitation && (
                <button
                  type="button"
                  onClick={() => onRemoveCitation(src.num)}
                  title={`Remove Reference ${src.num}`}
                  className="text-[#A61C1C] hover:text-[#7D1414] p-0.5 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
