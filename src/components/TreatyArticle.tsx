import { useCallback, useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import type { TreatyRecord } from './EqualEarthAtlasMap';
import type { MacroConfederacyKey } from './UnifiedAtlasMap';
import {
  ALL_TREATIES_ORDERED,
  getTreatyArticleMeta,
  type TreatyEraGroup,
} from '../data/treatiesMetadata';
import { buildTreatySeedDocument } from '../data/articleSeeds';
import { ArticleMainBody, useEditableArticle } from './ArticleEditorSuite';
import { SidebarNewsSection } from './SidebarNewsSection';

interface TreatyArticleProps {
  selectedTreaty: TreatyRecord | null;
  allTreaties: TreatyRecord[];
  onSelectTreatyByTagId: (tagId: string) => void;
  onSelectCountry?: (countryId: string, sectionId?: string) => void;
  onSelectMacro?: (macro: MacroConfederacyKey) => void;
  onClearSelectedTreaty: () => void;
  onExitTreatyView: () => void;
}

const ERA_ORDER: TreatyEraGroup[] = [
  'Peace & Friendship Treaties',
  'Pre-Confederation Treaties',
  'Numbered Treaties',
  'Modern Treaties & Self-Government Agreements',
];

export function TreatyArticle({
  selectedTreaty,
  allTreaties,
  onSelectTreatyByTagId,
  onSelectCountry,
  onSelectMacro,
  onClearSelectedTreaty,
  onExitTreatyView,
}: TreatyArticleProps) {
  const [filterText, setFilterText] = useState('');

  const meta = useMemo(
    () => (selectedTreaty ? getTreatyArticleMeta(selectedTreaty) : null),
    [selectedTreaty]
  );

  const treatyKey = selectedTreaty && meta ? `treaty-${meta.tagId}` : null;
  const fallbackBuilder = useCallback(
    () => (selectedTreaty ? buildTreatySeedDocument(selectedTreaty) : null),
    [selectedTreaty]
  );

  const treatyEditor = useEditableArticle(treatyKey, fallbackBuilder);

  const groupedTreaties = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const list = ALL_TREATIES_ORDERED.filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.shortName.toLowerCase().includes(q) ||
        t.region.toLowerCase().includes(q) ||
        t.indigenousParties.toLowerCase().includes(q)
    );
    return ERA_ORDER.map((era) => ({
      era,
      items: list.filter((t) => t.era === era),
    })).filter((g) => g.items.length > 0);
  }, [filterText]);

  if (selectedTreaty && meta) {
    return (
      <div className="space-y-8">
        {/* Clean archival header (no flag anywhere in Treaty View) */}
        <header className="border border-[#C9BFAF] rounded overflow-hidden bg-[#562540] text-[#FAF8F4] px-6 py-7 sm:px-8 sm:py-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-mono tracking-wider uppercase text-[#EEDBE5]">
              {meta.classification} · {meta.tagId}
            </p>
            <div className="flex items-center gap-4 text-xs">
              <button
                type="button"
                onClick={onClearSelectedTreaty}
                className="inline-flex items-center gap-1.5 text-[#F6EAF0] hover:text-white underline underline-offset-4 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>All treaties</span>
              </button>
              <button
                type="button"
                onClick={onExitTreatyView}
                className="text-[#E2C8D6] hover:text-white cursor-pointer"
              >
                Exit Treaty View
              </button>
            </div>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#FAF8F4] leading-tight mt-3 diacritic-safe">
            {meta.title}
          </h1>
          <p className="text-sm text-[#EFE1E8] mt-1.5 diacritic-safe">{meta.region}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 max-w-prose">
            <ArticleMainBody
              controller={treatyEditor}
              onSelectCountry={(id, sec) => {
                onExitTreatyView();
                onSelectCountry?.(id, sec);
              }}
              onSelectMacro={(macro) => {
                onExitTreatyView();
                onSelectMacro?.(macro);
              }}
              onOpenTreaty={(tagId) => onSelectTreatyByTagId(tagId)}
            />
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <dl className="border-t border-b border-[#D6CCBC] divide-y divide-[#E5DDD0] text-sm">
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-xs text-[#6A6158] shrink-0">Date / Era</dt>
                <dd className="font-mono font-medium text-[#1A1816] text-right">
                  {meta.year}
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#6A6158] mb-1">Classification</dt>
                <dd className="text-xs font-medium text-[#1A1816]">{meta.classification}</dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#6A6158] mb-1">Indigenous Signatories &amp; Nations</dt>
                <dd className="text-xs text-[#2F2B26] leading-relaxed diacritic-safe">
                  {meta.indigenousParties}
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#6A6158] mb-1">Crown Parties</dt>
                <dd className="text-xs text-[#2F2B26] leading-relaxed diacritic-safe">
                  {meta.crownParties}
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs text-[#6A6158] mb-1">Geographic Scope</dt>
                <dd className="text-xs text-[#2F2B26] leading-relaxed diacritic-safe">
                  {meta.region}
                </dd>
              </div>
            </dl>

            <SidebarNewsSection
              news={treatyEditor.article?.news ?? []}
              editMode={treatyEditor.editMode}
              onChangeNews={treatyEditor.updateNews}
              fallbackContextName={meta.shortName}
            />
          </aside>
        </div>
      </div>
    );
  }

  // Treaty View overview + interactive index of all 44 treaties when no specific treaty is selected
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#D6CCBC]">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-mono tracking-wider uppercase text-[#562540]">
            Treaty View · {allTreaties.length || ALL_TREATIES_ORDERED.length} Mapped Treaties &amp; Agreements
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1A1816] leading-snug">
            Treaties &amp; Modern Land Agreements
          </h1>
          <p className="text-[15.5px] leading-[1.75] text-[#2F2B26]">
            Between 1725 and the twenty-first century, Indigenous nations and the Crown entered into
            Peace and Friendship treaties, pre-Confederation accords, the eleven Numbered Treaties,
            and modern comprehensive land claim and self-government agreements. Click any treaty
            name on the map or select an agreement below to inspect its boundary and read its history.
          </p>
        </div>
        <button
          type="button"
          onClick={onExitTreatyView}
          className="self-start sm:self-end px-3.5 py-2 rounded border border-[#C9BFAF] bg-[#EFEAE1] hover:bg-[#E5DDD0] text-xs font-medium text-[#1A1816] cursor-pointer whitespace-nowrap"
        >
          Return to Countries View
        </button>
      </div>

      <div className="relative max-w-md">
        <Search
          className="w-4 h-4 text-[#6A6158] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Search treaties by name, nation, or region..."
          className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF8F4] border border-[#C9BFAF] rounded text-[#1A1816] placeholder-[#8A8177] focus:outline-none focus:border-[#562540]"
        />
      </div>

      <div className="space-y-8">
        {groupedTreaties.map((group) => (
          <section key={group.era} className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#1A1816] pb-1.5 border-b border-[#E5DDD0]">
              {group.era}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {group.items.map((item) => (
                <button
                  key={item.tagId}
                  type="button"
                  onClick={() => onSelectTreatyByTagId(item.tagId)}
                  className="text-left p-3.5 rounded border border-[#DCD3C4] bg-[#F5F0E7] hover:bg-[#EDE5D7] hover:border-[#562540] transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#562540] diacritic-safe">
                      {item.shortName}
                    </span>
                    <span className="text-[11px] font-mono text-[#6A6158] shrink-0">
                      {item.year}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#1A1816] leading-snug line-clamp-2 diacritic-safe">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[#524B43] line-clamp-2 leading-snug diacritic-safe">
                    {item.indigenousParties}
                  </p>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
