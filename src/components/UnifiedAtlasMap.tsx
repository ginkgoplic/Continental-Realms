import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Minus,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { UI_STRINGS } from '../i18n/ui';
import {
  FIRST_COUNTRIES,
  LANGUAGE_FAMILY_LEGEND,
  NISHNAWBE_ASKI_COUNTRY,
  WENDAKE_EHEN_COUNTRY,
  REGION_GROUPS,
  getPopulationCitation,
  getPrimaryAgreementForSelection,
} from '../data/countriesMetadata';
import {
  ANISHINAABE_SUB_COLORS,
  CREELANDS_SUB_COLORS,
  DEFAULT_INDEX_NODES,
  FUTURE_SPOTLIGHTS,
  HAUDENOSAUNEE_SUB_COLORS,
  INUIT_SUB_COLORS,
  OYATE_SUB_COLORS,
  PROVINCE_COUNTRY_LABELS,
  TREATY_RESPECT_STEPS,
  type ProvinceMapViewId,
} from '../data/defaultIndexData';
import alaskaContextRaw from '../data/alaskaContextGeo.json';
import northAmericaContextRaw from '../data/northAmericaContextGeo.json';
import provincesData from '../data/provincesGeo.json';
import modernBordersData from '../data/modernBordersGeo.json';
import treatiesRaw from '../data/treatiesGeo.json';
import biomesRaw from '../data/biomesGeo.json';
import {
  OfficialFlag,
  PopupFlagBanner,
  getPopupFlagTheme,
  preloadAllVerifiedFlags,
  resolveCountryOfficialFlags,
  resolveEffectiveFlags,
} from './CountryFlag';
import { CountryFlagPicker } from './CountryFlagPicker';
import {
  HandTalkInlineRow,
  getHandTalkNationsForEntity,
  type HandTalkNation,
} from './HandTalkGlyphs';
import { useFlagOverrides } from '../contexts/FlagOverridesContext';
import { getCountryFlagKey } from '../services/flagStore';
import { FlatCampfireIcon } from './FlatCampfireIcon';
import { INDIGENOUS_CAPITALS, type IndigenousCapital } from '../data/capitalsData';
import {
  EqualEarthAtlasMap,
  type EqualEarthMapHandle,
  type TreatyRecord,
} from './EqualEarthAtlasMap';
import {
  ACTIVE_DEFAULT_GLOBE_VIEW,
  WorldProvincesGlobeMap,
  type WorldProvincesGlobeHandle,
} from './WorldProvincesGlobeMap';
import {
  ModernBordersOverlay,
  StaticCanadaDefs,
  StaticCanadaUnderlay,
} from './StaticCanadaBaseLayer';
import type { CountryRecord, LabelMode, LanguageColorGroup, PageId, SubGeom } from '../types';
import type { ReserveRecord } from '../data/reservesMetadata';
import { formatDisplayByMode, getSubNativeScript } from '../utils/labelMode';
import { useAuth } from '../contexts/AuthContext';
import type { SavedCountryColorsState } from '../services/colorStore';

export type MacroConfederacyKey = 'Wabanaki' | 'Denendeh';

export interface SelectedSubUnit {
  parentId: string;
  sub: SubGeom;
  index: number;
}

interface AlaskaPoly {
  id: string;
  name: string;
  subtitle: string;
  group: 'dene' | 'tlingit';
  d: string;
}

const NA_CONTEXT_POLYS = northAmericaContextRaw as {
  name: string;
  d: string;
  cx: number;
  cy: number;
}[];

function getInuitSubMeta(rawName: string): {
  displayName: string;
  nativeName?: string;
  subtitle: string;
} {
  const low = rawName.toLowerCase();
  if (low.includes('inuinnait') || low.includes('nunaput')) {
    return {
      displayName: 'Nunaput',
      nativeName: 'Inuinnait Nunangat',
      subtitle: 'Territory of Nunavut and Nunakput, Regions of Inuit Nunangat',
    };
  }
  if (low.includes('inuvialuit') || low.includes('nunakput')) {
    return {
      displayName: 'Nunakput',
      nativeName: 'Inuvialuit Nunangat',
      subtitle: 'Northwest Territory and\nRegion of Inuit Nunangat',
    };
  }
  if (low.includes('nunatsiavut')) {
    return {
      displayName: 'Nunatsiavut',
      subtitle: 'Region of Labrador\nand Inuit Nunangat',
    };
  }
  if (low.includes('nunavut')) {
    return {
      displayName: 'Nunavut',
      subtitle: 'Territory of Canada\nRegion of Inuit Nunangat',
    };
  }
  if (low.includes('nunavik')) {
    return {
      displayName: 'Nunavik',
      subtitle: 'Region of Québec\nand Inuit Nunangat',
    };
  }
  return {
    displayName: rawName,
    subtitle: 'Region of Inuit Nunangat',
  };
}

interface ProvGeo {
  id: string;
  name: string;
  color: string | null;
  d: string;
  cx: number;
  cy: number;
  area: number;
  bbox: [number, number, number, number];
}

interface ModernProvGeo {
  id: string;
  code: string;
  name: string;
  type: string;
  capital: string;
  population: string;
  signed1982: 'signed' | 'unsigned' | 'territory';
  note1982: string;
  d: string;
  cx: number;
  cy: number;
}

interface TreatyGeo {
  id: string;
  name: string;
  d: string;
  cx?: number;
  cy?: number;
}

interface BiomeGeo {
  id: string;
  name: string;
  color: string;
  description: string;
  d: string;
  cx: number;
  cy: number;
}

interface HoveredTip {
  title: string;
  script?: string;
  subtitle?: string;
  handTalkNations?: HandTalkNation[];
  x: number;
  y: number;
}

interface AtlasHoverTooltipHandle {
  setTip: (tip: HoveredTip | null) => void;
}

const AtlasHoverTooltip = forwardRef<
  AtlasHoverTooltipHandle,
  {
    containerSizeRef: MutableRefObject<{ w: number; h: number }>;
    isDraggingRef: MutableRefObject<boolean>;
  }
>(function AtlasHoverTooltip({ containerSizeRef, isDraggingRef }, ref) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const latestTipRef = useRef<HoveredTip | null>(null);
  const rafRef = useRef<number | null>(null);
  const contentRef = useRef<{
    title: string;
    script?: string;
    subtitle?: string;
    handTalkNations?: HandTalkNation[];
  } | null>(null);
  const [content, setContent] = useState<{
    title: string;
    script?: string;
    subtitle?: string;
    handTalkNations?: HandTalkNation[];
  } | null>(null);

  const applyTransform = useCallback(
    (tip: HoveredTip) => {
      const el = elRef.current;
      if (!el) return;
      const { w, h } = containerSizeRef.current;
      const tx = Math.min(tip.x + 14, w - 260);
      const ty = Math.max(12, Math.min(tip.y + 18, h - 92));
      el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    },
    [containerSizeRef]
  );

  useLayoutEffect(() => {
    if (content && latestTipRef.current && !isDraggingRef.current) {
      applyTransform(latestTipRef.current);
    }
  }, [content, applyTransform, isDraggingRef]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      setTip: (tip: HoveredTip | null) => {
        if (!tip || isDraggingRef.current) {
          latestTipRef.current = null;
          if (rafRef.current !== null) {
            window.cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
          }
          if (contentRef.current !== null) {
            contentRef.current = null;
            setContent(null);
          }
          return;
        }
        latestTipRef.current = tip;
        if (rafRef.current === null) {
          rafRef.current = window.requestAnimationFrame(() => {
            rafRef.current = null;
            const t = latestTipRef.current;
            if (!t || isDraggingRef.current) {
              if (contentRef.current !== null) {
                contentRef.current = null;
                setContent(null);
              }
              return;
            }
            const cur = contentRef.current;
            const prevHt = cur?.handTalkNations?.join(',') ?? '';
            const nextHt = t.handTalkNations?.join(',') ?? '';
            if (
              !cur ||
              cur.title !== t.title ||
              cur.script !== t.script ||
              cur.subtitle !== t.subtitle ||
              prevHt !== nextHt
            ) {
              const nextContent = {
                title: t.title,
                script: t.script,
                subtitle: t.subtitle,
                handTalkNations: t.handTalkNations,
              };
              contentRef.current = nextContent;
              setContent(nextContent);
            } else {
              applyTransform(t);
            }
          });
        }
      },
    }),
    [applyTransform, isDraggingRef]
  );

  if (!content) return null;

  return (
    <div
      ref={elRef}
      style={{ left: 0, top: 0, willChange: 'transform' }}
      className="pointer-events-none absolute z-30 bg-[#1A1816]/92 text-[#FAF8F4] px-2.5 py-1.5 rounded shadow-md border border-white/15 max-w-[260px]"
    >
      {content.script ? (
        <>
          <p className="text-xs font-semibold leading-snug diacritic-safe">{content.title}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <p className="text-[11px] font-semibold text-[#FAF8F4] leading-tight diacritic-safe native-script-fallback">
              {content.script}
            </p>
            {content.handTalkNations && content.handTalkNations.length > 0 && (
              <HandTalkInlineRow
                nations={content.handTalkNations}
                height={20}
                gapClassName="gap-1"
                strokeWidth={8.5}
                className="text-[#FAF8F4]"
              />
            )}
          </div>
        </>
      ) : (
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold leading-snug diacritic-safe">{content.title}</p>
          {content.handTalkNations && content.handTalkNations.length > 0 && (
            <HandTalkInlineRow
              nations={content.handTalkNations}
              height={22}
              gapClassName="gap-1"
              strokeWidth={8.5}
              className="text-[#FAF8F4]"
            />
          )}
        </div>
      )}
      {content.subtitle && (
        <p className="text-[10px] text-[#C9BFAF] leading-tight mt-0.5 whitespace-pre-line">
          {content.subtitle}
        </p>
      )}
    </div>
  );
});

interface GenericPopup {
  title: string;
  subtitle?: string;
  kicker?: string;
  population?: string;
  body: string;
  question?: string;
  color: string;
  bbox?: [number, number, number, number];
}

const ALASKA_CONTEXT = alaskaContextRaw as AlaskaPoly[];
const HARMONIZED_PROVS = provincesData.provinces as ProvGeo[];
const REGION_STATES = provincesData.regionStates as ProvGeo[];
const MODERN_PROVS = (
  (modernBordersData as { modernProvinces?: ModernProvGeo[] }).modernProvinces ?? []
);
const NISHNAWBE_ASKI = (
  modernBordersData as {
    nishnawbeAski?: { id: string; name: string; d: string; cx: number; cy: number };
  }
).nishnawbeAski;
const TREATIES = treatiesRaw as TreatyGeo[];
const BIOMES = biomesRaw as BiomeGeo[];

// Wide continental viewBox showing North America (Alaska, US, Greenland) around Canada
const MAP_VB = { x: -240, y: -195, w: 1840, h: 1290 };

const MODERN_PALETTE: Record<string, string> = {
  BC: '#B4C4B0',
  AB: '#D7CBB3',
  SK: '#DFD4B4',
  MB: '#C2CCB8',
  ON: '#D3C3B4',
  QC: '#C1C9D6',
  NB: '#D8C0B4',
  NS: '#BDD0D4',
  PE: '#D6B6B2',
  NL: '#C4C0D4',
  YT: '#C9D0BC',
  NT: '#BFCED2',
  NU: '#C6C2D6',
};

const TREATY_PALETTE = [
  '#4B2E6B',
  '#2D5A43',
  '#2C536A',
  '#8C3B2B',
  '#7E6028',
  '#5D3E63',
  '#3A6B5C',
  '#6B3548',
  '#3B5B78',
  '#6E5E35',
  '#4E6B3A',
  '#2F6364',
];

const REGION_COLORS = ['#A61C1C', '#244736', '#9A6B22', '#2C536A', '#6B3548', '#4B2E6B'];
const NOTEWORTHY_GROUPS = new Set(['Wabanaki', 'Haudenosaunee', 'Haudenosauneega', 'Iroquoia']);

function normalizeAscii(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function formatPopulationHeading(
  country: CountryRecord,
  selectedSub?: SelectedSubUnit | null
): string {
  if (country.id === 'fc-0') {
    if (selectedSub) {
      const low = selectedSub.sub.name.toLowerCase();
      if (low.includes('inuinnait') || low.includes('nunaput')) return 'Inuinnait pop.';
      if (low.includes('nunatsiavut')) return 'Nunatsiavummiut pop.';
      if (low.includes('nunavut')) return 'Nunavummiut pop.';
      if (low.includes('inuvialuit') || low.includes('nunakput')) return 'Inuvialuit pop.';
      if (low.includes('nunavik')) return 'Nunavimmiut pop.';
    }
    return 'Inuit pop.';
  }
  if (country.id === 'fc-10' && selectedSub) {
    const pm = selectedSub.sub.name.match(/\(([^)]+)\)/);
    if (pm) return `${pm[1].trim()} pop.`;
  }
  if (country.id === 'fc-11' && selectedSub) {
    const subNorm = normalizeAscii(selectedSub.sub.name);
    if (subNorm.includes('nakawe') || subNorm.includes('saulteaux')) {
      return 'Saulteaux pop.';
    }
  }
  if (country.id === 'fc-72') return 'Dënësuliné pop.';
  if (country.id === 'fc-12') return 'Métis pop.';
  if (country.id === 'fc-4') return 'Wendat pop.';
  if (country.id === 'fc-78') {
    if (selectedSub) {
      const subNorm = normalizeAscii(selectedSub.sub.name);
      if (subNorm.includes('ininiwask') || subNorm.includes('eastern swampy')) {
        return 'E Swampy Cree pop.';
      }
      if (subNorm.includes('nehinawask') || subNorm.includes('western swampy')) {
        return 'W Swampy Cree pop.';
      }
      const pm = selectedSub.sub.name.match(/\(([^)]+)\)/);
      return pm ? `${pm[1].trim()} pop.` : 'Cree pop.';
    }
    return 'Michetiwak pop.';
  }
  if (country.id === 'fc-30' && selectedSub) {
    const low = selectedSub.sub.name.toLowerCase();
    if (low.includes('tsawwassen') || low.includes('sc̓əwaθen') || low.includes('scəwaθen')) return 'Tsawwassen pop.';
    if (low.includes('musqueam') || low.includes('šxʷməθ') || low.includes('xwmeth')) return 'Musqueam pop.';
    if (low.includes('tsleil') || low.includes('səl̓il') || low.includes('selil')) return 'Tsleil-Waututh pop.';
    if (low.includes('kwantlen') || low.includes('sq̓ʷa:n') || low.includes('qwan')) return 'Kwantlen pop.';
    if (low.includes('katzie') || low.includes('sq̓ə́yc') || low.includes('qeyc')) return 'Katzie pop.';
    if (low.includes('kwikwetlem') || low.includes('skʷikʷ') || low.includes('kwik')) return 'Kwikwetlem pop.';
    if (low.includes('qayqayt') || low.includes('sqəyq')) return 'Qayqayt pop.';
  }
  if (country.id === 'fc-13') return 'Oyate pop.';
  return `${country.populationDemonym ?? country.nationName} pop.`;
}

function getActivePopulationLabel(
  country: CountryRecord,
  selectedSub?: SelectedSubUnit | null
): string {
  if (country.id === 'fc-0' && selectedSub) {
    const low = selectedSub.sub.name.toLowerCase();
    if (low.includes('inuinnait') || low.includes('nunaput')) return '~2,800';
    if (low.includes('nunatsiavut')) return '2,095';
    if (low.includes('nunavut')) return '30,865';
    if (low.includes('inuvialuit') || low.includes('nunakput')) return '3,145';
    if (low.includes('nunavik')) return '12,590';
  }
  if (country.id === 'fc-10' && selectedSub && country.populationSubgroups?.length) {
    const pm = selectedSub.sub.name.match(/\(([^)]+)\)/);
    if (pm) {
      const parenNorm = `(${normalizeAscii(pm[1].trim())})`;
      const exact = country.populationSubgroups.find((sg) =>
        normalizeAscii(sg.label).includes(parenNorm)
      );
      if (exact) return exact.count;
    }
  }
  if (country.id === 'fc-78' && selectedSub && country.populationSubgroups?.length) {
    const rawSub = selectedSub.sub.name;
    const pm = rawSub.match(/\(([^)]+)\)/);
    if (pm) {
      const parenNorm = `(${normalizeAscii(pm[1].trim())})`;
      const exact = country.populationSubgroups.find((sg) =>
        normalizeAscii(sg.label).includes(parenNorm)
      );
      if (exact) return exact.count;
    }
    const subNorm = normalizeAscii(rawSub);
    const keyPrefixes = [
      { test: 'eeyou', target: 'eeyou' },
      { test: 'ililiwask', target: 'ililiwask' },
      { test: 'ininiwask', target: 'ininiwask' },
      { test: 'nehinawask', target: 'nehinawask' },
      { test: 'nihithaw', target: 'nihithaw' },
      { test: 'nehiyaw', target: 'nehiyaw' },
      { test: 'nihiyaw', target: 'nehiyaw' },
      { test: 'ithiniw', target: 'nehiyaw' },
    ];
    for (const kp of keyPrefixes) {
      if (subNorm.includes(kp.test)) {
        const hit = country.populationSubgroups.find((sg) =>
          normalizeAscii(sg.label).includes(kp.target)
        );
        if (hit) return hit.count;
      }
    }
  }
  if (country.id === 'fc-30' && selectedSub) {
    const low = selectedSub.sub.name.toLowerCase();
    if (low.includes('tsawwassen') || low.includes('sc̓əwaθen') || low.includes('scəwaθen')) return '~500';
    if (low.includes('musqueam') || low.includes('šxʷməθ') || low.includes('xwmeth')) return '~1,400';
    if (low.includes('tsleil') || low.includes('səl̓il') || low.includes('selil')) return '~600';
    if (low.includes('kwantlen') || low.includes('sq̓ʷa:n') || low.includes('qwan')) return '~400';
    if (low.includes('katzie') || low.includes('sq̓ə́yc') || low.includes('qeyc')) return '~600';
    if (low.includes('kwikwetlem') || low.includes('skʷikʷ') || low.includes('kwik')) return '~130';
    if (low.includes('qayqayt') || low.includes('sqəyq')) return '~250';
  }
  return country.populationLabel;
}

function getSplitButtonLabel(country: CountryRecord, isSplit: boolean): string {
  const count = country.subGeoms?.length ?? 0;
  if (country.id === 'fc-10') return isSplit ? '1 Confederation' : '6 Countries';
  if (country.id === 'fc-0') return isSplit ? '1 Country' : '4 Territories';
  if (country.id === 'fc-8') return isSplit ? '1 Country' : '8 Districts';
  if (country.id === 'fc-14') return isSplit ? '1 Country' : '3 Countries';
  if (country.id === 'fc-30') return isSplit ? '1 Region' : '7 təməxʷs';
  if (country.id === 'fc-57') return isSplit ? '1 Country' : '2 Territories';
  return isSplit ? '1 Homeland' : `${count} Territories`;
}

function noBreakNuu(text: string): string {
  return text.replace(/Nuu-chah-nulth/gi, (m) => m.replace(/-/g, '\u2011'));
}

function isTsuutina(c: CountryRecord): boolean {
  return c.nationName.toLowerCase().includes('tsuut') || c.displayName.startsWith('Tsúùt');
}

function isMikmaki(c: CountryRecord): boolean {
  return c.displayName === "Mi'kma'ki";
}

function getSubColor(parent: CountryRecord, idx: number): string {
  if (parent.id === 'fc-0') return INUIT_SUB_COLORS[idx % INUIT_SUB_COLORS.length];
  if (parent.id === 'fc-78') return CREELANDS_SUB_COLORS[idx % CREELANDS_SUB_COLORS.length];
  if (parent.id === 'fc-11') return ANISHINAABE_SUB_COLORS[idx % ANISHINAABE_SUB_COLORS.length];
  if (parent.id === 'fc-10') return HAUDENOSAUNEE_SUB_COLORS[idx % HAUDENOSAUNEE_SUB_COLORS.length];
  if (parent.id === 'fc-13') return OYATE_SUB_COLORS[idx % OYATE_SUB_COLORS.length];
  return parent.fillColor;
}

function getSubUnitRelationLabel(parent: CountryRecord): string {
  if (isMikmaki(parent)) return "District of Mi'kma'ki";
  if (parent.id === 'fc-13') return 'Očhéthi Šakówiŋ Country';
  if (parent.subUnitRank === 'country') return `Country of ${parent.displayName}`;
  if (parent.subUnitRank === 'territory') return `Territory of ${parent.displayName}`;
  return `Region of ${parent.displayName}`;
}

function getCountryRelationLabel(country: CountryRecord): string | null {
  if (country.id === 'fc-40') return "Country of Kwakwa̱ka̱'wakw A̱wi'nakola";
  if (country.macroCountry === 'Denendeh') {
    if (isTsuutina(country)) {
      return 'Tsuut’ina Country · Denendeh · Blackfoot Confederacy';
    }
    const TERRITORY_IDS = new Set(['fc-61', 'fc-62', 'fc-63', 'fc-64', 'fc-71', 'fc-72']);
    if (TERRITORY_IDS.has(country.id)) {
      const demonym = country.id === 'fc-71' ? 'Yellowknives' : (country.nationInParens ?? country.nationName);
      return `${demonym} Territory · Denendeh`;
    }
    const demonym = country.nationInParens ?? country.nationName;
    return `${demonym} Country · Denendeh`;
  }
  if (country.macroCountry === 'Wabanaki') return 'Confederated Nation of Wabanakia';
  if (country.macroCountry === 'Blackfoot Country') return 'Blackfoot Confederacy';
  return null;
}

function cleanRegionName(raw: string): string {
  return raw.replace(/[\u1400-\u167F\u4E00-\u9FFF]+/g, '').split('|')[0].trim();
}

export interface UnifiedAtlasMapProps {
  activePage: PageId;
  /** Remembered base layer ('countries' | 'provinces') used when entering Politics mode */
  lastBaseLayer: 'countries' | 'provinces';
  selectedCountryId: string | null;
  onSelectCountry: (id: string | null) => void;
  selectedMacro: MacroConfederacyKey | null;
  onSelectMacro: (m: MacroConfederacyKey | null) => void;
  selectedSub: SelectedSubUnit | null;
  onSelectSub: (s: SelectedSubUnit | null) => void;
  selectedCapitalId?: string | null;
  onSelectCapital?: (id: string | null) => void;
  treatyViewActive: boolean;
  onChangeTreatyView: (v: boolean) => void;
  selectedTreaty: TreatyRecord | null;
  onSelectTreaty: (t: TreatyRecord | null) => void;
  onTreatiesLoaded?: (treaties: TreatyRecord[]) => void;
  reservesActive?: boolean;
  onChangeReservesActive?: (v: boolean) => void;
  selectedReserve?: ReserveRecord | null;
  onSelectReserve?: (r: ReserveRecord | null) => void;
  provinceView: ProvinceMapViewId;
  onChangeProvinceView: (v: ProvinceMapViewId) => void;
  treatyStep: number;
  onChangeTreatyStep: (s: number) => void;
  labelMode?: LabelMode;
  onChangeLabelMode?: (mode: LabelMode) => void;
  savedColorsState?: SavedCountryColorsState;
  colorOverrides?: Record<string, string>;
  onPreviewColor?: (colorKey: string, hex: string | null) => void;
  onSaveCountryColor?: (params: {
    colorKey: string;
    articleKey?: string | null;
    hex: string;
    builtInColor: string;
  }) => Promise<void>;
  onWorldProjectionModeChange?: (mode: 'globe' | 'atlas') => void;
  onScrollToContent?: () => void;
}

export function UnifiedAtlasMap({
  activePage,
  lastBaseLayer: _lastBaseLayer,
  selectedCountryId,
  onSelectCountry,
  selectedMacro,
  onSelectMacro,
  selectedSub,
  onSelectSub,
  selectedCapitalId = null,
  onSelectCapital,
  treatyViewActive: showTreaties,
  onChangeTreatyView,
  selectedTreaty,
  onSelectTreaty: setSelectedTreaty,
  onTreatiesLoaded,
  reservesActive = false,
  onChangeReservesActive,
  selectedReserve = null,
  onSelectReserve,
  provinceView,
  onChangeProvinceView,
  treatyStep,
  onChangeTreatyStep,
  labelMode = 'all',
  onChangeLabelMode,
  savedColorsState,
  colorOverrides = {},
  onPreviewColor,
  onSaveCountryColor,
  onWorldProjectionModeChange,
  onScrollToContent: _onScrollToContent,
}: UnifiedAtlasMapProps) {
  const { isOwner } = useAuth();
  const { getFlagOverride } = useFlagOverrides();
  const getEffectiveCountryColor = (c: CountryRecord) =>
    colorOverrides[c.id] ?? c.fillColor;
  const getEffectiveSubColor = (parent: CountryRecord, idx: number, isNunaput = false) =>
    colorOverrides[`${parent.id}::sub-${idx}`] ??
    (isNunaput ? '#EDF6FC' : getSubColor(parent, idx));
  const mapLayer: 'countries' | 'provinces' =
    activePage === 'countries' ? 'countries' : 'provinces';

  const isPolitics = false;

  // Country-over-province flip mode triggered by clicking a country text name on a Provinces/Region-States map
  const [countryOverProvince, setCountryOverProvince] = useState(false);

  // Bottom-right Modern Borders toggle (now includes US states + Greenland!)
  const [showModernBorders, setShowModernBorders] = useState(false);

  // Independent layer toggles for Provinces/Realms view
  const [showCanadianProvinces, setShowCanadianProvinces] = useState(false);
  const [showGlobalProvinces, setShowGlobalProvinces] = useState(false);
  const [showRegionStatesLayer, setShowRegionStatesLayer] = useState(false);
  const [showWorldlyRealms, setShowWorldlyRealms] = useState(true);
  const [showRealmCharacters, setShowRealmCharacters] = useState(true);
  const [showAdditionalScripts, setShowAdditionalScripts] = useState(false);
  const [showAdditionalNames, setShowAdditionalNames] = useState(false);
  const [showSimplifiedRealms, setShowSimplifiedRealms] = useState(false);
  const worldGlobeRef = useRef<WorldProvincesGlobeHandle | null>(null);
  const worldProjectionMode: 'globe' | 'atlas' = 'globe';
  const [worldGlobeZoom, setWorldGlobeZoom] = useState(ACTIVE_DEFAULT_GLOBE_VIEW.zoom);
  const { lang, setLang } = useLanguage();
  const ui = UI_STRINGS[lang];
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    onWorldProjectionModeChange?.('globe');
  }, [onWorldProjectionModeChange]);
  useEffect(() => {
    if (!langMenuOpen) return;
    const handleOutside = (ev: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(ev.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleEsc = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [langMenuOpen]);
  const handleWorldGlobeZoomChange = useCallback((z: number) => {
    setWorldGlobeZoom((prev) => (Math.abs(prev - z) < 0.04 ? prev : z));
  }, []);

  // Split macro-countries on the map
  const [splitOrder, setSplitOrder] = useState<string[]>(['fc-78', 'Wabanaki', 'Denendeh']);
  const splitSet = useMemo(() => new Set(splitOrder), [splitOrder]);

  // Split Region-States on the 6 Region-States map
  const [splitRegions, setSplitRegions] = useState<Set<string>>(() => new Set());

  // Generic popup for Provinces, Future spotlights, Treaties, Constitution 1982, or Biomes
  const [genericPopup, setGenericPopup] = useState<GenericPopup | null>(null);

  // Right-side Index defaults CLOSED!
  const [indexOpen, setIndexOpen] = useState(false);
  // Active sort mode: null = curated DEFAULT_INDEX_NODES list! Clicking active tab again returns to null.
  const [sortMode, setSortMode] = useState<'country' | 'nation' | 'region' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [legendCardOpen, setLegendCardOpen] = useState(true);
  const [selectedLanguageGroup, setSelectedLanguageGroup] = useState<LanguageColorGroup | null>(null);

  // Hover state & compact tooltip (tooltip isolated via imperative rAF/transform handle to avoid full-map re-renders)
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const tooltipRef = useRef<AtlasHoverTooltipHandle | null>(null);
  const setHoveredTip = useCallback((tip: HoveredTip | null) => {
    tooltipRef.current?.setTip(tip);
  }, []);
  const indexOpenRef = useRef(indexOpen);
  indexOpenRef.current = indexOpen;
  useEffect(() => {
    if (!indexOpen) {
      setHoveredId((prev) => (prev === null ? null : null));
    }
  }, [indexOpen]);
  const handleMapHoverId = useCallback((id: string | null) => {
    if (indexOpenRef.current) {
      setHoveredId(id);
    }
  }, []);

  // Zoom & pan + ocean-click scroll-zoom toggle!
  const [wheelZoomEnabled, setWheelZoomEnabled] = useState(false);
  const [mapTransform, setMapTransform] = useState({ scale: 1, tx: 0, ty: 0 });
  const isZoomed = mapTransform.scale > 1.02;
  const panStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origTx: number;
    origTy: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, origTx: 0, origTy: 0, moved: false });

  // Sticky dragged info-window pixel position (persists across country/province switches!)
  const [pinnedPos, setPinnedPos] = useState<{ left: number; top: number } | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, origLeft: 0, origTop: 0, moved: false });

  const [containerSize, setContainerSize] = useState({ w: 1200, h: 720 });
  const containerSizeRef = useRef(containerSize);
  containerSizeRef.current = containerSize;
  const isDraggingCardRef = useRef(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapGroupRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<EqualEarthMapHandle | null>(null);
  const livePanRef = useRef<{ tx: number; ty: number }>({ tx: 0, ty: 0 });
  const [popTipOpen, setPopTipOpen] = useState(false);
  const [popCiteOpen, setPopCiteOpen] = useState(false);
  const [leafletZoom, setLeafletZoom] = useState(1.0);
  const handleLeafletZoomChange = useCallback((z: number) => {
    setLeafletZoom((prev) => (Math.abs(prev - z) < 0.04 ? prev : z));
  }, []);
  const [showIndigenousCountries, setShowIndigenousCountries] = useState(true);
  const [countryOpacity, setCountryOpacity] = useState(1);
  const [canadaOnly, setCanadaOnly] = useState(true);
  const [showDottedLines, setShowDottedLines] = useState(false);
  const [reservesLoading, setReservesLoading] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [cardExpanded, setCardExpanded] = useState(false);
  const [selectedAnchor, setSelectedAnchor] = useState<{
    x: number;
    y: number;
    textRight?: number;
    textBottom?: number;
    textTop?: number;
  } | null>(null);
  const [pillDragPos, setPillDragPos] = useState<{ left: number; top: number } | null>(null);
  const pillDragPosRef = useRef<{ left: number; top: number } | null>(null);
  pillDragPosRef.current = pillDragPos;
  const flagPillRef = useRef<HTMLDivElement | null>(null);
  const flagAnchorMetaRef = useRef<{
    isMikmaqFlag: boolean;
    containerW: number;
    containerH: number;
  }>({ isMikmaqFlag: false, containerW: 1200, containerH: 800 });
  const pillDragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, origLeft: 0, origTop: 0, moved: false });

  const handleLiveAnchorChange = useCallback(
    (
      anchor: {
        x: number;
        y: number;
        textRight?: number;
        textBottom?: number;
        textTop?: number;
      } | null
    ) => {
      const el = flagPillRef.current;
      if (!el || !anchor) return;
      if (pillDragRef.current.active || pillDragPosRef.current) return;
      const { isMikmaqFlag, containerW, containerH } = flagAnchorMetaRef.current;
      const hasTextBoxAnchor = anchor.textRight !== undefined && anchor.textBottom !== undefined;
      const flagHeight = 34;
      const anchorMidY =
        anchor.textTop !== undefined && anchor.textBottom !== undefined
          ? (anchor.textTop + anchor.textBottom) * 0.5
          : anchor.y;
      const left = Math.max(
        containerW >= 768 ? 104 : 12,
        Math.min(
          containerW - 96,
          hasTextBoxAnchor ? anchor.textRight! + 8 : anchor.x + 12
        )
      );
      const top = Math.max(
        54,
        Math.min(
          containerH - flagHeight - 16,
          isMikmaqFlag && anchor.textTop !== undefined
            ? anchor.textTop
            : hasTextBoxAnchor
            ? anchorMidY - flagHeight * 0.5
            : anchor.y - flagHeight - 4
        )
      );
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
    },
    []
  );

  useEffect(() => {
    preloadAllVerifiedFlags();
  }, []);

  useEffect(() => {
    setPopCiteOpen(false);
    setPopTipOpen(false);
    // Keep pillDragPos once the user has moved the flag so clicking a new country cycles it in place!
  }, [selectedCountryId, selectedMacro, selectedSub?.sub.name, selectedCapitalId, selectedTreaty?.id, selectedReserve?.id]);

  const useLeafletCountries = mapLayer === 'countries' && !isPolitics;
  const useWorldProvincesGlobe =
    mapLayer === 'provinces' && !isPolitics && !countryOverProvince;

  // Clear countryOverProvince when leaving provinces
  useEffect(() => {
    if (mapLayer !== 'provinces') setCountryOverProvince(false);
    setGenericPopup(null);
  }, [activePage, mapLayer]);

  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el) return;
    const update = () => {
      setContainerSize({ w: el.clientWidth || 1200, h: el.clientHeight || 720 });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Zoom around a specific client pointer (cursor-centered zoom!)
  const zoomAtPoint = (factor: number, clientX: number, clientY: number) => {
    const rect = mapContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = clientX - rect.left - rect.width / 2;
    const cy = clientY - rect.top - rect.height / 2;
    setMapTransform((prev) => {
      const nextScale = Math.max(1, Math.min(6, prev.scale * factor));
      if (nextScale <= 1.02) return { scale: 1, tx: 0, ty: 0 };
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        tx: cx - ratio * (cx - prev.tx),
        ty: cy - ratio * (cy - prev.ty),
      };
    });
  };

  // Wheel zooms toward mouse cursor whenever wheelZoomEnabled (ocean clicked once!) OR Ctrl/Cmd held (non-Leaflet SVG layers only)
  useEffect(() => {
    if (useLeafletCountries || useWorldProvincesGlobe) return;
    const el = mapContainerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement | null)?.closest('[data-atlas-index]')) return;
      if (!wheelZoomEnabled && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 0.85;
      zoomAtPoint(factor, e.clientX, e.clientY);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [wheelZoomEnabled, useLeafletCountries, useWorldProvincesGlobe]);

  const zoomCenter = (factor: number) => {
    if (useLeafletCountries) {
      if (factor > 1) leafletRef.current?.zoomIn();
      else leafletRef.current?.zoomOut();
      return;
    }
    if (useWorldProvincesGlobe) {
      if (factor > 1) worldGlobeRef.current?.zoomIn();
      else worldGlobeRef.current?.zoomOut();
      return;
    }
    const rect = mapContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    zoomAtPoint(factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  };

  const resetZoom = () => {
    if (useLeafletCountries) {
      leafletRef.current?.resetZoom();
      return;
    }
    if (useWorldProvincesGlobe) {
      worldGlobeRef.current?.resetView();
      return;
    }
    setMapTransform({ scale: 1, tx: 0, ty: 0 });
  };

  const selectedCountry = useMemo(
    () =>
      FIRST_COUNTRIES.find((c) => c.id === selectedCountryId) ??
      (selectedCountryId === 'treaty-9'
        ? NISHNAWBE_ASKI_COUNTRY
        : selectedCountryId === 'wendake-ehen'
        ? WENDAKE_EHEN_COUNTRY
        : null),
    [selectedCountryId]
  );

  const selectedCapital = useMemo(
    () => INDIGENOUS_CAPITALS.find((c) => c.id === selectedCapitalId) ?? null,
    [selectedCapitalId]
  );

  const countryById = useMemo(
    () => new Map(FIRST_COUNTRIES.map((c) => [c.id, c])),
    []
  );

  const deneCountries = useMemo(
    () =>
      FIRST_COUNTRIES.filter((c) => c.macroCountry === 'Denendeh').sort(
        (a, b) =>
          (a.relatedOrder ?? 50) - (b.relatedOrder ?? 50) ||
          a.displayName.localeCompare(b.displayName)
      ),
    []
  );

  const mainMapDeneCore = useMemo(
    () => deneCountries.filter((c) => !isTsuutina(c)),
    [deneCountries]
  );

  const wabanakiCountries = useMemo(
    () =>
      FIRST_COUNTRIES.filter((c) => c.macroCountry === 'Wabanaki').sort(
        (a, b) =>
          (a.relatedOrder ?? 50) - (b.relatedOrder ?? 50) ||
          a.displayName.localeCompare(b.displayName)
      ),
    []
  );

  const mikmakiCountry = useMemo(
    () => FIRST_COUNTRIES.find((c) => isMikmaki(c)) ?? null,
    []
  );

  const inuitCountry = useMemo(
    () => FIRST_COUNTRIES.find((c) => c.id === 'fc-0') ?? null,
    []
  );

  const macroMeta = useMemo(() => {
    const build = (key: MacroConfederacyKey, members: CountryRecord[], mapMembers: CountryRecord[]) => {
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      let totalPop = 0;
      for (const m of members) totalPop += m.population;
      for (const m of mapMembers) {
        const [bx, by, bw, bh] = m.bbox;
        minX = Math.min(minX, bx);
        minY = Math.min(minY, by);
        maxX = Math.max(maxX, bx + bw);
        maxY = Math.max(maxY, by + bh);
      }
      return {
        key,
        displayName: key,
        nativeScript: key === 'Wabanaki' ? 'Waponahkiyik' : 'ᑌᓀᐣᑌᐧ',
        subtitle:
          key === 'Wabanaki'
            ? 'People of the Dawnland · Confederacy'
            : 'Land of the People · Northern Dene Homelands',
        populationLabel: `~${totalPop.toLocaleString('en-CA')}`,
        fillColor:
          key === 'Wabanaki'
            ? colorOverrides['macro-Wabanaki'] ?? '#D8AE4E'
            : colorOverrides['macro-Denendeh'] ?? '#5E7757',
        bbox: [minX, minY, maxX - minX, maxY - minY] as [number, number, number, number],
        dotPos: key === 'Wabanaki' ? ([1135, 578] as [number, number]) : ([324.3, 62.5] as [number, number]),
        members,
        mapMembers,
        combinedD: mapMembers.map((m) => m.d).join(' '),
      };
    };
    return {
      Wabanaki: build('Wabanaki', wabanakiCountries, wabanakiCountries),
      Denendeh: build('Denendeh', deneCountries, mainMapDeneCore),
    };
  }, [wabanakiCountries, deneCountries, mainMapDeneCore, colorOverrides]);

  // Assign each of the 56 harmonized provinces to its nearest Region-State for double-click splitting!
  const regionChildrenMap = useMemo(() => {
    const map = new Map<string, ProvGeo[]>();
    for (const rs of REGION_STATES) map.set(rs.id, []);
    for (const p of HARMONIZED_PROVS) {
      let bestId = REGION_STATES[0]?.id ?? '';
      let bestDist = Infinity;
      for (const rs of REGION_STATES) {
        const dx = p.cx - rs.cx;
        const dy = p.cy - rs.cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDist) {
          bestDist = d2;
          bestId = rs.id;
        }
      }
      map.get(bestId)?.push(p);
    }
    return map;
  }, []);

  // Key special provinces from provincesGeo.json for Future & Treaty Respect steps
  const specialProvs = useMemo(() => {
    const find = (re: RegExp) => HARMONIZED_PROVS.find((p) => re.test(p.name));
    return {
      haida: find(/gwaiiland/i),
      nunakput: find(/nunakput/i),
      nunatsiavut: find(/nunatsiavut/i),
      nunavik: find(/nunavik/i),
      nunavut: find(/nunavut/i),
      eeyou: find(/eeyou istchee/i),
    };
  }, []);

  // Split key helpers
  const addSplitKey = (key: string) => {
    setSplitOrder((prev) => {
      if (prev.includes(key)) return prev;
      if (mikmakiCountry && key === mikmakiCountry.id) {
        const next = prev.filter((k) => k !== key);
        const wIdx = next.indexOf('Wabanaki');
        if (wIdx !== -1) {
          next.splice(wIdx + 1, 0, key);
          return next;
        }
        return [...next, 'Wabanaki', key];
      }
      return [...prev, key];
    });
  };

  const recombineKey = (key: string, keepSelectedCountry = false) => {
    setSplitOrder((prev) => {
      if (key === 'Wabanaki' && mikmakiCountry) {
        return prev.filter((k) => k !== 'Wabanaki' && k !== mikmakiCountry.id);
      }
      return prev.filter((k) => k !== key);
    });
    if (keepSelectedCountry) {
      if (selectedSub?.parentId === key) onSelectSub(null);
      return;
    }
    if (key === 'Wabanaki' && selectedCountry?.macroCountry === 'Wabanaki') {
      onSelectSub(null);
      onSelectCountry(null);
      onSelectMacro('Wabanaki');
    } else if (
      key === 'Denendeh' &&
      selectedCountry?.macroCountry === 'Denendeh' &&
      !isTsuutina(selectedCountry)
    ) {
      onSelectSub(null);
      onSelectCountry(null);
      onSelectMacro('Denendeh');
    } else if (selectedSub?.parentId === key) {
      onSelectSub(null);
    }
  };

  const getSplitLabel = (key: string): string => {
    if (key === 'Wabanaki' || key === 'Denendeh') return key;
    const found = countryById.get(key);
    return found ? noBreakNuu(found.displayName) : key;
  };

  // Macro click: 1st click selects & opens flag; 2nd click splits OPEN AND KEEPS macro selection active; keeps hovercard open if already expanded
  const handleMacroMapClick = (key: MacroConfederacyKey, openHovercard = false) => {
    setSelectedLanguageGroup(null);
    setGenericPopup(null);
    setSelectedTreaty(null);
    onSelectReserve?.(null);
    const keepOpen = openHovercard || cardExpanded;
    if (keepOpen) {
      setPinnedPos((prev) => prev ?? activePopupPos);
      setCardExpanded(true);
    } else {
      setCardExpanded(false);
    }
    if (selectedMacro === key) {
      addSplitKey(key);
      // Keep selectedMacro active so popup & article remain open just like Inuit Nunangat!
    } else {
      onSelectMacro(key);
      onSelectCountry(null);
      onSelectSub(null);
    }
  };

  // Macro label click: 1st click selects & spotlights; subsequent clicks split & rejoin without deselecting!
  const handleMacroLabelClick = (key: MacroConfederacyKey, openHovercard = false) => {
    setSelectedLanguageGroup(null);
    setGenericPopup(null);
    setSelectedTreaty(null);
    onSelectReserve?.(null);
    const keepOpen = openHovercard || cardExpanded;
    if (keepOpen) {
      setPinnedPos((prev) => prev ?? activePopupPos);
      setCardExpanded(true);
    } else {
      setCardExpanded(false);
    }
    if (selectedMacro === key) {
      if (splitSet.has(key)) {
        recombineKey(key);
      } else {
        addSplitKey(key);
      }
      return;
    }
    onSelectMacro(key);
    onSelectCountry(null);
    onSelectSub(null);
  };

  // Parent/macro-country label click: 1st click spotlights; subsequent clicks split/rejoin constituent countries!
  const handleParentLabelClick = (country: CountryRecord, openHovercard = false) => {
    setSelectedLanguageGroup(null);
    setGenericPopup(null);
    setSelectedTreaty(null);
    onSelectReserve?.(null);
    onSelectMacro(null);
    const keepOpen = openHovercard || cardExpanded;
    if (keepOpen) {
      setPinnedPos((prev) => prev ?? activePopupPos);
      setCardExpanded(true);
    } else {
      setCardExpanded(false);
    }
    const hasSubs = Boolean(
      (country.subGeoms && country.subGeoms.length > 0) ||
        country.id === 'fc-14' ||
        country.id === 'fc-57'
    );
    if (selectedCountryId === country.id && !selectedSub) {
      if (hasSubs) {
        if (splitSet.has(country.id)) {
          recombineKey(country.id, true);
        } else {
          addSplitKey(country.id);
        }
      }
      return;
    }
    onSelectCountry(country.id);
    onSelectSub(null);
  };

  const handleCountryMapClick = (country: CountryRecord, openHovercard = false) => {
    setSelectedLanguageGroup(null);
    setGenericPopup(null);
    setSelectedTreaty(null);
    onSelectReserve?.(null);
    onSelectMacro(null);
    const keepOpen = openHovercard || cardExpanded;
    const hasSubs = Boolean(
      (country.subGeoms && country.subGeoms.length > 0) ||
        country.id === 'fc-14' ||
        country.id === 'fc-57'
    );
    if (keepOpen) {
      setPinnedPos((prev) => prev ?? activePopupPos);
      setCardExpanded(true);
      if (selectedCountryId !== country.id || selectedSub) {
        onSelectCountry(country.id);
        onSelectSub(null);
      }
      return;
    }
    setCardExpanded(false);
    if (selectedCountryId === country.id && !selectedSub) {
      if (hasSubs && !splitSet.has(country.id)) {
        addSplitKey(country.id);
      } else {
        onSelectCountry(null);
      }
    } else {
      onSelectCountry(country.id);
      onSelectSub(null);
    }
  };

  const handleDirectorySelect = (country: CountryRecord, openHovercard = true) => {
    setSelectedLanguageGroup(null);
    setGenericPopup(null);
    setSelectedTreaty(null);
    onSelectReserve?.(null);
    onSelectMacro(null);
    onSelectSub(null);
    if (openHovercard) {
      setPinnedPos((prev) => prev ?? activePopupPos);
      setCardExpanded(true);
    } else {
      setCardExpanded(false);
      if (selectedCountryId === country.id) {
        onSelectCountry(null);
        return;
      }
    }
    if (country.macroCountry === 'Wabanaki' && !splitSet.has('Wabanaki')) addSplitKey('Wabanaki');
    if (country.macroCountry === 'Denendeh' && !isTsuutina(country) && !splitSet.has('Denendeh')) {
      addSplitKey('Denendeh');
    }
    onSelectCountry(country.id);
  };

  const handleSelectSubUnit = (
    parent: CountryRecord,
    sub: SubGeom,
    index: number,
    openHovercard = false
  ) => {
    setSelectedLanguageGroup(null);
    setGenericPopup(null);
    setSelectedTreaty(null);
    onSelectReserve?.(null);
    onSelectMacro(null);
    onSelectCountry(parent.id);
    const keepOpen = openHovercard || cardExpanded;
    if (keepOpen) {
      setPinnedPos((prev) => prev ?? activePopupPos);
      setCardExpanded(true);
      onSelectSub({ parentId: parent.id, sub, index });
      return;
    }
    setCardExpanded(false);
    if (selectedSub?.parentId === parent.id && selectedSub.sub.name === sub.name) {
      onSelectSub(null);
    } else {
      onSelectSub({ parentId: parent.id, sub, index });
    }
  };

  const closePopup = () => {
    setSelectedLanguageGroup(null);
    setSelectedTreaty(null);
    onSelectReserve?.(null);
    onSelectCountry(null);
    onSelectMacro(null);
    onSelectSub(null);
    onSelectCapital?.(null);
    setGenericPopup(null);
    setPopTipOpen(false);
    setCardExpanded(false);
    setSelectedAnchor(null);
    setPillDragPos(null);
    pillDragPosRef.current = null;
    // Intentionally keep pinnedPos so next popup re-opens where the user last closed it
  };

  // Persistent macro toggle dots (ON / filled = together; OFF / hollow = split apart!)
  const splitMacroDots = useMemo(() => {
    const specs: { key: string; label: string; color: string; x: number; y: number }[] = [
      { key: 'fc-78', label: 'Creelands', color: colorOverrides['fc-78'] ?? countryById.get('fc-78')?.fillColor ?? '#CB6D45', x: 695.7, y: 430.7 },
      { key: 'fc-0', label: 'Inuit Nunangat', color: colorOverrides['fc-0'] ?? countryById.get('fc-0')?.fillColor ?? '#8DB3CB', x: 702.6, y: 334.6 },
      { key: 'Denendeh', label: 'Denendeh', color: macroMeta.Denendeh.fillColor, x: 324.3, y: 62.5 },
      { key: 'fc-58', label: 'Lingít Aaní', color: colorOverrides['fc-58'] ?? countryById.get('fc-58')?.fillColor ?? '#5E7757', x: 136.7, y: 287.2 },
      { key: 'fc-39', label: "Kwakwa̱ka̱'wakw A̱wi'nakola", color: colorOverrides['fc-39'] ?? countryById.get('fc-39')?.fillColor ?? '#497391', x: 148.8, y: 459.6 },
      { key: 'fc-38', label: noBreakNuu('Nuu-chah-nulth Hahoulthee'), color: colorOverrides['fc-38'] ?? countryById.get('fc-38')?.fillColor ?? '#5683A1', x: 143.3, y: 507.2 },
      { key: 'fc-11', label: 'Anishinaabewaki', color: colorOverrides['fc-11'] ?? countryById.get('fc-11')?.fillColor ?? '#BA4943', x: 715.8, y: 723.1 },
      { key: 'fc-10', label: 'Iroquoia', color: colorOverrides['fc-10'] ?? countryById.get('fc-10')?.fillColor ?? '#684E82', x: 961.6, y: 737.4 },
      { key: 'fc-13', label: 'Oyate Makoče', color: colorOverrides['fc-13'] ?? countryById.get('fc-13')?.fillColor ?? '#4A688C', x: 420.4, y: 659.3 },
      { key: 'fc-30', label: 'si:ɁemaɁɬ təməxʷ', color: colorOverrides['fc-30'] ?? countryById.get('fc-30')?.fillColor ?? '#6A9E7D', x: 171.2, y: 505.8 },
      { key: 'Wabanaki', label: 'Wabanaki', color: macroMeta.Wabanaki.fillColor, x: macroMeta.Wabanaki.dotPos[0], y: macroMeta.Wabanaki.dotPos[1] },
    ];
    return specs.map((s) => {
      const isSplit = splitSet.has(s.key);
      return {
        ...s,
        isTogether: !isSplit,
        isActive:
          s.key === 'Denendeh'
            ? selectedMacro === 'Denendeh'
            : s.key === 'Wabanaki'
            ? selectedMacro === 'Wabanaki'
            : selectedCountryId === s.key && !selectedSub,
        onToggle: () => {
          if (isSplit) {
            recombineKey(s.key);
          } else {
            addSplitKey(s.key);
          }
        },
      };
    });
  }, [splitSet, macroMeta, countryById, selectedMacro, selectedCountryId, selectedSub]);

  // Separate Inuit Nunangat so Denendeh renders ABOVE it by default, and hovering Inuit Nunangat raises it!
  // Also separate Nionwentsïo (fc-4) so it sits atop Wabanaki by default, while hovering/selecting/splitting Wabanaki raises Wabanaki above it.
  const otherStandalonePolygons = useMemo(
    () =>
      [...FIRST_COUNTRIES]
        .filter(
          (c) =>
            c.id !== 'fc-0' &&
            c.id !== 'fc-4' &&
            ((c.macroCountry !== 'Wabanaki' && c.macroCountry !== 'Denendeh') || isTsuutina(c))
        )
        .sort((a, b) => b.area - a.area),
    []
  );

  const nionwentsioCountry = useMemo(
    () => FIRST_COUNTRIES.find((c) => c.id === 'fc-4') ?? null,
    []
  );

  const isInuitHoveredOrSelected =
    hoveredId === 'fc-0' ||
    (hoveredId?.startsWith('fc-0-sub-') ?? false) ||
    selectedCountryId === 'fc-0';

  const isWabanakiOnTop =
    splitSet.has('Wabanaki') ||
    selectedMacro === 'Wabanaki' ||
    hoveredId === 'macro-Wabanaki' ||
    selectedCountry?.macroCountry === 'Wabanaki' ||
    wabanakiCountries.some((w) => w.id === hoveredId) ||
    Boolean(hoveredId?.startsWith('fc-8-sub-'));

  const isTlingitHighlighted =
    selectedCountryId === 'fc-58' ||
    hoveredId === 'fc-58' ||
    Boolean(hoveredId?.startsWith('fc-58-sub-'));

  const isWabanakiMemberSelected = Boolean(
    selectedCountry && selectedCountry.macroCountry === 'Wabanaki'
  );
  const isDenendehMemberSelected = Boolean(
    selectedCountry && selectedCountry.macroCountry === 'Denendeh' && !isTsuutina(selectedCountry)
  );

  const hasCountrySelection = Boolean(selectedCountryId || selectedMacro);

  const isCountryEntitySelected = (id: string) => {
    if (selectedMacro) {
      return selectedMacro === 'Denendeh'
        ? mainMapDeneCore.some((d) => d.id === id)
        : wabanakiCountries.some((w) => w.id === id);
    }
    return selectedCountryId === id;
  };

  // Filtered countries for directory search
  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FIRST_COUNTRIES;
    return FIRST_COUNTRIES.filter(
      (c) =>
        c.displayName.toLowerCase().includes(q) ||
        c.nationName.toLowerCase().includes(q) ||
        c.macroCountry.toLowerCase().includes(q) ||
        c.nationGroup.toLowerCase().includes(q) ||
        (c.secondaryGroup && c.secondaryGroup.toLowerCase().includes(q)) ||
        (c.nationInParens && c.nationInParens.toLowerCase().includes(q)) ||
        c.subs.some((s) => s.toLowerCase().includes(q)) ||
        c.region.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const byCountryGroups = useMemo(() => {
    const map = new Map<string, CountryRecord[]>();
    for (const c of filteredCountries) {
      if (!map.has(c.macroCountry)) map.set(c.macroCountry, []);
      map.get(c.macroCountry)!.push(c);
      if (c.secondaryGroup) {
        if (!map.has(c.secondaryGroup)) map.set(c.secondaryGroup, []);
        map.get(c.secondaryGroup)!.push(c);
      }
    }
    return [...map.entries()]
      .map(([key, items]) => ({
        key,
        items: [...items].sort(
          (a, b) =>
            (a.relatedOrder ?? 50) - (b.relatedOrder ?? 50) ||
            a.displayName.localeCompare(b.displayName)
        ),
        isNoteworthy: NOTEWORTHY_GROUPS.has(key),
      }))
      .sort((a, b) => a.key.localeCompare(b.key));
  }, [filteredCountries]);

  const byNationGroups = useMemo(() => {
    const map = new Map<string, CountryRecord[]>();
    for (const c of filteredCountries) {
      if (!map.has(c.nationGroup)) map.set(c.nationGroup, []);
      map.get(c.nationGroup)!.push(c);
      if (c.secondaryGroup === 'Blackfoot Country') {
        if (!map.has('Blackfoot')) map.set('Blackfoot', []);
        if (!map.get('Blackfoot')!.some((x) => x.id === c.id)) {
          map.get('Blackfoot')!.push(c);
        }
      }
    }
    return [...map.entries()]
      .map(([group, items]) => ({
        group,
        isNoteworthy: NOTEWORTHY_GROUPS.has(group),
        items: [...items].sort((a, b) => a.nationName.localeCompare(b.nationName)),
      }))
      .sort((a, b) => a.group.localeCompare(b.group));
  }, [filteredCountries]);

  const byRegionGroups = useMemo(
    () =>
      REGION_GROUPS.map((region) => ({
        region,
        items: filteredCountries
          .filter((c) => c.region === region)
          .sort((a, b) => a.displayName.localeCompare(b.displayName)),
      })).filter((g) => g.items.length > 0),
    [filteredCountries]
  );

  const toggleExpand = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Non-overlapping auto popup placement (strictly respects left nav rail + right index + selected bbox!)
  const activePopupBbox = useMemo(() => {
    if (genericPopup?.bbox) return genericPopup.bbox;
    if (selectedMacro) return macroMeta[selectedMacro].bbox;
    if (selectedCountry) return selectedCountry.bbox;
    return null;
  }, [genericPopup, selectedMacro, selectedCountry, macroMeta]);

  const autoPopoverPx = useMemo(() => {
    const cardW = 290;
    const cardH = 205;
    const leftSafe = containerSize.w >= 768 ? 104 : 14;
    const topSafe = 86;
    const bottomSafe = 66;
    const rightSafe =
      containerSize.w >= 1024 && indexOpen ? containerSize.w - 294 : containerSize.w - 16;
    const maxLeft = Math.max(leftSafe, rightSafe - cardW);
    const maxTop = Math.max(topSafe, containerSize.h - cardH - bottomSafe);

    if (!activePopupBbox) return { left: leftSafe, top: maxTop };

    const scale = Math.min(containerSize.w / MAP_VB.w, containerSize.h / MAP_VB.h);
    const offsetX = (containerSize.w - MAP_VB.w * scale) / 2;
    const offsetY = (containerSize.h - MAP_VB.h * scale) / 2;
    const [bx, by, bw, bh] = activePopupBbox;
    const sx1 = offsetX + (bx - MAP_VB.x) * scale;
    const sy1 = offsetY + (by - MAP_VB.y) * scale;
    const sx2 = sx1 + bw * scale;
    const sy2 = sy1 + bh * scale;

    const candidates = [
      { left: leftSafe, top: maxTop },
      { left: maxLeft, top: maxTop },
      { left: leftSafe, top: topSafe },
      { left: maxLeft, top: topSafe },
    ];

    const overlapArea = (c: { left: number; top: number }) => {
      const ix = Math.max(0, Math.min(c.left + cardW, sx2 + 10) - Math.max(c.left, sx1 - 10));
      const iy = Math.max(0, Math.min(c.top + cardH, sy2 + 10) - Math.max(c.top, sy1 - 10));
      return ix * iy;
    };

    let best = candidates[0];
    let bestScore = overlapArea(best);
    for (const cand of candidates) {
      const ov = overlapArea(cand);
      if (ov < bestScore) {
        best = cand;
        bestScore = ov;
      }
    }
    return best;
  }, [activePopupBbox, containerSize, indexOpen]);

  const activePopupPos = pinnedPos ?? autoPopoverPx;

  const onPopoverPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button, a, [data-popup-selectable]')) return;
    const current = pinnedPos ?? autoPopoverPx;
    isDraggingCardRef.current = true;
    setHoveredTip(null);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: current.left,
      origTop: current.top,
      moved: false,
    };
  };
  const onPopoverPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    if (!dragStateRef.current.moved && Math.hypot(dx, dy) > 4) {
      dragStateRef.current.moved = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    if (!dragStateRef.current.moved) return;
    setPinnedPos({
      left: Math.max(
        8,
        Math.min(containerSize.w - 296, dragStateRef.current.origLeft + dx)
      ),
      top: Math.max(
        8,
        Math.min(containerSize.h - 140, dragStateRef.current.origTop + dy)
      ),
    });
  };
  const onPopoverPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    dragStateRef.current.moved = false;
    isDraggingCardRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  };

  // Smooth, zero-lag ref-based drag-to-pan when zoomed
  const onMapPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isZoomed || e.button !== 0) return;
    livePanRef.current = { tx: mapTransform.tx, ty: mapTransform.ty };
    panStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origTx: mapTransform.tx,
      origTy: mapTransform.ty,
      moved: false,
    };
  };
  const onMapPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!panStateRef.current.active || !isZoomed) return;
    const dx = e.clientX - panStateRef.current.startX;
    const dy = e.clientY - panStateRef.current.startY;
    if (!panStateRef.current.moved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
      panStateRef.current.moved = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if pointer already released
      }
      if (mapGroupRef.current) {
        mapGroupRef.current.style.transition = 'none';
      }
    }
    if (!panStateRef.current.moved) return;
    const nextTx = panStateRef.current.origTx + dx;
    const nextTy = panStateRef.current.origTy + dy;
    livePanRef.current = { tx: nextTx, ty: nextTy };
    if (mapGroupRef.current) {
      mapGroupRef.current.style.transform = `translate(${nextTx}px, ${nextTy}px) scale(${mapTransform.scale})`;
    }
  };
  const onMapPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!panStateRef.current.active) return;
    const didMove = panStateRef.current.moved;
    panStateRef.current.active = false;
    if (didMove) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      const { tx, ty } = livePanRef.current;
      setMapTransform((prev) => ({ ...prev, tx, ty }));
      window.setTimeout(() => {
        panStateRef.current.moved = false;
      }, 0);
    }
  };

  const updateHoverPos = (e: React.MouseEvent, title: string, script?: string, subtitle?: string) => {
    const rect = mapContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHoveredTip({
      title: noBreakNuu(title),
      script,
      subtitle,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  // Helper to render Inuit Nunangat (so we can draw it BELOW Denendeh by default, and ABOVE when hovered/selected!)
  const renderInuitLayer = () => {
    if (!inuitCountry) return null;
    const isSel = selectedCountryId === inuitCountry.id;
    const isHov = hoveredId === inuitCountry.id;
    const isSplit = Boolean(inuitCountry.subGeoms && splitSet.has(inuitCountry.id));

    if (isSplit && inuitCountry.subGeoms) {
      const renderInuitSubPath = (
        sg: SubGeom,
        idx: number,
        forceDimHidden = false,
        mutedSibling = false
      ) => {
        const subKey = `fc-0-sub-${idx}`;
        const meta = getInuitSubMeta(sg.name);
        const isSubSel =
          selectedSub?.parentId === inuitCountry.id && selectedSub.sub.name === sg.name;
        const isSubHov = hoveredId === subKey;
        const baseFill = getEffectiveSubColor(inuitCountry, idx);
        const fill = mutedSibling ? '#C2D5E2' : baseFill;
        return (
          <path
            key={subKey}
            d={sg.d}
            fill={fill}
            fillOpacity={forceDimHidden ? (isSubHov ? 1 : 0) : 1}
            stroke={isSubSel || isSubHov ? '#1A1816' : mutedSibling ? '#ADC3D3' : fill}
            strokeWidth={isSubSel ? 1.5 : isSubHov ? 1.2 : 0.7}
            strokeOpacity={forceDimHidden && !isSubHov ? 0 : 1}
            pointerEvents="all"
            className="cursor-pointer"
            onMouseEnter={(e) => {
              setHoveredId(subKey);
              updateHoverPos(e, meta.displayName, meta.nativeName, meta.subtitle);
            }}
            onMouseMove={(e) =>
              updateHoverPos(e, meta.displayName, meta.nativeName, meta.subtitle)
            }
            onMouseLeave={() => {
              setHoveredId(null);
              setHoveredTip(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleSelectSubUnit(inuitCountry, sg, idx + 1);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              zoomAtPoint(1.55, e.clientX, e.clientY);
            }}
          />
        );
      };

      const isOtherCountrySelected = hasCountrySelection && !isSel;
      const hasSubSelection = isSel && Boolean(selectedSub);

      // Order so Nunaput sits underneath Nunavut & Nunakput whenever either is hovered/selected,
      // and the active hovered/selected Inuit region ALWAYS renders on top in full opaque colour (zero dark overlap with St'aschinuw!).
      const ordered = inuitCountry.subGeoms.map((sg, idx) => ({ sg, idx }));
      const isTopSub = (sg: SubGeom, idx: number) =>
        (hasSubSelection && selectedSub?.sub.name === sg.name) ||
        hoveredId === `fc-0-sub-${idx}`;

      if (hasSubSelection) {
        return (
          <g key="inuit-split">
            {ordered
              .filter(({ sg, idx }) => !isTopSub(sg, idx))
              .map(({ sg, idx }) => renderInuitSubPath(sg, idx, false, true))}
            {ordered
              .filter(({ sg, idx }) => isTopSub(sg, idx))
              .map(({ sg, idx }) => renderInuitSubPath(sg, idx, false, false))}
          </g>
        );
      }

      return (
        <g key="inuit-split">
          {ordered
            .filter(({ sg, idx }) => hoveredId !== `fc-0-sub-${idx}`)
            .map(({ sg, idx }) => renderInuitSubPath(sg, idx, isOtherCountrySelected))}
          {ordered
            .filter(({ sg, idx }) => hoveredId === `fc-0-sub-${idx}`)
            .map(({ sg, idx }) => renderInuitSubPath(sg, idx, isOtherCountrySelected))}
        </g>
      );
    }

    const dim = hasCountrySelection && !isSel;
    const inuitFill = getEffectiveCountryColor(inuitCountry);
    return (
      <path
        key="inuit-unified"
        d={inuitCountry.d}
        fill={inuitFill}
        fillOpacity={dim ? (isHov ? 0.7 : 0) : 1}
        stroke={isSel || isHov ? '#1A1816' : inuitFill}
        strokeWidth={isSel ? 1.5 : isHov ? 1.15 : 0.75}
        strokeOpacity={dim && !isHov ? 0 : 1}
        pointerEvents="all"
        className="cursor-pointer"
        onMouseEnter={(e) => {
          setHoveredId(inuitCountry.id);
          updateHoverPos(e, inuitCountry.displayName, inuitCountry.syllabics);
        }}
        onMouseMove={(e) => updateHoverPos(e, inuitCountry.displayName, inuitCountry.syllabics)}
        onMouseLeave={() => {
          setHoveredId(null);
          setHoveredTip(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          handleCountryMapClick(inuitCountry);
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          zoomAtPoint(1.55, e.clientX, e.clientY);
        }}
      />
    );
  };

  // Show active popup?
  const showCountryPopup =
    (mapLayer === 'countries' || countryOverProvince) &&
    Boolean(selectedCountry || selectedMacro || selectedCapital || selectedTreaty || selectedReserve);
  const showGenericPopup = Boolean(genericPopup);

  // Determine whether the active province view displays 56 harmonized provinces
  const isShowingHarmonized =
    provinceView === 'harmonized' || (provinceView === 'treaties' && treatyStep === 6);

  return (
    <section
      ref={mapContainerRef}
      aria-label="Interactive atlas of the First Countries of Canada"
      className="relative w-full h-screen min-h-[580px] max-h-[1040px] overflow-hidden select-none bg-[#DCE4E9]"
    >
      {useLeafletCountries ? (
        <EqualEarthAtlasMap
          ref={leafletRef}
          countries={FIRST_COUNTRIES}
          selectedCountryId={selectedCountryId}
          selectedMacro={selectedMacro}
          selectedSub={selectedSub}
          selectedCapitalId={selectedCapitalId}
          selectedLanguageGroup={selectedLanguageGroup}
          hoveredId={hoveredId}
          syncHoverToParent={indexOpen}
          onHoverId={handleMapHoverId}
          onHoverTip={setHoveredTip}
          splitSet={splitSet}
          onEnsureSplit={addSplitKey}
          onToggleSplit={(key) => (splitSet.has(key) ? recombineKey(key) : addSplitKey(key))}
          showIndigenousCountries={showIndigenousCountries}
          countryOpacity={countryOpacity}
          colorOverrides={colorOverrides}
          canadaOnly={canadaOnly}
          showModernBorders={showModernBorders}
          showDottedLines={showDottedLines}
          showTreaties={showTreaties}
          labelMode={labelMode}
          selectedTreatyId={selectedTreaty?.id ?? null}
          onTreatiesLoaded={onTreatiesLoaded}
          onSelectTreaty={(treaty, openCard) => {
            setSelectedLanguageGroup(null);
            setGenericPopup(null);
            onSelectReserve?.(null);
            onSelectMacro(null);
            onSelectCountry(null);
            onSelectSub(null);
            onSelectCapital?.(null);
            setSelectedTreaty(treaty);
            if (openCard || cardExpanded) {
              setPinnedPos((prev) => prev ?? activePopupPos);
              setCardExpanded(true);
            } else {
              setCardExpanded(false);
            }
          }}
          showReserves={reservesActive}
          selectedReserveId={selectedReserve?.id ?? null}
          onReservesLoadingChange={setReservesLoading}
          onSelectReserve={(reserve, openCard) => {
            setSelectedLanguageGroup(null);
            setGenericPopup(null);
            setSelectedTreaty(null);
            onSelectCapital?.(null);
            onSelectReserve?.(reserve);
            if (reserve && (openCard || cardExpanded)) {
              setPinnedPos((prev) => prev ?? activePopupPos);
              setCardExpanded(true);
            } else if (!reserve && !selectedCountryId && !selectedMacro) {
              setCardExpanded(false);
            }
          }}
          onOceanDeselect={() => {
            if (
              selectedCountryId ||
              selectedMacro ||
              selectedSub ||
              selectedCapitalId ||
              selectedTreaty ||
              selectedReserve ||
              genericPopup ||
              selectedLanguageGroup
            ) {
              closePopup();
            }
          }}
          onSelectCountry={(c, openHovercard) => handleCountryMapClick(c, openHovercard)}
          onSelectMacro={(m, openHovercard) => handleMacroMapClick(m, openHovercard)}
          onClickMacroLabel={(m, openHovercard) => handleMacroLabelClick(m, openHovercard)}
          onClickParentLabel={(c, openHovercard) => handleParentLabelClick(c, openHovercard)}
          onSelectSub={(p, s, i, openHovercard) => handleSelectSubUnit(p, s, i, openHovercard)}
          onSelectCapital={(cap: IndigenousCapital) => {
            setSelectedLanguageGroup(null);
            setGenericPopup(null);
            setSelectedTreaty(null);
            onSelectReserve?.(null);
            if (cardExpanded) {
              setPinnedPos((prev) => prev ?? activePopupPos);
              setCardExpanded(true);
            } else {
              setCardExpanded(false);
            }
            onSelectCapital?.(cap.id);
          }}
          isHovercardOpen={cardExpanded}
          onSelectedAnchorChange={setSelectedAnchor}
          onLiveAnchorChange={handleLiveAnchorChange}
          onZoomChange={handleLeafletZoomChange}
        />
      ) : useWorldProvincesGlobe ? (
        <WorldProvincesGlobeMap
          ref={worldGlobeRef}
          showCanadianProvinces={showCanadianProvinces}
          showGlobalProvinces={showGlobalProvinces}
          showRegionStates={showRegionStatesLayer}
          showWorldlyRealms={showWorldlyRealms}
          showRealmCharacters={showRealmCharacters}
          showAdditionalScripts={showAdditionalScripts}
          showAdditionalNames={showAdditionalNames}
          showSimplifiedRealms={showSimplifiedRealms}
          showModernBorders={showModernBorders}
          projectionMode={worldProjectionMode}
          onZoomChange={handleWorldGlobeZoomChange}
        />
      ) : (
      /* HTML wrapper applies CSS transform around exact viewport center for pixel-accurate cursor-centered zoom */
      <div
        ref={mapGroupRef}
        className="w-full h-full"
        style={{
          transform: `translate(${mapTransform.tx}px, ${mapTransform.ty}px) scale(${mapTransform.scale})`,
          transformOrigin: 'center center',
          transition: panStateRef.current.active ? 'none' : 'transform 160ms ease-out',
          willChange: isZoomed ? 'transform' : undefined,
        }}
      >
      <svg
        viewBox={`${MAP_VB.x} ${MAP_VB.y} ${MAP_VB.w} ${MAP_VB.h}`}
        preserveAspectRatio="xMidYMid meet"
        className={`w-full h-full block ${
          isZoomed ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
        role="img"
        aria-label="Interactive map of Canada and Turtle Island"
        onPointerDown={onMapPointerDown}
        onPointerMove={onMapPointerMove}
        onPointerUp={onMapPointerUp}
        onPointerCancel={onMapPointerUp}
        onMouseLeave={() => {
          setHoveredId(null);
          setHoveredTip(null);
        }}
      >
        <StaticCanadaDefs idPrefix="unified-atlas" />
        <defs>
          {/* Mask highlighting ONLY the outside-Canada portion of transboundary countries */}
          <mask id="unified-atlas-outside-canada-mask">
            <rect x="-600" y="-500" width="2600" height="2200" fill="white" />
            {(provincesData.provinces as { id: string; d: string }[]).map((p) => (
              <path key={`omask-${p.id}`} d={p.d} fill="black" />
            ))}
          </mask>
        </defs>

        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Ocean & continental North America underlay:
              - Single click toggles wheel-zoom mode ON / OFF AND deselects any active country/macro!
              - Double click zooms in one level at mouse cursor! */}
          <g
            onClick={() => {
              if (panStateRef.current.moved) return;
              setWheelZoomEnabled((v) => !v);
              if (selectedCountryId || selectedMacro || selectedSub || genericPopup) {
                closePopup();
              }
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              zoomAtPoint(1.55, e.clientX, e.clientY);
            }}
          >
            <StaticCanadaUnderlay
              baseMode="borders"
              idPrefix="unified-atlas"
              showNorthAmericaBlur
            />
          </g>

          {/* REST-OF-CONTINENT COUNTRIES: completely hidden until hovered; hover reveals light-grey shape + name; clicking does nothing */}
          {(mapLayer === 'countries' || countryOverProvince) && (
            <g>
              {NA_CONTEXT_POLYS.map((na, idx) => {
                const key = `na-ctx-${idx}`;
                const isHov = hoveredId === key;
                return (
                  <path
                    key={key}
                    d={na.d}
                    fill="#B9B3A6"
                    fillOpacity={isHov ? 0.58 : 0}
                    stroke={isHov ? '#8C8577' : 'none'}
                    strokeWidth={isHov ? 0.8 : 0}
                    pointerEvents="all"
                    className="cursor-default transition-opacity duration-100"
                    onMouseEnter={(e) => {
                      setHoveredId(key);
                      updateHoverPos(e, na.name);
                    }}
                    onMouseMove={(e) => updateHoverPos(e, na.name)}
                    onMouseLeave={() => {
                      setHoveredId(null);
                      setHoveredTip(null);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      zoomAtPoint(1.55, e.clientX, e.clientY);
                    }}
                  />
                );
              })}
            </g>
          )}

          {/* ALASKA DENE & LINGÍT AANÍ CONTEXT — grows darker/more opaque when hovering or selecting Denendeh or Lingít Aaní! */}
          {(mapLayer === 'countries' || countryOverProvince) && (
            <g>
              {ALASKA_CONTEXT.map((ak) => {
                const isHov = hoveredId === ak.id;
                const isDeneOverviewLit =
                  ak.group !== 'tlingit' &&
                  (selectedMacro === 'Denendeh' ||
                    hoveredId === 'macro-Denendeh' ||
                    (!hasCountrySelection && mainMapDeneCore.some((d) => d.id === hoveredId)));
                const isSingleDeneSelected = ak.group !== 'tlingit' && isDenendehMemberSelected;
                const isGroupLit =
                  isDeneOverviewLit || (ak.group === 'tlingit' && isTlingitHighlighted);
                return (
                  <path
                    key={ak.id}
                    d={ak.d}
                    fill={
                      isHov
                        ? '#5A6156'
                        : isGroupLit
                        ? ak.group === 'tlingit'
                          ? '#5D6C5A'
                          : '#586954'
                        : isSingleDeneSelected
                        ? '#C8C3B9'
                        : ak.group === 'tlingit'
                        ? '#8E9286'
                        : '#99978D'
                    }
                    fillOpacity={isHov || isGroupLit ? 0.88 : isSingleDeneSelected ? 0.34 : 0.66}
                    stroke={
                      isHov || isGroupLit
                        ? '#3A4238'
                        : isSingleDeneSelected
                        ? '#D8D2C8'
                        : ak.group === 'tlingit'
                        ? '#8E9286'
                        : '#C8C2B5'
                    }
                    strokeWidth={isHov ? 1.0 : isGroupLit ? 0.7 : 0.45}
                    className="cursor-default transition-opacity duration-150"
                    onMouseEnter={(e) => {
                      setHoveredId(ak.id);
                      updateHoverPos(e, ak.name, undefined, ak.subtitle);
                    }}
                    onMouseMove={(e) => updateHoverPos(e, ak.name, undefined, ak.subtitle)}
                    onMouseLeave={() => {
                      setHoveredId(null);
                      setHoveredTip(null);
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      zoomAtPoint(1.55, e.clientX, e.clientY);
                    }}
                  />
                );
              })}
            </g>
          )}

          {/* ===================== LAYER 1: COUNTRIES (or Country-over-Province flip!) ===================== */}
          {(mapLayer === 'countries' || (mapLayer === 'provinces' && countryOverProvince)) && (
            <>
              {/* Flat uniform grey-out when any country/macro is selected */}
              {hasCountrySelection && (
                <g opacity="0.26" pointerEvents="none">
                  {inuitCountry && !isCountryEntitySelected(inuitCountry.id) && (
                    <path
                      d={inuitCountry.d}
                      fill="#948D84"
                      fillOpacity="1"
                      stroke="#948D84"
                      strokeWidth="0.6"
                    />
                  )}
                  {otherStandalonePolygons.map((c) =>
                    isCountryEntitySelected(c.id) ? null : (
                      <path
                        key={`dim-${c.id}`}
                        d={c.d}
                        fill="#948D84"
                        fillOpacity="1"
                        stroke="#948D84"
                        strokeWidth="0.6"
                      />
                    )
                  )}
                  {mainMapDeneCore.map((c) =>
                    isCountryEntitySelected(c.id) ? null : (
                      <path
                        key={`dim-${c.id}`}
                        d={c.d}
                        fill="#948D84"
                        fillOpacity="1"
                        stroke="#948D84"
                        strokeWidth="0.6"
                      />
                    )
                  )}
                  {wabanakiCountries.map((c) =>
                    isCountryEntitySelected(c.id) ? null : (
                      <path
                        key={`dim-${c.id}`}
                        d={c.d}
                        fill="#948D84"
                        fillOpacity="1"
                        stroke="#948D84"
                        strokeWidth="0.6"
                      />
                    )
                  )}
                </g>
              )}

              {/* Soft land-clipped edge blur halo on selected country */}
              {selectedCountry && selectedCountry.edgeBlur !== 'exact' && !selectedSub && (
                <g clipPath="url(#unified-atlas-na-land-clip)" pointerEvents="none">
                  <path
                    d={selectedCountry.d}
                    fill={getEffectiveCountryColor(selectedCountry)}
                    fillOpacity="0.45"
                    filter={
                      selectedCountry.edgeBlur === 'heavy'
                        ? 'url(#unified-atlas-blur-heavy)'
                        : 'url(#unified-atlas-blur-light)'
                    }
                  />
                </g>
              )}

              {/* Single parent opacity with OPAQUE fills & matching micro-strokes -> ZERO dark overlap, ZERO white gaps!
                  Default view is gently faded (0.72); clicking keeps active country opaque (1.0). */}
              <g opacity={hasCountrySelection ? 1 : 0.72}>
                {/* Inuit Nunangat drawn FIRST (under Denendeh!) when NOT hovered/selected */}
                {!isInuitHoveredOrSelected && renderInuitLayer()}

                {/* Denendeh drawn ABOVE Inuit Nunangat by default (invisible internal borders when unified!) */}
                {!splitSet.has('Denendeh') ? (
                  <path
                    d={macroMeta.Denendeh.combinedD}
                    fill={macroMeta.Denendeh.fillColor}
                    fillOpacity={
                      hasCountrySelection && selectedMacro !== 'Denendeh'
                        ? hoveredId === 'macro-Denendeh'
                          ? 0.7
                          : 0
                        : 1
                    }
                    stroke={
                      selectedMacro === 'Denendeh' || hoveredId === 'macro-Denendeh'
                        ? '#1E2E1C'
                        : macroMeta.Denendeh.fillColor
                    }
                    strokeWidth={
                      selectedMacro === 'Denendeh'
                        ? 1.5
                        : hoveredId === 'macro-Denendeh'
                        ? 1.15
                        : 1.0
                    }
                    strokeOpacity={
                      hasCountrySelection &&
                      selectedMacro !== 'Denendeh' &&
                      hoveredId !== 'macro-Denendeh'
                        ? 0
                        : 1
                    }
                    pointerEvents="all"
                    className="cursor-pointer"
                    onMouseEnter={(e) => {
                      setHoveredId('macro-Denendeh');
                      updateHoverPos(e, 'Denendeh (Dene)', 'ᑌᓀᐣᑌᐧ');
                    }}
                    onMouseMove={(e) => updateHoverPos(e, 'Denendeh (Dene)', 'ᑌᓀᐣᑌᐧ')}
                    onMouseLeave={() => {
                      setHoveredId(null);
                      setHoveredTip(null);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMacroMapClick('Denendeh');
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      zoomAtPoint(1.55, e.clientX, e.clientY);
                    }}
                  />
                ) : isDenendehMemberSelected ? (
                  <>
                    {/* Sibling Confederacy Glow: non-selected Denendeh countries rendered in ONE flat group so zero dark overlap */}
                    <g opacity="0.48">
                      {mainMapDeneCore
                        .filter((c) => c.id !== selectedCountryId)
                        .map((c) => {
                          const isHov = hoveredId === c.id;
                          const cFill = getEffectiveCountryColor(c);
                          return (
                            <path
                              key={c.id}
                              d={c.d}
                              fill={cFill}
                              fillOpacity="1"
                              stroke={isHov ? '#1A1816' : cFill}
                              strokeWidth={isHov ? 1.1 : 0.7}
                              pointerEvents="all"
                              className="cursor-pointer"
                              onMouseEnter={(e) => {
                                setHoveredId(c.id);
                                updateHoverPos(
                                  e,
                                  c.nationInParens
                                    ? `${c.displayName} (${c.nationInParens})`
                                    : c.displayName,
                                  c.syllabics || c.nationNativeScript,
                                  'Country of Denendeh'
                                );
                              }}
                              onMouseMove={(e) =>
                                updateHoverPos(
                                  e,
                                  c.nationInParens
                                    ? `${c.displayName} (${c.nationInParens})`
                                    : c.displayName,
                                  c.syllabics || c.nationNativeScript,
                                  'Country of Denendeh'
                                )
                              }
                              onMouseLeave={() => {
                                setHoveredId(null);
                                setHoveredTip(null);
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCountryMapClick(c);
                              }}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                zoomAtPoint(1.55, e.clientX, e.clientY);
                              }}
                            />
                          );
                        })}
                    </g>
                    {mainMapDeneCore
                      .filter((c) => c.id === selectedCountryId)
                      .map((c) => (
                        <path
                          key={c.id}
                          d={c.d}
                          fill={getEffectiveCountryColor(c)}
                          fillOpacity="1"
                          stroke="#1A1816"
                          strokeWidth={1.4}
                          pointerEvents="all"
                          className="cursor-pointer"
                          onMouseEnter={(e) => {
                            setHoveredId(c.id);
                            updateHoverPos(
                              e,
                              c.nationInParens
                                ? `${c.displayName} (${c.nationInParens})`
                                : c.displayName,
                              c.syllabics || c.nationNativeScript,
                              'Country of Denendeh'
                            );
                          }}
                          onMouseMove={(e) =>
                            updateHoverPos(
                              e,
                              c.nationInParens
                                ? `${c.displayName} (${c.nationInParens})`
                                : c.displayName,
                              c.syllabics || c.nationNativeScript,
                              'Country of Denendeh'
                            )
                          }
                          onMouseLeave={() => {
                            setHoveredId(null);
                            setHoveredTip(null);
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCountryMapClick(c);
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            zoomAtPoint(1.55, e.clientX, e.clientY);
                          }}
                        />
                      ))}
                  </>
                ) : (
                  mainMapDeneCore.map((c) => {
                    const isSel = selectedCountryId === c.id;
                    const isHov = hoveredId === c.id;
                    const cFill = getEffectiveCountryColor(c);
                    const dim =
                      hasCountrySelection && !isSel && selectedMacro !== 'Denendeh';
                    return (
                      <path
                        key={c.id}
                        d={c.d}
                        fill={cFill}
                        fillOpacity={dim ? (isHov ? 0.7 : 0) : 1}
                        stroke={isSel || isHov ? '#1A1816' : cFill}
                        strokeWidth={isSel ? 1.4 : isHov ? 1.1 : 0.7}
                        strokeOpacity={dim && !isHov ? 0 : 1}
                        pointerEvents="all"
                        className="cursor-pointer"
                        onMouseEnter={(e) => {
                          setHoveredId(c.id);
                          updateHoverPos(
                            e,
                            c.nationInParens
                              ? `${c.displayName} (${c.nationInParens})`
                              : c.displayName,
                            c.syllabics || c.nationNativeScript,
                            'Country of Denendeh'
                          );
                        }}
                        onMouseMove={(e) =>
                          updateHoverPos(
                            e,
                            c.nationInParens
                              ? `${c.displayName} (${c.nationInParens})`
                              : c.displayName,
                            c.syllabics || c.nationNativeScript,
                            'Country of Denendeh'
                          )
                        }
                        onMouseLeave={() => {
                          setHoveredId(null);
                          setHoveredTip(null);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCountryMapClick(c);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          zoomAtPoint(1.55, e.clientX, e.clientY);
                        }}
                      />
                    );
                  })
                )}

                {/* Other standalone & sub-geom countries (matching-fill stroke eliminates BC coastal white cracks & Haudenosaunee jagged edges!) */}
                {otherStandalonePolygons.map((c) => {
                  const isSel = selectedCountryId === c.id;
                  const isHov = hoveredId === c.id;
                  const isSplit = Boolean(
                    c.subGeoms && c.subGeoms.length > 0 && splitSet.has(c.id)
                  );

                  if (isSplit && c.subGeoms) {
                    const isCreelands = c.id === 'fc-78';
                    const isSoftCree = (name: string) =>
                      isCreelands && !/ililiwaskiy|eeyou/i.test(name);
                    const hasSubSel = isSel && Boolean(selectedSub);

                    const renderSubInteractive = (sg: SubGeom, idx: number, hideFill = false) => {
                      const subKey = `${c.id}-sub-${idx}`;
                      const isSubSel =
                        selectedSub?.parentId === c.id && selectedSub.sub.name === sg.name;
                      const isSubHov = hoveredId === subKey;
                      const dim = hasCountrySelection && !isSel && !isSubSel;
                      const fill = getEffectiveSubColor(c, idx);
                      return (
                        <path
                          key={subKey}
                          d={sg.d}
                          fill={hideFill ? 'transparent' : fill}
                          fillOpacity={hideFill ? 0 : dim ? (isSubHov ? 1 : 0) : 1}
                          stroke={isSubSel || isSubHov ? '#1A1816' : hideFill ? 'none' : fill}
                          strokeWidth={isSubSel ? 1.4 : isSubHov ? 1.1 : 0.65}
                          strokeOpacity={dim && !isSubHov ? 0 : 1}
                          pointerEvents="all"
                          className="cursor-pointer"
                          onMouseEnter={(e) => {
                            setHoveredId(subKey);
                            updateHoverPos(e, sg.name, undefined, getSubUnitRelationLabel(c));
                          }}
                          onMouseMove={(e) =>
                            updateHoverPos(e, sg.name, undefined, getSubUnitRelationLabel(c))
                          }
                          onMouseLeave={() => {
                            setHoveredId(null);
                            setHoveredTip(null);
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectSubUnit(c, sg, idx + 1);
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            zoomAtPoint(1.55, e.clientX, e.clientY);
                          }}
                        />
                      );
                    };

                    if (isCreelands) {
                      const dimAll = hasCountrySelection && !isSel;
                      return (
                        <g key={`split-${c.id}`}>
                          {/* 4 inner Cree countries softly blended into each other & around their land edges (Ililiwaskiy & Eeyou Istchee stay crisp!) */}
                          {!dimAll && (
                            <g
                              clipPath="url(#unified-atlas-canada-land-clip)"
                              filter="url(#unified-atlas-blur-soft)"
                              pointerEvents="none"
                            >
                              {c.subGeoms.map((sg, idx) => {
                                if (!isSoftCree(sg.name)) return null;
                                const isSubSel =
                                  selectedSub?.parentId === c.id &&
                                  selectedSub.sub.name === sg.name;
                                const fill = getEffectiveSubColor(c, idx);
                                return (
                                  <path
                                    key={`cree-blur-${idx}`}
                                    d={sg.d}
                                    fill={fill}
                                    fillOpacity={hasSubSel && !isSubSel ? 0.42 : 1}
                                  />
                                );
                              })}
                            </g>
                          )}
                          {/* Transparent hit targets + crisp hover/selected outlines for the 4 soft-blurred Cree countries */}
                          {c.subGeoms.map((sg, idx) =>
                            isSoftCree(sg.name) ? renderSubInteractive(sg, idx, !dimAll) : null
                          )}
                          {/* Crisp Ililiwaskiy & Eeyou Istchee */}
                          {hasSubSel ? (
                            <>
                              <g opacity="0.48">
                                {c.subGeoms.map((sg, idx) =>
                                  !isSoftCree(sg.name) && selectedSub?.sub.name !== sg.name
                                    ? renderSubInteractive(sg, idx)
                                    : null
                                )}
                              </g>
                              {c.subGeoms.map((sg, idx) =>
                                !isSoftCree(sg.name) && selectedSub?.sub.name === sg.name
                                  ? renderSubInteractive(sg, idx)
                                  : null
                              )}
                            </>
                          ) : (
                            c.subGeoms.map((sg, idx) =>
                              !isSoftCree(sg.name) ? renderSubInteractive(sg, idx) : null
                            )
                          )}
                        </g>
                      );
                    }

                    // Flat non-overlapping dimming for Anishinaabewaki, Haudenosauneega, Oyate, etc.
                    if (hasSubSel) {
                      return (
                        <g key={`split-${c.id}`}>
                          <g opacity="0.48">
                            {c.subGeoms.map((sg, idx) =>
                              selectedSub?.sub.name === sg.name
                                ? null
                                : renderSubInteractive(sg, idx)
                            )}
                          </g>
                          {c.subGeoms.map((sg, idx) =>
                            selectedSub?.sub.name === sg.name
                              ? renderSubInteractive(sg, idx)
                              : null
                          )}
                        </g>
                      );
                    }

                    return (
                      <g key={`split-${c.id}`}>
                        {c.subGeoms.map((sg, idx) => renderSubInteractive(sg, idx))}
                      </g>
                    );
                  }

                  const dim = hasCountrySelection && !isSel;
                  const cFill = getEffectiveCountryColor(c);
                  // Seamless congruent matching-fill stroke (Lingít Aaní Ḵwáan have zero white internal lines when unified!)
                  return (
                    <path
                      key={c.id}
                      d={c.d}
                      fill={cFill}
                      fillOpacity={dim ? (isHov ? 0.7 : 0) : 1}
                      stroke={isSel || isHov ? '#1A1816' : cFill}
                      strokeWidth={isSel ? 1.3 : isHov ? 1.0 : c.id === 'fc-58' ? 0.95 : 0.65}
                      strokeOpacity={dim && !isHov ? 0 : 1}
                      pointerEvents="all"
                      className="cursor-pointer"
                      onMouseEnter={(e) => {
                        setHoveredId(c.id);
                        updateHoverPos(
                          e,
                          c.nationInParens
                            ? `${c.displayName} (${c.nationInParens})`
                            : c.displayName,
                          c.syllabics || c.nationNativeScript,
                          isTsuutina(c) ? 'Denendeh · Blackfoot Confederacy' : undefined
                        );
                      }}
                      onMouseMove={(e) =>
                        updateHoverPos(
                          e,
                          c.nationInParens
                            ? `${c.displayName} (${c.nationInParens})`
                            : c.displayName,
                          c.syllabics || c.nationNativeScript,
                          isTsuutina(c) ? 'Denendeh · Blackfoot Confederacy' : undefined
                        )
                      }
                      onMouseLeave={() => {
                        setHoveredId(null);
                        setHoveredTip(null);
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCountryMapClick(c);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        zoomAtPoint(1.55, e.clientX, e.clientY);
                      }}
                    />
                  );
                })}

                {/* Wabanaki Confederacy — drawn BELOW Nionwentsïo by default, raised ABOVE when hovered/selected/split! */}
                {(() => {
                  const renderNionwentsio = () => {
                    if (!nionwentsioCountry) return null;
                    const c = nionwentsioCountry;
                    const isSel = selectedCountryId === c.id;
                    const isHov = hoveredId === c.id;
                    const cFill = getEffectiveCountryColor(c);
                    const dim = hasCountrySelection && !isSel;
                    return (
                      <path
                        key={c.id}
                        d={c.d}
                        fill={cFill}
                        fillOpacity={dim ? (isHov ? 0.75 : 0) : 1}
                        stroke={isSel || isHov ? '#1A1816' : cFill}
                        strokeWidth={isSel ? 1.3 : isHov ? 1.0 : 0.65}
                        strokeOpacity={dim && !isHov ? 0 : 1}
                        pointerEvents="all"
                        className="cursor-pointer"
                        onMouseEnter={(e) => {
                          setHoveredId(c.id);
                          updateHoverPos(
                            e,
                            c.nationInParens ? `${c.displayName} (${c.nationInParens})` : c.displayName,
                            c.syllabics || c.nationNativeScript
                          );
                        }}
                        onMouseMove={(e) =>
                          updateHoverPos(
                            e,
                            c.nationInParens ? `${c.displayName} (${c.nationInParens})` : c.displayName,
                            c.syllabics || c.nationNativeScript
                          )
                        }
                        onMouseLeave={() => {
                          setHoveredId(null);
                          setHoveredTip(null);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCountryMapClick(c);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          zoomAtPoint(1.55, e.clientX, e.clientY);
                        }}
                      />
                    );
                  };

                  const renderWabanakiCountry = (c: CountryRecord, forceOpaque = false) => {
                    const isSel = selectedCountryId === c.id;
                    const isHov = hoveredId === c.id;
                    const isMikSplit = Boolean(
                      c.subGeoms && c.subGeoms.length > 0 && splitSet.has(c.id)
                    );
                    if (isMikSplit && c.subGeoms) {
                      const hasSubSel = isSel && Boolean(selectedSub);
                      const renderMikSub = (sg: SubGeom, idx: number) => {
                        const subKey = `${c.id}-sub-${idx}`;
                        const isSubSel =
                          selectedSub?.parentId === c.id && selectedSub.sub.name === sg.name;
                        const isSubHov = hoveredId === subKey;
                        const dim =
                          !forceOpaque &&
                          hasCountrySelection &&
                          !isSel &&
                          !isSubSel &&
                          selectedMacro !== 'Wabanaki';
                        return (
                          <path
                            key={subKey}
                            d={sg.d}
                            fill={getEffectiveSubColor(c, idx)}
                            fillOpacity={dim ? (isSubHov ? 1 : 0) : 1}
                            stroke={isSubSel || isSubHov ? '#1A1816' : '#FAF8F4'}
                            strokeWidth={isSubSel ? 1.5 : isSubHov ? 1.15 : 0.55}
                            strokeOpacity={dim && !isSubHov ? 0 : 0.85}
                            pointerEvents="all"
                            className="cursor-pointer"
                            onMouseEnter={(e) => {
                              setHoveredId(subKey);
                              updateHoverPos(e, sg.name, undefined, "District of Mi'kma'ki");
                            }}
                            onMouseMove={(e) =>
                              updateHoverPos(e, sg.name, undefined, "District of Mi'kma'ki")
                            }
                            onMouseLeave={() => {
                              setHoveredId(null);
                              setHoveredTip(null);
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectSubUnit(c, sg, idx + 1);
                            }}
                            onDoubleClick={(e) => {
                              e.stopPropagation();
                              zoomAtPoint(1.55, e.clientX, e.clientY);
                            }}
                          />
                        );
                      };
                      if (hasSubSel) {
                        return (
                          <g key={`split-${c.id}`}>
                            <g opacity="0.48">
                              {c.subGeoms.map((sg, idx) =>
                                selectedSub?.sub.name === sg.name ? null : renderMikSub(sg, idx)
                              )}
                            </g>
                            {c.subGeoms.map((sg, idx) =>
                              selectedSub?.sub.name === sg.name ? renderMikSub(sg, idx) : null
                            )}
                          </g>
                        );
                      }
                      return (
                        <g key={`split-${c.id}`}>
                          {c.subGeoms.map((sg, idx) => renderMikSub(sg, idx))}
                        </g>
                      );
                    }

                    const dim =
                      !forceOpaque &&
                      hasCountrySelection &&
                      !isSel &&
                      selectedMacro !== 'Wabanaki';
                    // Use expanded polygon (individualD) for Wolastokuk (fc-5) & N'dakina (fc-9) ONLY when interacted with or split
                    const useExpanded =
                      Boolean(c.individualD) &&
                      (isSel || isHov || splitSet.has('Wabanaki') || selectedMacro === 'Wabanaki' || hoveredId === 'macro-Wabanaki');
                    const wabFill = getEffectiveCountryColor(c);
                    return (
                      <path
                        key={c.id}
                        d={useExpanded ? c.individualD! : c.d}
                        fill={wabFill}
                        fillOpacity={dim ? (isHov ? 0.75 : 0) : 1}
                        stroke={isSel || isHov ? '#1A1816' : wabFill}
                        strokeWidth={isSel ? 1.4 : isHov ? 1.1 : 0.65}
                        strokeOpacity={dim && !isHov ? 0 : 1}
                        pointerEvents="all"
                        className="cursor-pointer"
                        onMouseEnter={(e) => {
                          setHoveredId(c.id);
                          updateHoverPos(
                            e,
                            c.nationInParens
                              ? `${c.displayName} (${c.nationInParens})`
                              : c.displayName,
                            c.syllabics || c.nationNativeScript,
                            'Country of Wabanaki'
                          );
                        }}
                        onMouseMove={(e) =>
                          updateHoverPos(
                            e,
                            c.nationInParens
                              ? `${c.displayName} (${c.nationInParens})`
                              : c.displayName,
                            c.syllabics || c.nationNativeScript,
                            'Country of Wabanaki'
                          )
                        }
                        onMouseLeave={() => {
                          setHoveredId(null);
                          setHoveredTip(null);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCountryMapClick(c);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          zoomAtPoint(1.55, e.clientX, e.clientY);
                        }}
                      />
                    );
                  };

                  const wabanakiExpandedCombinedD = wabanakiCountries
                    .map((w) => w.individualD ?? w.d)
                    .join(' ');
                  const renderWabanaki = () =>
                    !splitSet.has('Wabanaki') ? (
                      <path
                        key="wabanaki-unified"
                        d={
                          selectedMacro === 'Wabanaki' || hoveredId === 'macro-Wabanaki'
                            ? wabanakiExpandedCombinedD
                            : macroMeta.Wabanaki.combinedD
                        }
                        fill={macroMeta.Wabanaki.fillColor}
                        fillOpacity={
                          hasCountrySelection && selectedMacro !== 'Wabanaki'
                            ? hoveredId === 'macro-Wabanaki'
                              ? 0.8
                              : 0
                            : 1
                        }
                        stroke={
                          selectedMacro === 'Wabanaki' || hoveredId === 'macro-Wabanaki'
                            ? '#1A1816'
                            : macroMeta.Wabanaki.fillColor
                        }
                        strokeWidth={
                          selectedMacro === 'Wabanaki'
                            ? 1.5
                            : hoveredId === 'macro-Wabanaki'
                            ? 1.1
                            : 0.85
                        }
                        strokeOpacity={
                          hasCountrySelection &&
                          selectedMacro !== 'Wabanaki' &&
                          hoveredId !== 'macro-Wabanaki'
                            ? 0
                            : 1
                        }
                        pointerEvents="all"
                        className="cursor-pointer"
                        onMouseEnter={(e) => {
                          setHoveredId('macro-Wabanaki');
                          updateHoverPos(e, 'Wabanaki Confederacy', 'Waponahkiyik');
                        }}
                        onMouseMove={(e) => updateHoverPos(e, 'Wabanaki Confederacy', 'Waponahkiyik')}
                        onMouseLeave={() => {
                          setHoveredId(null);
                          setHoveredTip(null);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMacroMapClick('Wabanaki');
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          zoomAtPoint(1.55, e.clientX, e.clientY);
                        }}
                      />
                    ) : isWabanakiMemberSelected ? (
                      <g key="wabanaki-split-glow">
                        {/* Sibling Confederacy Glow in ONE flat group -> zero dark overlap */}
                        <g opacity="0.48">
                          {wabanakiCountries
                            .filter((c) => c.id !== selectedCountryId)
                            .map((c) => renderWabanakiCountry(c, true))}
                        </g>
                        {wabanakiCountries
                          .filter((c) => c.id === selectedCountryId)
                          .map((c) => renderWabanakiCountry(c, true))}
                      </g>
                    ) : (
                      <g key="wabanaki-split">
                        {wabanakiCountries.map((c) => renderWabanakiCountry(c))}
                      </g>
                    );

                  return isWabanakiOnTop ? (
                    <>
                      {renderNionwentsio()}
                      {renderWabanaki()}
                    </>
                  ) : (
                    <>
                      {renderWabanaki()}
                      {renderNionwentsio()}
                    </>
                  );
                })()}

                {/* Inuit Nunangat RAISED ABOVE Denendeh when hovered/selected so standard corner Nunavut shows! */}
                {isInuitHoveredOrSelected && renderInuitLayer()}
              </g>

              {/* Full-opacity crisp hover lift when viewing the slightly faded default all-countries map */}
              {!hasCountrySelection && hoveredId && (
                <g pointerEvents="none">
                  {hoveredId === 'macro-Denendeh' && !splitSet.has('Denendeh') && (
                    <path
                      d={macroMeta.Denendeh.combinedD}
                      fill={macroMeta.Denendeh.fillColor}
                      fillOpacity="1"
                      stroke="#1E2E1C"
                      strokeWidth="1.2"
                    />
                  )}
                  {hoveredId === 'macro-Wabanaki' && !splitSet.has('Wabanaki') && (
                    <path
                      d={wabanakiCountries.map((w) => w.individualD ?? w.d).join(' ')}
                      fill={macroMeta.Wabanaki.fillColor}
                      fillOpacity="1"
                      stroke="#1A1816"
                      strokeWidth="1.2"
                    />
                  )}
                  {(() => {
                    const hc = countryById.get(hoveredId);
                    if (!hc || splitSet.has(hc.id)) return null;
                    return (
                      <path
                        d={hc.individualD ?? hc.d}
                        fill={getEffectiveCountryColor(hc)}
                        fillOpacity="1"
                        stroke="#1A1816"
                        strokeWidth="1.15"
                      />
                    );
                  })()}
                </g>
              )}

              {/* Intermediate lighter shading for non-Canada (US/Alaska) portions of ALL cross-border countries AND Penobscot Country (fc-7):
                  stays coloured — lighter than Canadian-side country colour, richer than dark-grey Alaskan Dene countries! */}
              <g mask="url(#unified-atlas-outside-canada-mask)" pointerEvents="none">
                {FIRST_COUNTRIES.map((bc) => {
                  if (hasCountrySelection && !isCountryEntitySelected(bc.id)) return null;
                  const useExp =
                    Boolean(bc.individualD) &&
                    (selectedCountryId === bc.id ||
                      hoveredId === bc.id ||
                      splitSet.has('Wabanaki') ||
                      selectedMacro === 'Wabanaki' ||
                      hoveredId === 'macro-Wabanaki');
                  return (
                    <path
                      key={`xb-${bc.id}`}
                      d={useExp ? bc.individualD! : bc.d}
                      fill="#EFEBE3"
                      fillOpacity="0.46"
                    />
                  );
                })}
              </g>

              {/* Soft dotted Province/Region-State lines & return labels when flipped via Country-over-Province */}
              {mapLayer === 'provinces' && countryOverProvince && (
                <g>
                  {provinceView === 'region-states'
                    ? REGION_STATES.map((rs) => (
                        <g key={`ret-rs-${rs.id}`}>
                          <path
                            d={rs.d}
                            fill="none"
                            stroke="#1A1816"
                            strokeWidth="1.6"
                            strokeDasharray="5 4"
                            strokeOpacity="0.65"
                            pointerEvents="none"
                          />
                          <text
                            x={rs.cx}
                            y={rs.cy}
                            textAnchor="middle"
                            fontSize="12"
                            fontWeight="700"
                            fill="#1A1816"
                            stroke="#FAF8F4"
                            strokeWidth="3.5"
                            paintOrder="stroke"
                            className="cursor-pointer hover:fill-[#4B2E6B]"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCountryOverProvince(false);
                            }}
                          >
                            {cleanRegionName(rs.name)}
                          </text>
                        </g>
                      ))
                    : MODERN_PROVS.map((mp) => (
                        <g key={`ret-mp-${mp.id}`}>
                          <path
                            d={mp.d}
                            fill="none"
                            stroke="#1A1816"
                            strokeWidth="1.2"
                            strokeDasharray="4.5 3.5"
                            strokeOpacity="0.6"
                            pointerEvents="none"
                            clipPath="url(#unified-atlas-canada-land-clip)"
                          />
                          <text
                            x={mp.cx}
                            y={mp.cy}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            className="font-mono cursor-pointer"
                            fill="#1A1816"
                            stroke="#FAF8F4"
                            strokeWidth="3"
                            paintOrder="stroke"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCountryOverProvince(false);
                            }}
                          >
                            {mp.code}
                          </text>
                        </g>
                      ))}
                </g>
              )}

              {/* Macro toggle dots: ON (filled) = together; OFF (hollow ring) = split apart! */}
              {splitMacroDots.map((dot) => (
                <g
                  key={`dot-${dot.key}`}
                  transform={`translate(${dot.x}, ${dot.y})`}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    dot.onToggle();
                  }}
                  onMouseEnter={(e) =>
                    updateHoverPos(
                      e,
                      dot.label,
                      undefined,
                      dot.isTogether ? 'Together — click to split apart' : 'Split apart — click to combine'
                    )
                  }
                  onMouseMove={(e) =>
                    updateHoverPos(
                      e,
                      dot.label,
                      undefined,
                      dot.isTogether ? 'Together — click to split apart' : 'Split apart — click to combine'
                    )
                  }
                  onMouseLeave={() => setHoveredTip(null)}
                >
                  <circle
                    r={dot.isActive ? 11.5 : 10}
                    fill={dot.isTogether ? dot.color : '#FAF8F4'}
                    stroke={dot.isTogether ? '#FAF8F4' : dot.color}
                    strokeWidth={dot.isTogether ? 2.4 : 2.6}
                  />
                  <circle
                    r={dot.isActive ? 14 : 12.2}
                    fill="none"
                    stroke={dot.isActive ? '#1A1816' : dot.color}
                    strokeWidth={dot.isActive ? 1.8 : 1.0}
                    strokeOpacity={dot.isTogether ? 0.88 : 0.65}
                  />
                </g>
              ))}

              {/* POLITICS OVERLAY on Countries: 'N' (Assembly of Nations) circles! */}
              {isPolitics && (
                <g pointerEvents="none">
                  {[
                    { id: 'fc-0', x: 635, y: 190 },
                    { id: 'fc-78', x: 580, y: 492 },
                    { id: 'fc-11', x: 745, y: 605 },
                    { id: 'fc-2', x: 965, y: 472 },
                    { id: 'fc-10', x: 882, y: 685 },
                    { id: 'fc-14', x: 368, y: 558 },
                    { id: 'fc-13', x: 515, y: 625 },
                    { id: 'fc-57', x: 185, y: 470 },
                    { id: 'fc-20', x: 268, y: 540 },
                    { id: 'dene', x: 355, y: 310 },
                    { id: 'wab', x: 1055, y: 590 },
                  ].map((pt) => (
                    <ChamberBadge key={`n-${pt.id}`} x={pt.x} y={pt.y} letter="N" />
                  ))}
                </g>
              )}
            </>
          )}

          {/* ===================== LAYER 2: PROVINCES TIMELINE & CONFIGURATIONS ===================== */}
          {mapLayer === 'provinces' && !countryOverProvince && (
            <>
              {/* 2A. 6 REGION-STATES (double-click any to split into constituent provinces + little circle button!) */}
              {provinceView === 'region-states' ? (
                <>
                  <g opacity="0.88">
                    {REGION_STATES.map((rs, i) => {
                      const col = REGION_COLORS[i % REGION_COLORS.length];
                      const isSplit = splitRegions.has(rs.id);
                      const cleanName = cleanRegionName(rs.name);
                      if (isSplit) {
                        const kids = regionChildrenMap.get(rs.id) ?? [];
                        return (
                          <g key={`rs-split-${rs.id}`}>
                            {kids.map((k, ki) => {
                              const isHov = hoveredId === k.id;
                              const kFill = TREATY_PALETTE[(i * 3 + ki) % TREATY_PALETTE.length];
                              return (
                                <path
                                  key={k.id}
                                  d={k.d}
                                  fill={kFill}
                                  fillOpacity="1"
                                  stroke={isHov ? '#1A1816' : '#FAF8F4'}
                                  strokeWidth={isHov ? 1.6 : 0.75}
                                  className="cursor-pointer"
                                  onMouseEnter={(e) => {
                                    setHoveredId(k.id);
                                    updateHoverPos(e, k.name, undefined, `Province of ${cleanName}`);
                                  }}
                                  onMouseMove={(e) =>
                                    updateHoverPos(e, k.name, undefined, `Province of ${cleanName}`)
                                  }
                                  onMouseLeave={() => {
                                    setHoveredId(null);
                                    setHoveredTip(null);
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setGenericPopup({
                                      kicker: `Province of ${cleanName}`,
                                      title: k.name,
                                      color: kFill,
                                      bbox: k.bbox,
                                      body: `Treaty-harmonized constituent province within the ${cleanName} region-state, represented directly in the House of Commons (H).`,
                                    });
                                  }}
                                />
                              );
                            })}
                          </g>
                        );
                      }

                      const isHov = hoveredId === rs.id;
                      return (
                        <path
                          key={rs.id}
                          d={rs.d}
                          fill={col}
                          fillOpacity="1"
                          stroke={isHov ? '#1A1816' : '#FAF8F4'}
                          strokeWidth={isHov ? 2.1 : 1.4}
                          className="cursor-pointer"
                          onMouseEnter={(e) => {
                            setHoveredId(rs.id);
                            updateHoverPos(
                              e,
                              cleanName,
                              undefined,
                              'Region-State · double-click to split'
                            );
                          }}
                          onMouseMove={(e) =>
                            updateHoverPos(
                              e,
                              cleanName,
                              undefined,
                              'Region-State · double-click to split'
                            )
                          }
                          onMouseLeave={() => {
                            setHoveredId(null);
                            setHoveredTip(null);
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setGenericPopup({
                              kicker: 'Confederal Region-State',
                              title: cleanName,
                              subtitle: `${(regionChildrenMap.get(rs.id) ?? []).length} constituent treaty provinces`,
                              color: col,
                              bbox: rs.bbox,
                              body: `${cleanName} is one of six continental region-states in the macro-regional confederation model, electing regional representation to the Senate (S). Double-click to open its constituent provinces.`,
                            });
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setSplitRegions((prev) => new Set(prev).add(rs.id));
                          }}
                        />
                      );
                    })}
                  </g>

                  {/* Coloured macro re-select circle beside any split Region-State */}
                  {REGION_STATES.map((rs, i) => {
                    if (!splitRegions.has(rs.id)) return null;
                    const col = REGION_COLORS[i % REGION_COLORS.length];
                    const cleanName = cleanRegionName(rs.name);
                    return (
                      <g
                        key={`rs-dot-${rs.id}`}
                        transform={`translate(${rs.cx}, ${rs.cy - 22})`}
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setGenericPopup({
                            kicker: 'Confederal Region-State',
                            title: cleanName,
                            subtitle: 'Click again to re-combine',
                            color: col,
                            bbox: rs.bbox,
                            body: `${cleanName} is currently split into ${(regionChildrenMap.get(rs.id) ?? []).length} constituent treaty provinces.`,
                          });
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setSplitRegions((prev) => {
                            const next = new Set(prev);
                            next.delete(rs.id);
                            return next;
                          });
                        }}
                      >
                        <circle r="9" fill={col} stroke="#FAF8F4" strokeWidth="2.5" />
                        <title>{cleanName} (Region-State)</title>
                      </g>
                    );
                  })}

                  {/* Politics badges on Region-States: S (Senate), or H when split into provinces! */}
                  {isPolitics && (
                    <g pointerEvents="none">
                      {REGION_STATES.map((rs) =>
                        splitRegions.has(rs.id) ? (
                          (regionChildrenMap.get(rs.id) ?? []).slice(0, 12).map((k) => (
                            <ChamberBadge key={`h-${k.id}`} x={k.cx} y={k.cy} letter="H" small />
                          ))
                        ) : (
                          <ChamberBadge key={`s-${rs.id}`} x={rs.cx} y={rs.cy + 16} letter="S" />
                        )
                      )}
                    </g>
                  )}
                </>
              ) : isShowingHarmonized ? (
                /* 2B. ALL 56 TREATY-HARMONIZED PROVINCES (also step 6 of Treaty sequence!) */
                <>
                  <g opacity="0.88">
                    {HARMONIZED_PROVS.map((p, i) => {
                      const isHov = hoveredId === p.id;
                      const isHaida = /gwaiiland/i.test(p.name);
                      const isInuit = /nunavut|nunavik|nunakput|nunatsiavut/i.test(p.name);
                      const fill = isHaida
                        ? '#A61C1C'
                        : isInuit
                        ? INUIT_SUB_COLORS[i % INUIT_SUB_COLORS.length]
                        : TREATY_PALETTE[i % TREATY_PALETTE.length];
                      return (
                        <path
                          key={p.id}
                          d={p.d}
                          fill={fill}
                          fillOpacity="1"
                          stroke={isHov ? '#1A1816' : '#FAF8F4'}
                          strokeWidth={isHov ? 1.8 : 0.75}
                          className="cursor-pointer"
                          onMouseEnter={(e) => {
                            setHoveredId(p.id);
                            updateHoverPos(e, p.name, undefined, 'Treaty-Harmonized Province');
                          }}
                          onMouseMove={(e) =>
                            updateHoverPos(e, p.name, undefined, 'Treaty-Harmonized Province')
                          }
                          onMouseLeave={() => {
                            setHoveredId(null);
                            setHoveredTip(null);
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setGenericPopup({
                              kicker: 'Treaty-Harmonized Province',
                              title: p.name,
                              color: fill,
                              bbox: p.bbox,
                              body: 'Bioregional and treaty-aligned jurisdiction drawn to respect watersheds, historic treaties, and Indigenous country boundaries rather than colonial straight lines.',
                            });
                          }}
                        />
                      );
                    })}
                  </g>
                  {isPolitics && (
                    <g pointerEvents="none">
                      {HARMONIZED_PROVS.filter((_, i) => i % 2 === 0 || i > 42).map((p) => (
                        <ChamberBadge key={`h-${p.id}`} x={p.cx} y={p.cy} letter="H" small />
                      ))}
                    </g>
                  )}
                </>
              ) : (
                /* 2C. MODERN BASELINE / 1999 / 1949 / FUTURE NEXT CHANGE / PROGRESSIVE TREATY STEPS */
                <>
                  <g clipPath="url(#unified-atlas-canada-land-clip)" opacity="0.9">
                    {MODERN_PROVS.map((mp) => {
                      // In 1949 view, fuse Nunavut into Northwest Territories!
                      const is1949Fused = provinceView === '1949' && (mp.code === 'NT' || mp.code === 'NU');
                      const is1999Nu = provinceView === '1999' && mp.code === 'NU';
                      const is1949Nl = provinceView === '1949' && mp.code === 'NL';
                      const isTreatyNu = provinceView === 'treaties' && mp.code === 'NU';
                      const isHov =
                        hoveredId === mp.id ||
                        (is1949Fused && (hoveredId === 'mod-nt' || hoveredId === 'mod-nu'));

                      let fill = MODERN_PALETTE[mp.code] ?? '#DCD5C8';
                      if (is1949Fused) fill = '#B8C6CB';
                      if (is1999Nu) fill = '#4B2E6B';
                      if (is1949Nl) fill = '#A61C1C';
                      if (provinceView === 'future' || provinceView === 'treaties') {
                        fill = isTreatyNu ? '#5D8FB3' : '#DFD9CE';
                      }

                      return (
                        <path
                          key={mp.id}
                          d={mp.d}
                          fill={isHov ? (is1999Nu ? '#3A2154' : is1949Nl ? '#861515' : '#A69D8F') : fill}
                          fillOpacity="1"
                          stroke={is1949Fused ? fill : '#FAF8F4'}
                          strokeWidth={isHov ? 1.8 : 1.0}
                          className="cursor-pointer"
                          onMouseEnter={(e) => {
                            setHoveredId(mp.id);
                            updateHoverPos(
                              e,
                              is1949Fused ? 'Northwest Territories (pre-1999)' : mp.name,
                              undefined,
                              is1999Nu
                                ? 'Created 1 April 1999'
                                : is1949Nl
                                ? 'Joined Canada 31 March 1949'
                                : `${mp.type} · ${mp.capital}`
                            );
                          }}
                          onMouseMove={(e) =>
                            updateHoverPos(
                              e,
                              is1949Fused ? 'Northwest Territories (pre-1999)' : mp.name,
                              undefined,
                              is1999Nu
                                ? 'Created 1 April 1999'
                                : is1949Nl
                                ? 'Joined Canada 31 March 1949'
                                : `${mp.type} · ${mp.capital}`
                            )
                          }
                          onMouseLeave={() => {
                            setHoveredId(null);
                            setHoveredTip(null);
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setGenericPopup({
                              kicker: is1949Fused ? 'Territory (1949–1999)' : `${mp.type} of Canada`,
                              title: is1949Fused ? 'Northwest Territories' : mp.name,
                              subtitle: is1949Fused
                                ? 'Included present-day Nunavut prior to 1999'
                                : `Capital: ${mp.capital}`,
                              population: mp.population,
                              color: fill,
                              bbox: [mp.cx - 50, mp.cy - 50, 100, 100],
                              body: is1999Nu
                                ? 'Nunavut separated from the Northwest Territories on 1 April 1999 following the 1993 Nunavut Land Claims Agreement — the most recent change to Canada’s internal borders.'
                                : is1949Nl
                                ? 'Newfoundland (renamed Newfoundland and Labrador in 2001) joined Confederation as Canada’s tenth province on 31 March 1949 following two historic 1948 referendums.'
                                : `${mp.name} is represented in Parliament through the House of Commons (H) and the Senate (S).`,
                            });
                          }}
                        />
                      );
                    })}
                  </g>

                  {/* Crisp internal borders (hide NT–NU border in 1949!) */}
                  <ModernBordersOverlay
                    visible
                    showLabels={provinceView === 'present' || provinceView === '1999' || provinceView === '1949'}
                    strokeColor="#2F2B26"
                    strokeOpacity={provinceView === '1949' ? 0.38 : 0.55}
                  />

                  {/* 1999 & 1949 Timeline Map Callouts */}
                  {provinceView === '1999' && (
                    <g pointerEvents="none">
                      <text
                        x="620"
                        y="215"
                        textAnchor="middle"
                        fontSize="20"
                        fontWeight="700"
                        className="font-display"
                        fill="#FAF8F4"
                        stroke="#321C4A"
                        strokeWidth="4"
                        paintOrder="stroke"
                      >
                        Nunavut
                      </text>
                      <text
                        x="620"
                        y="236"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill="#FAF8F4"
                        stroke="#321C4A"
                        strokeWidth="2.8"
                        paintOrder="stroke"
                      >
                        Created 1 April 1999
                      </text>
                    </g>
                  )}

                  {provinceView === '1949' && (
                    <g pointerEvents="none">
                      <text
                        x="510"
                        y="230"
                        textAnchor="middle"
                        fontSize="14"
                        fontWeight="700"
                        className="font-mono"
                        fill="#1A1816"
                        stroke="#FAF8F4"
                        strokeWidth="3.5"
                        paintOrder="stroke"
                      >
                        NORTHWEST TERRITORIES (fused)
                      </text>
                      <text
                        x="1088"
                        y="468"
                        textAnchor="middle"
                        fontSize="16"
                        fontWeight="700"
                        className="font-display"
                        fill="#FAF8F4"
                        stroke="#7F1515"
                        strokeWidth="3.5"
                        paintOrder="stroke"
                      >
                        Newfoundland &amp; Labrador
                      </text>
                      <text
                        x="1088"
                        y="486"
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="600"
                        fill="#FAF8F4"
                        stroke="#7F1515"
                        strokeWidth="2.5"
                        paintOrder="stroke"
                      >
                        Joined 31 March 1949
                      </text>
                    </g>
                  )}

                  {/* FORWARD TO NEXT CHANGE: Haida Gwaii + Inuit Nunangat with dotted borders! */}
                  {provinceView === 'future' && (
                    <g>
                      {[
                        specialProvs.nunakput,
                        specialProvs.nunavut,
                        specialProvs.nunavik,
                        specialProvs.nunatsiavut,
                      ]
                        .filter((p): p is ProvGeo => Boolean(p))
                        .map((p) => {
                          const isDotted = !/nunavut/i.test(p.name);
                          return (
                            <path
                              key={`fut-${p.id}`}
                              d={p.d}
                              fill="#4B2E6B"
                              fillOpacity={isDotted ? 0.34 : 0.72}
                              stroke="#321C4A"
                              strokeWidth={isDotted ? 2.6 : 1.1}
                              strokeDasharray={isDotted ? '6 4' : undefined}
                              className="cursor-pointer hover:fill-opacity-80"
                              onMouseEnter={(e) =>
                                updateHoverPos(
                                  e,
                                  'Inuit Nunangat',
                                  undefined,
                                  'Click for 4 modern treaties'
                                )
                              }
                              onMouseMove={(e) =>
                                updateHoverPos(
                                  e,
                                  'Inuit Nunangat',
                                  undefined,
                                  'Click for 4 modern treaties'
                                )
                              }
                              onMouseLeave={() => setHoveredTip(null)}
                              onClick={(e) => {
                                e.stopPropagation();
                                setGenericPopup({
                                  kicker: 'Forward to Next Change',
                                  title: FUTURE_SPOTLIGHTS.inuit.title,
                                  subtitle: FUTURE_SPOTLIGHTS.inuit.subtitle,
                                  population: FUTURE_SPOTLIGHTS.inuit.population,
                                  color: '#4B2E6B',
                                  bbox: [450, 20, 400, 320],
                                  body: FUTURE_SPOTLIGHTS.inuit.summary,
                                  question: FUTURE_SPOTLIGHTS.inuit.question,
                                });
                              }}
                            />
                          );
                        })}

                      {specialProvs.haida && (
                        <g
                          className="cursor-pointer"
                          onMouseEnter={(e) =>
                            updateHoverPos(
                              e,
                              'Haida Gwaii',
                              undefined,
                              'Rising Tide Agreement (2024)'
                            )
                          }
                          onMouseMove={(e) =>
                            updateHoverPos(
                              e,
                              'Haida Gwaii',
                              undefined,
                              'Rising Tide Agreement (2024)'
                            )
                          }
                          onMouseLeave={() => setHoveredTip(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setGenericPopup({
                              kicker: 'Forward to Next Change',
                              title: FUTURE_SPOTLIGHTS.haida.title,
                              subtitle: FUTURE_SPOTLIGHTS.haida.subtitle,
                              population: FUTURE_SPOTLIGHTS.haida.population,
                              color: '#A61C1C',
                              bbox: specialProvs.haida!.bbox,
                              body: FUTURE_SPOTLIGHTS.haida.summary,
                              question: FUTURE_SPOTLIGHTS.haida.question,
                            });
                          }}
                        >
                          <path
                            d={specialProvs.haida.d}
                            fill="#A61C1C"
                            fillOpacity="0.92"
                            stroke="#FAF8F4"
                            strokeWidth="1.5"
                          />
                          <circle cx="195" cy="482" r="14" fill="#A61C1C" fillOpacity="0.18" stroke="#A61C1C" strokeWidth="1.4" strokeDasharray="3 2" />
                          <text
                            x="148"
                            y="486"
                            textAnchor="end"
                            fontSize="13"
                            fontWeight="700"
                            fill="#7F1515"
                            stroke="#FAF8F4"
                            strokeWidth="3.5"
                            paintOrder="stroke"
                          >
                            Haida Gwaii
                          </text>
                        </g>
                      )}
                    </g>
                  )}

                  {/* TREATY BORDERS PROGRESSIVE SEQUENCE (Steps 0–5; Step 6 shows all 56 harmonized above!) */}
                  {provinceView === 'treaties' && (
                    <g>
                      {/* Crisp interactive historic treaty polygons */}
                      <g clipPath="url(#unified-atlas-canada-land-clip)">
                        {TREATIES.map((t, i) => {
                          const hovKey = `treaty-${t.id}`;
                          const isHov = hoveredId === hovKey;
                          const fill = TREATY_PALETTE[i % TREATY_PALETTE.length];
                          return (
                            <path
                              key={t.id}
                              d={t.d}
                              fill={fill}
                              fillOpacity={isHov ? 0.86 : 0.6}
                              stroke={isHov ? '#1A1816' : '#FAF8F4'}
                              strokeWidth={isHov ? 1.8 : 0.9}
                              pointerEvents="all"
                              className="cursor-pointer transition-opacity"
                              onMouseEnter={(e) => {
                                setHoveredId(hovKey);
                                updateHoverPos(e, t.name, undefined, 'Historic Treaty Boundary');
                              }}
                              onMouseMove={(e) =>
                                updateHoverPos(e, t.name, undefined, 'Historic Treaty Boundary')
                              }
                              onMouseLeave={() => {
                                setHoveredId(null);
                                setHoveredTip(null);
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setGenericPopup({
                                  kicker: 'Historic Treaty Boundary',
                                  title: t.name,
                                  color: fill,
                                  body: 'Historic treaty area mapped across Canada. Advance the steps below to compare historic surrender frameworks with modern First Country borders.',
                                });
                              }}
                            />
                          );
                        })}
                      </g>

                      {/* Always highlight Nunavut (1993 treaty -> 1999 border change) */}
                      {specialProvs.nunavut && (
                        <path
                          d={specialProvs.nunavut.d}
                          fill="#5D8FB3"
                          fillOpacity="0.82"
                          stroke="#FAF8F4"
                          strokeWidth="1.5"
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGenericPopup({
                              kicker: 'Modern Treaty (1993)',
                              title: 'Nunavut',
                              color: '#5D8FB3',
                              body: 'The Nunavut Land Claims Agreement is the only Canadian treaty to date that directly created a new territorial border (1 April 1999).',
                            });
                          }}
                        />
                      )}

                      {/* Step >= 1: Nunakput (Inuvialuit Settlement Region) */}
                      {treatyStep >= 1 && specialProvs.nunakput && (
                        <path
                          d={specialProvs.nunakput.d}
                          fill="#4E7FA3"
                          fillOpacity="0.9"
                          stroke="#FAF8F4"
                          strokeWidth="1.8"
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGenericPopup({
                              kicker: 'Step 1 · 1984 Inuvialuit Final Agreement',
                              title: 'Nunakput',
                              color: '#4E7FA3',
                              body: TREATY_RESPECT_STEPS[1].note,
                            });
                          }}
                        />
                      )}

                      {/* Step >= 2: Nunatsiavut (Labrador) */}
                      {treatyStep >= 2 && specialProvs.nunatsiavut && (
                        <path
                          d={specialProvs.nunatsiavut.d}
                          fill="#6B9CBE"
                          fillOpacity="0.92"
                          stroke="#FAF8F4"
                          strokeWidth="1.8"
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGenericPopup({
                              kicker: 'Step 2 · 2005 Labrador Inuit Agreement',
                              title: 'Nunatsiavut',
                              color: '#6B9CBE',
                              body: TREATY_RESPECT_STEPS[2].note,
                            });
                          }}
                        />
                      )}

                      {/* Step >= 3: Nunavik (Northern Québec) */}
                      {treatyStep >= 3 && specialProvs.nunavik && (
                        <path
                          d={specialProvs.nunavik.d}
                          fill="#4B2E6B"
                          fillOpacity="0.86"
                          stroke="#FAF8F4"
                          strokeWidth="1.8"
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGenericPopup({
                              kicker: 'Step 3 · 1975 JBNQA',
                              title: 'Nunavik',
                              color: '#4B2E6B',
                              body: TREATY_RESPECT_STEPS[3].note,
                            });
                          }}
                        />
                      )}

                      {/* Step >= 4: Eeyou Istchee (also JBNQA!) */}
                      {treatyStep >= 4 && specialProvs.eeyou && (
                        <path
                          d={specialProvs.eeyou.d}
                          fill="#244736"
                          fillOpacity="0.88"
                          stroke="#FAF8F4"
                          strokeWidth="1.8"
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGenericPopup({
                              kicker: 'Step 4 · 1975 JBNQA (Grand Council of the Crees)',
                              title: 'Eeyou Istchee',
                              color: '#244736',
                              body: TREATY_RESPECT_STEPS[4].note,
                            });
                          }}
                        />
                      )}

                      {/* Step >= 5: Nishnawbe Aski (Treaty 9) */}
                      {treatyStep >= 5 && NISHNAWBE_ASKI && (
                        <path
                          d={NISHNAWBE_ASKI.d}
                          clipPath="url(#unified-atlas-canada-land-clip)"
                          fill="#A61C1C"
                          fillOpacity="0.82"
                          stroke="#FAF8F4"
                          strokeWidth="1.8"
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGenericPopup({
                              kicker: 'Step 5 · Treaty 9 (1905–1906)',
                              title: 'Nishnawbe Aski',
                              color: '#A61C1C',
                              body: TREATY_RESPECT_STEPS[5].note,
                            });
                          }}
                        />
                      )}
                    </g>
                  )}

                  {/* Politics badges on original modern provinces: H + S! */}
                  {isPolitics && (
                    <g pointerEvents="none">
                      {MODERN_PROVS.map((mp) => (
                        <g key={`hs-${mp.id}`}>
                          <ChamberBadge x={mp.cx - 9} y={mp.cy + 14} letter="H" small />
                          <ChamberBadge x={mp.cx + 9} y={mp.cy + 14} letter="S" small />
                        </g>
                      ))}
                    </g>
                  )}
                </>
              )}

              {/* NAMED FIRST COUNTRIES TEXT LABELS over basic Provinces & Region-States maps (clicking flips to Country-over-Province!) */}
              {(provinceView === 'present' || provinceView === 'region-states') && (
                <g>
                  {PROVINCE_COUNTRY_LABELS.filter((lbl) => {
                    if (lbl.minZoom && mapTransform.scale < lbl.minZoom) return false;
                    if (lbl.maxZoom && mapTransform.scale >= lbl.maxZoom) return false;
                    return true;
                  }).map((lbl) => (
                    <text
                      key={lbl.id}
                      x={lbl.x}
                      y={lbl.y}
                      textAnchor="middle"
                      fontSize={lbl.size}
                      className="font-display italic cursor-pointer transition-opacity hover:opacity-100"
                      fill="#321C4A"
                      fillOpacity="0.86"
                      stroke="#FAF8F4"
                      strokeWidth="3.2"
                      paintOrder="stroke"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGenericPopup(null);
                        setCountryOverProvince(true);
                        if (lbl.macroKey) {
                          onSelectCountry(null);
                          onSelectSub(null);
                          onSelectMacro(lbl.macroKey);
                        } else if (lbl.countryId) {
                          onSelectMacro(null);
                          onSelectSub(null);
                          onSelectCountry(lbl.countryId);
                        }
                      }}
                    >
                      {lbl.label}
                    </text>
                  ))}
                </g>
              )}
            </>
          )}

          {/* Optional Modern Borders overlay (includes US states + Greenland!) */}
          <ModernBordersOverlay
            visible={showModernBorders}
            showLabels={mapLayer === 'countries'}
            strokeColor="#1A1816"
            strokeOpacity={0.58}
          />
        </g>
      </svg>
      </div>
      )}

      {/* TOP-LEFT FLOATING CONTEXT BAR */}
      {mapLayer === 'provinces' && countryOverProvince && (
        <div className="absolute top-[74px] sm:top-4 left-3 md:left-[98px] z-20 flex flex-wrap items-center gap-1.5 max-w-[78vw] sm:max-w-[56vw]">
          <button
            type="button"
            onClick={() => setCountryOverProvince(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-[#1A1816] bg-[#1A1816] text-[#FAF8F4] shadow-xs cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Return to {provinceView === 'region-states' ? 'Region-States' : 'Provinces'}
          </button>
        </div>
      )}

      {/* PROVINCES TIMELINE STRIP (hidden on the free-roam 3D globe unless user enters Politics / legacy views) */}
      {mapLayer === 'provinces' && !countryOverProvince && !useWorldProvincesGlobe && (
        <div className="absolute top-[74px] sm:top-[82px] left-3 md:left-[98px] z-20 flex flex-col gap-1.5 max-w-[260px]">
          <div className="bg-[#FAF8F4]/94 backdrop-blur-md border border-[#C2B7A6] rounded shadow-sm p-2.5 space-y-2 text-xs">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#6A6158]">
              {provinceView === 'present'
                ? 'Present · Modern Borders'
                : provinceView === '1999'
                ? '1 April 1999 · Nunavut Created'
                : provinceView === '1949'
                ? '31 March 1949 · NL Joined'
                : provinceView === 'future'
                ? 'Next Change · Active Horizons'
                : provinceView === 'treaties'
                ? TREATY_RESPECT_STEPS[treatyStep].shortLabel
                : provinceView === 'harmonized'
                ? '56 Treaty-Harmonized Provinces'
                : '6 Confederal Region-States'}
            </p>

            {/* Timeline Back / Present / Forward buttons */}
            <div className="flex flex-col gap-1">
              {provinceView === 'present' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeProvinceView('1999');
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded text-left font-semibold bg-[#4B2E6B] text-[#FAF8F4] hover:bg-[#321C4A] transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <span>← Back to Last Change</span>
                    <span className="font-mono text-[10px] opacity-85">1999</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeProvinceView('future');
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded text-left font-medium bg-[#F2EDE4] text-[#1A1816] border border-[#D6CCBC] hover:bg-[#E7DFD2] transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <span>Forward to Next Change →</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeProvinceView('treaties');
                      onChangeTreatyStep(0);
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded text-left font-semibold bg-[#A61C1C] text-[#FAF8F4] hover:bg-[#7F1515] transition-colors cursor-pointer"
                  >
                    Treaty Borders →
                  </button>
                </>
              )}

              {provinceView === '1999' && (
                <>
                  <p className="text-[11px] text-[#3A3530] leading-snug">
                    Nunavut was created on <strong>1 April 1999</strong> via the 1993 Nunavut Land Claims Agreement.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeProvinceView('1949');
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded text-left font-medium bg-[#F2EDE4] text-[#1A1816] border border-[#D6CCBC] hover:bg-[#E7DFD2] cursor-pointer flex items-center justify-between"
                  >
                    <span>← Back to Last Change</span>
                    <span className="font-mono text-[10px] text-[#6A6158]">1949</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeProvinceView('present');
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded text-left font-semibold bg-[#1A1816] text-[#FAF8F4] cursor-pointer"
                  >
                    Return to Present
                  </button>
                </>
              )}

              {provinceView === '1949' && (
                <>
                  <p className="text-[11px] text-[#3A3530] leading-snug">
                    Nunavut &amp; NWT are fused as one Northwest Territories. <strong>Newfoundland &amp; Labrador</strong> joined Confederation on <strong>31 March 1949</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeProvinceView('present');
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded text-left font-semibold bg-[#A61C1C] text-[#FAF8F4] hover:bg-[#7F1515] cursor-pointer"
                  >
                    Return to Present →
                  </button>
                </>
              )}

              {provinceView === 'future' && (
                <>
                  <p className="text-[11px] text-[#3A3530] leading-snug">
                    Click <strong>Haida Gwaii</strong> or <strong>Inuit Nunangat</strong> (dotted autonomous borders) to explore active title &amp; treaty horizons.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeProvinceView('treaties');
                      onChangeTreatyStep(0);
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded text-left font-semibold bg-[#A61C1C] text-[#FAF8F4] hover:bg-[#7F1515] cursor-pointer"
                  >
                    Treaty Borders →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeProvinceView('present');
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1 rounded text-left font-medium text-[#524B43] hover:text-[#1A1816] cursor-pointer"
                  >
                    ← Return to Present
                  </button>
                </>
              )}

              {provinceView === 'treaties' && (
                <>
                  <p className="text-[11px] text-[#3A3530] leading-snug">
                    {TREATY_RESPECT_STEPS[treatyStep].note}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const next = treatyStep >= 6 ? 0 : treatyStep + 1;
                      onChangeTreatyStep(next);
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded text-left font-semibold bg-[#4B2E6B] text-[#FAF8F4] hover:bg-[#321C4A] cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span className="leading-tight">
                      {TREATY_RESPECT_STEPS[treatyStep].buttonLabel}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeProvinceView('present');
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1 rounded text-left font-medium text-[#524B43] hover:text-[#1A1816] cursor-pointer"
                  >
                    ← Return to Present
                  </button>
                </>
              )}

              {(provinceView === 'harmonized' || provinceView === 'region-states') && (
                <>
                  <p className="text-[11px] text-[#3A3530] leading-snug">
                    {provinceView === 'region-states'
                      ? 'Double-click any Region-State to split it into its constituent treaty provinces. Click any italicized country name to flip layers.'
                      : '56 watershed & treaty-harmonized provinces and territories. Click any province for details.'}
                  </p>
                  {provinceView === 'region-states' && splitRegions.size > 0 && (
                    <button
                      type="button"
                      onClick={() => setSplitRegions(new Set())}
                      className="w-full px-2.5 py-1 rounded text-left font-medium bg-[#EFEBF5] text-[#321C4A] cursor-pointer"
                    >
                      ↺ Re-combine Region-States
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onChangeProvinceView('present');
                      setGenericPopup(null);
                    }}
                    className="w-full px-2.5 py-1 rounded text-left font-medium text-[#524B43] hover:text-[#1A1816] cursor-pointer"
                  >
                    ← Return to Present
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM-LEFT: Zoom Controls (+ / − / Reset / Opacity Slider) */}
      <div className="absolute bottom-4 left-3 md:left-4 z-20 flex items-center gap-2">
        <div
          ref={langMenuRef}
          className="relative"
        >
          {langMenuOpen && (
            <div
              role="menu"
              aria-label={ui.langMenuAria}
              className="absolute bottom-full left-0 mb-2 min-w-[144px] rounded border border-[#C9BFAF] bg-[#FAF8F4]/98 shadow-lg backdrop-blur-sm p-1 space-y-0.5 z-30"
            >
              <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[#6A6158] select-none">
                {ui.langMenuLabel}
              </div>
              {([
                { code: 'en', label: ui.langOptionEn },
                { code: 'fr', label: ui.langOptionFr },
                { code: 'es', label: ui.langOptionEs },
              ] as const).map((opt) => {
                const active = lang === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => {
                      setLang(opt.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded text-xs cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#ECE5D9] text-[#1A1816] font-semibold'
                        : 'text-[#3F3A34] hover:bg-[#ECE5D9]/70 font-medium'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-mono text-[10.5px] font-bold uppercase text-[#8B1A1A] w-5 text-left">
                        {opt.code}
                      </span>
                      <span>{opt.label}</span>
                    </span>
                    {active && <Check className="w-3.5 h-3.5 text-[#8B1A1A] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
          <div
            aria-label={ui.zoomControlsAria}
            className="inline-flex items-center bg-[#FAF8F4]/94 backdrop-blur-sm border border-[#C9BFAF] rounded shadow-xs overflow-hidden"
          >
            <button
              type="button"
              onClick={() => zoomCenter(1.4)}
              aria-label={ui.zoomIn}
              className="w-8 h-8 flex items-center justify-center text-[#1A1816] hover:bg-[#ECE5D9] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => zoomCenter(0.72)}
              disabled={
                useLeafletCountries
                  ? leafletZoom <= 0.57
                  : useWorldProvincesGlobe
                  ? worldGlobeZoom <= 0.95
                  : !isZoomed
              }
              aria-label={ui.zoomOut}
              className="w-8 h-8 flex items-center justify-center text-[#1A1816] hover:bg-[#ECE5D9] disabled:opacity-40 border-l border-[#D6CCBC] cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            {(useLeafletCountries
              ? Math.abs(leafletZoom - 1.0) > 0.06
              : useWorldProvincesGlobe
              ? Math.abs(worldGlobeZoom - ACTIVE_DEFAULT_GLOBE_VIEW.zoom) > 0.15
              : isZoomed) && (
              <button
                type="button"
                onClick={resetZoom}
                title={
                  useWorldProvincesGlobe
                    ? ui.resetGlobeTitle(
                        ui.viewLabels[ACTIVE_DEFAULT_GLOBE_VIEW.id] ??
                          ACTIVE_DEFAULT_GLOBE_VIEW.label
                      )
                    : ui.resetCanadaTitle
                }
                className="px-2.5 h-8 text-[11px] font-mono font-medium text-[#4B2E6B] hover:bg-[#EFEBF5] border-l border-[#D6CCBC] cursor-pointer"
              >
                {useLeafletCountries
                  ? `${leafletZoom.toFixed(1)}×`
                  : useWorldProvincesGlobe
                  ? `${worldGlobeZoom.toFixed(1)}`
                  : `${mapTransform.scale.toFixed(1)}×`}
              </button>
            )}
            <button
              type="button"
              onClick={() => setLangMenuOpen((v) => !v)}
              aria-label={ui.langButtonAria}
              aria-expanded={langMenuOpen}
              aria-haspopup="menu"
              title={ui.langButtonTitle}
              className={`px-2.5 h-8 inline-flex items-center gap-1.5 text-[11px] font-medium border-l border-[#D6CCBC] cursor-pointer whitespace-nowrap transition-colors ${
                langMenuOpen
                  ? 'bg-[#1A1816] text-[#FAF8F4]'
                  : 'text-[#1A1816] hover:bg-[#ECE5D9]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="font-mono font-semibold uppercase tracking-wide">
                {lang}
              </span>
            </button>
            {useLeafletCountries && showIndigenousCountries && (
              <div className="inline-flex items-center gap-1.5 px-2.5 h-8 border-l border-[#D6CCBC]">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={countryOpacity}
                  onChange={(e) => setCountryOpacity(parseFloat(e.target.value))}
                  aria-label={ui.opacityAria}
                  title={ui.opacityTitle}
                  className="w-16 sm:w-20 h-1.5 accent-[#1A1816] cursor-pointer"
                />
                <span className="font-mono text-[10.5px] font-medium text-[#524B43] tabular-nums w-8 text-right">
                  {Math.round(countryOpacity * 100)}%
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM-RIGHT: Collapsible Map Controls Drawer */}
      <div className="absolute bottom-4 right-3.5 z-20 flex flex-col items-end">
        {useLeafletCountries ? (
          <div className="relative">
            {controlsOpen && (
              <div
                role="region"
                aria-label={ui.mapLayerControlsAria}
                className="absolute bottom-full right-0 mb-2 w-[268px] rounded border border-[#C9BFAF] bg-[#FAF8F4]/98 shadow-lg backdrop-blur-sm p-1.5 space-y-1"
              >
                <button
                  type="button"
                  onClick={() => setShowIndigenousCountries((v) => !v)}
                  aria-pressed={showIndigenousCountries}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.firstCountries}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      showIndigenousCountries
                        ? 'bg-[#1A1816] border-[#1A1816]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setCanadaOnly((v) => !v)}
                  aria-pressed={canadaOnly}
                  title={canadaOnly ? ui.canadaOnlyTitleOn : ui.canadaOnlyTitleOff}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.canadaOnly}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      canadaOnly
                        ? 'bg-[#1A1816] border-[#1A1816]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                <div className="border-t border-[#E0D6C6] my-1" />
                <button
                  type="button"
                  onClick={() => setShowModernBorders((v) => !v)}
                  aria-pressed={showModernBorders}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.modernBorders}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      showModernBorders
                        ? 'bg-[#1A1816] border-[#1A1816]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setShowDottedLines((v) => !v)}
                  aria-pressed={showDottedLines}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.dottedLines}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      showDottedLines
                        ? 'bg-[#1A1816] border-[#1A1816]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !showTreaties;
                    onChangeTreatyView(next);
                    if (!next) setSelectedTreaty(null);
                  }}
                  aria-pressed={showTreaties}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.treatyView}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      showTreaties
                        ? 'bg-[#6B3553] border-[#6B3553]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !reservesActive;
                    onChangeReservesActive?.(next);
                    if (!next) onSelectReserve?.(null);
                  }}
                  aria-pressed={reservesActive}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span className="flex items-center gap-1.5">
                    <span>{ui.reserves}</span>
                    {reservesLoading && reservesActive && (
                      <span className="text-[10px] text-[#6A6158] font-normal">{ui.loading}</span>
                    )}
                  </span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      reservesActive
                        ? 'bg-[#1A1816] border-[#1A1816]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                {onChangeLabelMode && !isPolitics && (mapLayer === 'countries' || countryOverProvince) && (
                  <>
                    <div className="border-t border-[#E0D6C6] my-1" />
                    <div className="px-2 pt-1 pb-1.5">
                      <span className="block text-[10px] font-medium uppercase tracking-wider text-[#6A6158] mb-1">
                        {ui.labels}
                      </span>
                      <div
                        role="group"
                        aria-label={ui.mapLabelModeAria}
                        className="grid grid-cols-5 gap-0.5 p-0.5 bg-[#EBE5DA] rounded border border-[#D6CCBC]"
                      >
                        {(['all', 'basic', 'english', 'native', 'only'] as const).map((m) => {
                          const active = labelMode === m;
                          const btnLabel =
                            m === 'all'
                              ? ui.labelModeAll
                              : m === 'basic'
                              ? ui.labelModeBasic
                              : m === 'english'
                              ? ui.labelModeEnglish
                              : m === 'native'
                              ? ui.labelModeNative
                              : ui.labelModeOnly;
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => onChangeLabelMode(m)}
                              aria-pressed={active}
                              className={`py-1 px-1 text-[10.5px] font-medium rounded-xs transition-colors cursor-pointer whitespace-nowrap text-center ${
                                active
                                  ? 'bg-[#1A1816] text-[#FAF8F4]'
                                  : 'text-[#3F3A34] hover:bg-[#FAF8F4]/70'
                              }`}
                            >
                              {btnLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={() => setControlsOpen((v) => !v)}
              aria-expanded={controlsOpen}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border shadow-xs backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap ${
                controlsOpen
                  ? 'bg-[#1A1816] text-[#FAF8F4] border-[#1A1816]'
                  : 'bg-[#FAF8F4]/95 text-[#1A1816] border-[#C9BFAF] hover:bg-[#FAF8F4]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{ui.mapLayers}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${controlsOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        ) : useWorldProvincesGlobe ? (
          <div className="relative">
            {controlsOpen && (
              <div
                role="region"
                aria-label={ui.provincesLayerControlsAria}
                className="absolute bottom-full right-0 mb-2 w-[268px] rounded border border-[#C9BFAF] bg-[#FAF8F4]/98 shadow-lg backdrop-blur-sm p-1.5 space-y-1"
              >
                {/* Hidden for now; set to true to restore Canadian Provinces, Global Provinces, and Region States toggles */}
                {false && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowCanadianProvinces((v) => !v)}
                      aria-pressed={showCanadianProvinces}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                    >
                      <span>{ui.canadianProvinces}</span>
                      <span
                        className={`w-2.5 h-2.5 rounded-xs border ${
                          showCanadianProvinces
                            ? 'bg-[#1A1816] border-[#1A1816]'
                            : 'bg-transparent border-[#8C8377]'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowGlobalProvinces((v) => !v)}
                      aria-pressed={showGlobalProvinces}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                    >
                      <span>{ui.globalProvinces}</span>
                      <span
                        className={`w-2.5 h-2.5 rounded-xs border ${
                          showGlobalProvinces
                            ? 'bg-[#1A1816] border-[#1A1816]'
                            : 'bg-transparent border-[#8C8377]'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRegionStatesLayer((v) => !v)}
                      aria-pressed={showRegionStatesLayer}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                    >
                      <span>{ui.regionStates}</span>
                      <span
                        className={`w-2.5 h-2.5 rounded-xs border ${
                          showRegionStatesLayer
                            ? 'bg-[#4B2E6B] border-[#4B2E6B]'
                            : 'bg-transparent border-[#8C8377]'
                        }`}
                      />
                    </button>
                    <div className="border-t border-[#E0D6C6] my-1" />
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setShowWorldlyRealms((v) => !v)}
                  aria-pressed={showWorldlyRealms}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.worldlyRealms}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      showWorldlyRealms
                        ? 'bg-[#D93025] border-[#D93025]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setShowRealmCharacters((v) => !v)}
                  aria-pressed={showRealmCharacters}
                  className="w-full flex items-center justify-between gap-2 pl-5 pr-2.5 py-1 rounded text-[11.5px] font-medium text-[#524B43] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.characters}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      showRealmCharacters
                        ? 'bg-[#8B1A1A] border-[#8B1A1A]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdditionalScripts((v) => !v)}
                  aria-pressed={showAdditionalScripts}
                  className="w-full flex items-center justify-between gap-2 pl-5 pr-2.5 py-1 rounded text-[11.5px] font-medium text-[#524B43] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.additionalScripts}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      showAdditionalScripts
                        ? 'bg-[#8B1A1A] border-[#8B1A1A]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdditionalNames((v) => !v)}
                  aria-pressed={showAdditionalNames}
                  className="w-full flex items-center justify-between gap-2 pl-5 pr-2.5 py-1 rounded text-[11.5px] font-medium text-[#524B43] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.additionalNames}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      showAdditionalNames
                        ? 'bg-[#8B1A1A] border-[#8B1A1A]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setShowSimplifiedRealms((v) => !v)}
                  aria-pressed={showSimplifiedRealms}
                  className="w-full flex items-center justify-between gap-2 pl-5 pr-2.5 py-1 rounded text-[11.5px] font-medium text-[#524B43] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.simplified}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      showSimplifiedRealms
                        ? 'bg-[#8B1A1A] border-[#8B1A1A]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
                <div className="border-t border-[#E0D6C6] my-1" />
                <button
                  type="button"
                  onClick={() => setShowModernBorders((v) => !v)}
                  aria-pressed={showModernBorders}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium text-[#1A1816] hover:bg-[#ECE5D9] transition-colors cursor-pointer text-left"
                >
                  <span>{ui.modernBorders}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-xs border ${
                      showModernBorders
                        ? 'bg-[#1A1816] border-[#1A1816]'
                        : 'bg-transparent border-[#8C8377]'
                    }`}
                  />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setControlsOpen((v) => !v)}
              aria-expanded={controlsOpen}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border shadow-xs backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap ${
                controlsOpen
                  ? 'bg-[#1A1816] text-[#FAF8F4] border-[#1A1816]'
                  : 'bg-[#FAF8F4]/95 text-[#1A1816] border-[#C9BFAF] hover:bg-[#FAF8F4]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{ui.mapLayers}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${controlsOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowModernBorders((v) => !v)}
            aria-pressed={showModernBorders}
            className={`px-3 py-1.5 text-xs font-medium rounded border shadow-xs backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap ${
              showModernBorders
                ? 'bg-[#1A1816] text-[#FAF8F4] border-[#1A1816]'
                : 'bg-[#FAF8F4]/92 text-[#1A1816] border-[#C9BFAF] hover:bg-[#FAF8F4]'
            }`}
          >
            {showModernBorders ? ui.modernBordersOn : ui.modernBordersOff}
          </button>
        )}
      </div>

      {/* COMPACT HOVER TOOLTIP — ANCHORED BOTTOM-RIGHT OF CURSOR */}
      <AtlasHoverTooltip
        ref={tooltipRef}
        containerSizeRef={containerSizeRef}
        isDraggingRef={isDraggingCardRef}
      />

      {/* DRAGGABLE BAR-LESS WAVING FLAG WIDGET (never shown for treaties, reserves, or Nunaput!) */}
      {showCountryPopup && !showGenericPopup && !cardExpanded && !selectedTreaty && !selectedReserve && (() => {
        let pillFlag: { id: CountryRecord['officialFlags'][number]['id']; label: string } | null = null;
        let pillCustomFlag: { src: string; label: string } | null = null;
        let pillSwatchColor: string | null = null;

        if (selectedCapital) {
          const capParent = countryById.get(selectedCapital.countryId);
          const candidate = capParent?.officialFlags?.[0];
          const capOverride = capParent ? getFlagOverride(capParent.id) : undefined;
          const capRes = resolveEffectiveFlags({
            builtInFlags: candidate ? [candidate] : [],
            defaultLabel: capParent?.displayName ?? selectedCapital.countryLabel,
            override: capOverride,
          });
          if (capRes.customFlag) {
            pillCustomFlag = capRes.customFlag;
          } else if (capRes.builtInFlags[0]) {
            pillFlag = capRes.builtInFlags[0];
          } else {
            pillSwatchColor = capParent ? getEffectiveCountryColor(capParent) : '#3B2B23';
          }
        } else if (selectedMacro) {
          const macroFlagKey = `macro-${selectedMacro}`;
          const macroBuiltIns =
            selectedMacro === 'Wabanaki'
              ? [{ id: 'wabanaki' as const, label: 'Wabanaki Confederacy' }]
              : [];
          const macroRes = resolveEffectiveFlags({
            builtInFlags: macroBuiltIns,
            defaultLabel: selectedMacro,
            override: getFlagOverride(macroFlagKey),
          });
          if (macroRes.customFlag) {
            pillCustomFlag = macroRes.customFlag;
          } else if (macroRes.builtInFlags[0]) {
            pillFlag = macroRes.builtInFlags[0];
          } else {
            pillSwatchColor =
              selectedMacro === 'Wabanaki'
                ? macroMeta.Wabanaki.fillColor
                : macroMeta.Denendeh.fillColor;
          }
        } else if (selectedCountry) {
          const subRes = resolveCountryOfficialFlags(selectedCountry, selectedSub?.sub.name);
          const flagKey = getCountryFlagKey(selectedCountry.id, selectedSub?.index);
          const cRes = resolveEffectiveFlags({
            builtInFlags: subRes.flags,
            defaultLabel: selectedSub?.sub.name ?? selectedCountry.displayName,
            override: getFlagOverride(flagKey),
            isNunaput: subRes.isNunaput,
          });
          if (cRes.customFlag) {
            pillCustomFlag = cRes.customFlag;
          } else {
            pillFlag = cRes.builtInFlags[0] ?? null;
          }
        }

        if (!pillFlag && !pillCustomFlag && !selectedCapital) {
          return null;
        }

        const isMikmaqFlag = pillFlag?.id === 'mikmaq' && !pillCustomFlag;
        flagAnchorMetaRef.current = {
          isMikmaqFlag,
          containerW: containerSize.w,
          containerH: containerSize.h,
        };
        const hasTextBoxAnchor =
          selectedAnchor?.textRight !== undefined && selectedAnchor?.textBottom !== undefined;
        const flagHeight = 34;
        const anchorMidY =
          selectedAnchor?.textTop !== undefined && selectedAnchor?.textBottom !== undefined
            ? (selectedAnchor.textTop + selectedAnchor.textBottom) * 0.5
            : (selectedAnchor?.y ?? activePopupPos.top);
        const autoLeft = Math.max(
          containerSize.w >= 768 ? 104 : 12,
          Math.min(
            containerSize.w - 96,
            hasTextBoxAnchor
              ? selectedAnchor!.textRight! + 8
              : (selectedAnchor?.x ?? activePopupPos.left) + 12
          )
        );
        const autoTop = Math.max(
          54,
          Math.min(
            containerSize.h - flagHeight - 16,
            isMikmaqFlag && selectedAnchor?.textTop !== undefined
              ? selectedAnchor.textTop
              : hasTextBoxAnchor
              ? anchorMidY - flagHeight * 0.5
              : (selectedAnchor?.y ?? activePopupPos.top) - flagHeight - 4
          )
        );
        const pillLeft = pillDragPos?.left ?? autoLeft;
        const pillTop = pillDragPos?.top ?? autoTop;

        const onPillPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
          if (e.button !== 0) return;
          e.stopPropagation();
          pillDragRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            origLeft: pillLeft,
            origTop: pillTop,
            moved: false,
          };
        };

        const onPillPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
          if (!pillDragRef.current.active) return;
          const dx = e.clientX - pillDragRef.current.startX;
          const dy = e.clientY - pillDragRef.current.startY;
          if (!pillDragRef.current.moved && Math.hypot(dx, dy) > 4) {
            pillDragRef.current.moved = true;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // ignore
            }
          }
          if (!pillDragRef.current.moved) return;
          setPillDragPos({
            left: Math.max(8, Math.min(containerSize.w - 110, pillDragRef.current.origLeft + dx)),
            top: Math.max(48, Math.min(containerSize.h - 68, pillDragRef.current.origTop + dy)),
          });
        };

        const onPillPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
          if (!pillDragRef.current.active) return;
          const wasMoved = pillDragRef.current.moved;
          pillDragRef.current.active = false;
          try {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          } catch {
            // ignore
          }
          if (wasMoved) {
            window.setTimeout(() => {
              pillDragRef.current.moved = false;
            }, 0);
          }
        };

        return (
          <div
            ref={flagPillRef}
            onPointerDown={onPillPointerDown}
            onPointerMove={onPillPointerMove}
            onPointerUp={onPillPointerUp}
            onPointerCancel={onPillPointerUp}
            onDragStart={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              if (pillDragRef.current.moved) return;
              setWheelZoomEnabled(false);
              setPinnedPos((prev) => prev ?? activePopupPos);
              setCardExpanded(true);
            }}
            title="Hold & drag anywhere on flag to move · Click flag to expand details"
            style={{ left: `${pillLeft}px`, top: `${pillTop}px`, height: `${flagHeight}px` }}
            className="absolute z-30 inline-flex items-stretch select-none cursor-grab active:cursor-grabbing overflow-visible"
          >
            {/* Classic white left flagpole bar */}
            <div
              aria-label="Flagpole drag handle"
              className="flex items-stretch justify-center shrink-0 pr-[2px]"
            >
              <span className="w-[4px] self-stretch rounded-full bg-[#FAF8F4] border border-[#9B9080]" />
            </div>

            {/* Waving flag at proper natural aspect ratio (no border/window box) */}
            <div className="relative waving-flag-wrap h-full inline-flex items-center overflow-hidden shadow-none">
              {pillCustomFlag ? (
                <OfficialFlag
                  src={pillCustomFlag.src}
                  label={pillCustomFlag.label}
                  size="pill"
                  clickable={false}
                  className="shrink-0"
                />
              ) : pillFlag ? (
                <OfficialFlag
                  id={pillFlag.id}
                  label={pillFlag.label}
                  size="pill"
                  clickable={false}
                  className="shrink-0"
                />
              ) : (
                <div
                  className="h-full aspect-[4/3] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: pillSwatchColor ?? '#3B2B23' }}
                >
                  <FlatCampfireIcon size={16} />
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* DRAGGABLE STICKY INFO WINDOW (Expanded Country / Capital / Macro / Reserve OR Generic Popup) */}
      {(showGenericPopup || (showCountryPopup && (cardExpanded || Boolean(selectedTreaty || selectedReserve)))) && (() => {
        const hasTopFlagBanner = !showGenericPopup && !selectedCapital && !selectedTreaty && !selectedReserve;

        return (
        <div
          onClick={() => setWheelZoomEnabled(false)}
          onPointerDown={onPopoverPointerDown}
          onPointerMove={onPopoverPointerMove}
          onPointerUp={onPopoverPointerUp}
          onPointerCancel={onPopoverPointerUp}
          onDragStart={(e) => e.preventDefault()}
          style={{ left: `${activePopupPos.left}px`, top: `${activePopupPos.top}px` }}
          className={`absolute z-30 w-[280px] sm:w-[296px] cursor-grab active:cursor-grabbing ${
            showGenericPopup
              ? 'backdrop-blur-md border border-[#B8AD9D] rounded shadow-lg bg-[#FAF8F4]/97 p-3.5'
              : hasTopFlagBanner
              ? 'bg-transparent border-0 rounded-none shadow-[0_10px_26px_rgba(26,24,22,0.22)] overflow-visible'
              : 'backdrop-blur-md border border-[#B8AD9D] rounded shadow-lg bg-[#FAF8F4] overflow-hidden'
          }`}
        >
          {showGenericPopup && genericPopup ? (
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0 border border-black/15"
                    style={{ backgroundColor: genericPopup.color }}
                  />
                  {genericPopup.kicker && (
                    <span className="text-[10.5px] font-medium text-[#524B43] truncate">
                      {genericPopup.kicker}
                    </span>
                  )}
                </div>
              </div>

              <h2 className="font-display text-[19px] font-bold text-[#1A1816] leading-snug mt-1.5 diacritic-safe">
                {genericPopup.title}
              </h2>
              {genericPopup.subtitle && (
                <p className="text-[11px] text-[#4B2E6B] font-medium mt-0.5">
                  {genericPopup.subtitle}
                </p>
              )}
              <p className="text-xs text-[#2F2B26] leading-relaxed mt-2">{genericPopup.body}</p>
              {genericPopup.question && (
                <p className="text-xs font-display italic text-[#7F1515] mt-2 pt-2 border-t border-[#E5DDD0]">
                  {genericPopup.question}
                </p>
              )}
              {genericPopup.population && (
                <div className="mt-2 pt-2 border-t border-[#E5DDD0] flex items-center justify-between text-xs">
                  <span className="text-[10.5px] text-[#6A6158]">pop.</span>
                  <span className="font-mono font-semibold text-[#1A1816] tabular-nums">
                    {genericPopup.population}
                  </span>
                </div>
              )}
            </div>
          ) : selectedReserve ? (
            (() => {
              const resNationColor =
                colorOverrides[selectedReserve.matchedCountryId] ?? selectedReserve.matchedColor;
              return (
                <div className="border border-[#B8AD9D] rounded overflow-hidden bg-[#FAF8F4]">
                  <div className="h-1" style={{ backgroundColor: resNationColor }} />
                  <div className="relative bg-[#24211E] text-[#FAF8F4] px-3.5 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider text-[#D8CFC2] font-medium">
                        {selectedReserve.altype}
                      </span>
                    </div>
                    <h2 className="font-display text-[18px] font-bold leading-snug mt-1 diacritic-safe">
                      {selectedReserve.displayName}
                    </h2>
                    {selectedReserve.name1 &&
                      selectedReserve.name1.toLowerCase() !== selectedReserve.displayName.toLowerCase() && (
                        <p className="text-[10px] font-mono text-[#BFB5A7] mt-0.5 truncate">
                          {selectedReserve.name1}
                        </p>
                      )}
                  </div>
                  <div className="px-3.5 py-3 text-xs space-y-2.5 text-[#2F2B26]">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectReserve?.(null);
                          onSelectMacro(null);
                          onSelectSub(null);
                          onSelectCountry(selectedReserve.matchedCountryId);
                        }}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#1A1816] hover:text-[#A61C1C] hover:underline cursor-pointer text-left diacritic-safe"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-xs border border-black/20 shrink-0"
                          style={{ backgroundColor: resNationColor }}
                        />
                        <span>{selectedReserve.matchedCountryName}</span>
                      </button>
                      {selectedReserve.isSharedDominant && (
                        <span className="text-[10px] text-[#6A6158] shrink-0">
                          Shared (primary)
                        </span>
                      )}
                      {!selectedReserve.isSharedDominant && selectedReserve.matchMethod === 'estimated' && (
                        <span className="text-[10px] text-[#6A6158] shrink-0">
                          Proximity match
                        </span>
                      )}
                    </div>
                    {selectedReserve.description && (
                      <p className="text-[11.5px] text-[#3F3A34] leading-snug line-clamp-3 diacritic-safe">
                        {selectedReserve.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5DDD0] text-[11px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectReserve?.(null);
                          if (!selectedCountryId && !selectedMacro) {
                            setCardExpanded(false);
                          }
                        }}
                        className="px-2 py-0.5 rounded border border-[#C9BFAF] bg-[#EFEAE1] text-[#1A1816] font-medium hover:bg-[#E5DDD0] cursor-pointer whitespace-nowrap"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : selectedCapital ? (
            (() => {
              const capitalParent = countryById.get(selectedCapital.countryId);
              const capitalFlag = capitalParent?.officialFlags?.[0];
              return (
                <div>
                  <div className="relative bg-[#3B2B23] text-[#FAF8F4] px-3.5 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0 select-text cursor-text" data-popup-selectable>
                        <FlatCampfireIcon size={20} className="shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <h2 className="font-display text-[19px] font-bold leading-snug text-[#FAF8F4] diacritic-safe">
                            {selectedCapital.name}
                          </h2>
                          {selectedCapital.nativeScript && (
                            <p className="text-[12px] font-medium text-[#EFE6D8] leading-tight mt-0.5 diacritic-safe native-script-fallback">
                              {selectedCapital.nativeScript}
                            </p>
                          )}
                          <p className="text-[11px] text-[#D8CBB8] leading-snug mt-0.5 diacritic-safe">
                            {selectedCapital.role}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#FAF8F4] px-3.5 py-2.5 text-[#1A1816]">
                    <p className="text-[10.5px] font-medium text-[#6A6158] diacritic-safe">
                      {selectedCapital.provinceOrState}
                    </p>
                    <p className="text-[11.5px] text-[#2F2B26] leading-relaxed mt-1 line-clamp-3 diacritic-safe">
                      {selectedCapital.summary.split(/(?<=[.!?])\s+/)[0]}
                    </p>
                    <div className="mt-2.5 pt-2 border-t border-[#E5DDD0] flex items-center justify-between gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCapital?.(null);
                          onSelectCountry(selectedCapital.countryId);
                        }}
                        className="inline-flex items-center gap-1.5 min-w-0 text-left font-medium text-[#4B2E6B] hover:underline cursor-pointer diacritic-safe"
                      >
                        {capitalFlag && (
                          <OfficialFlag
                            id={capitalFlag.id}
                            flagKey={capitalParent?.id}
                            label={capitalFlag.label}
                            size="xs"
                            clickable={false}
                            className="shrink-0"
                          />
                        )}
                        <span className="truncate">{selectedCapital.countryLabel}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : selectedMacro ? (
            (() => {
              const macroHdr = formatDisplayByMode({
                primary: macroMeta[selectedMacro].displayName,
                script: selectedMacro === 'Wabanaki' ? 'Wabanaki Confederacy' : 'ᑌᓀᐣᑌᐧ',
                subtitle:
                  selectedMacro === 'Wabanaki'
                    ? 'Traditional territories of the Wabanaki peoples'
                    : 'Traditional territories of the Dene Nations',
                macroKey: selectedMacro,
                mode: 'all',
              });
              const macroColorKey = `macro-${selectedMacro}`;
              const macroBuiltInColor = selectedMacro === 'Wabanaki' ? '#D8AE4E' : '#5E7757';
              const macroSavedColor = savedColorsState?.colors[macroColorKey] ?? macroBuiltInColor;
              const macroDisplayColor = colorOverrides[macroColorKey] ?? macroBuiltInColor;
              const macroBuiltInFlags =
                selectedMacro === 'Wabanaki'
                  ? [{ id: 'wabanaki' as const, label: 'Wabanaki Confederacy' }]
                  : [];
              const macroFlagOverride = getFlagOverride(macroColorKey);
              const macroFlagRes = resolveEffectiveFlags({
                builtInFlags: macroBuiltInFlags,
                defaultLabel: macroHdr.title,
                override: macroFlagOverride,
              });
              const macroTheme = macroFlagRes.hasAnyFlag
                ? getPopupFlagTheme({
                    flagIds: macroBuiltInFlags.map((f) => f.id),
                    fallbackHex: macroDisplayColor,
                    override: macroFlagOverride,
                  })
                : null;
              return (
            <div className="border border-[#B8AD9D] rounded overflow-hidden bg-[#FAF8F4]">
              {macroFlagRes.hasAnyFlag && macroTheme && (
                <PopupFlagBanner
                  flags={macroFlagRes.builtInFlags}
                  customFlag={macroFlagRes.customFlag}
                  fadeToBg={macroTheme.bg}
                  onMinimize={() => setCardExpanded(false)}
                />
              )}
              <div
                className={macroFlagRes.hasAnyFlag && macroTheme ? 'px-3.5 pb-2.5 pt-1.5' : 'px-3.5 py-2.5'}
                style={{
                  backgroundColor: macroTheme ? macroTheme.bg : macroDisplayColor,
                  color: macroTheme ? macroTheme.titleColor : '#FAF8F4',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 select-text cursor-text" data-popup-selectable>
                    <h2
                      className="font-display text-[19px] font-bold leading-[1.08] diacritic-safe"
                      style={{ color: macroTheme ? macroTheme.titleColor : '#FAF8F4' }}
                    >
                      {macroHdr.title}
                    </h2>
                    {macroHdr.script && (
                      <h2
                        className="font-display text-[19px] font-bold leading-[1.08] -mt-0.5 diacritic-safe native-script-fallback"
                        style={{
                          color: macroTheme ? macroTheme.titleColor : '#FAF8F4',
                        }}
                      >
                        {macroHdr.script}
                      </h2>
                    )}
                  </div>
                  <div
                    className="flex items-center gap-1 shrink-0"
                    style={{
                      color: macroTheme ? macroTheme.controlText : 'rgba(255,255,255,0.85)',
                    }}
                  >
                    {isOwner && (
                      <CountryFlagPicker
                        flagKey={macroColorKey}
                        label={macroHdr.title}
                        builtInFlags={macroBuiltInFlags}
                        buttonTone="popup"
                      />
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        closePopup();
                      }}
                      aria-label="Close"
                      title="Close"
                      className="p-0.5 rounded hover:bg-black/15 transition-colors cursor-pointer opacity-80 hover:opacity-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-[#FAF8F4] px-3.5 py-2.5 text-[#1A1816]">
                {macroHdr.subtitle && (
                  <p
                    className="text-[11.5px] text-[#3F3A34] leading-snug mb-2 diacritic-safe select-text cursor-text"
                    data-popup-selectable
                  >
                    {macroHdr.subtitle}
                  </p>
                )}
                <div className="flex items-end justify-between gap-2 text-xs">
                  <div
                    className="relative select-text cursor-text"
                    data-popup-selectable
                    onMouseEnter={() => {
                      if (!popCiteOpen && macroMeta[selectedMacro].members.length) {
                        setPopTipOpen(true);
                      }
                    }}
                    onMouseLeave={() => setPopTipOpen(false)}
                  >
                    <span className="text-[#6A6158] block text-[10px] underline decoration-dotted underline-offset-2">
                      {selectedMacro === 'Wabanaki' ? 'Wabanakiyak pop.' : 'Dene pop.'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPopTipOpen(false);
                        setPopCiteOpen((v) => !v);
                      }}
                      title="Click to view population source citation"
                      className="font-mono text-sm font-semibold text-[#1A1816] tabular-nums underline decoration-dotted decoration-[#8C7F6E] underline-offset-2 hover:text-[#4B2E6B] cursor-pointer text-left"
                    >
                      {macroMeta[selectedMacro].populationLabel}
                    </button>
                    {!popCiteOpen && popTipOpen && macroMeta[selectedMacro].members.length > 0 && (
                      <div className="absolute bottom-full left-0 mb-2 w-[240px] max-h-[210px] overflow-y-auto atlas-scroll bg-[#1A1816]/96 text-[#FAF8F4] border border-white/15 rounded shadow-lg p-2.5 z-40 text-[11px]">
                        <p className="text-[10px] uppercase tracking-wider text-[#C9BFAF] font-mono mb-1.5">
                          Constituent populations
                        </p>
                        <div className="space-y-1">
                          {macroMeta[selectedMacro].members.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-baseline justify-between gap-2 leading-tight"
                            >
                              <span className="text-[#EFEBE3] diacritic-safe">{m.nationInParens ?? m.nationName}</span>
                              <span className="font-mono text-[#D6CCBC] tabular-nums shrink-0">
                                {m.populationLabel}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {popCiteOpen && (() => {
                      const cite = getPopulationCitation({ macroKey: selectedMacro });
                      return (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute bottom-full left-0 mb-2 w-[250px] bg-[#FAF8F4] text-[#1A1816] border border-[#B8AD9D] rounded shadow-lg p-2.5 z-50 text-[11px]"
                        >
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <span className="text-[10px] uppercase tracking-wider text-[#6A6158] font-mono">
                              Population Source
                            </span>
                            <button
                              type="button"
                              onClick={() => setPopCiteOpen(false)}
                              aria-label="Close citation"
                              className="p-0.5 text-[#6A6158] hover:text-[#1A1816] cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <p className="font-semibold text-[#1A1816] leading-snug">{cite.source}</p>
                          <p className="text-[#3F3A34] leading-snug mt-1">{cite.detail}</p>
                          <a
                            href={cite.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#4B2E6B] hover:underline font-medium mt-1.5"
                          >
                            <span>{cite.linkLabel}</span>
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                          </a>
                        </div>
                      );
                    })()}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (splitSet.has(selectedMacro)) {
                          recombineKey(selectedMacro);
                        } else {
                          addSplitKey(selectedMacro);
                        }
                      }}
                      title={
                        splitSet.has(selectedMacro)
                          ? 'Combine back into 1'
                          : `Split into ${macroMeta[selectedMacro].mapMembers.length} countries`
                      }
                      className={`h-6 px-2 rounded border text-[10.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        selectedMacro === 'Wabanaki'
                          ? splitSet.has('Wabanaki')
                            ? 'bg-[#D8AE4E] text-[#1A1816] border-[#B89036] hover:bg-[#CCA13E]'
                            : 'bg-[#F5E7C4] text-[#1A1816] border-[#D8AE4E] hover:bg-[#ECD7A3]'
                          : splitSet.has(selectedMacro)
                          ? 'bg-[#1A1816] text-[#FAF8F4] border-[#1A1816]'
                          : 'bg-[#EFEAE1] text-[#1A1816] border-[#C9BFAF] hover:bg-[#E5DDD0]'
                      }`}
                    >
                      {splitSet.has(selectedMacro)
                        ? selectedMacro === 'Wabanaki'
                          ? '1 Confederation'
                          : '1 Homeland'
                        : selectedMacro === 'Wabanaki'
                        ? '5 Countries'
                        : `${macroMeta[selectedMacro].mapMembers.length} Countries`}
                    </button>
                  </div>
                </div>

                <div className="border-t border-[#E5DDD0] mt-2 pt-2 text-[11px]">
                  <span className="text-[10px] text-[#6A6158] block">Primary Agreements</span>
                  <p className="text-[#2F2B26] font-medium leading-snug mt-0.5">
                    {selectedMacro === 'Wabanaki'
                      ? 'Peace & Friendship Treaties (1725–1779)'
                      : 'Treaty 8 (1899), Treaty 11 (1921) & Modern Agreements'}
                  </p>
                </div>
              </div>
            </div>
              );
            })()
          ) : selectedCountry ? (
            (() => {
              const subFlagResolution = resolveCountryOfficialFlags(
                selectedCountry,
                selectedSub?.sub.name
              );
              const activeFlags = subFlagResolution.flags;
              const countryColorKey = getCountryFlagKey(
                selectedCountry.id,
                selectedSub?.index
              );
              const countryBuiltInColor = selectedSub
                ? subFlagResolution.isNunaput
                  ? '#EDF6FC'
                  : getSubColor(selectedCountry, selectedSub.index - 1)
                : selectedCountry.fillColor;
              const countrySavedColor =
                savedColorsState?.colors[countryColorKey] ?? countryBuiltInColor;
              const countryDisplayColor =
                colorOverrides[countryColorKey] ?? countryBuiltInColor;
              const countryFlagOverride = getFlagOverride(countryColorKey);
              const theme = getPopupFlagTheme({
                flagIds: activeFlags.map((f) => f.id),
                fallbackHex: countryDisplayColor,
                isNunaput: subFlagResolution.isNunaput,
                override: countryFlagOverride,
              });

              const subParenMatch = selectedSub
                ? noBreakNuu(selectedSub.sub.name).match(/^(.+?)\s*\(([^)]+)\)$/)
                : null;

              const formatPeoplePlural = (rawNation: string): string => {
                const cleaned = rawNation
                  .replace(/^\?\s*/, '')
                  .replace(/\s*\(?\bterritory|territories|country|confederacy\b\)?\s*$/i, '')
                  .replace(/\s*·\s*Denendeh$/i, '')
                  .trim();
                if (!cleaned) return 'Indigenous peoples';
                if (/^mi['’]?kmaw$/i.test(cleaned)) return "Mi'kmaq";
                if (/^algonquin$/i.test(cleaned)) return 'Algonquins';
                if (/^saulteaux$/i.test(cleaned)) return 'Saulteaux';
                if (/^ottawa$/i.test(cleaned)) return 'Odawa';
                if (/^potawatomi$/i.test(cleaned)) return 'Potawatomi';
                if (/^ojibwe$/i.test(cleaned)) return 'Ojibwe';
                if (/^cree$/i.test(cleaned)) return 'Cree';
                if (/^inuit$/i.test(cleaned)) return 'Inuit';
                if (/^innu$/i.test(cleaned)) return 'Innu';
                if (/^ilnu$/i.test(cleaned)) return 'Ilnu';
                if (/^métis|metis$/i.test(cleaned)) return 'Métis';
                if (/^naskapi$/i.test(cleaned)) return 'Naskapi';
                if (/^atikamekw$/i.test(cleaned)) return 'Atikamekw';
                if (/^wendat$/i.test(cleaned)) return 'Wendat';
                if (/^wolastoqey$/i.test(cleaned)) return 'Wolastoqiyik';
                if (/^abenaki$/i.test(cleaned)) return 'Abenaki';
                if (/^penobscot$/i.test(cleaned)) return 'Penobscot';
                if (/^passamaquoddy$/i.test(cleaned)) return 'Passamaquoddy';
                if (/^haudenosaunee$/i.test(cleaned)) return 'Haudenosaunee';
                if (/^mohawk$/i.test(cleaned)) return 'Mohawk';
                if (/^oneida$/i.test(cleaned)) return 'Oneida';
                if (/^onondaga$/i.test(cleaned)) return 'Onondaga';
                if (/^cayuga$/i.test(cleaned)) return 'Cayuga';
                if (/^seneca$/i.test(cleaned)) return 'Seneca';
                if (/^tuscarora$/i.test(cleaned)) return 'Tuscarora';
                if (/^blackfoot$/i.test(cleaned)) return 'Blackfoot';
                if (/^blood$/i.test(cleaned)) return 'Blood (Kainai)';
                if (/^dakota$/i.test(cleaned)) return 'Dakota';
                if (/^lakota|lakȟóta$/i.test(cleaned)) return 'Lakȟóta';
                if (/^assiniboine|nakoda$/i.test(cleaned)) return cleaned;
                if (/^nations$/i.test(cleaned) || /nations$/i.test(cleaned) || /peoples$/i.test(cleaned)) {
                  return cleaned;
                }
                return cleaned;
              };

              const toTerritoryLabel = (rawNation: string) => {
                const people = formatPeoplePlural(rawNation);
                if (/^traditional territories of /i.test(people)) return people;
                return `Traditional territories of the ${people}`;
              };

              const mainTitle = selectedSub
                ? selectedCountry.id === 'fc-0'
                  ? getInuitSubMeta(selectedSub.sub.name).displayName
                  : subParenMatch
                  ? subParenMatch[1].trim()
                  : noBreakNuu(selectedSub.sub.name)
                : selectedCountry.id === 'fc-78'
                ? 'Cree lands'
                : selectedCountry.id === 'fc-13'
                ? 'Očhéthi Šakówiŋ'
                : noBreakNuu(selectedCountry.displayName);

              const nativeScriptLine = selectedSub
                ? selectedCountry.id === 'fc-0'
                  ? getInuitSubMeta(selectedSub.sub.name).nativeName ??
                    getSubNativeScript(selectedCountry.id, selectedSub.sub.name)
                  : getSubNativeScript(selectedCountry.id, selectedSub.sub.name)
                : selectedCountry.id === 'fc-0'
                ? 'ᐃᓄᐃᑦ ᓄᓇᖓᑦ'
                : selectedCountry.id === 'fc-11'
                ? 'ᐊᓂᔑᓈᐯᐗᑭ'
                : selectedCountry.id === 'fc-10'
                ? 'Haudenosauneega'
                : selectedCountry.id === 'fc-13'
                ? 'Oyate Makoče'
                : selectedCountry.id === 'fc-3'
                ? 'Nehirowisi Aski'
                : selectedCountry.macroCountry === 'Denendeh'
                ? selectedCountry.syllabics ??
                  selectedCountry.nationNativeScript ??
                  selectedCountry.alternateName
                : selectedCountry.nationNativeScript ??
                  selectedCountry.syllabics ??
                  selectedCountry.alternateName;

              let englishLine = '';
              let line3: string | null = null;

              if (selectedSub) {
                if (selectedCountry.id === 'fc-0') {
                  const subLow = selectedSub.sub.name.toLowerCase();
                  if (subLow.includes('inuinnait') || subLow.includes('nunaput')) {
                    englishLine = 'Traditional territories of the Inuinnait';
                  } else if (subLow.includes('nunatsiavut')) {
                    englishLine = 'Traditional territories of the Nunatsiavummiut';
                  } else if (subLow.includes('nunavut')) {
                    englishLine = 'Traditional territories of the Nunavummiut';
                  } else if (subLow.includes('inuvialuit') || subLow.includes('nunakput')) {
                    englishLine = 'Traditional territories of the Inuvialuit';
                  } else if (subLow.includes('nunavik')) {
                    englishLine = 'Traditional territories of the Nunavimmiut';
                  } else {
                    englishLine = toTerritoryLabel(getInuitSubMeta(selectedSub.sub.name).subtitle);
                  }
                } else if (selectedCountry.id === 'fc-78') {
                  englishLine = subParenMatch
                    ? toTerritoryLabel(subParenMatch[2].trim())
                    : 'Traditional territories of the Cree';
                } else if (selectedCountry.id === 'fc-11') {
                  englishLine = selectedSub.sub.name.toLowerCase().includes('nitakinan')
                    ? 'Traditional territories of the Algonquins'
                    : toTerritoryLabel(subParenMatch ? subParenMatch[2].trim() : 'Anishinaabe');
                  line3 = 'Territory of Anishinaabewaki';
                } else if (selectedCountry.id === 'fc-10') {
                  englishLine = toTerritoryLabel(
                    subParenMatch ? subParenMatch[2].trim() : 'Haudenosaunee'
                  );
                  line3 = 'Confederated Nation of Iroquoia';
                } else if (subParenMatch) {
                  englishLine = toTerritoryLabel(subParenMatch[2].trim());
                  line3 = getSubUnitRelationLabel(selectedCountry);
                } else {
                  englishLine = toTerritoryLabel(
                    selectedCountry.nationInParens ?? selectedCountry.nationName
                  );
                  line3 = getSubUnitRelationLabel(selectedCountry);
                }
              } else if (selectedCountry.id === 'fc-0') {
                englishLine = 'Traditional territories of the Inuit';
              } else if (selectedCountry.id === 'fc-78') {
                englishLine = 'Traditional territories of the Cree Nations';
              } else if (selectedCountry.id === 'fc-11') {
                englishLine = 'Traditional territories of the Anishinaabe Nations';
              } else if (selectedCountry.id === 'fc-10') {
                englishLine = 'Traditional territories of the Six Nations';
              } else if (selectedCountry.id === 'fc-2') {
                englishLine = 'Traditional territories of the Innu/Ilnu';
              } else if (selectedCountry.id === 'fc-3') {
                englishLine = 'Traditional territories of the Atikamekw';
              } else if (selectedCountry.id === 'fc-1') {
                englishLine = 'Traditional territories of the Naskapi';
              } else if (selectedCountry.id === 'wendake-ehen') {
                englishLine = 'Historic territories of the Wendat Confederacy';
              } else if (selectedCountry.id === 'fc-58') {
                englishLine = 'Traditional Territories of the Tlingit Ḵwáan';
              } else if (selectedCountry.id === 'fc-38') {
                englishLine = 'Traditional territories of the Nuu\u2011chah\u2011nulth\u2011aht';
              } else if (selectedCountry.id === 'fc-20') {
                englishLine = 'Traditional territories of the Secwépemc (Shuswap)';
              } else if (selectedCountry.id === 'fc-19') {
                englishLine = 'Traditional territories of the Syilx (Okanagan)';
              } else if (selectedCountry.macroCountry === 'Wabanaki') {
                englishLine = toTerritoryLabel(
                  selectedCountry.nationInParens ?? selectedCountry.nationName
                );
                line3 = 'Confederated Nation of Wabanakia';
              } else if (selectedCountry.macroCountry === 'Denendeh') {
                englishLine = toTerritoryLabel(
                  selectedCountry.nationInParens ?? selectedCountry.nationName
                );
                line3 =
                  getCountryRelationLabel(selectedCountry) ?? 'Denendeh';
              } else {
                englishLine = toTerritoryLabel(
                  selectedCountry.nationInParens ?? selectedCountry.nationName
                );
                if (selectedCountry.id === 'fc-14') {
                  line3 = 'Blackfoot Confederacy';
                }
              }

              const primaryTreaty = getPrimaryAgreementForSelection(
                selectedCountry,
                selectedSub?.sub.name
              );
              const isNunaputCard =
                Boolean(subFlagResolution.isNunaput) && !countryFlagOverride?.url;
              const countryFlagRes = resolveEffectiveFlags({
                builtInFlags: activeFlags,
                defaultLabel: mainTitle,
                override: countryFlagOverride,
                isNunaput: isNunaputCard,
              });
              const hasBannerFlags = !isNunaputCard && countryFlagRes.hasAnyFlag;
              const formattedHdr = formatDisplayByMode({
                primary: mainTitle,
                script: nativeScriptLine,
                subtitle: englishLine || undefined,
                country: selectedCountry,
                subName: selectedSub?.sub.name,
                mode: 'all',
              });
              const showLine3 = Boolean(line3);
              const countryHandTalk = getHandTalkNationsForEntity(
                selectedCountry.id,
                selectedSub?.sub.name
              );
              const isGlyphOnlyCardTitle = false;
              const bodyTerritoryText =
                englishLine || formattedHdr.subtitle || '';

              const showCountryFlagBanner = !isNunaputCard && hasBannerFlags;
              return (
                <div className="border border-[#B8AD9D] rounded overflow-hidden bg-[#FAF8F4]">
                  {showCountryFlagBanner && (
                    <PopupFlagBanner
                      flags={countryFlagRes.builtInFlags}
                      customFlag={countryFlagRes.customFlag}
                      fadeToBg={theme.bg}
                      isNunaput={false}
                      onMinimize={() => setCardExpanded(false)}
                    />
                  )}
                  <div
                    className={showCountryFlagBanner ? 'px-3.5 pb-2.5 pt-1.5' : 'px-3.5 py-2.5'}
                    style={{ backgroundColor: theme.bg }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 select-text cursor-text" data-popup-selectable>
                        {isGlyphOnlyCardTitle && countryHandTalk ? (
                          <div className="py-0.5" style={{ color: theme.titleColor }}>
                            <HandTalkInlineRow
                              nations={countryHandTalk}
                              height={36}
                              gapClassName="gap-2"
                              strokeWidth={8.0}
                            />
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h2
                                className="font-display text-[19px] font-bold leading-[1.08] diacritic-safe"
                                style={{ color: theme.titleColor }}
                              >
                                {formattedHdr.title}
                              </h2>
                              {countryHandTalk && (
                                <span style={{ color: theme.titleColor }} className="inline-flex items-center shrink-0">
                                  <HandTalkInlineRow
                                    nations={countryHandTalk}
                                    height={28}
                                    gapClassName="gap-1.5"
                                    strokeWidth={8.2}
                                  />
                                </span>
                              )}
                            </div>
                            {formattedHdr.script && formattedHdr.script !== formattedHdr.title && (
                              selectedCountry.id === 'fc-13' && !selectedSub ? (
                                <p
                                  className="font-display text-[15px] font-normal leading-[1.15] mt-0.5 diacritic-safe opacity-95"
                                  style={{ color: theme.titleColor }}
                                >
                                  {formattedHdr.script}
                                </p>
                              ) : (
                                <h2
                                  className="font-display text-[19px] font-bold leading-[1.08] -mt-0.5 diacritic-safe native-script-fallback"
                                  style={{ color: theme.titleColor }}
                                >
                                  {formattedHdr.script}
                                </h2>
                              )
                            )}
                          </>
                        )}
                        {showLine3 && (
                          <p
                            className="text-[10.5px] leading-snug mt-0.5 opacity-90 diacritic-safe"
                            style={{ color: theme.englishColor }}
                          >
                            {line3}
                          </p>
                        )}
                      </div>
                      <div
                        className="flex items-center gap-1 shrink-0"
                        style={{ color: theme.controlText }}
                      >
                        {isOwner && (
                          <CountryFlagPicker
                            flagKey={countryColorKey}
                            label={mainTitle}
                            builtInFlags={activeFlags}
                            buttonTone="popup"
                          />
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            closePopup();
                          }}
                          aria-label="Close"
                          title="Close"
                          className="p-0.5 rounded hover:bg-black/15 transition-colors cursor-pointer opacity-80 hover:opacity-100"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#FAF8F4] px-3.5 py-2.5 text-[#1A1816]">
                    {bodyTerritoryText && (
                      <p
                        className="text-[11.5px] text-[#3F3A34] leading-snug mb-2 whitespace-pre-line diacritic-safe select-text cursor-text"
                        data-popup-selectable
                      >
                        {bodyTerritoryText}
                      </p>
                    )}
                    <div className="flex items-end justify-between gap-2">
                      <div
                        className="relative select-text cursor-text"
                        data-popup-selectable
                        onMouseEnter={() => {
                          if (!popCiteOpen && selectedCountry.populationSubgroups?.length) {
                            setPopTipOpen(true);
                          }
                        }}
                        onMouseLeave={() => setPopTipOpen(false)}
                      >
                        <span
                          className={`block text-[10px] text-[#6A6158] ${
                            selectedCountry.populationSubgroups?.length
                              ? 'underline decoration-dotted underline-offset-2'
                              : ''
                          }`}
                        >
                          {formatPopulationHeading(selectedCountry, selectedSub)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPopTipOpen(false);
                            setPopCiteOpen((v) => !v);
                          }}
                          title="Click to view population source citation"
                          className="font-mono text-sm font-semibold text-[#1A1816] tabular-nums underline decoration-dotted decoration-[#8C7F6E] underline-offset-2 hover:text-[#4B2E6B] cursor-pointer text-left"
                        >
                          {getActivePopulationLabel(selectedCountry, selectedSub)}
                        </button>
                        {popCiteOpen ? (
                          (() => {
                            const cite = getPopulationCitation({
                              country: selectedCountry,
                              selectedSubName: selectedSub?.sub.name,
                            });
                            return (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="absolute bottom-full left-0 mb-2 w-[255px] bg-[#FAF8F4] text-[#1A1816] border border-[#B8AD9D] rounded shadow-lg p-2.5 z-50 text-[11px]"
                              >
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <span className="text-[10px] uppercase tracking-wider text-[#6A6158] font-mono">
                                    Population Source
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setPopCiteOpen(false)}
                                    aria-label="Close citation"
                                    className="p-0.5 text-[#6A6158] hover:text-[#1A1816] cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                                <p className="font-semibold text-[#1A1816] leading-snug diacritic-safe">
                                  {cite.source}
                                </p>
                                <p className="text-[#3F3A34] leading-snug mt-1 diacritic-safe">
                                  {cite.detail}
                                </p>
                                <a
                                  href={cite.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#4B2E6B] hover:underline font-medium mt-1.5"
                                >
                                  <span>{cite.linkLabel}</span>
                                  <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                                </a>
                              </div>
                            );
                          })()
                        ) : (
                          popTipOpen &&
                          selectedCountry.populationSubgroups && (
                            <div className="absolute bottom-full left-0 mb-2 w-[240px] max-h-[210px] overflow-y-auto atlas-scroll bg-[#1A1816]/96 text-[#FAF8F4] border border-white/15 rounded shadow-lg p-2.5 z-40 text-[11px]">
                              <p className="text-[10px] uppercase tracking-wider text-[#C9BFAF] font-mono mb-1.5">
                                Sub-group breakdown
                              </p>
                              <div className="space-y-1">
                                {selectedCountry.populationSubgroups.map((sg) => (
                                  <div
                                    key={sg.label}
                                    className="flex items-baseline justify-between gap-2 leading-tight"
                                  >
                                    <span className="text-[#EFEBE3] diacritic-safe">{sg.label}</span>
                                    <span className="font-mono text-[#D6CCBC] tabular-nums shrink-0">
                                      {sg.count}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {selectedCountry.macroCountry === 'Wabanaki' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (splitSet.has('Wabanaki')) {
                                recombineKey('Wabanaki', true);
                              } else {
                                addSplitKey('Wabanaki');
                              }
                            }}
                            title={
                              splitSet.has('Wabanaki')
                                ? 'Combine Wabanaki back into 1 Confederation'
                                : 'Split Wabanaki into 5 countries'
                            }
                            className={`h-6 px-2 rounded border text-[10.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                              splitSet.has('Wabanaki')
                                ? 'bg-[#D8AE4E] text-[#1A1816] border-[#B89036] hover:bg-[#CCA13E]'
                                : 'bg-[#F5E7C4] text-[#1A1816] border-[#D8AE4E] hover:bg-[#ECD7A3]'
                            }`}
                          >
                            {splitSet.has('Wabanaki') ? '1 Confederation' : '5 Countries'}
                          </button>
                        )}
                        {(Boolean(selectedCountry.subGeoms && selectedCountry.subGeoms.length > 0) ||
                          selectedCountry.id === 'fc-14' ||
                          selectedCountry.id === 'fc-30' ||
                          selectedCountry.id === 'fc-57') && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (splitSet.has(selectedCountry.id)) {
                                recombineKey(selectedCountry.id);
                              } else {
                                addSplitKey(selectedCountry.id);
                              }
                            }}
                            title={
                              splitSet.has(selectedCountry.id)
                                ? 'Combine back into 1'
                                : `Split into ${
                                    selectedCountry.id === 'fc-0'
                                      ? 4
                                      : selectedCountry.id === 'fc-14'
                                      ? 3
                                      : selectedCountry.id === 'fc-30'
                                      ? 7
                                      : selectedCountry.id === 'fc-57'
                                      ? 2
                                      : selectedCountry.subGeoms?.length ?? 0
                                  }`
                            }
                            className={`h-6 px-2 rounded border text-[10.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                              selectedCountry.id === 'fc-10'
                                ? splitSet.has('fc-10')
                                  ? 'bg-[#4E3173] text-[#FAF8F4] border-[#321C4A]'
                                  : 'bg-[#ECE5F4] text-[#321C4A] border-[#9A81B8] hover:bg-[#E0D4EE]'
                                : splitSet.has(selectedCountry.id)
                                ? 'bg-[#1A1816] text-[#FAF8F4] border-[#1A1816]'
                                : 'bg-[#EFEAE1] text-[#1A1816] border-[#C9BFAF] hover:bg-[#E5DDD0]'
                            }`}
                          >
                            {getSplitButtonLabel(selectedCountry, splitSet.has(selectedCountry.id))}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-[#E5DDD0] mt-2 pt-2 text-[11px]">
                      <span className="text-[10px] text-[#6A6158] block">
                        Primary Agreement · {selectedCountry.treatyStatus}
                      </span>
                      {primaryTreaty ? (
                        <a
                          href={primaryTreaty.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#4B2E6B] hover:underline leading-snug mt-0.5 inline-block diacritic-safe"
                        >
                          {primaryTreaty.name}
                          {primaryTreaty.year ? ` (${primaryTreaty.year})` : ''}
                        </a>
                      ) : (
                        <p className="text-[#2F2B26] font-medium leading-snug mt-0.5 line-clamp-2 diacritic-safe">
                          {selectedCountry.id === 'fc-30' && selectedSub
                            ? (() => {
                                const low = selectedSub.sub.name.toLowerCase();
                                if (low.includes('musqueam') || low.includes('šxʷməθ') || low.includes('xwmeth')) {
                                  return 'Unceded Fraser River delta & Burrard Inlet homeland (no treaty signed).';
                                }
                                if (low.includes('tsleil') || low.includes('səl̓il') || low.includes('selil')) {
                                  return 'Unceded Burrard Inlet homeland (BC Treaty Process Stage 4).';
                                }
                                if (low.includes('kwantlen') || low.includes('sq̓ʷa:n') || low.includes('qwan')) {
                                  return 'Unceded Fraser River homeland (no treaty signed).';
                                }
                                if (low.includes('katzie') || low.includes('sq̓ə́yc') || low.includes('qeyc')) {
                                  return 'Unceded Pitt Meadows & Fraser Valley homeland (BC Treaty Process).';
                                }
                                if (low.includes('kwikwetlem') || low.includes('skʷikʷ') || low.includes('kwik')) {
                                  return 'Unceded Coquitlam River & watershed homeland (no treaty signed).';
                                }
                                if (low.includes('qayqayt') || low.includes('sqəyq')) {
                                  return 'Unceded New Westminster / Fraser River homeland (no treaty signed).';
                                }
                                return 'Unceded homeland (no treaty signed).';
                              })()
                            : selectedCountry.treatyNote.split(/(?<=[.!?])\s+/)[0]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()
          ) : selectedTreaty ? (
            <div className="border border-[#B8AD9D] rounded overflow-hidden bg-[#FAF8F4]">
              <div className="relative bg-[#562540] text-[#FAF8F4] px-3.5 py-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-[#F4D9E6] font-medium">
                    Treaty Territory · {selectedTreaty.tagId}
                  </span>
                </div>
                <h2 className="font-display text-[19px] font-bold leading-snug mt-1 diacritic-safe">
                  {selectedTreaty.shortName}
                </h2>
              </div>
              <div className="px-3.5 py-3 text-xs space-y-2.5 text-[#2F2B26]">
                <p className="font-semibold text-[#1A1816] leading-snug diacritic-safe">
                  {selectedTreaty.ename}
                </p>
                <p className="text-[11px] text-[#524B43]">{selectedTreaty.category}</p>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5DDD0] text-[11px]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTreaty(null);
                      setCardExpanded(false);
                    }}
                    className="px-2 py-0.5 rounded border border-[#C9BFAF] bg-[#EFEAE1] text-[#1A1816] font-medium hover:bg-[#E5DDD0] cursor-pointer whitespace-nowrap"
                  >
                    All treaties
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
        );
      })()}

    </section>
  );
}

function ChamberBadge({
  x,
  y,
  letter,
  small = false,
}: {
  x: number;
  y: number;
  letter: 'N' | 'H' | 'S';
  small?: boolean;
}) {
  const bg = letter === 'N' ? '#4B2E6B' : letter === 'H' ? '#A61C1C' : '#244736';
  const r = small ? 7.5 : 9.5;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle r={r} fill={bg} stroke="#FAF8F4" strokeWidth="1.6" />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={small ? 8 : 9.5}
        fontWeight="700"
        className="font-mono"
        fill="#FAF8F4"
      >
        {letter}
      </text>
    </g>
  );
}

function DirectoryRow({
  label,
  altLabel,
  subLabel,
  color,
  unbold,
  isSelected,
  isHovered,
  onSelect,
  onHover,
}: {
  label: string;
  altLabel?: string;
  subLabel?: string;
  color: string;
  unbold?: boolean;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onHover: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className={`w-full flex items-center gap-1.5 px-2 py-1.5 text-left font-sans transition-colors cursor-pointer ${
        isSelected
          ? 'bg-[#4B2E6B] text-[#FAF8F4]'
          : isHovered
          ? 'bg-[#ECE5D9] text-[#1A1816]'
          : 'text-[#1A1816] hover:bg-[#F2EDE4]'
      }`}
    >
      <span className="w-4 shrink-0" aria-hidden="true" />
      <span
        className="w-2.5 h-2.5 rounded-[2px] shrink-0 border border-black/15"
        style={{ backgroundColor: color }}
      />
      <span className="min-w-0 flex-1 leading-tight">
        <span
          className={`block text-xs truncate diacritic-safe ${
            unbold ? 'font-normal' : 'font-semibold'
          }`}
        >
          {label}
        </span>
        {altLabel && (
          <span
            className={`block text-[10.5px] truncate diacritic-safe ${
              isSelected ? 'text-[#EDE6F7]' : 'text-[#4A433C]'
            }`}
          >
            {altLabel}
          </span>
        )}
        {subLabel && (
          <span
            className={`block text-[10px] truncate ${
              isSelected ? 'text-[#E3D9F0]' : 'text-[#6A6158]'
            }`}
          >
            {subLabel}
          </span>
        )}
      </span>
    </button>
  );
}
