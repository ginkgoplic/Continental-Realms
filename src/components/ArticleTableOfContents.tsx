import { useEffect, useState } from 'react';
import { ChevronDown, List } from 'lucide-react';
import type { ArticleSection } from '../types';
import { extractMarkdownHeadings } from './ArticleMarkdown';

interface ArticleTableOfContentsProps {
  articleKey: string;
  orderedSections: ArticleSection[];
  hasReferences: boolean;
}

export function ArticleTableOfContents({
  articleKey,
  orderedSections,
  hasReferences,
}: ArticleTableOfContentsProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [articleKey]);

  if (orderedSections.length === 0) return null;

  const scrollToAnchor = (anchorId: string) => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Table of contents"
      className="my-2 rounded border border-[#D6CCBC] bg-[#F4EFE6]/85"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-3.5 py-2 text-left hover:bg-[#ECE5D8] transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1816] tracking-wide uppercase font-mono">
          <List className="w-3.5 h-3.5 text-[#524B43]" aria-hidden="true" />
          <span>Contents</span>
          <span className="text-[10.5px] font-normal text-[#6A6158] normal-case">
            ({orderedSections.length + (hasReferences ? 1 : 0)})
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#524B43] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ol className="px-4 pb-3 pt-1 border-t border-[#E5DDD0] space-y-1 text-xs">
          {orderedSections.map((sec, idx) => {
            const subHeadings = extractMarkdownHeadings(sec.id, sec.body);
            return (
              <li key={sec.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => scrollToAnchor(`article-sec-${sec.id}`)}
                  className="text-left text-[#4B2E6B] hover:underline font-medium cursor-pointer diacritic-safe"
                >
                  <span className="font-mono text-[10.5px] text-[#7A7167] mr-1.5">
                    {idx + 1}.
                  </span>
                  {sec.title}
                </button>
                {subHeadings.length > 0 && (
                  <ol className="pl-5 space-y-0.5">
                    {subHeadings.map((sub, subIdx) => (
                      <li key={sub.id}>
                        <button
                          type="button"
                          onClick={() => scrollToAnchor(sub.id)}
                          className={`text-left hover:underline cursor-pointer diacritic-safe ${
                            sub.level === 3
                              ? 'text-[11px] text-[#524B43]'
                              : 'text-[11.5px] text-[#4B2E6B]'
                          }`}
                        >
                          <span className="font-mono text-[10px] text-[#8A8177] mr-1">
                            {idx + 1}.{subIdx + 1}
                          </span>
                          {sub.text}
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
          {hasReferences && (
            <li>
              <button
                type="button"
                onClick={() => scrollToAnchor('article-sec-references')}
                className="text-left text-[#4B2E6B] hover:underline font-medium cursor-pointer"
              >
                <span className="font-mono text-[10.5px] text-[#7A7167] mr-1.5">
                  {orderedSections.length + 1}.
                </span>
                References
              </button>
            </li>
          )}
        </ol>
      )}
    </nav>
  );
}
