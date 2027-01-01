import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { filterAfroeurasiaRealmGeometry } from '../data/worldRealmsMetadata';
import { publicUrl } from '../utils/publicUrl';

const WORLD_COUNTRIES_URL = publicUrl('data/world-countries-50m.json');
const TERRAIN_RASTER_URL = publicUrl('data/world-physical-4326.jpg');
const NE_LAKES_URL =
  'https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@master/geojson/ne_50m_lakes.geojson';
const NE_RIVERS_URL =
  'https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@master/geojson/ne_50m_rivers_lake_centerlines.geojson';

interface WorldAtlasBase {
  land: GeoJSON.Feature | GeoJSON.FeatureCollection;
  borders: GeoJSON.MultiLineString | null;
}

interface WaterwaysData {
  lakes: GeoJSON.FeatureCollection | null;
  rivers: GeoJSON.FeatureCollection | null;
}

interface TerrainRaster {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

type BBox = [number, number, number, number];

interface CachedPolygonEntry {
  path: Path2D;
  color: string;
  props: Record<string, unknown>;
  bbox: BBox;
}

interface CachedRealmEntry {
  id: string;
  path: Path2D;
  props: Record<string, unknown>;
  bbox: BBox;
}

interface CachedStateEntry {
  props: Record<string, unknown>;
  path: Path2D;
  bbox: BBox;
}

interface GeomCache {
  projKey: string;
  atlas: WorldAtlasBase | null;
  waterways: WaterwaysData | null;
  srcRealmsFills: GeoJSON.FeatureCollection | null;
  srcRealmsBorders: GeoJSON.FeatureCollection | null;
  srcStatesFills: GeoJSON.FeatureCollection | null;
  srcCa: GeoJSON.FeatureCollection | null;
  srcGlobal: GeoJSON.FeatureCollection | null;

  spherePath: Path2D | null;
  graticulePath: Path2D | null;
  landPath: Path2D | null;
  bordersPath: Path2D | null;
  lakesPath: Path2D | null;
  riversPath: Path2D | null;

  caProvinces: CachedPolygonEntry[];
  globalProvinces: CachedPolygonEntry[];
  statesList: CachedStateEntry[];
  statesCombinedPath: Path2D | null;

  normalBordersPath: Path2D | null;
  overlapBordersPath: Path2D | null;
  realmsList: CachedRealmEntry[];
  realmPathById: Map<string, Path2D>;
  realm13NoNgPath: Path2D | null;
}

let cachedWorldAtlasPromise: Promise<WorldAtlasBase> | null = null;
let cachedWorldAtlas: WorldAtlasBase | null = null;
let cachedWaterwaysPromise: Promise<WaterwaysData> | null = null;
let cachedWaterways: WaterwaysData | null = null;
let cachedTerrainPromise: Promise<TerrainRaster | null> | null = null;
let cachedTerrain: TerrainRaster | null = null;

function getD3(): any {
  return (typeof window !== 'undefined' ? (window as any).d3 : null) ?? null;
}

function getTopojson(): any {
  return (typeof window !== 'undefined' ? (window as any).topojson : null) ?? null;
}

async function loadWorldAtlas(): Promise<WorldAtlasBase | null> {
  if (cachedWorldAtlas) return cachedWorldAtlas;
  if (!cachedWorldAtlasPromise) {
    cachedWorldAtlasPromise = (async () => {
      for (let i = 0; i < 40; i++) {
        if (getD3() && getTopojson()) break;
        await new Promise((r) => setTimeout(r, 80));
      }
      const topojson = getTopojson();
      if (!topojson) throw new Error('topojson-client unavailable');
      const res = await fetch(WORLD_COUNTRIES_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const topo = await res.json();
      const land = topojson.feature(topo, topo.objects.land);
      const borders = topo.objects.countries
        ? topojson.mesh(topo, topo.objects.countries, (a: any, b: any) => a !== b)
        : null;
      cachedWorldAtlas = { land, borders };
      return cachedWorldAtlas;
    })();
  }
  try {
    return await cachedWorldAtlasPromise;
  } catch (err) {
    cachedWorldAtlasPromise = null;
    console.error('[WorldEqualEarthCanvas] Failed to load world atlas:', err);
    return null;
  }
}

async function loadWaterways(): Promise<WaterwaysData | null> {
  if (cachedWaterways) return cachedWaterways;
  if (!cachedWaterwaysPromise) {
    cachedWaterwaysPromise = (async () => {
      const [lakesRes, riversRes] = await Promise.all([
        fetch(NE_LAKES_URL).catch(() => null),
        fetch(NE_RIVERS_URL).catch(() => null),
      ]);
      const lakes =
        lakesRes && lakesRes.ok ? ((await lakesRes.json()) as GeoJSON.FeatureCollection) : null;
      const rivers =
        riversRes && riversRes.ok ? ((await riversRes.json()) as GeoJSON.FeatureCollection) : null;
      cachedWaterways = { lakes, rivers };
      return cachedWaterways;
    })();
  }
  try {
    return await cachedWaterwaysPromise;
  } catch (err) {
    cachedWaterwaysPromise = null;
    console.error('[WorldEqualEarthCanvas] Failed to load waterways:', err);
    return null;
  }
}

function loadTerrainRaster(): Promise<TerrainRaster | null> {
  if (cachedTerrain) return Promise.resolve(cachedTerrain);
  if (!cachedTerrainPromise) {
    cachedTerrainPromise = new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        try {
          const w = img.naturalWidth || img.width;
          const h = img.naturalHeight || img.height;
          const off = document.createElement('canvas');
          off.width = w;
          off.height = h;
          const ctx = off.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const pixels = ctx.getImageData(0, 0, w, h).data;
          cachedTerrain = { width: w, height: h, data: pixels };
          resolve(cachedTerrain);
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => {
        cachedTerrainPromise = null;
        resolve(null);
      };
      img.src = TERRAIN_RASTER_URL;
    });
  }
  return cachedTerrainPromise;
}

/**
 * Fix RFC 7946 counter-clockwise GeoJSON winding to D3's clockwise spherical rule.
 */
function rewindPolygonCoordsForD3(
  coords: GeoJSON.Position[][],
  d3: any
): GeoJSON.Position[][] {
  const poly: GeoJSON.Polygon = { type: 'Polygon', coordinates: coords };
  const area = d3.geoArea(poly);
  if (area > 2 * Math.PI) {
    return coords.map((ring) => [...ring].reverse());
  }
  return coords;
}

function rewindFeatureForD3<P = Record<string, any>>(
  feat: GeoJSON.Feature<GeoJSON.Geometry, P>,
  d3: any
): GeoJSON.Feature<GeoJSON.Geometry, P> {
  const g = feat.geometry;
  if (!g) return feat;
  if (g.type === 'Polygon') {
    const fixed = rewindPolygonCoordsForD3(g.coordinates, d3);
    if (fixed === g.coordinates) return feat;
    return { ...feat, geometry: { type: 'Polygon', coordinates: fixed } };
  }
  if (g.type === 'MultiPolygon') {
    let changed = false;
    const fixed = g.coordinates.map((polyCoords) => {
      const next = rewindPolygonCoordsForD3(polyCoords, d3);
      if (next !== polyCoords) changed = true;
      return next;
    });
    if (!changed) return feat;
    return { ...feat, geometry: { type: 'MultiPolygon', coordinates: fixed } };
  }
  return feat;
}

function rewindCollectionForD3<P = Record<string, any>>(
  fc: GeoJSON.FeatureCollection<GeoJSON.Geometry, P> | null | undefined,
  d3: any
): GeoJSON.FeatureCollection<GeoJSON.Geometry, P> | null {
  if (!fc || !d3) return null;
  return {
    type: 'FeatureCollection',
    features: fc.features.map((f) => rewindFeatureForD3(f, d3)),
  };
}

/**
 * Adapter letting `d3.geoPath(proj, adapter)` write directly into a native `Path2D`
 * while simultaneously tracking an exact 2D bounding box in base projection space.
 */
function createPath2DRecorder() {
  const p = new Path2D();
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const track = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  const ctx = {
    beginPath() {
      // Path2D appends subpaths directly
    },
    moveTo(x: number, y: number) {
      p.moveTo(x, y);
      track(x, y);
    },
    lineTo(x: number, y: number) {
      p.lineTo(x, y);
      track(x, y);
    },
    closePath() {
      p.closePath();
    },
    arc(x: number, y: number, r: number, a0: number, a1: number, ccw?: boolean) {
      p.arc(x, y, r, a0, a1, ccw);
      track(x - r, y - r);
      track(x + r, y + r);
    },
  };
  return {
    path: p,
    ctx,
    getBBox(): BBox {
      return [minX, minY, maxX, maxY];
    },
  };
}

function buildPath2DForGeo(d3: any, proj: any, geo: any): Path2D {
  const rec = createPath2DRecorder();
  d3.geoPath(proj, rec.ctx)(geo);
  return rec.path;
}

export interface EqualEarthHit {
  layer: 'province-ca' | 'province-global' | 'state' | 'realm' | 'none';
  props?: Record<string, unknown>;
}

export interface EqualEarthCanvasHandle {
  project: (lon: number, lat: number) => { x: number; y: number } | null;
  getEffectiveZoom: () => number;
  getScaleFactor: () => number;
  getSize: () => { width: number; height: number };
  zoomBy: (factor: number, clientX?: number, clientY?: number) => void;
  resetView: () => void;
  flyTo: (lon: number, lat: number, targetZoom?: number) => void;
  redraw: () => void;
}

export interface WorldEqualEarthCanvasProps {
  realmsFills: GeoJSON.FeatureCollection | null;
  realmsBorders: GeoJSON.FeatureCollection | null;
  statesFills: GeoJSON.FeatureCollection | null;
  canadianProvinces: GeoJSON.FeatureCollection | null;
  globalProvinces: GeoJSON.FeatureCollection | null;
  showCanadianProvinces: boolean;
  showGlobalProvinces: boolean;
  showRegionStates: boolean;
  showWorldlyRealms: boolean;
  showModernBorders: boolean;
  selectedRealmIds: string[];
  excludeNewGuineaFromHighlight?: boolean;
  onViewChange: () => void;
  onZoomChange?: (scaleK: number) => void;
  onClickFeature: (hit: EqualEarthHit) => void;
}

// Classic Equal Earth wall-map central meridian
const EQUAL_EARTH_ROTATE: [number, number] = [-11, 0];
const MIN_K = 1.0;
const MAX_K = 14.0;
const SETTLE_MS = 190;

interface AtlasFrameMetrics {
  sheetX: number;
  sheetY: number;
  sheetW: number;
  sheetH: number;
  barW: number;
  outerX: number;
  outerY: number;
  outerW: number;
  outerH: number;
  innerX: number;
  innerY: number;
  innerW: number;
  innerH: number;
  titleY: number;
}

function getAtlasFrameMetrics(w: number, h: number): AtlasFrameMetrics {
  const sheetX = Math.max(8, Math.min(22, Math.round(w * 0.015)));
  const sheetY = Math.max(8, Math.min(16, Math.round(h * 0.014)));
  const neatPad = Math.max(7, Math.min(11, Math.round(Math.min(w, h) * 0.012)));
  const barW = Math.max(5, Math.min(7, Math.round(Math.min(w, h) * 0.0085)));
  const outerX = sheetX + neatPad;
  const outerY = sheetY + neatPad;
  const outerW = Math.max(0, w - outerX * 2);
  const outerH = Math.max(0, h - outerY * 2);
  const innerX = outerX + barW;
  const innerY = outerY + barW;
  const innerW = Math.max(0, outerW - barW * 2);
  const innerH = Math.max(0, outerH - barW * 2);
  // Leave room beneath the cartouche for its title and subtitle.
  const titleY = Math.min(innerY + 62, Math.max(innerY + 46, Math.round(h * 0.112)));
  return {
    sheetX,
    sheetY,
    sheetW: Math.max(0, w - sheetX * 2),
    sheetH: Math.max(0, h - sheetY * 2),
    barW,
    outerX,
    outerY,
    outerW,
    outerH,
    innerX,
    innerY,
    innerW,
    innerH,
    titleY,
  };
}

function drawParchmentSheet(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  fm: AtlasFrameMetrics
) {
  ctx.clearRect(0, 0, w, h);

  // Subtle drop shadow lifting the aged parchment sheet off the walnut table backdrop
  ctx.save();
  ctx.shadowColor = 'rgba(9, 5, 2, 0.62)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#EFE1C3';
  ctx.beginPath();
  ctx.roundRect(fm.sheetX, fm.sheetY, fm.sheetW, fm.sheetH, 3);
  ctx.fill();
  ctx.restore();

  // Warm aged parchment radial gradient
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fm.sheetX, fm.sheetY, fm.sheetW, fm.sheetH, 3);
  ctx.clip();

  const cx = fm.sheetX + fm.sheetW * 0.5;
  const cy = fm.sheetY + fm.sheetH * 0.48;
  const r = Math.max(fm.sheetW, fm.sheetH) * 0.68;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, '#F7EEDB');
  grad.addColorStop(0.72, '#EFE1C3');
  grad.addColorStop(1, '#DFCA9F');
  ctx.fillStyle = grad;
  ctx.fillRect(fm.sheetX, fm.sheetY, fm.sheetW, fm.sheetH);

  // Subtle corner mottling for rag-parchment warmth
  const m1 = ctx.createRadialGradient(
    fm.sheetX + fm.sheetW * 0.14,
    fm.sheetY + fm.sheetH * 0.18,
    0,
    fm.sheetX + fm.sheetW * 0.14,
    fm.sheetY + fm.sheetH * 0.18,
    Math.max(fm.sheetW, fm.sheetH) * 0.36
  );
  m1.addColorStop(0, 'rgba(196, 166, 118, 0.18)');
  m1.addColorStop(1, 'rgba(196, 166, 118, 0)');
  ctx.fillStyle = m1;
  ctx.fillRect(fm.sheetX, fm.sheetY, fm.sheetW, fm.sheetH);

  const m2 = ctx.createRadialGradient(
    fm.sheetX + fm.sheetW * 0.88,
    fm.sheetY + fm.sheetH * 0.84,
    0,
    fm.sheetX + fm.sheetW * 0.88,
    fm.sheetY + fm.sheetH * 0.84,
    Math.max(fm.sheetW, fm.sheetH) * 0.38
  );
  m2.addColorStop(0, 'rgba(186, 155, 105, 0.2)');
  m2.addColorStop(1, 'rgba(186, 155, 105, 0)');
  ctx.fillStyle = m2;
  ctx.fillRect(fm.sheetX, fm.sheetY, fm.sheetW, fm.sheetH);
  ctx.restore();
}

function kToEffectiveZoom(k: number): number {
  return 1.25 + Math.log2(Math.max(1, k)) * 1.2;
}

function createEmptyGeomCache(): GeomCache {
  return {
    projKey: '',
    atlas: null,
    waterways: null,
    srcRealmsFills: null,
    srcRealmsBorders: null,
    srcStatesFills: null,
    srcCa: null,
    srcGlobal: null,
    spherePath: null,
    graticulePath: null,
    landPath: null,
    bordersPath: null,
    lakesPath: null,
    riversPath: null,
    caProvinces: [],
    globalProvinces: [],
    statesList: [],
    statesCombinedPath: null,
    normalBordersPath: null,
    overlapBordersPath: null,
    realmsList: [],
    realmPathById: new Map(),
    realm13NoNgPath: null,
  };
}

export const WorldEqualEarthCanvas = forwardRef<
  EqualEarthCanvasHandle,
  WorldEqualEarthCanvasProps
>(function WorldEqualEarthCanvas(
  {
    realmsFills,
    realmsBorders,
    statesFills,
    canadianProvinces,
    globalProvinces,
    showCanadianProvinces,
    showGlobalProvinces,
    showRegionStates,
    showWorldlyRealms,
    showModernBorders,
    selectedRealmIds,
    excludeNewGuineaFromHighlight,
    onViewChange,
    onZoomChange,
    onClickFeature,
  },
  ref
) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Offscreen snapshot buffer holding the crisp rendered vector map for instant 60-120fps pan/zoom blits
  const snapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const snapViewRef = useRef<{ k: number; tx: number; ty: number; valid: boolean }>({
    k: 1,
    tx: 0,
    ty: 0,
    valid: false,
  });
  const hitCtxRef = useRef<CanvasRenderingContext2D | null>(null);

  const atlasRef = useRef<WorldAtlasBase | null>(cachedWorldAtlas);
  const waterwaysRef = useRef<WaterwaysData | null>(cachedWaterways);
  const terrainRef = useRef<TerrainRaster | null>(cachedTerrain);
  const terrainCanvasRef = useRef<{ key: string; canvas: HTMLCanvasElement } | null>(null);
  const baseProjRef = useRef<any>(null);
  const sizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const [frameSize, setFrameSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const viewRef = useRef<{ k: number; tx: number; ty: number }>({ k: 1, tx: 0, ty: 0 });
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origTx: number;
    origTy: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, origTx: 0, origTy: 0 });
  const rafRef = useRef<number | null>(null);
  const animRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const lastZoomEmitRef = useRef<number>(0);

  const geomCacheRef = useRef<GeomCache>(createEmptyGeomCache());
  // Rewound GeoJSON cache so rewinding only runs once per dataset reference (even across resizes!)
  const rewoundSrcRef = useRef<{
    srcRealmsFills: GeoJSON.FeatureCollection | null;
    srcStatesFills: GeoJSON.FeatureCollection | null;
    srcCa: GeoJSON.FeatureCollection | null;
    srcGlobal: GeoJSON.FeatureCollection | null;
    realmsFills: GeoJSON.FeatureCollection | null;
    statesFills: GeoJSON.FeatureCollection | null;
    ca: GeoJSON.FeatureCollection | null;
    global: GeoJSON.FeatureCollection | null;
  }>({
    srcRealmsFills: null,
    srcStatesFills: null,
    srcCa: null,
    srcGlobal: null,
    realmsFills: null,
    statesFills: null,
    ca: null,
    global: null,
  });

  const propsRef = useRef({
    realmsFills,
    realmsBorders,
    statesFills,
    canadianProvinces,
    globalProvinces,
    showCanadianProvinces,
    showGlobalProvinces,
    showRegionStates,
    showWorldlyRealms,
    showModernBorders,
    selectedRealmIds,
    excludeNewGuineaFromHighlight,
    onViewChange,
    onZoomChange,
    onClickFeature,
  });
  propsRef.current = {
    realmsFills,
    realmsBorders,
    statesFills,
    canadianProvinces,
    globalProvinces,
    showCanadianProvinces,
    showGlobalProvinces,
    showRegionStates,
    showWorldlyRealms,
    showModernBorders,
    selectedRealmIds,
    excludeNewGuineaFromHighlight,
    onViewChange,
    onZoomChange,
    onClickFeature,
  };

  const emitZoomThrottled = useCallback((k: number, force = false) => {
    const now = performance.now();
    if (force || now - lastZoomEmitRef.current > 110) {
      lastZoomEmitRef.current = now;
      propsRef.current.onZoomChange?.(k);
    }
  }, []);

  const clampTranslation = useCallback((k: number, tx: number, ty: number) => {
    const { width, height } = sizeRef.current;
    if (width <= 0 || height <= 0) return { tx, ty };
    const maxShiftX = width * 0.55 * k;
    const maxShiftY = height * 0.5 * k;
    return {
      tx: Math.max(-maxShiftX, Math.min(maxShiftX, tx)),
      ty: Math.max(-maxShiftY, Math.min(maxShiftY, ty)),
    };
  }, []);

  const rebuildBaseProjection = useCallback(() => {
    const d3 = getD3();
    const { width, height } = sizeRef.current;
    if (!d3 || width <= 0 || height <= 0) return null;
    const fm = getAtlasFrameMetrics(width, height);
    const sidePad = Math.max(18, Math.round(fm.innerW * 0.035));
    const topPad = fm.titleY + 34;
    const botPad = fm.innerY + fm.innerH - Math.max(20, Math.round(fm.innerH * 0.04));
    const proj = d3
      .geoEqualEarth()
      .rotate(EQUAL_EARTH_ROTATE)
      .fitExtent(
        [
          [fm.innerX + sidePad, topPad],
          [fm.innerX + fm.innerW - sidePad, Math.max(topPad + 80, botPad)],
        ],
        { type: 'Sphere' }
      );
    baseProjRef.current = proj;
    return proj;
  }, []);

  /**
   * Build cached `Path2D` objects + base-space bounding boxes ONLY when viewport size,
   * world-atlas geometry, or dataset references actually change.
   * Zero D3 projection work ever runs during panning, zooming, or animation!
   */
  const ensureGeomCache = useCallback(() => {
    const d3 = getD3();
    const proj = baseProjRef.current;
    const { width, height } = sizeRef.current;
    if (!d3 || !proj || width <= 0 || height <= 0) return false;

    const p = propsRef.current;
    const atlas = atlasRef.current;
    const waterways = waterwaysRef.current;
    const gc = geomCacheRef.current;
    const rw = rewoundSrcRef.current;
    const projKey = `${Math.round(width)}x${Math.round(height)}`;
    const sizeChanged = gc.projKey !== projKey;

    if (sizeChanged) {
      gc.projKey = projKey;
      gc.spherePath = buildPath2DForGeo(d3, proj, { type: 'Sphere' });
      gc.graticulePath = buildPath2DForGeo(d3, proj, d3.geoGraticule().step([30, 30])());
      // Force all dataset Path2Ds to rebuild for new projection dimensions
      gc.atlas = null;
      gc.waterways = null;
      gc.srcRealmsFills = null;
      gc.srcRealmsBorders = null;
      gc.srcStatesFills = null;
      gc.srcCa = null;
      gc.srcGlobal = null;
    }

    if (atlas !== gc.atlas) {
      gc.atlas = atlas;
      gc.landPath = atlas?.land ? buildPath2DForGeo(d3, proj, atlas.land) : null;
      gc.bordersPath = atlas?.borders ? buildPath2DForGeo(d3, proj, atlas.borders) : null;
    }

    if (waterways !== gc.waterways) {
      gc.waterways = waterways;
      gc.lakesPath = waterways?.lakes
        ? buildPath2DForGeo(d3, proj, rewindCollectionForD3(waterways.lakes, d3))
        : null;
      gc.riversPath = waterways?.rivers ? buildPath2DForGeo(d3, proj, waterways.rivers) : null;
    }

    if (p.realmsFills !== rw.srcRealmsFills) {
      rw.srcRealmsFills = p.realmsFills;
      rw.realmsFills = rewindCollectionForD3(p.realmsFills, d3);
    }
    if (p.realmsFills !== gc.srcRealmsFills) {
      gc.srcRealmsFills = p.realmsFills;
      const list: CachedRealmEntry[] = [];
      const byId = new Map<string, Path2D>();
      let r13NoNg: Path2D | null = null;
      if (rw.realmsFills) {
        for (const f of rw.realmsFills.features) {
          const rec = createPath2DRecorder();
          d3.geoPath(proj, rec.ctx)(f);
          const id = String((f.properties as any)?.id ?? '');
          list.push({
            id,
            path: rec.path,
            props: (f.properties ?? {}) as Record<string, unknown>,
            bbox: rec.getBBox(),
          });
          if (id) byId.set(id, rec.path);
          if (id === 'realm-13') {
            const filteredFeat: GeoJSON.Feature = {
              type: 'Feature',
              properties: f.properties,
              geometry: filterAfroeurasiaRealmGeometry(f.geometry),
            };
            r13NoNg = buildPath2DForGeo(d3, proj, filteredFeat);
          }
        }
      }
      gc.realmsList = list;
      gc.realmPathById = byId;
      gc.realm13NoNgPath = r13NoNg;
    }

    if (p.statesFills !== rw.srcStatesFills) {
      rw.srcStatesFills = p.statesFills;
      rw.statesFills = rewindCollectionForD3(p.statesFills, d3);
    }
    if (p.statesFills !== gc.srcStatesFills) {
      gc.srcStatesFills = p.statesFills;
      const list: CachedStateEntry[] = [];
      const combined = createPath2DRecorder();
      const pathToCombined = d3.geoPath(proj, combined.ctx);
      if (rw.statesFills) {
        for (const f of rw.statesFills.features) {
          const rec = createPath2DRecorder();
          d3.geoPath(proj, rec.ctx)(f);
          list.push({
            props: (f.properties ?? {}) as Record<string, unknown>,
            path: rec.path,
            bbox: rec.getBBox(),
          });
          pathToCombined(f);
        }
        gc.statesCombinedPath = combined.path;
      } else {
        gc.statesCombinedPath = null;
      }
      gc.statesList = list;
    }

    if (p.canadianProvinces !== rw.srcCa) {
      rw.srcCa = p.canadianProvinces;
      rw.ca = rewindCollectionForD3(p.canadianProvinces, d3);
    }
    if (p.canadianProvinces !== gc.srcCa) {
      gc.srcCa = p.canadianProvinces;
      const list: CachedPolygonEntry[] = [];
      if (rw.ca) {
        for (const f of rw.ca.features) {
          const rec = createPath2DRecorder();
          d3.geoPath(proj, rec.ctx)(f);
          const props = (f.properties ?? {}) as Record<string, unknown>;
          list.push({
            path: rec.path,
            color: String(props.color ?? '#D9D2C4'),
            props,
            bbox: rec.getBBox(),
          });
        }
      }
      gc.caProvinces = list;
    }

    if (p.globalProvinces !== rw.srcGlobal) {
      rw.srcGlobal = p.globalProvinces;
      rw.global = rewindCollectionForD3(p.globalProvinces, d3);
    }
    if (p.globalProvinces !== gc.srcGlobal) {
      gc.srcGlobal = p.globalProvinces;
      const list: CachedPolygonEntry[] = [];
      if (rw.global) {
        for (const f of rw.global.features) {
          const rec = createPath2DRecorder();
          d3.geoPath(proj, rec.ctx)(f);
          const props = (f.properties ?? {}) as Record<string, unknown>;
          list.push({
            path: rec.path,
            color: String(props.color ?? '#D9D2C4'),
            props,
            bbox: rec.getBBox(),
          });
        }
      }
      gc.globalProvinces = list;
    }

    if (p.realmsBorders !== gc.srcRealmsBorders) {
      gc.srcRealmsBorders = p.realmsBorders;
      if (p.realmsBorders) {
        const normalRec = createPath2DRecorder();
        const overlapRec = createPath2DRecorder();
        const nGen = d3.geoPath(proj, normalRec.ctx);
        const oGen = d3.geoPath(proj, overlapRec.ctx);
        let hasN = false;
        let hasO = false;
        for (const f of p.realmsBorders.features) {
          if ((f.properties as any)?.overlap) {
            oGen(f);
            hasO = true;
          } else {
            nGen(f);
            hasN = true;
          }
        }
        gc.normalBordersPath = hasN ? normalRec.path : null;
        gc.overlapBordersPath = hasO ? overlapRec.path : null;
      } else {
        gc.normalBordersPath = null;
        gc.overlapBordersPath = null;
      }
    }

    return true;
  }, []);

  /**
   * Blit the pre-rendered offscreen snapshot onto the visible canvas.
   * Sub-millisecond GPU operation => silky 60–120 FPS during drag, wheel zoom, and flyTo!
   */
  const blitSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    const snapCanvas = snapCanvasRef.current;
    const snap = snapViewRef.current;
    const { width, height } = sizeRef.current;
    if (!canvas || !snapCanvas || !snap.valid || width <= 0 || height <= 0) return false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const wantW = Math.round(width * dpr);
    const wantH = Math.round(height * dpr);
    if (canvas.width !== wantW || canvas.height !== wantH) {
      canvas.width = wantW;
      canvas.height = wantH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const { k, tx, ty } = viewRef.current;
    const fm = getAtlasFrameMetrics(width, height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawParchmentSheet(ctx, width, height, fm);

    ctx.save();
    ctx.beginPath();
    ctx.rect(fm.innerX, fm.innerY, fm.innerW, fm.innerH);
    ctx.clip();

    const ratio = k / snap.k;
    const drawX = tx - ratio * snap.tx;
    const drawY = ty - ratio * snap.ty;
    ctx.drawImage(snapCanvas, drawX, drawY, width * ratio, height * ratio);
    ctx.restore();
    return true;
  }, []);

  /**
   * Render the crisp vector scene from pre-built Path2D objects into the offscreen snapshot buffer
   * (with viewport bounding-box culling for zoomed-in province layers), then blit to screen.
   */
  const renderCrisp = useCallback(() => {
    const { width, height } = sizeRef.current;
    if (width <= 0 || height <= 0) return;
    if (!baseProjRef.current) rebuildBaseProjection();
    if (!ensureGeomCache()) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const wantW = Math.round(width * dpr);
    const wantH = Math.round(height * dpr);

    let snapCanvas = snapCanvasRef.current;
    if (!snapCanvas) {
      snapCanvas = document.createElement('canvas');
      snapCanvasRef.current = snapCanvas;
    }
    if (snapCanvas.width !== wantW || snapCanvas.height !== wantH) {
      snapCanvas.width = wantW;
      snapCanvas.height = wantH;
    }

    const ctx = snapCanvas.getContext('2d');
    if (!ctx) return;

    const { k, tx, ty } = viewRef.current;
    const invK = 1 / k;
    const p = propsRef.current;
    const gc = geomCacheRef.current;

    // Visible rectangle in base projection space for fast culling
    const visMinX = -tx * invK - 2;
    const visMaxX = (width - tx) * invK + 2;
    const visMinY = -ty * invK - 2;
    const visMaxY = (height - ty) * invK + 2;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Transparent snapshot background so aged parchment sheet always shows around the Equal Earth oval
    ctx.clearRect(0, 0, width, height);

    ctx.translate(tx, ty);
    ctx.scale(k, k);

    // Ensure reprojected terrain bitmap matches current base viewport dimensions
    const terrain = terrainRef.current;
    const baseProj = baseProjRef.current;
    let terrainCanvas: HTMLCanvasElement | null = null;
    if (terrain && baseProj && typeof baseProj.invert === 'function') {
      const rw = Math.min(1600, Math.max(480, Math.round(width * 1.25)));
      const rh = Math.max(240, Math.round((rw * height) / width));
      const key = `${Math.round(width)}x${Math.round(height)}:${rw}x${rh}`;
      if (terrainCanvasRef.current && terrainCanvasRef.current.key === key) {
        terrainCanvas = terrainCanvasRef.current.canvas;
      } else {
        const off = document.createElement('canvas');
        off.width = rw;
        off.height = rh;
        const octx = off.getContext('2d');
        if (octx) {
          const imgData = octx.createImageData(rw, rh);
          const dst = imgData.data;
          const src = terrain.data;
          const sw = terrain.width;
          const sh = terrain.height;
          const sxScale = width / rw;
          const syScale = height / rh;
          for (let py = 0; py < rh; py++) {
            const by = (py + 0.5) * syScale;
            for (let px = 0; px < rw; px++) {
              const bx = (px + 0.5) * sxScale;
              const ll = baseProj.invert([bx, by]);
              if (!ll) continue;
              let lon = ll[0];
              const lat = ll[1];
              if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
              if (lat < -90 || lat > 90) continue;
              // Wrap longitude into [-180, 180)
              lon = ((((lon + 180) % 360) + 360) % 360) - 180;
              // Clamp latitude to avoid white polar border bands in source raster
              const cLat = Math.max(-84.8, Math.min(84.8, lat));
              const u = ((lon + 180) / 360) * (sw - 1);
              const v = ((90 - cLat) / 180) * (sh - 1);
              const x0 = Math.floor(u);
              const y0 = Math.floor(v);
              const x1 = x0 + 1 < sw ? x0 + 1 : 0;
              const y1 = y0 + 1 < sh ? y0 + 1 : y0;
              const fx = u - x0;
              const fy = v - y0;
              const i00 = (y0 * sw + x0) * 4;
              const i10 = (y0 * sw + x1) * 4;
              const i01 = (y1 * sw + x0) * 4;
              const i11 = (y1 * sw + x1) * 4;
              const w00 = (1 - fx) * (1 - fy);
              const w10 = fx * (1 - fy);
              const w01 = (1 - fx) * fy;
              const w11 = fx * fy;
              const di = (py * rw + px) * 4;
              dst[di] = src[i00] * w00 + src[i10] * w10 + src[i01] * w01 + src[i11] * w11;
              dst[di + 1] =
                src[i00 + 1] * w00 + src[i10 + 1] * w10 + src[i01 + 1] * w01 + src[i11 + 1] * w11;
              dst[di + 2] =
                src[i00 + 2] * w00 + src[i10 + 2] * w10 + src[i01 + 2] * w01 + src[i11 + 2] * w11;
              dst[di + 3] = 255;
            }
          }
          octx.putImageData(imgData, 0, 0);
          terrainCanvasRef.current = { key, canvas: off };
          terrainCanvas = off;
        }
      }
    }

    // 1. Ocean silhouette & physical terrain bathymetry/relief (clipped inside Equal Earth oval)
    if (gc.spherePath) {
      ctx.fillStyle = '#DCE6EC';
      ctx.fill(gc.spherePath);
      if (terrainCanvas) {
        ctx.save();
        ctx.clip(gc.spherePath);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.globalAlpha = 0.88;
        ctx.drawImage(terrainCanvas, 0, 0, width, height);
        ctx.globalAlpha = 1;
        // Very light warm atmospheric wash so red borders & native script labels stay legible
        ctx.fillStyle = 'rgba(244, 240, 232, 0.14)';
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }

    // 2. Subtle graticule lines every 30°
    if (gc.graticulePath) {
      ctx.strokeStyle = 'rgba(56, 82, 102, 0.18)';
      ctx.lineWidth = 0.65 * invK;
      ctx.stroke(gc.graticulePath);
    }

    // 3. Landmask with terrain showing through + waterways + thematic overlays
    if (gc.landPath) {
      if (!terrainCanvas) {
        ctx.fillStyle = '#EFEAE0';
        ctx.fill(gc.landPath);
      }

      ctx.save();
      ctx.clip(gc.landPath);

      // Subtle warm paper softening on land so terrain relief reads clearly without muddying labels
      if (terrainCanvas) {
        ctx.fillStyle = 'rgba(248, 244, 236, 0.22)';
        ctx.fill(gc.landPath);
      }

      // Inland waterways (rivers & lakes) underneath thematic fills
      if (gc.riversPath) {
        ctx.strokeStyle = 'rgba(72, 128, 162, 0.62)';
        ctx.lineWidth = Math.max(0.45, 0.72 - Math.log2(k) * 0.06) * invK;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke(gc.riversPath);
      }
      if (gc.lakesPath) {
        ctx.fillStyle = '#B8D4E4';
        ctx.fill(gc.lakesPath);
        ctx.strokeStyle = 'rgba(72, 118, 146, 0.65)';
        ctx.lineWidth = 0.45 * invK;
        ctx.stroke(gc.lakesPath);
      }

      // Global provinces (viewport-culled, semi-transparent so terrain & waterways peek through!)
      if (p.showGlobalProvinces && gc.globalProvinces.length > 0) {
        const strokeColor = 'rgba(92, 84, 72, 0.55)';
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 0.45 * invK;
        for (let i = 0; i < gc.globalProvinces.length; i++) {
          const item = gc.globalProvinces[i];
          const b = item.bbox;
          if (b[2] < visMinX || b[0] > visMaxX || b[3] < visMinY || b[1] > visMaxY) continue;
          ctx.globalAlpha = 0.66;
          ctx.fillStyle = item.color;
          ctx.fill(item.path);
          ctx.globalAlpha = 1;
          ctx.stroke(item.path);
        }
      }

      // Canadian provinces (viewport-culled!)
      if (p.showCanadianProvinces && gc.caProvinces.length > 0) {
        ctx.strokeStyle = 'rgba(84, 76, 66, 0.68)';
        ctx.lineWidth = 0.6 * invK;
        for (let i = 0; i < gc.caProvinces.length; i++) {
          const item = gc.caProvinces[i];
          const b = item.bbox;
          if (b[2] < visMinX || b[0] > visMaxX || b[3] < visMinY || b[1] > visMaxY) continue;
          ctx.globalAlpha = 0.72;
          ctx.fillStyle = item.color;
          ctx.fill(item.path);
          ctx.globalAlpha = 1;
          ctx.stroke(item.path);
        }
      }

      // Region States (single combined Path2D!)
      if (p.showRegionStates && gc.statesCombinedPath) {
        ctx.strokeStyle = 'rgba(110, 91, 72, 0.52)';
        ctx.lineWidth = 0.8 * invK;
        ctx.stroke(gc.statesCombinedPath);
      }

      // Re-draw subtle lakes/rivers crisp on top of semi-transparent province fills so waterways stay readable
      if (p.showGlobalProvinces || p.showCanadianProvinces) {
        if (gc.riversPath) {
          ctx.strokeStyle = 'rgba(66, 120, 156, 0.45)';
          ctx.lineWidth = Math.max(0.35, 0.55 - Math.log2(k) * 0.04) * invK;
          ctx.stroke(gc.riversPath);
        }
        if (gc.lakesPath) {
          ctx.fillStyle = 'rgba(184, 212, 228, 0.82)';
          ctx.fill(gc.lakesPath);
          ctx.strokeStyle = 'rgba(68, 112, 140, 0.55)';
          ctx.lineWidth = 0.4 * invK;
          ctx.stroke(gc.lakesPath);
        }
      }

      // Selected realm highlight fill
      if (p.showWorldlyRealms && p.selectedRealmIds.length > 0) {
        ctx.fillStyle = 'rgba(217, 48, 37, 0.24)';
        for (const id of p.selectedRealmIds) {
          const rp =
            id === 'realm-13' && p.excludeNewGuineaFromHighlight && gc.realm13NoNgPath
              ? gc.realm13NoNgPath
              : gc.realmPathById.get(id);
          if (rp) ctx.fill(rp);
        }
      }

      // Modern country borders
      if (p.showModernBorders && gc.bordersPath) {
        ctx.strokeStyle = 'rgba(72, 82, 92, 0.52)';
        ctx.lineWidth = 0.6 * invK;
        ctx.stroke(gc.bordersPath);
      }

      // Worldly Realm borders (single combined Path2D per style!)
      if (p.showWorldlyRealms) {
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        if (gc.normalBordersPath) {
          ctx.strokeStyle = 'rgba(217, 48, 37, 0.22)';
          ctx.lineWidth = 0.85 * invK;
          ctx.setLineDash([]);
          ctx.stroke(gc.normalBordersPath);

          ctx.strokeStyle = '#D93025';
          ctx.lineWidth = Math.max(1.3, 1.85 - Math.log2(k) * 0.08) * invK;
          ctx.setLineDash([0.3 * invK, 3.6 * invK]);
          ctx.stroke(gc.normalBordersPath);
        }

        if (gc.overlapBordersPath) {
          ctx.strokeStyle = 'rgba(217, 48, 37, 0.42)';
          ctx.lineWidth = 1.45 * invK;
          ctx.setLineDash([0.3 * invK, 3.2 * invK, 0.3 * invK, 6.2 * invK]);
          ctx.stroke(gc.overlapBordersPath);
        }

        ctx.setLineDash([]);

        if (p.selectedRealmIds.length > 0) {
          ctx.strokeStyle = '#B31B1B';
          ctx.lineWidth = 1.75 * invK;
          for (const id of p.selectedRealmIds) {
            const rp =
              id === 'realm-13' && p.excludeNewGuineaFromHighlight && gc.realm13NoNgPath
                ? gc.realm13NoNgPath
                : gc.realmPathById.get(id);
            if (rp) ctx.stroke(rp);
          }
        }
      }

      ctx.restore(); // end land clip

      // Crisp coastline outline
      ctx.strokeStyle = 'rgba(116, 134, 146, 0.55)';
      ctx.lineWidth = 0.55 * invK;
      ctx.stroke(gc.landPath);
    }

    // 4. Outer Equal Earth oval frame
    if (gc.spherePath) {
      ctx.strokeStyle = '#6F8696';
      ctx.lineWidth = 1.15 * invK;
      ctx.stroke(gc.spherePath);
    }

    ctx.restore();

    snapViewRef.current = { k, tx, ty, valid: true };
    blitSnapshot();
  }, [blitSnapshot, ensureGeomCache, rebuildBaseProjection]);

  const scheduleSettleCrisp = useCallback(
    (delayMs = SETTLE_MS) => {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null;
        renderCrisp();
        emitZoomThrottled(viewRef.current.k, true);
      }, delayMs);
    },
    [emitZoomThrottled, renderCrisp]
  );

  const scheduleFastFrame = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      if (!blitSnapshot()) {
        renderCrisp();
      }
      propsRef.current.onViewChange();
    });
  }, [blitSnapshot, renderCrisp]);

  const scheduleCrispRedraw = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      renderCrisp();
      propsRef.current.onViewChange();
    });
  }, [renderCrisp]);

  const animateViewTo = useCallback(
    (targetK: number, targetTx: number, targetTy: number, durationMs = 260) => {
      if (animRef.current !== null) {
        window.cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
      const start = { ...viewRef.current };
      const clamped = clampTranslation(targetK, targetTx, targetTy);
      const t0 = performance.now();
      const step = (now: number) => {
        const u = Math.min(1, (now - t0) / durationMs);
        const eased = 1 - Math.pow(1 - u, 3);
        const k = start.k + (targetK - start.k) * eased;
        const tx = start.tx + (clamped.tx - start.tx) * eased;
        const ty = start.ty + (clamped.ty - start.ty) * eased;
        viewRef.current = { k, tx, ty };
        if (u < 1) {
          blitSnapshot();
          propsRef.current.onViewChange();
          emitZoomThrottled(k, false);
          animRef.current = window.requestAnimationFrame(step);
        } else {
          animRef.current = null;
          renderCrisp();
          propsRef.current.onViewChange();
          emitZoomThrottled(k, true);
        }
      };
      animRef.current = window.requestAnimationFrame(step);
    },
    [blitSnapshot, clampTranslation, emitZoomThrottled, renderCrisp]
  );

  const zoomBy = useCallback(
    (factor: number, clientX?: number, clientY?: number) => {
      const wrap = wrapRef.current;
      const { width, height } = sizeRef.current;
      const cur = viewRef.current;
      const nextK = Math.max(MIN_K, Math.min(MAX_K, cur.k * factor));
      if (Math.abs(nextK - cur.k) < 1e-4) return;
      let px = width / 2;
      let py = height / 2;
      if (wrap && typeof clientX === 'number' && typeof clientY === 'number') {
        const rect = wrap.getBoundingClientRect();
        px = clientX - rect.left;
        py = clientY - rect.top;
      }
      const ratio = nextK / cur.k;
      const nextTx = px - ratio * (px - cur.tx);
      const nextTy = py - ratio * (py - cur.ty);
      if (Math.abs(nextK - 1) < 0.005) {
        animateViewTo(1, 0, 0, 240);
      } else {
        animateViewTo(nextK, nextTx, nextTy, 240);
      }
    },
    [animateViewTo]
  );

  const resetView = useCallback(() => {
    animateViewTo(1, 0, 0, 340);
  }, [animateViewTo]);

  const flyTo = useCallback(
    (lon: number, lat: number, targetZoom = 4) => {
      const proj = baseProjRef.current ?? rebuildBaseProjection();
      if (!proj) return;
      const basePt = proj([lon, lat]);
      if (!basePt) return;
      const { width, height } = sizeRef.current;
      const nextK = Math.max(MIN_K, Math.min(MAX_K, Math.pow(2, (targetZoom - 1.25) / 1.2)));
      const nextTx = width / 2 - nextK * basePt[0];
      const nextTy = height / 2 - nextK * basePt[1];
      animateViewTo(nextK, nextTx, nextTy, 460);
    },
    [animateViewTo, rebuildBaseProjection]
  );

  useImperativeHandle(
    ref,
    () => ({
      project: (lon: number, lat: number) => {
        const proj = baseProjRef.current ?? rebuildBaseProjection();
        if (!proj) return null;
        const pt = proj([lon, lat]);
        if (!pt) return null;
        const { k, tx, ty } = viewRef.current;
        return { x: pt[0] * k + tx, y: pt[1] * k + ty };
      },
      getEffectiveZoom: () => kToEffectiveZoom(viewRef.current.k),
      getScaleFactor: () => viewRef.current.k,
      getSize: () => sizeRef.current,
      zoomBy,
      resetView,
      flyTo,
      redraw: () => {
        renderCrisp();
        propsRef.current.onViewChange();
      },
    }),
    [flyTo, rebuildBaseProjection, renderCrisp, resetView, zoomBy]
  );

  // Load world-atlas land/borders, terrain raster, and vector waterways once
  useEffect(() => {
    let active = true;
    loadWorldAtlas().then((data) => {
      if (!active || !data) return;
      atlasRef.current = data;
      scheduleCrispRedraw();
    });
    loadWaterways().then((data) => {
      if (!active || !data) return;
      waterwaysRef.current = data;
      scheduleCrispRedraw();
    });
    loadTerrainRaster().then((data) => {
      if (!active || !data) return;
      terrainRef.current = data;
      terrainCanvasRef.current = null;
      scheduleCrispRedraw();
    });
    return () => {
      active = false;
    };
  }, [scheduleCrispRedraw]);

  // Ensure initial draw succeeds even if D3 finishes loading moments after mount
  useEffect(() => {
    if (getD3()) return;
    const timer = window.setInterval(() => {
      if (getD3()) {
        window.clearInterval(timer);
        rebuildBaseProjection();
        scheduleCrispRedraw();
      }
    }, 60);
    return () => window.clearInterval(timer);
  }, [rebuildBaseProjection, scheduleCrispRedraw]);

  // Observe container size
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w <= 0 || h <= 0) return;
      sizeRef.current = { width: w, height: h };
      setFrameSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      rebuildBaseProjection();
      renderCrisp();
      propsRef.current.onViewChange();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [rebuildBaseProjection, renderCrisp]);

  // Crisp redraw whenever layer toggles, datasets, or selection changes
  useEffect(() => {
    scheduleCrispRedraw();
  }, [
    realmsFills,
    realmsBorders,
    statesFills,
    canadianProvinces,
    globalProvinces,
    showCanadianProvinces,
    showGlobalProvinces,
    showRegionStates,
    showWorldlyRealms,
    showModernBorders,
    selectedRealmIds,
    excludeNewGuineaFromHighlight,
    scheduleCrispRedraw,
  ]);

  // Wheel zoom: smooth proportional exponential zoom with instant GPU bitmap blit and crisp settle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (animRef.current !== null) {
        window.cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
      const rawDelta =
        e.deltaMode === 1
          ? e.deltaY * 16
          : e.deltaMode === 2
          ? e.deltaY * 400
          : e.deltaY;
      const clamped = Math.max(-140, Math.min(140, rawDelta));
      if (Math.abs(clamped) < 0.1) return;
      const sensitivity = e.ctrlKey ? 0.006 : 0.0018;
      const factor = Math.exp(-clamped * sensitivity);
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const cur = viewRef.current;
      const nextK = Math.max(MIN_K, Math.min(MAX_K, cur.k * factor));
      if (Math.abs(nextK - cur.k) < 1e-4) return;
      const ratio = nextK / cur.k;
      const rawTx = px - ratio * (px - cur.tx);
      const rawTy = py - ratio * (py - cur.ty);
      if (nextK <= 1.002) {
        viewRef.current = { k: 1, tx: 0, ty: 0 };
      } else {
        const clampedPos = clampTranslation(nextK, rawTx, rawTy);
        viewRef.current = { k: nextK, tx: clampedPos.tx, ty: clampedPos.ty };
      }
      scheduleFastFrame();
      emitZoomThrottled(viewRef.current.k, false);
      scheduleSettleCrisp(SETTLE_MS);
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [clampTranslation, emitZoomThrottled, scheduleFastFrame, scheduleSettleCrisp]);

  // Cleanup pending timers / frames on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (animRef.current !== null) window.cancelAnimationFrame(animRef.current);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  /**
   * Instant bbox-culled Path2D hit-test in base projection space (< 0.1ms per click!).
   */
  const hitTest = useCallback((clientX: number, clientY: number): EqualEarthHit => {
    const canvas = canvasRef.current;
    if (!canvas) return { layer: 'none' };
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const { k, tx, ty } = viewRef.current;
    const bx = (sx - tx) / k;
    const by = (sy - ty) / k;

    let hitCtx = hitCtxRef.current;
    if (!hitCtx) {
      const c = document.createElement('canvas');
      c.width = 1;
      c.height = 1;
      hitCtx = c.getContext('2d');
      hitCtxRef.current = hitCtx;
    }
    if (!hitCtx) return { layer: 'none' };
    hitCtx.setTransform(1, 0, 0, 1, 0, 0);

    const p = propsRef.current;
    const gc = geomCacheRef.current;

    if (p.showCanadianProvinces) {
      for (let i = 0; i < gc.caProvinces.length; i++) {
        const item = gc.caProvinces[i];
        const b = item.bbox;
        if (bx < b[0] || bx > b[2] || by < b[1] || by > b[3]) continue;
        if (hitCtx.isPointInPath(item.path, bx, by)) {
          return { layer: 'province-ca', props: item.props };
        }
      }
    }
    if (p.showGlobalProvinces) {
      for (let i = 0; i < gc.globalProvinces.length; i++) {
        const item = gc.globalProvinces[i];
        const b = item.bbox;
        if (bx < b[0] || bx > b[2] || by < b[1] || by > b[3]) continue;
        if (hitCtx.isPointInPath(item.path, bx, by)) {
          return { layer: 'province-global', props: item.props };
        }
      }
    }
    if (p.showRegionStates) {
      for (let i = 0; i < gc.statesList.length; i++) {
        const item = gc.statesList[i];
        const b = item.bbox;
        if (bx < b[0] || bx > b[2] || by < b[1] || by > b[3]) continue;
        if (hitCtx.isPointInPath(item.path, bx, by)) {
          return { layer: 'state', props: item.props };
        }
      }
    }
    if (p.showWorldlyRealms) {
      for (let i = 0; i < gc.realmsList.length; i++) {
        const item = gc.realmsList[i];
        const b = item.bbox;
        if (bx < b[0] || bx > b[2] || by < b[1] || by > b[3]) continue;
        if (hitCtx.isPointInPath(item.path, bx, by)) {
          return { layer: 'realm', props: item.props };
        }
      }
    }
    return { layer: 'none' };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    if (animRef.current !== null) {
      window.cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origTx: viewRef.current.tx,
      origTy: viewRef.current.ty,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ds = dragRef.current;
    if (!ds.active) return;
    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;
    if (!ds.moved && Math.hypot(dx, dy) > 4) {
      ds.moved = true;
    }
    if (!ds.moved) return;
    const { k } = viewRef.current;
    const clamped = clampTranslation(k, ds.origTx + dx, ds.origTy + dy);
    viewRef.current = { k, tx: clamped.tx, ty: clamped.ty };
    scheduleFastFrame();
    scheduleSettleCrisp(140);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ds = dragRef.current;
    if (!ds.active) return;
    const wasDrag = ds.moved;
    ds.active = false;
    ds.moved = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    if (wasDrag) {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
      renderCrisp();
      propsRef.current.onViewChange();
    } else {
      const hit = hitTest(e.clientX, e.clientY);
      propsRef.current.onClickFeature(hit);
    }
  };

  const fm =
    frameSize.width > 0 && frameSize.height > 0
      ? getAtlasFrameMetrics(frameSize.width, frameSize.height)
      : null;
  const topTicks = fm
    ? Array.from({ length: 22 }, (_, i) => ({
        x: fm.innerX + i * (fm.innerW / 22),
        w: fm.innerW / 22,
        dark: i % 2 === 0,
      }))
    : [];
  const sideTicks = fm
    ? Array.from({ length: 12 }, (_, i) => ({
        y: fm.innerY + i * (fm.innerH / 12),
        h: fm.innerH / 12,
        dark: i % 2 === 0,
      }))
    : [];
  const titleFontSize = fm ? Math.max(15, Math.min(22, Math.round(frameSize.width * 0.017))) : 20;
  const titleHalfGap = fm ? Math.max(108, Math.min(168, Math.round(titleFontSize * 7.2))) : 140;
  const ruleY = fm ? fm.titleY - Math.round(titleFontSize * 0.34) : 0;

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 w-full h-full"
      style={{
        background:
          'radial-gradient(ellipse at 50% 45%, #4A311E 0%, #2F1D11 58%, #1E120A 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
        aria-label="Interactive Equal Earth flat atlas of Provinces, Region States, and Worldly Realms"
      />
      {fm && (
        <svg
          width={frameSize.width}
          height={frameSize.height}
          viewBox={`0 0 ${frameSize.width} ${frameSize.height}`}
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          {/* Outer parchment sheet edge border */}
          <rect
            x={fm.sheetX}
            y={fm.sheetY}
            width={fm.sheetW}
            height={fm.sheetH}
            rx={3}
            fill="none"
            stroke="#7D684C"
            strokeWidth={1.15}
          />

          {/* Outer & inner atlas neatlines */}
          <rect
            x={fm.outerX}
            y={fm.outerY}
            width={fm.outerW}
            height={fm.outerH}
            fill="none"
            stroke="#64533C"
            strokeWidth={1}
          />
          <rect
            x={fm.innerX}
            y={fm.innerY}
            width={fm.innerW}
            height={fm.innerH}
            fill="none"
            stroke="#64533C"
            strokeWidth={0.85}
          />

          {/* Alternating degree-bar graduation ticks along top & bottom */}
          {topTicks.map((t, idx) => (
            <g key={`tb-${idx}`}>
              <rect
                x={t.x}
                y={fm.outerY}
                width={t.w}
                height={fm.barW}
                fill={t.dark ? '#6A5942' : '#F7EEDB'}
                stroke="#64533C"
                strokeWidth={0.45}
              />
              <rect
                x={t.x}
                y={fm.outerY + fm.outerH - fm.barW}
                width={t.w}
                height={fm.barW}
                fill={t.dark ? '#6A5942' : '#F7EEDB'}
                stroke="#64533C"
                strokeWidth={0.45}
              />
            </g>
          ))}

          {/* Alternating degree-bar graduation ticks along left & right */}
          {sideTicks.map((t, idx) => (
            <g key={`lr-${idx}`}>
              <rect
                x={fm.outerX}
                y={t.y}
                width={fm.barW}
                height={t.h}
                fill={t.dark ? '#6A5942' : '#F7EEDB'}
                stroke="#64533C"
                strokeWidth={0.45}
              />
              <rect
                x={fm.outerX + fm.outerW - fm.barW}
                y={t.y}
                width={fm.barW}
                height={t.h}
                fill={t.dark ? '#6A5942' : '#F7EEDB'}
                stroke="#64533C"
                strokeWidth={0.45}
              />
            </g>
          ))}

          {/* Corner squares of the neatline */}
          {[
            [fm.outerX, fm.outerY],
            [fm.outerX + fm.outerW - fm.barW, fm.outerY],
            [fm.outerX, fm.outerY + fm.outerH - fm.barW],
            [fm.outerX + fm.outerW - fm.barW, fm.outerY + fm.outerH - fm.barW],
          ].map(([cx, cy], idx) => (
            <rect
              key={`c-${idx}`}
              x={cx}
              y={cy}
              width={fm.barW}
              height={fm.barW}
              fill="#F7EEDB"
              stroke="#64533C"
              strokeWidth={0.55}
            />
          ))}

          {/* Centered antique cartographic title cartouche: ORBIS TERRARVM */}
          {fm.innerW > 460 && (
            <g>
              {/* Left double horizontal rules + diamond finial */}
              <line
                x1={fm.innerX + 18}
                y1={ruleY}
                x2={Math.max(fm.innerX + 26, frameSize.width / 2 - titleHalfGap)}
                y2={ruleY}
                stroke="#5A4A35"
                strokeWidth={0.85}
                strokeOpacity={0.78}
              />
              <line
                x1={fm.innerX + 18}
                y1={ruleY + 3.2}
                x2={Math.max(fm.innerX + 22, frameSize.width / 2 - titleHalfGap - 6)}
                y2={ruleY + 3.2}
                stroke="#5A4A35"
                strokeWidth={0.45}
                strokeOpacity={0.55}
              />
              <polygon
                points={`${frameSize.width / 2 - titleHalfGap + 6},${ruleY - 2.4} ${frameSize.width / 2 - titleHalfGap + 10},${ruleY} ${frameSize.width / 2 - titleHalfGap + 6},${ruleY + 2.4} ${frameSize.width / 2 - titleHalfGap + 2},${ruleY}`}
                fill="#5A4A35"
                fillOpacity={0.78}
              />

              {/* Right double horizontal rules + diamond finial */}
              <line
                x1={Math.min(fm.innerX + fm.innerW - 26, frameSize.width / 2 + titleHalfGap)}
                y1={ruleY}
                x2={fm.innerX + fm.innerW - 18}
                y2={ruleY}
                stroke="#5A4A35"
                strokeWidth={0.85}
                strokeOpacity={0.78}
              />
              <line
                x1={Math.min(fm.innerX + fm.innerW - 22, frameSize.width / 2 + titleHalfGap + 6)}
                y1={ruleY + 3.2}
                x2={fm.innerX + fm.innerW - 18}
                y2={ruleY + 3.2}
                stroke="#5A4A35"
                strokeWidth={0.45}
                strokeOpacity={0.55}
              />
              <polygon
                points={`${frameSize.width / 2 + titleHalfGap - 6},${ruleY - 2.4} ${frameSize.width / 2 + titleHalfGap - 2},${ruleY} ${frameSize.width / 2 + titleHalfGap - 6},${ruleY + 2.4} ${frameSize.width / 2 + titleHalfGap - 10},${ruleY}`}
                fill="#5A4A35"
                fillOpacity={0.78}
              />

              <text
                x={frameSize.width / 2}
                y={fm.titleY}
                textAnchor="middle"
                fill="#2B1F11"
                fillOpacity={0.96}
                stroke="#F4E9D2"
                strokeWidth={4}
                strokeLinejoin="round"
                fontSize={titleFontSize}
                fontWeight="700"
                letterSpacing={Math.round(titleFontSize * 0.24)}
                style={{
                  paintOrder: 'stroke fill',
                  fontFamily: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                }}
              >
                ORBIS TERRARVM
              </text>
              <text
                x={frameSize.width / 2}
                y={fm.titleY + Math.round(titleFontSize * 0.95)}
                textAnchor="middle"
                fill="#2B1F11"
                fillOpacity={0.92}
                stroke="#F4E9D2"
                strokeWidth={2.5}
                strokeLinejoin="round"
                fontSize={Math.max(10, Math.round(titleFontSize * 0.55))}
                fontStyle="italic"
                fontWeight="500"
                letterSpacing={0.35}
                style={{
                  paintOrder: 'stroke fill',
                  fontFamily: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                }}
              >
                Continental Realms of the World
              </text>
            </g>
          )}
        </svg>
      )}
    </div>
  );
});
