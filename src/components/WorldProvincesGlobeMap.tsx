import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import type { FilterSpecification, GeoJSONSource, MapMouseEvent } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { X } from 'lucide-react';
import { publicUrl } from '../utils/publicUrl';
import {
  MACRO_REALM_LABELS,
  WORLD_REALM_METADATA,
  filterAfroeurasiaRealmGeometry,
  type GlyphBreakdownItem,
  type MapGlyphGroup,
  type MacroRealmLabelMeta,
  type PronunciationRow,
  type RealmSubtitlePart,
  type SyllableBreakdownItem,
  type WordNotePart,
} from '../data/worldRealmsMetadata';
import {
  getScriptDirection,
  getScriptWikipediaUrl,
  type ScriptDirection,
} from '../data/scriptBreakdowns';
import { useLanguage } from '../contexts/LanguageContext';
import { UI_STRINGS, getLocalizedScriptName } from '../i18n/ui';
import {
  getLocalizedAnchorContent,
  getLocalizedMacroRealm,
  getLocalizedRealmFields,
} from '../i18n/frRealmData';
import {
  WorldEqualEarthCanvas,
  type EqualEarthCanvasHandle,
  type EqualEarthHit,
} from './WorldEqualEarthCanvas';

setWorkerUrl(
  publicUrl('vendor/maplibre-gl-worker.js')
);

/** Resolve root-relative public asset paths against Vite BASE_URL while preserving absolute URLs. */
function resolveScriptMaskUrl(url: string): string {
  if (/^(?:[a-z][a-z\d+\-.]*:|\/\/)/i.test(url)) return url;
  if (!url.startsWith('/')) return url;
  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  if (base !== '/' && url.startsWith(base)) return url;
  return `${base}${url.replace(/^\/+/, '')}`;
}

const MAPTILER_STYLE_URL =
  'https://api.maptiler.com/maps/01a28705-8138-7b3b-8ddb-fec8f5349443/style.json?key=JYVZgkmeA4lexmky046Q';

export interface DefaultGlobeView {
  id: string;
  label: string;
  center: [number, number];
  zoom: number;
}

export const DEFAULT_GLOBE_VIEWS: DefaultGlobeView[] = [
  {
    id: 'africa-asia-sweep',
    label: 'Africa to Pulantara',
    center: [62.0, 8.0],
    zoom: 1.7,
  },
  { id: 'americas', label: 'Americas', center: [-87.0, 15.0], zoom: 1.85 },
];

const VIEW_INDEX_STORAGE_KEY = 'continental_realms_default_view_idx';

function pickNextDefaultGlobeView(): DefaultGlobeView {
  if (typeof window === 'undefined') return DEFAULT_GLOBE_VIEWS[0];
  try {
    const raw = window.localStorage.getItem(VIEW_INDEX_STORAGE_KEY);
    const prev = raw !== null ? parseInt(raw, 10) : -1;
    const next =
      Number.isFinite(prev) && prev >= 0 ? (prev + 1) % DEFAULT_GLOBE_VIEWS.length : 0;
    window.localStorage.setItem(VIEW_INDEX_STORAGE_KEY, String(next));
    return DEFAULT_GLOBE_VIEWS[next];
  } catch {
    return DEFAULT_GLOBE_VIEWS[0];
  }
}

export const ACTIVE_DEFAULT_GLOBE_VIEW: DefaultGlobeView = pickNextDefaultGlobeView();
const INITIAL_CENTER: [number, number] = ACTIVE_DEFAULT_GLOBE_VIEW.center;
const INITIAL_ZOOM = ACTIVE_DEFAULT_GLOBE_VIEW.zoom;

export interface WorldProvincesGlobeHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  flyTo: (lon: number, lat: number, zoom?: number) => void;
}

export interface WorldProvincesGlobeMapProps {
  showCanadianProvinces: boolean;
  showGlobalProvinces: boolean;
  showRegionStates: boolean;
  showWorldlyRealms: boolean;
  showRealmCharacters: boolean;
  showAdditionalScripts: boolean;
  showAdditionalNames: boolean;
  showSimplifiedRealms: boolean;
  showModernBorders: boolean;
  projectionMode?: 'globe' | 'atlas';
  onZoomChange?: (zoom: number) => void;
}

interface RealmRecord {
  id: string;
  nom: string;
  basicName: string;
  hanzi: string;
  areaKm2: number;
  labelCenter: [number, number];
  desc: string;
}

interface StateRecord {
  id: string;
  nom: string;
  basicName: string;
  hanzi: string;
  color: string;
  areaKm2: number;
  labelCenter: [number, number];
  desc: string;
}

interface ProvinceFeatureProps {
  id: string;
  name: string;
  basicName: string;
  hanzi: string;
  color: string;
  isCanadian: boolean;
  areaKm2: number;
  labelLon: number;
  labelLat: number;
  desc: string;
}

interface RealmsDataset {
  realms: RealmRecord[];
  fills: GeoJSON.FeatureCollection;
  borders: GeoJSON.FeatureCollection;
  overlaps: { a: string; b: string; name: string; areaKm2: number }[];
}

interface StatesDataset {
  states: StateRecord[];
  fills: GeoJSON.FeatureCollection;
  borders: GeoJSON.FeatureCollection;
}

interface NaProvincesDataset {
  canadian: GeoJSON.FeatureCollection<GeoJSON.Geometry, ProvinceFeatureProps>;
  globalNa: GeoJSON.FeatureCollection<GeoJSON.Geometry, ProvinceFeatureProps>;
}

interface SelectedInfo {
  layer: 'Realm' | 'Macro-Region' | 'Region State' | 'Canadian Province' | 'Global Province';
  realmId?: string;
  macroId?: string;
  highlightRealmIds?: string[];
  excludeNewGuinea?: boolean;
  title: string;
  hanzi?: string;
  englishNames?: string[];
  subtitleParts?: RealmSubtitlePart[];
  color?: string;
  areaKm2?: number;
  desc?: string;
  hanziNote?: string;
}

interface SelectedScriptInfo {
  realmId?: string;
  anchorIndex?: number;
  text: string;
  glyphGroups?: MapGlyphGroup[];
  scriptName: string;
  transliteration: string;
  realmName: string;
  wordNote: string;
  wordNoteParts?: WordNotePart[];
  scriptHistory: string;
  breakdown?: string;
  breakdownItems?: GlyphBreakdownItem[];
  breakdownNote?: string;
  breakParts?: string[];
  imageUrl?: string;
  imageAspect?: number;
  popupImageHeight?: number;
  noteImageUrl?: string;
  noteImageAspect?: number;
  noteImageHeight?: number;
  noteImageLabel?: string;
  pronunciationRows?: PronunciationRow[];
  syllableBreakdown?: SyllableBreakdownItem[];
  fontClass?: string;
  verticalKind?: 'mongolian' | 'phagspa' | 'ogham' | 'cjk-vertical' | 'old-uyghur';
  direction?: ScriptDirection;
  left: number;
  top: number;
}

type LabelKind = 'realm-title' | 'realm-script' | 'macro-label' | 'state' | 'province';

interface LabelDescriptor {
  key: string;
  kind: LabelKind;
  realmId?: string;
  anchorIndex?: number;
  macroMeta?: MacroRealmLabelMeta;
  lon: number;
  lat: number;
  text: string;
  titleLines?: string[];
  lines?: string[];
  hanzi?: string;
  english?: string;
  leftSubtitle?: string;
  englishLines?: string[];
  macroSubtitle?: string;
  subtitleParts?: RealmSubtitlePart[];
  scriptName?: string;
  tooltipScriptName?: string;
  transliteration?: string;
  glyphGroups?: MapGlyphGroup[];
  wordNote?: string;
  wordNoteParts?: WordNotePart[];
  scriptHistory?: string;
  breakdown?: string;
  breakdownItems?: GlyphBreakdownItem[];
  breakdownNote?: string;
  breakParts?: string[];
  imageUrl?: string;
  imageHeight?: number;
  popupImageHeight?: number;
  imageAspect?: number;
  noteImageUrl?: string;
  noteImageAspect?: number;
  noteImageHeight?: number;
  noteImageLabel?: string;
  pronunciationRows?: PronunciationRow[];
  syllableBreakdown?: SyllableBreakdownItem[];
  verticalKind?: 'mongolian' | 'phagspa' | 'ogham' | 'cjk-vertical' | 'old-uyghur';
  direction?: ScriptDirection;
  fontClass?: string;
  labelOffsetX?: number;
  labelOffsetY?: number;
  color?: string;
}

/**
 * Strict spherical front-hemisphere check at ALL zoom levels so labels from
 * the opposite side of the Earth can NEVER bleed through when zooming in.
 */
function isOnFrontHemisphere(
  lonDeg: number,
  latDeg: number,
  centerLonDeg: number,
  centerLatDeg: number,
  zoom: number
): boolean {
  const toRad = Math.PI / 180;
  const lon = lonDeg * toRad;
  const lat = latDeg * toRad;
  const cLon = centerLonDeg * toRad;
  const cLat = centerLatDeg * toRad;
  const cosC =
    Math.sin(cLat) * Math.sin(lat) +
    Math.cos(cLat) * Math.cos(lat) * Math.cos(lon - cLon);
  const minCos = zoom < 4.5 ? 0.14 : 0.04;
  return cosC > minCos;
}

/** Check if [lon, lat] is inside the current viewport bounds (antimeridian-safe) */
function isInsideBounds(
  lon: number,
  lat: number,
  south: number,
  north: number,
  west: number,
  east: number,
  padDeg = 3
): boolean {
  if (lat < south - padDeg || lat > north + padDeg) return false;
  if (east - west >= 355) return true;
  let normLon = lon;
  while (normLon < -180) normLon += 360;
  while (normLon > 180) normLon -= 360;
  let w = west - padDeg;
  let e = east + padDeg;
  if (e - w >= 360) return true;
  while (w < -180) {
    w += 360;
    e += 360;
  }
  const cand1 = normLon;
  const cand2 = normLon + 360;
  return (cand1 >= w && cand1 <= e) || (cand2 >= w && cand2 <= e);
}

/** Slight darkening helper for state label text so it stays legible over light terrain */
function darkenHex(hex: string, factor = 0.72): string {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return '#2F2A24';
  const r = Math.round(parseInt(hex.slice(1, 3), 16) * factor);
  const g = Math.round(parseInt(hex.slice(3, 5), 16) * factor);
  const b = Math.round(parseInt(hex.slice(5, 7), 16) * factor);
  return `rgb(${r}, ${g}, ${b})`;
}

function normalizeCompareName(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, '');
}

/** Estimate label bounding box for simple screen-space collision culling */
function estimateBox(
  kind: LabelKind,
  text: string,
  x: number,
  y: number,
  hanzi?: string,
  english?: string,
  verticalKind?: 'mongolian' | 'phagspa' | 'ogham' | 'cjk-vertical' | 'old-uyghur',
  lines?: string[],
  leftSubtitle?: string,
  englishLines?: string[],
  macroSubtitle?: string,
  titleLines?: string[],
  imageUrl?: string,
  imageHeight?: number,
  imageAspect?: number,
  glyphGroups?: MapGlyphGroup[]
): [number, number, number, number] {
  if (kind === 'realm-title') {
    const subLineCount = englishLines?.length ? englishLines.length : english ? 1 : 0;
    const subWidth = Math.max(
      leftSubtitle
        ? (leftSubtitle.length + 2 + (english?.length ?? 0)) * 5.0
        : (english?.length ?? 0) * 5.2,
      ...(englishLines ?? []).map((l) => l.length * 5.1),
      0
    );
    const titleW = titleLines?.length
      ? Math.max(...titleLines.map((l) => l.length * 9.0))
      : text.length * 9.0;
    const titleH = titleLines?.length ? titleLines.length * 16.5 : 17;
    const w = Math.max(titleW, subWidth, hanzi ? 44 : 64);
    const h = (hanzi ? 18 : 0) + titleH + subLineCount * 11;
    return [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  }
  if (kind === 'macro-label') {
    const w = Math.max(
      (hanzi?.length ?? 0) * 16,
      text.length * 7.8,
      (macroSubtitle?.length ?? 0) * 5.2,
      36
    );
    const h = (hanzi ? 17 : 0) + 13 + (macroSubtitle ? 11 : 0);
    return [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  }
  if (kind === 'realm-script') {
    if (imageUrl) {
      const s = imageHeight ?? 28;
      const w = s * (imageAspect ?? 0.91);
      return [x - w * 0.52, y - s * 0.52, x + w * 0.52, y + s * 0.52];
    }
    if (verticalKind === 'old-uyghur') {
      const len = Array.from(text).length;
      return [x - 14, y - Math.min(len * 7.6, 62), x + 14, y + Math.min(len * 7.6, 62)];
    }
    if (verticalKind) {
      const len = Array.from(text).length;
      return [x - 11, y - Math.min(len * 7.0, 54), x + 11, y + Math.min(len * 7.0, 54)];
    }
    if (glyphGroups?.length) {
      const groupWidths = glyphGroups.map((group) => {
        const columns = Math.max(...group.cells.map((cell) => cell.column));
        const cellWidths = Array.from({ length: columns }, (_, index) => {
          const column = index + 1;
          const scale = Math.max(
            1,
            ...group.cells
              .filter((cell) => cell.column === column)
              .map((cell) => cell.fontScale ?? 1)
          );
          return scale * 13.5 * 1.45;
        });
        return (
          cellWidths.reduce((total, width) => total + width, 0) +
          Math.max(0, columns - 1) * 0.81
        );
      });
      const rows = Math.max(
        ...glyphGroups.map((group) => Math.max(...group.cells.map((cell) => cell.row)))
      );
      const w = groupWidths.reduce((total, width) => total + width, 0) +
        Math.max(0, glyphGroups.length - 1) * 13.5 * 0.35;
      const h = rows * 13.5;
      return [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    }
    const textLines = text.split('\n');
    if (textLines.length > 1) {
      const w = Math.max(...textLines.map((line) => Array.from(line).length * 7.8), 30);
      const h = textLines.length * 18;
      return [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    }
    const len = Array.from(text).length;
    const w = Math.max(len * 7.8, 30);
    return [x - w / 2, y - 9, x + w / 2, y + 9];
  }
  if (kind === 'state') {
    const w = Math.max(text.length * 6.8, hanzi ? hanzi.length * 13 : 38);
    const h = hanzi ? 27 : 15;
    return [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  }
  const w = Math.max(text.length * 5.6, 28);
  return [x - w / 2, y - 7, x + w / 2, y + 7];
}

function boxesOverlap(
  a: [number, number, number, number],
  b: [number, number, number, number],
  pad = 3
): boolean {
  return !(
    a[2] + pad < b[0] ||
    a[0] - pad > b[2] ||
    a[3] + pad < b[1] ||
    a[1] - pad > b[3]
  );
}

/** Keep province short name clean for map display */
function formatProvinceLabel(basicName: string): string {
  const parts = basicName.split(/[,|]/)[0].trim();
  if (parts.length > 26) {
    const latin = parts.split(/\s+(?=[^\u0000-\u024F\u1E00-\u1EFF])/)[0].trim();
    if (latin) return latin;
  }
  return parts;
}

/** Keep state Latin/primary label concise and readable */
function formatStatePrimaryLabel(basicName: string, fallbackNom: string): string {
  const source = (basicName || fallbackNom).split('|')[0].replace(/\u00a0/g, ' ').trim();
  return source.length > 30 ? source.slice(0, 28) + '…' : source;
}

/** Clean up raw descriptive notes for display inside the highlightable card */
function cleanDescription(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/\u00a0/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Safely render inline *italic* spans within a text segment */
function renderItalics(segment: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /\*([^*\n]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;
  while ((m = re.exec(segment)) !== null) {
    if (m.index > last) {
      nodes.push(<span key={`${keyPrefix}-t${idx++}`}>{segment.slice(last, m.index)}</span>);
    }
    nodes.push(
      <em key={`${keyPrefix}-i${idx++}`} className="italic">
        {m[1]}
      </em>
    );
    last = m.index + m[0].length;
  }
  if (last < segment.length) {
    nodes.push(<span key={`${keyPrefix}-t${idx++}`}>{segment.slice(last)}</span>);
  }
  return nodes;
}

/** Safely render inline [label](https://...) links and *italic* spans without raw HTML */
function renderRichInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /\[([^\]]+)\]\((https?:\/\/(?:[^\s()]|\([^()\s]*\))+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      nodes.push(...renderItalics(text.slice(last, m.index), `${keyPrefix}-pre${idx}`));
    }
    nodes.push(
      <a
        key={`${keyPrefix}-a${idx++}`}
        href={m[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 text-[#6B1818] hover:text-[#B91C1C]"
      >
        {renderItalics(m[1], `${keyPrefix}-al${idx}`)}
      </a>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    nodes.push(...renderItalics(text.slice(last), `${keyPrefix}-end`));
  }
  return nodes;
}

/** Wrap inline script characters from rare Unicode blocks in their dedicated font class */
const INLINE_SCRIPT_FONT_RE =
  /([\u{16EA0}-\u{16EDF}]+|[\u{12000}-\u{123FF}]+|[\u{10600}-\u{1077F}]+|[\u{1B170}-\u{1B2FF}]+|[\uAA00-\uAA5F]+)/gu;

function getInlineScriptFontClass(ch: string): string {
  const cp = ch.codePointAt(0) ?? 0;
  if (cp >= 0x16ea0 && cp <= 0x16edf) return 'font-beria-erfe';
  if (cp >= 0x12000 && cp <= 0x123ff) return 'font-cuneiform';
  if (cp >= 0x10600 && cp <= 0x1077f) return 'font-lineara';
  if (cp >= 0x1b170 && cp <= 0x1b2ff) return 'font-nushu';
  if (cp >= 0xaa00 && cp <= 0xaa5f) return 'font-cham';
  return '';
}

function renderTextWithScriptFonts(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  INLINE_SCRIPT_FONT_RE.lastIndex = 0;
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;
  while ((m = INLINE_SCRIPT_FONT_RE.exec(text)) !== null) {
    if (m.index > last) {
      nodes.push(<span key={`${keyPrefix}-p${idx++}`}>{text.slice(last, m.index)}</span>);
    }
    const cls = getInlineScriptFontClass(m[1]);
    nodes.push(
      <span key={`${keyPrefix}-s${idx++}`} className={cls || undefined}>
        {m[1]}
      </span>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    nodes.push(<span key={`${keyPrefix}-e`}>{text.slice(last)}</span>);
  }
  return nodes;
}

function renderPairedItalicsAndFonts(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /\*([^\s*](?:[^*\n]*?[^\s*])?)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      nodes.push(...renderTextWithScriptFonts(text.slice(last, m.index), `${keyPrefix}-pt${idx++}`));
    }
    nodes.push(
      <em key={`${keyPrefix}-em${idx++}`} className="italic">
        {renderTextWithScriptFonts(m[1], `${keyPrefix}-emt${idx}`)}
      </em>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    nodes.push(...renderTextWithScriptFonts(text.slice(last), `${keyPrefix}-pend`));
  }
  return nodes;
}

/** Safely render inline [label](https://...) links and paired *italics* while preserving unpaired asterisks (e.g. Linear A *e-u-ro-pa) */
function renderLinksOnly(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /\[([^\]]+)\]\((https?:\/\/(?:[^\s()]|\([^()\s]*\))+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      nodes.push(...renderPairedItalicsAndFonts(text.slice(last, m.index), `${keyPrefix}-t${idx++}`));
    }
    nodes.push(
      <a
        key={`${keyPrefix}-a${idx++}`}
        href={m[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 text-[#6B1818] hover:text-[#B91C1C]"
      >
        {renderPairedItalicsAndFonts(m[1], `${keyPrefix}-at${idx}`)}
      </a>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    nodes.push(...renderPairedItalicsAndFonts(text.slice(last), `${keyPrefix}-end`));
  }
  return nodes;
}

function renderWordNoteParts(parts: WordNotePart[], keyPrefix: string): ReactNode[] {
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    const content =
      part.inlineGlyphLayout === 'kemet' ? (
        <span
          className="kemet-hieroglyph-sequence font-egyptian-hieroglyphs"
          data-copy-glyphs
        >
          <span className="kemet-hieroglyph-prefix">𓇋𓄿</span>
          <span className="kemet-hieroglyph-top">𓏏</span>
          <span className="kemet-hieroglyph-bottom">𓊖</span>
        </span>
      ) : (
        renderPairedItalicsAndFonts(part.text, key)
      );

    return part.url ? (
      <a
        key={key}
        href={part.url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 text-[#6B1818] hover:text-[#B91C1C]"
      >
        {content}
      </a>
    ) : (
      <span key={key}>{content}</span>
    );
  });
}

function handleLinearGlyphCopy(event: ClipboardEvent): void {
  const selection = document.getSelection();
  if (!selection || selection.isCollapsed || !event.clipboardData) return;

  const selectionText = selection.toString();
  const normalizedText = selectionText.replace(/\s+/g, '');
  const selectionRange = selection.getRangeAt(0);
  const selectedGlyphContainer = Array.from(
    document.querySelectorAll<HTMLElement>('[data-copy-glyphs]'),
  ).find(
    (container) =>
      selectionRange.intersectsNode(container) &&
      container.textContent?.replace(/\s+/g, '') === normalizedText,
  );
  if (selectedGlyphContainer && normalizedText) {
    event.clipboardData.setData('text/plain', normalizedText);
    event.preventDefault();
    return;
  }

  const anchorElement =
    selection.anchorNode instanceof Element
      ? selection.anchorNode
      : selection.anchorNode?.parentElement;
  let copyContainer = anchorElement?.closest<HTMLElement>('[data-copy-glyphs]') ?? null;
  while (copyContainer && !copyContainer.contains(selection.focusNode)) {
    copyContainer = copyContainer.parentElement?.closest<HTMLElement>('[data-copy-glyphs]') ?? null;
  }
  if (!copyContainer) return;

  if (!normalizedText) return;
  event.clipboardData.setData('text/plain', normalizedText);
  event.preventDefault();
}

/** Render multi-paragraph copy with safe inline links and italics */
function renderRichParagraphs(text: string, className: string): ReactNode {
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  if (paragraphs.length <= 1) {
    return <p className={className}>{renderRichInline(text, 'p0')}</p>;
  }
  return (
    <div className="space-y-2">
      {paragraphs.map((para, i) => (
        <p key={i} className={className}>
          {renderRichInline(para, `p${i}`)}
        </p>
      ))}
    </div>
  );
}

// Module-level cache so switching back and forth between Countries and Provinces is instant
let cachedRealms: RealmsDataset | null = null;
let cachedStates: StatesDataset | null = null;
let cachedNaProvs: NaProvincesDataset | null = null;

export const WorldProvincesGlobeMap = forwardRef<
  WorldProvincesGlobeHandle,
  WorldProvincesGlobeMapProps
>(function WorldProvincesGlobeMap(
  {
    showCanadianProvinces,
    showGlobalProvinces,
    showRegionStates,
    showWorldlyRealms,
    showRealmCharacters,
    showAdditionalScripts,
    showAdditionalNames,
    showSimplifiedRealms,
    showModernBorders,
    projectionMode = 'globe',
    onZoomChange,
  },
  ref
) {
  const { lang } = useLanguage();
  const ui = UI_STRINGS[lang];
  const langRef = useRef(lang);
  langRef.current = lang;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelLayerRef = useRef<HTMLDivElement | null>(null);
  const labelNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const scriptTooltipRef = useRef<HTMLDivElement | null>(null);
  const scriptTooltipTranslitRef = useRef<HTMLDivElement | null>(null);
  const scriptTooltipNameRef = useRef<HTMLDivElement | null>(null);

  const mapRef = useRef<MapLibreMap | null>(null);
  const equalEarthRef = useRef<EqualEarthCanvasHandle | null>(null);
  const projectionModeRef = useRef<'globe' | 'atlas'>(projectionMode);
  projectionModeRef.current = projectionMode;
  const styleLoadedRef = useRef(false);
  const dataPushedRef = useRef({ realms: false, states: false, naProvs: false });
  const modernBorderLayerIdsRef = useRef<string[]>([]);

  const [realmsData, setRealmsData] = useState<RealmsDataset | null>(cachedRealms);
  const [statesData, setStatesData] = useState<StatesDataset | null>(cachedStates);
  const [naProvsData, setNaProvsData] = useState<NaProvincesDataset | null>(cachedNaProvs);
  const [dataLoading, setDataLoading] = useState(
    !(cachedRealms && cachedStates && cachedNaProvs)
  );
  const [selectedInfo, setSelectedInfo] = useState<SelectedInfo | null>(null);
  const selectedRealmIdRef = useRef<string | null>(null);
  selectedRealmIdRef.current =
    selectedInfo?.layer === 'Realm' ? selectedInfo.realmId ?? null : null;
  const [selectedScript, setSelectedScript] = useState<SelectedScriptInfo | null>(null);
  const [pronHover, setPronHover] = useState<{ text: string; left: number; top: number } | null>(null);
  const [directionFilter, setDirectionFilter] = useState<ScriptDirection | null>(null);
  const directionFilterRef = useRef<ScriptDirection | null>(null);
  directionFilterRef.current = directionFilter;
  const [pinnedScriptPos, setPinnedScriptPos] = useState<{ left: number; top: number } | null>(null);
  const pinnedScriptPosRef = useRef<{ left: number; top: number } | null>(null);
  pinnedScriptPosRef.current = pinnedScriptPos;
  const scriptScrollRef = useRef<HTMLDivElement | null>(null);
  const scriptAboveFoldRef = useRef<HTMLDivElement | null>(null);
  const scriptScrollTimerRef = useRef<number | null>(null);
  const [scriptCardHeight, setScriptCardHeight] = useState<number | undefined>(undefined);
  const scriptDragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origLeft: 0,
    origTop: 0,
  });

  const closeScriptPopup = useCallback(() => {
    setSelectedScript(null);
    setPronHover(null);
    setPinnedScriptPos(null);
    setScriptCardHeight(undefined);
  }, []);

  // Measure the exact above-the-fold height so Breakdown sits cleanly below the scroll fold with zero visual cue
  useLayoutEffect(() => {
    if (!selectedScript) {
      setScriptCardHeight(undefined);
      return;
    }
    const scrollEl = scriptScrollRef.current;
    const topEl = scriptAboveFoldRef.current;
    if (scrollEl) scrollEl.scrollTop = 0;
    if (topEl) {
      const maxCap = Math.max(160, Math.floor(window.innerHeight * 0.56));
      setScriptCardHeight(Math.min(maxCap, Math.ceil(topEl.scrollHeight) + 2));
    }
  }, [selectedScript]);

  useEffect(() => {
    return () => {
      if (scriptScrollTimerRef.current !== null) {
        window.clearTimeout(scriptScrollTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.addEventListener('copy', handleLinearGlyphCopy);
    return () => document.removeEventListener('copy', handleLinearGlyphCopy);
  }, []);

  const onScriptCardScroll = useCallback(() => {
    setPronHover(null);
    const el = scriptScrollRef.current;
    if (!el) return;
    el.classList.add('is-scrolling');
    if (scriptScrollTimerRef.current !== null) {
      window.clearTimeout(scriptScrollTimerRef.current);
    }
    scriptScrollTimerRef.current = window.setTimeout(() => {
      el.classList.remove('is-scrolling');
    }, 680);
  }, []);

  const onScriptCardPointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button, a, [data-popup-selectable]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    // Ignore pointerdown on the scrollbar track itself
    if (e.clientX - rect.left > e.currentTarget.clientWidth) return;
    const curLeft = pinnedScriptPosRef.current?.left ?? selectedScript?.left ?? 16;
    const curTop = pinnedScriptPosRef.current?.top ?? selectedScript?.top ?? 80;
    scriptDragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: curLeft,
      origTop: curTop,
    };
  }, [selectedScript]);

  const onScriptCardPointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const ds = scriptDragRef.current;
    if (!ds.active) return;
    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;
    if (!ds.moved && Math.hypot(dx, dy) > 4) {
      ds.moved = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    if (!ds.moved) return;
    const cw = containerRef.current?.clientWidth ?? window.innerWidth;
    const ch = containerRef.current?.clientHeight ?? window.innerHeight;
    const cardW = e.currentTarget.offsetWidth || 296;
    setPinnedScriptPos({
      left: Math.max(8, Math.min(cw - cardW - 8, ds.origLeft + dx)),
      top: Math.max(8, Math.min(ch - 120, ds.origTop + dy)),
    });
  }, []);

  const onScriptCardPointerUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const ds = scriptDragRef.current;
    if (!ds.active) return;
    ds.active = false;
    ds.moved = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  }, []);

  const visibilityRef = useRef({
    showCanadianProvinces,
    showGlobalProvinces,
    showRegionStates,
    showWorldlyRealms,
    showRealmCharacters,
    showAdditionalScripts,
    showAdditionalNames,
    showSimplifiedRealms,
    showModernBorders,
  });
  visibilityRef.current = {
    showCanadianProvinces,
    showGlobalProvinces,
    showRegionStates,
    showWorldlyRealms,
    showRealmCharacters,
    showAdditionalScripts,
    showAdditionalNames,
    showSimplifiedRealms,
    showModernBorders,
  };

  const dataRef = useRef({ realmsData, statesData, naProvsData });
  dataRef.current = { realmsData, statesData, naProvsData };

  // Select a Realm by ID (shared between clicking Realm land polygon AND clicking Realm name!)
  const selectRealmById = useCallback((rId: string) => {
    const curLang = langRef.current;
    const rec = dataRef.current.realmsData?.realms.find((r) => r.id === rId);
    const meta = getLocalizedRealmFields(WORLD_REALM_METADATA[rId], curLang);
    if (!meta && !rec) return;
    setSelectedScript(null);
    setPinnedScriptPos(null);
    setSelectedInfo({
      layer: 'Realm',
      realmId: rId,
      highlightRealmIds: [rId],
      title: meta?.basicName ?? rec?.basicName ?? UI_STRINGS[curLang].realmFallbackLabel,
      hanzi: meta?.hanzi ?? rec?.hanzi ?? undefined,
      englishNames: meta?.englishNames,
      subtitleParts: meta?.subtitleParts,
      color: '#D93025',
      areaKm2: rec?.areaKm2,
      desc: meta?.etymology || (rec?.desc ? cleanDescription(rec.desc) : undefined),
      hanziNote: meta?.hanziNote || undefined,
    });
  }, []);

  // Select a Macro-Region (e.g. 美洲 / Abya Yala / America highlights all three Americas realms in red)
  const selectMacroRealm = useCallback((macro: MacroRealmLabelMeta) => {
    const loc = getLocalizedMacroRealm(macro, langRef.current);
    setSelectedScript(null);
    setPinnedScriptPos(null);
    setSelectedInfo({
      layer: 'Macro-Region',
      macroId: macro.id,
      highlightRealmIds: loc.realmIds,
      excludeNewGuinea: macro.id === 'macro-world-island',
      title: loc.lines.join(' · '),
      hanzi: loc.hanzi,
      color: '#B31B1B',
      desc: loc.description,
      hanziNote: loc.hanziNote || undefined,
    });
  }, []);

  // Live-refresh open Realm / Macro-Region / Script popup cards when language switches
  useEffect(() => {
    setSelectedInfo((prev) => {
      if (!prev) return prev;
      if (prev.layer === 'Realm' && prev.realmId) {
        const meta = getLocalizedRealmFields(WORLD_REALM_METADATA[prev.realmId], lang);
        const rec = dataRef.current.realmsData?.realms.find((r) => r.id === prev.realmId);
        if (!meta && !rec) return prev;
        return {
          ...prev,
          title: meta?.basicName ?? rec?.basicName ?? UI_STRINGS[lang].realmFallbackLabel,
          hanzi: meta?.hanzi ?? rec?.hanzi ?? undefined,
          englishNames: meta?.englishNames,
          subtitleParts: meta?.subtitleParts,
          desc: meta?.etymology || (rec?.desc ? cleanDescription(rec.desc) : undefined),
          hanziNote: meta?.hanziNote || undefined,
        };
      }
      if (prev.layer === 'Macro-Region' && prev.macroId) {
        const baseMacro = MACRO_REALM_LABELS.find((m) => m.id === prev.macroId);
        if (!baseMacro) return prev;
        const loc = getLocalizedMacroRealm(baseMacro, lang);
        return {
          ...prev,
          title: loc.lines.join(' · '),
          hanzi: loc.hanzi,
          desc: loc.description,
          hanziNote: loc.hanziNote || undefined,
        };
      }
      return prev;
    });

    setSelectedScript((prev) => {
      if (!prev || !prev.realmId || prev.anchorIndex === undefined) return prev;
      const meta = WORLD_REALM_METADATA[prev.realmId];
      const anchor = meta?.nativeAnchors?.[prev.anchorIndex];
      if (!meta || !anchor) return prev;
      const realmName = meta.basicName ?? UI_STRINGS[lang].realmFallbackLabel;
      const localized = getLocalizedAnchorContent(prev.realmId, anchor, realmName, lang);
      return {
        ...prev,
        realmName,
        wordNote: localized.wordNote,
        wordNoteParts: localized.wordNoteParts,
        scriptHistory: localized.scriptHistory,
        breakdown: localized.breakdown,
        breakdownItems: localized.breakdownItems,
        breakdownNote: localized.breakdownNote,
        pronunciationRows: localized.pronunciationRows,
        syllableBreakdown: localized.syllableBreakdown,
        noteImageLabel: localized.noteImageLabel,
      };
    });
  }, [lang]);

  // Sync highlighted Realm land polygon(s) on the map whenever selectedInfo changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleLoadedRef.current) return;
    const rawIds =
      selectedInfo?.highlightRealmIds && selectedInfo.highlightRealmIds.length > 0
        ? selectedInfo.highlightRealmIds
        : selectedInfo?.layer === 'Realm' && selectedInfo.realmId
        ? [selectedInfo.realmId]
        : [];
    const excludeNg = Boolean(selectedInfo?.excludeNewGuinea && rawIds.includes('realm-13'));
    const ids = excludeNg ? rawIds.filter((id) => id !== 'realm-13') : rawIds;
    const filterExpr: FilterSpecification =
      ids.length > 1
        ? ['in', ['get', 'id'], ['literal', ids]]
        : ids.length === 1
        ? ['==', ['get', 'id'], ids[0]]
        : ['==', ['get', 'id'], ''];
    try {
      if (map.getLayer('realms-selected-fill')) {
        map.setFilter('realms-selected-fill', filterExpr);
      }
      if (map.getLayer('realms-selected-line')) {
        map.setFilter('realms-selected-line', filterExpr);
      }
      const overrideSrc = map.getSource('realms-selected-override-src') as GeoJSONSource | undefined;
      if (overrideSrc) {
        if (excludeNg && dataRef.current.realmsData) {
          const r13 = dataRef.current.realmsData.fills.features.find(
            (f) => String(f.properties?.id ?? '') === 'realm-13'
          );
          overrideSrc.setData({
            type: 'FeatureCollection',
            features: r13
              ? [
                  {
                    type: 'Feature',
                    properties: r13.properties,
                    geometry: filterAfroeurasiaRealmGeometry(r13.geometry),
                  },
                ]
              : [],
          });
        } else {
          overrideSrc.setData({ type: 'FeatureCollection', features: [] });
        }
      }
    } catch {
      // ignore if layer not yet ready
    }
  }, [selectedInfo, realmsData]);

  // Fetch all 3 precomputed geographic datasets in parallel (cached globally)
  useEffect(() => {
    let cancelled = false;
    if (cachedRealms && cachedStates && cachedNaProvs) {
      setDataLoading(false);
      return;
    }
    setDataLoading(true);
    Promise.all([
      cachedRealms
        ? Promise.resolve(cachedRealms)
        : fetch(publicUrl('data/world-realms.json')).then((r) => r.json() as Promise<RealmsDataset>),
      cachedStates
        ? Promise.resolve(cachedStates)
        : fetch(publicUrl('data/world-states.json')).then((r) => r.json() as Promise<StatesDataset>),
      cachedNaProvs
        ? Promise.resolve(cachedNaProvs)
        : fetch(publicUrl('data/world-na-provinces.json')).then(
            (r) => r.json() as Promise<NaProvincesDataset>
          ),
    ])
      .then(([realms, states, naProvs]) => {
        cachedRealms = realms;
        cachedStates = states;
        cachedNaProvs = naProvs;
        if (!cancelled) {
          setRealmsData(realms);
          setStatesData(states);
          setNaProvsData(naProvs);
          setDataLoading(false);
        }
      })
      .catch((err) => {
        console.error('[WorldProvincesGlobeMap] Failed loading layer datasets:', err);
        if (!cancelled) setDataLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Build a DOM node once for each label key so pan/zoom only mutates transform (zero lag!) */
  const createLabelElement = useCallback(
    (desc: LabelDescriptor): HTMLDivElement => {
      const el = document.createElement('div');
      el.style.position = 'absolute';
      el.style.left = '0';
      el.style.top = '0';
      el.style.willChange = 'transform, opacity';
      el.style.display = 'none';
      el.className = 'whitespace-nowrap select-none flex flex-col items-center text-center';

      if (desc.kind === 'realm-title') {
        el.style.pointerEvents = 'auto';
        el.style.cursor = 'pointer';
        el.style.textShadow =
          '0 0 4px rgba(250,248,244,0.98), 0 0 9px rgba(250,248,244,0.9), 0 1px 2px rgba(250,248,244,0.95)';

        if (desc.hanzi) {
          const hz = document.createElement('span');
          hz.className =
            'font-kaiti text-[18px] font-bold leading-none text-[#8B1A1A] mb-[1px] tracking-[0.06em]';
          if (desc.realmId === 'realm-19') {
            // Keep Hukaroa centered on the landmass while floating 氷州 cleanly above it in the water
            hz.style.position = 'absolute';
            hz.style.bottom = '100%';
            hz.style.left = '50%';
            hz.style.transform = 'translateX(-50%)';
            hz.style.marginBottom = '3px';
            hz.style.pointerEvents = 'none';
          }
          hz.textContent = desc.hanzi;
          el.appendChild(hz);
        }
        if (desc.titleLines && desc.titleLines.length > 1) {
          const titleStack = document.createElement('span');
          titleStack.className = 'flex flex-col items-center text-center leading-[0.98]';
          for (const tl of desc.titleLines) {
            const lineEl = document.createElement('span');
            lineEl.className =
              'font-display text-[16.5px] font-bold tracking-[0.07em] leading-[1.02] text-[#5C1212] hover:text-[#9A1B1B] transition-colors';
            lineEl.textContent = tl;
            titleStack.appendChild(lineEl);
          }
          el.appendChild(titleStack);
        } else {
          const title = document.createElement('span');
          title.className =
            'font-display text-[17px] font-bold tracking-[0.07em] leading-[1.02] text-[#5C1212] hover:text-[#9A1B1B] transition-colors';
          title.textContent = desc.text;
          el.appendChild(title);
        }

        if (desc.subtitleParts && desc.subtitleParts.length > 0) {
          const sub = document.createElement('span');
          sub.className =
            'flex items-baseline gap-1 mt-[1px] leading-none text-[11px] font-semibold text-[#3B2626]';
          for (const part of desc.subtitleParts) {
            const sp = document.createElement('span');
            const cls = [
              part.fontClass ? part.fontClass : 'font-display',
              part.italic ? 'italic' : '',
            ]
              .filter(Boolean)
              .join(' ');
            sp.className = cls;
            sp.textContent = part.text;
            sub.appendChild(sp);
          }
          el.appendChild(sub);
        } else if (desc.englishLines && desc.englishLines.length > 0) {
          for (const ln of desc.englishLines) {
            const eng = document.createElement('span');
            eng.className =
              'font-display italic text-[11px] font-semibold text-[#3B2626] mt-[1px] leading-[1.06]';
            eng.textContent = ln;
            el.appendChild(eng);
          }
        } else if (desc.english && desc.leftSubtitle) {
          const row = document.createElement('span');
          row.className =
            'flex items-baseline justify-center gap-2.5 mt-[1px] leading-none';
          const leftEl = document.createElement('span');
          leftEl.className = 'font-display italic text-[10.5px] font-semibold text-[#4A3333]';
          leftEl.textContent = desc.leftSubtitle;
          const mainSub = document.createElement('span');
          mainSub.className = 'font-display italic text-[11px] font-semibold text-[#3B2626]';
          mainSub.textContent = desc.english;
          row.appendChild(leftEl);
          row.appendChild(mainSub);
          el.appendChild(row);
        } else if (desc.leftSubtitle) {
          const leftEl = document.createElement('span');
          leftEl.className =
            'font-display italic text-[10.5px] font-semibold text-[#4A3333] mt-[1px] leading-none';
          leftEl.textContent = desc.leftSubtitle;
          el.appendChild(leftEl);
        } else if (desc.english) {
          const eng = document.createElement('span');
          eng.className =
            'font-display italic text-[11px] font-semibold text-[#3B2626] mt-[1px] leading-none';
          eng.textContent = desc.english;
          el.appendChild(eng);
        }

        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (desc.realmId) selectRealmById(desc.realmId);
        });
      } else if (desc.kind === 'macro-label') {
        el.style.pointerEvents = 'auto';
        el.style.cursor = 'pointer';
        el.style.textShadow =
          '0 0 4px rgba(250,248,244,0.96), 0 0 8px rgba(250,248,244,0.88)';
        el.className = 'whitespace-nowrap select-none flex flex-col items-center text-center group';

        if (desc.hanzi) {
          const hz = document.createElement('span');
          hz.className =
            'font-kaiti text-[15.5px] font-bold leading-none text-[#8B1A1A] group-hover:text-[#B91C1C] transition-colors mb-[1px] tracking-[0.06em]';
          hz.textContent = desc.hanzi;
          el.appendChild(hz);
        }
        const title = document.createElement('span');
        title.className =
          'font-display text-[11px] font-bold tracking-[0.07em] leading-[1.04] text-[#5C1212] group-hover:text-[#9A1B1B] transition-colors uppercase';
        title.textContent = desc.text;
        el.appendChild(title);

        if (desc.macroSubtitle) {
          const sub = document.createElement('span');
          sub.className =
            'font-display italic text-[9px] font-semibold text-[#3B2626] group-hover:text-[#7F1D1D] transition-colors mt-[1px] leading-none';
          sub.textContent = desc.macroSubtitle;
          el.appendChild(sub);
        }

        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (desc.macroMeta) selectMacroRealm(desc.macroMeta);
        });
      } else if (desc.kind === 'realm-script') {
        el.style.pointerEvents = 'auto';
        el.style.cursor = 'pointer';
        el.style.textShadow = desc.imageUrl
          ? 'none'
          : '0 0 4px rgba(250,248,244,0.96), 0 0 7px rgba(250,248,244,0.9)';
        el.className +=
          ' font-bold tracking-[0.02em] text-[#6B1818] native-script-map-label native-script-fallback transition-colors hover:text-[#B91C1C]';
        if (desc.imageUrl) {
          el.className += ' maya-glyph-halo';
          const imgH = desc.imageHeight ?? 28;
          const imgW = Math.round(imgH * (desc.imageAspect ?? 0.91));
          const mask = document.createElement('span');
          mask.className = 'maya-glyph-mask';
          mask.style.width = `${imgW}px`;
          mask.style.height = `${imgH}px`;
          const maskUrl = resolveScriptMaskUrl(desc.imageUrl);
          mask.style.webkitMaskImage = `url("${maskUrl}")`;
          mask.style.maskImage = `url("${maskUrl}")`;
          el.appendChild(mask);
        } else if (desc.glyphGroups?.length) {
          if (desc.fontClass) el.className += ` ${desc.fontClass}`;
          const groups = document.createElement('span');
          groups.className = 'native-script-glyph-groups';
          groups.dataset.copyGlyphs = '';
          for (const group of desc.glyphGroups) {
            const grid = document.createElement('span');
            grid.className = 'native-script-glyph-layout';
            const columns = Math.max(...group.cells.map((cell) => cell.column));
            const rows = Math.max(
              ...group.cells.map((cell) => cell.row + (cell.rowSpan ?? 1) - 1)
            );
            grid.style.gridTemplateColumns = `repeat(${columns}, max-content)`;
            grid.style.gridTemplateRows = `repeat(${rows}, 1em)`;
            if (group.offsetYEm) {
              grid.style.transform = `translateY(${group.offsetYEm}em)`;
            }
            for (const cell of group.cells) {
              const sign = document.createElement('span');
              sign.style.gridRow = cell.rowSpan
                ? `${cell.row} / span ${cell.rowSpan}`
                : String(cell.row);
              sign.style.gridColumn = String(cell.column);
              if (cell.fontScale) sign.style.fontSize = `${cell.fontScale}em`;
              if (cell.alignSelf) sign.style.alignSelf = cell.alignSelf;
              if (cell.fontWeight) sign.style.fontWeight = String(cell.fontWeight);
              if (cell.strokeWidthEm) {
                sign.style.setProperty(
                  '-webkit-text-stroke',
                  `${cell.strokeWidthEm}em currentColor`
                );
              }
              sign.textContent = cell.glyph;
              grid.appendChild(sign);
            }
            groups.appendChild(grid);
          }
          el.appendChild(groups);
        } else if (desc.verticalKind === 'ogham') {
          const inner = document.createElement('span');
          inner.className = 'vertical-ogham-inner';
          inner.textContent = desc.text;
          el.appendChild(inner);
        } else if (desc.verticalKind === 'mongolian') {
          const inner = document.createElement('span');
          inner.className = 'vertical-mongolian-inner text-[13.5px]';
          inner.textContent = desc.text;
          el.appendChild(inner);
        } else if (desc.verticalKind === 'phagspa') {
          const inner = document.createElement('span');
          inner.className = 'vertical-phagspa-inner text-[13px]';
          inner.textContent = desc.text;
          el.appendChild(inner);
        } else if (desc.verticalKind === 'old-uyghur') {
          const inner = document.createElement('span');
          inner.className = 'vertical-old-uyghur-inner text-[16.5px]';
          inner.textContent = desc.text;
          el.appendChild(inner);
        } else if (desc.verticalKind === 'cjk-vertical') {
          const inner = document.createElement('span');
          if (desc.fontClass === 'vertical-yi') {
            inner.className = 'vertical-yi text-[16px]';
            inner.textContent = desc.text;
          } else if (desc.fontClass === 'vertical-kr') {
            inner.className = 'vertical-kr text-[13.5px] font-bold';
            inner.textContent = desc.text;
          } else if (desc.fontClass === 'vertical-jp') {
            inner.className = 'vertical-jp text-[13.5px]';
            inner.textContent = desc.text;
          } else if (desc.fontClass === 'vertical-tangut') {
            inner.className = 'vertical-tangut text-[14.5px]';
            inner.textContent = desc.text;
          } else if (desc.fontClass === 'vertical-nushu') {
            inner.className = 'vertical-nushu text-[15.5px]';
            inner.textContent = desc.text;
          } else {
            inner.className = `vertical-cjk text-[12.5px] ${desc.fontClass ?? ''}`;
            inner.textContent = desc.text;
          }
          el.appendChild(inner);
        } else {
          if (desc.fontClass) {
            el.className += ` ${desc.fontClass}`;
          }
          if (desc.text.startsWith('*') && desc.text.length > 1) {
            const row = document.createElement('span');
            row.className = 'inline-flex items-baseline whitespace-nowrap';
            const star = document.createElement('span');
            star.className = 'font-sans mr-[0.5px]';
            star.textContent = '*';
            row.appendChild(star);
            row.appendChild(document.createTextNode(desc.text.slice(1)));
            el.appendChild(row);
          } else {
            el.textContent = desc.text;
          }
        }

        const showTip = (ev: MouseEvent) => {
          const container = containerRef.current;
          const tip = scriptTooltipRef.current;
          const tr = scriptTooltipTranslitRef.current;
          const nm = scriptTooltipNameRef.current;
          if (!container || !tip || !tr || !nm) return;
          const curLang = langRef.current;
          tr.textContent = desc.transliteration || desc.text;
          nm.textContent = getLocalizedScriptName(
            desc.tooltipScriptName || desc.scriptName || UI_STRINGS[curLang].scriptFallbackLabel,
            curLang
          );
          const rect = container.getBoundingClientRect();
          const px = ev.clientX - rect.left;
          const py = ev.clientY - rect.top;
          const tx = Math.min(container.clientWidth - 200, px + 14);
          const ty = Math.min(container.clientHeight - 54, py + 14);
          tip.style.transform = `translate3d(${Math.max(8, tx)}px, ${Math.max(8, ty)}px, 0)`;
          tip.style.opacity = '1';
        };
        const hideTip = () => {
          const tip = scriptTooltipRef.current;
          if (tip) tip.style.opacity = '0';
        };

        el.addEventListener('mouseenter', showTip);
        el.addEventListener('mousemove', showTip);
        el.addEventListener('mouseleave', hideTip);
        // Clicking a SCRIPT NAME opens its own compact etymology + script history popup (distinct from clicking Realm land!)
        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          hideTip();
          const curLang = langRef.current;
          const container = containerRef.current;
          const rect = container?.getBoundingClientRect();
          const clickX = rect ? ev.clientX - rect.left : 240;
          const clickY = rect ? ev.clientY - rect.top : 140;
          const cw = container?.clientWidth ?? 900;
          const ch = container?.clientHeight ?? 620;
          const meta = desc.realmId ? WORLD_REALM_METADATA[desc.realmId] : undefined;
          const realmName = meta?.basicName ?? UI_STRINGS[curLang].realmFallbackLabel;
          const sName = desc.scriptName || UI_STRINGS[curLang].scriptFallbackLabel;
          const translit = desc.transliteration || desc.text;
          const localized = getLocalizedAnchorContent(
            desc.realmId,
            {
              script: sName,
              text: desc.text,
              transliteration: translit,
              wordNote: desc.wordNote,
              wordNoteParts: desc.wordNoteParts,
              scriptHistory: desc.scriptHistory,
              breakdown: desc.breakdown,
              breakdownItems: desc.breakdownItems,
              breakdownNote: desc.breakdownNote,
              pronunciationRows: desc.pronunciationRows,
              syllableBreakdown: desc.syllableBreakdown,
              noteImageLabel: desc.noteImageLabel,
            },
            realmName,
            curLang
          );
          const pinned = pinnedScriptPosRef.current;
          setSelectedScript({
            realmId: desc.realmId,
            anchorIndex: desc.anchorIndex,
            text: desc.text,
            glyphGroups: desc.glyphGroups,
            scriptName: sName,
            transliteration: translit,
            realmName,
            wordNote: localized.wordNote,
            wordNoteParts: localized.wordNoteParts,
            scriptHistory: localized.scriptHistory,
            breakdown: localized.breakdown,
            breakdownItems: localized.breakdownItems,
            breakdownNote: localized.breakdownNote,
            breakParts: desc.breakParts,
            imageUrl: desc.imageUrl,
            imageAspect: desc.imageAspect,
            popupImageHeight: desc.popupImageHeight,
            noteImageUrl: desc.noteImageUrl,
            noteImageAspect: desc.noteImageAspect,
            noteImageHeight: desc.noteImageHeight,
            noteImageLabel: localized.noteImageLabel,
            pronunciationRows: localized.pronunciationRows,
            syllableBreakdown: localized.syllableBreakdown,
            fontClass: desc.fontClass,
            verticalKind: desc.verticalKind,
            direction: getScriptDirection(sName, desc.verticalKind, desc.direction),
            left: pinned ? pinned.left : Math.max(12, Math.min(cw - 310, clickX + 12)),
            top: pinned ? pinned.top : Math.max(66, Math.min(ch - 230, clickY + 12)),
          });
        });
      } else if (desc.kind === 'state') {
        el.style.pointerEvents = 'none';
        el.style.color = desc.color ?? '#2E2924';
        el.style.textShadow =
          '0 0 3px rgba(250,248,244,0.96), 0 0 6px rgba(250,248,244,0.92)';
        const primary = document.createElement('span');
        primary.className =
          'font-display text-[11.5px] font-semibold tracking-[0.04em] leading-tight diacritic-safe';
        primary.textContent = desc.text;
        el.appendChild(primary);
        if (desc.hanzi) {
          const hz = document.createElement('span');
          hz.className =
            'font-kaiti text-[12px] font-bold leading-none mt-[1px] tracking-[0.04em] opacity-90';
          hz.textContent = desc.hanzi;
          el.appendChild(hz);
        }
      } else {
        el.style.pointerEvents = 'none';
        el.style.textShadow =
          '0 0 3px rgba(250,248,244,0.95), 0 0 5px rgba(250,248,244,0.88)';
        el.className +=
          ' font-sans text-[9.5px] font-medium tracking-[0.015em] text-[#1E1B18] diacritic-safe';
        el.textContent = desc.text;
      }

      return el;
    },
    [selectRealmById, selectMacroRealm]
  );

  /**
   * Synchronously project & mutate DOM transforms for every visible label.
   * Zero React re-renders during drag/pan/zoom => rock-solid terrain anchoring!
   */
  const syncProjectedLabels = useCallback(() => {
    const host = labelLayerRef.current;
    if (!host) return;

    const isAtlas = projectionModeRef.current === 'atlas';
    const map = mapRef.current;
    const ee = equalEarthRef.current;

    let zoom = 1;
    let center = { lng: 0, lat: 0 };
    let south = -90;
    let north = 90;
    let west = -180;
    let east = 180;
    let w = 0;
    let h = 0;
    let projectPoint: (lon: number, lat: number) => { x: number; y: number } | null;

    if (isAtlas) {
      if (!ee) return;
      const sz = ee.getSize();
      w = sz.width;
      h = sz.height;
      if (w <= 0 || h <= 0) return;
      zoom = ee.getEffectiveZoom();
      projectPoint = (lon, lat) => ee.project(lon, lat);
    } else {
      if (!map || !styleLoadedRef.current) return;
      let bounds: ReturnType<MapLibreMap['getBounds']>;
      let canvas: HTMLCanvasElement;
      try {
        zoom = map.getZoom();
        center = map.getCenter();
        bounds = map.getBounds();
        canvas = map.getCanvas();
      } catch {
        return;
      }
      if (!bounds || !Number.isFinite(zoom)) return;
      south = bounds.getSouth();
      north = bounds.getNorth();
      west = bounds.getWest();
      east = bounds.getEast();
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;
      projectPoint = (lon, lat) => {
        try {
          return map.project([lon, lat]);
        } catch {
          return null;
        }
      };
    }

    const vis = visibilityRef.current;
    const { realmsData: rData, statesData: sData, naProvsData: pData } = dataRef.current;
    const nodes = labelNodesRef.current;

    const placedBoxes: [number, number, number, number][] = [];
    const shownKeys = new Set<string>();

    const place = (
      desc: LabelDescriptor,
      opacity: number,
      scale: number,
      pad = 3,
      skipHemisphereCheck = false,
      forceShow = false
    ) => {
      if (!isAtlas && !skipHemisphereCheck) {
        if (!isOnFrontHemisphere(desc.lon, desc.lat, center.lng, center.lat, zoom)) return;
        if (!isInsideBounds(desc.lon, desc.lat, south, north, west, east, 6)) return;
      }

      const pt = projectPoint(desc.lon, desc.lat);
      if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return;
      if (pt.x < -100 || pt.x > w + 100 || pt.y < -80 || pt.y > h + 80) return;

      const labelX = pt.x + (desc.labelOffsetX ?? 0);
      const labelY = pt.y + (desc.labelOffsetY ?? 0);
      const box = estimateBox(
        desc.kind,
        desc.text,
        labelX,
        labelY,
        desc.hanzi,
        desc.english,
        desc.verticalKind,
        desc.lines,
        desc.leftSubtitle,
        desc.englishLines,
        desc.macroSubtitle,
        desc.titleLines,
        desc.imageUrl,
        desc.imageHeight,
        desc.imageAspect,
        desc.glyphGroups
      );
      if (!forceShow) {
        for (let i = 0; i < placedBoxes.length; i++) {
          if (boxesOverlap(box, placedBoxes[i], pad)) return;
        }
      }
      placedBoxes.push(box);
      shownKeys.add(desc.key);

      let el = nodes.get(desc.key);
      if (!el) {
        el = createLabelElement(desc);
        nodes.set(desc.key, el);
        host.appendChild(el);
      }
      el.style.display = 'flex';
      el.style.opacity = opacity.toFixed(2);
      el.style.zIndex = forceShow ? '15' : '';
      el.style.transform = `translate3d(${labelX.toFixed(1)}px, ${labelY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
    };

    // 1. REALM TITLES (HIGHEST HIERARCHY — toggleable Characters, Additional Names, Simplified!)
    if (vis.showWorldlyRealms && rData) {
      const activeSelectedRealmId = selectedRealmIdRef.current;
      const sortedRealms = [...rData.realms].sort((a, b) => {
        if (a.id === activeSelectedRealmId) return -1;
        if (b.id === activeSelectedRealmId) return 1;
        return b.areaKm2 - a.areaKm2;
      });
      const scale = Math.max(0.85, Math.min(1.22, 0.8 + zoom * 0.08));
      const opacity = zoom > 6.5 ? 0.58 : 0.96;
      const curLang = langRef.current;
      const modeSig = `c${vis.showRealmCharacters ? 1 : 0}n${vis.showAdditionalNames ? 1 : 0}s${
        vis.showSimplifiedRealms ? 1 : 0
      }l${curLang}`;
      for (const realm of sortedRealms) {
        const meta = getLocalizedRealmFields(WORLD_REALM_METADATA[realm.id], curLang);
        const [lon, lat] =
          isAtlas && meta?.atlasCenter
            ? meta.atlasCenter
            : meta?.center ?? realm.labelCenter;
        const useSimplified = vis.showSimplifiedRealms && Boolean(meta?.simplifiedName);
        const primaryRaw = useSimplified
          ? meta!.simplifiedName
          : meta?.basicName ?? realm.basicName;
        const displayText =
          !useSimplified && meta?.displayLabel
            ? meta.displayLabel
            : primaryRaw.toUpperCase();
        const primaryNorm = normalizeCompareName(primaryRaw);

        let english: string | undefined;
        let englishLines: string[] | undefined;
        let leftSubtitle: string | undefined;
        let subtitleParts: RealmSubtitlePart[] | undefined;

        if (vis.showAdditionalNames && meta && !(useSimplified && meta.hideSubtitleInSimplified)) {
          subtitleParts = meta.subtitleParts;
          leftSubtitle = meta.leftSubtitle;
          if (meta.englishNames?.length) {
            const expanded = meta.englishNames.flatMap((entry) =>
              entry.includes(' · ') ? entry.split(' · ').map((t) => t.trim()) : [entry]
            );
            const filtered = useSimplified
              ? expanded.filter((t) => normalizeCompareName(t) !== primaryNorm)
              : meta.englishNames;
            if (filtered.length > 0) {
              if (meta.stackEnglishNames) {
                englishLines = filtered;
              } else {
                english = filtered.join(' · ');
              }
            }
          }
          if (leftSubtitle && useSimplified && normalizeCompareName(leftSubtitle) === primaryNorm) {
            leftSubtitle = undefined;
          }
        }

        let labelLon = lon;
        let labelLat = lat;
        let forceHorizonPlace = false;

        // Hukaroa (Antarctica): rooted at exact South Pole on the globe, gliding along the southern horizon
        // whenever any sliver of Antarctica is visible! In Equal Earth atlas mode, sit at its center.
        if (!isAtlas && realm.id === 'realm-19' && map) {
          let found = false;
          const poleFront = isOnFrontHemisphere(center.lng, -90, center.lng, center.lat, zoom);
          if (poleFront) {
            try {
              const polePt = map.project([center.lng, -90]);
              if (
                Number.isFinite(polePt.x) &&
                Number.isFinite(polePt.y) &&
                polePt.y >= 18 &&
                polePt.y <= h - 28 &&
                polePt.x >= 20 &&
                polePt.x <= w - 20
              ) {
                labelLon = center.lng;
                labelLat = -90;
                found = true;
                forceHorizonPlace = true;
              }
            } catch {
              // fallback to horizon scan
            }
          }
          if (!found) {
            // Walk north along the viewer's facing meridian from -89° to -65° to find the visible southern edge of Antarctica
            for (let testLat = -89; testLat <= -65; testLat += 1) {
              if (!isOnFrontHemisphere(center.lng, testLat, center.lng, center.lat, zoom)) continue;
              try {
                const testPt = map.project([center.lng, testLat]);
                if (
                  Number.isFinite(testPt.x) &&
                  Number.isFinite(testPt.y) &&
                  testPt.y >= 20 &&
                  testPt.y <= h - 28
                ) {
                  labelLon = center.lng;
                  labelLat = Math.min(-65.5, testLat + 1.5);
                  found = true;
                  forceHorizonPlace = true;
                  break;
                }
              } catch {
                // continue
              }
            }
          }
          if (!found) continue;
        }

        const isSelectedRealm = realm.id === activeSelectedRealmId;
        place(
          {
            key: `rt-${realm.id}-${modeSig}`,
            kind: 'realm-title',
            realmId: realm.id,
            lon: labelLon,
            lat: labelLat,
            text: displayText,
            titleLines: useSimplified ? meta?.simplifiedLines : undefined,
            hanzi: vis.showRealmCharacters ? meta?.hanzi ?? realm.hanzi : undefined,
            english,
            englishLines,
            leftSubtitle,
            subtitleParts,
          },
          isSelectedRealm ? 1 : opacity,
          scale,
          0,
          forceHorizonPlace,
          isSelectedRealm
        );
      }

      // 1A. CONTINENTAL UMBRELLAS (Abya Yala / Asia / Africa — America primary in Simplified mode!)
      if (vis.showAdditionalNames) {
        const macroScale = Math.max(0.88, Math.min(1.18, 0.82 + zoom * 0.06));
        const macroOpacity = zoom > 6.2 ? 0.36 : 0.68;
        const charSig = `c${vis.showRealmCharacters ? 1 : 0}s${vis.showSimplifiedRealms ? 1 : 0}l${curLang}`;
        for (const macro of MACRO_REALM_LABELS) {
          const locMacro = getLocalizedMacroRealm(macro, curLang);
          const macroTitle =
            vis.showSimplifiedRealms && locMacro.simplifiedTitle
              ? locMacro.simplifiedTitle
              : locMacro.title;
          const macroSub =
            vis.showSimplifiedRealms && locMacro.simplifiedSubtitle
              ? locMacro.simplifiedSubtitle
              : locMacro.subtitle;
          place(
            {
              key: `mr-${macro.id}-${charSig}`,
              kind: 'macro-label',
              macroMeta: macro,
              lon: macro.center[0],
              lat: macro.center[1],
              text: macroTitle,
              hanzi: vis.showRealmCharacters ? locMacro.hanzi : undefined,
              macroSubtitle: macroSub,
            },
            macroOpacity,
            macroScale,
            2
          );
        }
      }

      // 1B. GEOLOCALIZED NATIVE SCRIPTS (vertical where appropriate, click for etymology/history!)
      if (vis.showAdditionalScripts && zoom >= 1.55) {
        const scriptScale = Math.max(0.78, Math.min(1.12, 0.72 + zoom * 0.07));
        const scriptOpacity = zoom > 6.8 ? 0.65 : Math.min(0.94, (zoom - 1.35) * 1.15);
        // Tighter pad when zoomed in so dense script clusters (Merkaz, Dōngzhōu, Dvīpak) ALL appear cleanly!
        const scriptPad = zoom >= 4.0 ? 0 : zoom >= 2.8 ? 1.5 : 3;
        const activeDirFilter = directionFilterRef.current;
        for (const realm of sortedRealms) {
          const meta = WORLD_REALM_METADATA[realm.id];
          if (!meta?.nativeAnchors?.length) continue;
          for (let ai = 0; ai < meta.nativeAnchors.length; ai++) {
            const anchor = meta.nativeAnchors[ai];
            if (anchor.minZoom !== undefined && zoom < anchor.minZoom) continue;
            const anchorDir = getScriptDirection(
              anchor.script,
              anchor.verticalKind,
              anchor.direction
            );
            if (activeDirFilter && anchorDir !== activeDirFilter) continue;
            place(
              {
                key: `rs-${realm.id}-${ai}-l${curLang}`,
                kind: 'realm-script',
                realmId: realm.id,
                anchorIndex: ai,
                lon: anchor.lon,
                lat: anchor.lat,
                text: anchor.text,
                scriptName: anchor.script,
                tooltipScriptName: anchor.tooltipScriptName,
                transliteration: anchor.transliteration,
                wordNote: anchor.wordNote,
                wordNoteParts: anchor.wordNoteParts,
                scriptHistory: anchor.scriptHistory,
                breakdown: anchor.breakdown,
                breakdownItems: anchor.breakdownItems,
                breakdownNote: anchor.breakdownNote,
                breakParts: anchor.breakParts,
                imageUrl: anchor.imageUrl,
                glyphGroups: anchor.glyphGroups,
                imageHeight: anchor.imageHeight,
                popupImageHeight: anchor.popupImageHeight,
                imageAspect: anchor.imageAspect,
                noteImageUrl: anchor.noteImageUrl,
                noteImageAspect: anchor.noteImageAspect,
                noteImageHeight: anchor.noteImageHeight,
                noteImageLabel: anchor.noteImageLabel,
                pronunciationRows: anchor.pronunciationRows,
                syllableBreakdown: anchor.syllableBreakdown,
                verticalKind: anchor.verticalKind,
                direction: anchor.direction,
                fontClass: anchor.fontClass,
                labelOffsetX: anchor.labelOffsetX,
                labelOffsetY: anchor.labelOffsetY,
              },
              scriptOpacity,
              scriptScale,
              scriptPad
            );
          }
        }
      }
    }

    // 2. REGION STATES (MIDDLE HIERARCHY — Hanzi in Kaiti UNDER Latin!)
    if (vis.showRegionStates && sData && zoom >= 2.0) {
      const sortedStates = [...sData.states].sort((a, b) => b.areaKm2 - a.areaKm2);
      const stateScale = Math.max(0.82, Math.min(1.14, 0.72 + zoom * 0.075));
      const stateOpacity = Math.min(0.95, (zoom - 1.8) * 0.9);
      for (const st of sortedStates) {
        if (zoom < 2.8 && st.areaKm2 < 350000) continue;
        if (zoom < 3.6 && st.areaKm2 < 120000) continue;
        const [lon, lat] = st.labelCenter;
        place(
          {
            key: `st-${st.id}`,
            kind: 'state',
            lon,
            lat,
            text: formatStatePrimaryLabel(st.basicName, st.nom),
            hanzi: st.hanzi || undefined,
            color: darkenHex(st.color, 0.66),
          },
          stateOpacity,
          stateScale,
          4
        );
      }
    }

    // 3. PROVINCES (LOWEST HIERARCHY — Canadian & Global: NA, UK, Europe, Merkaz)
    if ((vis.showCanadianProvinces || vis.showGlobalProvinces) && pData && zoom >= 2.55) {
      const pool: ProvinceFeatureProps[] = [];
      if (vis.showCanadianProvinces) {
        for (const f of pData.canadian.features) pool.push(f.properties);
      }
      if (vis.showGlobalProvinces) {
        for (const f of pData.globalNa.features) pool.push(f.properties);
      }
      pool.sort((a, b) => b.areaKm2 - a.areaKm2);
      const provScale = Math.max(0.82, Math.min(1.12, 0.68 + zoom * 0.07));
      const provOpacity = Math.min(0.92, (zoom - 2.35) * 0.85);
      for (const prov of pool) {
        if (zoom < 3.2 && prov.areaKm2 < 180000) continue;
        if (zoom < 4.1 && prov.areaKm2 < 55000) continue;
        if (zoom < 5.0 && prov.areaKm2 < 18000) continue;
        place(
          {
            key: `pv-${prov.id}`,
            kind: 'province',
            lon: prov.labelLon,
            lat: prov.labelLat,
            text: formatProvinceLabel(prov.basicName || prov.name),
          },
          provOpacity,
          provScale,
          3
        );
      }
    }

    nodes.forEach((el, key) => {
      if (!shownKeys.has(key) && el.style.display !== 'none') {
        el.style.display = 'none';
      }
    });
  }, [createLabelElement]);

  useImperativeHandle(
    ref,
    () => ({
      zoomIn: () => {
        if (projectionModeRef.current === 'atlas') {
          equalEarthRef.current?.zoomBy(1.4);
        } else {
          mapRef.current?.zoomIn({ duration: 280 });
        }
      },
      zoomOut: () => {
        if (projectionModeRef.current === 'atlas') {
          equalEarthRef.current?.zoomBy(1 / 1.4);
        } else {
          mapRef.current?.zoomOut({ duration: 280 });
        }
      },
      resetView: () => {
        if (projectionModeRef.current === 'atlas') {
          equalEarthRef.current?.resetView();
        } else {
          mapRef.current?.flyTo({
            center: INITIAL_CENTER,
            zoom: INITIAL_ZOOM,
            duration: 700,
          });
        }
      },
      flyTo: (lon: number, lat: number, zoom = 4) => {
        if (projectionModeRef.current === 'atlas') {
          equalEarthRef.current?.flyTo(lon, lat, zoom);
        } else {
          mapRef.current?.flyTo({ center: [lon, lat], zoom, duration: 750 });
        }
      },
    }),
    []
  );

  // Sync MapLibre layer visibility and GeoJSON data whenever toggles or datasets change
  const syncLayers = useCallback(() => {
    const map = mapRef.current;
    if (!map || !styleLoadedRef.current) return;

    const vis = visibilityRef.current;
    const { realmsData: rData, statesData: sData, naProvsData: pData } = dataRef.current;

    const setVis = (id: string, on: boolean) => {
      try {
        if (map.getLayer(id)) {
          map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
        }
      } catch {
        // ignore missing layer
      }
    };

    if (pData && !dataPushedRef.current.naProvs) {
      const caSrc = map.getSource('ca-provinces-src') as GeoJSONSource | undefined;
      const glSrc = map.getSource('global-na-src') as GeoJSONSource | undefined;
      if (caSrc && glSrc) {
        caSrc.setData(pData.canadian);
        glSrc.setData(pData.globalNa);
        dataPushedRef.current.naProvs = true;
      }
    }
    if (sData && !dataPushedRef.current.states) {
      const stSrc = map.getSource('states-fills-src') as GeoJSONSource | undefined;
      if (stSrc) {
        stSrc.setData(sData.fills);
        dataPushedRef.current.states = true;
      }
    }
    if (rData && !dataPushedRef.current.realms) {
      const rbSrc = map.getSource('realms-borders-src') as GeoJSONSource | undefined;
      const rfSrc = map.getSource('realms-fills-src') as GeoJSONSource | undefined;
      if (rbSrc && rfSrc) {
        rbSrc.setData(rData.borders);
        rfSrc.setData(rData.fills);
        dataPushedRef.current.realms = true;
      }
    }

    setVis('ca-provinces-fill', vis.showCanadianProvinces);
    setVis('ca-provinces-line', vis.showCanadianProvinces);
    setVis('global-na-fill', vis.showGlobalProvinces);
    setVis('global-na-line', vis.showGlobalProvinces);

    setVis('states-hit-fill', vis.showRegionStates);
    setVis('states-border-inward', vis.showRegionStates);
    setVis('states-border-edge', vis.showRegionStates);

    setVis('realms-hit-fill', vis.showWorldlyRealms);
    setVis('realms-selected-fill', vis.showWorldlyRealms);
    setVis('realms-selected-line', vis.showWorldlyRealms);
    setVis('realms-selected-override-fill', vis.showWorldlyRealms);
    setVis('realms-selected-override-line', vis.showWorldlyRealms);
    setVis('realms-border-solid-dotted', vis.showWorldlyRealms);
    setVis('realms-border-overlap-dashed-dotted', vis.showWorldlyRealms);

    for (const lid of modernBorderLayerIdsRef.current) {
      setVis(lid, vis.showModernBorders);
    }

    syncProjectedLabels();
  }, [syncProjectedLabels]);

  // Initialize MapLibre GL v6 globe once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = new MapLibreMap({
      container,
      style: MAPTILER_STYLE_URL,
      center: INITIAL_CENTER,
      zoom: INITIAL_ZOOM,
      minZoom: 0.9,
      maxZoom: 11,
      pitch: 0,
      bearing: 0,
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: false,
      renderWorldCopies: false,
    });
    mapRef.current = map;

    map.on('style.load', () => {
      styleLoadedRef.current = true;
      try {
        if (map.getProjection?.()?.type !== 'globe') {
          map.setProjection({ type: 'globe' });
        }
      } catch {
        // fallback gracefully
      }

      try {
        if (map.getLayer('Hillshade')) {
          map.setLayerZoomRange('Hillshade', 0, 24);
          map.setPaintProperty('Hillshade', 'hillshade-exaggeration', 0.28);
        }
      } catch {
        // ignore
      }

      try {
        const layers = map.getStyle()?.layers ?? [];
        const borderIds: string[] = [];
        for (const l of layers) {
          if (
            l.type === 'symbol' &&
            /country|continent|state|region|province/i.test(l.id)
          ) {
            map.setLayoutProperty(l.id, 'visibility', 'none');
          }
          if (/border/i.test(l.id) && l.type === 'line') {
            borderIds.push(l.id);
            map.setLayoutProperty(
              l.id,
              'visibility',
              visibilityRef.current.showModernBorders ? 'visible' : 'none'
            );
          }
        }
        modernBorderLayerIdsRef.current = borderIds;
      } catch {
        // ignore
      }

      // Water layer anchor: layers added BEFORE 'Water' are cleanly clipped to land ONLY!
      const beforeWater = map.getLayer('Water') ? 'Water' : undefined;

      // Close Web Mercator ±85.05° polar cap holes on the 3D globe seamlessly
      const makePolarBand = (edgeLat: number, poleLat: number): GeoJSON.FeatureCollection => {
        const ring: [number, number][] = [];
        for (let lon = -180; lon <= 180; lon += 5) ring.push([lon, edgeLat]);
        for (let lon = 180; lon >= -180; lon -= 5) ring.push([lon, poleLat]);
        return {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              properties: {},
              geometry: { type: 'Polygon', coordinates: [ring] },
            },
          ],
        };
      };
      try {
        const styleLayers = map.getStyle()?.layers ?? [];
        const waterIdx = styleLayers.findIndex((l) => l.id === 'Water');
        const afterWaterId = waterIdx >= 0 ? styleLayers[waterIdx + 1]?.id : undefined;

        if (!map.getSource('north-pole-cap-src')) {
          map.addSource('north-pole-cap-src', {
            type: 'geojson',
            data: makePolarBand(84.4, 90),
          });
        }
        if (!map.getLayer('north-pole-cap')) {
          map.addLayer(
            {
              id: 'north-pole-cap',
              type: 'fill',
              source: 'north-pole-cap-src',
              paint: {
                'fill-color': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  6,
                  'hsl(156, 14%, 94%)',
                  22,
                  'hsl(156, 14%, 93%)',
                ],
                'fill-antialias': false,
              },
            },
            afterWaterId
          );
        }

        if (!map.getSource('south-pole-cap-src')) {
          map.addSource('south-pole-cap-src', {
            type: 'geojson',
            data: makePolarBand(-84.4, -90),
          });
        }
        if (!map.getLayer('south-pole-cap')) {
          map.addLayer(
            {
              id: 'south-pole-cap',
              type: 'fill',
              source: 'south-pole-cap-src',
              paint: {
                'fill-color': 'hsl(45, 33%, 93%)',
                'fill-antialias': false,
              },
            },
            beforeWater
          );
        }
      } catch (err) {
        console.error('[WorldProvincesGlobeMap] Failed adding polar caps:', err);
      }

      const emptyFC: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: [],
      };

      const addSourceSafe = (id: string, data: GeoJSON.FeatureCollection) => {
        try {
          if (!map.getSource(id)) {
            map.addSource(id, { type: 'geojson', data });
          }
        } catch (err) {
          console.error(`[WorldProvincesGlobeMap] Failed adding source "${id}":`, err);
        }
      };

      const addLayerSafe = (
        spec: Parameters<MapLibreMap['addLayer']>[0],
        beforeId?: string
      ) => {
        try {
          if (!map.getLayer(spec.id)) {
            map.addLayer(spec, beforeId);
          }
        } catch (err) {
          console.error(`[WorldProvincesGlobeMap] Failed adding layer "${spec.id}":`, err);
        }
      };

      addSourceSafe('ca-provinces-src', emptyFC);
      addSourceSafe('global-na-src', emptyFC);
      addSourceSafe('states-fills-src', emptyFC);
      addSourceSafe('realms-borders-src', emptyFC);
      addSourceSafe('realms-fills-src', emptyFC);
      addSourceSafe('realms-selected-override-src', emptyFC);

      // ---- PROVINCES (rich opaque country-like fills, BELOW Water!) ----
      addLayerSafe(
        {
          id: 'global-na-fill',
          type: 'fill',
          source: 'global-na-src',
          layout: { visibility: 'none' },
          paint: {
            'fill-color': ['get', 'color'],
            'fill-opacity': 0.86,
          },
        },
        beforeWater
      );
      addLayerSafe(
        {
          id: 'global-na-line',
          type: 'line',
          source: 'global-na-src',
          layout: {
            visibility: 'none',
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#FAF8F4',
            'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.55, 6, 1.15],
            'line-opacity': 0.88,
          },
        },
        beforeWater
      );

      addLayerSafe(
        {
          id: 'ca-provinces-fill',
          type: 'fill',
          source: 'ca-provinces-src',
          layout: { visibility: 'visible' },
          paint: {
            'fill-color': ['get', 'color'],
            'fill-opacity': 0.9,
          },
        },
        beforeWater
      );
      addLayerSafe(
        {
          id: 'ca-provinces-line',
          type: 'line',
          source: 'ca-provinces-src',
          layout: {
            visibility: 'visible',
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#FAF8F4',
            'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.65, 6, 1.35],
            'line-opacity': 0.92,
          },
        },
        beforeWater
      );

      // ---- REGION STATES (colorful semi-transparent borders painted from edge INWARD!) ----
      addLayerSafe(
        {
          id: 'states-hit-fill',
          type: 'fill',
          source: 'states-fills-src',
          layout: { visibility: 'none' },
          paint: {
            'fill-color': ['get', 'color'],
            'fill-opacity': 0.03,
          },
        },
        beforeWater
      );
      addLayerSafe(
        {
          id: 'states-border-inward',
          type: 'line',
          source: 'states-fills-src',
          layout: {
            visibility: 'none',
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['interpolate', ['linear'], ['zoom'], 1.5, 4.5, 4, 7.5, 8, 11.0],
            'line-offset': ['interpolate', ['linear'], ['zoom'], 1.5, -2.25, 4, -3.75, 8, -5.5],
            'line-opacity': 0.42,
          },
        },
        beforeWater
      );
      addLayerSafe(
        {
          id: 'states-border-edge',
          type: 'line',
          source: 'states-fills-src',
          layout: {
            visibility: 'none',
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['interpolate', ['linear'], ['zoom'], 1.5, 1.0, 4, 1.35, 8, 1.75],
            'line-offset': ['interpolate', ['linear'], ['zoom'], 1.5, -0.5, 4, -0.68, 8, -0.88],
            'line-opacity': 0.85,
          },
        },
        beforeWater
      );

      // ---- WORLDLY REALMS (uniform Google-red dotted line on land; faint dashed ONLY in Tibet & Tajikistan!) ----
      addLayerSafe(
        {
          id: 'realms-hit-fill',
          type: 'fill',
          source: 'realms-fills-src',
          layout: { visibility: 'none' },
          paint: {
            'fill-color': '#D93025',
            'fill-opacity': 0.012,
          },
        },
        beforeWater
      );

      // Selected Realm land highlight (appears when clicking Realm land OR Realm title!)
      addLayerSafe(
        {
          id: 'realms-selected-fill',
          type: 'fill',
          source: 'realms-fills-src',
          filter: ['==', ['get', 'id'], ''],
          layout: { visibility: 'none' },
          paint: {
            'fill-color': '#D93025',
            'fill-opacity': 0.16,
          },
        },
        beforeWater
      );
      addLayerSafe(
        {
          id: 'realms-selected-line',
          type: 'line',
          source: 'realms-fills-src',
          filter: ['==', ['get', 'id'], ''],
          layout: { visibility: 'none', 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': '#B31B1B',
            'line-width': ['interpolate', ['linear'], ['zoom'], 1.2, 2.0, 5, 2.8],
            'line-opacity': 0.72,
          },
        },
        beforeWater
      );
      addLayerSafe(
        {
          id: 'realms-selected-override-fill',
          type: 'fill',
          source: 'realms-selected-override-src',
          layout: { visibility: 'none' },
          paint: {
            'fill-color': '#D93025',
            'fill-opacity': 0.16,
          },
        },
        beforeWater
      );
      addLayerSafe(
        {
          id: 'realms-selected-override-line',
          type: 'line',
          source: 'realms-selected-override-src',
          layout: { visibility: 'none', 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': '#B31B1B',
            'line-width': ['interpolate', ['linear'], ['zoom'], 1.2, 2.0, 5, 2.8],
            'line-opacity': 0.72,
          },
        },
        beforeWater
      );

      // Uniform crisp Google-red dotted line (deduplicated so never doubly-bold or faint!)
      addLayerSafe(
        {
          id: 'realms-border-solid-dotted',
          type: 'line',
          source: 'realms-borders-src',
          filter: ['==', ['get', 'overlap'], false],
          layout: {
            visibility: 'none',
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#D93025',
            'line-width': ['interpolate', ['linear'], ['zoom'], 1.2, 1.65, 4, 2.05, 8, 2.55],
            'line-dasharray': [0.01, 2.2],
            'line-opacity': 0.94,
          },
        },
        beforeWater
      );

      // Faint dashed-dotted line ONLY for Tibet and Tajikistan overlap zones!
      addLayerSafe(
        {
          id: 'realms-border-overlap-dashed-dotted',
          type: 'line',
          source: 'realms-borders-src',
          filter: ['==', ['get', 'overlap'], true],
          layout: {
            visibility: 'none',
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#D93025',
            'line-width': ['interpolate', ['linear'], ['zoom'], 1.2, 1.4, 4, 1.8, 8, 2.2],
            'line-dasharray': [0.01, 1.9, 0.01, 1.9, 0.01, 5.4],
            'line-opacity': 0.42,
          },
        },
        beforeWater
      );

      syncLayers();
    });

    // Click handler: when Realms is visible and clicked directly (or Provinces/States above it)
    const handleClick = (ev: MapMouseEvent) => {
      const vis = visibilityRef.current;
      const queryLayers: string[] = [];
      if (vis.showCanadianProvinces) queryLayers.push('ca-provinces-fill');
      if (vis.showGlobalProvinces) queryLayers.push('global-na-fill');
      if (vis.showRegionStates) queryLayers.push('states-hit-fill');
      if (vis.showWorldlyRealms) queryLayers.push('realms-hit-fill');
      if (!queryLayers.length) {
        setSelectedInfo(null);
        closeScriptPopup();
        return;
      }

      const hits = map.queryRenderedFeatures(ev.point, { layers: queryLayers });
      if (!hits.length) {
        setSelectedInfo(null);
        closeScriptPopup();
        return;
      }

      const top = hits[0];
      const props = (top.properties ?? {}) as Record<string, unknown>;
      closeScriptPopup();
      if (top.layer.id === 'ca-provinces-fill' || top.layer.id === 'global-na-fill') {
        setSelectedInfo({
          layer:
            top.layer.id === 'ca-provinces-fill' ? 'Canadian Province' : 'Global Province',
          title: String(props.basicName || props.name || 'Province'),
          hanzi: props.hanzi ? String(props.hanzi) : undefined,
          color: props.color ? String(props.color) : undefined,
          areaKm2: typeof props.areaKm2 === 'number' ? props.areaKm2 : undefined,
          desc: props.desc ? cleanDescription(String(props.desc)) : undefined,
        });
      } else if (top.layer.id === 'states-hit-fill') {
        const stId = String(props.id ?? '');
        const rec = dataRef.current.statesData?.states.find((s) => s.id === stId);
        setSelectedInfo({
          layer: 'Region State',
          title: rec?.basicName ?? String(props.basicName || props.name || 'Region State'),
          hanzi: rec?.hanzi || undefined,
          color: rec?.color ?? (props.color ? String(props.color) : undefined),
          areaKm2: rec?.areaKm2,
          desc: rec?.desc ? cleanDescription(rec.desc) : undefined,
        });
      } else if (top.layer.id === 'realms-hit-fill') {
        selectRealmById(String(props.id ?? ''));
      }
    };

    // Subtle pointer cursor over clickable lands (hover tooltip triggers ONLY over scripts!)
    const handleMouseMove = (ev: MapMouseEvent) => {
      const vis = visibilityRef.current;
      const queryLayers: string[] = [];
      if (vis.showCanadianProvinces) queryLayers.push('ca-provinces-fill');
      if (vis.showGlobalProvinces) queryLayers.push('global-na-fill');
      if (vis.showRegionStates) queryLayers.push('states-hit-fill');
      if (vis.showWorldlyRealms) queryLayers.push('realms-hit-fill');
      if (!queryLayers.length) {
        map.getCanvas().style.cursor = 'grab';
        return;
      }
      const hits = map.queryRenderedFeatures(ev.point, { layers: queryLayers });
      map.getCanvas().style.cursor = hits.length ? 'pointer' : 'grab';
    };

    const handleMapError = (ev: { error?: unknown }) => {
      console.error('[WorldProvincesGlobeMap]', ev?.error ?? ev);
    };
    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      console.error('[WorldProvincesGlobeMap] WebGL context lost');
    };

    const canvasEl = map.getCanvas();
    canvasEl.addEventListener('webglcontextlost', handleContextLost, false);

    map.on('error', handleMapError);
    map.on('click', handleClick);
    map.on('mousemove', handleMouseMove);
    map.on('move', syncProjectedLabels);
    map.on('zoom', () => {
      syncProjectedLabels();
      onZoomChange?.(map.getZoom());
    });
    map.on('resize', syncProjectedLabels);
    map.on('load', syncProjectedLabels);
    map.on('idle', syncProjectedLabels);

    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleContextLost, false);
      styleLoadedRef.current = false;
      dataPushedRef.current = { realms: false, states: false, naProvs: false };
      modernBorderLayerIdsRef.current = [];
      labelNodesRef.current.forEach((el) => el.remove());
      labelNodesRef.current.clear();
      map.remove();
      mapRef.current = null;
    };
  }, [syncLayers, syncProjectedLabels, onZoomChange, selectRealmById]);

  useEffect(() => {
    syncLayers();
    if (projectionMode === 'atlas') {
      const z = equalEarthRef.current?.getScaleFactor() ?? 1;
      onZoomChange?.(z);
    } else if (mapRef.current) {
      onZoomChange?.(mapRef.current.getZoom());
    }
    syncProjectedLabels();
  }, [
    showCanadianProvinces,
    showGlobalProvinces,
    showRegionStates,
    showWorldlyRealms,
    showRealmCharacters,
    showAdditionalScripts,
    showAdditionalNames,
    showSimplifiedRealms,
    showModernBorders,
    projectionMode,
    realmsData,
    statesData,
    naProvsData,
    selectedInfo,
    directionFilter,
    lang,
    syncLayers,
    syncProjectedLabels,
    onZoomChange,
  ]);

  const handleEqualEarthClick = useCallback(
    (hit: EqualEarthHit) => {
      closeScriptPopup();
      if (hit.layer === 'none' || !hit.props) {
        setSelectedInfo(null);
        return;
      }
      const props = hit.props;
      if (hit.layer === 'province-ca' || hit.layer === 'province-global') {
        setSelectedInfo({
          layer: hit.layer === 'province-ca' ? 'Canadian Province' : 'Global Province',
          title: String(props.basicName || props.name || 'Province'),
          hanzi: props.hanzi ? String(props.hanzi) : undefined,
          color: props.color ? String(props.color) : undefined,
          areaKm2: typeof props.areaKm2 === 'number' ? props.areaKm2 : undefined,
          desc: props.desc ? cleanDescription(String(props.desc)) : undefined,
        });
      } else if (hit.layer === 'state') {
        const stId = String(props.id ?? '');
        const rec = dataRef.current.statesData?.states.find((s) => s.id === stId);
        setSelectedInfo({
          layer: 'Region State',
          title: rec?.basicName ?? String(props.basicName || props.name || 'Region State'),
          hanzi: rec?.hanzi || undefined,
          color: rec?.color ?? (props.color ? String(props.color) : undefined),
          areaKm2: rec?.areaKm2,
          desc: rec?.desc ? cleanDescription(rec.desc) : undefined,
        });
      } else if (hit.layer === 'realm') {
        selectRealmById(String(props.id ?? ''));
      }
    },
    [closeScriptPopup, selectRealmById]
  );

  const selectedRealmIds =
    selectedInfo?.highlightRealmIds && selectedInfo.highlightRealmIds.length > 0
      ? selectedInfo.highlightRealmIds
      : selectedInfo?.layer === 'Realm' && selectedInfo.realmId
      ? [selectedInfo.realmId]
      : [];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#ADC0CD]">
      <div
        ref={containerRef}
        className={`w-full h-full cursor-grab active:cursor-grabbing ${
          projectionMode === 'atlas' ? 'invisible pointer-events-none' : ''
        }`}
        aria-label={ui.globeAria}
      />

      {projectionMode === 'atlas' && (
        <WorldEqualEarthCanvas
          ref={equalEarthRef}
          realmsFills={realmsData?.fills ?? null}
          realmsBorders={realmsData?.borders ?? null}
          statesFills={statesData?.fills ?? null}
          canadianProvinces={naProvsData?.canadian ?? null}
          globalProvinces={naProvsData?.globalNa ?? null}
          showCanadianProvinces={showCanadianProvinces}
          showGlobalProvinces={showGlobalProvinces}
          showRegionStates={showRegionStates}
          showWorldlyRealms={showWorldlyRealms}
          showModernBorders={showModernBorders}
          selectedRealmIds={selectedRealmIds}
          excludeNewGuineaFromHighlight={Boolean(selectedInfo?.excludeNewGuinea)}
          onViewChange={syncProjectedLabels}
          onZoomChange={onZoomChange}
          onClickFeature={handleEqualEarthClick}
        />
      )}

      {/* Imperatively anchored hierarchical label overlay (zero lag on pan/zoom!) */}
      <div
        ref={labelLayerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden z-[5]"
        aria-hidden="true"
      />

      {/* Active writing-direction filter chip */}
      {directionFilter && (
        <button
          type="button"
          onClick={() => setDirectionFilter(null)}
          className="absolute top-16 left-1/2 -translate-x-1/2 z-25 flex items-center gap-1.5 px-3 py-1 rounded bg-[#8B1A1A] text-[#FAF8F4] text-xs font-medium shadow-md hover:bg-[#6B1818] cursor-pointer transition-colors"
          aria-label={ui.clearDirectionFilterAria}
        >
          <span>
            {directionFilter === 'rtl'
              ? ui.filterRtlOnly
              : directionFilter === 'ttb'
              ? ui.filterTtbOnly
              : ui.filterLtrOnly}
          </span>
          <X className="w-3.5 h-3.5 opacity-90" />
        </button>
      )}

      {/* Subtle loading indicator only during initial dataset fetch */}
      {dataLoading && (
        <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded bg-[#FAF8F4]/95 border border-[#C9BFAF] text-xs font-medium text-[#3F3A34] shadow-xs">
          {ui.loadingAtlas}
        </div>
      )}

      {/* Script-only hover tooltip: shows transliteration + script name */}
      <div
        ref={scriptTooltipRef}
        className="pointer-events-none absolute top-0 left-0 z-25 rounded bg-[#FAF8F4]/96 backdrop-blur-sm border border-[#C2B7A6] shadow-md px-2.5 py-1.5 max-w-[240px] transition-opacity duration-100"
        style={{ opacity: 0, willChange: 'transform, opacity' }}
        aria-hidden="true"
      >
        <div
          ref={scriptTooltipTranslitRef}
          className="text-xs font-semibold text-[#5C1212] leading-tight diacritic-safe"
        />
        <div
          ref={scriptTooltipNameRef}
          className="text-[10px] font-mono uppercase tracking-wider text-[#6A6158] mt-0.5"
        />
      </div>

      {/* Floating pronunciation system hover bubble (matches map script hover tooltip style) */}
      {pronHover && (
        <div
          className="pointer-events-none fixed z-50 rounded bg-[#FAF8F4]/96 backdrop-blur-sm border border-[#C2B7A6] shadow-md px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[#6A6158] whitespace-nowrap"
          style={{
            left: `${pronHover.left}px`,
            top: `${pronHover.top}px`,
            transform: 'translate(-50%, calc(-100% - 8px))',
          }}
          aria-hidden="true"
        >
          {pronHover.text}
        </div>
      )}

      {/* Script-specific etymology & script history popup (draggable AND text-selectable; Breakdown hidden below scroll fold!) */}
      {selectedScript && (() => {
        const selectedDir = getScriptDirection(
          selectedScript.scriptName,
          selectedScript.verticalKind,
          selectedScript.direction
        );
        const localizedScriptName = getLocalizedScriptName(selectedScript.scriptName, lang);
        const dirArrow = selectedDir === 'rtl' ? '←' : selectedDir === 'ttb' ? '↓' : '→';
        const dirActive = directionFilter === selectedDir;
        const dirLabel =
          selectedDir === 'rtl'
            ? dirActive
              ? ui.dirRtlActive
              : ui.dirRtlInactive
            : selectedDir === 'ttb'
            ? dirActive
              ? ui.dirTtbActive
              : ui.dirTtbInactive
            : dirActive
            ? ui.dirLtrActive
            : ui.dirLtrInactive;
        const dirButton = (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDirectionFilter((prev) => (prev === selectedDir ? null : selectedDir));
            }}
            title={dirLabel}
            aria-label={dirLabel}
            aria-pressed={dirActive}
            className={`inline-flex items-center justify-center rounded px-1 leading-none text-[11px] font-sans font-semibold cursor-pointer transition-colors select-none ${
              dirActive
                ? 'bg-[#8B1A1A] text-[#FAF8F4]'
                : 'text-[#6A6158] hover:bg-[#ECE5D9] hover:text-[#8B1A1A]'
            }`}
          >
            {dirArrow}
          </button>
        );
        return (
        <div
          ref={scriptScrollRef}
          role="dialog"
          aria-label={ui.scriptDetailsAria(localizedScriptName)}
          onScroll={onScriptCardScroll}
          onPointerDown={onScriptCardPointerDown}
          onPointerMove={onScriptCardPointerMove}
          onPointerUp={onScriptCardPointerUp}
          onPointerCancel={onScriptCardPointerUp}
          style={{
            left: `${(pinnedScriptPos ?? selectedScript).left}px`,
            top: `${(pinnedScriptPos ?? selectedScript).top}px`,
            height: scriptCardHeight ? `${scriptCardHeight}px` : undefined,
          }}
          className="absolute z-35 w-[300px] sm:w-[342px] max-h-[56vh] overflow-y-auto scroll-only-bar bg-[#FAF8F4]/98 backdrop-blur-md border border-[#C2B7A6] rounded shadow-lg cursor-grab active:cursor-grabbing"
        >
          <div ref={scriptAboveFoldRef} className="p-3.5 space-y-2">
            {/* Top row: IDENTICAL full-width position for both horizontal and vertical scripts */}
            <div className="flex items-start justify-between gap-2">
              <div
                data-popup-selectable
                className="min-w-0 flex items-center flex-wrap gap-x-1 text-[10px] font-mono uppercase tracking-wider text-[#8B1A1A] leading-snug select-text cursor-text"
              >
                {dirButton}
                <span className="select-text cursor-text">
                  <a
                    href={getScriptWikipediaUrl(selectedScript.scriptName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline underline-offset-2 select-text"
                  >
                    {localizedScriptName}
                  </a>
                  {' · '}
                  {selectedScript.realmName}
                </span>
              </div>
              <button
                type="button"
                onClick={closeScriptPopup}
                aria-label={ui.closeScriptDetails}
                className="p-1 -mt-0.5 -mr-1 rounded text-[#6A6158] hover:text-[#1A1816] hover:bg-[#ECE5D9] cursor-pointer shrink-0 select-none"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {selectedScript.verticalKind ? (
              /* Vertical scripts: ONLY transliteration + Word Etymology sit beside the vertical glyph; Script History returns full-width below! */
              <div className="flex items-start gap-2.5">
                <div className="shrink-0 flex items-start justify-center pt-0.5">
                  {selectedScript.imageUrl ? (
                    (() => {
                      const aspect = selectedScript.imageAspect ?? 0.35;
                      const h = 44;
                      const w = Math.round(h * aspect);
                      const maskUrl = resolveScriptMaskUrl(selectedScript.imageUrl);
                      return (
                        <span
                          className="maya-glyph-mask text-[#6B1818] shrink-0"
                          style={{
                            width: `${w}px`,
                            height: `${h}px`,
                            WebkitMaskImage: `url("${maskUrl}")`,
                            maskImage: `url("${maskUrl}")`,
                          }}
                          aria-label={selectedScript.transliteration}
                        />
                      );
                    })()
                  ) : selectedScript.verticalKind === 'ogham' ? (
                    <span
                      data-popup-selectable
                      className="inline-flex items-center justify-center px-1.5 py-2 rounded bg-[#F1ECE3] select-text cursor-text"
                    >
                      <span
                        data-popup-selectable
                        className="vertical-ogham-inner text-[13px] font-bold text-[#6B1818] select-text cursor-text"
                      >
                        {selectedScript.text}
                      </span>
                    </span>
                  ) : selectedScript.verticalKind === 'mongolian' ? (
                    <span
                      data-popup-selectable
                      className="vertical-mongolian-inner text-[18px] font-bold text-[#6B1818] select-text cursor-text"
                    >
                      {selectedScript.text}
                    </span>
                  ) : selectedScript.verticalKind === 'phagspa' ? (
                    <span
                      data-popup-selectable
                      className="vertical-phagspa-inner text-[17px] font-bold text-[#6B1818] select-text cursor-text"
                    >
                      {selectedScript.text}
                    </span>
                  ) : selectedScript.verticalKind === 'old-uyghur' ? (
                    <span
                      data-popup-selectable
                      className="vertical-old-uyghur-inner text-[20px] font-bold text-[#6B1818] select-text cursor-text"
                    >
                      {selectedScript.text}
                    </span>
                  ) : selectedScript.fontClass === 'vertical-yi' ? (
                    <span
                      data-popup-selectable
                      className="vertical-yi text-[21px] text-[#6B1818] select-text cursor-text"
                    >
                      {selectedScript.text}
                    </span>
                  ) : selectedScript.fontClass === 'vertical-nushu' ? (
                    <span
                      data-popup-selectable
                      className="vertical-nushu text-[21px] text-[#6B1818] select-text cursor-text"
                    >
                      {selectedScript.text}
                    </span>
                  ) : (
                    <span
                      data-popup-selectable
                      className={`${
                        selectedScript.fontClass === 'vertical-kr'
                          ? 'vertical-kr text-[19px] font-bold'
                          : selectedScript.fontClass === 'vertical-jp'
                          ? 'vertical-jp text-[18px] font-bold'
                          : selectedScript.fontClass === 'vertical-tangut'
                          ? 'vertical-tangut text-[20px]'
                          : `vertical-cjk text-[18px] font-bold ${selectedScript.fontClass ?? ''}`
                      } ${
                        selectedScript.scriptName === 'Bopomofo' ? 'bopomofo-popup-title' : ''
                      } text-[#6B1818] select-text cursor-text`}
                    >
                      {selectedScript.breakParts && selectedScript.breakParts.length > 0
                        ? selectedScript.breakParts.map((part, idx) => (
                            <span
                              key={idx}
                              className={`inline-block whitespace-nowrap select-text cursor-text ${
                                selectedScript.scriptName === 'Bopomofo' && idx === 0
                                  ? 'bopomofo-part-gap'
                                  : ''
                              }`}
                            >
                              {part}
                            </span>
                          ))
                        : selectedScript.text}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div
                    data-popup-selectable
                    className="text-sm font-semibold text-[#1A1816] diacritic-safe leading-tight select-text cursor-text"
                  >
                    {selectedScript.transliteration}
                  </div>
                  <div className="mt-1.5 pt-1.5 border-t border-[#E6DDD0]">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#6A6158] mb-0.5 select-none">
                      {ui.wordEtymology}
                    </p>
                    <p
                      data-popup-selectable
                      className={`text-xs text-[#3A3530] leading-relaxed select-text cursor-text ${
                        selectedScript.fontClass === 'font-unifont-upper' ||
                        selectedScript.fontClass === 'font-nabataean' ||
                        selectedScript.fontClass === 'font-palmyrene'
                          ? selectedScript.fontClass
                          : ''
                      }`}
                    >
                      {selectedScript.wordNoteParts
                        ? renderWordNoteParts(selectedScript.wordNoteParts, 'wnv')
                        : renderLinksOnly(selectedScript.wordNote, 'wnv')}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5">
                  {selectedScript.imageUrl ? (
                    (() => {
                      const aspect = selectedScript.imageAspect ?? 0.91;
                      const h =
                        selectedScript.popupImageHeight ??
                        (aspect > 2.8 ? Math.max(20, Math.round(115 / aspect)) : 36);
                      const w = Math.round(h * aspect);
                      const maskUrl = resolveScriptMaskUrl(selectedScript.imageUrl);
                      return (
                        <span
                          className="maya-glyph-mask text-[#6B1818] shrink-0"
                          style={{
                            width: `${w}px`,
                            height: `${h}px`,
                            WebkitMaskImage: `url("${maskUrl}")`,
                            maskImage: `url("${maskUrl}")`,
                          }}
                          aria-label={selectedScript.transliteration}
                        />
                      );
                    })()
                  ) : selectedScript.glyphGroups?.length ? (
                    <span
                      data-popup-selectable
                      data-copy-glyphs
                      className={`native-script-glyph-groups text-xl font-bold text-[#6B1818] select-text cursor-text ${
                        selectedScript.fontClass ?? ''
                      }`}
                    >
                      {selectedScript.glyphGroups.map((group) => {
                        const columns = Math.max(...group.cells.map((cell) => cell.column));
                        const rows = Math.max(
                          ...group.cells.map((cell) => cell.row + (cell.rowSpan ?? 1) - 1)
                        );
                        return (
                          <span
                            key={group.label}
                            className="native-script-glyph-layout"
                            style={{
                              gridTemplateColumns: `repeat(${columns}, max-content)`,
                              gridTemplateRows: `repeat(${rows}, 1em)`,
                              transform: group.offsetYEm
                                ? `translateY(${group.offsetYEm}em)`
                                : undefined,
                            }}
                          >
                            {group.cells.map((cell, index) => (
                              <span
                                key={`${cell.row}-${cell.column}-${index}`}
                                style={{
                                  gridRow: cell.rowSpan
                                    ? `${cell.row} / span ${cell.rowSpan}`
                                    : cell.row,
                                  gridColumn: cell.column,
                                  fontSize: cell.fontScale ? `${cell.fontScale}em` : undefined,
                                  alignSelf: cell.alignSelf,
                                  fontWeight: cell.fontWeight,
                                  WebkitTextStroke: cell.strokeWidthEm
                                    ? `${cell.strokeWidthEm}em currentColor`
                                    : undefined,
                                }}
                              >
                                {cell.glyph}
                              </span>
                            ))}
                          </span>
                        );
                      })}
                    </span>
                  ) : (
                    <span
                      data-popup-selectable
                      className={`text-xl font-bold text-[#6B1818] leading-snug native-script-fallback select-text cursor-text ${
                        selectedScript.fontClass ?? ''
                      } ${
                        selectedScript.fontClass === 'font-chakma' ? 'whitespace-nowrap' : ''
                      }`}
                    >
                      {selectedScript.text.startsWith('*') && selectedScript.text.length > 1 ? (
                        <>
                          <span className="font-sans">*</span>
                          {selectedScript.text.slice(1)}
                        </>
                      ) : (
                        selectedScript.text
                      )}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div
                      data-popup-selectable
                      className="text-sm font-semibold text-[#1A1816] diacritic-safe select-text cursor-text"
                    >
                      {selectedScript.transliteration}
                    </div>
                  </div>
                </div>
                <div className="pt-1.5 border-t border-[#E6DDD0]">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#6A6158] mb-0.5 select-none">
                    {ui.wordEtymology}
                  </p>
                  <p
                    data-popup-selectable
                    className={`text-xs text-[#3A3530] leading-relaxed select-text cursor-text ${
                      selectedScript.fontClass === 'font-unifont-upper' ||
                      selectedScript.fontClass === 'font-nabataean' ||
                      selectedScript.fontClass === 'font-palmyrene'
                        ? selectedScript.fontClass
                        : ''
                    }`}
                  >
                    {selectedScript.wordNoteParts
                      ? renderWordNoteParts(selectedScript.wordNoteParts, 'wnh')
                      : renderLinksOnly(selectedScript.wordNote, 'wnh')}
                  </p>
                  {selectedScript.noteImageUrl && (() => {
                    const aspect = selectedScript.noteImageAspect ?? 3.5;
                    const h = selectedScript.noteImageHeight ?? 18;
                    const w = Math.round(h * aspect);
                    const maskUrl = resolveScriptMaskUrl(selectedScript.noteImageUrl);
                    return (
                      <div className="mt-1.5 flex items-center gap-2">
                        <span
                          className="maya-glyph-mask text-[#6B1818] shrink-0"
                          style={{
                            width: `${w}px`,
                            height: `${h}px`,
                            WebkitMaskImage: `url("${maskUrl}")`,
                            maskImage: `url("${maskUrl}")`,
                          }}
                          aria-label={selectedScript.noteImageLabel || ui.phoneticForm}
                        />
                        {selectedScript.noteImageLabel && (
                          <span className="text-xs italic text-[#524A42]">
                            {selectedScript.noteImageLabel}
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </>
            )}

            {/* Script history ALWAYS spans full width starting at the left edge of the card */}
            <div className="pt-1.5 border-t border-[#E6DDD0]">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#6A6158] mb-0.5 select-none">
                {ui.scriptHistory}
              </p>
              <p
                data-popup-selectable
                className="text-xs text-[#3A3530] leading-relaxed select-text cursor-text"
              >
                {renderLinksOnly(selectedScript.scriptHistory, 'sh')}
              </p>
            </div>
          </div>

          <div className="px-3.5 pb-3.5 pt-2 border-t border-[#E6DDD0]">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#6A6158] mb-1.5 select-none">
              {ui.breakdown}
            </p>
            {selectedScript.syllableBreakdown && selectedScript.syllableBreakdown.length > 0 ? (
              <div className="flex flex-wrap items-start justify-center gap-3 py-0.5">
                {selectedScript.syllableBreakdown.map((syl, si) => (
                  <div key={si} className="flex flex-col items-center">
                    <div
                      data-popup-selectable
                      className="w-full min-w-[92px] flex flex-col items-center justify-center gap-0.5 rounded border border-[#DDD3C3] bg-[#F4EFE6]/90 px-3 py-1.5 select-text cursor-text"
                    >
                      <span className="text-[28px] leading-[1.12] font-bold font-kr text-[#6B1818]">
                        {syl.glyph}
                      </span>
                      <span className="text-[10.5px] font-medium text-[#3A3530] leading-tight">
                        {syl.label}
                      </span>
                      {syl.meaning && (
                        <span className="text-[9.5px] text-[#6A6158] leading-tight">
                          {syl.meaning}
                        </span>
                      )}
                    </div>
                    <div className="w-px h-2 bg-[#D3C7B5]" aria-hidden="true" />
                    <div className="flex items-stretch justify-center gap-1 rounded-md border border-[#E6DDD0] bg-[#F8F4EC]/75 p-1">
                      {syl.parts.map((pt, pi) => (
                        <div
                          key={pi}
                          data-popup-selectable
                          className="min-w-[26px] flex flex-col items-center justify-between gap-0.5 rounded border border-[#DDD3C3] bg-[#FAF8F4] px-1.5 py-1 select-text cursor-text"
                        >
                          <span className="text-[15px] leading-[1.1] font-bold font-kr text-[#6B1818]">
                            {pt.glyph}
                          </span>
                          <span className="text-[9.5px] font-medium text-[#524B43] leading-none">
                            {pt.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : selectedScript.glyphGroups?.length ? (
              <div className="flex items-stretch justify-center gap-2 py-0.5">
                {selectedScript.glyphGroups.map((group) => {
                  const columns = Math.max(...group.cells.map((cell) => cell.column));
                  const rows = Math.max(
                    ...group.cells.map((cell) => cell.row + (cell.rowSpan ?? 1) - 1)
                  );
                  return (
                    <div
                      key={group.label}
                      data-popup-selectable
                      className="flex flex-col items-center justify-between gap-1 rounded border border-[#DDD3C3] bg-[#F4EFE6]/90 px-2.5 py-1.5 select-text cursor-text"
                    >
                      <span
                        data-copy-glyphs
                        className={`native-script-glyph-layout text-[23px] text-[#6B1818] ${
                          selectedScript.fontClass ?? ''
                        }`}
                        style={{
                          gridTemplateColumns: `repeat(${columns}, max-content)`,
                          gridTemplateRows: `repeat(${rows}, 1em)`,
                          transform: group.offsetYEm
                            ? `translateY(${group.offsetYEm}em)`
                            : undefined,
                        }}
                      >
                        {group.cells.map((cell, index) => (
                          <span
                            key={`${cell.row}-${cell.column}-${index}`}
                            style={{
                              gridRow: cell.rowSpan
                                ? `${cell.row} / span ${cell.rowSpan}`
                                : cell.row,
                              gridColumn: cell.column,
                              fontSize: cell.fontScale ? `${cell.fontScale}em` : undefined,
                              alignSelf: cell.alignSelf,
                              fontWeight: cell.fontWeight,
                              WebkitTextStroke: cell.strokeWidthEm
                                ? `${cell.strokeWidthEm}em currentColor`
                                : undefined,
                            }}
                          >
                            {cell.glyph}
                          </span>
                        ))}
                      </span>
                      <span className="text-[10.5px] font-medium leading-tight text-[#3A3530]">
                        {group.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : selectedScript.breakdownItems && selectedScript.breakdownItems.length > 0 ? (
              (() => {
                const items = selectedScript.breakdownItems;
                if (selectedScript.pronunciationRows && selectedScript.pronunciationRows.length > 0 && items.length === 2) {
                  return (
                    <div className="space-y-2 py-0.5">
                      <div className="grid grid-cols-2 gap-2 px-2">
                        {items.map((item, idx) => (
                          <div
                            key={idx}
                            data-popup-selectable
                            className="flex flex-col items-center justify-between gap-1 rounded border border-[#DDD3C3] bg-[#F4EFE6]/90 px-2 py-2 select-text cursor-text"
                          >
                            <div className="h-[34px] flex items-center justify-center">
                              <span
                                className="maya-glyph-mask text-[#6B1818]"
                                style={{
                                  width: `${Math.round((item.width ?? 17) * 1.32)}px`,
                                  height: `${Math.round((item.height ?? 24) * 1.32)}px`,
                                  WebkitMaskImage: `url("${resolveScriptMaskUrl(item.imageUrl)}")`,
                                  maskImage: `url("${resolveScriptMaskUrl(item.imageUrl)}")`,
                                }}
                                aria-label={item.label}
                              />
                            </div>
                            <span className="text-[10.5px] font-medium leading-tight text-[#3A3530] text-center whitespace-pre-line">
                              {item.sublabel || item.label}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-2.5 pt-0.5">
                        {selectedScript.pronunciationRows.map((row, ri) => (
                          <div
                            key={ri}
                            onMouseEnter={
                              row.system
                                ? (e) =>
                                    setPronHover({
                                      text: row.system!,
                                      left: e.clientX,
                                      top: e.clientY,
                                    })
                                : undefined
                            }
                            onMouseMove={
                              row.system
                                ? (e) =>
                                    setPronHover({
                                      text: row.system!,
                                      left: e.clientX,
                                      top: e.clientY,
                                    })
                                : undefined
                            }
                            onMouseLeave={row.system ? () => setPronHover(null) : undefined}
                            className="px-2"
                          >
                            <div className="grid grid-cols-2 gap-2">
                              <div
                                data-popup-selectable
                                className="rounded border border-[#DDD3C3] bg-[#FAF8F4] px-2 py-1 text-center text-[11px] font-medium text-[#3A3530] select-text cursor-text"
                              >
                                {row.first}
                              </div>
                              <div
                                data-popup-selectable
                                className="rounded border border-[#DDD3C3] bg-[#FAF8F4] px-2 py-1 text-center text-[11px] font-medium text-[#3A3530] select-text cursor-text"
                              >
                                {row.second}
                              </div>
                            </div>
                            <div className="mt-1 text-center text-[9.5px] font-mono tracking-wide text-[#6A6158] leading-tight">
                              <span
                                className={
                                  row.system
                                    ? 'border-b border-dotted border-[#B8AA98] cursor-help'
                                    : ''
                                }
                              >
                                {row.language}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
                const n = items.length;
                const isDense = n >= 7;
                const isMedium = n >= 5 && n < 7;
                const gapPx = isDense ? 3 : isMedium ? 4 : 6;
                const padXPx = isDense ? 3 : isMedium ? 5 : 8;
                const innerTargetW = 308;
                const availW = Math.max(120, innerTargetW - (n - 1) * gapPx - n * padXPx * 2);
                const rawSumW = items.reduce((acc, it) => acc + (it.width ?? 40), 0);
                // Maximize all breakdowns cleanly like Kaddare while staying strictly on one line
                const desiredBoost = isDense ? 1.24 : isMedium ? 1.32 : 1.38;
                const scale = Math.min(desiredBoost, rawSumW > 0 ? availW / rawSumW : 1);
                const maxScaledH = Math.max(
                  ...items.map((it) => Math.round((it.height ?? 30) * scale))
                );
                const tileBoxH = Math.max(30, Math.min(48, maxScaledH + 4));
                const labelSizeClass = isDense
                  ? 'text-[9.5px]'
                  : isMedium
                  ? 'text-[10px]'
                  : 'text-[10.5px]';
                return (
                  <>
                    <div
                      dir={selectedDir === 'rtl' ? 'rtl' : 'ltr'}
                      className="flex flex-nowrap items-stretch justify-center py-0.5 overflow-x-auto"
                      style={{ gap: `${gapPx}px` }}
                    >
                      {items.map((item, idx) => {
                        const w = Math.max(6, Math.round((item.width ?? 40) * scale));
                        const h = Math.max(4, Math.round((item.height ?? 30) * scale));
                        const cardInner = (
                          <>
                            <div
                              className="flex items-center justify-center"
                              style={{ height: `${tileBoxH}px` }}
                            >
                              <span
                                className="maya-glyph-mask text-[#6B1818]"
                                style={{
                                  width: `${w}px`,
                                  height: `${h}px`,
                                  WebkitMaskImage: `url("${resolveScriptMaskUrl(item.imageUrl)}")`,
                                  maskImage: `url("${resolveScriptMaskUrl(item.imageUrl)}")`,
                                }}
                                aria-label={item.label}
                              />
                            </div>
                            <span
                              data-popup-selectable
                              className={`${labelSizeClass} font-semibold leading-tight text-center whitespace-nowrap ${
                                item.url
                                  ? 'text-[#6B1818] group-hover:text-[#B91C1C] underline underline-offset-2'
                                  : 'text-[#3A3530] select-text cursor-text'
                              }`}
                            >
                              {item.label}
                            </span>
                            {item.sublabel && (
                              <span
                                data-popup-selectable
                                className="text-[9.5px] leading-tight text-center text-[#524B43] whitespace-nowrap select-text cursor-text"
                              >
                                {item.sublabel}
                              </span>
                            )}
                          </>
                        );
                        const padStyle = { paddingLeft: `${padXPx}px`, paddingRight: `${padXPx}px` };
                        return item.url ? (
                          <a
                            key={idx}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={padStyle}
                            className="group shrink-0 flex flex-col items-center justify-between gap-0.5 rounded border border-[#DDD3C3] bg-[#F4EFE6]/90 py-1.5 transition-colors hover:border-[#B89D8B] hover:bg-[#EFE7DA]"
                          >
                            {cardInner}
                          </a>
                        ) : (
                          <div
                            key={idx}
                            style={padStyle}
                            className="shrink-0 flex flex-col items-center justify-between gap-0.5 rounded border border-[#DDD3C3] bg-[#F4EFE6]/90 py-1.5"
                          >
                            {cardInner}
                          </div>
                        );
                      })}
                    </div>
                    {selectedScript.breakdownNote && (
                      <div
                        data-popup-selectable
                        className="mt-1.5 text-[10.5px] text-center text-[#524B43] leading-snug select-text cursor-text space-y-0.5"
                      >
                        {selectedScript.breakdownNote.split('\n').map((line, li) => (
                          <p key={li} className={li > 0 ? 'text-[10px]' : ''}>
                            {renderLinksOnly(line, `bdn-i-${li}`)}
                          </p>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()
            ) : selectedScript.imageUrl ? (
              <div className="flex flex-col items-center gap-1.5 py-0.5">
                {(() => {
                  const aspect = selectedScript.imageAspect ?? 3.5;
                  const maxW = 236;
                  const w = Math.min(maxW, Math.round(38 * aspect));
                  const h = Math.max(18, Math.round(w / aspect));
                  const maskUrl = resolveScriptMaskUrl(selectedScript.imageUrl);
                  return (
                    <div className="flex flex-col items-center gap-1 rounded border border-[#DDD3C3] bg-[#F4EFE6]/90 px-2.5 py-2">
                      <span
                        className="maya-glyph-mask text-[#6B1818]"
                        style={{
                          width: `${w}px`,
                          height: `${h}px`,
                          WebkitMaskImage: `url("${maskUrl}")`,
                          maskImage: `url("${maskUrl}")`,
                        }}
                        aria-label={selectedScript.transliteration}
                      />
                      <span
                        data-popup-selectable
                        className="text-[10px] font-medium text-[#3A3530] leading-tight select-text cursor-text"
                      >
                        {selectedScript.transliteration}
                      </span>
                    </div>
                  );
                })()}
                {selectedScript.breakdownNote && (
                  <p
                    data-popup-selectable
                    className="text-[10.5px] text-center text-[#524B43] leading-snug select-text cursor-text"
                  >
                    {selectedScript.breakdownNote}
                  </p>
                )}
              </div>
            ) : selectedScript.pronunciationRows && selectedScript.pronunciationRows.length > 0 ? (
              (() => {
                const glyphFontClass =
                  selectedScript.fontClass && !selectedScript.fontClass.startsWith('vertical-')
                    ? selectedScript.fontClass
                    : '';
                const tokens = (selectedScript.breakdown ?? '')
                  .split(/\s*\|\s*/)
                  .map((seg) => {
                    const colonIdx = seg.indexOf(':');
                    if (colonIdx === -1) return null;
                    const glyph = seg.slice(0, colonIdx).trim();
                    const label = seg.slice(colonIdx + 1).trim();
                    return glyph && label ? { glyph, label } : null;
                  })
                  .filter((t): t is { glyph: string; label: string } => t !== null);
                return (
                  <div className="space-y-2 py-0.5">
                    {tokens.length === 2 && (
                      <div className="grid grid-cols-2 gap-2 px-2">
                        {tokens.map((tok, idx) => (
                          <div
                            key={idx}
                            data-popup-selectable
                            className="flex flex-col items-center justify-between gap-0.5 rounded border border-[#DDD3C3] bg-[#F4EFE6]/90 px-2 py-1.5 select-text cursor-text"
                          >
                            <span
                              className={`text-[28px] leading-[1.15] text-[#6B1818] native-script-fallback text-center ${glyphFontClass}`}
                            >
                              {tok.glyph}
                            </span>
                            <span className="text-[10.5px] font-medium leading-tight text-[#3A3530] text-center">
                              {tok.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="space-y-2.5 pt-0.5">
                      {selectedScript.pronunciationRows.map((row, ri) => (
                        <div
                          key={ri}
                          onMouseEnter={
                            row.system
                              ? (e) =>
                                  setPronHover({
                                    text: row.system!,
                                    left: e.clientX,
                                    top: e.clientY,
                                  })
                              : undefined
                          }
                          onMouseMove={
                            row.system
                              ? (e) =>
                                  setPronHover({
                                    text: row.system!,
                                    left: e.clientX,
                                    top: e.clientY,
                                  })
                              : undefined
                          }
                          onMouseLeave={row.system ? () => setPronHover(null) : undefined}
                          className="px-2"
                        >
                          <div className="grid grid-cols-2 gap-2">
                            <div
                              data-popup-selectable
                              className="rounded border border-[#DDD3C3] bg-[#FAF8F4] px-2 py-1 text-center text-[11px] font-medium text-[#3A3530] select-text cursor-text"
                            >
                              {row.first}
                            </div>
                            <div
                              data-popup-selectable
                              className="rounded border border-[#DDD3C3] bg-[#FAF8F4] px-2 py-1 text-center text-[11px] font-medium text-[#3A3530] select-text cursor-text"
                            >
                              {row.second}
                            </div>
                          </div>
                          <div className="mt-1 text-center text-[9.5px] font-mono tracking-wide text-[#6A6158] leading-tight">
                            <span
                              className={
                                row.system
                                  ? 'border-b border-dotted border-[#B8AA98] cursor-help'
                                  : ''
                              }
                            >
                              {row.language}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()
            ) : (
              (() => {
                const glyphFontClass =
                  selectedScript.fontClass === 'vertical-yi'
                    ? 'font-yi'
                    : selectedScript.fontClass === 'vertical-kr'
                    ? 'font-kr font-bold'
                    : selectedScript.fontClass === 'vertical-jp'
                    ? 'font-jp'
                    : selectedScript.fontClass === 'vertical-tangut'
                    ? 'font-tangut'
                    : selectedScript.fontClass === 'vertical-nushu'
                    ? 'font-nushu'
                    : selectedScript.fontClass === 'vertical-old-uyghur'
                    ? 'vertical-old-uyghur'
                    : selectedScript.verticalKind === 'mongolian'
                    ? 'font-sans'
                    : selectedScript.fontClass && !selectedScript.fontClass.startsWith('vertical-')
                    ? selectedScript.fontClass
                    : '';
                const raw = selectedScript.breakdown ?? '';
                const tokens = raw
                  .split(/\s*\|\s*/)
                  .map((seg) => {
                    const colonIdx = seg.indexOf(':');
                    if (colonIdx === -1) return null;
                    const glyph = seg.slice(0, colonIdx).trim();
                    const label = seg.slice(colonIdx + 1).trim();
                    return glyph && label ? { glyph, label } : null;
                  });
                const parsed = tokens.every((t): t is { glyph: string; label: string } => t !== null)
                  ? tokens
                  : null;
                if (!parsed || parsed.length === 0) {
                  return (
                    <p
                      data-popup-selectable
                      className={`text-xs text-[#3A3530] leading-relaxed native-script-fallback select-text cursor-text ${glyphFontClass}`}
                    >
                      {raw}
                    </p>
                  );
                }
                const n = parsed.length;
                const maxLabelLen = Math.max(...parsed.map((t) => t.label.length));
                const maxGlyphLen = Math.max(...parsed.map((t) => Array.from(t.glyph).length));
                let glyphSizeClass = 'text-[28px]';
                let tilePadClass = 'px-2 py-1.5';
                let gapClass = 'gap-1.5';
                let labelSizeClass = 'text-[10.5px]';
                if (n <= 3 && maxLabelLen <= 8 && maxGlyphLen <= 3) {
                  glyphSizeClass = 'text-[30px]';
                  tilePadClass = 'px-2.5 py-1.5';
                  gapClass = 'gap-1.5';
                  labelSizeClass = 'text-[10.5px]';
                } else if (n <= 5 && maxLabelLen <= 6) {
                  glyphSizeClass = 'text-[28px]';
                  tilePadClass = 'px-2 py-1.5';
                  gapClass = 'gap-1.5';
                  labelSizeClass = 'text-[10px]';
                } else if (n <= 6 && maxLabelLen <= 8) {
                  glyphSizeClass = 'text-[26px]';
                  tilePadClass = 'px-1.5 py-1';
                  gapClass = 'gap-1';
                  labelSizeClass = 'text-[9.5px]';
                } else if (n <= 8 && maxLabelLen <= 8) {
                  glyphSizeClass = 'text-[23px]';
                  tilePadClass = 'px-1 py-1';
                  gapClass = 'gap-[3px]';
                  labelSizeClass = 'text-[9.5px]';
                } else {
                  glyphSizeClass = 'text-[22px]';
                  tilePadClass = 'px-[3px] py-1';
                  gapClass = 'gap-[2px]';
                  labelSizeClass = 'text-[9px]';
                }
                if (maxLabelLen >= 10 && n >= 4) {
                  glyphSizeClass = 'text-[20px]';
                  tilePadClass = 'px-1.5 py-1';
                  gapClass = 'gap-1';
                  labelSizeClass = 'text-[9px]';
                }
                const isNorthernVertical =
                  selectedScript.verticalKind === 'mongolian' ||
                  selectedScript.verticalKind === 'old-uyghur' ||
                  selectedScript.verticalKind === 'ogham';
                return (
                  <>
                    {isNorthernVertical ? (
                      <div className="flex flex-col items-center gap-1 py-0.5">
                        <div className="flex w-fit max-w-full flex-col gap-1">
                          {parsed.map((tok, idx) => (
                            <div
                              key={idx}
                              data-popup-selectable
                              className="flex items-center gap-2 rounded border border-[#DDD3C3] bg-[#F4EFE6]/90 px-2 py-1.5 select-text cursor-text"
                            >
                              <span className="w-6 min-h-[26px] shrink-0 flex items-center justify-center">
                                <span
                                  className={
                                    selectedScript.verticalKind === 'ogham'
                                      ? 'vertical-ogham-inner text-[15px] font-bold text-[#6B1818]'
                                      : selectedScript.verticalKind === 'old-uyghur'
                                      ? 'vertical-old-uyghur-inner text-[18px] text-[#6B1818] !p-0'
                                      : 'vertical-mongolian-inner text-[18px] font-bold text-[#6B1818]'
                                  }
                                >
                                  {tok.glyph}
                                </span>
                              </span>
                              <span className="text-[11.5px] font-medium leading-tight text-[#3A3530]">
                                {tok.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div
                        dir={selectedDir === 'rtl' ? 'rtl' : 'ltr'}
                        className={`flex flex-nowrap items-stretch justify-center ${gapClass} py-0.5 overflow-x-auto`}
                      >
                        {parsed.map((tok, idx) => (
                          <div
                            key={idx}
                            data-popup-selectable
                            className={`flex flex-col items-center justify-between gap-0.5 min-w-0 shrink-0 rounded border border-[#DDD3C3] bg-[#F4EFE6]/90 ${tilePadClass} select-text cursor-text`}
                          >
                            <span
                              className={`${glyphSizeClass} leading-[1.16] text-[#6B1818] native-script-fallback text-center whitespace-nowrap ${
                                tok.glyph === '*' ? 'font-sans font-bold' : glyphFontClass
                              }`}
                            >
                              {tok.glyph}
                            </span>
                            <span
                              className={`${labelSizeClass} font-medium leading-tight text-[#3A3530] text-center whitespace-pre-line`}
                              style={
                                tok.glyph === 'ꦤ꧀' && tok.label === 'n'
                                  ? { transform: 'translateX(-5px)' }
                                  : undefined
                              }
                            >
                              {tok.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {selectedScript.breakdownNote && (
                      <div
                        data-popup-selectable
                        className={`mt-1.5 text-[10.5px] text-[#524B43] leading-snug select-text cursor-text space-y-0.5 ${
                          selectedScript.breakdownNote.includes('\n') ? 'text-left' : 'text-center'
                        }`}
                      >
                        {selectedScript.breakdownNote.split('\n').map((line, li) => (
                          <p
                            key={li}
                            className={
                              selectedScript.breakdownNote?.includes('\n') && li === 0
                                ? 'text-center font-medium text-[#3A3530] mb-1'
                                : li > 0
                                ? 'text-[10px]'
                                : ''
                            }
                          >
                            {renderLinksOnly(line, `bdn-t-${li}`)}
                          </p>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()
            )}
          </div>
        </div>
        );
      })()}

      {/* Clicked feature highlightable editorial detail card */}
      {selectedInfo && (
        <div
          role="dialog"
          aria-label={ui.featureDetailsAria(selectedInfo.title)}
          className="absolute top-20 right-3.5 z-30 w-[300px] sm:w-[345px] max-h-[66vh] overflow-y-auto atlas-scroll bg-[#FAF8F4]/97 backdrop-blur-md border border-[#C2B7A6] rounded shadow-lg p-4 space-y-2.5 select-text"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-wider text-[#6A6158]">
                {selectedInfo.color && (
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: selectedInfo.color }}
                  />
                )}
                <span>{ui.layerLabels[selectedInfo.layer]}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#1A1816] leading-snug mt-0.5 diacritic-safe cursor-text">
                {selectedInfo.title}
                {selectedInfo.hanzi && (
                  <span className="ml-2 font-kaiti text-lg font-bold text-[#8B1A1A]">
                    {selectedInfo.hanzi}
                  </span>
                )}
              </h3>
              {selectedInfo.subtitleParts && selectedInfo.subtitleParts.length > 0 ? (
                <p className="flex flex-wrap items-baseline gap-1.5 text-xs text-[#524B43] cursor-text">
                  {selectedInfo.subtitleParts.map((part, idx) => (
                    <span
                      key={idx}
                      className={[
                        part.fontClass ? part.fontClass : 'font-display',
                        part.italic ? 'italic' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {part.text}
                    </span>
                  ))}
                </p>
              ) : (
                selectedInfo.englishNames &&
                selectedInfo.englishNames.length > 0 && (
                  <p className="font-display italic text-xs text-[#524B43] cursor-text">
                    {selectedInfo.englishNames.join(' · ')}
                  </p>
                )
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedInfo(null)}
              aria-label={ui.closeDetails}
              className="p-1 rounded text-[#6A6158] hover:text-[#1A1816] hover:bg-[#ECE5D9] cursor-pointer shrink-0 select-none"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {typeof selectedInfo.areaKm2 === 'number' && selectedInfo.areaKm2 > 0 && (
            <p className="text-xs font-mono text-[#524B43] tabular-nums cursor-text">
              {ui.approxLandArea} {selectedInfo.areaKm2.toLocaleString(ui.numberLocale)} km²
            </p>
          )}

          {selectedInfo.desc &&
            renderRichParagraphs(
              selectedInfo.desc,
              'text-xs text-[#3A3530] leading-relaxed cursor-text'
            )}

          {selectedInfo.hanziNote && (
            <div className="pt-2 border-t border-[#E2D9C9]">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8B1A1A]/80 mb-0.5 select-none">
                {ui.hanziChoice}
              </p>
              {renderRichParagraphs(
                selectedInfo.hanziNote,
                'text-xs text-[#3A3530] leading-relaxed cursor-text'
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
});
