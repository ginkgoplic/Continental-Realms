import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ANISHINAABE_SUB_COLORS,
  CREELANDS_SUB_COLORS,
  HAUDENOSAUNEE_SUB_COLORS,
  INUIT_SUB_COLORS,
  LINGIT_SUB_COLORS,
  MIKMAW_SUB_COLORS,
  NUU_SUB_COLORS,
  OYATE_SUB_COLORS,
  WAKASHAN_SUB_COLORS,
} from '../data/defaultIndexData';
import {
  ALASKA_DENE_KEYWORDS,
  ALASKA_SIDE_KEYWORDS,
  ALASKA_TLINGIT_KEYWORDS,
  BC_COMPACT_EXPANDED_IDS,
  bboxClipWithTurf,
  CANADA_SIDE_KEYWORDS,
  computePointOnFeatureWithTurf,
  createBboxPolygonWithTurf,
  DENENDEH_BORDER_KEYWORDS,
  EXPLICIT_COLOR_RULES,
  featureBounds,
  getDenendehBorderColor,
  getDisplayName,
  getHaudenosauneeEnglishNation,
  getInuitRegionMeta,
  INUIT_FRONT_KEYWORDS,
  matchesShape,
  matchFeatureToCountry,
  normalizeShapeText,
  NUNAPUT_KEYWORDS,
  simplifyGeometryWithTurf,
  simplifyTreatyName,
  stripHtml,
  type KmlGeoFeature,
} from '../utils/kmlShapeRules';
import { publicUrl } from '../utils/publicUrl';
import { INDIGENOUS_CAPITALS, type IndigenousCapital } from '../data/capitalsData';
import { NISHNAWBE_ASKI_COUNTRY, WENDAKE_EHEN_COUNTRY } from '../data/countriesMetadata';
import { FlatCampfireIcon } from './FlatCampfireIcon';
import {
  HandTalkSvgGlyph,
  getHandTalkGlyphWidth,
  getHandTalkNationsForEntity,
  HAND_TALK_HEAD_TOP_Y,
  HAND_TALK_VIEW_BOX_HEIGHT,
  type HandTalkNation,
} from './HandTalkGlyphs';
import {
  OrthographicEsriTileLayer,
  type OrthographicEsriTileLayerHandle,
} from './OrthographicEsriTileLayer';
import {
  formatDisplayByMode,
  formatMapLabelByMode,
  getSubNativeScript,
} from '../utils/labelMode';
import type { CountryRecord, LabelMode, LanguageColorGroup, SubGeom } from '../types';
import type { MacroConfederacyKey, SelectedSubUnit } from './UnifiedAtlasMap';
import type { ReserveRecord } from '../data/reservesMetadata';
import {
  fetchAndCacheReserves,
  resolveReserveNation,
  type SpatialCountryTarget,
} from '../utils/reserveMatching';

const RESERVE_HIDE_COUNTRY_LABELS_K = 8;

interface ReserveCanvasEntry {
  record: ReserveRecord;
  path2d: Path2D;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  bboxAreaLogical: number;
}

export interface TreatyRecord {
  id: string;
  tagId: string;
  ename: string;
  shortName: string;
  category: string;
  feature: KmlGeoFeature;
  pathD: string;
  labelPt: [number, number] | null;
  bboxArea: number;
}

export interface EqualEarthMapHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
}

interface EqualEarthAtlasMapProps {
  countries: CountryRecord[];
  selectedCountryId: string | null;
  selectedMacro: MacroConfederacyKey | null;
  selectedSub: SelectedSubUnit | null;
  selectedCapitalId?: string | null;
  selectedLanguageGroup?: LanguageColorGroup | null;
  hoveredId: string | null;
  syncHoverToParent?: boolean;
  onHoverId: (id: string | null) => void;
  onHoverTip: (
    tip: {
      title: string;
      script?: string;
      subtitle?: string;
      handTalkNations?: HandTalkNation[];
      x: number;
      y: number;
    } | null
  ) => void;
  splitSet: Set<string>;
  onEnsureSplit: (key: string) => void;
  onToggleSplit: (key: string) => void;
  showIndigenousCountries: boolean;
  countryOpacity?: number;
  colorOverrides?: Record<string, string>;
  canadaOnly?: boolean;
  labelMode?: LabelMode;
  showModernBorders: boolean;
  showDottedLines: boolean;
  showTreaties?: boolean;
  selectedTreatyId?: string | null;
  onSelectTreaty?: (treaty: TreatyRecord | null, openCard?: boolean) => void;
  onTreatiesLoaded?: (treaties: TreatyRecord[]) => void;
  showReserves?: boolean;
  selectedReserveId?: string | null;
  onSelectReserve?: (reserve: ReserveRecord | null, openCard?: boolean) => void;
  onReservesLoadingChange?: (loading: boolean) => void;
  onOceanDeselect: () => void;
  onSelectCountry: (country: CountryRecord, openHovercard?: boolean) => void;
  onSelectMacro: (macro: MacroConfederacyKey, openHovercard?: boolean) => void;
  onClickMacroLabel?: (macro: MacroConfederacyKey, openHovercard?: boolean) => void;
  onClickParentLabel?: (country: CountryRecord, openHovercard?: boolean) => void;
  onSelectSub: (
    parent: CountryRecord,
    sub: SubGeom,
    index1Based: number,
    openHovercard?: boolean
  ) => void;
  onSelectCapital?: (capital: IndigenousCapital) => void;
  onSelectedAnchorChange?: (
    anchor: {
      x: number;
      y: number;
      textRight?: number;
      textBottom?: number;
      textTop?: number;
    } | null
  ) => void;
  onLiveAnchorChange?: (
    anchor: {
      x: number;
      y: number;
      textRight?: number;
      textBottom?: number;
      textTop?: number;
    } | null
  ) => void;
  onZoomChange?: (scale: number) => void;
  isHovercardOpen?: boolean;
}

interface RenderedEntry {
  id: string;
  feature: KmlGeoFeature;
  pathD: string;
  isLine: boolean;
  kind:
    | 'country'
    | 'inuit-sub'
    | 'wabanaki-default'
    | 'wabanaki-expanded'
    | 'bc-default'
    | 'bc-expanded'
    | 'nuu-default'
    | 'alaska-dene'
    | 'alaska-tlingit'
    | 'continent-context';
  country?: CountryRecord;
  subIndex?: number;
  subName?: string;
  isUsOnlyClipped?: boolean;
  lakotaTier?: 'small' | 'medium' | 'max';
  nakonTier?: 'small' | 'medium' | 'max';
  kitawahTier?: 'default' | 'mid' | 'max';
  nehiyawMax?: boolean;
  isNunaput: boolean;
  isDenendehBorder: boolean;
  isExplicitAlaskaSide: boolean;
  isExplicitCanadaSide: boolean;
  isInuit: boolean;
  isNunavut: boolean;
  isInuitContext?: boolean;
  hoverKey: string;
  tooltipPrimary: string;
  tooltipScript?: string;
  tooltipSub?: string;
  bboxArea: number;
  clickable: boolean;
  el: SVGPathElement | null;
}

const WORLD_COUNTRIES_URL = publicUrl('data/world-countries-50m.json');
const NA_10M_BASE_URL = publicUrl('data/na-10m-base.json');
const ATLAS_COUNTRIES_JSON_URL = publicUrl('data/atlas-countries.json');
const ATLAS_TERRITORIES_JSON_URL = publicUrl('data/atlas-territories.json');
const ATLAS_WABANAKI_JSON_URL = publicUrl('data/atlas-wabanaki.json');
const ATLAS_REGIONS_JSON_URL = publicUrl('data/atlas-regions.json');
const ATLAS_TREATIES_JSON_URL = publicUrl('data/atlas-treaties.json');

interface AtlasFeatureCollection {
  type: 'FeatureCollection';
  features: KmlGeoFeature[];
}

async function fetchAtlasFeatureCollection(url: string): Promise<AtlasFeatureCollection> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load atlas data (${url}).`);
  const data = (await res.json()) as AtlasFeatureCollection;
  if (!data || !Array.isArray(data.features)) {
    throw new Error(`Invalid atlas GeoJSON (${url}).`);
  }
  return data;
}

/** ISO 3166-1 numeric codes strictly for North America, Greenland, Central America (to Panama), & the Caribbean */
const NORTH_AMERICA_CARIBBEAN_ISO = new Set([
  '124', // Canada
  '840', // United States (incl. Alaska)
  '304', // Greenland
  '484', // Mexico
  '666', // Saint Pierre and Miquelon
  '060', // Bermuda
  // Central America
  '084', // Belize
  '188', // Costa Rica
  '222', // El Salvador
  '320', // Guatemala
  '340', // Honduras
  '558', // Nicaragua
  '591', // Panama
  // Caribbean
  '028', // Antigua and Barbuda
  '044', // Bahamas
  '052', // Barbados
  '092', // British Virgin Islands
  '136', // Cayman Islands
  '192', // Cuba
  '212', // Dominica
  '214', // Dominican Republic
  '308', // Grenada
  '312', // Guadeloupe
  '332', // Haiti
  '388', // Jamaica
  '474', // Martinique
  '500', // Montserrat
  '531', // Curacao
  '533', // Aruba
  '534', // Sint Maarten
  '535', // Bonaire
  '630', // Puerto Rico
  '652', // Saint Barthelemy
  '659', // Saint Kitts and Nevis
  '660', // Anguilla
  '662', // Saint Lucia
  '663', // Saint Martin
  '670', // Saint Vincent and the Grenadines
  '780', // Trinidad and Tobago
  '796', // Turks and Caicos Islands
  '850', // U.S. Virgin Islands
]);

const MIN_ZOOM_K = 0.42;
const MAX_ZOOM_K = 120;
const LOGICAL_W = 1400;
const LOGICAL_H = 860;

// Lightest soapstone grey tone for Nunaput (Inuinnait Nunangat):
// borders with Nunakput & Nunavut are always blurred, while the southern Dene border is clipped sharp.
const NUNAPUT_COLOR = '#C4C9CE';

/** BC Coast countries that keep sharp exact borders (S'olh Téméxw / Coast Salish through Gitx̱san / Haida coast) */
const BC_EXACT_COAST_IDS = new Set([
  'fc-23',
  'fc-24',
  'fc-25',
  'fc-26',
  'fc-27',
  'fc-29',
  'fc-30',
  'fc-32',
  'fc-33',
  'fc-34',
  'fc-35',
  'fc-36',
  'fc-37',
  'fc-38',
  'fc-39',
  'fc-40',
  'fc-42',
  'fc-43',
  'fc-44',
  'fc-45',
  'fc-50',
  'fc-51',
  'fc-52',
  'fc-53',
  'fc-54',
  'fc-55',
  'fc-56',
  'fc-57',
  'fc-79',
  'fc-80',
]);

/** Curated geographic anchors ([lon, lat]) for readable, non-crowded Treaty View labels */
const TREATY_LABEL_ANCHORS: Record<string, [number, number]> = {
  GP0022a: [-92.5, 66.2],   // Nunavut
  NT01: [-125.0, 70.6],     // Inuvialuit
  YT15: [-138.6, 69.2],     // Inuvialuit (YT)
  GP0013a: [-132.2, 67.1],  // Gwich'in
  GP0014a: [-124.2, 65.6],  // Sahtu
  SG1601a: [-119.8, 65.1],  // Délı̨nę
  GP0010a: [-121.0, 62.6],  // Treaty 11
  CL1601a: [-116.5, 63.3],  // Tłı̨chǫ (Mǫwhì)
  NT04: [-113.8, 64.1],     // Tłı̨chǫ (Wek’èezhìi)
  GP0012a: [-62.2, 56.6],   // Labrador Inuit
  GP0025a: [-74.8, 53.5],   // JBNQA
  GP0026a: [-67.5, 55.2],   // Northeastern QC
  GP0009b: [-64.5, 45.8],   // Peace & Friendship
  PT0015a: [-85.2, 50.8],   // Treaty 9
  HT05: [-87.5, 48.6],      // Robinson-Superior
  PT0002a: [-82.5, 46.7],   // Robinson-Huron
  HT18: [-78.8, 44.7],      // Williams
  HT03: [-80.8, 43.4],      // Southern Ontario
  HT09: [-93.4, 49.6],      // Treaty 3
  PT0011a: [-97.8, 55.2],   // Treaty 5
  HT07: [-96.9, 49.9],      // Treaty 1
  HT08: [-99.4, 51.0],      // Treaty 2
  HT10: [-104.2, 50.6],     // Treaty 4
  SG2301a: [-106.7, 51.85], // Whitecap Dakota
  PT0012a: [-108.5, 52.8],  // Treaty 6
  HT16: [-106.5, 56.8],     // Treaty 10
  HT13: [-113.3, 50.6],     // Treaty 7
  HT14: [-115.6, 57.5],     // Treaty 8
  GP0005a: [-129.2, 55.2],  // Nisg̱a'a
  SA0002c: [-124.5, 50.0],  // Tla'amin
  BC52: [-123.08, 49.02],   // Tsawwassen
  BC30: [-126.1, 49.55],    // Maa-nulth
  HT06: [-123.6, 48.52],    // Douglas
  YT14: [-139.8, 67.6],     // Vuntut Gwitchin
  YT12: [-139.2, 64.2],     // Tr'ondëk Hwëch'in
  GP0029a: [-134.8, 64.1],  // Nacho Nyak Dun
  YT08: [-136.8, 62.9],     // Selkirk
  YT06: [-135.8, 62.1],     // Little Salmon/Carmacks
  YT04: [-139.3, 61.5],     // Kluane
  YT09: [-135.1, 61.2],     // Ta'an Kwäch'än
  YT02: [-137.1, 60.8],     // Champagne & Aishihik
  YT05: [-134.9, 60.65],    // Kwanlin Dun
  YT01: [-134.6, 60.15],    // Carcross/Tagish
  YT10: [-132.4, 60.4],     // Teslin Tlingit
};

/** Canadian provinces & territories for Modern Borders / Dotted Lines label overlay */
const CANADA_PROVINCE_LABELS: { code: string; name: string; lon: number; lat: number }[] = [
  { code: 'YT', name: 'Yukon', lon: -135.2, lat: 64.0 },
  { code: 'NT', name: 'Northwest Territories', lon: -119.5, lat: 64.5 },
  { code: 'NU', name: 'Nunavut', lon: -94.0, lat: 68.5 },
  { code: 'BC', name: 'British Columbia', lon: -125.2, lat: 54.5 },
  { code: 'AB', name: 'Alberta', lon: -114.8, lat: 54.8 },
  { code: 'SK', name: 'Saskatchewan', lon: -105.8, lat: 54.6 },
  { code: 'MB', name: 'Manitoba', lon: -97.6, lat: 55.2 },
  { code: 'ON', name: 'Ontario', lon: -85.8, lat: 50.2 },
  { code: 'QC', name: 'Quebec', lon: -71.5, lat: 52.4 },
  { code: 'NL', name: 'Newfoundland & Labrador', lon: -61.5, lat: 53.6 },
  { code: 'NB', name: 'New Brunswick', lon: -66.4, lat: 46.6 },
  { code: 'NS', name: 'Nova Scotia', lon: -63.3, lat: 45.1 },
  { code: 'PE', name: 'PEI', lon: -63.2, lat: 46.4 },
];

/** Modern North America, Central America & Caribbean country labels (excludes South America) */
const NA_CARIBBEAN_COUNTRY_LABELS: {
  name: string;
  lon: number;
  lat: number;
  tier: 'major' | 'mid' | 'small';
}[] = [
  { name: 'CANADA', lon: -97.5, lat: 59.5, tier: 'major' },
  { name: 'UNITED STATES', lon: -99.0, lat: 39.2, tier: 'major' },
  { name: 'Alaska (US)', lon: -152.5, lat: 64.4, tier: 'mid' },
  { name: 'Greenland', lon: -42.5, lat: 72.0, tier: 'mid' },
  { name: 'MEXICO', lon: -102.3, lat: 23.8, tier: 'major' },
  { name: 'Guatemala', lon: -90.4, lat: 15.6, tier: 'small' },
  { name: 'Belize', lon: -88.5, lat: 17.2, tier: 'small' },
  { name: 'Honduras', lon: -86.6, lat: 14.8, tier: 'small' },
  { name: 'El Salvador', lon: -88.9, lat: 13.7, tier: 'small' },
  { name: 'Nicaragua', lon: -85.0, lat: 12.8, tier: 'small' },
  { name: 'Costa Rica', lon: -84.0, lat: 9.9, tier: 'small' },
  { name: 'Panama', lon: -80.2, lat: 8.6, tier: 'small' },
  { name: 'Cuba', lon: -79.2, lat: 21.6, tier: 'mid' },
  { name: 'Jamaica', lon: -77.3, lat: 18.1, tier: 'small' },
  { name: 'Haiti', lon: -72.8, lat: 19.0, tier: 'small' },
  { name: 'Dominican Rep.', lon: -70.2, lat: 18.9, tier: 'small' },
  { name: 'Bahamas', lon: -76.5, lat: 24.4, tier: 'small' },
  { name: 'Puerto Rico', lon: -66.5, lat: 18.2, tier: 'small' },
];

function noBreakNuu(text: string): string {
  return text.replace(/Nuu-chah-nulth/gi, (m) => m.replace(/-/g, '\u2011'));
}

function isTsuutina(c: CountryRecord): boolean {
  return c.nationName.toLowerCase().includes('tsuut') || c.displayName.startsWith('Tsúùt');
}

function getSubColor(parent: CountryRecord, idx: number): string {
  if (parent.id === 'fc-0') return INUIT_SUB_COLORS[idx % INUIT_SUB_COLORS.length];
  if (parent.id === 'fc-78') return CREELANDS_SUB_COLORS[idx % CREELANDS_SUB_COLORS.length];
  if (parent.id === 'fc-11') return ANISHINAABE_SUB_COLORS[idx % ANISHINAABE_SUB_COLORS.length];
  if (parent.id === 'fc-10') return HAUDENOSAUNEE_SUB_COLORS[idx % HAUDENOSAUNEE_SUB_COLORS.length];
  if (parent.id === 'fc-13') return OYATE_SUB_COLORS[idx % OYATE_SUB_COLORS.length];
  if (parent.id === 'fc-14') return ['#9E3C4E', '#B34D5F', '#842E3E'][idx % 3];
  if (parent.id === 'fc-57') return ['#4B4F54', '#636A72'][idx % 2];
  if (parent.id === 'fc-39') return WAKASHAN_SUB_COLORS[idx % WAKASHAN_SUB_COLORS.length];
  if (parent.id === 'fc-38') return NUU_SUB_COLORS[idx % NUU_SUB_COLORS.length];
  if (parent.id === 'fc-58') return LINGIT_SUB_COLORS[idx % LINGIT_SUB_COLORS.length];
  if (parent.id === 'fc-8') return MIKMAW_SUB_COLORS[idx % MIKMAW_SUB_COLORS.length];
  return parent.fillColor;
}

/** Parent countries whose internal sub-territories use DOTTED borders in Dotted Lines mode */
const DOTTED_SUB_BORDER_PARENTS = new Set([
  'fc-8',  // Mi'kma'ki districts
  'fc-10', // Haudenosaunee territories
  'fc-11', // Anishinaabe territories
  'fc-13', // Oyate territories
  'fc-30', // si:ɁemaɁɬ təməxʷ constituent təməxʷs
  'fc-38', // Nuu-chah-nulth Hahoulthees
  'fc-39', // Kwakwa̱ka̱'wakw A̱wi'nakola territories
  'fc-58', // Lingít Aaní Ḵwáan
]);

function resolveColor(feature: KmlGeoFeature, fallback: string): string {
  for (const rule of EXPLICIT_COLOR_RULES) {
    if (matchesShape(feature, rule.keywords)) return rule.color;
  }
  return fallback;
}

function isLineGeometry(feature: KmlGeoFeature): boolean {
  const t = feature?.geometry?.type;
  return t === 'LineString' || t === 'MultiLineString';
}

/** Strict bounding points for North America + Greenland + Central America (Panama) + Caribbean */
function buildNorthAmericaScopeBoundsGeoJson() {
  return {
    type: 'MultiPoint',
    coordinates: [
      [-172, 66],   // Western Alaska / Bering Strait
      [-145, 72],   // Beaufort Sea
      [-70, 83.5],  // High Arctic (Ellesmere)
      [-18, 76],    // Eastern Greenland
      [-52, 47],    // Newfoundland
      [-59, 13],    // Eastern Caribbean (Barbados)
      [-77.5, 7.2], // Panama / Darién Gap
      [-110, 18],   // Pacific off Mexico
      [-130, 35],   // Pacific off California
    ],
  };
}

/**
 * Curved Orthographic globe renderer (`d3.geoOrthographic()`) centered on North America / Canada
 * (`rotate([96, -52])`), strictly cropped to North America + the Caribbean (no South America),
 * featuring a borderless country look, subtle natural terrain relief with Natural Earth lakes & rivers,
 * 3 distinct map view modes (`indigenous`, `modern`, `dotted`), reliable single-click selection,
 * smooth balanced click-to-zoom, two-tone Nunaput split with land-only dotted non-borders,
 * and non-destructive Inuit/Nunavut overlap raising.
 */
export const EqualEarthAtlasMap = forwardRef<EqualEarthMapHandle, EqualEarthAtlasMapProps>(
  function EqualEarthAtlasMap(
    {
      countries,
      selectedCountryId,
      selectedMacro,
      selectedSub,
      selectedCapitalId = null,
      selectedLanguageGroup = null,
      hoveredId,
      syncHoverToParent = true,
      onHoverId,
      onHoverTip,
      splitSet,
      onEnsureSplit,
      onToggleSplit,
      showIndigenousCountries,
      countryOpacity = 1,
      colorOverrides = {},
      canadaOnly = true,
      labelMode = 'all',
      showModernBorders,
      showDottedLines,
      showTreaties = false,
      selectedTreatyId = null,
      onSelectTreaty,
      onTreatiesLoaded,
      showReserves = false,
      selectedReserveId = null,
      onSelectReserve,
      onReservesLoadingChange,
      onOceanDeselect,
      onSelectCountry,
      onSelectMacro,
      onClickMacroLabel,
      onClickParentLabel,
      onSelectSub,
      onSelectCapital,
      onSelectedAnchorChange,
      onLiveAnchorChange,
      onZoomChange,
      isHovercardOpen = false,
    },
    ref
  ) {
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const tileLayerRef = useRef<OrthographicEsriTileLayerHandle | null>(null);
    const svgRef = useRef<SVGSVGElement | null>(null);
    const fillsViewportRef = useRef<SVGGElement | null>(null);
    const viewportRef = useRef<SVGGElement | null>(null);
    const reservesCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const hitCanvasCtxRef = useRef<CanvasRenderingContext2D | null>(null);
    const reservesDrawOrderRef = useRef<ReserveCanvasEntry[]>([]);
    const reservesHitOrderRef = useRef<ReserveCanvasEntry[]>([]);
    const reservesBuiltRef = useRef<boolean>(false);
    const reservesFetchingRef = useRef<boolean>(false);
    const hoveredReserveIdRef = useRef<string | null>(null);
    const deneStaschCutoutGroupRef = useRef<SVGGElement | null>(null);
    const selectedAnchorBaseRef = useRef<{
      logicalPt: [number, number];
      domSel: string | null;
    } | null>(null);
    const deneStaschFuzzyCutoutGroupRef = useRef<SVGGElement | null>(null);
    const contextGroupRef = useRef<SVGGElement | null>(null);
    const inuitContextHintGroupRef = useRef<SVGGElement | null>(null);
    const alaskaGroupRef = useRef<SVGGElement | null>(null);
    // Composited visual fill groups (opacity on <g>, fill-opacity="1" on children => ZERO alpha-stacking!)
    const visualDimmedGroupRef = useRef<SVGGElement | null>(null);
    const visualSiblingGroupRef = useRef<SVGGElement | null>(null);
    const visualFuzzyUnifiedGroupRef = useRef<SVGGElement | null>(null);
    const visualNdakimenanGroupRef = useRef<SVGGElement | null>(null);
    const visualNionFuzzyRef = useRef<SVGGElement | null>(null);
    const visualNitaskinanFuzzyRef = useRef<SVGGElement | null>(null);
    const visualExactCoastGroupRef = useRef<SVGGElement | null>(null);
    const visualStatimcSharpGroupRef = useRef<SVGGElement | null>(null);
    const visualStatimcBlurGroupRef = useRef<SVGGElement | null>(null);
    const visualActiveGroupRef = useRef<SVGGElement | null>(null);
    // Inuit Nunangat: always crisp sharp borders (passive + full-opaque active)
    const inuitSharpFullGroupRef = useRef<SVGGElement | null>(null);
    const inuitSharpActiveGroupRef = useRef<SVGGElement | null>(null);
    const nunaputWashGroupRef = useRef<SVGGElement | null>(null);
    const nunaputDisplayGroupRef = useRef<SVGGElement | null>(null);
    const nunaputActiveWashGroupRef = useRef<SVGGElement | null>(null);
    const nunaputActiveDisplayGroupRef = useRef<SVGGElement | null>(null);
    // Composited US transboundary lightening veils: soft rest veil + closer veil when hovered/selected
    const usLightRestGroupRef = useRef<SVGGElement | null>(null);
    const usLightActiveGroupRef = useRef<SVGGElement | null>(null);
    const denendehAlaskaGroupRef = useRef<SVGGElement | null>(null);
    // Permanent interactive hit/border targets (never moved mid-click/hover!)
    const countriesGroupRef = useRef<SVGGElement | null>(null);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const zoomBehaviorRef = useRef<any>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const projectionRef = useRef<any>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pathGenRef = useRef<any>(null);
    const zoomKRef = useRef<number>(1);
    const pointerDownRef = useRef<boolean>(false);
    const entrySeqRef = useRef<number>(0);
    const layerPoolRef = useRef(
      new WeakMap<
        SVGGElement,
        Map<
          string,
          { el: SVGPathElement; fill: string; isFuzzy: boolean; clipUs: boolean; mask: string }
        >
      >()
    );
    const localHoveredIdRef = useRef<string | null>(hoveredId);
    const hoverIdRafRef = useRef<number | null>(null);
    const pendingHoverIdRef = useRef<string | null | undefined>(undefined);
    const tipRafRef = useRef<number | null>(null);
    const pendingTipTaskRef = useRef<(() => void) | null>(null);
    const liveViewTransformRef = useRef<{ k: number; x: number; y: number }>({ k: 1, x: 0, y: 0 });
    const committedViewTransformRef = useRef<{ k: number; x: number; y: number }>({
      k: 1,
      x: 0,
      y: 0,
    });
    const isZoomInteractingRef = useRef<boolean>(false);
    const didZoomMoveRef = useRef<boolean>(false);
    const lastPointerClientRef = useRef<{ x: number; y: number } | null>(null);
    const hoverTriggerByElRef = useRef(
      new WeakMap<SVGPathElement, (clientX: number, clientY: number) => void>()
    );
    const hoverMetaByElRef = useRef(
      new WeakMap<
        SVGPathElement,
        {
          hoverKey: string;
          isNunaput: boolean;
          isTsuutina?: boolean;
          resolveHoverId: () => string;
          emitTip: (cx: number, cy: number, ev?: MouseEvent) => void;
          triggerClick: (clientX: number, clientY: number, ev: MouseEvent) => void;
        }
      >()
    );
    const lastOverlapWinnerRef = useRef<{ el: SVGPathElement; hoverKey: string } | null>(null);
    const lastHitOrderKeyRef = useRef<string>('');

    const entriesRef = useRef<RenderedEntry[]>([]);
    const hasExpandedKeysRef = useRef<Set<string>>(new Set());
    const globeCenterRef = useRef<[number, number]>([-96, 52]);
    const terrainCacheRef = useRef<{
      landFeats: KmlGeoFeature[];
      lakeFeats: KmlGeoFeature[];
      mbLakeFeats: KmlGeoFeature[];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mergedFallbackLand: any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      clippedSouth: any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      naBordersMesh: any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      worldBordersMesh: any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      usGeo: any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      caGeo: any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      nunaputWestGeo: any;
      statimcWestGeo: KmlGeoFeature;
      statimcEastGeo: KmlGeoFeature;
    } | null>(null);
    const rotateDragRef = useRef<{
      active: boolean;
      startX: number;
      startY: number;
      startLon: number;
      startLat: number;
    }>({ active: false, startX: 0, startY: 0, startLon: -96, startLat: 52 });
    const rotateRafRef = useRef<number | null>(null);
    const pendingRotateRef = useRef<[number, number] | null>(null);
    const nunaputPathDRef = useRef<string>('');
    const canadaXmlCacheRef = useRef<Promise<string> | null>(null);
    const treatiesXmlCacheRef = useRef<Promise<AtlasFeatureCollection> | null>(null);
    const rawKmlsRef = useRef<{
      mainFc: AtlasFeatureCollection;
      docFc: AtlasFeatureCollection;
      wabanakiDocFc: AtlasFeatureCollection;
      inuitFc: AtlasFeatureCollection;
    } | null>(null);
    const canadaBordersLoadedRef = useRef(false);

    const [d3Ready, setD3Ready] = useState(false);
    const [terrainPaths, setTerrainPaths] = useState<{
      sphereD: string;
      landD: string;
      southLandD: string;
      usClipD: string;
      canadaClipD: string;
      nunaputWestClipD: string;
      statimcWestClipD: string;
      statimcEastClipD: string;
      countryBordersD: string;
    }>({
      sphereD: '',
      landD: '',
      southLandD: '',
      usClipD: '',
      canadaClipD: '',
      nunaputWestClipD: '',
      statimcWestClipD: '',
      statimcEastClipD: '',
      countryBordersD: '',
    });
    const [hydroPaths, setHydroPaths] = useState<{
      lakesD: string[];
      mbLakesD: string[];
    }>({
      lakesD: [],
      mbLakesD: [],
    });
    const [canadaBordersD, setCanadaBordersD] = useState<string[]>([]);
    const [treaty9PathD, setTreaty9PathD] = useState<string>('');
    const [treaty9Feature, setTreaty9Feature] = useState<KmlGeoFeature | null>(null);
    const [wendakeEhenPathD, setWendakeEhenPathD] = useState<string>('');
    const [wendakeEhenFeature, setWendakeEhenFeature] = useState<KmlGeoFeature | null>(null);
    const [wendakeEhenCenter, setWendakeEhenCenter] = useState<[number, number] | null>(null);
    const [treatyRecords, setTreatyRecords] = useState<TreatyRecord[]>([]);
    const [hoveredTreatyId, setHoveredTreatyId] = useState<string | null>(null);
    const [kmlLoaded, setKmlLoaded] = useState(false);
    const [loadingError, setLoadingError] = useState<string | null>(null);
    const [displayK, setDisplayK] = useState(1);
    const [globeCenter, setGlobeCenter] = useState<[number, number]>([-96, 52]);
    const [rotateGlobeMode, setRotateGlobeMode] = useState(false);
    const [viewTransform, setViewTransform] = useState<{ k: number; x: number; y: number }>({
      k: 1,
      x: 0,
      y: 0,
    });
    const [hoveredLabelId, setHoveredLabelId] = useState<string | null>(null);
    const [hoveredCapitalId, setHoveredCapitalId] = useState<string | null>(null);
    const [jsxHoveredId, setJsxHoveredId] = useState<string | null>(null);
    const [nunavutNunakputClipD, setNunavutNunakputClipD] = useState<string>('');

    useEffect(() => {
      localHoveredIdRef.current = hoveredId;
      setJsxHoveredId(hoveredId);
    }, [hoveredId]);

    useEffect(() => {
      return () => {
        if (hoverIdRafRef.current !== null) {
          window.cancelAnimationFrame(hoverIdRafRef.current);
          hoverIdRafRef.current = null;
        }
        if (tipRafRef.current !== null) {
          window.cancelAnimationFrame(tipRafRef.current);
          tipRafRef.current = null;
        }
      };
    }, []);

    const [reservesReady, setReservesReady] = useState(false);

    const stateRef = useRef({
      selectedCountryId,
      selectedMacro,
      selectedSub,
      selectedCapitalId,
      selectedLanguageGroup,
      hoveredId,
      syncHoverToParent,
      splitSet,
      countries,
      showIndigenousCountries,
      colorOverrides,
      canadaOnly,
      labelMode,
      showModernBorders,
      showDottedLines,
      showTreaties,
      selectedTreatyId,
      onSelectTreaty,
      showReserves,
      selectedReserveId,
      onSelectReserve,
      onReservesLoadingChange,
      onHoverId,
      onHoverTip,
      onEnsureSplit,
      onToggleSplit,
      onOceanDeselect,
      onSelectCountry,
      onSelectMacro,
      onSelectSub,
      onSelectCapital,
      onSelectedAnchorChange,
      onLiveAnchorChange,
      isHovercardOpen: Boolean(isHovercardOpen),
    });
    stateRef.current = {
      selectedCountryId,
      selectedMacro,
      selectedSub,
      selectedCapitalId,
      selectedLanguageGroup,
      hoveredId,
      syncHoverToParent,
      splitSet,
      countries,
      showIndigenousCountries,
      colorOverrides,
      canadaOnly,
      labelMode,
      showModernBorders,
      showDottedLines,
      showTreaties,
      selectedTreatyId,
      onSelectTreaty,
      showReserves,
      selectedReserveId,
      onSelectReserve,
      onReservesLoadingChange,
      onHoverId,
      onHoverTip,
      onEnsureSplit,
      onToggleSplit,
      onOceanDeselect,
      onSelectCountry,
      onSelectMacro,
      onSelectSub,
      onSelectCapital,
      onSelectedAnchorChange,
      onLiveAnchorChange,
      isHovercardOpen: Boolean(isHovercardOpen),
    };

    // Wait briefly if unpkg CDN script is still initializing
    useEffect(() => {
      if (window.d3 && window.topojson) {
        setD3Ready(true);
        return;
      }
      const timer = window.setInterval(() => {
        if (window.d3 && window.topojson) {
          window.clearInterval(timer);
          setD3Ready(true);
        }
      }, 60);
      const failTimer = window.setTimeout(() => {
        if (!window.d3 || !window.topojson) {
          window.clearInterval(timer);
          setLoadingError('Could not load D3.js or TopoJSON from CDN.');
        }
      }, 10000);
      return () => {
        window.clearInterval(timer);
        window.clearTimeout(failTimer);
      };
    }, []);

    // Track pointer-down state so hover DOM tweaks NEVER cancel an active click!
    useEffect(() => {
      const onUp = () => {
        pointerDownRef.current = false;
      };
      window.addEventListener('pointerup', onUp, { passive: true });
      window.addEventListener('pointercancel', onUp, { passive: true });
      return () => {
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };
    }, []);

    // Build curved Orthographic globe projection centered on North America / Canada (rotate([96, -52]))
    const projectionReady = useMemo(() => {
      if (!d3Ready || !window.d3) return false;
      const d3 = window.d3;

      const proj = d3
        .geoOrthographic()
        .rotate([96, -52, 0])
        .clipAngle(88)
        .precision(0.25)
        .scale(1)
        .translate([0, 0]);
      const rawPath = d3.geoPath(proj);

      const canadaBox = {
        type: 'MultiPoint',
        coordinates: [
          [-141, 60],
          [-141, 70],
          [-126, 48],
          [-96, 49],
          [-80, 42],
          [-53, 47],
          [-60, 62],
          [-75, 81],
          [-115, 76],
        ],
      };
      const [[bx0, by0], [bx1, by1]] = rawPath.bounds(canadaBox);
      const bw = Math.max(1e-6, bx1 - bx0);
      const bh = Math.max(1e-6, by1 - by0);
      const fitScale = Math.min((LOGICAL_W * 0.65) / bw, (LOGICAL_H * 0.73) / bh);

      proj.scale(fitScale).translate([0, 0]);
      const centerPt = proj([-95.5, 58.2]) as [number, number];
      proj.translate([LOGICAL_W * 0.46 - centerPt[0], LOGICAL_H * 0.505 - centerPt[1]]);

      projectionRef.current = proj;
      pathGenRef.current = d3.geoPath(proj);
      return true;
    }, [d3Ready]);

    /** Smooth, consistent bounding-box zoom animation with balanced padding */
    const zoomToFeatures = useCallback((features: KmlGeoFeature[], maxK = 3.2) => {
      if (
        !features.length ||
        !window.d3 ||
        !svgRef.current ||
        !zoomBehaviorRef.current ||
        !pathGenRef.current
      ) {
        return;
      }
      const d3 = window.d3;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const f of features) {
        try {
          const [[fx0, fy0], [fx1, fy1]] = pathGenRef.current.bounds(f);
          if (
            Number.isFinite(fx0) &&
            Number.isFinite(fy0) &&
            Number.isFinite(fx1) &&
            Number.isFinite(fy1) &&
            fx1 >= fx0 &&
            fy1 >= fy0
          ) {
            if (fx0 < minX) minX = fx0;
            if (fy0 < minY) minY = fy0;
            if (fx1 > maxX) maxX = fx1;
            if (fy1 > maxY) maxY = fy1;
          }
        } catch {
          // skip degenerate feature
        }
      }

      if (!Number.isFinite(minX) || !Number.isFinite(minY)) return;

      const dx = Math.max(40, maxX - minX);
      const dy = Math.max(40, maxY - minY);
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;

      // Consistent comfortable padding (fits territory within ~56% of frame so neighbours remain visible)
      const targetW = LOGICAL_W * 0.54;
      const targetH = LOGICAL_H * 0.58;
      const rawK = Math.min(targetW / dx, targetH / dy);
      const nextK = Math.max(0.85, Math.min(maxK, rawK));

      // Place visual center horizontally centered in frame
      const nextTransform = d3.zoomIdentity
        .translate(LOGICAL_W * 0.50 - nextK * cx, LOGICAL_H * 0.50 - nextK * cy)
        .scale(nextK);

      d3.select(svgRef.current)
        .interrupt()
        .transition()
        .duration(620)
        .ease(d3.easeCubicInOut)
        .call(zoomBehaviorRef.current.transform, nextTransform);
    }, []);

    /** Convert pointer clientX/clientY to container-relative coordinates for hover tooltip */
    const getContainerPointFromClient = useCallback((clientX: number, clientY: number) => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (!rect) return { x: clientX, y: clientY };
      return { x: clientX - rect.left, y: clientY - rect.top };
    }, []);

    const getContainerPoint = useCallback(
      (ev: MouseEvent) => getContainerPointFromClient(ev.clientX, ev.clientY),
      [getContainerPointFromClient]
    );

    /** Draw cached Canada Aboriginal Lands (3,379 polygons) onto Canvas overlay */
    const drawReservesCanvas = useCallback(
      (tfOverride?: { k: number; x: number; y: number }) => {
        const canvas = reservesCanvasRef.current;
        const wrapper = wrapperRef.current;
        if (!canvas || !wrapper) return;

        const st = stateRef.current;
        const rect = wrapper.getBoundingClientRect();
        const cssW = rect.width;
        const cssH = rect.height;
        if (cssW <= 0 || cssH <= 0) return;

        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const targetW = Math.round(cssW * dpr);
        const targetH = Math.round(cssH * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, targetW, targetH);

        const drawEntries = reservesDrawOrderRef.current;
        if (!st.showReserves || drawEntries.length === 0) return;

        const vt = tfOverride ?? liveViewTransformRef.current;
        const sliceScale = Math.max(cssW / LOGICAL_W, cssH / LOGICAL_H);
        const offsetX = (cssW - LOGICAL_W * sliceScale) / 2;
        const offsetY = (cssH - LOGICAL_H * sliceScale) / 2;
        const scaleA = dpr * sliceScale * vt.k;
        const transE = dpr * (offsetX + vt.x * sliceScale);
        const transF = dpr * (offsetY + vt.y * sliceScale);
        if (!Number.isFinite(scaleA) || scaleA <= 0) return;

        ctx.setTransform(scaleA, 0, 0, scaleA, transE, transF);

        // Compute visible logical bounding box for instant viewport culling
        const visMinX = (-offsetX / sliceScale - vt.x) / vt.k;
        const visMaxX = ((cssW - offsetX) / sliceScale - vt.x) / vt.k;
        const visMinY = (-offsetY / sliceScale - vt.y) / vt.k;
        const visMaxY = ((cssH - offsetY) / sliceScale - vt.y) / vt.k;

        // Colour mode rule:
        // - Black when country polygons are ON and NOT in Spotlight View or Language Filter
        // - Nation colour when in Spotlight View, Language Filter, OR country polygons are OFF
        const filterByLang =
          !st.selectedCountryId && !st.selectedMacro && Boolean(st.selectedLanguageGroup);
        const allowedLangCountryIds = filterByLang
          ? new Set(
              st.countries
                .filter((c) => c.languageGroup === st.selectedLanguageGroup)
                .map((c) => c.id)
            )
          : null;
        const useNationColors =
          !st.showIndigenousCountries ||
          Boolean(st.selectedCountryId || st.selectedMacro || filterByLang);
        const overrides = st.colorOverrides ?? {};
        const hovId = hoveredReserveIdRef.current;
        const selId = st.selectedReserveId;

        const baseLineWidth = (1.05 * dpr) / scaleA;
        const highlightLineWidth = (2.15 * dpr) / scaleA;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        const deferredSpecial: ReserveCanvasEntry[] = [];

        for (let i = 0; i < drawEntries.length; i++) {
          const item = drawEntries[i];
          if (
            allowedLangCountryIds &&
            !allowedLangCountryIds.has(item.record.matchedCountryId)
          ) {
            continue;
          }
          if (
            item.maxX < visMinX ||
            item.minX > visMaxX ||
            item.maxY < visMinY ||
            item.minY > visMaxY
          ) {
            continue;
          }
          const recId = item.record.id;
          if (recId === hovId || recId === selId) {
            deferredSpecial.push(item);
            continue;
          }
          const hex = useNationColors
            ? overrides[item.record.matchedCountryId] ?? item.record.matchedColor
            : '#000000';

          ctx.globalAlpha = useNationColors ? 0.72 : 0.62;
          ctx.fillStyle = hex;
          ctx.fill(item.path2d);

          ctx.globalAlpha = useNationColors ? 0.68 : 0.86;
          ctx.strokeStyle = useNationColors ? '#1A1816' : '#000000';
          ctx.lineWidth = baseLineWidth;
          ctx.stroke(item.path2d);
        }

        // Draw hovered / selected parcel on top with crisp border emphasis
        for (let i = 0; i < deferredSpecial.length; i++) {
          const item = deferredSpecial[i];
          const recId = item.record.id;
          const isSel = recId === selId;
          const hex = useNationColors
            ? overrides[item.record.matchedCountryId] ?? item.record.matchedColor
            : '#000000';

          ctx.globalAlpha = useNationColors ? 0.92 : 0.84;
          ctx.fillStyle = hex;
          ctx.fill(item.path2d);

          ctx.globalAlpha = 0.98;
          ctx.strokeStyle = isSel ? '#A61C1C' : useNationColors ? '#1A1816' : '#FAF8F4';
          ctx.lineWidth = highlightLineWidth;
          ctx.stroke(item.path2d);
        }

        ctx.globalAlpha = 1;
      },
      []
    );

    /** Fast spatial hit-test for hovered/clicked Reserve polygon in logical SVG space */
    const hitTestReserveAtClient = useCallback(
      (clientX: number, clientY: number): ReserveCanvasEntry | null => {
        const st = stateRef.current;
        if (!st.showReserves) return null;
        const hitEntries = reservesHitOrderRef.current;
        if (hitEntries.length === 0) return null;
        const wrapper = wrapperRef.current;
        if (!wrapper) return null;
        const rect = wrapper.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;

        const sliceScale = Math.max(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
        const offsetX = (rect.width - LOGICAL_W * sliceScale) / 2;
        const offsetY = (rect.height - LOGICAL_H * sliceScale) / 2;
        const vt = liveViewTransformRef.current;
        const lx = ((clientX - rect.left - offsetX) / sliceScale - vt.x) / vt.k;
        const ly = ((clientY - rect.top - offsetY) / sliceScale - vt.y) / vt.k;

        let hitCtx = hitCanvasCtxRef.current;
        if (!hitCtx) {
          const c = document.createElement('canvas');
          c.width = 1;
          c.height = 1;
          hitCtx = c.getContext('2d');
          hitCanvasCtxRef.current = hitCtx;
        }
        if (!hitCtx) return null;

        const filterByLang =
          !st.selectedCountryId && !st.selectedMacro && Boolean(st.selectedLanguageGroup);
        const allowedLangCountryIds = filterByLang
          ? new Set(
              st.countries
                .filter((c) => c.languageGroup === st.selectedLanguageGroup)
                .map((c) => c.id)
            )
          : null;

        for (let i = 0; i < hitEntries.length; i++) {
          const item = hitEntries[i];
          if (
            allowedLangCountryIds &&
            !allowedLangCountryIds.has(item.record.matchedCountryId)
          ) {
            continue;
          }
          if (lx < item.minX || lx > item.maxX || ly < item.minY || ly > item.maxY) {
            continue;
          }
          if (hitCtx.isPointInPath(item.path2d, lx, ly)) {
            return item;
          }
        }
        return null;
      },
      []
    );

    const setHoveredReserveId = useCallback(
      (nextId: string | null) => {
        if (hoveredReserveIdRef.current === nextId) return;
        hoveredReserveIdRef.current = nextId;
        if (svgRef.current) {
          svgRef.current.style.cursor = nextId ? 'pointer' : '';
        }
        drawReservesCanvas();
      },
      [drawReservesCanvas]
    );

    const clearHoverTipNow = useCallback(() => {
      pendingTipTaskRef.current = null;
      if (tipRafRef.current !== null) {
        window.cancelAnimationFrame(tipRafRef.current);
        tipRafRef.current = null;
      }
      if (hoveredReserveIdRef.current !== null) {
        setHoveredReserveId(null);
      }
      stateRef.current.onHoverTip(null);
    }, [setHoveredReserveId]);

    const scheduleTipTask = useCallback((task: () => void) => {
      pendingTipTaskRef.current = task;
      if (tipRafRef.current === null) {
        tipRafRef.current = window.requestAnimationFrame(() => {
          tipRafRef.current = null;
          const fn = pendingTipTaskRef.current;
          pendingTipTaskRef.current = null;
          if (fn && !isZoomInteractingRef.current) {
            fn();
          }
        });
      }
    }, []);

    const handleReserveHoverAtClient = useCallback(
      (clientX: number, clientY: number): boolean => {
        if (isZoomInteractingRef.current || !stateRef.current.showReserves) {
          setHoveredReserveId(null);
          return false;
        }
        const hit = hitTestReserveAtClient(clientX, clientY);
        if (!hit) {
          setHoveredReserveId(null);
          return false;
        }
        setHoveredReserveId(hit.record.id);
        const pt = getContainerPointFromClient(clientX, clientY);
        const rec = hit.record;
        scheduleTipTask(() => {
          stateRef.current.onHoverTip({
            title: rec.displayName,
            script: rec.matchedCountryName,
            subtitle: `${rec.altype}${rec.isSharedDominant ? ' · Overlapping territories' : ''}`,
            x: pt.x,
            y: pt.y,
          });
        });
        return true;
      },
      [hitTestReserveAtClient, setHoveredReserveId, getContainerPointFromClient, scheduleTipTask]
    );

    /** Re-apply all composited fills, border/dotted matrix, z-order, two-tone Nunaput, US veil, & Nionwentsïo overlay */
    const restyleAllEntries = useCallback(() => {
      const st = stateRef.current;
      const activeHoveredId = st.syncHoverToParent
        ? (st.hoveredId ?? localHoveredIdRef.current)
        : localHoveredIdRef.current;
      const entries = entriesRef.current;
      const k = Math.max(0.4, zoomKRef.current);
      const strokeScale = 1 / Math.pow(k, 0.78);
      const hasSel = Boolean(st.selectedCountryId || st.selectedMacro);
      const hasLangFilter = !hasSel && Boolean(st.selectedLanguageGroup);
      const selCountry = st.countries.find((c) => c.id === st.selectedCountryId) ?? null;
      const customColors = st.colorOverrides || {};
      let nunaputSubIdx = -1;

      const isInuitSplit = st.splitSet.has('fc-0');
      const isDenendehSplit = st.splitSet.has('Denendeh');
      const isWabanakiSplit = st.splitSet.has('Wabanaki');

      const isInuitActive =
        st.selectedCountryId === 'fc-0' ||
        activeHoveredId === 'fc-0' ||
        (!isInuitSplit && Boolean(activeHoveredId?.startsWith('fc-0-sub-')));

      const isNunavutHoveredOrSelected =
        activeHoveredId === 'fc-0-sub-2' ||
        (st.selectedCountryId === 'fc-0' &&
          Boolean(st.selectedSub?.sub.name.toLowerCase().includes('nunavut')));

      const isDenendehHovered =
        activeHoveredId === 'macro-Denendeh' ||
        st.countries.some(
          (c) => c.macroCountry === 'Denendeh' && !isTsuutina(c) && c.id === activeHoveredId
        );

      const isDenendehOverviewLit =
        st.selectedMacro === 'Denendeh' || activeHoveredId === 'macro-Denendeh';

      const isTlingitActive =
        st.selectedCountryId === 'fc-58' ||
        activeHoveredId === 'fc-58' ||
        Boolean(activeHoveredId?.startsWith('fc-58-sub-'));

      const isWabanakiDirectlyHovOrSel =
        activeHoveredId === 'macro-Wabanaki' ||
        st.selectedMacro === 'Wabanaki' ||
        st.countries.some(
          (c) =>
            c.macroCountry === 'Wabanaki' &&
            (c.id === activeHoveredId || c.id === st.selectedCountryId)
        ) ||
        Boolean(activeHoveredId?.startsWith('fc-8-sub-'));

      const isWabanakiActive = isWabanakiSplit || isWabanakiDirectlyHovOrSel;

      const isHaudenDirectlyHovOrSel =
        activeHoveredId === 'fc-10' ||
        Boolean(activeHoveredId?.startsWith('fc-10-sub-')) ||
        st.selectedCountryId === 'fc-10';

      const showCountries = st.showIndigenousCountries;
      const dottedOn = st.showDottedLines;
      const isInuitFrontNow =
        st.selectedCountryId === 'fc-0' || st.selectedLanguageGroup === 'inuit';

      type FillEntry = {
        id: string;
        d: string;
        fill: string;
        clipUs?: boolean;
        mask?: string;
        isFuzzy?: boolean;
        isSelected?: boolean;
        area?: number;
        sortPriority?: number;
      };
      const dimmedFills: FillEntry[] = [];
      const siblingFills: FillEntry[] = [];
      const fuzzyUnifiedFills: FillEntry[] = [];
      const ndakimenanFills: FillEntry[] = [];
      const nionFuzzyFills: FillEntry[] = [];
      const nitaskinanFuzzyFills: FillEntry[] = [];
      const exactCoastFills: FillEntry[] = [];
      const statimcSharpFills: FillEntry[] = [];
      const statimcBlurFills: FillEntry[] = [];
      const activeFills: FillEntry[] = [];
      const usLightPaths: { d: string; opacity: number }[] = [];
      const usLightActivePaths: string[] = [];
      const activeDenendehAlaskaPaths: string[] = [];
      const deneStaschCutoutPaths: string[] = [];
      const deneStaschFuzzyCutoutPaths: string[] = [];
      const inuitSharpFullFills: FillEntry[] = [];
      const inuitSharpActiveFills: FillEntry[] = [];
      const inuitContextHintPaths: string[] = [];
      let inuitLayerOpacity = 0.72;
      const baseRaise: RenderedEntry[] = [];

      let nunaputWashState: { mode: 'hidden' | 'faint' | 'split' | 'active'; d: string } = {
        mode: 'hidden',
        d: nunaputPathDRef.current,
      };
      const dottedDash = `${2.2 * strokeScale}, ${3.0 * strokeScale}`;

      const hideEntry = (el: SVGPathElement) => {
        el.setAttribute('fill', 'none');
        el.setAttribute('fill-opacity', '0');
        el.setAttribute('stroke', 'none');
        el.removeAttribute('stroke-dasharray');
        el.setAttribute('pointer-events', 'none');
      };

      for (const e of entries) {
        const el = e.el;
        if (!el) continue;
        const { feature, kind, country } = e;

        // 1. Rest-of-continent non-Canadian indigenous shapes (purely US/Greenland: greyed out, subtle relation hint for Greenland/Iñupiat when Inuit active)
        if (kind === 'continent-context') {
          const isHov = activeHoveredId === e.hoverKey;
          el.setAttribute('pointer-events', showCountries && !hasLangFilter ? 'auto' : 'none');
          if (e.isInuitContext && showCountries && !hasLangFilter && isInuitActive) {
            inuitContextHintPaths.push(e.pathD);
          }
          if (showCountries && !hasLangFilter && isHov) {
            el.setAttribute('fill', '#B3ADA0');
            el.setAttribute('fill-opacity', '0.58');
            el.setAttribute('stroke', 'none');
            el.removeAttribute('stroke-dasharray');
          } else if (dottedOn && !hasLangFilter) {
            el.setAttribute('fill', '#B3ADA0');
            el.setAttribute('fill-opacity', '0');
            el.setAttribute('stroke', '#3E3830');
            el.setAttribute('stroke-width', String(0.82 * strokeScale));
            el.setAttribute('stroke-opacity', showCountries ? '0.58' : '0.48');
            el.setAttribute('stroke-dasharray', dottedDash);
          } else {
            el.setAttribute('fill', '#B3ADA0');
            el.setAttribute('fill-opacity', '0');
            el.setAttribute('stroke', 'none');
            el.removeAttribute('stroke-dasharray');
          }
          continue;
        }

        // 2. Alaskan Dene (muted light grey in singled-out Dene views; lit only in Denendeh macro overview/hover) & Tlingit Kwaan context
        if (kind === 'alaska-dene' || kind === 'alaska-tlingit') {
          if (!showCountries) {
            el.setAttribute('fill', 'none');
            el.setAttribute('fill-opacity', '0');
            el.setAttribute('pointer-events', 'none');
            if (dottedOn) {
              el.setAttribute('stroke', '#3E3830');
              el.setAttribute('stroke-width', String(0.82 * strokeScale));
              el.setAttribute('stroke-opacity', '0.48');
              el.setAttribute('stroke-dasharray', dottedDash);
            } else {
              el.setAttribute('stroke', 'none');
              el.removeAttribute('stroke-dasharray');
            }
            continue;
          }

          const isLit =
            (kind === 'alaska-dene' && isDenendehOverviewLit) ||
            (kind === 'alaska-tlingit' && isTlingitActive);
          const isHov =
            kind === 'alaska-dene'
              ? activeHoveredId === 'macro-Denendeh' || activeHoveredId === e.hoverKey
              : activeHoveredId === e.hoverKey;
          const langMatchAlaska = !hasLangFilter || st.selectedLanguageGroup === 'dene';

          if (hasLangFilter && !langMatchAlaska && !isHov) {
            hideEntry(el);
            continue;
          }

          el.setAttribute('pointer-events', 'auto');

          const fill =
            kind === 'alaska-tlingit' && !st.canadaOnly
              ? '#4A6E6B'
              : isHov
              ? kind === 'alaska-dene' && !isDenendehSplit
                ? '#828C7E'
                : '#7E877B'
              : isLit
              ? '#828C7E'
              : kind === 'alaska-tlingit'
              ? '#8D948A'
              : '#9DA29A';

          if (hasSel && !isLit && !isHov) {
            dimmedFills.push({ id: e.id, d: e.pathD, fill: '#B8B3AA', area: e.bboxArea });
          } else if (isHov || isLit) {
            activeFills.push({
              id: e.id,
              d: e.pathD,
              fill,
              isSelected: isLit,
              area: e.bboxArea,
            });
          } else {
            fuzzyUnifiedFills.push({
              id: e.id,
              d: e.pathD,
              fill: hasLangFilter && langMatchAlaska ? '#828C7E' : fill,
              isFuzzy: true,
              area: e.bboxArea,
              sortPriority: -10,
            });
          }

          el.setAttribute('fill', 'rgba(0,0,0,0)');
          el.setAttribute('fill-opacity', '1');
          if (dottedOn && !isHov && !isLit) {
            el.setAttribute('stroke', '#2B2620');
            el.setAttribute('stroke-width', String(0.75 * strokeScale));
            el.setAttribute('stroke-opacity', '0.48');
            el.setAttribute('stroke-dasharray', dottedDash);
          } else {
            el.setAttribute('stroke', 'none');
            el.removeAttribute('stroke-dasharray');
          }
          continue;
        }

        if (!country) continue;

        // Hide US-only Bodéwadmiwki (fc-11 sub 7) and Lakȟóta Makhóčhe (fc-13 sub 1) when Canada-only is ON
        if (
          st.canadaOnly &&
          ((country.id === 'fc-11' && e.subIndex === 7) ||
            (country.id === 'fc-13' && e.subIndex === 1))
        ) {
          hideEntry(el);
          continue;
        }

        // 3. Expanded vs default Wabanaki, unified vs split Nuu-chah-nulth (fc-38),
        //    unified vs split Blackfoot (fc-14) & Haida (fc-57), and BC/Rockies compact vs expanded
        if (kind === 'wabanaki-default' && isWabanakiActive) {
          hideEntry(el);
          continue;
        }
        if (kind === 'wabanaki-expanded' && !isWabanakiActive) {
          hideEntry(el);
          continue;
        }
        if (kind === 'nuu-default' && st.splitSet.has('fc-38')) {
          hideEntry(el);
          continue;
        }

        // Hide split sub-units of fc-14 (Piikáni/Kainai/Siksika) when UNSPLIT.
        // When NOT in Canada-only mode and unsplit, display default + mid-sized Kitáwahsinnoon (with SW reaches).
        // When hovered/selected (or in Algonquian language filter), show the maximal Kitáwahsinnoon bc-expanded polygon
        // so Kainai and Siksika (north to 54°N) NEVER disappear into a hole!
        const isAlgonquianMaxKitawah =
          country.id === 'fc-14' &&
          hasLangFilter &&
          st.selectedLanguageGroup === 'algonquian' &&
          e.kitawahTier === 'max';
        if (country.id === 'fc-14') {
          const bfSplit = st.splitSet.has('fc-14');
          const isAnyBfSubActive =
            Boolean(activeHoveredId?.startsWith('fc-14-sub-')) ||
            activeHoveredId === 'fc-14' ||
            (st.selectedCountryId === 'fc-14' && Boolean(st.selectedSub));
          const isBfParentActive =
            activeHoveredId === 'fc-14' ||
            (st.selectedCountryId === 'fc-14' && !st.selectedSub);
          if (isAlgonquianMaxKitawah) {
            // Let maximal Kitáwahsinnoon pass through cleanly in Algonquian language filter
          } else if (bfSplit && e.subIndex === undefined) {
            if (!(kind === 'bc-expanded' && isAnyBfSubActive)) {
              hideEntry(el);
              continue;
            }
          } else if (!bfSplit && e.subIndex !== undefined) {
            hideEntry(el);
            continue;
          } else if (!bfSplit && e.subIndex === undefined) {
            if (hasLangFilter && st.selectedLanguageGroup === 'algonquian') {
              if (e.kitawahTier !== 'max') {
                hideEntry(el);
                continue;
              }
            } else if (!st.canadaOnly) {
              if (isBfParentActive) {
                // Keep 'default' as invisible hit target (handled below), hide 'mid', show 'max'
                if (e.kitawahTier === 'mid') {
                  hideEntry(el);
                  continue;
                }
              } else if (e.kitawahTier === 'max') {
                hideEntry(el);
                continue;
              }
            } else if (e.kitawahTier === 'mid' || e.kitawahTier === 'max') {
              if (!(isBfParentActive && e.kitawahTier === 'max')) {
                hideEntry(el);
                continue;
              }
            }
          }
        }
        if (country.id === 'fc-57') {
          const haidaSplit = st.splitSet.has('fc-57');
          if (haidaSplit && e.subIndex === undefined) {
            hideEntry(el);
            continue;
          }
          // Keep Kaigani Haida (subIndex 1) & Haida Gwaii (subIndex 0) visible even when unsplit,
          // because Countries.kml only contains the two island sub-features.
          if (!haidaSplit && e.subIndex === 1 && st.canadaOnly) {
            hideEntry(el);
            continue;
          }
        }

        // When a multi-piece parent (Anishinaabewaki, Oyate, si:ɁemaɁɬ təməxʷ, Creelands)
        // is split, hide its giant umbrella bc-expanded polygon so it never covers individual sub-pieces.
        // Keep Iroquoia (fc-10) visible & clickable when split so the westward Haldimand tract shows and reunites on click.
        const isIroquoiaSplitBackdrop =
          country.id === 'fc-10' &&
          kind === 'bc-expanded' &&
          e.subIndex === undefined &&
          st.splitSet.has('fc-10');
        if (
          kind === 'bc-expanded' &&
          e.subIndex === undefined &&
          st.splitSet.has(country.id) &&
          (country.id === 'fc-11' ||
            country.id === 'fc-13' ||
            country.id === 'fc-30' ||
            country.id === 'fc-78')
        ) {
          hideEntry(el);
          continue;
        }

        if (e.lakotaTier) {
          const isLakotaHov =
            activeHoveredId === 'fc-13-sub-1' ||
            (activeHoveredId === 'fc-13' && !st.splitSet.has('fc-13'));
          const useSmallLakota =
            !st.canadaOnly && hasSel && st.selectedCountryId !== 'fc-13';
          if (e.lakotaTier === 'max') {
            if (!showCountries || !isLakotaHov) {
              hideEntry(el);
              continue;
            }
          } else if (e.lakotaTier === 'small') {
            if (!useSmallLakota) {
              hideEntry(el);
              continue;
            }
            if (showCountries && isLakotaHov) {
              el.setAttribute('fill', 'rgba(0,0,0,0)');
              el.setAttribute('fill-opacity', '1');
              el.setAttribute('stroke', 'none');
              el.setAttribute('pointer-events', 'auto');
              continue;
            }
          } else if (e.lakotaTier === 'medium') {
            if (useSmallLakota) {
              hideEntry(el);
              continue;
            }
            if (showCountries && isLakotaHov) {
              el.setAttribute('fill', 'rgba(0,0,0,0)');
              el.setAttribute('fill-opacity', '1');
              el.setAttribute('stroke', 'none');
              el.setAttribute('pointer-events', 'auto');
              continue;
            }
          }
        }

        if (e.nakonTier) {
          const isNakonHov =
            activeHoveredId === 'fc-13-sub-2' ||
            (activeHoveredId === 'fc-13' && !st.splitSet.has('fc-13'));
          const useSmallNakon = hasSel && st.selectedCountryId !== 'fc-13';
          if (e.nakonTier === 'max') {
            if (!showCountries || !isNakonHov) {
              hideEntry(el);
              continue;
            }
          } else if (e.nakonTier === 'small') {
            if (!useSmallNakon) {
              hideEntry(el);
              continue;
            }
            if (showCountries && isNakonHov) {
              el.setAttribute('fill', 'rgba(0,0,0,0)');
              el.setAttribute('fill-opacity', '1');
              el.setAttribute('stroke', 'none');
              el.setAttribute('pointer-events', 'auto');
              continue;
            }
          } else if (e.nakonTier === 'medium') {
            if (useSmallNakon) {
              hideEntry(el);
              continue;
            }
            if (showCountries && isNakonHov) {
              el.setAttribute('fill', 'rgba(0,0,0,0)');
              el.setAttribute('fill-opacity', '1');
              el.setAttribute('stroke', 'none');
              el.setAttribute('pointer-events', 'auto');
              continue;
            }
          }
        }

        // Language-family maximal extent overrides
        const isSmallNehiyaw = country.id === 'fc-78' && e.subIndex === 5 && kind === 'bc-default';
        const isExpandedNehiyaw = country.id === 'fc-78' && e.subIndex === 5 && kind === 'bc-expanded';
        const matchesSelectedLang =
          !hasLangFilter ||
          country.languageGroup === st.selectedLanguageGroup ||
          country.secondaryLanguageGroup === st.selectedLanguageGroup;
        const isLangSelectedBc =
          hasLangFilter &&
          matchesSelectedLang &&
          (country.id === 'fc-12' ||
            country.id === 'fc-15' ||
            country.id === 'fc-10' ||
            country.id === 'fc-16' ||
            country.id === 'fc-17' ||
            (st.selectedLanguageGroup === 'algonquian' && !isExpandedNehiyaw && !isSmallNehiyaw));
        const isNdakimenanAmbient =
          country.id === 'fc-11' &&
          e.subIndex === 6 &&
          kind === 'bc-expanded' &&
          !st.splitSet.has('fc-11') &&
          !hasLangFilter &&
          !hasSel;
        const isThisBcSubActive =
          e.subIndex !== undefined &&
          (activeHoveredId === `${country.id}-sub-${e.subIndex}` ||
            (st.selectedCountryId === country.id &&
              (st.selectedSub?.index === e.subIndex + 1 ||
                st.selectedSub?.sub.name === e.subName)));
        const isThisBcParentActive =
          activeHoveredId === country.id ||
          (st.selectedCountryId === country.id && !st.selectedSub) ||
          isLangSelectedBc;
        const isBcEntityActive =
          isIroquoiaSplitBackdrop ||
          isAlgonquianMaxKitawah ||
          (country.id === 'fc-14' && e.subIndex === undefined && st.splitSet.has('fc-14')
            ? Boolean(activeHoveredId?.startsWith('fc-14-sub-')) ||
              activeHoveredId === 'fc-14' ||
              (st.selectedCountryId === 'fc-14' && Boolean(st.selectedSub))
            : e.subIndex !== undefined
            ? isThisBcSubActive || (isThisBcParentActive && !st.splitSet.has(country.id))
            : isThisBcParentActive);
        const hasExpandedTarget =
          (country.id === 'fc-14' && e.subIndex !== undefined && hasExpandedKeysRef.current.has('fc-14')) ||
          hasExpandedKeysRef.current.has(e.hoverKey) ||
          (!st.splitSet.has(country.id) && hasExpandedKeysRef.current.has(country.id));
        if (
          !e.lakotaTier &&
          !e.nakonTier &&
          !(country.id === 'fc-14' && e.kitawahTier === 'mid' && !hasLangFilter) &&
          !(isSmallNehiyaw && hasLangFilter && st.selectedLanguageGroup === 'algonquian') &&
          kind === 'bc-default' &&
          isBcEntityActive &&
          hasExpandedTarget
        ) {
          // Keep invisible fill 'rgba(0,0,0,0)' (NOT 'none'!) so SVG pointer-events="auto" keeps hitting
          // the active puzzle piece without mouseleave flicker loops or unclickable states.
          el.setAttribute('fill', 'rgba(0,0,0,0)');
          el.setAttribute('fill-opacity', '1');
          el.setAttribute('stroke', 'none');
          el.setAttribute('pointer-events', !isLangSelectedBc ? 'auto' : 'none');
          continue;
        }
        if (
          !e.lakotaTier &&
          !e.nakonTier &&
          kind === 'bc-expanded' &&
          !isBcEntityActive &&
          !isNdakimenanAmbient
        ) {
          hideEntry(el);
          continue;
        }
        if (
          hasLangFilter &&
          st.selectedLanguageGroup === 'algonquian' &&
          isExpandedNehiyaw
        ) {
          hideEntry(el);
          continue;
        }

        // If Indigenous Countries is toggled OFF: hide fills & disable clicks, optionally show ONLY dotted lines in Dotted mode
        if (!showCountries) {
          el.setAttribute('fill', 'none');
          el.setAttribute('fill-opacity', '0');
          el.setAttribute('pointer-events', 'none');
          if (dottedOn && !e.isUsOnlyClipped) {
            el.setAttribute('stroke', '#3E3830');
            el.setAttribute('stroke-width', String(0.8 * strokeScale));
            el.setAttribute('stroke-opacity', e.isNunaput ? '0.42' : '0.46');
            el.setAttribute('stroke-dasharray', dottedDash);
          } else {
            el.setAttribute('stroke', 'none');
            el.removeAttribute('stroke-dasharray');
          }
          continue;
        }

        // Never let huge expanded hover extents swallow hit-testing on neighboring puzzle pieces (e.g. tiny fc-15),
        // EXCEPT Iroquoia's Haldimand tract backdrop when split (clicking it reunites Iroquoia!)
        el.setAttribute(
          'pointer-events',
          kind === 'bc-expanded' && !isIroquoiaSplitBackdrop ? 'none' : 'auto'
        );

        // 4. Inuit Nunangat sub-regions (fc-0) + faint overlapping Nunaput (always crisp/sharp, no fuzzy edges)
        if (kind === 'inuit-sub') {
          const subIdx = e.subIndex ?? 0;
          const isSel = st.selectedCountryId === 'fc-0';
          const hasSubSel = isSel && Boolean(st.selectedSub);
          const isThisSubSel =
            hasSubSel &&
            (st.selectedSub?.index === subIdx + 1 || st.selectedSub?.sub.name === e.subName);
          const isThisSubHov = activeHoveredId === `fc-0-sub-${subIdx}`;
          const isAnyInuitHov = activeHoveredId === 'fc-0' || isThisSubHov;
          const langMatchInuit = !hasLangFilter || st.selectedLanguageGroup === 'inuit';
          const isLangHiddenInuit = hasLangFilter && !langMatchInuit;
          const isSelDimInuit = hasSel && !isSel;

          if (isLangHiddenInuit && !isAnyInuitHov) {
            if (e.isNunaput) {
              nunaputPathDRef.current = e.pathD;
              nunaputWashState = { mode: 'hidden', d: e.pathD };
            }
            inuitLayerOpacity = 0;
            hideEntry(el);
            continue;
          }

          // Nunaput is rendered in its own single-tone overlay ONLY when Inuit Nunangat is split or Nunaput is selected/hovered
          if (e.isNunaput) {
            nunaputSubIdx = subIdx;
            nunaputPathDRef.current = e.pathD;
            const showNunaputNow = isInuitSplit || isThisSubSel || isThisSubHov;
            if ((isSelDimInuit && !isAnyInuitHov) || !showNunaputNow) {
              nunaputWashState = { mode: 'hidden', d: e.pathD };
              hideEntry(el);
              continue;
            }
            if (isThisSubSel || isThisSubHov) {
              nunaputWashState = { mode: 'active', d: e.pathD };
            } else {
              nunaputWashState = { mode: 'split', d: e.pathD };
            }

            el.setAttribute('fill', 'rgba(0,0,0,0)');
            el.setAttribute('fill-opacity', '1');
            el.setAttribute('stroke', 'none');
            el.removeAttribute('stroke-dasharray');
            baseRaise.push(e);
            continue;
          }

          const baseFill = isInuitSplit
  ? customColors[`fc-0::sub-${subIdx}`] ?? getSubColor(country, subIdx)
  : customColors['fc-0'] ?? country.fillColor;



          const fill =
            isSelDimInuit && !isAnyInuitHov
              ? '#948D84'
              : hasSubSel && !isThisSubSel && !isThisSubHov
              ? '#C6CBCF'
              : baseFill;

          if (isSelDimInuit && !isAnyInuitHov) {
            inuitLayerOpacity = 0.24;
          } else if (
            isSel ||
            isThisSubSel ||
            (!isInuitSplit && isThisSubHov) ||
            isInuitActive ||
            (hasLangFilter && langMatchInuit)
          ) {
            inuitLayerOpacity = 0.92;
          }

          const isHoveredInuitTarget = activeHoveredId === 'fc-0' || isThisSubHov;
          const isOpaqueActiveInuit =
            isHoveredInuitTarget || (isSel && (!hasSubSel || isThisSubSel));
          const inuitEntry: FillEntry = {
            id: e.id,
            d: e.pathD,
            fill,
            isSelected: isSel || isThisSubSel || isHoveredInuitTarget,
            area: e.bboxArea,
          };
          if (isOpaqueActiveInuit) {
            inuitSharpActiveFills.push(inuitEntry);
          } else if (isInuitFrontNow || isSelDimInuit) {
            inuitSharpFullFills.push(inuitEntry);
          } else {
            // In puzzle view, put Inuit Nunangat inside the single unified fuzzy group below Denendeh/Nuhenéné
            // so borders blur smoothly with zero overlap darkening or blank seam!
            fuzzyUnifiedFills.push({
              id: e.id,
              d: e.pathD,
              fill,
              isFuzzy: false,
              isSelected: false,
              area: e.bboxArea,
              sortPriority: -25,
            });
          }

          // Hit target invisible fill + solid black border in Dotted+Countries mode (no white highlight strokes)
          el.setAttribute('fill', 'rgba(0,0,0,0)');
          el.setAttribute('fill-opacity', '1');
          const highlightInuit = isInuitSplit
            ? isThisSubHov || isThisSubSel || activeHoveredId === 'fc-0' || (isSel && !hasSubSel)
            : isAnyInuitHov || isSel;
          if (dottedOn && !highlightInuit) {
            el.setAttribute('stroke', '#1A1816');
            el.setAttribute('stroke-width', String(0.95 * strokeScale));
            el.setAttribute('stroke-opacity', '0.72');
            el.removeAttribute('stroke-dasharray');
          } else {
            el.setAttribute('stroke', 'none');
            el.removeAttribute('stroke-dasharray');
          }
          baseRaise.push(e);
          continue;
        }

        // 6. Standard Canadian First Countries & Macro Members (incl. US-clipped extensions for Anishinaabewaki & Oyate Makoče)
        const isDeneCore = country.macroCountry === 'Denendeh' && !isTsuutina(country);
        const isWabMember = country.macroCountry === 'Wabanaki';
        const isSubSplit =
          e.subIndex !== undefined &&
          (st.splitSet.has(country.id) || (country.id === 'fc-39' && st.splitSet.has('fc-39')));

        const isEntitySel =
          st.selectedCountryId === country.id ||
          (country.id === 'fc-40' && st.selectedCountryId === 'fc-39' && !st.selectedSub) ||
          (isDeneCore && st.selectedMacro === 'Denendeh') ||
          (isWabMember && st.selectedMacro === 'Wabanaki');

        const isSubSel =
          e.subIndex !== undefined &&
          st.selectedCountryId === country.id &&
          (st.selectedSub?.sub.name === e.subName || st.selectedSub?.index === e.subIndex + 1);

        const isThisSubHov =
          e.subIndex !== undefined && activeHoveredId === `${country.id}-sub-${e.subIndex}`;
        const isHov =
          activeHoveredId === country.id ||
          isThisSubHov ||
          (country.id === 'fc-40' &&
            (activeHoveredId === 'fc-39' ||
              Boolean(activeHoveredId?.startsWith('fc-39-sub-')))) ||
          (isDeneCore && activeHoveredId === 'macro-Denendeh') ||
          (isWabMember && activeHoveredId === 'macro-Wabanaki');

        const isSiblingGlow =
          hasSel &&
          !isEntitySel &&
          ((country.id === 'fc-39' && st.selectedCountryId === 'fc-40') ||
            (country.id === 'fc-40' && st.selectedCountryId === 'fc-39' && Boolean(st.selectedSub)) ||
            (isDeneCore &&
              selCountry?.macroCountry === 'Denendeh' &&
              !isTsuutina(selCountry)) ||
            (isWabMember && selCountry?.macroCountry === 'Wabanaki'));

        const langMatch = matchesSelectedLang;
        const isSelDim = hasSel && !isEntitySel && !isSiblingGlow;
        const isLangHidden = hasLangFilter && !langMatch;
        const dim = isSelDim || isLangHidden;

        if (isLangHidden && !isHov) {
          hideEntry(el);
          continue;
        }

        if (isDeneCore || country.id === 'fc-1') {
          if (country.id === 'fc-77' || country.id === 'fc-72' || country.id === 'fc-1') {
            deneStaschFuzzyCutoutPaths.push(e.pathD);
          } else {
            deneStaschCutoutPaths.push(e.pathD);
          }
        }

        const explicitMacroColor =
          isDeneCore && !isDenendehSplit
            ? customColors['macro-Denendeh'] ?? '#5E7757'
            : isWabMember && !isWabanakiSplit
            ? customColors['macro-Wabanaki'] ?? '#D8AE4E'
            : null;
        // When a split Blackfoot sub-country (Piikáni/Kainai/Siksika) expands into the unified Kitáwahsinnoon polygon,
        // tint it with Kitáwahsinnoon's Venetian rose-wine color (or custom override) cleanly.
        let baseColor = explicitMacroColor
          ? explicitMacroColor
          : isSubSplit && e.subIndex !== undefined
          ? customColors[`${country.id}::sub-${e.subIndex}`] ?? getSubColor(country, e.subIndex)
          : country.id === 'fc-80' && !customColors[country.id]
          ? 'url(#ee-lax-yuup-blend)'
          : customColors[country.id] ?? resolveColor(feature, country.fillColor);



        // Apply Alaska-side fading tint ONLY when canadaOnly is ON
        if (st.canadaOnly && e.isDenendehBorder && e.isExplicitAlaskaSide) {
          baseColor = getDenendehBorderColor(true, isDenendehHovered || isHov, baseColor);
        }

        const isPenobscot = country.id === 'fc-7';
        const isPenobscotDirectlyActive =
          st.selectedCountryId === 'fc-7' || activeHoveredId === 'fc-7';
        const hasParentSubSel =
          isSubSplit && st.selectedCountryId === country.id && Boolean(st.selectedSub);

        const isBcCoast = BC_EXACT_COAST_IDS.has(country.id);
        let langSortPriority = 0;
        if (hasLangFilter) {
          if (st.selectedLanguageGroup === 'wakashan') {
            if (country.id === 'fc-44') langSortPriority = 20;
            else if (country.id === 'fc-42' || country.id === 'fc-45') langSortPriority = -20;
          } else if (st.selectedLanguageGroup === 'algonquian') {
            if (isSmallNehiyaw) langSortPriority = 30;
            else if (country.id === 'fc-14') langSortPriority = 20;
            else if (country.id === 'fc-11' && e.subIndex === 0) langSortPriority = -20;
          } else if (isLangSelectedBc) {
            langSortPriority = 10;
          }
        }
        const pushItem: FillEntry = {
          id: e.id,
          d: e.pathD,
          fill: baseColor,
          clipUs: Boolean(e.isUsOnlyClipped),
          isSelected: Boolean(hasParentSubSel ? isSubSel : isEntitySel),
          area: e.bboxArea,
          sortPriority: isIroquoiaSplitBackdrop
            ? -30
            : country.id === 'fc-79'
            ? 15
            : isWabMember
            ? 2
            : isPenobscot
            ? 3
            : langSortPriority,
        };
        const isDirectFuzzyFocus =
          (isSubSplit
            ? isThisSubHov || isSubSel || activeHoveredId === country.id || (isEntitySel && !hasParentSubSel)
            : isHov || isEntitySel) && !dim;

        // Route countries into unified seamless blurred layer (zero seam darkening!) vs sharp coastal/active layers
        if (isNdakimenanAmbient) {
          ndakimenanFills.push({
            ...pushItem,
            fill: customColors['fc-11::sub-6'] ?? getSubColor(country, 6),
            isFuzzy: true,
          });
        } else if (isIroquoiaSplitBackdrop) {
          fuzzyUnifiedFills.push({
            ...pushItem,
            fill: customColors['fc-10'] ?? country.fillColor,
            isFuzzy: false,
          });
        } else if (isSelDim && !isHov) {
          dimmedFills.push({
            id: e.id,
            d: e.pathD,
            fill: '#948D84',
            clipUs: Boolean(e.isUsOnlyClipped),
            area: e.bboxArea,
          });
        } else if (
          (isSubSel || isHov || (isEntitySel && !hasParentSubSel) || isDirectFuzzyFocus) &&
          !isLangSelectedBc &&
          !hasLangFilter
        ) {
          // Focused / selected -> sharp unblurred visualActiveGroupRef (Language Family view keeps seamless blur & priority z-order)
          activeFills.push(pushItem);
        } else if (isSiblingGlow) {
          siblingFills.push(pushItem);
        } else if (hasParentSubSel && !isSubSel) {
          siblingFills.push(pushItem);
        } else if (country.id === 'fc-22') {
          // St̓át̓imc Tmícw: normal seamless blurring on all sides like Secwepemcúl̓ecw
          fuzzyUnifiedFills.push({ ...pushItem, isFuzzy: false });
        } else if (isBcCoast) {
          // BC Coast countries ALWAYS keep crisp exact borders
          exactCoastFills.push(pushItem);
        } else if (country.id === 'fc-4') {
          // Nionwentsïo sits strictly ABOVE Wabanaki & strictly BELOW Nitaskinan — NEVER fuzzy borders!
          nionFuzzyFills.push(pushItem);
        } else if (country.id === 'fc-3') {
          // Nitaskinan shares the single unified seamless fuzzy layer so no pale highlight ring forms around it
          fuzzyUnifiedFills.push({ ...pushItem, isFuzzy: false, sortPriority: 5 });
        } else {
          // All other non-BC-coast inland countries share ONE opaque group + ONE pure blur filter so borders blend cleanly without darkening!
          fuzzyUnifiedFills.push({ ...pushItem, isFuzzy: false });
        }

        // Cross-border US pale veil (and all Kwaan US parts) ONLY when canadaOnly is ON
        if (st.canadaOnly && !dim && !e.isDenendehBorder) {
          const useCloserUsTone =
            (isPenobscot && isPenobscotDirectlyActive) ||
            (isWabMember && (isWabanakiDirectlyHovOrSel || isHov || isEntitySel)) ||
            (country.id === 'fc-10' && (isHaudenDirectlyHovOrSel || isHov || isEntitySel));
          if (useCloserUsTone) {
            usLightActivePaths.push(e.pathD);
          } else {
            const altOpacities = [0.72, 0.96, 0.62, 0.88];
            const op = altOpacities[usLightPaths.length % altOpacities.length];
            usLightPaths.push({ d: e.pathD, opacity: op });
          }
        }

        if (
          st.canadaOnly &&
          e.isDenendehBorder &&
          !dim &&
          !e.isExplicitAlaskaSide &&
          !e.isExplicitCanadaSide
        ) {
          activeDenendehAlaskaPaths.push(e.pathD);
        }

        // Hit target invisible fill + Dotted/Solid borders (no white #FAF8F4 hover outline strokes)
        el.setAttribute('fill', 'rgba(0,0,0,0)');
        el.setAttribute('fill-opacity', '1');
        const isHighlightedOrSelected =
          isHov || isSubSel || (isEntitySel && !hasParentSubSel);
        if (dottedOn && !isHighlightedOrSelected && !e.isUsOnlyClipped) {
          const isDottedSub =
            country.id === 'fc-40' ||
            (DOTTED_SUB_BORDER_PARENTS.has(country.id) && e.subIndex !== undefined);
          el.setAttribute('stroke', isDottedSub ? '#2E2923' : '#1A1816');
          el.setAttribute('stroke-width', String((isDottedSub ? 0.78 : 0.98) * strokeScale));
          el.setAttribute('stroke-opacity', isDottedSub ? '0.52' : '0.74');
          if (isDottedSub) {
            el.setAttribute('stroke-dasharray', dottedDash);
          } else {
            el.removeAttribute('stroke-dasharray');
          }
        } else {
          el.setAttribute('stroke', 'none');
          el.removeAttribute('stroke-dasharray');
        }

        if (
          (isWabMember && isWabanakiActive) ||
          country.id === 'fc-4' ||
          country.id === 'fc-3' ||
          country.id === 'fc-1' ||
          isDeneCore
        ) {
          baseRaise.push(e);
        }
      }

      // Only adjust hit target z-order when pointer is NOT pressed and structural state actually changes (never on hover!)
      const hitOrderKey = `${showCountries ? 1 : 0}|${isInuitFrontNow ? 1 : 0}|${isInuitSplit ? 1 : 0}|${entries.length}`;
      if (!pointerDownRef.current && hitOrderKey !== lastHitOrderKeyRef.current) {
        lastHitOrderKeyRef.current = hitOrderKey;
        const hitRank = (en: RenderedEntry): number => {
          const cid = en.country?.id;
          if (en.isNunaput) return isInuitSplit ? 7 : -1;
          if (cid === 'fc-0') return isInuitFrontNow ? 6 : 0;
          if (en.country?.macroCountry === 'Wabanaki') return 1;
          if (cid === 'fc-4') return 2;
          if (cid === 'fc-3') return 3;
          if (cid === 'fc-1') return 4;
          return 5;
        };
        baseRaise.sort((a, b) => hitRank(a) - hitRank(b));
        for (const e of baseRaise) {
          if (e.el?.parentNode && e.el.parentNode.lastChild !== e.el) {
            e.el.parentNode.appendChild(e.el);
          }
        }
      }

      const SVG_NS = 'http://www.w3.org/2000/svg';
      const syncFillLayer = (
        g: SVGGElement | null,
        items: FillEntry[],
        attrKey: string,
        options?: { sortSelectedLast?: boolean; sortByAreaDesc?: boolean }
      ) => {
        if (!g) return;
        const sortSelectedLast = Boolean(options?.sortSelectedLast);
        const sortByAreaDesc = Boolean(options?.sortByAreaDesc);
        let baseOrdered = [
          ...items.filter((x) => x.clipUs),
          ...items.filter((x) => !x.clipUs),
        ];
        if (sortByAreaDesc) {
          baseOrdered = [...baseOrdered].sort((a, b) => {
            const pDiff = (a.sortPriority ?? 0) - (b.sortPriority ?? 0);
            if (pDiff !== 0) return pDiff;
            return (b.area ?? 0) - (a.area ?? 0);
          });
        }
        const ordered = sortSelectedLast
          ? [
              ...baseOrdered.filter((x) => !x.isSelected),
              ...baseOrdered.filter((x) => x.isSelected),
            ]
          : baseOrdered;
        const key = showCountries
          ? ordered
              .map(
                (x) =>
                  `${x.fill}:${x.d.length}:${x.clipUs ? 1 : 0}:${x.mask ?? ''}:${x.isFuzzy ? 1 : 0}:${x.isSelected ? 1 : 0}`
              )
              .join('|')
          : 'hidden';
        if (g.getAttribute(attrKey) === key) return;
        g.setAttribute(attrKey, key);
        if (!showCountries) {
          while (g.firstChild) g.removeChild(g.firstChild);
          return;
        }
        let pool = layerPoolRef.current.get(g);
        if (!pool) {
          pool = new Map();
          layerPoolRef.current.set(g, pool);
        }
        const desiredEls: SVGPathElement[] = new Array(ordered.length);
        const desiredSet = new Set<SVGPathElement>();
        for (let idx = 0; idx < ordered.length; idx++) {
          const item = ordered[idx];
          let cached = pool.get(item.id);
          const itemMask = item.mask ?? '';
          const itemClip = Boolean(item.clipUs);
          const itemFuzzy = Boolean(item.isFuzzy);
          if (!cached) {
            const p = document.createElementNS(SVG_NS, 'path');
            p.setAttribute('d', item.d);
            p.setAttribute('fill', item.fill);
            p.setAttribute('fill-opacity', '1');
            if (itemFuzzy) {
              p.setAttribute('stroke', item.fill);
              p.setAttribute('stroke-width', '0.85');
              p.setAttribute('stroke-linejoin', 'round');
            } else {
              p.setAttribute('stroke', 'none');
            }
            if (itemClip) {
              p.setAttribute('clip-path', 'url(#ee-us-clip)');
            }
            if (itemMask) {
              p.setAttribute('mask', itemMask);
            }
            cached = {
              el: p,
              fill: item.fill,
              isFuzzy: itemFuzzy,
              clipUs: itemClip,
              mask: itemMask,
            };
            pool.set(item.id, cached);
          } else {
            const p = cached.el;
            if (cached.fill !== item.fill) {
              p.setAttribute('fill', item.fill);
              if (itemFuzzy) {
                p.setAttribute('stroke', item.fill);
              }
              cached.fill = item.fill;
            }
            if (cached.isFuzzy !== itemFuzzy) {
              if (itemFuzzy) {
                p.setAttribute('stroke', item.fill);
                p.setAttribute('stroke-width', '0.85');
                p.setAttribute('stroke-linejoin', 'round');
              } else {
                p.setAttribute('stroke', 'none');
                p.removeAttribute('stroke-width');
                p.removeAttribute('stroke-linejoin');
              }
              cached.isFuzzy = itemFuzzy;
            }
            if (cached.clipUs !== itemClip) {
              if (itemClip) p.setAttribute('clip-path', 'url(#ee-us-clip)');
              else p.removeAttribute('clip-path');
              cached.clipUs = itemClip;
            }
            if (cached.mask !== itemMask) {
              if (itemMask) p.setAttribute('mask', itemMask);
              else p.removeAttribute('mask');
              cached.mask = itemMask;
            }
          }
          desiredEls[idx] = cached.el;
          desiredSet.add(cached.el);
        }

        let child = g.firstChild;
        while (child) {
          const next = child.nextSibling;
          if (!desiredSet.has(child as SVGPathElement)) {
            g.removeChild(child);
          }
          child = next;
        }
        let cursor = g.firstChild;
        for (let idx = 0; idx < desiredEls.length; idx++) {
          const target = desiredEls[idx];
          if (cursor === target) {
            cursor = cursor.nextSibling;
          } else {
            g.insertBefore(target, cursor);
          }
        }
      };

      syncFillLayer(visualDimmedGroupRef.current, dimmedFills, 'data-vkey', { sortByAreaDesc: true });
      syncFillLayer(visualSiblingGroupRef.current, siblingFills, 'data-vkey', { sortByAreaDesc: true });
      syncFillLayer(visualFuzzyUnifiedGroupRef.current, fuzzyUnifiedFills, 'data-vkey', { sortByAreaDesc: true });
      syncFillLayer(visualNdakimenanGroupRef.current, ndakimenanFills, 'data-vkey');
      syncFillLayer(visualNionFuzzyRef.current, nionFuzzyFills, 'data-vkey');
      syncFillLayer(visualNitaskinanFuzzyRef.current, nitaskinanFuzzyFills, 'data-vkey');
      // BC Coast exact borders sorted descending by bbox area (and language priority when filtered)
      syncFillLayer(visualExactCoastGroupRef.current, exactCoastFills, 'data-vkey', { sortByAreaDesc: true });
      syncFillLayer(visualStatimcSharpGroupRef.current, statimcSharpFills, 'data-vkey');
      syncFillLayer(visualStatimcBlurGroupRef.current, statimcBlurFills, 'data-vkey');
      // Draw non-selected hovered shapes FIRST, selected shapes ON TOP
      syncFillLayer(visualActiveGroupRef.current, activeFills, 'data-vkey', {
        sortByAreaDesc: true,
        sortSelectedLast: true,
      });

      // Inuit Nunangat layer: passive inside countryOpacity, hovered/selected in full-opaque active group
      if (inuitSharpFullGroupRef.current) {
        inuitSharpFullGroupRef.current.setAttribute('opacity', String(inuitLayerOpacity));
      }
      syncFillLayer(inuitSharpFullGroupRef.current, inuitSharpFullFills, 'data-ikey', {
        sortSelectedLast: true,
      });
      syncFillLayer(inuitSharpActiveGroupRef.current, inuitSharpActiveFills, 'data-iakey', {
        sortSelectedLast: true,
      });

      // Update Denendeh + St'aschinuw cutout mask over Inuit Nunangat (keeps 3 specific seams fuzzy while all other borders stay crisp)
      if (deneStaschCutoutGroupRef.current) {
        const cg = deneStaschCutoutGroupRef.current;
        const cKey =
          showCountries && !isInuitFrontNow
            ? `${deneStaschCutoutPaths.length}:${deneStaschCutoutPaths.reduce((a, d) => a + d.length, 0)}`
            : 'off';
        if (cg.getAttribute('data-dskey') !== cKey) {
          cg.setAttribute('data-dskey', cKey);
          cg.innerHTML = '';
          if (showCountries && !isInuitFrontNow) {
            for (const d of deneStaschCutoutPaths) {
              const p = document.createElementNS(SVG_NS, 'path');
              p.setAttribute('d', d);
              p.setAttribute('fill', '#000000');
              cg.appendChild(p);
            }
          }
        }
      }
      if (deneStaschFuzzyCutoutGroupRef.current) {
        const fg = deneStaschFuzzyCutoutGroupRef.current;
        const fKey =
          showCountries && !isInuitFrontNow
            ? `${deneStaschFuzzyCutoutPaths.length}:${deneStaschFuzzyCutoutPaths.reduce((a, d) => a + d.length, 0)}`
            : 'off';
        if (fg.getAttribute('data-dsfkey') !== fKey) {
          fg.setAttribute('data-dsfkey', fKey);
          fg.innerHTML = '';
          if (showCountries && !isInuitFrontNow) {
            for (const d of deneStaschFuzzyCutoutPaths) {
              const p = document.createElementNS(SVG_NS, 'path');
              p.setAttribute('d', d);
              p.setAttribute('fill', '#000000');
              fg.appendChild(p);
            }
          }
        }
      }

      // Single-color blurred Nunaput overlay: passive/split inside countryOpacity, active at full opaque outside
      const syncNunaputWash = (
        g: SVGGElement | null,
        displayG: SVGGElement | null,
        showHere: boolean,
        nwOpacity: string,
        fillHex: string,
        attrKey: string
      ) => {
        if (!g) return;
        if (displayG) displayG.setAttribute('opacity', nwOpacity);
        const mKey = showCountries && showHere && nunaputWashState.d ? `${nunaputWashState.mode}:${nunaputWashState.d.length}:${fillHex}` : 'hidden';
        if (g.getAttribute(attrKey) !== mKey) {
          g.setAttribute(attrKey, mKey);
          g.innerHTML = '';
          if (showCountries && showHere && nunaputWashState.d) {
            const p = document.createElementNS(SVG_NS, 'path');
            p.setAttribute('d', nunaputWashState.d);
            p.setAttribute('fill', fillHex);
            p.setAttribute('fill-opacity', '1');
            p.setAttribute('stroke', 'none');
            g.appendChild(p);
          }
        }
      };

      const customNunaputColor =
        nunaputSubIdx >= 0 ? customColors[`fc-0::sub-${nunaputSubIdx}`] : undefined;
      syncNunaputWash(
        nunaputWashGroupRef.current,
        nunaputDisplayGroupRef.current,
        nunaputWashState.mode === 'split' || nunaputWashState.mode === 'faint',
        nunaputWashState.mode === 'split' ? '0.38' : '0.16',
        customNunaputColor ?? NUNAPUT_COLOR,
        'data-nwkey'
      );
      syncNunaputWash(
        nunaputActiveWashGroupRef.current,
        nunaputActiveDisplayGroupRef.current,
        nunaputWashState.mode === 'active',
        '0.84',
        customNunaputColor ?? '#CFD4D8',
        'data-nwakey'
      );

      // Soft glacial relation hint on Kalaallit Nunaat (Greenland) & Iñupiat Nunat when Inuit Nunangat is hovered/selected
      if (inuitContextHintGroupRef.current) {
        const hg = inuitContextHintGroupRef.current;
        const hKey =
          showCountries && !hasLangFilter && inuitContextHintPaths.length > 0
            ? `${inuitContextHintPaths.length}:${inuitContextHintPaths.reduce((a, d) => a + d.length, 0)}`
            : 'off';
        if (hg.getAttribute('data-ihkey') !== hKey) {
          hg.setAttribute('data-ihkey', hKey);
          hg.innerHTML = '';
          if (showCountries && !hasLangFilter && inuitContextHintPaths.length > 0) {
            for (const d of inuitContextHintPaths) {
              const p = document.createElementNS(SVG_NS, 'path');
              p.setAttribute('d', d);
              p.setAttribute('fill', '#DCEEF8');
              p.setAttribute('fill-opacity', '1');
              p.setAttribute('stroke', 'none');
              hg.appendChild(p);
            }
          }
        }
      }

      // Single-composited pale US veils (hidden when canadaOnly is OFF)
      const syncUsVeil = (
        g: SVGGElement | null,
        items: { d: string; opacity: number }[],
        attrKey: string
      ) => {
        if (!g) return;
        const active = showCountries && st.canadaOnly;
        const uKey = active
          ? `1:${items.length}:${items.reduce((a, b) => a + b.d.length, 0)}`
          : '0';
        if (g.getAttribute(attrKey) === uKey) return;
        g.setAttribute(attrKey, uKey);
        g.innerHTML = '';
        if (active) {
          for (const item of items) {
            const p = document.createElementNS(SVG_NS, 'path');
            p.setAttribute('d', item.d);
            p.setAttribute('fill', '#F4F0E6');
            p.setAttribute('fill-opacity', String(item.opacity));
            p.setAttribute('stroke', 'none');
            g.appendChild(p);
          }
        }
      };

      syncUsVeil(usLightRestGroupRef.current, usLightPaths, 'data-ukey');
      syncUsVeil(
        usLightActiveGroupRef.current,
        usLightActivePaths.map((d) => ({ d, opacity: 1 })),
        'data-uakey'
      );

      // Surgical Denendeh cross-border Alaska-side subtle intermediate tint (hidden when canadaOnly is OFF)
      if (denendehAlaskaGroupRef.current) {
        const g = denendehAlaskaGroupRef.current;
        const active = showCountries && st.canadaOnly;
        const dKey = active ? `${activeDenendehAlaskaPaths.length}-${isDenendehHovered ? 1 : 0}` : '0';
        if (g.getAttribute('data-dkey') !== dKey) {
          g.setAttribute('data-dkey', dKey);
          g.innerHTML = '';
          if (active) {
            for (const d of activeDenendehAlaskaPaths) {
              const p = document.createElementNS(SVG_NS, 'path');
              p.setAttribute('d', d);
              p.setAttribute('fill', '#92988E');
              p.setAttribute('fill-opacity', isDenendehHovered ? '0.26' : '0.36');
              p.setAttribute('stroke', 'none');
              g.appendChild(p);
            }
          }
        }
      }
    }, []);

    const scheduleMapHoverId = useCallback(
      (nextId: string | null) => {
        pendingHoverIdRef.current = nextId;
        if (hoverIdRafRef.current === null) {
          hoverIdRafRef.current = window.requestAnimationFrame(() => {
            hoverIdRafRef.current = null;
            const targetId = pendingHoverIdRef.current;
            pendingHoverIdRef.current = undefined;
            if (targetId === undefined) return;
            const prevId = localHoveredIdRef.current;
            const st = stateRef.current;
            if (prevId === targetId && (!st.syncHoverToParent || st.hoveredId === targetId)) {
              return;
            }
            localHoveredIdRef.current = targetId;
            if (prevId === 'treaty-9' || targetId === 'treaty-9') {
              setJsxHoveredId(targetId);
            }
            if (st.syncHoverToParent) {
              st.onHoverId(targetId);
            } else {
              restyleAllEntries();
            }
          });
        }
      },
      [restyleAllEntries]
    );

    /** Load invisible Natural Earth masks (land+lakes cutout mask, US clip, Modern Borders mesh) */
    useEffect(() => {
      if (!projectionReady || !window.d3 || !window.topojson || !pathGenRef.current) return;
      const topojson = window.topojson;
      const pathGen = pathGenRef.current;

      const sphereD = pathGen({ type: 'Sphere' }) || '';
      const nunaputWestClipD = pathGen(createBboxPolygonWithTurf([-130, 62, -110, 76])) || '';
      // Split chord for St̓át̓imc Tmícw (fc-22): northernmost vertex [-122.882143, 51.1693546] down to Nłeʔkepmx junction [-121.858508, 49.48309]
      const statimcNorthExt: [number, number] = [-124.1105, 53.1929];
      const statimcTopPt: [number, number] = [-122.882143, 51.1693546];
      const statimcBotPt: [number, number] = [-121.858508, 49.48309];
      const statimcSouthExt: [number, number] = [-120.6301, 47.4596];
      const statimcWestClipD =
        pathGen({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [-128.0, 47.4],
                statimcSouthExt,
                statimcBotPt,
                statimcTopPt,
                statimcNorthExt,
                [-128.0, 53.2],
                [-128.0, 47.4],
              ],
            ],
          },
        }) || '';
      const statimcEastClipD =
        pathGen({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                statimcSouthExt,
                [-117.0, 47.4],
                [-117.0, 53.2],
                statimcNorthExt,
                statimcTopPt,
                statimcBotPt,
                statimcSouthExt,
              ],
            ],
          },
        }) || '';

      setTerrainPaths((prev) => ({
        ...prev,
        sphereD,
        nunaputWestClipD,
        statimcWestClipD,
        statimcEastClipD,
      }));

      let cancelled = false;
      (async () => {
        try {
          const [na10mRes, countriesRes] = await Promise.all([
            fetch(NA_10M_BASE_URL),
            fetch(WORLD_COUNTRIES_URL),
          ]);
          if (cancelled) return;
          if (!countriesRes.ok) throw new Error('Failed to load Natural Earth vector terrain.');
          const countriesTopo = await countriesRes.json();
          if (cancelled) return;

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const allGeoms: any[] = countriesTopo.objects.countries.geometries || [];
          const naGeoms = allGeoms.filter((g) =>
            NORTH_AMERICA_CARIBBEAN_ISO.has(String(g.id ?? '').padStart(3, '0'))
          );
          const usGeom = allGeoms.find((g) => String(g.id ?? '').padStart(3, '0') === '840');
          const caGeom = allGeoms.find((g) => String(g.id ?? '').padStart(3, '0') === '124');

          // Southern Mexico + Central America + Caribbean south of 17.6°N (not included in na-10m-base)
          const SOUTH_EXT_ISO = new Set([
            '484', '084', '188', '222', '320', '340', '558', '591',
            '028', '044', '052', '092', '136', '192', '212', '214',
            '308', '312', '332', '388', '474', '500', '531', '533',
            '534', '535', '630', '652', '659', '660', '662', '663',
            '670', '780', '796', '850',
          ]);
          const southGeoms = allGeoms.filter((g) =>
            SOUTH_EXT_ISO.has(String(g.id ?? '').padStart(3, '0'))
          );
          let southLandD = '';
          if (southGeoms.length > 0) {
            const mergedSouth = topojson.merge(countriesTopo, southGeoms);
            const clippedSouth = bboxClipWithTurf(mergedSouth, [-120, 6.5, -58, 17.7]);
            southLandD = clippedSouth ? pathGen(clippedSouth) || '' : '';
          }

          const naBordersMeshRaw = topojson.mesh(
            countriesTopo,
            { type: 'GeometryCollection', geometries: naGeoms },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (a: any, b: any) => a !== b
          );
          const naBordersMesh = simplifyGeometryWithTurf(naBordersMeshRaw, 0.055);
          const usGeo = usGeom ? topojson.feature(countriesTopo, usGeom) : null;
          const caGeo = caGeom ? topojson.feature(countriesTopo, caGeom) : null;

          const worldBordersMeshRaw = topojson.mesh(
            countriesTopo,
            countriesTopo.objects.countries,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (a: any, b: any) => a !== b
          );
          const worldBordersMesh = simplifyGeometryWithTurf(worldBordersMeshRaw, 0.14);

          let landD = '';
          const lakesD: string[] = [];
          const mbLakesD: string[] = [];
          let landFeats: KmlGeoFeature[] = [];
          let lakeFeats: KmlGeoFeature[] = [];
          let mbLakeFeats: KmlGeoFeature[] = [];
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let mergedFallbackLand: any = null;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let clippedSouth: any = null;
          if (southGeoms.length > 0) {
            const mergedSouth = topojson.merge(countriesTopo, southGeoms);
            clippedSouth = bboxClipWithTurf(mergedSouth, [-120, 6.5, -58, 17.7]);
          }

          if (na10mRes.ok) {
            const na10m = await na10mRes.json();
            landFeats = Array.isArray(na10m?.land)
              ? na10m.land
              : na10m?.land?.features ?? [];
            lakeFeats = Array.isArray(na10m?.lakes)
              ? na10m.lakes
              : na10m?.lakes?.features ?? [];
            mbLakeFeats = Array.isArray(na10m?.mbLakes)
              ? na10m.mbLakes
              : na10m?.mbLakes?.features ?? [];

            landD = landFeats.map((f) => pathGen(f) || '').filter(Boolean).join(' ');
            for (const f of lakeFeats) {
              const d = pathGen(f);
              if (d) lakesD.push(d);
            }
            for (const f of mbLakeFeats) {
              const d = pathGen(f);
              if (d) mbLakesD.push(d);
            }
          }

          if (!landD) {
            const mergedLandRaw = topojson.merge(countriesTopo, naGeoms);
            mergedFallbackLand = simplifyGeometryWithTurf(mergedLandRaw, 0.08);
            landD = pathGen(mergedFallbackLand) || '';
          }

          const nunaputWestGeo = createBboxPolygonWithTurf([-130, 62, -110, 76]);
          const statimcWestGeo: KmlGeoFeature = {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  [-128.0, 47.4],
                  statimcSouthExt,
                  statimcBotPt,
                  statimcTopPt,
                  statimcNorthExt,
                  [-128.0, 53.2],
                  [-128.0, 47.4],
                ],
              ],
            },
          };
          const statimcEastGeo: KmlGeoFeature = {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  statimcSouthExt,
                  [-117.0, 47.4],
                  [-117.0, 53.2],
                  statimcNorthExt,
                  statimcTopPt,
                  statimcBotPt,
                  statimcSouthExt,
                ],
              ],
            },
          };

          terrainCacheRef.current = {
            landFeats,
            lakeFeats,
            mbLakeFeats,
            mergedFallbackLand,
            clippedSouth,
            naBordersMesh,
            worldBordersMesh,
            usGeo,
            caGeo,
            nunaputWestGeo,
            statimcWestGeo,
            statimcEastGeo,
          };

          if (!cancelled) {
            setTerrainPaths({
              sphereD,
              nunaputWestClipD,
              statimcWestClipD,
              statimcEastClipD,
              landD,
              southLandD,
              usClipD: usGeo ? pathGen(usGeo) || '' : '',
              canadaClipD: caGeo ? pathGen(caGeo) || '' : '',
              countryBordersD: pathGen(naBordersMesh) || '',
            });
            setHydroPaths({ lakesD, mbLakesD });
          }
        } catch (err) {
          if (!cancelled) {
            setLoadingError(
              err instanceof Error ? err.message : 'Failed to load Natural Earth terrain.'
            );
          }
        }
      })();

      return () => {
        cancelled = true;
      };
    }, [projectionReady]);

    /** Cached pre-parsed Treaties GeoJSON */
    const getTreatiesGeo = useCallback((): Promise<AtlasFeatureCollection> => {
      if (!treatiesXmlCacheRef.current) {
        treatiesXmlCacheRef.current = fetchAtlasFeatureCollection(ATLAS_TREATIES_JSON_URL);
      }
      return treatiesXmlCacheRef.current;
    }, []);

    /** Cached official Canadian provincial/territorial borders (Natural Earth 10m CAN lines) */
    const getCanadaBordersJsonText = useCallback((): Promise<string> => {
      if (!canadaXmlCacheRef.current) {
        canadaXmlCacheRef.current = fetch(publicUrl('data/canada-provinces-lines.json')).then((r) => {
          if (!r.ok) throw new Error('Failed official Canada province lines GeoJSON');
          return r.text();
        });
      }
      return canadaXmlCacheRef.current;
    }, []);

    useEffect(() => {
      if (!projectionReady || !pathGenRef.current) return;
      let cancelled = false;
      getTreatiesGeo()
        .then((fc) => {
          if (cancelled || !pathGenRef.current) return;
          const pathGen = pathGenRef.current;
          const records: TreatyRecord[] = [];
          let foundT9: KmlGeoFeature | null = null;
          let foundT9Path = '';

          fc.features.forEach((f, idx) => {
            const d = pathGen(f);
            if (!d) return;
            const ename = String(f.properties?.ename || f.properties?.name || '').trim();
            const tagId = String(f.properties?.tagId || '').trim();
            const category = String(f.properties?.sbtp || '').trim() || 'Indigenous Treaty';
            const shortName = simplifyTreatyName(ename || `Treaty ${idx + 1}`);
            const b = featureBounds(f);
            const bboxArea = b
              ? Math.max(0, b.maxLng - b.minLng) * Math.max(0, b.maxLat - b.minLat)
              : 0;
            const labelPt =
              TREATY_LABEL_ANCHORS[tagId] ?? computePointOnFeatureWithTurf(f);

            records.push({
              id: tagId || `treaty-${idx}`,
              tagId: tagId || `treaty-${idx}`,
              ename: ename || shortName,
              shortName,
              category,
              feature: f,
              pathD: d,
              labelPt,
              bboxArea,
            });

            if (
              tagId.includes('PT0015a') ||
              /\bTreaty\s*9\b/i.test(ename)
            ) {
              foundT9 = f;
              foundT9Path = d;
            }
          });

          setTreatyRecords(records);
          onTreatiesLoaded?.(records);
          if (foundT9 && foundT9Path) {
            setTreaty9Feature(foundT9);
            setTreaty9PathD(foundT9Path);
          }
        })
        .catch(() => {
          // Non-fatal if Treaties KML is unavailable
        });
      return () => {
        cancelled = true;
      };
    }, [projectionReady, getTreatiesGeo, onTreatiesLoaded]);

    /** Lazily parse official Natural Earth Canadian provincial/territorial borders ONLY when Modern Borders is active */
    useEffect(() => {
      if (!showModernBorders || !projectionReady || canadaBordersLoadedRef.current) return;
      if (!pathGenRef.current) return;
      canadaBordersLoadedRef.current = true;

      let cancelled = false;
      getCanadaBordersJsonText()
        .then((raw) => {
          if (cancelled || !pathGenRef.current) return;
          const gj = JSON.parse(raw) as { features?: KmlGeoFeature[] };
          const ds: string[] = [];
          for (const f of gj.features ?? []) {
            const d = pathGenRef.current(f);
            if (d) ds.push(d);
          }
          setCanadaBordersD(ds);
        })
        .catch(() => {
          canadaBordersLoadedRef.current = false;
        });

      return () => {
        cancelled = true;
      };
    }, [showModernBorders, projectionReady, getCanadaBordersJsonText]);

    /** Attach smooth d3.zoom() strictly bounded to North America + the Caribbean with forgiving clickDistance(6) */
    useEffect(() => {
      if (!projectionReady || !window.d3 || !svgRef.current || !viewportRef.current) return;
      const d3 = window.d3;
      const svgSel = d3.select(svgRef.current);
      const vpSel = d3.select(viewportRef.current);
      const fillsVpSel = fillsViewportRef.current ? d3.select(fillsViewportRef.current) : null;

      const naBounds = pathGenRef.current.bounds(buildNorthAmericaScopeBoundsGeoJson());
      const padX = 220;
      const padY = 180;
      const [[ax0, ay0], [ax1, ay1]] = naBounds;

      const zoom = d3
        .zoom()
        .scaleExtent([MIN_ZOOM_K, MAX_ZOOM_K])
        .clickDistance(6)
        .translateExtent([
          [ax0 - padX, ay0 - padY],
          [ax1 + padX, ay1 + padY],
        ])
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .filter((ev: any) => {
          if (ev.target && (ev.target as HTMLElement).closest?.('[data-atlas-index]')) return false;
          if (ev.type === 'mousedown' || ev.type === 'pointerdown') {
            if (ev.button === 2 || ev.shiftKey) return false;
            if (rotateGlobeModeRef.current) return false;
            if (zoomKRef.current <= 0.72) return false;
          }
          return !ev.button;
        })
        .on('start', () => {
          isZoomInteractingRef.current = true;
          didZoomMoveRef.current = false;
          clearHoverTipNow();
        })
        .on('zoom', (ev: any) => {
          const t = ev.transform;
          const prev = liveViewTransformRef.current;
          if (t.k === prev.k && t.x === prev.x && t.y === prev.y) return;
          didZoomMoveRef.current = true;
          const tfStr = t.toString();
          vpSel.attr('transform', tfStr);
          fillsVpSel?.attr('transform', tfStr);
          zoomKRef.current = t.k;
          const nextTf = { k: t.k, x: t.x, y: t.y };
          liveViewTransformRef.current = nextTf;
          tileLayerRef.current?.redraw(nextTf, true);
          if (stateRef.current.showReserves) {
            drawReservesCanvas(nextTf);
          }
          const liveBase = selectedAnchorBaseRef.current;
          const liveCb = stateRef.current.onLiveAnchorChange;
          const wrapEl = wrapperRef.current;
          if (liveBase && liveCb && wrapEl) {
            const rect = wrapEl.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              const sliceScale = Math.max(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
              const offsetX = (rect.width - LOGICAL_W * sliceScale) / 2;
              const offsetY = (rect.height - LOGICAL_H * sliceScale) / 2;
              const pxX = offsetX + (nextTf.k * liveBase.logicalPt[0] + nextTf.x) * sliceScale;
              const pxY = offsetY + (nextTf.k * liveBase.logicalPt[1] + nextTf.y) * sliceScale;
              let textRight: number | undefined;
              let textBottom: number | undefined;
              let textTop: number | undefined;
              if (liveBase.domSel) {
                const lblEl = wrapEl.querySelector(liveBase.domSel);
                if (lblEl) {
                  const box = lblEl.getBoundingClientRect();
                  if (box.width > 0 && box.height > 0) {
                    textRight = box.right - rect.left;
                    textBottom = box.bottom - rect.top;
                    textTop = box.top - rect.top;
                  }
                }
              }
              liveCb({
                x: Math.max(24, Math.min(rect.width - 140, pxX)),
                y: Math.max(48, Math.min(rect.height - 64, pxY)),
                textRight,
                textBottom,
                textTop,
              });
            }
          }
        })
        .on('end', () => {
          isZoomInteractingRef.current = false;
          pointerDownRef.current = false;
          if (!didZoomMoveRef.current) return;
          didZoomMoveRef.current = false;
          const finalTf = liveViewTransformRef.current;
          const kChanged = Math.abs(finalTf.k - committedViewTransformRef.current.k) > 1e-4;
          committedViewTransformRef.current = finalTf;
          tileLayerRef.current?.endInteraction();
          if (stateRef.current.showReserves) {
            drawReservesCanvas(finalTf);
          }
          if (kChanged) {
            setDisplayK(finalTf.k);
            onZoomChange?.(finalTf.k);
          }
          setViewTransform(finalTf);
          restyleAllEntries();

          const pos = lastPointerClientRef.current;
          if (pos && wrapperRef.current) {
            if (stateRef.current.showReserves && handleReserveHoverAtClient(pos.x, pos.y)) {
              return;
            }
            const hit = document.elementFromPoint(pos.x, pos.y);
            if (hit instanceof SVGPathElement) {
              const trigger = hoverTriggerByElRef.current.get(hit);
              if (trigger) {
                trigger(pos.x, pos.y);
                return;
              }
            }
            if (
              !(hit instanceof Element) ||
              (!hit.closest('[data-map-label-id]') && !hit.closest('[data-capital-label-id]'))
            ) {
              scheduleMapHoverId(null);
              clearHoverTipNow();
            }
          }
        });

      svgSel.call(zoom);
      zoomBehaviorRef.current = zoom;

      return () => {
        svgSel.on('.zoom', null);
      };
    }, [
      projectionReady,
      restyleAllEntries,
      onZoomChange,
      clearHoverTipNow,
      scheduleMapHoverId,
      drawReservesCanvas,
      handleReserveHoverAtClient,
    ]);

    /** Format clean stacked hover title + small subtitle below for every country & sub-country */
    const buildHoverLabels = (
      feature: KmlGeoFeature,
      cleanedDisplay: { primary: string; script?: string; subtitle?: string } | null,
      country: CountryRecord | undefined,
      subIndex: number | undefined,
      subName: string | undefined,
      rawName: string
    ): { primary: string; script?: string; sub?: string } => {
      if (!country) {
        return {
          primary: cleanedDisplay?.primary ?? '',
          script: cleanedDisplay?.script,
          sub: cleanedDisplay?.subtitle,
        };
      }

      // Inuit Nunangat sub-regions
      if (country.id === 'fc-0') {
        const meta = getInuitRegionMeta(rawName);
        return {
          primary: meta.displayName,
          script: meta.nativeName,
          sub: meta.subtitle,
        };
      }

      // Mi'kma'ki Districts (fc-8 sub-units, e.g. Siknikt -> "Mi'kma'ki District" below)
      if (country.id === 'fc-8' && subIndex !== undefined) {
        const base = (cleanedDisplay?.primary || subName || rawName)
          .replace(/,\s*Mi['’]kma['’]ki$/i, '')
          .trim();
        return {
          primary: base,
          sub: "Mi'kma'ki District",
        };
      }

      // Wabanaki countries -> "Wabanaki Country" small and below
      if (country.macroCountry === 'Wabanaki') {
        return {
          primary: country.displayName,
          script: country.syllabics || country.nationNativeScript,
          sub: 'Wabanaki Country',
        };
      }

      // Haudenosaunee countries (fc-10 sub-units): native name on top, (English Nation) below
      if (country.id === 'fc-10' && subIndex !== undefined) {
        const base = (cleanedDisplay?.primary || subName || rawName)
          .replace(/,\s*Haudenosauneega$/i, '')
          .replace(/\s*\([^)]*\)\s*$/, '')
          .trim();
        const eng = getHaudenosauneeEnglishNation(rawName || subName || base);
        return {
          primary: base,
          sub: eng ? `(${eng})` : 'Haudenosauneega',
        };
      }

      // Lingít Aaní (fc-58 sub-kwaans, including Áa Tlein Ḵwáan -> "Lingít Aaní" below)
      if (country.id === 'fc-58' && subIndex !== undefined) {
        const base = (cleanedDisplay?.primary || subName || rawName)
          .replace(/,\s*Lingít Aaní$/i, '')
          .trim();
        return {
          primary: base,
          sub: 'Lingít Aaní',
        };
      }

      // Nuu-chah-nulth Hahoulthees (fc-38 sub-units -> "Nuučaan̓uł" below)
      if (country.id === 'fc-38' && subIndex !== undefined) {
        const base = (cleanedDisplay?.primary || subName || rawName)
          .replace(/\s*\([^)]*\)\s*$/, '')
          .trim();
        return {
          primary: base,
          sub: 'Nuučaan̓uł',
        };
      }

      // si:ɁemaɁɬ təməxʷ constituent təməxʷs (fc-30 sub-units)
      if (country.id === 'fc-30' && subIndex !== undefined) {
        const TEMEXW_META: Array<{ name: string; territory: string }> = [
          { name: 'šxʷməθkʷəy̓əmaɁɬ təməxʷ', territory: 'Musqueam Territory' },
          { name: 'səl̓ilwətaɁɬ təməxʷ', territory: 'Tsleil-Waututh Territory' },
          { name: 'sq̓ʷa:n̓ƛʼən̓aʔɬ təməxʷ', territory: 'Kwantlen Territory' },
          { name: 'sq̓ə́yc̓əyaʔɬ təməxʷ', territory: 'Katzie Territory' },
          { name: 'sc̓əwaθenaɁɬ təməxʷ', territory: 'Tsawwassen Territory' },
          { name: 'skʷikʷəƛ̓əma:ɬ təməxʷ', territory: 'Kwikwetlem Territory' },
          { name: 'sqəyqə́ytaʔɬ təməxʷ', territory: 'Qayqayt Territory' },
        ];
        const info = TEMEXW_META[subIndex];
        if (info) {
          return {
            primary: info.name,
            sub: info.territory,
          };
        }
        const base = (cleanedDisplay?.primary || subName || rawName)
          .replace(/\s*\([^)]*\)\s*$/, '')
          .trim();
        return {
          primary: base,
          sub: 'si:ɁemaɁɬ təməxʷ',
        };
      }

      // Other sub-units (Creelands, Anishinaabewaki, Oyate, Kwakwaka'wakw, etc.)
      if (subName) {
        if (country.id === 'fc-11' && subName.toLowerCase().includes('nitakinan')) {
          return {
            primary: 'Nitakinan',
            script: cleanedDisplay?.script,
            sub: 'Algonquia',
          };
        }
        const pm = subName.match(/^(.+?)\s*\(([^)]+)\)$/);
        if (pm) {
          let subLine = country.id === 'fc-78' ? `${pm[2].trim()} Territory` : `(${pm[2].trim()})`;
          if (country.id === 'fc-78') {
            if (subIndex === 1) subLine += '\nMôsoniyaskiy ᒨᓱᓂᔭᐢᑭᕀ';
            else if (subIndex === 2) subLine += '\nOmushkego Askiy ᐅᒧᐡᑫᑯ ᐊᐢᑭᕀ';
            else if (subIndex === 3) subLine += '\nMaskêkowaskiy ᒪᐢᑫᑯᐘᐢᑭᕀ';
          }
          return {
            primary: pm[1].trim(),
            script: cleanedDisplay?.script,
            sub: subLine,
          };
        }
        return {
          primary: (cleanedDisplay?.primary || subName)
            .replace(new RegExp(`,\\s*${country.displayName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'), '')
            .replace(/,\s*Kwakwa̱ka̱['’]wakw A̱wi['’]nakola$/i, '')
            .trim(),
          script: cleanedDisplay?.script,
          sub: country.displayName,
        };
      }

      // Regular country: main name on top, clean Territory/Nation subtitle below
      const TERRITORY_TOOLTIP_SUBS: Record<string, string> = {
        'fc-1': 'Naskapi Territory',
        'fc-2': 'Innu/Ilnu Territory',
        'fc-3': 'Atikamekw Territory',
        'fc-19': 'Okanagan Country',
        'fc-20': 'Shuswap Country',
        'fc-42': '(Wuikinuxv)',
        'fc-43': 'Nuxalkulmc',
        'fc-44': 'Heiltsuk Territory',
        'fc-61': 'Tagish Territory · Denendeh',
        'fc-62': 'Upper Tanana Territory · Denendeh',
        'fc-63': 'Northern Tutchone Territory · Denendeh',
        'fc-64': 'Southern Tutchone Territory · Denendeh',
        'fc-71': 'Yellowknives Territory · Denendeh',
        'fc-72': 'Denesuline Territory · Denendeh',
        'fc-80': 'Kitasoo (Gidasdzuu) & Xai’xais (X̌íx̌ís)',
      };
      if (TERRITORY_TOOLTIP_SUBS[country.id]) {
        return {
          primary: country.displayName,
          script: country.syllabics || country.nationNativeScript,
          sub: TERRITORY_TOOLTIP_SUBS[country.id],
        };
      }
      const parenSub = country.nationInParens ? `(${country.nationInParens})` : undefined;
      if (country.macroCountry === 'Denendeh' && !isTsuutina(country)) {
        return {
          primary: country.displayName,
          script: country.syllabics || country.nationNativeScript,
          sub: parenSub ? `${parenSub} · Denendeh` : 'Denendeh',
        };
      }

      return {
        primary: country.displayName,
        script: country.syllabics || country.nationNativeScript,
        sub: parenSub,
      };
    };

    /** Create interactive SVG <path> elements from pre-parsed GeoJSON FeatureCollection and mount into D3 layer groups */
    const mountFeatureCollection = useCallback(
      (
        fc: AtlasFeatureCollection,
        source: 'main' | 'doc',
        skipMatcher?: (f: KmlGeoFeature) => boolean
      ): { count: number; addedFeatures: KmlGeoFeature[] } => {
        const pathGen = pathGenRef.current;
        if (!pathGen) return { count: 0, addedFeatures: [] };

        let count = 0;
        const addedFeatures: KmlGeoFeature[] = [];
        const SVG_NS = 'http://www.w3.org/2000/svg';

        for (let i = 0; i < fc.features.length; i++) {
          const feature = fc.features[i];
          if (skipMatcher && skipMatcher(feature)) continue;
          const isLine = isLineGeometry(feature);
          if (isLine) continue;

          // Strictly crop default KML shapes to North America + Central America (Panama) + Caribbean
          const bounds = featureBounds(feature);
          if (bounds && bounds.maxLat < 7.0) continue;

          const pathD = pathGen(feature);
          if (!pathD) continue;

          const rawName = (feature.properties?.name ?? '').trim();
          const cleanedDisplay = getDisplayName(feature);
          const matched = matchFeatureToCountry(feature, stateRef.current.countries);
          const isInAlaska = Boolean(bounds && bounds.lng < -141.0);
          const isNunaput = matchesShape(feature, NUNAPUT_KEYWORDS);
          const isInuit = matchesShape(feature, INUIT_FRONT_KEYWORDS);
          const isNunavut = matchesShape(feature, ['nunavut', '#nunavut']) && !isNunaput;
          const isDenendehBorder = Boolean(
            matched?.country?.macroCountry === 'Denendeh' &&
              !isTsuutina(matched.country) &&
              matchesShape(feature, DENENDEH_BORDER_KEYWORDS)
          );
          const isExplicitAlaskaSide = matchesShape(feature, ALASKA_SIDE_KEYWORDS);
          const isExplicitCanadaSide = matchesShape(feature, CANADA_SIDE_KEYWORDS);
          const isInuitContext =
            !matched && matchesShape(feature, ['kalaallit', 'inupiat', 'inupiaq', 'greenland']);

          if (source === 'doc' && isNunaput) {
            nunaputPathDRef.current = pathD;
          }

          let kind: RenderedEntry['kind'] = 'continent-context';
          let country: CountryRecord | undefined;
          let subIndex: number | undefined;
          let subName: string | undefined;
          let hoverKey = `${source}-${i}`;
          let tooltipPrimary = cleanedDisplay?.primary ?? '';
          let tooltipScript = cleanedDisplay?.script;
          let tooltipSub: string | undefined = cleanedDisplay?.subtitle;
          let clickable = false;

          let isUsOnlyClipped = false;
          let lakotaTier: RenderedEntry['lakotaTier'];
          let nakonTier: RenderedEntry['nakonTier'];
          let kitawahTier: RenderedEntry['kitawahTier'];
          let nehiyawMax = false;
          if (
            !matched &&
            (matchesShape(feature, ALASKA_DENE_KEYWORDS) ||
              (isInAlaska && matchesShape(feature, ['dene', 'denendeh', 'athabaskan'])))
          ) {
            kind = 'alaska-dene';
            tooltipSub = 'Dene Country (Alaska)';
          } else if (!matched && isInAlaska && matchesShape(feature, ALASKA_TLINGIT_KEYWORDS)) {
            kind = 'alaska-tlingit';
            tooltipSub = 'Lingít Aaní';
          } else if (matched) {
            country = matched.country;
            subIndex = matched.subIndex;
            subName = matched.subName;
            clickable = true;

            const lbl = buildHoverLabels(feature, cleanedDisplay, country, subIndex, subName, rawName);
            tooltipPrimary = lbl.primary;
            tooltipScript = country.id === 'fc-12' ? undefined : lbl.script;
            tooltipSub = lbl.sub;

            const normalizedRaw = normalizeShapeText(rawName);
            const subHoverKey = subIndex !== undefined ? `${country.id}-sub-${subIndex}` : country.id;

            if (country.id === 'fc-0') {
              kind = 'inuit-sub';
              const meta = getInuitRegionMeta(rawName);
              subIndex = meta.index;
              hoverKey = `fc-0-sub-${meta.index}`;
            } else if (
              country.id === 'fc-38' &&
              source === 'doc' &&
              subIndex === undefined
            ) {
              kind = 'nuu-default';
              hoverKey = country.id;
            } else if ((country.id === 'fc-5' || country.id === 'fc-9') && source === 'main') {
              kind = 'wabanaki-default';
              hoverKey = country.id;
            } else if ((country.id === 'fc-5' || country.id === 'fc-9') && source === 'doc') {
              kind = 'wabanaki-expanded';
              hoverKey = country.id;
            } else if (country.id === 'fc-13' && subIndex === 1) {
              // Lakota 3-tier sizing: medium default & Oyate spotlight; small when non-Canada & another country spotlighted; max on hover
              if (source === 'main' || normalizedRaw.includes('small')) {
                lakotaTier = 'small';
                kind = 'bc-default';
              } else if (normalizedRaw.includes('max')) {
                lakotaTier = 'max';
                kind = 'bc-expanded';
              } else {
                lakotaTier = 'medium';
                kind = 'bc-default';
              }
              hoverKey = subHoverKey;
            } else if (country.id === 'fc-13' && subIndex === 2) {
              // Nakón 3-tier sizing: medium default (borders Yellowstone to Hysham/Sanders/Finch MT) & Oyate spotlight;
              // small puzzle when another non-Oyate country is spotlighted; max on hover.
              if (source === 'main' || normalizedRaw.includes('small')) {
                nakonTier = 'small';
                kind = 'bc-default';
              } else if (normalizedRaw.includes('max')) {
                nakonTier = 'max';
                kind = 'bc-expanded';
              } else {
                nakonTier = 'medium';
                kind = 'bc-default';
              }
              hoverKey = subHoverKey;
            } else if (country.id === 'fc-13' && source === 'doc') {
              kind = 'bc-expanded';
              hoverKey = subHoverKey;
            } else if (country.id === 'fc-14' && subIndex === undefined) {
              if (source === 'doc') {
                if (bounds && bounds.maxLat < 53.0) {
                  kitawahTier = 'mid';
                  kind = 'bc-default';
                } else {
                  kitawahTier = 'max';
                  kind = 'bc-expanded';
                }
              } else {
                kitawahTier = 'default';
                kind = 'bc-default';
              }
              hoverKey = subHoverKey;
            } else if (country.id === 'fc-78' && subIndex === 5 && source === 'doc') {
              nehiyawMax = true;
              kind = 'bc-expanded';
              hoverKey = subHoverKey;
            } else if (BC_COMPACT_EXPANDED_IDS.has(country.id) && source === 'main') {
              if ((country.id === 'fc-13' || country.id === 'fc-30') && subIndex === undefined) {
                kind = 'bc-expanded';
              } else {
                kind = 'bc-default';
              }
              hoverKey = subHoverKey;
            } else if (BC_COMPACT_EXPANDED_IDS.has(country.id) && source === 'doc') {
              kind = 'bc-expanded';
              hoverKey = subHoverKey;
            } else {
              kind = 'country';
              hoverKey = subHoverKey;
            }
          } else {
            kind = 'continent-context';
          }

          const parentGroup =
            kind === 'continent-context'
              ? contextGroupRef.current
              : kind === 'alaska-dene' || kind === 'alaska-tlingit'
              ? alaskaGroupRef.current
              : countriesGroupRef.current;

          if (!parentGroup) continue;

          const pathEl = document.createElementNS(SVG_NS, 'path');
          pathEl.setAttribute('d', pathD);
          pathEl.setAttribute('data-hover-key', hoverKey);
          pathEl.setAttribute('stroke', 'none');
          pathEl.setAttribute('stroke-linejoin', 'round');
          pathEl.setAttribute('stroke-linecap', 'round');
          if (isUsOnlyClipped) {
            pathEl.setAttribute('clip-path', 'url(#ee-us-clip-hit)');
          }
          if (clickable) {
            pathEl.style.cursor = 'pointer';
          }

          const cachedBaseDisplay = cleanedDisplay;
          const emitTipAtClient = (clientX: number, clientY: number, ev?: MouseEvent) => {
            if (!cachedBaseDisplay) {
              clearHoverTipNow();
              return;
            }
            const pt = getContainerPointFromClient(clientX, clientY);
            const st = stateRef.current;
            const sendTip = (
              rawTitle: string,
              rawScript?: string,
              rawSub?: string,
              cRec?: CountryRecord,
              sName?: string,
              mKey?: MacroConfederacyKey
            ) => {
              const fmt = formatDisplayByMode({
                primary: rawTitle,
                script: rawScript,
                subtitle: rawSub,
                country: cRec,
                subName: sName,
                macroKey: mKey,
                mode: st.labelMode,
              });
              const htNations =
                st.labelMode === 'english'
                  ? undefined
                  : getHandTalkNationsForEntity(cRec?.id, sName) ?? undefined;
              st.onHoverTip({
                title: fmt.title,
                script: fmt.script,
                subtitle: fmt.subtitle,
                handTalkNations: htNations,
                x: pt.x,
                y: pt.y,
              });
            };

            if (kind === 'alaska-dene' && !st.splitSet.has('Denendeh')) {
              sendTip('Denendeh', 'ᑌᓀᐣᑌᐧ', '(Dene)', undefined, undefined, 'Denendeh');
              return;
            }
            if (country?.id === 'fc-0' && !st.splitSet.has('fc-0')) {
              sendTip('Inuit Nunangat', 'ᐃᓄᐃᑦ ᓄᓇᖓᑦ', '(Inuit)', country);
              return;
            }
            if (
              country &&
              country.macroCountry === 'Denendeh' &&
              !isTsuutina(country) &&
              !st.splitSet.has('Denendeh')
            ) {
              sendTip('Denendeh', 'ᑌᓀᐣᑌᐧ', '(Dene)', undefined, undefined, 'Denendeh');
              return;
            }
            if (
              country &&
              country.macroCountry === 'Wabanaki' &&
              !st.splitSet.has('Wabanaki')
            ) {
              sendTip(
                'Wabanaki Confederacy',
                'Waponahkiyik',
                '(Dawnland)',
                undefined,
                undefined,
                'Wabanaki'
              );
              return;
            }

            // Epekwitk aq Piktuk dynamic split hover: PEI (north) vs Nova Scotia mainland (south)
            if (
              country?.id === 'fc-8' &&
              (subName?.toLowerCase().includes('epekwitk') ||
                tooltipPrimary.toLowerCase().includes('epekwitk'))
            ) {
              let isPei = false;
              try {
                if (window.d3 && svgRef.current && projectionRef.current) {
                  let sx: number;
                  let sy: number;
                  if (ev) {
                    [sx, sy] = window.d3.pointer(ev, svgRef.current);
                  } else {
                    const rect = svgRef.current.getBoundingClientRect();
                    const sliceScale = Math.max(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
                    const offX = (rect.width - LOGICAL_W * sliceScale) / 2;
                    const offY = (rect.height - LOGICAL_H * sliceScale) / 2;
                    sx = (clientX - rect.left - offX) / sliceScale;
                    sy = (clientY - rect.top - offY) / sliceScale;
                  }
                  const tr = window.d3.zoomTransform(svgRef.current);
                  const [gx, gy] = tr.invert([sx, sy]);
                  const geo = projectionRef.current.invert?.([gx, gy]) as [number, number] | null;
                  if (geo && Number.isFinite(geo[1])) {
                    isPei = geo[1] >= 45.925;
                  }
                }
              } catch {
                // fallback to default title
              }
              sendTip(
                isPei ? 'Epekwitk (aq Piktuk)' : '(Epekwitk aq) Piktuk',
                undefined,
                "Mi'kma'ki District",
                country,
                subName
              );
              return;
            }

            if (country && subIndex !== undefined && !st.splitSet.has(country.id)) {
              sendTip(
                country.id === 'fc-78' ? 'Cree lands' : noBreakNuu(country.displayName),
                country.id === 'fc-12'
                  ? undefined
                  : country.syllabics || country.nationNativeScript,
                country.id === 'fc-78'
                  ? 'Territories of the various Cree Nations'
                  : country.macroCountry === 'Wabanaki'
                  ? 'Wabanaki Country'
                  : country.nationInParens
                  ? `(${country.nationInParens})`
                  : undefined,
                country
              );
              return;
            }
            const finalTitle = tooltipPrimary || cachedBaseDisplay.primary;
            if (!finalTitle) {
              clearHoverTipNow();
              return;
            }
            sendTip(
              noBreakNuu(finalTitle),
              country?.id === 'fc-12' ? undefined : tooltipScript ?? cachedBaseDisplay.script,
              tooltipSub ?? cachedBaseDisplay.subtitle,
              country,
              subName
            );
          };

          const resolveHoverId = (): string => {
            const st = stateRef.current;
            if (kind === 'alaska-dene' && !st.splitSet.has('Denendeh')) {
              return 'macro-Denendeh';
            }
            if (country?.id === 'fc-0') {
              return st.splitSet.has('fc-0') ? hoverKey : 'fc-0';
            }
            if (
              country &&
              country.macroCountry === 'Denendeh' &&
              !isTsuutina(country) &&
              !st.splitSet.has('Denendeh')
            ) {
              return 'macro-Denendeh';
            }
            if (
              country &&
              country.macroCountry === 'Wabanaki' &&
              !st.splitSet.has('Wabanaki')
            ) {
              return 'macro-Wabanaki';
            }
            if (country && subIndex !== undefined && !st.splitSet.has(country.id)) {
              return country.id;
            }
            return hoverKey;
          };

          const getOverlapStackAtClient = (cx: number, cy: number): SVGPathElement[] => {
            if (typeof document === 'undefined' || typeof document.elementsFromPoint !== 'function') {
              return [];
            }
            const els = document.elementsFromPoint(cx, cy);
            const stack: SVGPathElement[] = [];
            for (const node of els) {
              if (node instanceof SVGPathElement && hoverMetaByElRef.current.has(node)) {
                if (node.getAttribute('pointer-events') === 'none') continue;
                if (
                  node.getAttribute('visibility') === 'hidden' ||
                  node.getAttribute('display') === 'none'
                ) {
                  continue;
                }
                stack.push(node);
              }
            }
            return stack;
          };

          const resolveOverlapWinner = (
            fallbackEl: SVGPathElement,
            cx: number,
            cy: number
          ): SVGPathElement => {
            const stack = getOverlapStackAtClient(cx, cy);
            if (stack.length === 0) {
              lastOverlapWinnerRef.current = { el: fallbackEl, hoverKey };
              return fallbackEl;
            }
            const topEl = stack[0];
            const topMeta = hoverMetaByElRef.current.get(topEl);
            const prev = lastOverlapWinnerRef.current;
            if (prev && stack.includes(prev.el)) {
              const prevMeta = hoverMetaByElRef.current.get(prev.el);
              if (topMeta?.isNunaput && !prevMeta?.isNunaput) {
                lastOverlapWinnerRef.current = { el: topEl, hoverKey: topMeta.hoverKey };
                return topEl;
              }
              // Tiny Tsuut'ina Nìsk’ā (fc-15) always takes hover priority when entered from Stoney/Blackfoot/Ktunaxa
              if (topMeta?.isTsuutina && !prevMeta?.isTsuutina) {
                lastOverlapWinnerRef.current = { el: topEl, hoverKey: topMeta.hoverKey };
                return topEl;
              }
              return prev.el;
            }
            if (topMeta) {
              lastOverlapWinnerRef.current = { el: topEl, hoverKey: topMeta.hoverKey };
            }
            return topEl;
          };

          const triggerClick = (cx: number, cy: number, ev: MouseEvent) => {
            if (stateRef.current.showReserves) {
              const resHit = hitTestReserveAtClient(cx, cy);
              if (resHit) {
                ev.stopPropagation();
                stateRef.current.onSelectReserve?.(resHit.record, true);
                return;
              }
            }
            if (!clickable || !country) {
              ev.stopPropagation();
              stateRef.current.onOceanDeselect();
              return;
            }
            ev.stopPropagation();
            const st = stateRef.current;

            // Macro-country drill-down (Denendeh / Wabanaki) — NO forced camera zoom!
            if (
              country.macroCountry === 'Denendeh' &&
              !isTsuutina(country) &&
              !st.splitSet.has('Denendeh')
            ) {
              st.onSelectMacro('Denendeh', false);
              st.onEnsureSplit('Denendeh');
              return;
            }
            if (country.macroCountry === 'Wabanaki' && !st.splitSet.has('Wabanaki')) {
              st.onSelectMacro('Wabanaki', false);
              st.onEnsureSplit('Wabanaki');
              return;
            }

            // Parent country with constituent sub-territories — NO forced camera zoom!
            const hasSubs = Boolean(
              (country.subGeoms && country.subGeoms.length > 0) ||
                country.id === 'fc-14' ||
                country.id === 'fc-30' ||
                country.id === 'fc-57'
            );
            if (hasSubs && !st.splitSet.has(country.id)) {
              st.onSelectCountry(country, false);
              st.onEnsureSplit(country.id);
              return;
            }

            // Clicking the westward Haldimand tract / Iroquoia backdrop while split reunites into Iroquoia
            if (
              country.id === 'fc-10' &&
              kind === 'bc-expanded' &&
              subIndex === undefined &&
              st.splitSet.has('fc-10')
            ) {
              st.onToggleSplit('fc-10');
              st.onSelectCountry(country, false);
              return;
            }

            // Already split -> single-click shape selects constituent sub-territory & pulls up pill
            if (!isUsOnlyClipped && subIndex !== undefined && st.splitSet.has(country.id)) {
              const resolvedSub = country.subGeoms?.[subIndex] ?? {
                name: subName || tooltipPrimary || country.displayName,
                d: pathD,
                cx: bounds?.lng ?? country.cx,
                cy: bounds?.lat ?? country.cy,
              };
              st.onSelectSub(country, resolvedSub, subIndex + 1, false);
              return;
            }

            st.onSelectCountry(country, false);
          };

          hoverMetaByElRef.current.set(pathEl, {
            hoverKey,
            isNunaput,
            isTsuutina: country?.id === 'fc-15',
            resolveHoverId,
            emitTip: emitTipAtClient,
            triggerClick,
          });

          hoverTriggerByElRef.current.set(pathEl, (cx, cy) => {
            const winnerEl = resolveOverlapWinner(pathEl, cx, cy);
            const winnerMeta = hoverMetaByElRef.current.get(winnerEl);
            if (winnerMeta) {
              scheduleMapHoverId(winnerMeta.resolveHoverId());
              winnerMeta.emitTip(cx, cy);
            } else {
              scheduleMapHoverId(resolveHoverId());
              emitTipAtClient(cx, cy);
            }
          });

          pathEl.addEventListener('pointerdown', () => {
            pointerDownRef.current = true;
          });

          pathEl.addEventListener('mouseenter', (ev) => {
            if (stateRef.current.showReserves && handleReserveHoverAtClient(ev.clientX, ev.clientY)) {
              lastOverlapWinnerRef.current = null;
              scheduleMapHoverId(null);
              return;
            }
            const winnerEl = resolveOverlapWinner(pathEl, ev.clientX, ev.clientY);
            const winnerMeta = hoverMetaByElRef.current.get(winnerEl);
            const cx = ev.clientX;
            const cy = ev.clientY;
            if (winnerMeta) {
              scheduleMapHoverId(winnerMeta.resolveHoverId());
              scheduleTipTask(() => winnerMeta.emitTip(cx, cy, ev));
            } else {
              scheduleMapHoverId(resolveHoverId());
              scheduleTipTask(() => emitTipAtClient(cx, cy, ev));
            }
          });

          pathEl.addEventListener('mousemove', (ev) => {
            if (pointerDownRef.current) return;
            const cx = ev.clientX;
            const cy = ev.clientY;
            if (stateRef.current.showReserves && handleReserveHoverAtClient(cx, cy)) {
              lastOverlapWinnerRef.current = null;
              scheduleMapHoverId(null);
              return;
            }
            const winnerEl = resolveOverlapWinner(pathEl, cx, cy);
            const winnerMeta = hoverMetaByElRef.current.get(winnerEl);
            if (winnerMeta) {
              scheduleMapHoverId(winnerMeta.resolveHoverId());
              scheduleTipTask(() => winnerMeta.emitTip(cx, cy, ev));
            } else {
              scheduleMapHoverId(resolveHoverId());
              scheduleTipTask(() => emitTipAtClient(cx, cy, ev));
            }
          });

          pathEl.addEventListener('mouseout', (ev) => {
            const rel = ev.relatedTarget as Element | null;
            if (
              rel &&
              (rel.getAttribute?.('data-hover-key') === hoverKey ||
                (rel instanceof SVGPathElement && hoverMetaByElRef.current.has(rel)))
            ) {
              return;
            }
            const stack = getOverlapStackAtClient(ev.clientX, ev.clientY);
            const prev = lastOverlapWinnerRef.current;
            if (prev && stack.includes(prev.el)) {
              return;
            }
            lastOverlapWinnerRef.current = null;
            scheduleMapHoverId(null);
            clearHoverTipNow();
          });

          pathEl.addEventListener('click', (ev) => {
            pointerDownRef.current = false;
            clearHoverTipNow();
            const winnerEl = resolveOverlapWinner(pathEl, ev.clientX, ev.clientY);
            const winnerMeta = hoverMetaByElRef.current.get(winnerEl);
            if (winnerMeta) {
              winnerMeta.triggerClick(ev.clientX, ev.clientY, ev);
            } else {
              triggerClick(ev.clientX, ev.clientY, ev);
            }
          });

          // Mount US-only clipped extensions FIRST inside parentGroup so Canadian sub-polygons sit cleanly atop them!
          if (isUsOnlyClipped && parentGroup.firstChild) {
            parentGroup.insertBefore(pathEl, parentGroup.firstChild);
          } else {
            parentGroup.appendChild(pathEl);
          }

          const bboxArea = bounds
            ? Math.max(0, bounds.maxLng - bounds.minLng) * Math.max(0, bounds.maxLat - bounds.minLat)
            : 0;

          entriesRef.current.push({
            id: `e-${entrySeqRef.current++}`,
            feature,
            pathD,
            isLine,
            kind,
            country,
            subIndex,
            subName,
            isUsOnlyClipped,
            lakotaTier,
            nakonTier,
            kitawahTier,
            nehiyawMax,
            isNunaput,
            isDenendehBorder,
            isExplicitAlaskaSide,
            isExplicitCanadaSide,
            isInuit,
            isNunavut,
            isInuitContext,
            hoverKey,
            tooltipPrimary,
            tooltipScript,
            tooltipSub,
            bboxArea,
            clickable,
            el: pathEl,
          });
          addedFeatures.push(feature);
          count++;
        }

        return { count, addedFeatures };
      },
      [getContainerPointFromClient, clearHoverTipNow, scheduleTipTask, scheduleMapHoverId]
    );

    const [rawKmlsReady, setRawKmlsReady] = useState(false);

    /** Auto-load pre-parsed local GeoJSON territory files for fast startup */
    useEffect(() => {
      if (!projectionReady || rawKmlsReady) return;
      let cancelled = false;
      (async () => {
        try {
          const [mainFc, docFc, wabanakiDocFc, inuitFc] = await Promise.all([
            fetchAtlasFeatureCollection(ATLAS_COUNTRIES_JSON_URL),
            fetchAtlasFeatureCollection(ATLAS_TERRITORIES_JSON_URL),
            fetchAtlasFeatureCollection(ATLAS_WABANAKI_JSON_URL),
            fetchAtlasFeatureCollection(ATLAS_REGIONS_JSON_URL),
          ]);
          if (cancelled) return;
          rawKmlsRef.current = { mainFc, docFc, wabanakiDocFc, inuitFc };
          setRawKmlsReady(true);
        } catch (err) {
          if (!cancelled) {
            setLoadingError(err instanceof Error ? err.message : 'Failed to load atlas data.');
          }
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [projectionReady, rawKmlsReady]);

    /** Mount atlas layers through Orthographic projection */
    useEffect(() => {
      if (!projectionReady || !rawKmlsReady || !rawKmlsRef.current) return;
      const { mainFc, docFc, wabanakiDocFc, inuitFc } = rawKmlsRef.current;

      entriesRef.current = [];
      entrySeqRef.current = 0;
      layerPoolRef.current = new WeakMap();
      [
        contextGroupRef.current,
        inuitContextHintGroupRef.current,
        alaskaGroupRef.current,
        countriesGroupRef.current,
        visualDimmedGroupRef.current,
        visualSiblingGroupRef.current,
        visualFuzzyUnifiedGroupRef.current,
        visualNdakimenanGroupRef.current,
        visualNionFuzzyRef.current,
        visualNitaskinanFuzzyRef.current,
        visualExactCoastGroupRef.current,
        visualStatimcSharpGroupRef.current,
        visualStatimcBlurGroupRef.current,
        visualActiveGroupRef.current,
        inuitSharpFullGroupRef.current,
        inuitSharpActiveGroupRef.current,
        nunaputWashGroupRef.current,
        nunaputActiveWashGroupRef.current,
        usLightRestGroupRef.current,
        usLightActiveGroupRef.current,
        denendehAlaskaGroupRef.current,
      ].forEach((g) => {
        if (g) g.innerHTML = '';
      });

      // 1. Load Territories (full hover extents, mid+max Kitáwahsinnoon, medium Nakón Mąkóce & Lakȟóta Makóce, maximal Nuhenéé, N’dakimenan, & faint Nunaput)
      const oldInuitKws = ['inuvialuit', 'nunakput', 'nunavut', 'nunavik', 'nunatsiavut'];
      const docSkipKws = [
        '[under construction]',
        'stats',
        'chontalpa',
      ];
      // Extract historic Wendake Ęhen (Old Huronia) separately so it appears ONLY when Nionwentsïo (fc-4) is spotlighted
      const pathGenForSpecial = pathGenRef.current;
      const wendakeFeat = docFc.features.find((f) => {
        const nn = normalizeShapeText(f.properties?.name);
        return nn.includes('wendake') && nn.includes('ehen');
      });
      if (wendakeFeat && pathGenForSpecial) {
        setWendakeEhenFeature(wendakeFeat);
        setWendakeEhenPathD(pathGenForSpecial(wendakeFeat) ?? '');
        const wc = pathGenForSpecial.centroid(wendakeFeat) as [number, number];
        if (wc && Number.isFinite(wc[0]) && Number.isFinite(wc[1])) {
          setWendakeEhenCenter(wc);
        }
      } else {
        setWendakeEhenFeature(null);
        setWendakeEhenPathD('');
        setWendakeEhenCenter(null);
      }

      mountFeatureCollection(docFc, 'doc', (f) => {
        const normName = normalizeShapeText(f.properties?.name);
        // Historic Wendake Ęhen is rendered exclusively as a faded spotlight overlay with Nionwentsïo
        if (normName.includes('wendake') && normName.includes('ehen')) return true;
        // Remove the standalone medium 'Denendeh' shape covering much of the NWT
        if (normName === 'denendeh') return true;
        // Skip duplicate small Lakȟóta from Territories (already loaded from Countries); keep medium & max
        if (normName.includes('lakhota makoce') && normName.includes('small')) return true;
        // Skip duplicate small nêhiyâwaskiy from Territories (already loaded from Countries); keep max
        if (normName.includes('nehiyawaskiy')) {
          const b = featureBounds(f);
          if (b && b.minLat >= 49.0) return true;
        }
        // Keep only the NEW medium Nakón Mąkóce (extends south to ~46.28°N along the Yellowstone River); skip old 47.46°N copy
        if (normName === 'nakon makoce') {
          const b = featureBounds(f);
          if (b && b.minLat >= 47.0) return true;
        }
        return (
          matchesShape(f, docSkipKws) ||
          (matchesShape(f, oldInuitKws) && !matchesShape(f, NUNAPUT_KEYWORDS))
        );
      });

      // 2. Load expanded N'dakina & Wolastokuk shapes
      mountFeatureCollection(
        wabanakiDocFc,
        'doc',
        (f) => !matchesShape(f, ['n dakina', 'ndakina', 'wolastokuk'])
      );

      // 3. Load the 4 proper Inuit regions (Inuvialuit / Nunavut / Nunavik / Nunatsiavut)
      mountFeatureCollection(inuitFc, 'doc');

      const nunavutAndNunakputPaths = entriesRef.current
        .filter(
          (en) =>
            en.country?.id === 'fc-0' &&
            !en.isNunaput &&
            (en.subIndex === 0 || en.subIndex === 2) &&
            en.pathD
        )
        .map((en) => en.pathD)
        .join(' ');
      setNunavutNunakputClipD(nunavutAndNunakputPaths);

      // 4. Load Countries as the clean non-overlapping "puzzle view"
      const supersededKws = [...INUIT_FRONT_KEYWORDS, 'nuhenene'];
      mountFeatureCollection(mainFc, 'main', (f) => matchesShape(f, supersededKws));

      const expandedKeys = new Set<string>();
      for (const en of entriesRef.current) {
        if (en.kind === 'bc-expanded') {
          expandedKeys.add(en.hoverKey);
          if (en.subIndex === undefined && en.country) {
            expandedKeys.add(en.country.id);
          }
        }
      }
      hasExpandedKeysRef.current = expandedKeys;

      // Sort interactive DOM paths in countriesGroupRef by descending geographic bbox area
      if (countriesGroupRef.current) {
        const countryEntries = entriesRef.current
          .filter((en) => en.el && en.el.parentNode === countriesGroupRef.current)
          .sort((a, b) => b.bboxArea - a.bboxArea);
        for (const en of countryEntries) {
          if (en.el) countriesGroupRef.current.appendChild(en.el);
        }
      }

      setKmlLoaded(true);
      restyleAllEntries();
    }, [projectionReady, rawKmlsReady, mountFeatureCollection, restyleAllEntries]);

    /** Re-style immediately whenever selection, hover, language filter, split state, or toggles change */
    useEffect(() => {
      if (!projectionReady) return;
      restyleAllEntries();
    }, [
      projectionReady,
      selectedCountryId,
      selectedMacro,
      selectedSub,
      selectedLanguageGroup,
      hoveredId,
      splitSet,
      showIndigenousCountries,
      colorOverrides,
      canadaOnly,
      showModernBorders,
      showDottedLines,
      restyleAllEntries,
    ]);

    /** Lazy-fetch Canada Aboriginal Lands TopoJSON once when Reserves is first toggled ON, then cache projected Path2Ds */
    useEffect(() => {
      if (!showReserves || !projectionReady || !kmlLoaded || !pathGenRef.current) return;
      if (reservesBuiltRef.current) {
        drawReservesCanvas();
        return;
      }
      if (reservesFetchingRef.current) return;

      let cancelled = false;
      reservesFetchingRef.current = true;
      stateRef.current.onReservesLoadingChange?.(true);

      fetchAndCacheReserves()
        .then((unpacked) => {
          if (cancelled || !pathGenRef.current) return;
          const pathGen = pathGenRef.current;
          const countriesNow = stateRef.current.countries;

          // Build spatial targets once from loaded KML entries for point-in-polygon + overlap detection
          const spatialTargets: SpatialCountryTarget[] = [];
          for (const en of entriesRef.current) {
            if (
              !en.country ||
              en.isUsOnlyClipped ||
              en.kind === 'continent-context' ||
              en.kind === 'alaska-dene' ||
              en.kind === 'alaska-tlingit' ||
              en.kind === 'wabanaki-default' ||
              en.isNunaput
            ) {
              continue;
            }
            const b = featureBounds(en.feature);
            if (!b) continue;
            spatialTargets.push({
              country: en.country,
              feature: en.feature,
              bbox: [b.minLng, b.minLat, b.maxLng, b.maxLat],
              centroid: [(b.minLng + b.maxLng) / 2, (b.minLat + b.maxLat) / 2],
              areaDeg: en.bboxArea,
            });
          }

          const built: ReserveCanvasEntry[] = [];
          const d3Ref = window.d3;
          for (let i = 0; i < unpacked.length; i++) {
            const item = unpacked[i];
            if (d3Ref?.geoArea && d3Ref.geoArea(item.feature) > Math.PI * 2) {
              const g = item.feature.geometry;
              if (g?.type === 'Polygon' && Array.isArray(g.coordinates)) {
                (g.coordinates as unknown[][]).forEach((ring) => ring.reverse());
              } else if (g?.type === 'MultiPolygon' && Array.isArray(g.coordinates)) {
                (g.coordinates as unknown[][][]).forEach((poly) =>
                  poly.forEach((ring) => ring.reverse())
                );
              }
            }
            const dStr = pathGen(item.feature);
            if (!dStr) continue;
            let minX = 0;
            let minY = 0;
            let maxX = 0;
            let maxY = 0;
            try {
              const [[bx0, by0], [bx1, by1]] = pathGen.bounds(item.feature);
              if (
                !Number.isFinite(bx0) ||
                !Number.isFinite(by0) ||
                !Number.isFinite(bx1) ||
                !Number.isFinite(by1)
              ) {
                continue;
              }
              minX = bx0;
              minY = by0;
              maxX = bx1;
              maxY = by1;
            } catch {
              continue;
            }
            const record = resolveReserveNation(item, i, countriesNow, spatialTargets);
            built.push({
              record,
              path2d: new Path2D(dStr),
              minX,
              minY,
              maxX,
              maxY,
              bboxAreaLogical: Math.max(0, maxX - minX) * Math.max(0, maxY - minY),
            });
          }

          // Draw largest first -> smallest last so small Indian Reserves render cleanly over larger Land Claims
          reservesDrawOrderRef.current = [...built].sort(
            (a, b) => b.bboxAreaLogical - a.bboxAreaLogical
          );
          // Hit-test smallest first -> largest last so clicking small parcels wins over larger overlapping claims
          reservesHitOrderRef.current = [...built].sort(
            (a, b) => a.bboxAreaLogical - b.bboxAreaLogical
          );
          reservesBuiltRef.current = true;
          reservesFetchingRef.current = false;
          stateRef.current.onReservesLoadingChange?.(false);
          setReservesReady(true);
          drawReservesCanvas();
        })
        .catch((err) => {
          reservesFetchingRef.current = false;
          stateRef.current.onReservesLoadingChange?.(false);
          if (!cancelled) {
            setLoadingError(
              err instanceof Error ? err.message : 'Failed to load Canada Aboriginal Lands.'
            );
          }
        });

      return () => {
        cancelled = true;
      };
    }, [showReserves, projectionReady, kmlLoaded, drawReservesCanvas]);

    /** Re-draw Reserves canvas whenever styling inputs, container size, or toggle change */
    useEffect(() => {
      if (!showReserves) {
        setHoveredReserveId(null);
      }
      drawReservesCanvas();
    }, [
      showReserves,
      reservesReady,
      showIndigenousCountries,
      selectedCountryId,
      selectedMacro,
      selectedLanguageGroup,
      selectedReserveId,
      colorOverrides,
      viewTransform,
      drawReservesCanvas,
      setHoveredReserveId,
    ]);

    useEffect(() => {
      const wrapper = wrapperRef.current;
      if (!wrapper || typeof ResizeObserver === 'undefined') return;
      const obs = new ResizeObserver(() => {
        drawReservesCanvas();
      });
      obs.observe(wrapper);
      return () => obs.disconnect();
    }, [drawReservesCanvas]);

    /** Project haloed on-map labels + lowest-priority non-overlapping capitals + treaty labels via Orthographic */
    const { projectedMapLabels, projectedCapitals, projectedTreatyLabels } = useMemo(() => {
      if (!projectionReady || !projectionRef.current) {
        return { projectedMapLabels: [], projectedCapitals: [], projectedTreatyLabels: [] };
      }
      const proj = projectionRef.current;

      interface MapLabelSpec {
        id: string;
        primary: string;
        subtitleLine?: string;
        line2?: string;
        isDeneNoWrap?: boolean;
        forceTwoLines?: boolean;
        isNotBold?: boolean;
        isItalic?: boolean;
        lon: number;
        lat: number;
        tier: 'major' | 'mid' | 'sub';
        priority: number;
        minK: number;
        requireSplitKey?: string;
        requireSplitKeys?: string[];
        revealZoomK?: number;
        action:
          | { type: 'macro'; key: MacroConfederacyKey }
          | { type: 'parent'; countryId: string }
          | { type: 'country'; countryId: string }
          | { type: 'sub'; parentId: string; subIndex: number }
          | { type: 'treaty9' }
          | { type: 'haida-toggle' };
      }

      const specs: MapLabelSpec[] = [
        // Persistent macro-country & major labels (click toggles split/reform without camera jump!)
        {
          id: 'lbl-inuit',
          primary: 'Inuit Nunangat',
          line2: 'ᐃᓄᐃᑦ ᓄᓇᖓᑦ',
          lon: -86.5,
          lat: 69.2,
          tier: 'major',
          priority: 100,
          minK: 0.5,
          action: { type: 'parent', countryId: 'fc-0' },
        },
        {
          id: 'lbl-denendeh',
          primary: 'Denendeh',
          line2: 'ᑌᓀᐣᑌᐧ',
          isDeneNoWrap: true,
          isNotBold: true,
          lon: -124.2,
          lat: 63.4,
          tier: 'major',
          priority: 100,
          minK: 0.5,
          action: { type: 'macro', key: 'Denendeh' },
        },
        // Creelands macro label just off coast into Hudson Bay (macro 'major' size, italic & non-bold, NO line2!)
        {
          id: 'lbl-creelands',
          primary: 'Creelands',
          isNotBold: true,
          isItalic: true,
          lon: -85.0,
          lat: 56.4,
          tier: 'major',
          priority: 95,
          minK: 0.5,
          action: { type: 'parent', countryId: 'fc-78' },
        },
        // Individual Cree Countries (shown when Creelands is split OR zoomed in)
        {
          id: 'lbl-eeyou',
          primary: 'Eeyou Istchee',
          subtitleLine: 'East Cree Territory',
          line2: 'ᐄᔫ ᐊᔅᒌ',
          lon: -75.2,
          lat: 52.0,
          tier: 'mid',
          priority: 78,
          minK: 0.5,
          requireSplitKey: 'fc-78',
          revealZoomK: 1.45,
          action: { type: 'sub', parentId: 'fc-78', subIndex: 0 },
        },
        {
          id: 'lbl-ililiwaskiy',
          primary: 'Ililiwaskī',
          subtitleLine: 'Moose Cree Territory',
          line2: 'ᐃᓕᓕᐗᔅᑭᔾ',
          lon: -81.5,
          lat: 50.8,
          tier: 'mid',
          priority: 72,
          minK: 0.5,
          requireSplitKey: 'fc-78',
          revealZoomK: 1.45,
          action: { type: 'sub', parentId: 'fc-78', subIndex: 1 },
        },
        {
          id: 'lbl-ininiwaskiy',
          primary: 'Ininiwaskī',
          subtitleLine: 'E Swampy Cree Terr.',
          line2: 'ᐃᓂᓂᐗᔅᑭᔾ',
          lon: -85.7,
          lat: 54.5,
          tier: 'mid',
          priority: 74,
          minK: 0.5,
          requireSplitKey: 'fc-78',
          revealZoomK: 1.45,
          action: { type: 'sub', parentId: 'fc-78', subIndex: 2 },
        },
        {
          id: 'lbl-nehinawaskiy',
          primary: 'Nêhinawaskiy',
          subtitleLine: 'W Swampy Cree Terr.',
          line2: 'ᓀᐦᐃᓇᐘᐢᑭᐩ',
          lon: -95.5,
          lat: 56.5,
          tier: 'mid',
          priority: 74,
          minK: 0.5,
          requireSplitKey: 'fc-78',
          revealZoomK: 1.45,
          action: { type: 'sub', parentId: 'fc-78', subIndex: 3 },
        },
        {
          id: 'lbl-nihithawiaskiy',
          primary: 'Nīhithawaskiy',
          subtitleLine: 'Woods Cree Territory',
          line2: 'ᓃᐦᐃᖬᐗᐢᑭᐩ',
          lon: -103.6,
          lat: 56.6,
          tier: 'mid',
          priority: 66,
          minK: 0.5,
          requireSplitKey: 'fc-78',
          revealZoomK: 1.45,
          action: { type: 'sub', parentId: 'fc-78', subIndex: 4 },
        },
        {
          id: 'lbl-nehiyawaskiy',
          primary: 'nêhiyâwaskiy',
          subtitleLine: 'Plains Cree Territory',
          line2: 'ᓀᐦᐃᔭᐘᐢᑭᕀ',
          lon: -110.3,
          lat: 54.4,
          tier: 'mid',
          priority: 84,
          minK: 0.5,
          requireSplitKey: 'fc-78',
          revealZoomK: 1.45,
          action: { type: 'sub', parentId: 'fc-78', subIndex: 5 },
        },
        {
          id: 'lbl-nihiyawaskiy',
          primary: 'Nīhiyawaskiy',
          subtitleLine: 'Woodland Cree Territory',
          line2: 'ᓃᐦᐃᔭᐗᐢᑭᐩ',
          lon: -116.8,
          lat: 57.6,
          tier: 'mid',
          priority: 74,
          minK: 0.5,
          requireSplitKey: 'fc-78',
          revealZoomK: 1.45,
          action: { type: 'sub', parentId: 'fc-78', subIndex: 6 },
        },
        {
          id: 'lbl-ithiniwaskiy',
          primary: 'Īthiniwaskiy',
          subtitleLine: 'Rocky Cree Territory',
          line2: 'ᐄᖨᓂᐗᐢᑭᐩ',
          lon: -94.8,
          lat: 54.6,
          tier: 'mid',
          priority: 74,
          minK: 0.5,
          requireSplitKey: 'fc-78',
          revealZoomK: 1.45,
          action: { type: 'sub', parentId: 'fc-78', subIndex: 7 },
        },
        {
          id: 'lbl-niyyaw-askiy',
          primary: "Niy'yaw Askiy",
          subtitleLine: 'Rocky Mtn Cree Terr.',
          line2: 'ᓀᐦᐃᔭᐤ ᐊᐢᑭᕀ',
          lon: -119.7,
          lat: 54.3,
          tier: 'mid',
          priority: 74,
          minK: 0.5,
          requireSplitKey: 'fc-78',
          revealZoomK: 1.45,
          action: { type: 'sub', parentId: 'fc-78', subIndex: 8 },
        },
        // Treaty 9 — Nishnawbe Aski (prioritized over constituent countries when visible)
        {
          id: 'lbl-nishnawbe-aski',
          primary: 'Nishnawbe Aski',
          subtitleLine: 'Treaty 9',
          line2: 'ᐊᓂᐦᔑᓈᐯ ᐊᔅᑭ',
          isNotBold: true,
          lon: -86.5,
          lat: 51.6,
          tier: 'mid',
          priority: 82,
          minK: 0.5,
          requireSplitKeys: ['fc-11', 'fc-78'],
          revealZoomK: 1.8,
          action: { type: 'treaty9' },
        },
        {
          id: 'lbl-anishinaabewaki',
          primary: 'Anishinaabewaki',
          line2: 'ᐊᓂᔑᓈᐯᐗᑭ',
          lon: -86.5,
          lat: 48.2,
          tier: 'major',
          priority: 96,
          minK: 0.5,
          action: { type: 'parent', countryId: 'fc-11' },
        },
        // Haida Gwaii + Haida Tlagáa (water toggle) + Kaigani (Alaskan Haida sub-territory)
        {
          id: 'lbl-haida',
          primary: 'Haida Gwaii',
          lon: -132.1,
          lat: 53.0,
          tier: 'mid',
          priority: 83,
          minK: 0.5,
          action: { type: 'country', countryId: 'fc-57' },
        },
        {
          id: 'lbl-haida-tlagaa',
          primary: 'Haida Tlagáa',
          isNotBold: true,
          lon: -133.45,
          lat: 54.45,
          tier: 'mid',
          priority: 64,
          minK: 0.5,
          requireSplitKey: 'fc-57',
          revealZoomK: 2.2,
          action: { type: 'haida-toggle' },
        },
        {
          id: 'lbl-kaigani',
          primary: 'Kʼíis X̱aatʼáay Gwáayaay',
          isNotBold: true,
          lon: -132.85,
          lat: 55.15,
          tier: 'sub',
          priority: 52,
          minK: 0.5,
          revealZoomK: 2.2,
          action: { type: 'sub', parentId: 'fc-57', subIndex: 1 },
        },
        {
          id: 'lbl-kulhulmcilh',
          primary: 'Kulhulmcilh',
          subtitleLine: 'Nuxalkulmc',
          lon: -126.65,
          lat: 52.45,
          tier: 'mid',
          priority: 66,
          minK: 1.15,
          action: { type: 'country', countryId: 'fc-43' },
        },
        {
          id: 'lbl-heiltsuk',
          primary: 'w̓áxv:w̓uísax̌v',
          subtitleLine: 'Heiltsuk Territory',
          lon: -128.45,
          lat: 52.18,
          tier: 'mid',
          priority: 62,
          minK: 1.35,
          action: { type: 'country', countryId: 'fc-44' },
        },
        {
          id: 'lbl-siema',
          primary: 'si:ɁemaɁɬ təməxʷ',
          lon: -122.75,
          lat: 49.25,
          tier: 'mid',
          priority: 64,
          minK: 2.1,
          action: { type: 'country', countryId: 'fc-30' },
        },
        // Uniform SW BC country labels (tier: 'mid', bold '600', Pacheedaht explicit non-bold 'sub')
        {
          id: 'lbl-nuu',
          primary: 'Nuu\u2011chah\u2011nulth\nHahoulthee',
          line2: 'nuučaan̓uuɫ ḥaḥuułi',
          lon: -126.18,
          lat: 49.5,
          tier: 'mid',
          priority: 68,
          minK: 1.35,
          action: { type: 'parent', countryId: 'fc-38' },
        },
        {
          id: 'lbl-ditidaht',
          primary: 'ditidaqiic̓aq disib̓aʔk',
          lon: -124.75,
          lat: 48.72,
          tier: 'mid',
          priority: 62,
          minK: 1.75,
          action: { type: 'country', countryId: 'fc-37' },
        },
        {
          id: 'lbl-pacheedaht',
          primary: 'p̓ačidaqiic̓aq disib̓aʔk',
          isNotBold: true,
          lon: -124.3,
          lat: 48.42,
          tier: 'sub',
          priority: 52,
          minK: 2.15,
          action: { type: 'country', countryId: 'fc-36' },
        },
        // Očhéthi Šakówiŋ positioned in southern Canadian prairies
        {
          id: 'lbl-oyate',
          primary: 'Očhéthi Šakówiŋ',
          subtitleLine: 'Oyate Makoče',
          lon: -104.8,
          lat: 50.1,
          tier: 'mid',
          priority: 86,
          minK: 0.5,
          action: { type: 'parent', countryId: 'fc-13' },
        },
        // Kitáwahsinnoon (Blackfoot) high priority — Oyate (86), Ktunaxa (79), and Stoney (78) take precedence
        {
          id: 'lbl-blackfoot',
          primary: 'Kitáwahsinnoon',
          subtitleLine: 'Blackfoot Country',
          line2: 'ᖽᒣᖷᑊᓯᖺᐡ',
          lon: -112.0,
          lat: 50.6,
          tier: 'mid',
          priority: 77,
          minK: 0.5,
          action: { type: 'country', countryId: 'fc-14' },
        },
        {
          id: 'lbl-wabanaki',
          primary: 'Wabanaki',
          subtitleLine: 'Dawnland',
          lon: -67.75,
          lat: 45.05,
          tier: 'major',
          priority: 95,
          minK: 0.5,
          action: { type: 'macro', key: 'Wabanaki' },
        },
        {
          id: 'lbl-gitxsan',
          primary: 'Gitx̱san Lax̱yip',
          lon: -128.0,
          lat: 56.1,
          tier: 'mid',
          priority: 68,
          minK: 1.05,
          action: { type: 'country', countryId: 'fc-53' },
        },
        // Prioritized Secwepemcúl̓ecw & 2-line Ktunaxa ɁamakɁis
        {
          id: 'lbl-secwepemc',
          primary: 'Secwepemcúl̓ecw',
          subtitleLine: 'Shuswap Country',
          lon: -120.3,
          lat: 51.9,
          tier: 'mid',
          priority: 91,
          minK: 0.5,
          action: { type: 'country', countryId: 'fc-20' },
        },
        {
          id: 'lbl-ktunaxa',
          primary: 'Ktunaxa ɁamakɁis',
          forceTwoLines: true,
          lon: -116.1,
          lat: 49.55,
          tier: 'mid',
          priority: 79,
          minK: 0.5,
          action: { type: 'country', countryId: 'fc-17' },
        },
        {
          id: 'lbl-stoney',
          primary: 'Ĩyãħé\nNakón\nMąkóce',
          lon: -115.9,
          lat: 51.55,
          tier: 'mid',
          priority: 78,
          minK: 1.25,
          action: { type: 'country', countryId: 'fc-16' },
        },
        // Mid-zoom labels
        {
          id: 'lbl-hauden',
          primary: 'Iroquoia',
          line2: 'Haudenosauneega',
          lon: -76.2,
          lat: 43.2,
          tier: 'mid',
          priority: 86,
          minK: 0.95,
          action: { type: 'parent', countryId: 'fc-10' },
        },
        {
          id: 'lbl-lingit',
          primary: 'Lingít Aaní',
          lon: -134.8,
          lat: 58.6,
          tier: 'mid',
          priority: 80,
          minK: 1.05,
          action: { type: 'parent', countryId: 'fc-58' },
        },
        {
          id: 'lbl-kwakwaka',
          primary: "Kwakwa̱ka̱'wakw A̱wi'nakola",
          lon: -126.9,
          lat: 50.85,
          tier: 'mid',
          priority: 72,
          minK: 1.28,
          action: { type: 'parent', countryId: 'fc-39' },
        },
        {
          id: 'lbl-nitassinan',
          primary: 'Nitassinan',
          subtitleLine: 'Innu/Ilnu Territory',
          line2: 'ᓂᑕᔅᓯᓇᓐ',
          lon: -65.2,
          lat: 51.3,
          tier: 'mid',
          priority: 78,
          minK: 0.95,
          action: { type: 'country', countryId: 'fc-2' },
        },
        {
          id: 'lbl-nitaskinan',
          primary: 'Nitaskinan',
          subtitleLine: 'Atikamekw Terr.',
          lon: -73.8,
          lat: 48.0,
          tier: 'sub',
          priority: 64,
          minK: 1.15,
          action: { type: 'country', countryId: 'fc-3' },
        },
        {
          id: 'lbl-staschinuw',
          primary: "St'aschinuw",
          subtitleLine: 'Naskapi Territory',
          line2: 'ᒋᑦ ᐊᔅᒋᓄᐤ',
          lon: -67.2,
          lat: 55.0,
          tier: 'sub',
          priority: 66,
          minK: 1.15,
          action: { type: 'country', countryId: 'fc-1' },
        },
        {
          id: 'lbl-mitchif',
          primary: 'Mitchif Piyii',
          lon: -97.14,
          lat: 50.25,
          tier: 'mid',
          priority: 79,
          minK: 0.5,
          action: { type: 'country', countryId: 'fc-12' },
        },
        {
          id: 'lbl-nionwentsio',
          primary: 'Nionwentsïo',
          line2: "Onyionhwentsïio'",
          lon: -71.3,
          lat: 47.7,
          tier: 'major',
          priority: 95,
          minK: 0.5,
          action: { type: 'country', countryId: 'fc-4' },
        },
        {
          id: 'lbl-wetsuweten',
          primary: "Wet'suwet'en Yintah",
          line2: 'ᗘᙢᗥᐣ ᘒᐣᗡᑋ',
          lon: -126.85,
          lat: 54.22,
          tier: 'mid',
          priority: 64,
          minK: 1.35,
          action: { type: 'country', countryId: 'fc-46' },
        },
        {
          id: 'lbl-neduten',
          primary: 'Nedut’en Yintah',
          line2: 'ᘇᑎᗥᐣ ᘒᐣᗡᑋ',
          lon: -126.2,
          lat: 55.15,
          tier: 'mid',
          priority: 60,
          minK: 2.3,
          action: { type: 'country', countryId: 'fc-48' },
        },
        {
          id: 'lbl-syilx',
          primary: 'syilx itmxʷu̓laxʷtət',
          subtitleLine: 'Okanagan Country',
          forceTwoLines: true,
          lon: -118.8,
          lat: 50.1,
          tier: 'mid',
          priority: 68,
          minK: 1.3,
          action: { type: 'country', countryId: 'fc-19' },
        },
        {
          id: 'lbl-nlakapamux',
          primary: 'Nłeʔkepmx Tmxʷulaxʷ',
          lon: -120.85,
          lat: 50.05,
          tier: 'mid',
          priority: 68,
          minK: 1.75,
          action: { type: 'country', countryId: 'fc-21' },
        },
        {
          id: 'lbl-stlatlimx',
          primary: 'St̓át̓imcúl̓ecw',
          lon: -122.68,
          lat: 50.56,
          tier: 'mid',
          priority: 68,
          minK: 1.85,
          action: { type: 'country', countryId: 'fc-22' },
        },
        {
          id: 'lbl-tsilhqotin',
          primary: "Tŝilhqot'in Nen",
          lon: -123.85,
          lat: 51.95,
          tier: 'mid',
          priority: 62,
          minK: 1.4,
          action: { type: 'country', countryId: 'fc-41' },
        },
        {
          id: 'lbl-dakelh',
          primary: 'Dakelh Keyoh',
          line2: 'ᑕᗸᒡ ᗸᘏᑋ',
          lon: -123.25,
          lat: 53.48,
          tier: 'mid',
          priority: 62,
          minK: 1.5,
          action: { type: 'country', countryId: 'fc-47' },
        },
        {
          id: 'lbl-tsmsyen',
          primary: 'La̱xyuubm Ts’msyen',
          lon: -129.6,
          lat: 54.4,
          tier: 'mid',
          priority: 64,
          minK: 1.75,
          action: { type: 'country', countryId: 'fc-50' },
        },
        {
          id: 'lbl-nisgaa',
          primary: "Nisg̱a'a Lax̱'yip",
          lon: -129.2,
          lat: 55.3,
          tier: 'mid',
          priority: 62,
          minK: 1.85,
          action: { type: 'country', countryId: 'fc-51' },
        },
        // Constituent Inuit regions (visible when split OR zoomed in — explicit non-bold!)
        {
          id: 'lbl-nunavut',
          primary: 'Nunavut',
          line2: 'ᓄᓇᕗᑦ',
          isNotBold: true,
          lon: -94.0,
          lat: 65.8,
          tier: 'mid',
          priority: 76,
          minK: 0.5,
          requireSplitKey: 'fc-0',
          revealZoomK: 1.5,
          action: { type: 'sub', parentId: 'fc-0', subIndex: 2 },
        },
        {
          id: 'lbl-nunavik',
          primary: 'Nunavik',
          line2: 'ᓄᓇᕕᒃ',
          isNotBold: true,
          lon: -73.0,
          lat: 58.6,
          tier: 'mid',
          priority: 76,
          minK: 0.5,
          requireSplitKey: 'fc-0',
          revealZoomK: 1.5,
          action: { type: 'sub', parentId: 'fc-0', subIndex: 3 },
        },
        {
          id: 'lbl-nunakput',
          primary: 'Nunakput',
          subtitleLine: 'Inuvialuit\nNunangat',
          isNotBold: true,
          lon: -124.2,
          lat: 70.65,
          tier: 'mid',
          priority: 76,
          minK: 0.5,
          requireSplitKey: 'fc-0',
          revealZoomK: 1.55,
          action: { type: 'sub', parentId: 'fc-0', subIndex: 0 },
        },
        {
          id: 'lbl-nunatsiavut',
          primary: 'Nunatsiavut',
          isNotBold: true,
          lon: -61.8,
          lat: 56.8,
          tier: 'mid',
          priority: 68,
          minK: 0.5,
          requireSplitKey: 'fc-0',
          revealZoomK: 1.6,
          action: { type: 'sub', parentId: 'fc-0', subIndex: 4 },
        },
        {
          id: 'lbl-nunaput',
          primary: 'Nunaput',
          isNotBold: true,
          isItalic: true,
          lon: -110.8,
          lat: 69.0,
          tier: 'sub',
          priority: 64,
          minK: 0.5,
          requireSplitKey: 'fc-0',
          action: { type: 'sub', parentId: 'fc-0', subIndex: 1 },
        },
        // Constituent Wabanaki countries (visible when split OR zoomed in!)
        {
          id: 'lbl-mikmaki',
          primary: "Mi'kma'ki",
          lon: -62.55,
          lat: 46.78,
          tier: 'sub',
          priority: 70,
          minK: 0.5,
          requireSplitKey: 'Wabanaki',
          revealZoomK: 1.85,
          action: { type: 'country', countryId: 'fc-8' },
        },
        {
          id: 'lbl-wolastokuk',
          primary: 'Wolastokuk',
          lon: -67.0,
          lat: 46.6,
          tier: 'sub',
          priority: 68,
          minK: 0.5,
          requireSplitKey: 'Wabanaki',
          revealZoomK: 1.85,
          action: { type: 'country', countryId: 'fc-5' },
        },
        {
          id: 'lbl-ndakina',
          primary: "N'dakina",
          subtitleLine: 'Abenaki Terr.',
          lon: -71.8,
          lat: 44.8,
          tier: 'sub',
          priority: 68,
          minK: 0.5,
          requireSplitKey: 'Wabanaki',
          revealZoomK: 1.85,
          action: { type: 'country', countryId: 'fc-9' },
        },
        {
          id: 'lbl-peskotom',
          primary: 'Peskotomuhkatihkuk',
          lon: -67.15,
          lat: 45.32,
          tier: 'sub',
          priority: 56,
          minK: 2.35,
          requireSplitKey: 'Wabanaki',
          revealZoomK: 2.35,
          action: { type: 'country', countryId: 'fc-6' },
        },
        {
          id: 'lbl-penobscot',
          primary: 'Pαnawαhpskewahki',
          lon: -69.1,
          lat: 45.65,
          tier: 'sub',
          priority: 55,
          minK: 2.35,
          requireSplitKey: 'Wabanaki',
          revealZoomK: 2.35,
          action: { type: 'country', countryId: 'fc-7' },
        },
        // Constituent Denendeh countries: west/south match macro-country parity ('mid'), NE/NW smaller ('sub'); never break words except Tāłtān
        {
          id: 'lbl-dehcho',
          primary: 'Dehcho\nDené Ndéh',
          line2: 'ᑌᑊᗱ ᑌᓀ ᐣᑌᐧ',
          isDeneNoWrap: true,
          lon: -120.6,
          lat: 62.0,
          tier: 'mid',
          priority: 72,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 1.55,
          action: { type: 'country', countryId: 'fc-69' },
        },
        {
          id: 'lbl-tlicho',
          primary: 'Tłı̨chǫ Ndè',
          line2: 'ᖇᐠᗱᐠ ᐣᑌ',
          isDeneNoWrap: true,
          lon: -116.2,
          lat: 63.8,
          tier: 'mid',
          priority: 72,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 1.55,
          action: { type: 'country', countryId: 'fc-70' },
        },
        {
          id: 'lbl-denesuline',
          primary: 'Nuhenéné',
          subtitleLine: 'Denesuline Territory',
          line2: 'ᓄᑊᐁᓀᓀ',
          isDeneNoWrap: true,
          lon: -106.4,
          lat: 59.5,
          tier: 'mid',
          priority: 84,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 1.55,
          action: { type: 'country', countryId: 'fc-72' },
        },
        {
          id: 'lbl-yellowknives',
          primary: "T'satsąot'ınę Ndè",
          subtitleLine: 'Yellowknives Territory',
          line2: 'ᒡᑊᓴᘔᐠᐅᑎᑊᓀᐠ ᐣᑌ',
          isDeneNoWrap: true,
          lon: -111.8,
          lat: 63.75,
          tier: 'mid',
          priority: 66,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 1.85,
          action: { type: 'country', countryId: 'fc-71' },
        },
        {
          id: 'lbl-sahtu',
          primary: 'Sahtúgot’ıné Nę́nę́',
          line2: 'ᓴᑋᕲᒼᑯᑎᑊᓀ ᓀᐠᓀᐠ',
          isDeneNoWrap: true,
          lon: -123.5,
          lat: 66.2,
          tier: 'mid',
          priority: 72,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 1.55,
          action: { type: 'country', countryId: 'fc-74' },
        },
        {
          id: 'lbl-gwichin',
          primary: 'Gwich’in Nành',
          isDeneNoWrap: true,
          lon: -134.5,
          lat: 67.3,
          tier: 'mid',
          priority: 72,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 1.55,
          action: { type: 'country', countryId: 'fc-77' },
        },
        {
          id: 'lbl-kaska',
          primary: 'Kaska\nDena\nKayeh',
          isDeneNoWrap: true,
          lon: -127.6,
          lat: 59.8,
          tier: 'mid',
          priority: 62,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 1.8,
          action: { type: 'country', countryId: 'fc-65' },
        },
        {
          id: 'lbl-tahltan',
          primary: 'Tāłtān Konelīne',
          isDeneNoWrap: false,
          lon: -130.6,
          lat: 57.8,
          tier: 'mid',
          priority: 60,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 1.85,
          action: { type: 'country', countryId: 'fc-66' },
        },
        {
          id: 'lbl-denetha',
          primary: "Dené Tha' Ndéh",
          isDeneNoWrap: true,
          lon: -120.0,
          lat: 59.2,
          tier: 'mid',
          priority: 64,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 1.8,
          action: { type: 'country', countryId: 'fc-67' },
        },
        {
          id: 'lbl-dankezhi',
          primary: 'Dän Kezhi',
          subtitleLine: 'N Tutchone Terr.',
          isDeneNoWrap: true,
          lon: -135.8,
          lat: 62.8,
          tier: 'mid',
          priority: 58,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 1.9,
          action: { type: 'country', countryId: 'fc-63' },
        },
        {
          id: 'lbl-dakeyi',
          primary: 'Dákéyi',
          subtitleLine: 'S Tutchone Terr.',
          isDeneNoWrap: true,
          lon: -137.0,
          lat: 60.9,
          tier: 'mid',
          priority: 56,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 2.0,
          action: { type: 'country', countryId: 'fc-64' },
        },
        {
          id: 'lbl-tagish',
          primary: "Den K'èh Aaní",
          subtitleLine: 'Tagish Territory',
          isDeneNoWrap: true,
          lon: -134.8,
          lat: 59.8,
          tier: 'mid',
          priority: 56,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 2.0,
          action: { type: 'country', countryId: 'fc-61' },
        },
        {
          id: 'lbl-upper-tanana',
          primary: "Dinee Nan' K'et",
          subtitleLine: 'Upper Tanana Terr.',
          isDeneNoWrap: true,
          lon: -140.4,
          lat: 62.2,
          tier: 'mid',
          priority: 55,
          minK: 0.5,
          requireSplitKey: 'Denendeh',
          revealZoomK: 2.05,
          action: { type: 'country', countryId: 'fc-62' },
        },
        // Constituent Anishinaabe territories (visible when split OR zoomed in!)
        {
          id: 'lbl-nakawewaki',
          primary: 'Nakawēwaki',
          line2: 'ᓇᐦᑲᐌᐘᑭ',
          lon: -97.6,
          lat: 50.6,
          tier: 'sub',
          priority: 66,
          minK: 0.5,
          requireSplitKey: 'fc-11',
          revealZoomK: 1.8,
          action: { type: 'sub', parentId: 'fc-11', subIndex: 0 },
        },
        {
          id: 'lbl-anishinini',
          primary: 'Anishinini-aski',
          line2: 'ᐊᓂᔑᓂᓂᐊᐢᑭ',
          lon: -89.8,
          lat: 52.3,
          tier: 'sub',
          priority: 66,
          minK: 0.5,
          requireSplitKey: 'fc-11',
          revealZoomK: 1.8,
          action: { type: 'sub', parentId: 'fc-11', subIndex: 1 },
        },
        {
          id: 'lbl-ojibwewaki',
          primary: 'Ojibwewaki',
          line2: 'ᐅᒋᐺᐗᑭ',
          lon: -86.2,
          lat: 46.8,
          tier: 'sub',
          priority: 66,
          minK: 0.5,
          requireSplitKey: 'fc-11',
          revealZoomK: 1.8,
          action: { type: 'sub', parentId: 'fc-11', subIndex: 2 },
        },
        {
          id: 'lbl-odawawaki',
          primary: 'Odawawaki',
          line2: 'ᐅᑕᐗᐗᑭ',
          lon: -82.0,
          lat: 45.4,
          tier: 'sub',
          priority: 62,
          minK: 0.5,
          requireSplitKey: 'fc-11',
          revealZoomK: 1.9,
          action: { type: 'sub', parentId: 'fc-11', subIndex: 3 },
        },
        {
          id: 'lbl-misizaagiing',
          primary: 'Misizaagiing Aki',
          line2: 'ᒥᓯᓵᑮᓐᒃ ᐊᑭ',
          lon: -78.8,
          lat: 44.3,
          tier: 'sub',
          priority: 60,
          minK: 0.5,
          requireSplitKey: 'fc-11',
          revealZoomK: 2.0,
          action: { type: 'sub', parentId: 'fc-11', subIndex: 4 },
        },
        {
          id: 'lbl-nitakinan',
          primary: 'Nitakinan',
          subtitleLine: 'Algonquia',
          lon: -76.5,
          lat: 46.8,
          tier: 'sub',
          priority: 64,
          minK: 0.5,
          requireSplitKey: 'fc-11',
          revealZoomK: 1.8,
          action: { type: 'sub', parentId: 'fc-11', subIndex: 5 },
        },
        {
          id: 'lbl-nbisiing',
          primary: 'Nbisiing Aki',
          lon: -80.1,
          lat: 46.5,
          tier: 'sub',
          priority: 62,
          minK: 0.5,
          requireSplitKey: 'fc-11',
          revealZoomK: 2.0,
          action: { type: 'sub', parentId: 'fc-11', subIndex: 8 },
        },
        // Constituent Haudenosaunee countries: native name on line 1, (English Country) on line 2!
        {
          id: 'lbl-kanienke',
          primary: 'Kanièn:ke',
          line2: '(Mohawk Country)',
          lon: -74.5,
          lat: 43.3,
          tier: 'sub',
          priority: 66,
          minK: 0.5,
          requireSplitKey: 'fc-10',
          revealZoomK: 2.25,
          action: { type: 'sub', parentId: 'fc-10', subIndex: 0 },
        },
        {
          id: 'lbl-onyotake',
          primary: 'Onʌyota·ke',
          line2: '(Oneida Country)',
          lon: -75.55,
          lat: 42.95,
          tier: 'sub',
          priority: 62,
          minK: 0.5,
          requireSplitKey: 'fc-10',
          revealZoomK: 2.45,
          action: { type: 'sub', parentId: 'fc-10', subIndex: 1 },
        },
        {
          id: 'lbl-onondaga',
          primary: 'Onoñda’ge:gah',
          line2: '(Onondaga Country)',
          lon: -76.25,
          lat: 42.85,
          tier: 'sub',
          priority: 62,
          minK: 0.5,
          requireSplitKey: 'fc-10',
          revealZoomK: 2.45,
          action: { type: 'sub', parentId: 'fc-10', subIndex: 2 },
        },
        {
          id: 'lbl-cayuga',
          primary: 'Gayogo̱hó:nǫ:gęˀ',
          line2: '(Cayuga Country)',
          lon: -76.95,
          lat: 42.7,
          tier: 'sub',
          priority: 62,
          minK: 0.5,
          requireSplitKey: 'fc-10',
          revealZoomK: 2.45,
          action: { type: 'sub', parentId: 'fc-10', subIndex: 3 },
        },
        {
          id: 'lbl-seneca',
          primary: 'Onöndowá’geh',
          line2: '(Seneca Country)',
          lon: -77.9,
          lat: 42.6,
          tier: 'sub',
          priority: 66,
          minK: 0.5,
          requireSplitKey: 'fc-10',
          revealZoomK: 2.25,
          action: { type: 'sub', parentId: 'fc-10', subIndex: 4 },
        },
        {
          id: 'lbl-tuscarora',
          primary: 'Ska:rù:ręˀ',
          line2: '(Tuscarora Country)',
          lon: -78.75,
          lat: 43.15,
          tier: 'sub',
          priority: 62,
          minK: 0.5,
          requireSplitKey: 'fc-10',
          revealZoomK: 2.35,
          action: { type: 'sub', parentId: 'fc-10', subIndex: 5 },
        },
      ];

      // Ensure EVERY country in FIRST_COUNTRIES has a map label so selecting any shape always shows its name!
      if (kmlLoaded) {
        const coveredCountryIds = new Set<string>();
        for (const s of specs) {
          if (s.action.type === 'country' || s.action.type === 'parent' || s.action.type === 'haida-toggle') {
            coveredCountryIds.add(s.action.type === 'haida-toggle' ? 'fc-57' : s.action.countryId);
          }
        }
        // Move Lower Mainland / Salish Sea neighbor labels aside so they don't occlude the Fraser Delta / təməxʷ region
        const LOWER_MAINLAND_OVERRIDES: Record<
          string,
          { lon: number; lat: number; minK: number; priority: number }
        > = {
          'fc-28': { lon: -123.58, lat: 49.95, minK: 2.35, priority: 54 }, // Squamish (north-west up Howe Sound)
          'fc-29': { lon: -124.18, lat: 49.02, minK: 2.45, priority: 52 }, // S'aa'lh Tumuhw (west on Vancouver Island)
          'fc-31': { lon: -121.45, lat: 49.38, minK: 2.35, priority: 55 }, // S'olh Téméxw (east up Fraser Valley)
          'fc-32': { lon: -122.72, lat: 48.72, minK: 4.5, priority: 34 },  // Semyome (south, only at close zoom)
          'fc-33': { lon: -123.22, lat: 48.62, minK: 3.6, priority: 38 },  // W̱SÁNEĆ (Haro Strait)
          'fc-34': { lon: -123.62, lat: 48.38, minK: 3.8, priority: 36 },  // lək̓ʷəŋən (off Victoria)
          'fc-35': { lon: -124.18, lat: 48.24, minK: 4.6, priority: 32 },  // sáʔəkʷ təŋəxʷ (Juan de Fuca)
        };
        for (const c of countries) {
          if (coveredCountryIds.has(c.id)) continue;
          const matching = entriesRef.current.filter(
            (en) =>
              en.country?.id === c.id &&
              !en.isUsOnlyClipped &&
              en.kind !== 'continent-context' &&
              en.kind !== 'wabanaki-default' &&
              en.kind !== 'nuu-default'
          );
          const pick =
            matching.find((en) => en.kind === 'bc-default' || en.kind === 'country') ?? matching[0];
          if (!pick) continue;
          const ptOn = computePointOnFeatureWithTurf(pick.feature);
          const b = featureBounds(pick.feature);
          if (!ptOn && !b) continue;
          coveredCountryIds.add(c.id);
          const lmOverride = LOWER_MAINLAND_OVERRIDES[c.id];
          specs.push({
            id: `lbl-auto-${c.id}`,
            primary: noBreakNuu(c.displayName),
            line2:
              c.id === 'fc-12'
                ? undefined
                : c.id === 'fc-38'
                ? 'nuučaan̓uuɫ ḥaḥuułi'
                : c.syllabics || c.nationNativeScript || c.alternateName,
            lon: lmOverride ? lmOverride.lon : ptOn ? ptOn[0] : (b!.minLng + b!.maxLng) / 2,
            lat: lmOverride ? lmOverride.lat : ptOn ? ptOn[1] : (b!.minLat + b!.maxLat) / 2,
            tier: 'mid',
            priority: lmOverride ? lmOverride.priority : 58,
            minK: lmOverride ? lmOverride.minK : 1.95,
            action: { type: 'country', countryId: c.id },
          });
        }

        const coveredSubs = new Set<string>();
        for (const s of specs) {
          if (s.action.type === 'sub') {
            coveredSubs.add(`${s.action.parentId}:${s.action.subIndex}`);
          }
        }
        const DYNAMIC_SUB_PARENTS = new Set([
          'fc-0',
          'fc-8',
          'fc-10',
          'fc-11',
          'fc-13',
          'fc-14',
          'fc-30',
          'fc-38',
          'fc-39',
          'fc-57',
          'fc-58',
          'fc-78',
        ]);
        const seenSubIds = new Set<string>();
        for (const en of entriesRef.current) {
          const cid = en.country?.id;
          if (!cid || !DYNAMIC_SUB_PARENTS.has(cid)) continue;
          if (
            en.subIndex === undefined ||
            en.kind === 'nuu-default' ||
            en.kind === 'bc-expanded' ||
            en.isUsOnlyClipped ||
            en.isNunaput
          ) {
            continue;
          }
          if (coveredSubs.has(`${cid}:${en.subIndex}`)) continue;
          const uid = `lbl-sub-${cid}-${en.subIndex}`;
          if (seenSubIds.has(uid)) continue;
          const ptOn = computePointOnFeatureWithTurf(en.feature);
          const b = featureBounds(en.feature);
          if (!ptOn && !b) continue;
          const rawSub = (en.subName ?? en.tooltipPrimary ?? '').trim();
          const cleanedSub = rawSub
            .replace(
              /\s+(A̱wi'nakola|A̱wi'nagwis|Hahoulthee|Hahoothlee|ḥaḥuułi|Ḥaḥuułi|H'ah'u:li|H'ah'u:thli)$/i,
              ''
            )
            .replace(/\s*\([^)]*\)\s*$/, '')
            .trim();
          if (!cleanedSub) continue;
          seenSubIds.add(uid);
          // Hide US-only Bodéwadmiwki & Lakȟóta Makhóčhe labels in Canada-only mode
          if (canadaOnly && ((cid === 'fc-11' && en.subIndex === 7) || (cid === 'fc-13' && en.subIndex === 1))) {
            continue;
          }
          const isTemexw = cid === 'fc-30';
          const isDakotaSub = cid === 'fc-13' && en.subIndex === 0;
          const subLine2 =
            cid === 'fc-14' ? getSubNativeScript('fc-14', rawSub) : undefined;
          // Offset fc-30 təməxʷ labels outward around the Fraser Delta so the small polygons remain clear & clickable
          const TEMEXW_OFFSETS: Record<number, [number, number]> = {
            0: [-123.76, 49.26], // Musqueam (west into Strait of Georgia)
            1: [-122.92, 49.76], // Tsleil-Waututh (north into Coast Mtns)
            2: [-122.02, 48.98], // Kwantlen (east-southeast)
            3: [-122.24, 49.54], // Katzie (northeast)
            4: [-123.56, 48.88], // Tsawwassen (southwest)
            5: [-122.58, 49.68], // Kwikwetlem (north-northeast)
            6: [-123.04, 48.93], // Qayqayt (south into Boundary Bay)
          };
          const temexwPos = isTemexw ? TEMEXW_OFFSETS[en.subIndex] : undefined;
          // Show only the most crucial Fraser Delta labels unless zoomed very close
          const temexwPriority =
            isTemexw && (en.subIndex === 0 || en.subIndex === 1 || en.subIndex === 2 || en.subIndex === 3)
              ? 48
              : isTemexw
              ? 36
              : 44;
          specs.push({
            id: uid,
            primary: cleanedSub,
            line2: subLine2,
            isNotBold: !isTemexw,
            lon: temexwPos ? temexwPos[0] : isDakotaSub ? -97.6 : ptOn ? ptOn[0] : (b!.minLng + b!.maxLng) / 2,
            lat: temexwPos ? temexwPos[1] : isDakotaSub ? 48.2 : ptOn ? ptOn[1] : (b!.minLat + b!.maxLat) / 2,
            tier: 'sub',
            priority: temexwPriority,
            minK: 0.5,
            requireSplitKey: cid,
            action: { type: 'sub', parentId: cid, subIndex: en.subIndex },
          });
        }
      }

      const splitIntoTwoLines = (text: string): string[] => {
        const words = text.trim().split(/\s+/);
        if (words.length < 2) return [text];
        let bestIdx = 1;
        let bestDiff = Infinity;
        for (let i = 1; i < words.length; i++) {
          const left = words.slice(0, i).join(' ');
          const right = words.slice(i).join(' ');
          const diff = Math.abs(left.length - right.length);
          if (diff < bestDiff) {
            bestDiff = diff;
            bestIdx = i;
          }
        }
        return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
      };

      const isSpecSelected = (act: MapLabelSpec['action']): boolean => {
        if (act.type === 'macro') return selectedMacro === act.key;
        if (act.type === 'treaty9') return selectedCountryId === 'treaty-9';
        if (act.type === 'haida-toggle') return selectedCountryId === 'fc-57';
        if (act.type === 'parent' || act.type === 'country') {
          return selectedCountryId === act.countryId && !selectedSub;
        }
        return (
          selectedCountryId === act.parentId &&
          selectedSub?.index === act.subIndex + 1
        );
      };

      const hasLangFilterNow = Boolean(!selectedCountryId && !selectedMacro && selectedLanguageGroup);
      const doesActionMatchLangGroup = (act: MapLabelSpec['action']): boolean => {
        if (!selectedLanguageGroup) return false;
        if (act.type === 'macro') {
          if (act.key === 'Denendeh') return selectedLanguageGroup === 'dene';
          if (act.key === 'Wabanaki') return selectedLanguageGroup === 'algonquian';
          return false;
        }
        if (act.type === 'treaty9') return selectedLanguageGroup === 'algonquian';
        if (act.type === 'haida-toggle') return selectedLanguageGroup === 'haida-ktunaxa';
        if (act.type === 'parent' || act.type === 'country') {
          const c = countries.find((x) => x.id === act.countryId);
          return Boolean(
            c && (c.languageGroup === selectedLanguageGroup || c.secondaryLanguageGroup === selectedLanguageGroup)
          );
        }
        const p = countries.find((x) => x.id === act.parentId);
        return Boolean(
          p && (p.languageGroup === selectedLanguageGroup || p.secondaryLanguageGroup === selectedLanguageGroup)
        );
      };

      const curInvK = 1 / Math.max(0.4, displayK);
      // Past zoomed-in threshold (6x), stop shrinking map text as zoom increases further
      const labelInvK = 1 / Math.min(6.0, Math.max(0.4, displayK));
      const growth = displayK <= 1.5 ? 1 : Math.min(1.65, Math.pow(displayK / 1.5, 0.38));
      const labelScale = labelInvK * growth;
      const collFactor = displayK >= 3.2 ? 0.78 : 1;

      const isVisibleOnScreen = (px: number, py: number, allowEdge = false): boolean => {
        const sx = viewTransform.k * px + viewTransform.x;
        const sy = viewTransform.k * py + viewTransform.y;
        const padX = allowEdge ? 4 : 36;
        const padY = allowEdge ? 4 : 28;
        return sx >= padX && sx <= LOGICAL_W - padX && sy >= padY && sy <= LOGICAL_H - padY;
      };

      const MACRO_FADE_BOUNDS: Record<string, { startK: number; endK: number }> = {
        'lbl-inuit': { startK: 1.75, endK: 2.55 },
        'lbl-denendeh': { startK: 1.75, endK: 2.55 },
        'lbl-creelands': { startK: 1.7, endK: 2.5 },
        'lbl-wabanaki': { startK: 1.95, endK: 2.75 },
        'lbl-anishinaabewaki': { startK: 1.95, endK: 2.75 },
        'lbl-hauden': { startK: 2.35, endK: 3.15 },
        'lbl-oyate': { startK: 2.15, endK: 2.95 },
        'lbl-nuu': { startK: 2.3, endK: 3.15 },
        'lbl-kwakwaka': { startK: 2.3, endK: 3.15 },
        'lbl-lingit': { startK: 2.3, endK: 3.15 },
        'lbl-siema': { startK: 4.5, endK: 6.5 },
      };

      const candidates = specs
        .filter((s) => {
          const fadeBounds = MACRO_FADE_BOUNDS[s.id];
          if (fadeBounds && displayK >= fadeBounds.endK) {
            return false;
          }
          const effectiveJsxHover = hoveredId ?? jsxHoveredId;
          const selBoost =
            isSpecSelected(s.action) ||
            (s.action.type === 'treaty9' && effectiveJsxHover === 'treaty-9');
          const langMatch = hasLangFilterNow && doesActionMatchLangGroup(s.action);
          if (hasLangFilterNow && !langMatch && !selBoost) {
            return false;
          }
          if ((s.requireSplitKey || s.requireSplitKeys) && !selBoost) {
            const splitOpen =
              (s.requireSplitKey ? splitSet.has(s.requireSplitKey) : false) ||
              (s.requireSplitKeys ? s.requireSplitKeys.some((k) => splitSet.has(k)) : false);
            const zoomOpen = s.revealZoomK !== undefined && displayK >= s.revealZoomK;
            if (!splitOpen && !zoomOpen) return false;
          }
          return selBoost || langMatch || displayK >= s.minK;
        })
        .map((s) => {
          const selectedNow = isSpecSelected(s.action);
          const langMatch = hasLangFilterNow && doesActionMatchLangGroup(s.action);
          const pt = proj([s.lon, s.lat]) as [number, number] | null;
          if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return null;
          if (!isVisibleOnScreen(pt[0], pt[1], selectedNow || langMatch)) return null;

          const fadeBounds = MACRO_FADE_BOUNDS[s.id];
          const fadeOpacity =
            fadeBounds && displayK > fadeBounds.startK
              ? Math.max(
                  0,
                  Math.min(1, (fadeBounds.endK - displayK) / (fadeBounds.endK - fadeBounds.startK))
                )
              : 1;

          const fmt = formatMapLabelByMode(s, countries, labelMode);
          const displayPrimary = fmt.primary;
          const displaySubtitle = fmt.subtitleLine;
          const displayLine2 = fmt.line2;

          const shouldBreakTwoLines =
            s.forceTwoLines ||
            (!displayLine2 &&
              !displaySubtitle &&
              !s.isDeneNoWrap &&
              displayPrimary.includes(' ') &&
              displayPrimary.length >= 12);
          const line1Lines = displayPrimary.includes('\n')
            ? displayPrimary.split('\n')
            : shouldBreakTwoLines
            ? splitIntoTwoLines(displayPrimary)
            : [displayPrimary];
          const fontSize =
            (s.id === 'lbl-denendeh'
              ? 17.2
              : s.tier === 'major'
              ? 15.2
              : s.tier === 'mid'
              ? 13.8
              : 10.6) * labelScale;
          const subSize =
            (s.tier === 'major' ? 11.8 : s.tier === 'mid' ? 10.8 : 8.9) * labelScale;
          const subtitleLines = displaySubtitle ? displaySubtitle.split('\n') : [];
          const isOnlyGlyphLabel = labelMode === 'only' && s.id === 'lbl-stoney';
          const maxLen = Math.max(
            ...line1Lines.map((l) => l.length),
            ...subtitleLines.map((l) => l.length * 0.78),
            displayLine2 ? displayLine2.length * 0.85 : 0
          );
          const halfW = isOnlyGlyphLabel
            ? fontSize * 0.95 * collFactor
            : (maxLen * fontSize * 0.31 + 5 * labelScale) * collFactor;
          const lineCount =
            line1Lines.length + subtitleLines.length * 0.85 + (displayLine2 ? 1 : 0);
          const halfH = isOnlyGlyphLabel
            ? fontSize * 1.3 * collFactor
            : (lineCount * fontSize * 0.64 + 3 * labelScale) * collFactor;

          const effectivePriority =
            (fadeOpacity < 0.75 ? s.priority - 50 : s.priority) +
            (selectedNow ? (s.action.type === 'sub' ? 12000 : 10000) : 0) +
            (langMatch ? 5000 : 0);

          return {
            ...s,
            primary: displayPrimary,
            subtitleLine: displaySubtitle,
            line2: displayLine2,
            priority: effectivePriority,
            isSelected: selectedNow,
            fadeOpacity,
            x: pt[0],
            y: pt[1],
            minX: pt[0] - halfW,
            maxX: pt[0] + halfW,
            minY: pt[1] - halfH,
            maxY: pt[1] + halfH,
            line1Lines,
            fontSize,
            subSize,
            halfW,
            halfH,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      // Strict priority-first screen-space collision culling: lower-priority overlaps disappear!
      // Hide country name labels at closest zoom levels when both Countries and Reserves are active.
      const hideCountryLabelsForReserves =
        showIndigenousCountries && showReserves && displayK >= RESERVE_HIDE_COUNTRY_LABELS_K;
      candidates.sort((a, b) => b.priority - a.priority);
      const placedLabels: typeof candidates = [];
      if (!hideCountryLabelsForReserves) {
        for (const cand of candidates) {
          const collides = placedLabels.some(
            (p) =>
              cand.minX < p.maxX &&
              cand.maxX > p.minX &&
              cand.minY < p.maxY &&
              cand.maxY > p.minY
          );
          if (!collides) placedLabels.push(cand);
        }
      }

      // Capitals have strictly LOWER priority than country labels and NEVER overlap placed labels or each other!
      const capScale =
        curInvK * (displayK <= 1.5 ? 1 : Math.min(1.25, Math.pow(displayK / 1.5, 0.25)));
      const TOP_TIER_CAPS = new Set([
        'cap-iqaluit',
        'cap-kuujjuaq',
        'cap-nain',
        'cap-inuvik',
        'cap-sheshatshiu',
        'cap-kawawachikamach',
        'cap-nemaska',
        'cap-onondaga',
      ]);
      const MID_TIER_CAPS = new Set([
        'cap-wemotaci',
        'cap-wendake',
        'cap-mniku',
        'cap-odanak',
        'cap-behchoko',
        'cap-fort-simpson',
        'cap-deline',
        'cap-gameti',
        'cap-skidegate',
        'cap-hazelton',
        'cap-bella-coola',
        'cap-kamloops',
        'cap-cranbrook',
      ]);

      const isSingledOut = Boolean(selectedCountryId || selectedMacro);
      const capCandidates = INDIGENOUS_CAPITALS.map((cap) => {
        if (isSingledOut) {
          if (selectedMacro) {
            const belongs = countries.some(
              (c) =>
                c.id === cap.countryId &&
                c.macroCountry === selectedMacro &&
                !(selectedMacro === 'Denendeh' && isTsuutina(c))
            );
            if (!belongs) return null;
          } else if (selectedCountryId) {
            if (cap.countryId !== selectedCountryId) return null;
            if (selectedSub && cap.subIndex !== undefined && cap.subIndex !== selectedSub.index - 1) {
              return null;
            }
          }
        } else if (selectedLanguageGroup) {
          const belongsLang = countries.some(
            (c) =>
              c.id === cap.countryId &&
              (c.languageGroup === selectedLanguageGroup ||
                c.secondaryLanguageGroup === selectedLanguageGroup)
          );
          if (!belongsLang) return null;
        }
        const isSelOrHov = selectedCapitalId === cap.id || hoveredCapitalId === cap.id;
        const minCapK = isSingledOut || isSelOrHov
          ? 0.5
          : cap.id === 'cap-old-crow'
          ? 2.4
          : TOP_TIER_CAPS.has(cap.id)
          ? 0.72
          : MID_TIER_CAPS.has(cap.id)
          ? 1.35
          : 1.85;
        if (displayK < minCapK) return null;

        const pt = proj([cap.lon, cap.lat]) as [number, number] | null;
        if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return null;
        if (!isVisibleOnScreen(pt[0], pt[1])) return null;

        const capPriority =
          (isSelOrHov ? 48 : 0) +
          (cap.id === 'cap-old-crow'
            ? 10
            : TOP_TIER_CAPS.has(cap.id)
            ? 40
            : MID_TIER_CAPS.has(cap.id)
            ? 30
            : 20);

        const textW = Math.max(24, cap.name.length * 5.2) * capScale;
        const minX = pt[0] - 7 * capScale;
        const maxX = pt[0] + 10 * capScale + textW;
        const minY = pt[1] - 7.5 * capScale;
        const maxY = pt[1] + 7.5 * capScale;

        return { ...cap, x: pt[0], y: pt[1], minX, maxX, minY, maxY, priority: capPriority };
      }).filter((x): x is NonNullable<typeof x> => Boolean(x));

      capCandidates.sort((a, b) => b.priority - a.priority);
      const placedCaps: typeof capCandidates = [];
      for (const cap of capCandidates) {
        const hitsLabel = placedLabels.some(
          (p) =>
            cap.minX < p.maxX &&
            cap.maxX > p.minX &&
            cap.minY < p.maxY &&
            cap.maxY > p.minY
        );
        if (hitsLabel) continue;
        const hitsCap = placedCaps.some(
          (p) =>
            cap.minX < p.maxX &&
            cap.maxX > p.minX &&
            cap.minY < p.maxY &&
            cap.maxY > p.minY
        );
        if (!hitsCap) placedCaps.push(cap);
      }

      // Collision-culled treaty labels for Treaty View (clickable simplified treaty names at curated accessible anchors)
      const treatyLabelCandidates =
        showTreaties && treatyRecords.length > 0
          ? treatyRecords
              .filter((t) => !selectedTreatyId || t.id === selectedTreatyId)
              .map((t) => {
                const anchor = TREATY_LABEL_ANCHORS[t.tagId] ?? t.labelPt;
                if (!anchor) return null;
                const pt = proj(anchor) as [number, number] | null;
                if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return null;
                if (!isVisibleOnScreen(pt[0], pt[1], selectedTreatyId === t.id)) return null;
                const lines =
                  t.tagId.includes('PT0015a') || /^treaty\s*9$/i.test(t.shortName)
                    ? ['Nishnawbe Aski', 'Treaty 9']
                    : t.tagId === 'NT01' || /^inuvialuit$/i.test(t.shortName)
                    ? ['Inuvialuit', 'Nunangit']
                    : t.tagId === 'YT15' || /^inuvialuit\s*\(yt\)$/i.test(t.shortName)
                    ? ['Inuvialuit (YT)', 'Nunangit']
                    : t.shortName.length > 14 && t.shortName.includes(' ')
                    ? splitIntoTwoLines(t.shortName)
                    : [t.shortName];
                const fontSize = (selectedTreatyId === t.id ? 11.8 : 10.8) * labelScale;
                const maxLen = Math.max(...lines.map((l) => l.length));
                const halfW = (maxLen * fontSize * 0.30 + 4 * labelScale) * collFactor;
                const halfH = (lines.length * fontSize * 0.65 + 2.5 * labelScale) * collFactor;
                const tPri =
                  (selectedTreatyId === t.id ? 5000 : hoveredTreatyId === t.id ? 1000 : 0) +
                  Math.min(200, t.bboxArea * 4);
                return {
                  treaty: t,
                  lines,
                  x: pt[0],
                  y: pt[1],
                  minX: pt[0] - halfW,
                  maxX: pt[0] + halfW,
                  minY: pt[1] - halfH,
                  maxY: pt[1] + halfH,
                  fontSize,
                  priority: tPri,
                };
              })
              .filter((x): x is NonNullable<typeof x> => Boolean(x))
          : [];

      treatyLabelCandidates.sort((a, b) => b.priority - a.priority);
      const placedTreatyLabels: typeof treatyLabelCandidates = [];
      for (const tc of treatyLabelCandidates) {
        const hitsTreaty = placedTreatyLabels.some(
          (p) =>
            tc.minX < p.maxX && tc.maxX > p.minX && tc.minY < p.maxY && tc.maxY > p.minY
        );
        if (!hitsTreaty) placedTreatyLabels.push(tc);
      }

      return {
        projectedMapLabels: placedLabels,
        projectedCapitals: placedCaps,
        projectedTreatyLabels: placedTreatyLabels,
      };
    }, [
      projectionReady,
      kmlLoaded,
      displayK,
      viewTransform,
      splitSet,
      countries,
      selectedCountryId,
      selectedMacro,
      selectedSub,
      selectedLanguageGroup,
      selectedCapitalId,
      hoveredCapitalId,
      hoveredId,
      jsxHoveredId,
      showTreaties,
      showReserves,
      showIndigenousCountries,
      treatyRecords,
      selectedTreatyId,
      hoveredTreatyId,
      labelMode,
      globeCenter,
    ]);

    /** Compute viewport pixel anchor for minimized pill above & slightly right of selected territory/capital/treaty */
    useEffect(() => {
      const cb = stateRef.current.onSelectedAnchorChange;
      if (!cb) return;
      if (!projectionReady || !projectionRef.current || !pathGenRef.current || !wrapperRef.current) {
        selectedAnchorBaseRef.current = null;
        cb(null);
        return;
      }
      if (!selectedCountryId && !selectedMacro && !selectedCapitalId && !selectedTreatyId) {
        selectedAnchorBaseRef.current = null;
        cb(null);
        return;
      }
      const proj = projectionRef.current;
      const pathGen = pathGenRef.current;
      let logicalPt: [number, number] | null = null;
      let matchedLabelId: string | null = null;
      let matchedCapitalDomId: string | null = null;

      if (selectedTreatyId) {
        const t = treatyRecords.find((tr) => tr.id === selectedTreatyId);
        if (t) {
          if (t.labelPt) {
            logicalPt = proj(t.labelPt) as [number, number] | null;
          }
          if (!logicalPt) {
            const c = pathGen.centroid(t.feature) as [number, number];
            if (c && Number.isFinite(c[0]) && Number.isFinite(c[1])) logicalPt = c;
          }
        }
      } else if (selectedCapitalId) {
        matchedCapitalDomId = selectedCapitalId;
        const cap = INDIGENOUS_CAPITALS.find((c) => c.id === selectedCapitalId);
        if (cap) logicalPt = proj([cap.lon, cap.lat]) as [number, number] | null;
      } else if (selectedCountryId === 'treaty-9' && treaty9Feature) {
        const matchT9Lbl = projectedMapLabels.find((l) => l.action.type === 'treaty9');
        if (matchT9Lbl) matchedLabelId = matchT9Lbl.id;
        const c = pathGen.centroid(treaty9Feature) as [number, number];
        if (c && Number.isFinite(c[0]) && Number.isFinite(c[1])) logicalPt = c;
      } else if (selectedCountryId === 'wendake-ehen' && wendakeEhenFeature) {
        const c = pathGen.centroid(wendakeEhenFeature) as [number, number];
        if (c && Number.isFinite(c[0]) && Number.isFinite(c[1])) logicalPt = c;
      } else if (selectedSub) {
        const matchSubLbl = projectedMapLabels.find(
          (l) =>
            l.action.type === 'sub' &&
            l.action.parentId === selectedSub.parentId &&
            l.action.subIndex === selectedSub.index - 1
        );
        if (matchSubLbl) {
          matchedLabelId = matchSubLbl.id;
          logicalPt = [matchSubLbl.x, matchSubLbl.y];
        } else {
          const subEntries = entriesRef.current.filter(
            (en) =>
              en.country?.id === selectedSub.parentId &&
              !en.isUsOnlyClipped &&
              (en.subIndex === selectedSub.index - 1 || en.subName === selectedSub.sub.name) &&
              en.kind !== 'continent-context' &&
              en.kind !== 'nuu-default'
          );
          if (subEntries.length > 0) {
            let sx = 0;
            let sy = 0;
            let cnt = 0;
            for (const en of subEntries) {
              const c = pathGen.centroid(en.feature) as [number, number];
              if (c && Number.isFinite(c[0]) && Number.isFinite(c[1])) {
                sx += c[0];
                sy += c[1];
                cnt++;
              }
            }
            if (cnt > 0) logicalPt = [sx / cnt, sy / cnt];
          }
          if (
            !logicalPt &&
            Number.isFinite(selectedSub.sub.cx) &&
            Number.isFinite(selectedSub.sub.cy) &&
            Math.abs(selectedSub.sub.cx) <= 180 &&
            Math.abs(selectedSub.sub.cy) <= 90
          ) {
            logicalPt = proj([selectedSub.sub.cx, selectedSub.sub.cy]) as [number, number] | null;
          }
        }
      } else {
        const matchLbl = projectedMapLabels.find((l) => {
          if (selectedMacro && l.action.type === 'macro') return l.action.key === selectedMacro;
          if (selectedCountryId === 'fc-57' && l.action.type === 'haida-toggle') return true;
          if (selectedCountryId && (l.action.type === 'country' || l.action.type === 'parent')) {
            return l.action.countryId === selectedCountryId;
          }
          return false;
        });
        if (matchLbl) {
          matchedLabelId = matchLbl.id;
          logicalPt = [matchLbl.x, matchLbl.y];
        } else if (selectedCountryId) {
          const matchedEntries = entriesRef.current.filter(
            (en) =>
              en.country?.id === selectedCountryId &&
              !en.isUsOnlyClipped &&
              en.kind !== 'continent-context' &&
              en.kind !== 'wabanaki-default'
          );
          if (matchedEntries.length > 0) {
            let sx = 0;
            let sy = 0;
            let cnt = 0;
            for (const en of matchedEntries) {
              const c = pathGen.centroid(en.feature) as [number, number];
              if (c && Number.isFinite(c[0]) && Number.isFinite(c[1])) {
                sx += c[0];
                sy += c[1];
                cnt++;
              }
            }
            if (cnt > 0) logicalPt = [sx / cnt, sy / cnt];
          }
        } else if (selectedMacro) {
          const macroEntries = entriesRef.current.filter(
            (en) =>
              en.country?.macroCountry === selectedMacro &&
              !isTsuutina(en.country) &&
              en.kind !== 'continent-context'
          );
          if (macroEntries.length > 0) {
            let sx = 0;
            let sy = 0;
            let cnt = 0;
            for (const en of macroEntries) {
              const c = pathGen.centroid(en.feature) as [number, number];
              if (c && Number.isFinite(c[0]) && Number.isFinite(c[1])) {
                sx += c[0];
                sy += c[1];
                cnt++;
              }
            }
            if (cnt > 0) logicalPt = [sx / cnt, sy / cnt];
          }
        }
      }

      if (!logicalPt || !Number.isFinite(logicalPt[0]) || !Number.isFinite(logicalPt[1])) {
        selectedAnchorBaseRef.current = null;
        cb(null);
        return;
      }

      const svgX = viewTransform.k * logicalPt[0] + viewTransform.x;
      const svgY = viewTransform.k * logicalPt[1] + viewTransform.y;
      const rect = wrapperRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        selectedAnchorBaseRef.current = null;
        cb(null);
        return;
      }
      const sliceScale = Math.max(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
      const offsetX = (rect.width - LOGICAL_W * sliceScale) / 2;
      const offsetY = (rect.height - LOGICAL_H * sliceScale) / 2;
      const pxX = offsetX + svgX * sliceScale;
      const pxY = offsetY + svgY * sliceScale;

      let textRight: number | undefined;
      let textBottom: number | undefined;
      let textTop: number | undefined;
      const domSel = matchedLabelId
        ? `[data-map-label-id="${matchedLabelId}"]`
        : matchedCapitalDomId
        ? `[data-capital-label-id="${matchedCapitalDomId}"]`
        : null;
      selectedAnchorBaseRef.current = { logicalPt, domSel };
      if (domSel) {
        const lblEl = wrapperRef.current.querySelector(domSel);
        if (lblEl) {
          const box = lblEl.getBoundingClientRect();
          if (box.width > 0 && box.height > 0) {
            textRight = box.right - rect.left;
            textBottom = box.bottom - rect.top;
            textTop = box.top - rect.top;
          }
        }
      }

      cb({
        x: Math.max(24, Math.min(rect.width - 140, pxX)),
        y: Math.max(48, Math.min(rect.height - 64, pxY)),
        textRight,
        textBottom,
        textTop,
      });
    }, [
      projectionReady,
      kmlLoaded,
      selectedCountryId,
      selectedMacro,
      selectedSub,
      selectedCapitalId,
      selectedTreatyId,
      treatyRecords,
      treaty9Feature,
      wendakeEhenFeature,
      projectedMapLabels,
      viewTransform,
    ]);

    /** Project Modern Borders labels (Canadian provinces + North America & Caribbean countries only) */
    const projectedLabels = useMemo(() => {
      if (!projectionReady || !projectionRef.current) {
        return { provinces: [], countries: [] };
      }
      const proj = projectionRef.current;
      const provinces = CANADA_PROVINCE_LABELS.map((p) => {
        const pt = proj([p.lon, p.lat]) as [number, number] | null;
        return pt ? { ...p, x: pt[0], y: pt[1] } : null;
      }).filter((x): x is (typeof CANADA_PROVINCE_LABELS)[number] & { x: number; y: number } =>
        Boolean(x)
      );
      const countriesLbl = NA_CARIBBEAN_COUNTRY_LABELS.map((c) => {
        const pt = proj([c.lon, c.lat]) as [number, number] | null;
        return pt ? { ...c, x: pt[0], y: pt[1] } : null;
      }).filter((x): x is (typeof NA_CARIBBEAN_COUNTRY_LABELS)[number] & { x: number; y: number } =>
        Boolean(x)
      );
      return { provinces, countries: countriesLbl };
    }, [projectionReady, globeCenter]);

    const rotateGlobeModeRef = useRef(rotateGlobeMode);
    rotateGlobeModeRef.current = rotateGlobeMode;

    const applyGlobeRotation = useCallback(
      (rawLon: number, rawLat: number) => {
        if (!window.d3 || !projectionRef.current) return;
        let lon = rawLon;
        while (lon > 180) lon -= 360;
        while (lon < -180) lon += 360;
        const lat = Math.max(-82, Math.min(82, rawLat));

        globeCenterRef.current = [lon, lat];
        const proj = projectionRef.current;
        const isDefault = Math.abs(lon + 96) < 0.05 && Math.abs(lat - 52) < 0.05;
        proj.rotate([-lon, -lat, 0]).clipAngle(isDefault ? 88 : 90);
        const pathGen = window.d3.geoPath(proj);
        pathGenRef.current = pathGen;

        const cache = terrainCacheRef.current;
        if (cache) {
          const sphereD = pathGen({ type: 'Sphere' }) || '';
          const landD = cache.landFeats.length
            ? cache.landFeats.map((f) => pathGen(f) || '').filter(Boolean).join(' ')
            : cache.mergedFallbackLand
            ? pathGen(cache.mergedFallbackLand) || ''
            : '';
          const southLandD = cache.clippedSouth ? pathGen(cache.clippedSouth) || '' : '';
          const lakesD: string[] = [];
          for (const f of cache.lakeFeats) {
            const d = pathGen(f);
            if (d) lakesD.push(d);
          }
          const mbLakesD: string[] = [];
          for (const f of cache.mbLakeFeats) {
            const d = pathGen(f);
            if (d) mbLakesD.push(d);
          }
          setTerrainPaths({
            sphereD,
            nunaputWestClipD: pathGen(cache.nunaputWestGeo) || '',
            statimcWestClipD: pathGen(cache.statimcWestGeo) || '',
            statimcEastClipD: pathGen(cache.statimcEastGeo) || '',
            landD,
            southLandD,
            usClipD: cache.usGeo ? pathGen(cache.usGeo) || '' : '',
            canadaClipD: cache.caGeo ? pathGen(cache.caGeo) || '' : '',
            countryBordersD: pathGen(isDefault ? cache.naBordersMesh : cache.worldBordersMesh) || '',
          });
          setHydroPaths({ lakesD, mbLakesD });
        }

        // Re-project every mounted country shape so polygons remain glued to the rotated globe
        for (const en of entriesRef.current) {
          const nextD = pathGen(en.feature) || '';
          en.pathD = nextD;
          if (en.el) en.el.setAttribute('d', nextD);
        }
        const nunaputPaths = entriesRef.current
          .filter(
            (en) =>
              en.country?.id === 'fc-0' &&
              !en.isNunaput &&
              (en.subIndex === 0 || en.subIndex === 2) &&
              en.pathD
          )
          .map((en) => en.pathD)
          .join(' ');
        setNunavutNunakputClipD(nunaputPaths);

        layerPoolRef.current = new WeakMap();
        setGlobeCenter([lon, lat]);
        restyleAllEntries();
      },
      [restyleAllEntries]
    );

    const scheduleGlobeRotation = useCallback(
      (lon: number, lat: number) => {
        pendingRotateRef.current = [lon, lat];
        if (rotateRafRef.current !== null) return;
        rotateRafRef.current = window.requestAnimationFrame(() => {
          rotateRafRef.current = null;
          const next = pendingRotateRef.current;
          pendingRotateRef.current = null;
          if (next) applyGlobeRotation(next[0], next[1]);
        });
      },
      [applyGlobeRotation]
    );

    /** Imperative handle for zoom buttons (+ / − / Reset) */
    useImperativeHandle(
      ref,
      () => ({
        zoomIn: () => {
          if (!window.d3 || !svgRef.current || !zoomBehaviorRef.current) return;
          window.d3
            .select(svgRef.current)
            .interrupt()
            .transition()
            .duration(320)
            .ease(window.d3.easeCubicOut)
            .call(zoomBehaviorRef.current.scaleBy, 1.55);
        },
        zoomOut: () => {
          if (!window.d3 || !svgRef.current || !zoomBehaviorRef.current) return;
          window.d3
            .select(svgRef.current)
            .interrupt()
            .transition()
            .duration(320)
            .ease(window.d3.easeCubicOut)
            .call(zoomBehaviorRef.current.scaleBy, 1 / 1.55);
        },
        resetZoom: () => {
          applyGlobeRotation(-96, 52);
          if (!window.d3 || !svgRef.current || !zoomBehaviorRef.current) return;
          window.d3
            .select(svgRef.current)
            .interrupt()
            .transition()
            .duration(520)
            .ease(window.d3.easeCubicInOut)
            .call(zoomBehaviorRef.current.transform, window.d3.zoomIdentity);
        },
      }),
      [applyGlobeRotation]
    );

    const invK = 1 / Math.max(0.4, displayK);
    const strokeK = 1 / Math.pow(Math.max(0.4, displayK), 0.78);
    const blurScale = 1 / Math.pow(Math.max(1, displayK), 0.55);
    const effectiveJsxHoveredId = hoveredId ?? jsxHoveredId;
    const isInuitFront =
      selectedCountryId === 'fc-0' || selectedLanguageGroup === 'inuit';

    const inuitVisualLayer = (
      <g
        mask={terrainPaths.landD ? 'url(#ee-land-and-shores-mask)' : undefined}
        clipPath={terrainPaths.landD ? 'url(#ee-land-clip)' : undefined}
        pointerEvents="none"
      >
        <g ref={inuitSharpFullGroupRef} opacity="0.86" />

        {/* Single-color Nunaput: blurred against Nunakput & Nunavut, crisp along southern Dene border & ocean shores */}
        <g clipPath={nunavutNunakputClipD ? 'url(#ee-nunavut-nunakput-clip)' : undefined}>
          <g ref={nunaputDisplayGroupRef} opacity="0.55">
            <use href="#ee-fill-nunaput" filter="url(#ee-nunaput-blur)" />
            {terrainPaths.landD && (
              <use href="#ee-fill-nunaput" mask="url(#ee-shore-rim-mask)" />
            )}
          </g>
        </g>
      </g>
    );

    const tileProjScale = projectionReady && projectionRef.current ? projectionRef.current.scale() : 0;
    const tileProjTranslate: [number, number] =
      projectionReady && projectionRef.current
        ? (projectionRef.current.translate() as [number, number])
        : [LOGICAL_W * 0.5, LOGICAL_H * 0.5];

    return (
      <div
        ref={wrapperRef}
        className={`atlas-d3-canvas relative w-full h-full overflow-hidden ${
          rotateGlobeMode ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        onContextMenu={(ev) => {
          if (rotateDragRef.current.active) ev.preventDefault();
        }}
        onPointerDown={(ev) => {
          const shouldRotate =
            rotateGlobeMode ||
            ev.button === 2 ||
            ev.shiftKey ||
            (ev.button === 0 && zoomKRef.current <= 0.72);
          if (!shouldRotate) return;
          if ((ev.target as HTMLElement | null)?.closest?.('[data-atlas-index],[data-globe-ctrl]')) {
            return;
          }
          rotateDragRef.current = {
            active: true,
            startX: ev.clientX,
            startY: ev.clientY,
            startLon: globeCenterRef.current[0],
            startLat: globeCenterRef.current[1],
          };
          clearHoverTipNow();
          try {
            ev.currentTarget.setPointerCapture(ev.pointerId);
          } catch {
            // ignore
          }
        }}
        onPointerMove={(ev) => {
          if (!rotateDragRef.current.active) return;
          const dx = ev.clientX - rotateDragRef.current.startX;
          const dy = ev.clientY - rotateDragRef.current.startY;
          const sens = 0.24 / Math.max(0.45, Math.min(2.2, zoomKRef.current));
          scheduleGlobeRotation(
            rotateDragRef.current.startLon - dx * sens,
            rotateDragRef.current.startLat + dy * sens
          );
        }}
        onPointerUp={(ev) => {
          if (!rotateDragRef.current.active) return;
          rotateDragRef.current.active = false;
          try {
            if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
              ev.currentTarget.releasePointerCapture(ev.pointerId);
            }
          } catch {
            // ignore
          }
        }}
        onPointerCancel={() => {
          rotateDragRef.current.active = false;
        }}
        onMouseMove={(ev) => {
          lastPointerClientRef.current = { x: ev.clientX, y: ev.clientY };
        }}
        onMouseLeave={() => {
          lastPointerClientRef.current = null;
          pointerDownRef.current = false;
          setHoveredReserveId(null);
          scheduleMapHoverId(null);
          clearHoverTipNow();
        }}
      >
        {/* High-resolution external Esri World Physical + World Shaded Relief base tile layer */}
        {projectionReady && tileProjScale > 0 && (
          <OrthographicEsriTileLayer
            ref={tileLayerRef}
            logicalW={LOGICAL_W}
            logicalH={LOGICAL_H}
            projScale={tileProjScale}
            projTranslate={tileProjTranslate}
            centerLonDeg={globeCenter[0]}
            centerLatDeg={globeCenter[1]}
            clipAngleDeg={
              Math.abs(globeCenter[0] + 96) < 0.05 && Math.abs(globeCenter[1] - 52) < 0.05
                ? 88
                : 90
            }
            transform={viewTransform}
          />
        )}

        {/* Layer 1: Country Fills & Existing SVG Blur Filters (preserved intact, pointer-events-none) */}
        <svg
          viewBox={`0 0 ${LOGICAL_W} ${LOGICAL_H}`}
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 z-[1] w-full h-full block"
          aria-hidden="true"
        >
          <defs>
            {/* Unified fuzzy fill source rendered via a SINGLE pure Gaussian blur pass so adjacent colors blend seamlessly with zero darkening */}
            <g id="ee-fill-fuzzy-unified" ref={visualFuzzyUnifiedGroupRef} />
            <g id="ee-fill-ndakimenan" ref={visualNdakimenanGroupRef} />
            <g id="ee-fill-nitaskinan-fuzzy" ref={visualNitaskinanFuzzyRef} />
            <g id="ee-fill-statimc-blur" ref={visualStatimcBlurGroupRef} />
            <g id="ee-fill-nunaput" ref={nunaputWashGroupRef} />
            <g id="ee-fill-nunaput-active" ref={nunaputActiveWashGroupRef} />

            <linearGradient id="ee-lax-yuup-blend" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C7A84E" />
              <stop offset="42%" stopColor="#A89A60" />
              <stop offset="68%" stopColor="#6D837D" />
              <stop offset="100%" stopColor="#497391" />
            </linearGradient>

            {/* Pure Gaussian blur for seamless inter-country color blending (no slope boost, no SourceGraphic merge => zero dark borders) */}
            <filter id="ee-seamless-blur" x="-12%" y="-12%" width="124%" height="124%">
              <feGaussianBlur stdDeviation={2.8 * blurScale} />
            </filter>

            {/* Nunaput always-blurred internal border filter against Nunakput & Nunavut */}
            <filter id="ee-nunaput-blur" x="-14%" y="-14%" width="128%" height="128%">
              <feGaussianBlur stdDeviation={3.0 * blurScale} />
            </filter>

            {/* Pure Gaussian blur for retracted interior cutout so Denendeh & St'aschinuw blur directly into Inuit Nunangat with no empty seam */}
            <filter id="ee-inuit-seam-cutout-blur" x="-14%" y="-14%" width="128%" height="128%">
              <feGaussianBlur stdDeviation={3.0 * blurScale} />
            </filter>

            {/* Subtle shadow for refined smaller macro toggle markers */}
            <filter id="ee-dot-shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0.8" stdDeviation="1.1" floodColor="#1A1816" floodOpacity="0.28" />
            </filter>

            {/* Landmass clip path for infinite-resolution crisp ocean coastlines */}
            {terrainPaths.landD && (
              <clipPath id="ee-land-clip">
                <path d={terrainPaths.landD} />
                {terrainPaths.southLandD && <path d={terrainPaths.southLandD} />}
              </clipPath>
            )}

            {/* Landmass + major lakes cutout mask so blurred territory edges NEVER blur coastlines or lakeshores */}
            {terrainPaths.landD && (
              <mask
                id="ee-land-and-shores-mask"
                maskUnits="userSpaceOnUse"
                x="-1200"
                y="-1200"
                width="3800"
                height="3600"
              >
                <rect x="-1200" y="-1200" width="3800" height="3600" fill="#000000" />
                <path d={terrainPaths.landD} fill="#FFFFFF" />
                {terrainPaths.southLandD && <path d={terrainPaths.southLandD} fill="#FFFFFF" />}
                {hydroPaths.lakesD.map((d, i) => (
                  <path key={`lsm-lk-${i}`} d={d} fill="#000000" />
                ))}
                {hydroPaths.mbLakesD.map((d, i) => (
                  <path key={`lsm-mb-${i}`} d={d} fill="#000000" />
                ))}
              </mask>
            )}

            {/* Water-edge shoreline rim mask: keeps coasts and lakeshores 100% solid & crisp while inland borders stay blurred */}
            {terrainPaths.landD && (
              <mask
                id="ee-shore-rim-mask"
                maskUnits="userSpaceOnUse"
                x="-1200"
                y="-1200"
                width="3800"
                height="3600"
              >
                <rect x="-1200" y="-1200" width="3800" height="3600" fill="#000000" />
                <path
                  d={terrainPaths.landD}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={7.0 * blurScale}
                  strokeLinejoin="round"
                />
                {terrainPaths.southLandD && (
                  <path
                    d={terrainPaths.southLandD}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={7.0 * blurScale}
                    strokeLinejoin="round"
                  />
                )}
                {hydroPaths.lakesD.map((d, i) => (
                  <path
                    key={`srm-lk-${i}`}
                    d={d}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={7.0 * blurScale}
                    strokeLinejoin="round"
                  />
                ))}
                {hydroPaths.mbLakesD.map((d, i) => (
                  <path
                    key={`srm-mb-${i}`}
                    d={d}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={7.0 * blurScale}
                    strokeLinejoin="round"
                  />
                ))}
              </mask>
            )}

            {/* Cut Denendeh + St'aschinuw interior out of Inuit Nunangat while keeping the seam white so blurred fills blend directly into Inuit Nunangat with zero blank gap */}
            <mask
              id="ee-dene-stasch-cutout"
              maskUnits="userSpaceOnUse"
              x="-1200"
              y="-1200"
              width="3800"
              height="3600"
            >
              <rect x="-1200" y="-1200" width="3800" height="3600" fill="#FFFFFF" />
              <g
                stroke="#FFFFFF"
                strokeWidth={10.5 * blurScale}
                strokeLinejoin="round"
                filter="url(#ee-inuit-seam-cutout-blur)"
              >
                <g ref={deneStaschCutoutGroupRef} />
                <g ref={deneStaschFuzzyCutoutGroupRef} />
              </g>
            </mask>

            {/* Clip Nunaput to Nunavut + Nunakput so its internal borders blur while its southern Dene border is crisp & sharp */}
            {nunavutNunakputClipD && (
              <clipPath id="ee-nunavut-nunakput-clip">
                <path d={nunavutNunakputClipD} />
              </clipPath>
            )}

            {/* Split St̓át̓imc Tmícw (fc-22) cleanly down the interior chord: sharp west, blurry east */}
            {terrainPaths.statimcWestClipD && (
              <clipPath id="ee-statimc-west-clip">
                <path d={terrainPaths.statimcWestClipD} />
              </clipPath>
            )}
            {terrainPaths.statimcEastClipD && (
              <clipPath id="ee-statimc-east-clip">
                <path d={terrainPaths.statimcEastClipD} />
              </clipPath>
            )}

            {/* Cut Manitoba major lakes cleanly out of Mitchif Piyii (fc-12) */}
            <mask
              id="ee-mitchif-mb-lakes-mask"
              maskUnits="userSpaceOnUse"
              x="-1200"
              y="-1200"
              width="3800"
              height="3600"
            >
              <rect x="-1200" y="-1200" width="3800" height="3600" fill="#FFFFFF" />
              {hydroPaths.mbLakesD.map((d, i) => (
                <path key={`mblm-${i}`} d={d} fill="#000000" />
              ))}
            </mask>

            {/* Exact United States clip path for Wabanaki US-side & Denendeh Alaska-side shading */}
            {terrainPaths.usClipD && (
              <clipPath id="ee-us-clip">
                <path d={terrainPaths.usClipD} />
              </clipPath>
            )}

            {/* Exact Canada clip path for hard border cutoff when Canada + Indigenous Countries is ON */}
            {terrainPaths.canadaClipD && (
              <clipPath id="ee-canada-clip">
                <path d={terrainPaths.canadaClipD} />
              </clipPath>
            )}
          </defs>

          {/* Zoomable / pannable curved Orthographic globe visual fills group */}
          <g ref={fillsViewportRef}>
            {/* Crisp outer Orthographic globe rim over the Esri base map */}
            {terrainPaths.sphereD && (
              <path
                d={terrainPaths.sphereD}
                fill="none"
                stroke="#6E8696"
                strokeWidth={0.9 * strokeK}
                pointerEvents="none"
              />
            )}

            {/* FIRST COUNTRIES LAYER + SINGLE-COMPOSITED FILL GROUPS (passive controlled by Shape Opacity; active hovered/clicked always full opaque) */}
            <g
              style={{ display: showIndigenousCountries ? 'inline' : 'none' }}
              clipPath={canadaOnly && terrainPaths.canadaClipD ? 'url(#ee-canada-clip)' : undefined}
            >
              {/* Passive / non-active country shapes scaled by Shape Opacity slider */}
              <g opacity={countryOpacity}>
                {/* Inuit stays permanently mounted so hover/selection never unmounts its SVG refs; cutout mask lifts when Inuit is selected or language-filtered */}
                <g mask={!isInuitFront ? 'url(#ee-dene-stasch-cutout)' : undefined}>
                  {inuitVisualLayer}
                </g>

                {/* Masked dimmed & sibling layers so coastlines/lakeshores never blur */}
                <g
                  mask={terrainPaths.landD ? 'url(#ee-land-and-shores-mask)' : undefined}
                  clipPath={terrainPaths.landD ? 'url(#ee-land-clip)' : undefined}
                  pointerEvents="none"
                >
                  <g ref={visualDimmedGroupRef} opacity="0.22" />
                  <g ref={visualSiblingGroupRef} opacity="0.44" />
                </g>

                {/* Single unified seamless fuzzy fill layer (pure Gaussian blur over opaque puzzle pieces => imperceptible color blend!) */}
                <g
                  mask={terrainPaths.landD ? 'url(#ee-land-and-shores-mask)' : undefined}
                  clipPath={terrainPaths.landD ? 'url(#ee-land-clip)' : undefined}
                  pointerEvents="none"
                >
                  <g opacity="0.68">
                    <use href="#ee-fill-fuzzy-unified" />
                    <use href="#ee-fill-fuzzy-unified" filter="url(#ee-seamless-blur)" />
                    {terrainPaths.landD && (
                      <use href="#ee-fill-fuzzy-unified" mask="url(#ee-shore-rim-mask)" />
                    )}
                  </g>
                  {/* Ambient N'dakimenan wash matching Nunaput visibility */}
                  <g opacity="0.58">
                    <use href="#ee-fill-ndakimenan" />
                    <use href="#ee-fill-ndakimenan" filter="url(#ee-nunaput-blur)" />
                  </g>
                  {/* Nionwentsïo always keeps crisp sharp borders */}
                  <g ref={visualNionFuzzyRef} opacity="0.76" />
                </g>

                {/* BC Coast exact-border countries (sharp, never blurred) sit ABOVE unified fuzzy layer so coastal borders are solely visible and inland countries (like Tsilhqot'in Nen) start cleanly at their borders */}
                <g
                  mask={terrainPaths.landD ? 'url(#ee-land-and-shores-mask)' : undefined}
                  clipPath={terrainPaths.landD ? 'url(#ee-land-clip)' : undefined}
                  pointerEvents="none"
                >
                  <g ref={visualExactCoastGroupRef} opacity="0.72" />
                </g>

                {/* Single-composited pale US veils & Denendeh Alaska tint (masked to land+shores) */}
                <g
                  mask={terrainPaths.landD ? 'url(#ee-land-and-shores-mask)' : undefined}
                  clipPath={terrainPaths.landD ? 'url(#ee-land-clip)' : undefined}
                  pointerEvents="none"
                >
                  <g
                    ref={usLightRestGroupRef}
                    clipPath={terrainPaths.usClipD ? 'url(#ee-us-clip)' : undefined}
                    opacity="0.28"
                  />
                  <g
                    ref={usLightActiveGroupRef}
                    clipPath={terrainPaths.usClipD ? 'url(#ee-us-clip)' : undefined}
                    opacity="0.12"
                  />
                  <g
                    ref={denendehAlaskaGroupRef}
                    clipPath={terrainPaths.usClipD ? 'url(#ee-us-clip)' : undefined}
                  />
                </g>
              </g>

              {/* Hovered or clicked shapes ALWAYS restore to full opaque color regardless of Shape Opacity */}
              <g
                mask={terrainPaths.landD ? 'url(#ee-land-and-shores-mask)' : undefined}
                clipPath={terrainPaths.landD ? 'url(#ee-land-clip)' : undefined}
                pointerEvents="none"
              >
                <g ref={visualActiveGroupRef} opacity="0.88" />
                <g ref={inuitSharpActiveGroupRef} opacity="0.92" />
                <g clipPath={nunavutNunakputClipD ? 'url(#ee-nunavut-nunakput-clip)' : undefined}>
                  <g ref={nunaputActiveDisplayGroupRef} opacity="0.84">
                    <use href="#ee-fill-nunaput-active" filter="url(#ee-nunaput-blur)" />
                    {terrainPaths.landD && (
                      <use href="#ee-fill-nunaput-active" mask="url(#ee-shore-rim-mask)" />
                    )}
                  </g>
                </g>
              </g>
            </g>

            {/* Whisper-soft glacial relation hint on Kalaallit Nunaat & Iñupiat Nunat when Inuit Nunangat is hovered/selected */}
            <g
              style={{ display: showIndigenousCountries ? 'inline' : 'none' }}
              mask={terrainPaths.landD ? 'url(#ee-land-and-shores-mask)' : undefined}
              clipPath={terrainPaths.landD ? 'url(#ee-land-clip)' : undefined}
              pointerEvents="none"
            >
              <g ref={inuitContextHintGroupRef} opacity="0.28" />
            </g>
          </g>
        </svg>

        {/* Layer 2: High-DPI Canvas overlay for all 3,379 Canada Aboriginal Lands (Reserves) polygons */}
        <canvas
          ref={reservesCanvasRef}
          className="pointer-events-none absolute inset-0 z-[2] w-full h-full block"
          aria-hidden="true"
        />

        {/* Layer 3: Interactive Hit Targets, Dotted/Modern Borders, Treaties, Labels & Capitals */}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${LOGICAL_W} ${LOGICAL_H}`}
          preserveAspectRatio="xMidYMid slice"
          className="relative z-[3] w-full h-full block cursor-grab active:cursor-grabbing"
          role="application"
          aria-label="Interactive curved Orthographic globe atlas of the Indigenous First Countries of Canada and North America"
          onMouseMove={(ev) => {
            if (!stateRef.current.showReserves) return;
            const target = ev.target as Element | null;
            const isCountryHitPath =
              target instanceof SVGPathElement && hoverTriggerByElRef.current.has(target);
            // pathEl handlers evaluate Reserves hover directly; handle canvas/backdrop or disabled-countries fallback here
            if (!isCountryHitPath || !stateRef.current.showIndigenousCountries) {
              if (!handleReserveHoverAtClient(ev.clientX, ev.clientY)) {
                clearHoverTipNow();
              }
            }
          }}
          onClick={(ev) => {
            pointerDownRef.current = false;
            clearHoverTipNow();
            if (stateRef.current.showReserves) {
              const resHit = hitTestReserveAtClient(ev.clientX, ev.clientY);
              if (resHit) {
                stateRef.current.onSelectReserve?.(resHit.record, true);
                return;
              }
            }
            stateRef.current.onOceanDeselect();
          }}
        >
          <defs>
            {terrainPaths.landD && (
              <clipPath id="ee-land-clip-hit">
                <path d={terrainPaths.landD} />
                {terrainPaths.southLandD && <path d={terrainPaths.southLandD} />}
              </clipPath>
            )}
            {terrainPaths.usClipD && (
              <clipPath id="ee-us-clip-hit">
                <path d={terrainPaths.usClipD} />
              </clipPath>
            )}
            {terrainPaths.canadaClipD && (
              <clipPath id="ee-canada-clip-hit">
                <path d={terrainPaths.canadaClipD} />
              </clipPath>
            )}
          </defs>

          <g ref={viewportRef}>
            {/* Interactive hit targets + Dotted/Solid Borders (hard-clipped to Canada when Canada Only is ON) */}
            <g clipPath={canadaOnly && terrainPaths.canadaClipD ? 'url(#ee-canada-clip-hit)' : undefined}>
              <g ref={contextGroupRef} />
              <g ref={alaskaGroupRef} />
              <g ref={countriesGroupRef} />
            </g>
            {/* Transparent clickable Manitoba major lakes hit targets — reveals Esri lake water & clicking water deselects */}
            {hydroPaths.mbLakesD.length > 0 && (
              <g clipPath={terrainPaths.landD ? 'url(#ee-land-clip-hit)' : undefined}>
                {hydroPaths.mbLakesD.map((d, i) => (
                  <path
                    key={`mblk-${i}`}
                    d={d}
                    fill="transparent"
                    stroke="none"
                    className="cursor-default"
                    onClick={(e) => {
                      e.stopPropagation();
                      stateRef.current.onHoverTip(null);
                      stateRef.current.onOceanDeselect();
                    }}
                  />
                ))}
              </g>
            )}
            {/* Conditional Treaty 9 (Nishnawbe Aski) overlay — shown ONLY when hovered or selected, always full opaque */}
            {showIndigenousCountries &&
              treaty9PathD &&
              (effectiveJsxHoveredId === 'treaty-9' || selectedCountryId === 'treaty-9') && (
                <path
                  d={treaty9PathD}
                  fill={colorOverrides['treaty-9'] ?? '#A54840'}
                  fillOpacity={selectedCountryId === 'treaty-9' ? 0.56 : 0.44}
                  stroke="#7D2E27"
                  strokeWidth={
                    (selectedCountryId === 'treaty-9' || effectiveJsxHoveredId === 'treaty-9' ? 1.8 : 1.15) *
                    strokeK
                  }
                  strokeOpacity={
                    selectedCountryId === 'treaty-9' || effectiveJsxHoveredId === 'treaty-9' ? 0.92 : 0.72
                  }
                  strokeDasharray={`${4.5 * strokeK} ${3.2 * strokeK}`}
                  className="cursor-pointer"
                  onMouseEnter={(ev) => {
                    const pt = getContainerPoint(ev.nativeEvent);
                    const fmt = formatDisplayByMode({
                      primary: 'Nishnawbe Aski',
                      script: 'ᐊᓂᐦᔑᓈᐯ ᐊᔅᑭ',
                      subtitle: 'Treaty 9 (1905–1906)',
                      country: NISHNAWBE_ASKI_COUNTRY,
                      mode: stateRef.current.labelMode,
                    });
                    scheduleMapHoverId('treaty-9');
                    scheduleTipTask(() =>
                      stateRef.current.onHoverTip({
                        title: fmt.title,
                        script: fmt.script,
                        subtitle: fmt.subtitle,
                        x: pt.x,
                        y: pt.y,
                      })
                    );
                  }}
                  onMouseMove={(ev) => {
                    const cx = ev.clientX;
                    const cy = ev.clientY;
                    scheduleTipTask(() => {
                      const pt = getContainerPointFromClient(cx, cy);
                      const fmt = formatDisplayByMode({
                        primary: 'Nishnawbe Aski',
                        script: 'ᐊᓂᐦᔑᓈᐯ ᐊᔅᑭ',
                        subtitle: 'Treaty 9 (1905–1906)',
                        country: NISHNAWBE_ASKI_COUNTRY,
                        mode: stateRef.current.labelMode,
                      });
                      stateRef.current.onHoverTip({
                        title: fmt.title,
                        script: fmt.script,
                        subtitle: fmt.subtitle,
                        x: pt.x,
                        y: pt.y,
                      });
                    });
                  }}
                  onMouseLeave={() => {
                    scheduleMapHoverId(null);
                    clearHoverTipNow();
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    clearHoverTipNow();
                    stateRef.current.onSelectCountry(NISHNAWBE_ASKI_COUNTRY, false);
                  }}
                />
              )}

            {/* Historic Wendake Ęhen (Old Huronia) overlay — faded/transparent, shown ONLY when Nionwentsïo (fc-4) or Wendake Ęhen is spotlighted */}
            {showIndigenousCountries &&
              wendakeEhenPathD &&
              (selectedCountryId === 'fc-4' || selectedCountryId === 'wendake-ehen') && (
                <g>
                  <path
                    d={wendakeEhenPathD}
                    fill={colorOverrides['wendake-ehen'] ?? '#7C6591'}
                    fillOpacity={
                      selectedCountryId === 'wendake-ehen'
                        ? 0.34
                        : effectiveJsxHoveredId === 'wendake-ehen'
                        ? 0.28
                        : 0.18
                    }
                    stroke="#5B446F"
                    strokeWidth={
                      (selectedCountryId === 'wendake-ehen' ||
                      effectiveJsxHoveredId === 'wendake-ehen'
                        ? 1.5
                        : 1.0) * strokeK
                    }
                    strokeOpacity={
                      selectedCountryId === 'wendake-ehen' ||
                      effectiveJsxHoveredId === 'wendake-ehen'
                        ? 0.72
                        : 0.48
                    }
                    strokeDasharray={`${3.5 * strokeK} ${2.5 * strokeK}`}
                    className="cursor-pointer"
                    onMouseEnter={(ev) => {
                      const pt = getContainerPoint(ev.nativeEvent);
                      const fmt = formatDisplayByMode({
                        primary: 'Wendake Ęhen',
                        subtitle: 'Old Huronia (pre-1649)',
                        country: WENDAKE_EHEN_COUNTRY,
                        mode: stateRef.current.labelMode,
                      });
                      scheduleMapHoverId('wendake-ehen');
                      scheduleTipTask(() =>
                        stateRef.current.onHoverTip({
                          title: fmt.title,
                          script: fmt.script,
                          subtitle: fmt.subtitle,
                          x: pt.x,
                          y: pt.y,
                        })
                      );
                    }}
                    onMouseMove={(ev) => {
                      const cx = ev.clientX;
                      const cy = ev.clientY;
                      scheduleTipTask(() => {
                        const pt = getContainerPointFromClient(cx, cy);
                        const fmt = formatDisplayByMode({
                          primary: 'Wendake Ęhen',
                          subtitle: 'Old Huronia (pre-1649)',
                          country: WENDAKE_EHEN_COUNTRY,
                          mode: stateRef.current.labelMode,
                        });
                        stateRef.current.onHoverTip({
                          title: fmt.title,
                          script: fmt.script,
                          subtitle: fmt.subtitle,
                          x: pt.x,
                          y: pt.y,
                        });
                      });
                    }}
                    onMouseLeave={() => {
                      scheduleMapHoverId(null);
                      clearHoverTipNow();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      clearHoverTipNow();
                      stateRef.current.onSelectCountry(WENDAKE_EHEN_COUNTRY, true);
                    }}
                  />
                  {wendakeEhenCenter && (
                    <text
                      x={wendakeEhenCenter[0]}
                      y={wendakeEhenCenter[1] - 8 * (1 / Math.min(6.0, Math.max(0.4, displayK)))}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={
                        10.5 *
                        (1 / Math.min(6.0, Math.max(0.4, displayK))) *
                        (displayK <= 1.5 ? 1 : Math.min(1.65, Math.pow(displayK / 1.5, 0.38)))
                      }
                      fontStyle="italic"
                      fontWeight={selectedCountryId === 'wendake-ehen' ? '600' : '400'}
                      fontFamily="'Andika', 'Noto Sans', sans-serif"
                      fill={selectedCountryId === 'wendake-ehen' ? '#8C1D2B' : '#3E304A'}
                      fillOpacity={selectedCountryId === 'wendake-ehen' ? 0.96 : 0.72}
                      stroke="#FAF8F4"
                      strokeWidth={2.6 * (1 / Math.min(6.0, Math.max(0.4, displayK)))}
                      strokeOpacity="0.88"
                      paintOrder="stroke"
                      pointerEvents="none"
                      className="select-none diacritic-safe"
                    >
                      {labelMode === 'english' ? 'Old Huronia' : 'Wendake Ęhen'}
                    </text>
                  )}
                </g>
              )}

            {/* TREATY VIEW LAYER (bolder dotted bounds + accessible simplified labels, OR singled-out filled treaty) */}
            {showTreaties && treatyRecords.length > 0 && (
              <g>
                {!selectedTreatyId ? (
                  <>
                    <g pointerEvents="none">
                      {treatyRecords.map((t) => {
                        const isHov = hoveredTreatyId === t.id;
                        return (
                          <path
                            key={`tr-bound-${t.id}`}
                            d={t.pathD}
                            fill="none"
                            stroke={isHov ? '#3D152E' : '#562540'}
                            strokeWidth={(isHov ? 2.25 : 1.7) * strokeK}
                            strokeOpacity={isHov ? 0.96 : 0.86}
                            strokeDasharray={`${4.2 * strokeK} ${3.0 * strokeK}`}
                            strokeLinejoin="round"
                            strokeLinecap="round"
                          />
                        );
                      })}
                    </g>
                    <g className="select-none">
                      {projectedTreatyLabels.map((lbl) => {
                        const isHov = hoveredTreatyId === lbl.treaty.id;
                        const lineStep = lbl.fontSize * 1.12;
                        const topY = lbl.y - ((lbl.lines.length - 1) * lineStep) / 2;
                        return (
                          <text
                            key={`tr-lbl-${lbl.treaty.id}`}
                            x={lbl.x}
                            y={topY}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={lbl.fontSize}
                            fontWeight={isHov ? '700' : '600'}
                            fill={isHov ? '#3D152E' : '#562540'}
                            stroke="#FAF8F4"
                            strokeWidth={3.4 * invK}
                            strokeOpacity="0.96"
                            strokeLinejoin="round"
                            paintOrder="stroke"
                            className="cursor-pointer"
                            onMouseEnter={(ev) => {
                              setHoveredTreatyId(lbl.treaty.id);
                              const cx = ev.clientX;
                              const cy = ev.clientY;
                              scheduleTipTask(() => {
                                const pt = getContainerPointFromClient(cx, cy);
                                stateRef.current.onHoverTip({
                                  title: lbl.treaty.shortName,
                                  subtitle: `${lbl.treaty.ename}\n${lbl.treaty.category}`,
                                  x: pt.x,
                                  y: pt.y,
                                });
                              });
                            }}
                            onMouseMove={(ev) => {
                              const cx = ev.clientX;
                              const cy = ev.clientY;
                              scheduleTipTask(() => {
                                const pt = getContainerPointFromClient(cx, cy);
                                stateRef.current.onHoverTip({
                                  title: lbl.treaty.shortName,
                                  subtitle: `${lbl.treaty.ename}\n${lbl.treaty.category}`,
                                  x: pt.x,
                                  y: pt.y,
                                });
                              });
                            }}
                            onMouseLeave={() => {
                              setHoveredTreatyId(null);
                              clearHoverTipNow();
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              clearHoverTipNow();
                              onSelectTreaty?.(lbl.treaty, true);
                              zoomToFeatures([lbl.treaty.feature], 3.4);
                            }}
                          >
                            {lbl.lines.map((ln, idx) => (
                              <tspan key={idx} x={lbl.x} y={topY + idx * lineStep}>
                                {ln}
                              </tspan>
                            ))}
                          </text>
                        );
                      })}
                    </g>
                  </>
                ) : (
                  <>
                    <g pointerEvents="none">
                      {treatyRecords
                        .filter((t) => t.id !== selectedTreatyId)
                        .map((t) => (
                          <path
                            key={`tr-dim-${t.id}`}
                            d={t.pathD}
                            fill="none"
                            stroke="#562540"
                            strokeWidth={1.15 * strokeK}
                            strokeOpacity={0.34}
                            strokeDasharray={`${3.8 * strokeK} ${3.0 * strokeK}`}
                            strokeLinejoin="round"
                          />
                        ))}
                    </g>
                    {(() => {
                      const selT = treatyRecords.find((t) => t.id === selectedTreatyId);
                      if (!selT) return null;
                      const isHov = hoveredTreatyId === selT.id;
                      return (
                        <path
                          key={`tr-sel-${selT.id}`}
                          d={selT.pathD}
                          fill="#562540"
                          fillOpacity={isHov ? 0.42 : 0.30}
                          stroke="#3D152E"
                          strokeWidth={2.4 * strokeK}
                          strokeOpacity={0.96}
                          strokeDasharray={`${4.6 * strokeK} ${3.0 * strokeK}`}
                          strokeLinejoin="round"
                          className="cursor-pointer"
                          onMouseEnter={(ev) => {
                            setHoveredTreatyId(selT.id);
                            const cx = ev.clientX;
                            const cy = ev.clientY;
                            scheduleTipTask(() => {
                              const pt = getContainerPointFromClient(cx, cy);
                              stateRef.current.onHoverTip({
                                title: selT.shortName,
                                subtitle: `${selT.ename}\n${selT.category}`,
                                x: pt.x,
                                y: pt.y,
                              });
                            });
                          }}
                          onMouseMove={(ev) => {
                            const cx = ev.clientX;
                            const cy = ev.clientY;
                            scheduleTipTask(() => {
                              const pt = getContainerPointFromClient(cx, cy);
                              stateRef.current.onHoverTip({
                                title: selT.shortName,
                                subtitle: `${selT.ename}\n${selT.category}`,
                                x: pt.x,
                                y: pt.y,
                              });
                            });
                          }}
                          onMouseLeave={() => {
                            setHoveredTreatyId(null);
                            clearHoverTipNow();
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            clearHoverTipNow();
                            onSelectTreaty?.(selT, true);
                          }}
                        />
                      );
                    })()}
                    <g className="select-none">
                      {projectedTreatyLabels.map((lbl) => {
                        const lineStep = lbl.fontSize * 1.12;
                        const topY = lbl.y - ((lbl.lines.length - 1) * lineStep) / 2;
                        return (
                          <text
                            key={`tr-sellbl-${lbl.treaty.id}`}
                            x={lbl.x}
                            y={topY}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={lbl.fontSize}
                            fontWeight="700"
                            fill="#3D152E"
                            stroke="#FAF8F4"
                            strokeWidth={3.6 * invK}
                            strokeOpacity="0.98"
                            strokeLinejoin="round"
                            paintOrder="stroke"
                            className="cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              stateRef.current.onHoverTip(null);
                              onSelectTreaty?.(lbl.treaty, true);
                            }}
                          >
                            {lbl.lines.map((ln, idx) => (
                              <tspan key={idx} x={lbl.x} y={topY + idx * lineStep}>
                                {ln}
                              </tspan>
                            ))}
                          </text>
                        );
                      })}
                    </g>
                  </>
                )}
              </g>
            )}

            {/* MODERN BORDERS OVERLAY (strictly controlled ONLY by Modern Borders toggle — always regular solid borders) */}
            {showModernBorders && (
              <g pointerEvents="none">
                {terrainPaths.countryBordersD && (
                  <path
                    d={terrainPaths.countryBordersD}
                    fill="none"
                    stroke="#3A342E"
                    strokeOpacity="0.78"
                    strokeWidth={1.15 * strokeK}
                    strokeLinejoin="round"
                  />
                )}
                {canadaBordersD.map((d, idx) => (
                  <path
                    key={`ca-prov-${idx}`}
                    d={d}
                    fill="none"
                    stroke="#4C453D"
                    strokeOpacity="0.72"
                    strokeWidth={0.95 * strokeK}
                    strokeLinejoin="round"
                  />
                ))}
              </g>
            )}

            {/* MODERN COUNTRY & PROVINCE LABELS (only when Modern Borders toggle is enabled) */}
            {showModernBorders && (
              <g pointerEvents="none" className="select-none">
                {projectedLabels.countries.map((lbl) => {
                  if (lbl.tier === 'small' && displayK < 0.9) return null;
                  if (lbl.name === 'CANADA' && displayK >= 1.25) return null;
                  const fontSize =
                    (lbl.tier === 'major' ? 11.5 : lbl.tier === 'mid' ? 9.5 : 8.2) * invK;
                  return (
                    <text
                      key={`clbl-${lbl.name}`}
                      x={lbl.x}
                      y={lbl.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={fontSize}
                      fontWeight={lbl.tier === 'major' ? '600' : '500'}
                      letterSpacing={lbl.tier === 'major' ? `${1.4 * invK}px` : `${0.3 * invK}px`}
                      fill="#1A1816"
                      fillOpacity="0.86"
                      stroke="#FAF8F4"
                      strokeWidth={2.6 * invK}
                      strokeOpacity="0.86"
                      paintOrder="stroke"
                    >
                      {lbl.name}
                    </text>
                  );
                })}

                {displayK >= 0.6 &&
                  projectedLabels.provinces.map((p) => {
                    const showFull = displayK >= 1.35;
                    const fontSize = (showFull ? 9.5 : 8.6) * invK;
                    return (
                      <text
                        key={`plbl-${p.code}`}
                        x={p.x}
                        y={p.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={fontSize}
                        fontWeight="600"
                        letterSpacing={`${0.5 * invK}px`}
                        fill="#2A2622"
                        fillOpacity="0.90"
                        stroke="#FAF8F4"
                        strokeWidth={2.8 * invK}
                        strokeOpacity="0.88"
                        paintOrder="stroke"
                      >
                        {showFull ? p.name : p.code}
                      </text>
                    );
                  })}
              </g>
            )}

            {/* HALOED ON-THE-MAP INDIGENOUS LABELS (faded out in Treaty View so treaties stand out) */}
            {showIndigenousCountries && (
              <g className="select-none" opacity={showTreaties ? 0.16 : 1}>
                {(() => {
                  const anyBlackfootSubVisible =
                    splitSet.has('fc-14') ||
                    projectedMapLabels.some(
                      (p) => p.action.type === 'sub' && p.action.parentId === 'fc-14'
                    );
                  return projectedMapLabels.map((lbl) => {
                    const bfSubNation: HandTalkNation | null =
                      lbl.action.type === 'sub' && lbl.action.parentId === 'fc-14'
                        ? lbl.action.subIndex === 0 || /siksika|ᓱᖽᐧ/i.test(lbl.primary)
                          ? 'siksika'
                          : lbl.action.subIndex === 1 || /kainai|blood|ᖿᐟᖻᐟ/i.test(lbl.primary)
                          ? 'kainai'
                          : lbl.action.subIndex === 2 || /piik|peigan|pikuni|ᑯᖿᖹ/i.test(lbl.primary)
                          ? 'piikani'
                          : null
                        : null;
                    const isStoneyLabel = lbl.id === 'lbl-stoney';
                    const isGlyphOnlyMode = labelMode === 'only' && isStoneyLabel;
                  const labelInvK = 1 / Math.min(6.0, Math.max(0.4, displayK));
                  const growth =
                    displayK <= 1.5 ? 1 : Math.min(1.65, Math.pow(displayK / 1.5, 0.38));
                  const labelScale = labelInvK * growth;
                  const strokeW = (lbl.tier === 'major' ? 3.8 : 3.2) * labelScale;
                  const isLblHov = hoveredLabelId === lbl.id;
                  const lineStep = lbl.fontSize * 1.12;
                  const subtitleSize = lbl.subSize * 0.92;
                  const subtitleStep = lbl.subSize * 1.05;
                  const scriptStep = lbl.subSize * 1.1;

                  const renderedRows: Array<{
                    key: string;
                    text: string;
                    size: number;
                    step: number;
                    kind: 'primary' | 'subtitle' | 'script';
                  }> = lbl.line1Lines.map((ln, lIdx) => ({
                    key: `${lbl.id}-l1-${lIdx}`,
                    text: ln,
                    size: lbl.fontSize,
                    step: lineStep,
                    kind: 'primary',
                  }));
                  if (lbl.subtitleLine) {
                    lbl.subtitleLine.split('\n').forEach((subLn, sIdx) => {
                      renderedRows.push({
                        key: `${lbl.id}-sub-${sIdx}`,
                        text: subLn,
                        size: subtitleSize,
                        step: subtitleStep,
                        kind: 'subtitle',
                      });
                    });
                  }
                  if (lbl.line2) {
                    renderedRows.push({
                      key: `${lbl.id}-l2`,
                      text: lbl.line2,
                      size: lbl.subSize,
                      step: scriptStep,
                      kind: 'script',
                    });
                  }

                  const rawOffsets: number[] = [0];
                  for (let rIdx = 1; rIdx < renderedRows.length; rIdx++) {
                    rawOffsets.push(
                      rawOffsets[rIdx - 1] +
                        (renderedRows[rIdx - 1].step + renderedRows[rIdx].step) * 0.5
                    );
                  }
                  const centerShift =
                    rawOffsets.length > 0 ? rawOffsets[rawOffsets.length - 1] * 0.5 : 0;

                  return (
                    <g
                      key={lbl.id}
                      data-map-label-id={lbl.id}
                      transform={`translate(${lbl.x},${lbl.y})`}
                      opacity={lbl.fadeOpacity}
                      style={{
                        transition: 'opacity 180ms ease',
                        pointerEvents: lbl.fadeOpacity < 0.15 ? 'none' : 'auto',
                      }}
                      className="cursor-pointer"
                      onMouseEnter={() => {
                        setHoveredLabelId(lbl.id);
                        if (lbl.action.type === 'macro') {
                          scheduleMapHoverId(`macro-${lbl.action.key}`);
                        } else if (lbl.action.type === 'treaty9') {
                          scheduleMapHoverId('treaty-9');
                        } else if (lbl.action.type === 'haida-toggle') {
                          scheduleMapHoverId('fc-57');
                        } else if (
                          lbl.action.type === 'parent' ||
                          lbl.action.type === 'country'
                        ) {
                          scheduleMapHoverId(lbl.action.countryId);
                        } else if (lbl.action.type === 'sub') {
                          scheduleMapHoverId(`${lbl.action.parentId}-sub-${lbl.action.subIndex}`);
                        }
                      }}
                      onMouseLeave={() => {
                        setHoveredLabelId(null);
                        scheduleMapHoverId(null);
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        const st = stateRef.current;
                        const act = lbl.action;
                        const hadSelection = Boolean(st.selectedCountryId || st.selectedMacro);
                        st.onHoverTip(null);
                        if (act.type === 'macro') {
                          const mKey = act.key;
                          if (onClickMacroLabel) {
                            onClickMacroLabel(mKey, Boolean(st.isHovercardOpen));
                          } else {
                            if (st.selectedMacro === mKey) {
                              st.onToggleSplit(mKey);
                            } else {
                              st.onSelectMacro(mKey, Boolean(st.isHovercardOpen));
                            }
                          }
                          return;
                        }
                        if (act.type === 'haida-toggle') {
                          const haidaC = st.countries.find((x) => x.id === 'fc-57');
                          if (haidaC) {
                            if (onClickParentLabel) {
                              onClickParentLabel(haidaC, Boolean(st.isHovercardOpen));
                            } else {
                              st.onToggleSplit('fc-57');
                              st.onSelectCountry(haidaC, Boolean(st.isHovercardOpen));
                            }
                          }
                          return;
                        }
                        if (act.type === 'treaty9') {
                          st.onSelectCountry(NISHNAWBE_ASKI_COUNTRY, true);
                          if (!hadSelection && treaty9Feature) {
                            zoomToFeatures([treaty9Feature], 3.2);
                          }
                          return;
                        }
                        if (act.type === 'parent') {
                          const cid = act.countryId;
                          const c = st.countries.find((x) => x.id === cid);
                          if (c) {
                            if (onClickParentLabel) {
                              onClickParentLabel(c, Boolean(st.isHovercardOpen));
                            } else {
                              if (st.selectedCountryId === cid) {
                                st.onToggleSplit(cid);
                              } else {
                                st.onSelectCountry(c, Boolean(st.isHovercardOpen));
                              }
                            }
                          }
                          return;
                        }
                        if (act.type === 'country') {
                          const cid = act.countryId;
                          const c = st.countries.find((x) => x.id === cid);
                          if (c) {
                            st.onSelectCountry(c, true);
                            const feats = entriesRef.current
                              .filter(
                                (en) =>
                                  en.country?.id === cid &&
                                  en.kind !== 'wabanaki-default' &&
                                  en.kind !== 'continent-context'
                              )
                              .map((en) => en.feature);
                            if (feats.length && !hadSelection) {
                              zoomToFeatures(feats, 3.6);
                            }
                          }
                        } else if (act.type === 'sub') {
                          const pid = act.parentId;
                          const sidx = act.subIndex;
                          const c = st.countries.find((x) => x.id === pid);
                          if (c) {
                            st.onEnsureSplit(c.id);
                            const matchingEntry = entriesRef.current.find(
                              (en) =>
                                en.country?.id === pid &&
                                en.subIndex === sidx &&
                                !en.isUsOnlyClipped &&
                                en.kind !== 'continent-context'
                            );
                            const sub =
                              c.subGeoms?.[sidx] ??
                              (matchingEntry
                                ? {
                                    name:
                                      matchingEntry.subName ||
                                      matchingEntry.tooltipPrimary ||
                                      lbl.primary,
                                    d: matchingEntry.pathD,
                                    cx: lbl.x,
                                    cy: lbl.y,
                                  }
                                : null);
                            if (sub) {
                              st.onSelectSub(c, sub, sidx + 1, true);
                            } else {
                              st.onSelectCountry(c, true);
                            }
                            const feats = entriesRef.current
                              .filter(
                                (en) =>
                                  en.country?.id === pid &&
                                  en.subIndex === sidx &&
                                  en.kind !== 'continent-context'
                              )
                              .map((en) => en.feature);
                            if (feats.length && !hadSelection) {
                              zoomToFeatures(feats, pid === 'fc-0' ? 2.6 : 3.8);
                            }
                          }
                        }
                      }}
                    >
                      {!isGlyphOnlyMode && renderedRows.map((row, rIdx) => {
                        const yPos = rawOffsets[rIdx] - centerShift;
                        const isLblActive = isLblHov || lbl.isSelected;
                        if (row.kind === 'primary') {
                          return (
                            <text
                              key={row.key}
                              x={0}
                              y={yPos}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize={row.size}
                              fontWeight={lbl.isNotBold ? '400' : lbl.tier === 'major' ? '700' : '600'}
                              fontStyle={lbl.isItalic ? 'italic' : 'normal'}
                              fontFamily="'Andika', 'Noto Sans', 'Noto Sans Canadian Aboriginal', sans-serif"
                              fill={isLblActive ? '#8C1D2B' : '#1A1816'}
                              fillOpacity={isLblActive ? '1' : '0.95'}
                              stroke="#FAF8F4"
                              strokeWidth={strokeW}
                              strokeOpacity="0.95"
                              strokeLinejoin="round"
                              paintOrder="stroke"
                              className="diacritic-safe transition-colors duration-100"
                            >
                              {row.text}
                            </text>
                          );
                        }
                        if (row.kind === 'subtitle') {
                          return (
                            <text
                              key={row.key}
                              x={0}
                              y={yPos}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize={row.size}
                              fontWeight={lbl.isNotBold ? '400' : '500'}
                              fontStyle="normal"
                              fontFamily="'Andika', 'Noto Sans', sans-serif"
                              fill={isLblActive ? '#8C1D2B' : '#2B2622'}
                              fillOpacity={isLblActive ? '1' : '0.91'}
                              stroke="#FAF8F4"
                              strokeWidth={strokeW * 0.85}
                              strokeOpacity="0.93"
                              strokeLinejoin="round"
                              paintOrder="stroke"
                              className="diacritic-safe transition-colors duration-100"
                            >
                              {row.text}
                            </text>
                          );
                        }
                        return (
                          <text
                            key={row.key}
                            x={0}
                            y={yPos}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={row.size}
                            fontWeight={lbl.isNotBold ? '400' : '500'}
                            fontStyle={lbl.isItalic ? 'italic' : 'normal'}
                            fontFamily="'Noto Sans Canadian Aboriginal', 'Noto Sans Cherokee', 'Noto Sans Osage', 'Andika', 'Noto Sans', sans-serif"
                            fill={isLblActive ? '#8C1D2B' : '#2B2622'}
                            fillOpacity={isLblActive ? '1' : '0.91'}
                            stroke="#FAF8F4"
                            strokeWidth={strokeW * 0.9}
                            strokeOpacity="0.93"
                            strokeLinejoin="round"
                            paintOrder="stroke"
                            className="diacritic-safe native-script-fallback transition-colors duration-100"
                          >
                            {row.text}
                          </text>
                        );
                      })}
                      {/* Hand Talk native script symbols (hidden in English mode) */}
                      {labelMode !== 'english' && (() => {
                        const glyphFill = isLblHov || lbl.isSelected ? '#8C1D2B' : '#1A1816';
                        const glyphGap = 1.6 * labelScale;
                        const snugHalfW = renderedRows.length
                          ? Math.max(
                              ...renderedRows.map((r) => r.text.length * r.size * 0.252)
                            )
                          : 0;
                        const firstRowY = rawOffsets.length ? rawOffsets[0] - centerShift : 0;
                        const lastRowIdx = Math.max(0, renderedRows.length - 1);
                        const lastRowY = rawOffsets.length ? rawOffsets[lastRowIdx] - centerShift : 0;
                        const firstRowSize = renderedRows[0]?.size ?? lbl.fontSize;
                        const lastRowSize = renderedRows[lastRowIdx]?.size ?? lbl.fontSize;
                        // Shared size for individual Kainai/Siksika/Piikáni Country glyphs & Kitáwahsinnoon triplicate
                        const blackfootGlyphH = lbl.fontSize * 2.38;

                        if (isStoneyLabel) {
                          // Span from bottom of diacritic to top of accent/diacritic
                          const stoneyH =
                            labelMode === 'only'
                              ? lbl.fontSize * 2.45
                              : renderedRows.length > 1
                              ? lbl.fontSize * 2.65
                              : lbl.fontSize * 1.78;
                          if (labelMode === 'only') {
                            const gw = getHandTalkGlyphWidth('stoney', stoneyH);
                            return (
                              <HandTalkSvgGlyph
                                nation="stoney"
                                height={stoneyH}
                                x={-gw * 0.5}
                                y={-stoneyH * 0.5}
                                fillColor={glyphFill}
                              />
                            );
                          }
                          return (
                            <HandTalkSvgGlyph
                              nation="stoney"
                              height={stoneyH}
                              x={snugHalfW + 6.4 * labelScale}
                              y={-stoneyH * 0.51}
                              fillColor={glyphFill}
                            />
                          );
                        }

                        if (bfSubNation) {
                          const gw = getHandTalkGlyphWidth(bfSubNation, blackfootGlyphH);
                          // Align top of circle head with top of capital letter/syllabics line (including 'only' native view where syllabics stay visible next to the pictograph!)
                          const headTopRatio = HAND_TALK_HEAD_TOP_Y / HAND_TALK_VIEW_BOX_HEIGHT;
                          const capTopY = firstRowY - firstRowSize * 0.36;
                          const glyphY = capTopY - headTopRatio * blackfootGlyphH;
                          return (
                            <HandTalkSvgGlyph
                              nation={bfSubNation}
                              height={blackfootGlyphH}
                              x={-snugHalfW - glyphGap - gw}
                              y={glyphY}
                              fillColor={glyphFill}
                            />
                          );
                        }

                        if (lbl.id === 'lbl-blackfoot' && !anyBlackfootSubVisible) {
                          const trioOrder: HandTalkNation[] = ['siksika', 'kainai', 'piikani'];
                          const trioGap = 4.2 * labelScale;
                          const trioWidths = trioOrder.map((n) =>
                            getHandTalkGlyphWidth(n, blackfootGlyphH)
                          );
                          const totalW =
                            trioWidths.reduce((a, b) => a + b, 0) +
                            trioGap * (trioOrder.length - 1);
                          // Shift a tiny bit left and upwards slightly closer to ᖽᒣᖷᑊᓯᖺᐡ
                          const trioY =
                            labelMode === 'only'
                              ? firstRowY - firstRowSize * 0.62 - blackfootGlyphH
                              : lastRowY + lastRowSize * 0.56;
                          let curX = -totalW * 0.5 - 2.0 * labelScale;
                          return (
                            <g data-blackfoot-hand-talk-trio="true">
                              {trioOrder.map((n, idx) => {
                                const gx = curX;
                                curX += trioWidths[idx] + trioGap;
                                return (
                                  <HandTalkSvgGlyph
                                    key={n}
                                    nation={n}
                                    height={blackfootGlyphH}
                                    x={gx}
                                    y={trioY}
                                    fillColor={glyphFill}
                                  />
                                );
                              })}
                            </g>
                          );
                        }
                        return null;
                      })()}
                    </g>
                  );
                });
                })()}
              </g>
            )}

            {/* BORDERLESS FLAT CAMPFIRE MARKERS & NORMAL-CASE CAPITALS (lowest priority, faded in Treaty View) */}
            {showIndigenousCountries && (
              <g className="select-none" opacity={showTreaties ? 0.2 : 1}>
                {projectedCapitals.map((cap) => {
                  const capScale =
                    invK * (displayK <= 1.5 ? 1 : Math.min(1.25, Math.pow(displayK / 1.5, 0.25)));
                  const isCapHov = hoveredCapitalId === cap.id;
                  const isCapSel = selectedCapitalId === cap.id;
                  return (
                    <g
                      key={cap.id}
                      data-capital-label-id={cap.id}
                      transform={`translate(${cap.x},${cap.y}) scale(${capScale})`}
                      className="cursor-pointer"
                      onMouseEnter={(ev) => {
                        setHoveredCapitalId(cap.id);
                        const cx = ev.clientX;
                        const cy = ev.clientY;
                        scheduleTipTask(() => {
                          const pt = getContainerPointFromClient(cx, cy);
                          stateRef.current.onHoverTip({
                            title: cap.name,
                            script: cap.nativeScript,
                            subtitle: cap.role,
                            x: pt.x,
                            y: pt.y,
                          });
                        });
                      }}
                      onMouseMove={(ev) => {
                        const cx = ev.clientX;
                        const cy = ev.clientY;
                        scheduleTipTask(() => {
                          const pt = getContainerPointFromClient(cx, cy);
                          stateRef.current.onHoverTip({
                            title: cap.name,
                            script: cap.nativeScript,
                            subtitle: cap.role,
                            x: pt.x,
                            y: pt.y,
                          });
                        });
                      }}
                      onMouseLeave={() => {
                        setHoveredCapitalId(null);
                        clearHoverTipNow();
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        clearHoverTipNow();
                        stateRef.current.onSelectCapital?.(cap);
                      }}
                    >
                      {/* Invisible pointer hit padding + subtle borderless FlatCampfireIcon */}
                      <circle cx={0} cy={0} r={6.5} fill="transparent" />
                      <g
                        transform={
                          isCapHov || isCapSel
                            ? 'translate(-5.2,-5.2) scale(1.14)'
                            : 'translate(-4.5,-4.5)'
                        }
                        opacity={isCapHov || isCapSel ? 1 : 0.82}
                      >
                        <FlatCampfireIcon size={9} />
                      </g>
                      <text
                        x={6.0}
                        y={0.4}
                        textAnchor="start"
                        dominantBaseline="central"
                        fontSize="8.8"
                        fontFamily="'Andika', 'Noto Sans', 'Noto Sans Canadian Aboriginal', sans-serif"
                        fontWeight={isCapSel || isCapHov ? '600' : '400'}
                        letterSpacing="0.15px"
                        fill={isCapSel || isCapHov ? '#7A2416' : '#2C2620'}
                        stroke="#FAF8F4"
                        strokeWidth="2.7"
                        strokeOpacity="0.94"
                        strokeLinejoin="round"
                        paintOrder="stroke"
                      >
                        {cap.name}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}
          </g>
        </svg>

        <div
          data-globe-ctrl="true"
          className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5"
        >
          {(Math.abs(globeCenter[0] + 96) > 0.5 || Math.abs(globeCenter[1] - 52) > 0.5) && (
            <button
              type="button"
              onClick={() => {
                applyGlobeRotation(-96, 52);
                setRotateGlobeMode(false);
              }}
              className="px-2.5 py-1 text-[11px] font-medium rounded border border-[#C9BFAF] bg-[#FAF8F4]/92 text-[#1A1816] hover:bg-[#FAF8F4] shadow-xs backdrop-blur-sm cursor-pointer transition-colors"
              title="Return globe view to Canada"
            >
              Center Canada
            </button>
          )}
          <button
            type="button"
            aria-pressed={rotateGlobeMode}
            onClick={() => setRotateGlobeMode((v) => !v)}
            className={`px-2.5 py-1 text-[11px] font-medium rounded border shadow-xs backdrop-blur-sm cursor-pointer transition-colors ${
              rotateGlobeMode
                ? 'bg-[#1A1816] text-[#FAF8F4] border-[#1A1816]'
                : 'bg-[#FAF8F4]/92 text-[#1A1816] border-[#C9BFAF] hover:bg-[#FAF8F4]'
            }`}
            title="Toggle drag-to-rotate globe (or hold Shift + drag)"
          >
            {rotateGlobeMode ? 'Rotating Globe' : 'Rotate Globe'}
          </button>
        </div>

        {loadingError && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 bg-[#FAF8F4]/95 border border-[#A61C1C]/40 text-[#7F1515] px-3 py-1.5 rounded text-xs shadow-sm">
            {loadingError}
          </div>
        )}
      </div>
    );
  }
);
