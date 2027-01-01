import * as turf from '@turf/turf';
import type { CountryRecord } from '../types';

/** Minimal GeoJSON feature interface produced by KML/Turf parsing */
export interface KmlGeoFeature {
  type?: string;
  properties?: {
    name?: string;
    description?: string;
    fill?: string;
    stroke?: string;
    'fill-opacity'?: number;
    'stroke-opacity'?: number;
    'stroke-width'?: number;
    [key: string]: unknown;
  };
  geometry?: {
    type: string;
    coordinates: unknown;
  };
}

/**
 * Strip HTML tags (and decode common HTML entities) from a KML <description>.
 */
export function stripHtml(raw: string | undefined | null): string {
  if (!raw) return '';
  return String(raw)
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalize text for resilient keyword / hashtag matching:
 * - lowercase
 * - NFD accent decomposition + stripping combining marks
 * - special character folding (ł -> l, ı -> i, ɫ -> l, ə -> e, ŋ -> n)
 * - apostrophe & glottal stop removal (', ’, ʼ, ‘, `, ʔ, Ɂ)
 *
 * NOTE: Never use this for on-screen display! Always display the raw,
 * un-normalized feature.properties.name so orthographies & native scripts
 * appear untouched.
 */
export function normalizeShapeText(raw: string | undefined | null): string {
  if (!raw) return '';
  return String(raw)
    .toLowerCase()
    .replace(/ł|ɫ|ɬ|Ɫ/g, 'l')
    .replace(/ı/g, 'i')
    .replace(/ə/g, 'e')
    .replace(/ŋ/g, 'n')
    .replace(/ȟ|ħ/g, 'h')
    .replace(/š/g, 's')
    .replace(/č/g, 'c')
    .replace(/θ/g, 'th')
    .replace(/ʷ/g, 'w')
    .replace(/x̌/g, 'x')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’ʼ‘`ʔɁɂ:>?]/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Smart-match a KML GeoJSON feature by EITHER its <name> OR its <description>
 * (after stripping HTML tags from description). Supports plain keywords and
 * explicit hashtags such as #alaska-side, #canada-side, or #nunaput.
 */
export function matchesShape(
  feature: KmlGeoFeature | null | undefined,
  keywords: string[]
): boolean {
  if (!feature?.properties || keywords.length === 0) return false;
  const normName = normalizeShapeText(feature.properties.name);
  const normDesc = normalizeShapeText(stripHtml(feature.properties.description));
  if (!normName && !normDesc) return false;

  for (const kw of keywords) {
    const cleanKw = normalizeShapeText(kw);
    if (!cleanKw) continue;
    // Explicit hashtag match (check description and name)
    if (cleanKw.startsWith('#')) {
      const bare = cleanKw.slice(1);
      if (
        normDesc.includes(cleanKw) ||
        normName.includes(cleanKw) ||
        (bare && new RegExp(`(?:^|\\s|#)${escapeRegex(bare)}(?:$|\\s|[,.;:])`).test(normDesc))
      ) {
        return true;
      }
      continue;
    }
    if (normName.includes(cleanKw) || normDesc.includes(cleanKw)) {
      return true;
    }
  }
  return false;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Safe HTML escaper for Leaflet floating hover windowlets */
export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Detect whether a line is predominantly a non-Latin native script (Syllabics, Cherokee, Osage, etc.) */
function isNativeScriptLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  // Canadian Aboriginal Syllabics, Cherokee, Osage (U+104B0-U+104FF)
  const nativeChars = (
    trimmed.match(/[\u1400-\u167F\u13A0-\u13FF\uAB70-\uABBF]|\uD801[\uDCB0-\uDCFF]/g) || []
  ).length;
  const latinChars = (trimmed.match(/[A-Za-z\u00C0-\u024F]/g) || []).length;
  return nativeChars > 0 && nativeChars >= latinChars;
}

/**
 * Format dual-script names with English / Romanized name on top (standard bolding)
 * and native script underneath, preserving raw KML orthography verbatim.
 *
 * Explicitly ensures:
 * - Tsalagiyi -> "Tsalagiyi" on top, "ᏣᎳᎩᏱ" underneath
 * - Wazhazhe Mazhan / Wažaže Mązhą -> Romanized on top, Osage script underneath
 */
export function formatDualScriptName(
  rawName: string | undefined | null,
  feature?: KmlGeoFeature
): { primary: string; script?: string } {
  const raw = (rawName ?? '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
  if (!raw) return { primary: 'Unnamed territory' };

  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Explicit dual-script stacking rule for Tsalagiyi (Cherokee)
  if (feature ? matchesShape(feature, ['tsalagiyi', 'ᏣᎳᎩᏱ']) : /tsalagiyi|ᏣᎳᎩᏱ/i.test(raw)) {
    const latinLine = lines.find((l) => !isNativeScriptLine(l));
    const scriptLine = lines.find((l) => isNativeScriptLine(l));
    return {
      primary: latinLine || 'Tsalagiyi',
      script: scriptLine || 'ᏣᎳᎩᏱ',
    };
  }

  // Explicit dual-script stacking rule for Wazhazhe Mazhan (Osage)
  if (
    feature
      ? matchesShape(feature, ['wazhazhe', 'wazaze', '𐓏𐓘𐓻𐓘𐓻𐓟'])
      : /wazhazhe|wažaže|𐓏𐓘𐓻𐓘𐓻𐓟/i.test(raw)
  ) {
    const latinLine = lines.find((l) => !isNativeScriptLine(l));
    const scriptLine = lines.find((l) => isNativeScriptLine(l));
    return {
      primary: latinLine || 'Wazhazhe Mazhan',
      script: scriptLine || '𐓏𐓘𐓻𐓘𐓻𐓟 𐓀𐓘𐓻𐓘ⁿ',
    };
  }

  // General multi-line rule: English/Romanized line(s) on top, native script line(s) underneath
  if (lines.length >= 2) {
    const latinLines = lines.filter((l) => !isNativeScriptLine(l));
    const scriptLines = lines.filter((l) => isNativeScriptLine(l));
    if (latinLines.length > 0 && scriptLines.length > 0) {
      return {
        primary: latinLines.join(' · '),
        script: scriptLines.join(' · '),
      };
    }
    return {
      primary: lines[0],
      script: lines.slice(1).join(' · '),
    };
  }

  return { primary: raw };
}

export interface DisplayNameResult {
  primary: string;
  script?: string;
  subtitle?: string;
}

/**
 * Rule-based display name overrides evaluated via matchesShape() BEFORE
 * automatic scrubbing. Ensures stacked dual-script formatting (English on top,
 * native script underneath) for Tsalagiyi, Wazhazhe Mazhan, and custom titles.
 */
export const DISPLAY_NAME_OVERRIDES: {
  keywords: string[];
  result: DisplayNameResult;
}[] = [
  {
    keywords: ['tsalagiyi', 'ᏣᎳᎩᏱ'],
    result: { primary: 'Tsalagiyi', script: 'ᏣᎳᎩᏱ' },
  },
  {
    keywords: ['wazhazhe', 'wazaze', '𐓏𐓘𐓻𐓘𐓻𐓟'],
    result: { primary: 'Wazhazhe Mazhan', script: '𐓏𐓘𐓻𐓘𐓻𐓟 𐓀𐓘𐓻𐓘ⁿ' },
  },
  {
    keywords: ['mitchif piyii', 'michif piyii'],
    result: { primary: 'Mitchif Piyii' },
  },
];

/** Parenthetical internal draft/tag words stripped by getDisplayName() while preserving real nation names like (Plains Cree) */
const INTERNAL_PAREN_RE =
  /\s*\(\s*(?:draft|old|temp|tmp|wip|copy|test|backup|bak|new|updated|edit|edited|merged|clipped|duplicate|dup|polygon|poly|shape|layer|rough|placeholder|todo|fixme|final|alt|alaska[\s-]*side|canada[\s-]*side|us[\s-]*side|part\s*\d+|v\d+(?:\.\d+)?|\d+)\s*\)/gi;

/** Scrub internal tags/clutter from a single display line while preserving Indigenous orthographies & native scripts */
function scrubDisplayNameLine(line: string): string {
  return line
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    // Strip editor prefixes like "?: ", ">: ", "*: " from KML placemark titles
    .replace(/^(?:[?>*]\s*:|\?\s+)\s*/, '')
    // Normalize Wet'suwet'en / Nedut'en "Yintah" without apostrophe
    .replace(/\bYin['’]tah\b/gi, 'Yintah')
    // Strip inline #hashtags (e.g. #alaska-side, #draft, #nunaput)
    .replace(/(?:^|\s)#[a-z0-9_-]+/gi, ' ')
    // Strip bracketed internal notes (e.g. [old], [v2], [draft])
    .replace(/\s*\[[^\]]*\]/g, ' ')
    // Strip parenthetical internal draft/metadata clutter while preserving genuine nation names
    .replace(INTERNAL_PAREN_RE, '')
    // Replace stray underscores with spaces
    .replace(/_+/g, ' ')
    // Collapse extra whitespace
    .replace(/\s+/g, ' ')
    // Trim stray leading/trailing separators
    .replace(/^[\s\-–—|:;,>*?]+|[\s\-–—|:;,]+$/g, '')
    .trim();
}

/**
 * Clean display-name resolver & scrubber for every KML feature.
 * Never returns raw un-scrubbed KML <name> strings directly:
 *   1. Skips unnamed/empty features or features tagged #hidden / #no-label (returns null).
 *   2. Applies rule-based matchesShape() overrides first (including stacked dual-script
 *      Tsalagiyi / ᏣᎳᎩᏱ and Wazhazhe Mazhan / 𐓏𐓘𐓻𐓘𐓻𐓟 𐓀𐓘𐓻𐓘ⁿ).
 *   3. Automatically scrubs #hashtags, [bracketed] notes, internal (draft)/(old) notes,
 *      stray underscores, and extra spaces while keeping proper Indigenous orthographies intact.
 */
export function getDisplayName(
  feature: KmlGeoFeature | null | undefined
): DisplayNameResult | null {
  if (!feature?.properties) return null;

  // (c) Skip unnamed or explicitly excluded shapes (#hidden, #no-label)
  const rawName = String(feature.properties.name ?? '')
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .trim();
  if (!rawName) return null;

  if (matchesShape(feature, ['#hidden', '#no-label', '#nolabel'])) {
    return null;
  }

  // (a) Rule-based matchesShape() overrides first
  for (const rule of DISPLAY_NAME_OVERRIDES) {
    if (matchesShape(feature, rule.keywords)) {
      return { ...rule.result };
    }
  }

  // (b) Automatic scrubbing line-by-line while preserving Indigenous orthographies & native scripts
  const cleanedLines = rawName
    .split(/\r?\n/)
    .map(scrubDisplayNameLine)
    .filter(Boolean);

  if (cleanedLines.length === 0) return null;

  if (cleanedLines.length >= 2) {
    const latinLines = cleanedLines.filter((l) => !isNativeScriptLine(l));
    const scriptLines = cleanedLines.filter((l) => isNativeScriptLine(l));
    if (latinLines.length > 0 && scriptLines.length > 0) {
      return {
        primary: latinLines.join(' · '),
        script: scriptLines.join(' · '),
      };
    }
    return {
      primary: cleanedLines[0],
      script: cleanedLines.slice(1).join(' · '),
    };
  }

  return { primary: cleanedLines[0] };
}

/** Inuit region metadata (exact requested names & subtitles) */
export function getInuitRegionMeta(rawName: string): {
  displayName: string;
  nativeName?: string;
  subtitle: string;
  index: number;
} {
  const n = normalizeShapeText(rawName);
  if (n.includes('inuvialuit') || n.includes('nunakput')) {
    return {
      displayName: 'Nunakput',
      nativeName: 'Inuvialuit Nunangat',
      subtitle: 'Northwest Territory and\nRegion of Inuit Nunangat',
      index: 0,
    };
  }
  if (n.includes('inuinnait') || n.includes('nunaput')) {
    return {
      displayName: 'Nunaput',
      nativeName: 'Inuinnait Nunangat',
      subtitle: 'Territory of Nunavut and Nunakput, Regions of Inuit Nunangat',
      index: 1,
    };
  }
  if (n.includes('nunavut')) {
    return {
      displayName: 'Nunavut',
      subtitle: 'Territory of Canada\nRegion of Inuit Nunangat',
      index: 2,
    };
  }
  if (n.includes('nunavik')) {
    return {
      displayName: 'Nunavik',
      subtitle: 'Region of Québec\nand Inuit Nunangat',
      index: 3,
    };
  }
  if (n.includes('nunatsiavut')) {
    return {
      displayName: 'Nunatsiavut',
      subtitle: 'Region of Labrador\nand Inuit Nunangat',
      index: 4,
    };
  }
  return {
    displayName: rawName,
    subtitle: 'Region of Inuit Nunangat',
    index: 0,
  };
}

/**
 * Plain-English declarative color override rules evaluated via matchesShape().
 * Easy to extend whenever new shape colors or behaviors are requested.
 */
export const EXPLICIT_COLOR_RULES: { keywords: string[]; color: string; label: string }[] = [
  { keywords: ['nitassinan', 'innu assi', '#nitassinan'], color: '#C76548', label: 'Nitassinan (Algonquian warm brick-terracotta)' },
  { keywords: ['kitawahsinnoon', 'kitawahsin', 'nitawahsin', 'nitawahsinnanni', 'niitsitapiland', 'piikani', 'kainai', 'siksika', '#blackfoot'], color: '#9E3C4E', label: 'Kitáwahsinnoon (Blackfoot Venetian rose-wine)' },
  { keywords: ['mitchif piyii', 'michif piyii'], color: '#963339', label: 'Mitchif Piyii (Métis claret red)' },
  { keywords: ['nitaskinan', 'nehirowisi aski', '#nitaskinan'], color: '#AF4F44', label: 'Nitaskinan / Atikamekw (muted rose-rust)' },
  { keywords: ['creelands', '#creelands'], color: '#CB6D45', label: 'Creelands (warm atlas terracotta)' },
];

/** Keywords identifying Nunaput (Inuinnait Nunangat) */
export const NUNAPUT_KEYWORDS = ['nunaput', 'inuinnait', 'inuinnait nunangit', '#nunaput'];

/** Territories that render compactly from Countries.kml puzzle view at rest and expand to Territories.kml boundaries on hover/select */
export const BC_COMPACT_EXPANDED_IDS = new Set([
  'fc-1',
  'fc-10',
  'fc-11',
  'fc-12',
  'fc-13',
  'fc-14',
  'fc-15',
  'fc-16',
  'fc-17',
  'fc-18',
  'fc-19',
  'fc-20',
  'fc-21',
  'fc-22',
  'fc-30',
  'fc-31',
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
  'fc-59',
  'fc-78',
  'fc-79',
  'fc-80',
]);

/** Keywords identifying Inuit Nunangat / Nunavut for bringToFront() over Denendeh */
export const INUIT_FRONT_KEYWORDS = [
  'inuit nunangat',
  'nunavut',
  'nunavik',
  'nunatsiavut',
  'nunakput',
  'inuvialuit',
  'nunaput',
  'inuinnait',
  '#inuit',
  '#nunavut',
];

/** Keywords identifying Denendeh countries that straddle the Alaska border (avoid bare 'han' which leaks into Okanagan/Syilx!) */
export const DENENDEH_BORDER_KEYWORDS = [
  'gwichin',
  'hwechin',
  'trondek',
  'upper tanana',
  'dakey',
  'southern tutchone',
  'dinee nan',
  '#denendeh-border',
];

/** Keywords identifying the Alaskan side vs Canadian side on Denendeh hover */
export const ALASKA_SIDE_KEYWORDS = ['#alaska-side', 'alaska-side', 'alaska side'];
export const CANADA_SIDE_KEYWORDS = ['#canada-side', 'canada-side', 'canada side'];

/** Keywords identifying purely Alaskan Dene countries (grey context outside Canada) */
export const ALASKA_DENE_KEYWORDS = [
  'ahtna',
  'denaina',
  'deg hitan',
  'holikachuk',
  'koyukon',
  'lower tanana',
  'tanacross',
  'deneena',
  'kolchan',
  'upper kuskokwim',
  'eyak',
  'alaska dene',
  '#alaska-dene',
];

/** Keywords identifying Alaskan Tlingit context */
export const ALASKA_TLINGIT_KEYWORDS = ['lingit', 'tlingit', 'kwaan', '#tlingit'];

/**
 * Compute subtle intermediate colour for Denendeh Alaska-border countries when
 * Denendeh is hovered: Canadian side keeps full Denendeh sage (#5E7757),
 * Alaskan side sits strictly between darker Alaskan Dene (#4C5149 / #5A6557) and
 * Canadian Denendeh (#5E7757) with minimal visual distinction.
 */
export function getDenendehBorderColor(
  isAlaskaSide: boolean,
  isDenendehHovered: boolean,
  canadaBaseColor: string
): string {
  if (!isAlaskaSide) return canadaBaseColor;
  return isDenendehHovered ? '#62735D' : '#5D6C58';
}

/**
 * Compute bounding box & midpoint [lat, lng, minLng, maxLng, minLat, maxLat]
 * from a GeoJSON feature geometry using @turf/turf.
 */
export function featureBounds(feature: KmlGeoFeature): {
  lat: number;
  lng: number;
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
} | null {
  const geom = feature?.geometry;
  if (!geom || !geom.coordinates) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [minLng, minLat, maxLng, maxLat] = turf.bbox(feature as any);
    if (
      !Number.isFinite(minLng) ||
      !Number.isFinite(minLat) ||
      !Number.isFinite(maxLng) ||
      !Number.isFinite(maxLat)
    ) {
      return null;
    }
    return {
      lat: (minLat + maxLat) / 2,
      lng: (minLng + maxLng) / 2,
      minLng,
      maxLng,
      minLat,
      maxLat,
    };
  } catch {
    return null;
  }
}

/** Simplify any GeoJSON Geometry or Feature with @turf/turf */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function simplifyGeometryWithTurf(geomOrFeat: any, toleranceDeg = 0.08): any {
  if (!geomOrFeat) return geomOrFeat;
  try {
    const simplified = turf.simplify(geomOrFeat, {
      tolerance: toleranceDeg,
      highQuality: true,
      mutate: false,
    });
    return simplified;
  } catch {
    return geomOrFeat;
  }
}

/** Build a clean GeoJSON bbox Polygon using @turf/turf */
export function createBboxPolygonWithTurf(bbox: [number, number, number, number]) {
  return turf.bboxPolygon(bbox);
}

/** Clip any GeoJSON Polygon/MultiPolygon/LineString to [minX, minY, maxX, maxY] using @turf/turf */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function bboxClipWithTurf(geomOrFeat: any, bbox: [number, number, number, number]): any {
  if (!geomOrFeat) return null;
  try {
    return turf.bboxClip(geomOrFeat, bbox);
  } catch {
    return null;
  }
}

/**
 * Extract contiguous coastline LineStrings strictly south of maxLat from a merged Polygon/MultiPolygon
 * so adding southern Central America / Caribbean coastlines below 17.6°N leaves zero horizontal seam.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractSouthernCoastSegments(mergedGeoJson: any, maxLat = 17.62): any {
  const lines: [number, number][][] = [];
  const collectRing = (ring: [number, number][]) => {
    let run: [number, number][] = [];
    for (const pt of ring) {
      if (pt[1] <= maxLat) {
        run.push([pt[0], pt[1]]);
      } else {
        if (run.length >= 2) lines.push(run);
        run = [];
      }
    }
    if (run.length >= 2) lines.push(run);
  };

  const geom = mergedGeoJson?.geometry ?? mergedGeoJson;
  if (geom?.type === 'Polygon') {
    for (const r of geom.coordinates ?? []) collectRing(r);
  } else if (geom?.type === 'MultiPolygon') {
    for (const poly of geom.coordinates ?? []) {
      for (const r of poly) collectRing(r);
    }
  }
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'MultiLineString',
      coordinates: lines,
    },
  };
}

/**
 * Crisp physiographic vector zones (Canadian Shield, Interior Plains, Hudson/Arctic Lowlands,
 * Western Cordillera foothills & alpine spine, High Arctic icefields, and mountain ridge lines)
 * for the high-fidelity terrain base map.
 */
export function getNorthAmericaPhysioGeo() {
  const mkMultiPoly = (polys: [number, number][][][]) => ({
    type: 'Feature',
    properties: {},
    geometry: { type: 'MultiPolygon', coordinates: polys },
  });
  const mkMultiLine = (lines: [number, number][][]) => ({
    type: 'Feature',
    properties: {},
    geometry: { type: 'MultiLineString', coordinates: lines },
  });

  return {
    arcticLowlands: mkMultiPoly([
      [[
        [-96.2, 58.9], [-92.8, 57.1], [-88.5, 55.3], [-83.2, 52.8], [-80.0, 51.1],
        [-78.5, 51.5], [-79.1, 54.1], [-82.4, 55.4], [-89.0, 57.4], [-94.6, 59.6], [-96.2, 58.9],
      ]],
      [[
        [-137.5, 69.6], [-128.0, 70.6], [-125.6, 68.1], [-131.5, 67.2], [-136.2, 68.3], [-137.5, 69.6],
      ]],
    ]),
    shield: mkMultiPoly([
      [[
        [-55.4, 51.8], [-62.0, 50.1], [-69.4, 48.1], [-75.5, 46.1], [-79.6, 45.0],
        [-84.5, 46.5], [-89.8, 48.0], [-95.2, 49.8], [-97.8, 53.4], [-104.5, 56.2],
        [-111.0, 58.8], [-115.8, 61.5], [-118.2, 65.2], [-116.5, 68.2], [-105.0, 69.2],
        [-85.0, 70.5], [-70.0, 68.0], [-61.5, 62.5], [-60.5, 58.5], [-55.4, 51.8],
      ]],
    ]),
    plains: mkMultiPoly([
      [[
        [-127.2, 66.8], [-121.8, 60.2], [-118.5, 55.1], [-114.2, 50.8], [-112.9, 48.8],
        [-109.6, 45.0], [-105.0, 39.2], [-101.4, 32.0], [-96.8, 33.8], [-95.4, 41.2],
        [-94.8, 46.4], [-96.0, 49.9], [-99.4, 53.1], [-106.2, 55.6], [-112.8, 58.6],
        [-118.2, 62.6], [-124.2, 66.2], [-127.2, 66.8],
      ]],
    ]),
    cordilleraFoothills: mkMultiPoly([
      [[
        [-164.5, 68.4], [-146.0, 68.5], [-136.5, 67.2], [-128.0, 63.6], [-123.5, 58.5],
        [-118.6, 54.4], [-114.2, 50.4], [-112.8, 48.6], [-109.8, 44.6], [-105.2, 39.4],
        [-105.5, 33.0], [-99.5, 22.0], [-96.2, 16.5], [-103.8, 18.5], [-111.5, 28.0],
        [-117.5, 32.8], [-124.4, 41.8], [-125.2, 49.0], [-132.4, 55.0], [-142.0, 60.0],
        [-153.5, 60.4], [-164.0, 64.2], [-164.5, 68.4],
      ]],
      [[
        [-64.5, 48.5], [-63.2, 45.6], [-71.5, 42.6], [-82.5, 35.2], [-85.2, 33.8],
        [-80.2, 39.2], [-71.2, 45.2], [-66.5, 48.0], [-64.5, 48.5],
      ]],
    ]),
    cordilleraAlpine: mkMultiPoly([
      [[
        [-146.5, 62.2], [-140.8, 60.1], [-135.8, 58.6], [-131.4, 55.8], [-127.8, 52.3],
        [-124.4, 50.0], [-121.8, 49.1], [-123.6, 52.0], [-127.4, 55.2], [-133.6, 58.4],
        [-139.2, 61.4], [-146.5, 62.2],
      ]],
      [[
        [-132.4, 65.2], [-126.4, 62.4], [-123.4, 57.8], [-119.4, 53.8], [-115.0, 51.0],
        [-113.4, 48.2], [-110.2, 43.8], [-106.0, 39.0], [-107.8, 38.4], [-111.8, 43.8],
        [-115.2, 48.4], [-117.6, 51.5], [-121.8, 54.8], [-125.6, 59.1], [-129.2, 63.4],
        [-132.4, 65.2],
      ]],
      [[
        [-64.8, 60.2], [-63.2, 58.2], [-64.2, 57.5], [-65.4, 59.2], [-64.8, 60.2],
      ]],
    ]),
    arcticIce: mkMultiPoly([
      [[
        [-58.0, 77.5], [-48.0, 81.2], [-30.0, 81.6], [-23.0, 76.5], [-26.5, 70.5],
        [-38.0, 65.2], [-44.2, 61.8], [-48.8, 64.5], [-50.5, 70.5], [-55.5, 75.0], [-58.0, 77.5],
      ]],
      [[
        [-86.0, 81.8], [-71.0, 82.6], [-68.0, 79.0], [-78.5, 76.4], [-86.0, 78.8], [-86.0, 81.8],
      ]],
      [[
        [-77.5, 71.2], [-70.5, 69.8], [-64.5, 66.8], [-67.2, 65.8], [-74.5, 68.5], [-77.5, 71.2],
      ]],
      [[
        [-142.2, 61.2], [-138.8, 60.2], [-137.4, 59.4], [-139.8, 60.8], [-142.2, 61.2],
      ]],
    ]),
    ridges: mkMultiLine([
      [[-158.0, 68.0], [-148.0, 68.2], [-139.5, 67.8]],
      [[-151.0, 62.8], [-144.0, 61.8], [-139.2, 60.6], [-134.8, 58.5], [-130.5, 55.4], [-126.2, 51.8], [-122.4, 49.4]],
      [[-131.5, 64.6], [-127.0, 62.6], [-124.2, 58.4], [-120.2, 54.4], [-116.4, 51.6], [-114.2, 49.0], [-111.2, 44.8], [-107.0, 39.8]],
      [[-121.6, 48.2], [-121.8, 43.5], [-120.4, 38.5], [-118.2, 35.8]],
      [[-108.5, 29.0], [-105.5, 24.0], [-101.0, 19.5]],
      [[-82.5, 35.8], [-77.5, 39.2], [-72.5, 43.2], [-68.0, 45.8], [-65.5, 48.2]],
      [[-64.6, 59.8], [-63.7, 58.0]],
    ]),
  };
}

/** Compute geodesic area (m^2) of a GeoJSON feature using @turf/turf */
export function computeAreaWithTurf(feature: KmlGeoFeature): number {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return turf.area(feature as any);
  } catch {
    return 0;
  }
}

/** Compute guaranteed interior label coordinate [lng, lat] using @turf/turf */
export function computePointOnFeatureWithTurf(feature: KmlGeoFeature): [number, number] | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pt = turf.pointOnFeature(feature as any);
    const coords = pt?.geometry?.coordinates;
    if (
      Array.isArray(coords) &&
      coords.length >= 2 &&
      Number.isFinite(coords[0]) &&
      Number.isFinite(coords[1])
    ) {
      return [coords[0], coords[1]];
    }
  } catch {
    // fallback below
  }
  const b = featureBounds(feature);
  return b ? [b.lng, b.lat] : null;
}

/**
 * Match a raw KML placemark feature to one of the 79 Canadian First Countries
 * (or one of its subGeoms) using matchesShape().
 */
export function matchFeatureToCountry(
  feature: KmlGeoFeature,
  countries: CountryRecord[]
): { country: CountryRecord; subIndex?: number; subName?: string } | null {
  const rawName = feature.properties?.name;
  if (!rawName && !feature.properties?.description) return null;

  // Geographic sanity guard: no Canadian First Country sits entirely south of 37°N
  // (prevents southern US / Florida / Mexico / Caribbean shapes like "Utina" from ever matching Canadian nations!)
  const bounds = featureBounds(feature);
  if (bounds && bounds.maxLat < 37.0) {
    return null;
  }

  const normName = normalizeShapeText(rawName);
  const nameLines = (rawName ?? '')
    .split(/\r?\n/)
    .map((l) => normalizeShapeText(l.replace(/[,;:\s]+$/g, '')))
    .filter(Boolean);
  const rawLines = (rawName ?? '')
    .split(/\r?\n/)
    .map((l) => l.replace(/[,;:\s]+$/g, '').trim())
    .filter(Boolean);

  const hasWholePhrase = (haystack: string, needle: string): boolean => {
    if (!haystack || !needle) return false;
    if (haystack === needle) return true;
    return new RegExp(`(?:^|[\\s/|·,;:\\-()])${escapeRegex(needle)}(?:$|[\\s/|·,;:\\-()])`).test(
      haystack
    );
  };

  // Helper: match keywords strictly against <name> or explicit #hashtag tokens (never freeform <description> prose!)
  const normDesc = normalizeShapeText(stripHtml(feature.properties?.description));
  const matchesNameOrTag = (keywords: string[]): boolean => {
    for (const kw of keywords) {
      const cleanKw = normalizeShapeText(kw);
      if (!cleanKw) continue;
      if (cleanKw.startsWith('#')) {
        const bare = cleanKw.slice(1);
        if (
          normName.includes(cleanKw) ||
          normDesc.includes(cleanKw) ||
          (bare && new RegExp(`(?:^|\\s|#)${escapeRegex(bare)}(?:$|\\s|[,.;:])`).test(normDesc))
        ) {
          return true;
        }
        continue;
      }
      if (normName.includes(cleanKw)) return true;
    }
    return false;
  };

  // 1. Inuit Nunangat sub-regions
  const inuit = countries.find((c) => c.id === 'fc-0');
  if (inuit && matchesNameOrTag(INUIT_FRONT_KEYWORDS)) {
    const meta = getInuitRegionMeta(rawName ?? '');
    const sg = inuit.subGeoms?.[meta.index];
    return { country: inuit, subIndex: meta.index, subName: sg?.name ?? meta.displayName };
  }

  // 2. Anishinaabewaki (fc-11) sub-countries FIRST so 'Anishininiwaski' never substring-matches 'Ininiwaski' (fc-78)!
  const anish = countries.find((c) => c.id === 'fc-11');
  if (anish) {
    const anishMap: { idx: number; kws: string[]; fallbackName?: string }[] = [
      { idx: 0, kws: ['nakawewaki'] },
      { idx: 1, kws: ['anishinini-aski', 'anishininiaski', 'anishininiwaski', 'anishinini'] },
      { idx: 2, kws: ['ojibwewaki'] },
      { idx: 3, kws: ['odawaawaki', 'odawawaki'] },
      { idx: 4, kws: ['misi-zaagiwaki', 'misizaagiwaki', 'misizaagiing'] },
      { idx: 5, kws: ['nitakinan'] },
      { idx: 6, kws: ['ndakimenan'], fallbackName: 'N’dakimenan (Temagami / Northeastern Anishinaabe)' },
      { idx: 7, kws: ['bodewadmiwki', 'bodewadmi'], fallbackName: 'Bodéwadmiwki (Potawatomi)' },
      { idx: 8, kws: ['nbisiing aki', 'nbisiing'], fallbackName: 'Nbisiing Aki (Nipissing)' },
    ];
    for (const am of anishMap) {
      if (matchesNameOrTag(am.kws)) {
        const sg = anish.subGeoms?.[am.idx];
        return { country: anish, subIndex: am.idx, subName: sg?.name ?? am.fallbackName };
      }
    }
  }

  // 2b. Creelands sub-countries (fc-78)
  const cree = countries.find((c) => c.id === 'fc-78');
  if (cree) {
    const creeMap: { idx: number; kws: string[]; fallbackName?: string }[] = [
      { idx: 0, kws: ['eeyou istchee', 'iiyiyiu', 'iiyiyuu', 'iinuu aschii', 'eastern cree', 'east cree'], fallbackName: 'Eeyou Istchee (East Cree)' },
      { idx: 1, kws: ['ililiwaskiy', 'ililiwaski', 'moose cree'], fallbackName: 'Ililiwaskiy (Moose Cree)' },
      { idx: 2, kws: ['ininiwaskiy', 'ininiwaski', 'eastern swampy cree'], fallbackName: 'Ininiwaskiy (Eastern Swampy Cree)' },
      { idx: 3, kws: ['nehinawaskiy', 'western swampy cree'], fallbackName: 'Nêhinawaskiy (Western Swampy Cree)' },
      { idx: 4, kws: ['nihithawiaskiy', 'nihithawaskiy', 'nihithaw', 'woodland cree', 'woods cree'], fallbackName: 'Nīhithawaskiy (Woods Cree)' },
      { idx: 5, kws: ['nehiyawaskiy', 'plains cree'], fallbackName: 'nêhiyâwaskiy (Plains Cree)' },
      { idx: 6, kws: ['nihiyawaskiy'], fallbackName: 'Nīhiyawaskiy (Woodland Cree)' },
      { idx: 7, kws: ['ithiniwaskiy'], fallbackName: 'Īthiniwaskiy (Rocky Cree)' },
      { idx: 8, kws: ['niyyaw askiy'], fallbackName: "Niy'yaw Askiy (Rocky Mountain Cree)" },
    ];
    for (const cm of creeMap) {
      if (cm.idx === 2 && normName.includes('anishinini')) continue;
      if (matchesNameOrTag(cm.kws)) {
        const sg = cree.subGeoms?.[cm.idx];
        return { country: cree, subIndex: cm.idx, subName: cm.fallbackName ?? sg?.name };
      }
    }
  }

  // 2b2. Stoney Nakoda (fc-16) BEFORE Oyate (fc-13) so 'Ĩyãħé Nakón Mąkóce' never gets captured by 'nakon'!
  const stoney = countries.find((c) => c.id === 'fc-16');
  if (stoney && matchesNameOrTag(['iyahe nakon makoce', 'iyahe makoce', 'stoney nakoda', 'iyethka makoce'])) {
    return { country: stoney };
  }

  // 2c. Oyate Makoče (fc-13) sub-countries — ensures 'Nakon (max)' and 'Lakȟóta (max)' match reliably
  const oyate = countries.find((c) => c.id === 'fc-13');
  if (oyate) {
    const oyateMap: { idx: number; kws: string[]; fallbackName: string }[] = [
      { idx: 0, kws: ['dakota makoce', 'dakhota makhoche'], fallbackName: 'Dakȟóta Makhóčhe' },
      { idx: 1, kws: ['lakhota', 'lakota'], fallbackName: 'Lakȟóta Makhóčhe' },
      { idx: 2, kws: ['nakon makoce', 'nakon (max)', 'nakhota makhoche', 'nakon'], fallbackName: 'Nakhóta Makhóčhe' },
    ];
    for (const om of oyateMap) {
      if (matchesNameOrTag(om.kws)) {
        const sg = oyate.subGeoms?.[om.idx];
        return { country: oyate, subIndex: om.idx, subName: sg?.name ?? om.fallbackName };
      }
    }
  }

  // 2d. si:ɁemaɁɬ təməxʷ (fc-30) constituent təməxʷ sub-territories
  const siema = countries.find((c) => c.id === 'fc-30');
  if (siema) {
    const temexwMap: { idx: number; kws: string[]; name: string }[] = [
      { idx: 0, kws: ['xwmethkweyem'], name: 'šxʷməθkʷəy̓əmaɁɬ təməxʷ (Musqueam)' },
      { idx: 1, kws: ['selilwetal'], name: 'səl̓ilwətaɁɬ təməxʷ (Tsleil-Waututh)' },
      { idx: 2, kws: ['qwanƛen'], name: 'sq̓ʷa:n̓ƛʼən̓aʔɬ təməxʷ (Kwantlen)' },
      { idx: 3, kws: ['qeycey'], name: 'sq̓ə́yc̓əyaʔɬ təməxʷ (Katzie)' },
      { idx: 4, kws: ['scewathen'], name: 'sc̓əwaθenaɁɬ təməxʷ (Tsawwassen)' },
      { idx: 5, kws: ['kwikweƛem'], name: 'skʷikʷəƛ̓əma:ɬ təməxʷ (Kwikwetlem)' },
      { idx: 6, kws: ['sqeyqeytal'], name: 'sqəyqə́ytaʔɬ təməxʷ (Qayqayt)' },
    ];
    for (const tm of temexwMap) {
      if (matchesNameOrTag(tm.kws)) {
        return { country: siema, subIndex: tm.idx, subName: tm.name };
      }
    }
  }

  // 3. Exact full-feature normalized match (do NOT short-circuit on multi-line line-2 parent name!)
  for (const c of countries) {
    const nr = normalizeShapeText(c.rawKey);
    const nd = normalizeShapeText(c.displayName.replace(/^\?\s*/, ''));
    if ((nr && normName === nr) || (nd && normName === nd)) {
      return { country: c };
    }
  }

  // 4. Sub-geometry match FIRST before multi-line parent matching (fixes Kwakwa̱ka̱'wakw A̱wi'nakola & Lingít Aaní!)
  for (const c of countries) {
    if (!c.subGeoms?.length) continue;
    for (let i = 0; i < c.subGeoms.length; i++) {
      const sg = c.subGeoms[i];
      const base = sg.name.replace(/\s*\([^)]*\)\s*$/, '').trim();
      const nb = normalizeShapeText(base);
      if (nb.length >= 4 && (normName === nb || nameLines.includes(nb) || hasWholePhrase(normName, nb))) {
        return { country: c, subIndex: i, subName: sg.name };
      }
    }
  }

  // 4b. Extra Kwakwa̱ka̱'wakw territory (e.g., Yut̓ɫinux̱w A̱wi'nakola) & Alaskan Lingít Aaní Ḵwáan not listed in fc-39/fc-58 subGeoms
  if (normName.includes('kwakwakawakw') && rawLines.length >= 1) {
    const kwak = countries.find((c) => c.id === 'fc-39');
    if (kwak) {
      return {
        country: kwak,
        subIndex: kwak.subGeoms?.length ?? 20,
        subName: rawLines[0].replace(/,\s*Kwak.*$/i, '').trim(),
      };
    }
  }
  if ((normName.includes('lingit aani') || normName.includes('kwaan')) && rawLines.length >= 1) {
    const lingit = countries.find((c) => c.id === 'fc-58');
    if (lingit) {
      const extraKwaanOrder = [
        'xunaa',
        'kooyu',
        'galyax',
        'gālya',
        'keex',
        'takjikaan',
        'hinya',
        'xulsnoowu',
        'sheey atika',
      ];
      const kwaanClean = rawLines[0]
        .replace(/,\s*[ŁL]ing[ií]t\s+Aan[ií].*$/i, '')
        .trim();
      const nk = normalizeShapeText(kwaanClean);
      const exIdx = extraKwaanOrder.findIndex((kw) => nk.includes(kw));
      const baseCount = lingit.subGeoms?.length ?? 11;
      const hashOffset = Math.abs(
        nk.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
      ) % 12;
      return {
        country: lingit,
        subIndex: baseCount + (exIdx >= 0 ? exIdx : 8 + hashOffset),
        subName: kwaanClean || rawLines[0],
      };
    }
  }

  // 4d. Kitáwahsinnoon (fc-14) member nations + Haida (fc-57) northern Alaska & southern islands split
  const blackfoot = countries.find((c) => c.id === 'fc-14');
  if (blackfoot) {
    const bfSubs: { idx: number; kws: string[]; name: string }[] = [
      { idx: 0, kws: ['siksika country', 'siksikaissksahko'], name: 'Siksikaissksahko (Siksika)' },
      { idx: 1, kws: ['kainai country', 'kainaisksahko'], name: 'Kainaisksahko (Blood)' },
      { idx: 2, kws: ['piikani country', 'piikanisskahko'], name: 'Piikanisskahko (Piikani)' },
    ];
    for (const bs of bfSubs) {
      if (matchesNameOrTag(bs.kws)) {
        return { country: blackfoot, subIndex: bs.idx, subName: bs.name };
      }
    }
  }

  const haida = countries.find((c) => c.id === 'fc-57');
  if (haida) {
    if (matchesNameOrTag(['kiis xaataay'])) {
      return { country: haida, subIndex: 1, subName: 'Kʼíis X̱aatʼáay Gwáayaay (Kaigani Haida)' };
    }
    if (normName === 'haida gwaii') {
      return { country: haida, subIndex: 0, subName: 'Haida Gwaii' };
    }
  }

  // 5. Fallback line match against country rawKey / displayName, plus whole-word phrase match
  for (const c of countries) {
    const nr = normalizeShapeText(c.rawKey);
    const cleanDisp = c.displayName.replace(/^\?\s*/, '').replace(/^Wendake,\s*/i, '');
    const nd = normalizeShapeText(cleanDisp);
    if ((nr && nameLines.includes(nr)) || (nd && nameLines.includes(nd))) {
      return { country: c };
    }
    if (nd.length >= 5 && hasWholePhrase(normName, nd)) {
      return { country: c };
    }
  }

  // 6. Explicit keyword aliases for multi-script or tricky KML titles (including St'aschinuw fc-1, Blackfoot, BC/Rockies)
  const aliases: [string, string[]][] = [
    ['fc-1', ['staschinuw', 'st aschinuw', 'naskapi', 'ᒋᑦ ᐊᔅᒋᓄᐤ']],
    ['fc-2', ['nitassinan', 'innu assi', 'ilnu']],
    ['fc-3', ['nitaskinan', 'nehirowisi aski']],
    ['fc-4', ['nionwentsio']],
    ['fc-5', ['wolastokuk']],
    ['fc-6', ['peskotomuhkatihkuk', 'peskotomuhkatik']],
    ['fc-7', ['panawahpskewahki', 'panawahpskek', 'penobscot']],
    ['fc-9', ['ndakina']],
    ['fc-10', ['haudenosauneega', 'haudenosaunee', 'iroquoia']],
    ['fc-12', ['michif piyii', 'mitchif piyii']],
    ['fc-14', ['kitawahsinnoon', 'kitawahsin', 'nitawahsin-nanni', 'nitawahsinnanni', 'niitsitapiland']],
    ['fc-15', ['tsuutina niska', 'tsuutina']],
    ['fc-16', ['iyahe nakon makoce', 'iyahe makoce', 'stoney nakoda']],
    ['fc-17', ['ktunaxa amakis', 'ktunaxa']],
    ['fc-20', ['secwepemculecw', 'secwepemc']],
    ['fc-21', ['nlakapamux', 'nlekepmx tmxwulaxw']],
    ['fc-22', ['statimculecw', 'statimc tmicw', 'statimc']],
    ['fc-30', ['sxwmethkweyemal', 'siemaht temexw', 'siemal temexw', 'henqeminem']],
    ['fc-35', ['saekw tenexw', 'saekw tenex', 'tsou-ke', 'tsouke']],
    ['fc-38', ['nuuchahnulth', 'nuucaanuulath']],
    ['fc-44', ['waxv:wuisaxv', 'waxvwuisaxv', 'heiltsukland', 'hilzaqv wawis', 'heiltsuk']],
    ['fc-45', ['wawaisenuxw', 'wawaisenexw', 'xaisla wawis', 'haisla']],
    ['fc-46', ['wetsuweten yintah', 'wetsuweten']],
    ['fc-57', ['haida tlagaa', 'haida gwaii']],
    ['fc-59', ['laxwiiyip tsetsaut', 'tsetsaut skii km lax ha', 'tsetsaut']],
    ['fc-60', ['hwechin nann']],
    ['fc-72', ['nuhenene', 'nuhenee', 'denesuline nene', 'denesuline']],
    ['fc-77', ['gwichin nanh', 'gwichin']],
    ['fc-79', ['laxyuubm gitsilaasu', 'gitsilaasu', 'kitselas laxyuup', 'kitselas']],
    ['fc-80', ['lax yuup wawis', 'gidasdzuu', 'xixis', 'kitasoo']],
  ];
  for (const [id, kws] of aliases) {
    if (matchesNameOrTag(kws)) {
      const found = countries.find((c) => c.id === id);
      if (found) return { country: found };
    }
  }

  return null;
}

/** Persistent macro toggle dot geographic coordinates [lat, lng] — nestled naturally at territory edges */
export const MACRO_DOT_LATLNG: Record<string, [number, number]> = {
  'fc-78': [55.4, -84.2],     // Creelands (James Bay / southern Hudson Bay edge)
  'fc-0': [63.2, -83.5],      // Inuit Nunangat (northern Hudson Bay near Southampton Island)
  Denendeh: [66.2, -123.5],   // Denendeh (central Mackenzie / Great Bear Lake region)
  'fc-58': [58.0, -136.2],    // Lingít Aaní (coastal Inside Passage)
  'fc-39': [50.7, -128.0],    // Kwakwa̱ka̱'wakw A̱wi'nakola (Queen Charlotte Strait)
  'fc-38': [49.1, -126.4],    // Nuu-chah-nulth Hahoulthee (off west coast Vancouver Island)
  'fc-11': [46.0, -83.2],     // Anishinaabewaki (North Channel / Lake Huron)
  'fc-10': [42.6, -75.6],     // Haudenosauneega (central confederacy)
  'fc-13': [45.6, -102.5],    // Oyate Makoče (northern plains)
  'fc-30': [49.18, -122.95],  // si:ɁemaɁɬ təməxʷ (Fraser Delta / Lower Mainland)
  Wabanaki: [45.2, -65.4],    // Wabanaki (Bay of Fundy)
};

/** Map Haudenosaunee sub-country native names to English nation names for stacked hover subtitles */
export function getHaudenosauneeEnglishNation(rawName: string): string | null {
  const n = normalizeShapeText(rawName);
  if (n.includes('kanien') || n.includes('mohawk')) return 'Mohawk';
  if (n.includes('onyota') || n.includes('oneida')) return 'Oneida';
  if (n.includes('ononda') || n.includes('onondaga')) return 'Onondaga';
  if (n.includes('gayogo') || n.includes('cayuga')) return 'Cayuga';
  if (n.includes('onodowa') || n.includes('seneca')) return 'Seneca';
  if (n.includes('skaru') || n.includes('tuscarora')) return 'Tuscarora';
  return null;
}

/** Convert KML aabbggrr hex color string to { hex, opacity } */
function parseKmlColor(raw: string | null | undefined): { hex: string; opacity: number } | null {
  if (!raw) return null;
  const clean = raw.trim().replace(/^#/, '');
  if (clean.length !== 8 || !/^[0-9a-fA-F]{8}$/.test(clean)) return null;
  const aa = parseInt(clean.slice(0, 2), 16);
  const bb = clean.slice(2, 4);
  const gg = clean.slice(4, 6);
  const rr = clean.slice(6, 8);
  return {
    hex: `#${rr}${gg}${bb}`,
    opacity: Math.round((aa / 255) * 100) / 100,
  };
}

/** Parse a KML <coordinates> string ("lon,lat[,alt] lon,lat[,alt] ...") into [lon, lat][] */
function parseKmlCoordList(raw: string | null | undefined): [number, number][] {
  if (!raw) return [];
  const tokens = raw.trim().split(/\s+/);
  const out: [number, number][] = [];
  for (const tok of tokens) {
    if (!tok) continue;
    const parts = tok.split(',');
    if (parts.length < 2) continue;
    const lon = Number(parts[0]);
    const lat = Number(parts[1]);
    if (Number.isFinite(lon) && Number.isFinite(lat)) {
      out.push([lon, lat]);
    }
  }
  return out;
}

/** Ensure a polygon ring is closed (first === last) and has >= 4 points */
function closeRing(coords: [number, number][]): [number, number][] | null {
  if (coords.length < 3) return null;
  const first = coords[0];
  const last = coords[coords.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    return [...coords, [first[0], first[1]]];
  }
  return coords.length >= 4 ? coords : null;
}

/** Find direct child text by local tag name (namespace-safe) */
function childText(el: Element, localName: string): string | undefined {
  for (let i = 0; i < el.children.length; i++) {
    const ch = el.children[i];
    if (ch.localName === localName) {
      return ch.textContent ?? undefined;
    }
  }
  return undefined;
}

/** Extract GeoJSON Polygon coordinates from a KML <Polygon> element */
function extractPolygonCoords(polyEl: Element): [number, number][][] | null {
  const rings: [number, number][][] = [];
  const outerNodes = polyEl.getElementsByTagNameNS('*', 'outerBoundaryIs');
  if (outerNodes.length === 0) return null;
  const outerCoordEl = outerNodes[0].getElementsByTagNameNS('*', 'coordinates')[0];
  const outerRing = closeRing(parseKmlCoordList(outerCoordEl?.textContent));
  if (!outerRing) return null;
  rings.push(outerRing);

  const innerNodes = polyEl.getElementsByTagNameNS('*', 'innerBoundaryIs');
  for (let i = 0; i < innerNodes.length; i++) {
    const ic = innerNodes[i].getElementsByTagNameNS('*', 'coordinates')[0];
    const hole = closeRing(parseKmlCoordList(ic?.textContent));
    if (hole) rings.push(hole);
  }
  return rings;
}

/**
 * Fix spherical polygon winding order for D3 using @turf/turf `rewind(..., { reverse: true })`.
 * D3 expects exterior rings clockwise on the sphere (spherical area <= 2π steradians).
 */
function fixRingWindingForD3(
  rings: [number, number][][],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  geoAreaFn?: (obj: any) => number
): [number, number][][] {
  if (rings.length === 0) return rings;
  try {
    const rewound = turf.rewind(turf.polygon(rings), { reverse: true, mutate: false });
    const outRings =
      rewound &&
      'geometry' in rewound &&
      rewound.geometry &&
      'coordinates' in rewound.geometry
        ? (rewound.geometry.coordinates as [number, number][][])
        : rings;
    if (geoAreaFn && outRings.length > 0) {
      const twoPi = 2 * Math.PI;
      return outRings.map((ring, idx) => {
        const area = geoAreaFn({ type: 'Polygon', coordinates: [ring] });
        if (idx === 0) return area > twoPi ? [...ring].reverse() : ring;
        return area < twoPi ? [...ring].reverse() : ring;
      });
    }
    return outRings;
  } catch {
    return rings;
  }
}

/**
 * Native browser KML -> GeoJSON converter using DOMParser.
 * Parses Polygons, MultiPolygons, LineStrings, MultiLineStrings, MultiGeometry,
 * Style / StyleMap inline fill & stroke colors, and fixes spherical winding order for D3.
 */
export function parseKmlToGeoJson(kmlText: string): {
  type: 'FeatureCollection';
  features: KmlGeoFeature[];
} {
  if (!kmlText || !kmlText.trim()) {
    return { type: 'FeatureCollection', features: [] };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(kmlText, 'text/xml');
  const geoAreaFn = typeof window !== 'undefined' ? window.d3?.geoArea : undefined;

  // Build style lookup table (#id -> { fill, fillOpacity, stroke, strokeOpacity, strokeWidth })
  interface StyleEntry {
    fill?: string;
    fillOpacity?: number;
    stroke?: string;
    strokeOpacity?: number;
    strokeWidth?: number;
  }
  const styleMap = new Map<string, StyleEntry>();

  const readStyleEl = (stEl: Element): StyleEntry => {
    const entry: StyleEntry = {};
    const polySt = stEl.getElementsByTagNameNS('*', 'PolyStyle')[0];
    if (polySt) {
      const col = parseKmlColor(childText(polySt, 'color'));
      const fillFlag = childText(polySt, 'fill');
      if (col) {
        entry.fill = col.hex;
        entry.fillOpacity = fillFlag === '0' ? 0 : col.opacity;
      }
    }
    const lineSt = stEl.getElementsByTagNameNS('*', 'LineStyle')[0];
    if (lineSt) {
      const col = parseKmlColor(childText(lineSt, 'color'));
      if (col) {
        entry.stroke = col.hex;
        entry.strokeOpacity = col.opacity;
      }
      const w = Number(childText(lineSt, 'width'));
      if (Number.isFinite(w) && w > 0) entry.strokeWidth = w;
    }
    return entry;
  };

  const styles = doc.getElementsByTagNameNS('*', 'Style');
  for (let i = 0; i < styles.length; i++) {
    const id = styles[i].getAttribute('id');
    if (id) styleMap.set(`#${id}`, readStyleEl(styles[i]));
  }

  // Resolve <StyleMap> normal pairs
  const styleMaps = doc.getElementsByTagNameNS('*', 'StyleMap');
  for (let i = 0; i < styleMaps.length; i++) {
    const id = styleMaps[i].getAttribute('id');
    if (!id) continue;
    const pairs = styleMaps[i].getElementsByTagNameNS('*', 'Pair');
    for (let j = 0; j < pairs.length; j++) {
      const key = childText(pairs[j], 'key')?.trim();
      const url = childText(pairs[j], 'styleUrl')?.trim();
      if (key === 'normal' && url && styleMap.has(url)) {
        styleMap.set(`#${id}`, styleMap.get(url)!);
        break;
      }
    }
  }

  const features: KmlGeoFeature[] = [];
  const placemarks = doc.getElementsByTagNameNS('*', 'Placemark');

  for (let i = 0; i < placemarks.length; i++) {
    const pm = placemarks[i];
    const extData: Record<string, string> = {};
    const dataEls = pm.getElementsByTagNameNS('*', 'Data');
    for (let dIdx = 0; dIdx < dataEls.length; dIdx++) {
      const key = dataEls[dIdx].getAttribute('name')?.trim();
      const val = childText(dataEls[dIdx], 'value')?.trim();
      if (key && val) extData[key] = val;
    }
    const rawPmName = childText(pm, 'name')?.trim() ?? '';
    const description = childText(pm, 'description') ?? extData['description'] ?? '';
    const descPlain = stripHtml(description.replace(/<br\s*\/?>/gi, '\n'));
    const descField = (field: string): string => {
      const m = descPlain.match(new RegExp(`(?:^|\\n)\\s*${field}:\\s*([^\\n]+)`, 'i'));
      return m ? m[1].trim() : '';
    };
    const extEname = (
      extData['ENAME'] ||
      extData['ename'] ||
      descField('ENAME') ||
      ''
    )
      .replace(/<!\[CDATA\[|\]\]>/g, '')
      .trim();
    const extSbtp = (
      extData['SBTP_ENAME'] ||
      descField('SBTP_ENAME') ||
      ''
    ).trim();
    const extTagId = (extData['TAG_ID'] || descField('TAG_ID') || '').trim();
    const extRegion = extData['REGION'] || extData['region'] || extData['NAME'] || extData['name'] || '';
    const extInu = extData['REGION_INU'] || extData['region_inu'] || '';
    const name = rawPmName || (extInu && extRegion ? `${extRegion}\n${extInu}` : extRegion) || extEname;
    const styleUrl = childText(pm, 'styleUrl')?.trim();
    const inlineStyleEl = Array.from(pm.children).find((c) => c.localName === 'Style');
    const resolvedStyle: StyleEntry = {
      ...(styleUrl ? styleMap.get(styleUrl) : undefined),
      ...(inlineStyleEl ? readStyleEl(inlineStyleEl) : undefined),
    };

    const polygons: [number, number][][][] = [];
    const lines: [number, number][][] = [];

    const polyEls = pm.getElementsByTagNameNS('*', 'Polygon');
    for (let p = 0; p < polyEls.length; p++) {
      const rings = extractPolygonCoords(polyEls[p]);
      if (rings) polygons.push(fixRingWindingForD3(rings, geoAreaFn));
    }

    const lineEls = pm.getElementsByTagNameNS('*', 'LineString');
    for (let l = 0; l < lineEls.length; l++) {
      const coordEl = lineEls[l].getElementsByTagNameNS('*', 'coordinates')[0];
      const coords = parseKmlCoordList(coordEl?.textContent);
      if (coords.length >= 2) lines.push(coords);
    }

    // Ignore pure Point markers with no polygons or lines
    if (polygons.length === 0 && lines.length === 0) continue;

    const props: NonNullable<KmlGeoFeature['properties']> = {
      name,
      description,
      ...(extEname ? { ename: extEname } : {}),
      ...(extSbtp ? { sbtp: extSbtp } : {}),
      ...(extTagId ? { tagId: extTagId } : {}),
      ...(resolvedStyle.fill ? { fill: resolvedStyle.fill } : {}),
      ...(resolvedStyle.fillOpacity !== undefined ? { 'fill-opacity': resolvedStyle.fillOpacity } : {}),
      ...(resolvedStyle.stroke ? { stroke: resolvedStyle.stroke } : {}),
      ...(resolvedStyle.strokeOpacity !== undefined ? { 'stroke-opacity': resolvedStyle.strokeOpacity } : {}),
      ...(resolvedStyle.strokeWidth !== undefined ? { 'stroke-width': resolvedStyle.strokeWidth } : {}),
    };

    if (polygons.length > 0 && lines.length === 0) {
      features.push({
        type: 'Feature',
        properties: props,
        geometry:
          polygons.length === 1
            ? { type: 'Polygon', coordinates: polygons[0] }
            : { type: 'MultiPolygon', coordinates: polygons },
      });
    } else if (lines.length > 0 && polygons.length === 0) {
      features.push({
        type: 'Feature',
        properties: props,
        geometry:
          lines.length === 1
            ? { type: 'LineString', coordinates: lines[0] }
            : { type: 'MultiLineString', coordinates: lines },
      });
    } else {
      // Both polygons and lines inside one MultiGeometry Placemark
      features.push({
        type: 'Feature',
        properties: props,
        geometry:
          polygons.length === 1
            ? { type: 'Polygon', coordinates: polygons[0] }
            : { type: 'MultiPolygon', coordinates: polygons },
      });
      features.push({
        type: 'Feature',
        properties: props,
        geometry:
          lines.length === 1
            ? { type: 'LineString', coordinates: lines[0] }
            : { type: 'MultiLineString', coordinates: lines },
      });
    }
  }

  return { type: 'FeatureCollection', features };
}

/** Simplify verbose official Canadian treaty titles for crisp, non-cluttered map labels */
export function simplifyTreatyName(raw: string): string {
  const clean = raw.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'Treaty';
  if (/whitecap dakota/i.test(clean)) return 'Whitecap Dakota';
  if (/james bay and northern quebec/i.test(clean)) return 'JBNQA';
  if (/northeastern quebec/i.test(clean)) return 'Northeastern QC';
  if (/labrador inuit/i.test(clean)) return 'Labrador Inuit';
  if (/inuvialuit/i.test(clean)) return /\bYT\b/i.test(clean) ? 'Inuvialuit (YT)' : 'Inuvialuit';
  if (/sahtu dene/i.test(clean)) return 'Sahtu';
  if (/gwich.?in/i.test(clean)) return "Gwich'in";
  if (/vuntut gwitchin/i.test(clean)) return 'Vuntut Gwitchin';
  if (/tłı̨chǫ|tlicho/i.test(clean)) {
    if (/mǫwhì|mowhi/i.test(clean)) return 'Tłı̨chǫ (Mǫwhì)';
    if (/wek.?èezhìi|wekeezhii/i.test(clean)) return 'Tłı̨chǫ (Wek’èezhìi)';
    return 'Tłı̨chǫ';
  }
  if (/nunavut/i.test(clean)) return 'Nunavut';
  if (/peace and friendship/i.test(clean)) return 'Peace & Friendship';
  if (/southern ontario/i.test(clean)) return 'Southern Ontario';
  if (/robinson-superior/i.test(clean)) return 'Robinson-Superior';
  if (/robinson-huron/i.test(clean)) return 'Robinson-Huron';
  if (/douglas/i.test(clean)) return 'Douglas';
  if (/williams/i.test(clean)) return 'Williams';
  if (/maa-nulth/i.test(clean)) return 'Maa-nulth';
  if (/tsawwassen/i.test(clean)) return 'Tsawwassen';
  if (/nisga.?a/i.test(clean)) return "Nisg̱a'a";
  if (/tla.?amin/i.test(clean)) return "Tla'amin";
  if (/délı̨nę|deline/i.test(clean)) return 'Délı̨nę';
  if (/nacho nyak dun/i.test(clean)) return 'Nacho Nyak Dun';
  if (/carcross\/tagish/i.test(clean)) return 'Carcross/Tagish';
  if (/champagne and aishihik/i.test(clean)) return 'Champagne & Aishihik';
  if (/kluane/i.test(clean)) return 'Kluane';
  if (/kwanlin dun/i.test(clean)) return 'Kwanlin Dun';
  if (/little salmon/i.test(clean)) return 'Little Salmon/Carmacks';
  if (/selkirk/i.test(clean)) return 'Selkirk';
  if (/ta.?an kwach.?an/i.test(clean)) return "Ta'an Kwäch'än";
  if (/teslin tlingit/i.test(clean)) return 'Teslin Tlingit';
  if (/tr.?ondëk hwëch.?in/i.test(clean)) return "Tr'ondëk Hwëch'in";
  // e.g. "Treaty 9 (1905-1906)" -> "Treaty 9"
  return clean
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+(Final Agreement|Comprehensive Land Claim Agreement|Self-Government Agreement|Land Claims Agreement|Agreement|Treaties|Treaty)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim() || clean;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    d3: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    topojson: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    JSZip: any;
  }
}
