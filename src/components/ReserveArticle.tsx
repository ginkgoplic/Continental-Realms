import { ArrowLeft, ExternalLink, MapPin } from 'lucide-react';
import type { ReserveRecord } from '../data/reservesMetadata';
import { buildReserveFallbackParagraphs } from '../utils/reserveMatching';

interface ReserveArticleProps {
  reserve: ReserveRecord;
  effectiveNationColor: string;
  onOpenMatchedCountry: (countryId: string) => void;
  onClose: () => void;
}

export function ReserveArticle({
  reserve,
  effectiveNationColor,
  onOpenMatchedCountry,
  onClose,
}: ReserveArticleProps) {
  const paragraphs = buildReserveFallbackParagraphs(reserve);

  const methodLabel =
    reserve.matchMethod === 'override'
      ? 'Curated Nation Attribution'
      : reserve.matchMethod === 'name'
      ? 'Community & Name Record Match'
      : reserve.matchMethod === 'spatial'
      ? reserve.isSharedDominant
        ? 'Primary Territory Overlap (Dominant)'
        : 'Territory Containment Match'
      : 'Geographic Proximity Estimate';

  const typeDescription =
    reserve.altype === 'Land Claim'
      ? 'Comprehensive modern land-claim settlement parcels held under constitutional self-government or treaty agreements, typically carrying collective fee-simple title and co-management rights.'
      : reserve.altype === 'Indian Land'
      ? 'Special federal land-title designation distinct from standard Indian Act reserves, reflecting historic community and Crown jurisdiction disputes.'
      : 'Indian Reserve tracts demarcated under historic treaties or federal statutory administration for First Nations communities, representing a fraction of broader ancestral First Country homelands.';

  return (
    <div className="space-y-8">
      <header className="border border-[#C9BFAF] rounded overflow-hidden bg-[#24211E] text-[#FAF8F4] px-6 py-7 sm:px-8 sm:py-9">
        <div
          className="h-1.5 -mx-6 sm:-mx-8 -mt-7 sm:-mt-9 mb-6"
          style={{ backgroundColor: effectiveNationColor }}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-mono tracking-wider uppercase text-[#D8CFC2]">
            {reserve.altype} · {reserve.name1}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs text-[#EFE8DC] hover:text-white underline underline-offset-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Close land article</span>
          </button>
        </div>

        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#FAF8F4] leading-tight mt-3 diacritic-safe">
          {reserve.displayName}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#E7DFD3]">
          <button
            type="button"
            onClick={() => onOpenMatchedCountry(reserve.matchedCountryId)}
            className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-white/20 bg-white/10 hover:bg-white/15 text-[#FAF8F4] text-xs font-medium transition-colors cursor-pointer"
          >
            <span
              className="w-2.5 h-2.5 rounded-xs border border-white/30 shrink-0"
              style={{ backgroundColor: effectiveNationColor }}
            />
            <span className="diacritic-safe">
              Matched Nation: {reserve.matchedCountryName}
            </span>
            <ExternalLink className="w-3 h-3 opacity-80" aria-hidden="true" />
          </button>

          {reserve.isSharedDominant && (
            <span className="text-xs text-[#E4CFA8]">
              Overlaps multiple territories (primary dominant match shown)
            </span>
          )}
          {reserve.matchMethod === 'estimated' && (
            <span className="text-xs text-[#D5CBC0]">
              Coastal / boundary proximity estimate
            </span>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-7 max-w-prose space-y-5">
          {paragraphs.map((para, idx) => (
            <p
              key={idx}
              className="text-[15.5px] leading-[1.78] text-[#2F2B26] diacritic-safe"
            >
              {para}
            </p>
          ))}

          <div className="mt-6 p-4 rounded border border-[#DCD3C4] bg-[#F3EEE5] text-xs text-[#433D36] leading-relaxed space-y-1.5">
            <p className="font-semibold text-[#1A1816] uppercase tracking-wider text-[10.5px]">
              Aboriginal Lands Context ({reserve.altype})
            </p>
            <p>{typeDescription}</p>
          </div>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <dl className="border-t border-b border-[#D6CCBC] divide-y divide-[#E5DDD0] text-sm">
            <div className="py-3.5 flex justify-between gap-4">
              <dt className="text-xs text-[#6A6158] shrink-0">Classification</dt>
              <dd className="text-xs font-semibold text-[#1A1816] text-right">
                {reserve.altype}
              </dd>
            </div>

            <div className="py-3.5">
              <dt className="text-xs text-[#6A6158] mb-1">Federal Record Name</dt>
              <dd className="text-xs font-mono text-[#1A1816] break-words">
                {reserve.name1}
              </dd>
            </div>

            <div className="py-3.5">
              <dt className="text-xs text-[#6A6158] mb-1.5">Matched First Country</dt>
              <dd>
                <button
                  type="button"
                  onClick={() => onOpenMatchedCountry(reserve.matchedCountryId)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#A61C1C] hover:underline cursor-pointer text-left diacritic-safe"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-xs border border-black/20 shrink-0"
                    style={{ backgroundColor: effectiveNationColor }}
                  />
                  <span>
                    {reserve.matchedCountryName}
                    {reserve.matchedNationName &&
                    reserve.matchedNationName !== reserve.matchedCountryName
                      ? ` (${reserve.matchedNationName})`
                      : ''}
                  </span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </button>
              </dd>
            </div>

            <div className="py-3.5">
              <dt className="text-xs text-[#6A6158] mb-1">Nation Attribution Method</dt>
              <dd className="text-xs text-[#2F2B26] leading-relaxed">{methodLabel}</dd>
            </div>

            {reserve.isSharedDominant && reserve.secondaryNationNames.length > 0 && (
              <div className="py-3.5">
                <dt className="text-xs text-[#6A6158] mb-1">
                  Overlapping / Shared Territories
                </dt>
                <dd className="text-xs text-[#2F2B26] leading-relaxed diacritic-safe">
                  {reserve.secondaryNationNames.join(' · ')}
                </dd>
              </div>
            )}

            {reserve.centerLonLat && (
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-xs text-[#6A6158] shrink-0 inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" aria-hidden="true" />
                  <span>Coordinates</span>
                </dt>
                <dd className="text-xs font-mono text-[#1A1816] text-right tabular-nums">
                  {Math.abs(reserve.centerLonLat[1]).toFixed(2)}°
                  {reserve.centerLonLat[1] >= 0 ? 'N' : 'S'},{' '}
                  {Math.abs(reserve.centerLonLat[0]).toFixed(2)}°
                  {reserve.centerLonLat[0] >= 0 ? 'E' : 'W'}
                </dd>
              </div>
            )}
          </dl>
        </aside>
      </div>
    </div>
  );
}
