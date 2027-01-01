import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { isSafeHttpUrl, resolveWikiLinkTarget } from '../utils/wikiLinkResolver';
import type { MacroConfederacyKey } from './UnifiedAtlasMap';

export interface ArticleMarkdownProps {
  sectionId: string;
  content: string;
  leadIntro?: boolean;
  onSelectCountry: (countryId: string, sectionId?: string) => void;
  onSelectMacro: (macro: MacroConfederacyKey) => void;
  onOpenTreaty: (tagId: string) => void;
}

export interface ExtractedHeading {
  id: string;
  level: 2 | 3;
  text: string;
}

const FOLD_SPLIT_RE = /(?:<!--\s*fold\s*-->|\[\[MORE\]\])/i;

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section';
}

export function extractMarkdownHeadings(sectionId: string, markdown: string): ExtractedHeading[] {
  const headings: ExtractedHeading[] = [];
  const lines = markdown.split(/\r?\n/);
  const seen = new Map<string, number>();
  for (const line of lines) {
    const m = line.match(/^(#{1,3})\s+(.+?)\s*$/);
    if (!m) continue;
    const rawLevel = m[1].length;
    const level: 2 | 3 = rawLevel >= 3 ? 3 : 2;
    const cleanText = m[2]
      .replace(/\{\{cite:\d+\}\}/g, '')
      .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
      .replace(/\[\[([^\]]+)\]\]/g, '$1')
      .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1')
      .replace(/[*_`]/g, '')
      .trim();
    if (!cleanText) continue;
    const base = `sec-${sectionId}-${slugifyHeading(cleanText)}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    headings.push({ id, level, text: cleanText });
  }
  return headings;
}

function jumpToCitation(num: number) {
  const el = document.getElementById(`article-ref-${num}`);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('bg-[#EFE6D5]');
    window.setTimeout(() => el.classList.remove('bg-[#EFE6D5]'), 1600);
  }
}

function renderInlineFormatted(
  text: string,
  keyPrefix: string,
  callbacks: {
    onSelectCountry: (id: string, sec?: string) => void;
    onSelectMacro: (macro: MacroConfederacyKey) => void;
    onOpenTreaty: (tagId: string) => void;
  },
  depth = 0
): ReactNode[] {
  if (!text) return [];
  if (depth > 4) return [text];

  const tokenRe =
    /(\{\{cite:(\d+)\}\}|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[(https?:\/\/[^\s\]]+)\s+([^\]]+)\]|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;

  const nodes: ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let tokenCounter = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    const key = `${keyPrefix}-${tokenCounter++}`;

    if (match[2]) {
      // {{cite:N}}
      const citeNum = Number(match[2]);
      nodes.push(
        <button
          key={key}
          type="button"
          onClick={() => jumpToCitation(citeNum)}
          title={`Jump to Reference ${citeNum}`}
          className="inline-citation text-[9.5px] leading-none font-mono text-[#4B2E6B] hover:underline align-super px-[0.5px] tracking-tighter cursor-pointer"
        >
          [{citeNum}]
        </button>
      );
    } else if (match[3]) {
      // [[Target]] or [[Target|Label]]
      const resolved = resolveWikiLinkTarget(match[3], match[4]);
      if (resolved.kind === 'country') {
        nodes.push(
          <button
            key={key}
            type="button"
            onClick={() => callbacks.onSelectCountry(resolved.id, resolved.sectionId)}
            className="text-[#4B2E6B] underline decoration-[#4B2E6B]/50 underline-offset-2 hover:decoration-[#4B2E6B] font-medium cursor-pointer text-left diacritic-safe"
          >
            {renderInlineFormatted(resolved.label, `${key}-in`, callbacks, depth + 1)}
          </button>
        );
      } else if (resolved.kind === 'macro') {
        nodes.push(
          <button
            key={key}
            type="button"
            onClick={() => callbacks.onSelectMacro(resolved.macro)}
            className="text-[#4B2E6B] underline decoration-[#4B2E6B]/50 underline-offset-2 hover:decoration-[#4B2E6B] font-medium cursor-pointer text-left diacritic-safe"
          >
            {renderInlineFormatted(resolved.label, `${key}-in`, callbacks, depth + 1)}
          </button>
        );
      } else if (resolved.kind === 'treaty') {
        nodes.push(
          <button
            key={key}
            type="button"
            onClick={() => callbacks.onOpenTreaty(resolved.tagId)}
            className="text-[#562540] underline decoration-[#562540]/50 underline-offset-2 hover:decoration-[#562540] font-medium cursor-pointer text-left diacritic-safe"
          >
            {renderInlineFormatted(resolved.label, `${key}-in`, callbacks, depth + 1)}
          </button>
        );
      } else {
        nodes.push(
          <span key={key} className="text-[#4B2E6B] font-medium diacritic-safe">
            {resolved.label}
          </span>
        );
      }
    } else if (match[5] && match[6]) {
      // Wikipedia syntax: [https://url link text]
      const url = match[5];
      const label = match[6];
      if (isSafeHttpUrl(url)) {
        nodes.push(
          <a
            key={key}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#4B2E6B] underline decoration-[#4B2E6B]/40 underline-offset-2 hover:decoration-[#4B2E6B] diacritic-safe"
          >
            {renderInlineFormatted(label, `${key}-ext`, callbacks, depth + 1)}
          </a>
        );
      } else {
        nodes.push(label);
      }
    } else if (match[7] && match[8]) {
      // Standard markdown [label](https://url)
      const label = match[7];
      const url = match[8];
      if (isSafeHttpUrl(url)) {
        nodes.push(
          <a
            key={key}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#4B2E6B] underline decoration-[#4B2E6B]/40 underline-offset-2 hover:decoration-[#4B2E6B] diacritic-safe"
          >
            {renderInlineFormatted(label, `${key}-mdext`, callbacks, depth + 1)}
          </a>
        );
      } else {
        nodes.push(label);
      }
    } else if (match[9]) {
      // **bold**
      nodes.push(
        <strong key={key} className="font-semibold text-[#1A1816]">
          {renderInlineFormatted(match[9], `${key}-b`, callbacks, depth + 1)}
        </strong>
      );
    } else if (match[10]) {
      // *italic*
      nodes.push(
        <em key={key} className="italic">
          {renderInlineFormatted(match[10], `${key}-i`, callbacks, depth + 1)}
        </em>
      );
    }

    lastIdx = tokenRe.lastIndex;
  }

  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

function renderMarkdownSegment(
  markdown: string,
  sectionId: string,
  leadIntro: boolean,
  callbacks: {
    onSelectCountry: (id: string, sec?: string) => void;
    onSelectMacro: (macro: MacroConfederacyKey) => void;
    onOpenTreaty: (tagId: string) => void;
  },
  headingCounts: Map<string, number>
): ReactNode[] {
  const blocks = markdown
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .filter((b) => b.trim().length > 0);

  return blocks.map((block, bIdx) => {
    const lines = block.split(/\r?\n/);

    // Check if entire block is a heading or starts with headings + body
    const headingMatch = lines.length === 1 ? lines[0].match(/^(#{1,3})\s+(.+?)\s*$/) : null;
    if (headingMatch) {
      const rawLevel = headingMatch[1].length;
      const cleanText = headingMatch[2]
        .replace(/\{\{cite:\d+\}\}/g, '')
        .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
        .replace(/\[\[([^\]]+)\]\]/g, '$1')
        .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1')
        .replace(/[*_`]/g, '')
        .trim();
      const baseId = `sec-${sectionId}-${slugifyHeading(cleanText)}`;
      const seenCount = headingCounts.get(baseId) ?? 0;
      headingCounts.set(baseId, seenCount + 1);
      const anchorId = seenCount === 0 ? baseId : `${baseId}-${seenCount + 1}`;

      if (rawLevel <= 2) {
        return (
          <h3
            key={`${sectionId}-h2-${bIdx}`}
            id={anchorId}
            className="font-display text-lg font-bold text-[#1A1816] pt-2 scroll-mt-20 diacritic-safe"
          >
            {renderInlineFormatted(headingMatch[2], `${sectionId}-h2-${bIdx}`, callbacks)}
          </h3>
        );
      }
      return (
        <h4
          key={`${sectionId}-h3-${bIdx}`}
          id={anchorId}
          className="font-display text-base font-semibold italic text-[#1A1816] pt-2 scroll-mt-20 diacritic-safe"
        >
          {renderInlineFormatted(headingMatch[2], `${sectionId}-h3-${bIdx}`, callbacks)}
        </h4>
      );
    }

    // Bullet list block
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
      return (
        <ul
          key={`${sectionId}-ul-${bIdx}`}
          className="list-disc pl-5 space-y-1.5 text-[15px] leading-[1.75] text-[#2F2B26]"
        >
          {lines.map((line, lIdx) => (
            <li key={`${sectionId}-li-${bIdx}-${lIdx}`} className="diacritic-safe">
              {renderInlineFormatted(
                line.replace(/^\s*[-*]\s+/, ''),
                `${sectionId}-li-${bIdx}-${lIdx}`,
                callbacks
              )}
            </li>
          ))}
        </ul>
      );
    }

    // Numbered list block
    if (lines.every((l) => /^\s*\d+\.\s+/.test(l))) {
      return (
        <ol
          key={`${sectionId}-ol-${bIdx}`}
          className="list-decimal pl-5 space-y-1.5 text-[15px] leading-[1.75] text-[#2F2B26]"
        >
          {lines.map((line, lIdx) => (
            <li key={`${sectionId}-oli-${bIdx}-${lIdx}`} className="diacritic-safe">
              {renderInlineFormatted(
                line.replace(/^\s*\d+\.\s+/, ''),
                `${sectionId}-oli-${bIdx}-${lIdx}`,
                callbacks
              )}
            </li>
          ))}
        </ol>
      );
    }

    // Mixed lines containing headings or regular paragraphs
    const hasInlineHeading = lines.some((l) => /^#{1,3}\s+/.test(l));
    if (hasInlineHeading) {
      return (
        <div key={`${sectionId}-mix-${bIdx}`} className="space-y-3">
          {lines.map((line, lIdx) => {
            const hm = line.match(/^(#{1,3})\s+(.+?)\s*$/);
            if (hm) {
              const cleanText = hm[2]
                .replace(/\{\{cite:\d+\}\}/g, '')
                .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
                .replace(/\[\[([^\]]+)\]\]/g, '$1')
                .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1')
                .replace(/[*_`]/g, '')
                .trim();
              const baseId = `sec-${sectionId}-${slugifyHeading(cleanText)}`;
              const seenCount = headingCounts.get(baseId) ?? 0;
              headingCounts.set(baseId, seenCount + 1);
              const anchorId = seenCount === 0 ? baseId : `${baseId}-${seenCount + 1}`;
              return (
                <h4
                  key={`${sectionId}-mixh-${bIdx}-${lIdx}`}
                  id={anchorId}
                  className="font-display text-base font-semibold italic text-[#1A1816] pt-2 scroll-mt-20 diacritic-safe"
                >
                  {renderInlineFormatted(hm[2], `${sectionId}-mixh-${bIdx}-${lIdx}`, callbacks)}
                </h4>
              );
            }
            if (/^\s*[-*]\s+/.test(line)) {
              return (
                <p
                  key={`${sectionId}-mixli-${bIdx}-${lIdx}`}
                  className="pl-4 text-[15px] leading-[1.75] text-[#2F2B26] diacritic-safe"
                >
                  •{' '}
                  {renderInlineFormatted(
                    line.replace(/^\s*[-*]\s+/, ''),
                    `${sectionId}-mixli-${bIdx}-${lIdx}`,
                    callbacks
                  )}
                </p>
              );
            }
            return (
              <p
                key={`${sectionId}-mixp-${bIdx}-${lIdx}`}
                className="text-[15px] leading-[1.75] text-[#2F2B26] diacritic-safe"
              >
                {renderInlineFormatted(line, `${sectionId}-mixp-${bIdx}-${lIdx}`, callbacks)}
              </p>
            );
          })}
        </div>
      );
    }

    const isLead = leadIntro && bIdx === 0;
    return (
      <p
        key={`${sectionId}-p-${bIdx}`}
        className={
          isLead
            ? 'text-[17px] leading-[1.75] text-[#1A1816] diacritic-safe'
            : 'text-[15px] leading-[1.75] text-[#2F2B26] diacritic-safe'
        }
      >
        {renderInlineFormatted(lines.join(' '), `${sectionId}-p-${bIdx}`, callbacks)}
      </p>
    );
  });
}

export function ArticleMarkdown({
  sectionId,
  content,
  leadIntro = false,
  onSelectCountry,
  onSelectMacro,
  onOpenTreaty,
}: ArticleMarkdownProps) {
  const [foldExpanded, setFoldExpanded] = useState(false);

  const parts = content.split(FOLD_SPLIT_RE);
  const topMarkdown = parts[0] ?? '';
  const foldedMarkdown = parts.slice(1).join('\n\n').trim();
  const headingCounts = new Map<string, number>();

  const callbacks = {
    onSelectCountry,
    onSelectMacro,
    onOpenTreaty,
  };

  return (
    <div className="space-y-4">
      {renderMarkdownSegment(topMarkdown, sectionId, leadIntro, callbacks, headingCounts)}

      {foldedMarkdown.length > 0 && (
        <div className="pt-1">
          {!foldExpanded ? (
            <button
              type="button"
              onClick={() => setFoldExpanded(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B2E6B] hover:underline cursor-pointer"
            >
              <span>Read more</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <div className="space-y-4">
              {renderMarkdownSegment(
                foldedMarkdown,
                sectionId,
                false,
                callbacks,
                headingCounts
              )}
              <button
                type="button"
                onClick={() => setFoldExpanded(false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A6158] hover:text-[#1A1816] cursor-pointer"
              >
                <span>Show less</span>
                <ChevronDown className="w-3.5 h-3.5 rotate-180" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
