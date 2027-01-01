import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { MapLibreMap, setWorkerUrl } from 'maplibre-gl';

setWorkerUrl(
  typeof window !== 'undefined'
    ? new URL('/vendor/maplibre-gl-worker.js', window.location.origin).href
    : '/vendor/maplibre-gl-worker.js'
);

export interface ViewTransform {
  k: number;
  x: number;
  y: number;
}

export interface OrthographicEsriTileLayerHandle {
  redraw: (transform: ViewTransform, interacting?: boolean) => void;
  endInteraction: () => void;
}

interface OrthographicEsriTileLayerProps {
  logicalW: number;
  logicalH: number;
  projScale: number;
  projTranslate: [number, number];
  centerLonDeg?: number;
  centerLatDeg?: number;
  clipAngleDeg?: number;
  transform: ViewTransform;
}

const MAPTILER_STYLE_URL =
  'https://api.maptiler.com/maps/01a28705-8138-7b3b-8ddb-fec8f5349443/style.json?key=JYVZgkmeA4lexmky046Q';

const OFFSCREEN_SIZE = 1024;
const OFFSCREEN_PIXEL_RATIO = 1.5;
const WEB_MERCATOR_MAX_LAT = 1.4844222297453324; // ~85.05112878 deg in rad

function sampleVisibleMercatorSpan(
  cssW: number,
  cssH: number,
  logicalW: number,
  logicalH: number,
  vt: ViewTransform,
  projScale: number,
  projTranslate: [number, number],
  lon0Rad: number,
  lat0Rad: number,
  clipR2: number
): {
  valid: boolean;
  uSamples: number[];
  vMin: number;
  vMax: number;
  centerLatRad: number;
} {
  const sliceScale = Math.max(cssW / logicalW, cssH / logicalH);
  const offsetX = (cssW - logicalW * sliceScale) / 2;
  const offsetY = (cssH - logicalH * sliceScale) / 2;
  const sinPhi0 = Math.sin(lat0Rad);
  const cosPhi0 = Math.cos(lat0Rad);

  const uSamples: number[] = [];
  let vMin = 1;
  let vMax = 0;
  let validCount = 0;

  const STEPS = 14;
  for (let iy = 0; iy <= STEPS; iy++) {
    const sy = (iy / STEPS) * cssH;
    const svgY = (sy - offsetY) / sliceScale;
    const vy = (svgY - vt.y) / vt.k;
    const ny = -(vy - projTranslate[1]) / projScale;
    for (let ix = 0; ix <= STEPS; ix++) {
      const sx = (ix / STEPS) * cssW;
      const svgX = (sx - offsetX) / sliceScale;
      const vx = (svgX - vt.x) / vt.k;
      const nx = (vx - projTranslate[0]) / projScale;
      const rho2 = nx * nx + ny * ny;
      if (rho2 > clipR2) continue;

      const cosC = Math.sqrt(Math.max(0, 1 - rho2));
      const sinPhi = Math.max(-1, Math.min(1, cosC * sinPhi0 + ny * cosPhi0));
      const phi = Math.asin(sinPhi);
      const lambda = lon0Rad + Math.atan2(nx, cosPhi0 * cosC - ny * sinPhi0);

      let u = lambda / (2 * Math.PI) + 0.5;
      u = u - Math.floor(u);
      const phiC = Math.max(-WEB_MERCATOR_MAX_LAT, Math.min(WEB_MERCATOR_MAX_LAT, phi));
      const mercY = Math.log(Math.tan(Math.PI / 4 + phiC / 2));
      const v = Math.max(0.0001, Math.min(0.9999, 0.5 - mercY / (2 * Math.PI)));

      uSamples.push(u);
      if (v < vMin) vMin = v;
      if (v > vMax) vMax = v;
      validCount++;
    }
  }

  let centerLatRad = lat0Rad;
  const cxSvg = (cssW * 0.5 - offsetX) / sliceScale;
  const cySvg = (cssH * 0.5 - offsetY) / sliceScale;
  const cnx = ((cxSvg - vt.x) / vt.k - projTranslate[0]) / projScale;
  const cny = -((cySvg - vt.y) / vt.k - projTranslate[1]) / projScale;
  const cRho2 = cnx * cnx + cny * cny;
  if (cRho2 <= clipR2) {
    const cCosC = Math.sqrt(Math.max(0, 1 - cRho2));
    centerLatRad = Math.asin(Math.max(-1, Math.min(1, cCosC * sinPhi0 + cny * cosPhi0)));
  }

  return {
    valid: validCount > 0,
    uSamples,
    vMin,
    vMax,
    centerLatRad,
  };
}

function computeMinimalUSpan(uSamples: number[]): { uStart: number; uSpan: number } | null {
  if (uSamples.length === 0) return null;
  const sorted = [...uSamples].sort((a, b) => a - b);
  let maxGap = -1;
  let maxGapIdx = 0;
  for (let i = 0; i < sorted.length; i++) {
    const next = i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + 1;
    const gap = next - sorted[i];
    if (gap > maxGap) {
      maxGap = gap;
      maxGapIdx = i;
    }
  }
  const uStart = sorted[(maxGapIdx + 1) % sorted.length];
  let uEnd = sorted[maxGapIdx];
  if (uEnd < uStart) uEnd += 1;
  const uSpan = Math.min(0.98, Math.max(0.0005, uEnd - uStart));
  return { uStart, uSpan };
}

function mercatorToLngLat(u: number, v: number): [number, number] {
  const uWrapped = u - Math.floor(u);
  const lon = (uWrapped - 0.5) * 360;
  const vClamped = Math.max(0.0001, Math.min(0.9999, v));
  const latRad = Math.atan(Math.sinh(Math.PI * (1 - 2 * vClamped)));
  const lat = (latRad * 180) / Math.PI;
  return [lon, lat];
}

function lngLatToMercator(lon: number, lat: number): [number, number] {
  let u = lon / 360 + 0.5;
  u = u - Math.floor(u);
  const phi = (lat * Math.PI) / 180;
  const phiC = Math.max(-WEB_MERCATOR_MAX_LAT, Math.min(WEB_MERCATOR_MAX_LAT, phi));
  const mercY = Math.log(Math.tan(Math.PI / 4 + phiC / 2));
  const v = Math.max(0.0, Math.min(1.0, 0.5 - mercY / (2 * Math.PI)));
  return [u, v];
}

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec4 uAffine; // (sx, ox, sy, oy): nx = frag.x * sx + ox, ny = frag.y * sy + oy
uniform float uSinPhi0;
uniform float uCosPhi0;
uniform float uLon0Rad;
uniform float uClipR2;

uniform sampler2D uGlobalTex;
uniform sampler2D uDetailTex;
uniform vec4 uDetailBounds; // (uMin, uSpan, vMin, vSpan)
uniform float uHasDetail;

const float PI = 3.14159265358979323846;
const float TWO_PI = 6.28318530717958647692;
const float MAX_LAT = 1.4844222297453324;

void main() {
  float nx = gl_FragCoord.x * uAffine.x + uAffine.y;
  float ny = gl_FragCoord.y * uAffine.z + uAffine.w;
  float rho2 = nx * nx + ny * ny;

  vec3 spaceColor = vec3(0.678, 0.753, 0.804); // #ADC0CD outer globe backdrop

  if (rho2 > uClipR2) {
    gl_FragColor = vec4(spaceColor, 1.0);
    return;
  }

  float cosC = sqrt(max(0.0, 1.0 - rho2));
  float sinPhi = clamp(cosC * uSinPhi0 + ny * uCosPhi0, -1.0, 1.0);
  float phi = asin(sinPhi);
  float lambda = uLon0Rad + atan(nx, uCosPhi0 * cosC - ny * uSinPhi0);

  float u = fract(lambda / TWO_PI + 0.5);
  float phiC = clamp(phi, -MAX_LAT, MAX_LAT);
  float mercY = log(tan(0.7853981633974483 + phiC * 0.5));
  float v = clamp(0.5 - mercY / TWO_PI, 0.0001, 0.9999);

  vec3 col = texture2D(uGlobalTex, vec2(u, v)).rgb;

  if (uHasDetail > 0.5) {
    float du = fract(u - uDetailBounds.x);
    float dv = v - uDetailBounds.z;
    if (du >= 0.0 && du <= uDetailBounds.y && dv >= 0.0 && dv <= uDetailBounds.w) {
      vec2 detailUv = vec2(du / uDetailBounds.y, dv / uDetailBounds.w);
      col = texture2D(uDetailTex, detailUv).rgb;
    }
  }

  float rimAlpha = smoothstep(uClipR2, max(0.0, uClipR2 - 0.0032), rho2);
  col = mix(spaceColor, col, rimAlpha);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const OrthographicEsriTileLayer = forwardRef<
  OrthographicEsriTileLayerHandle,
  OrthographicEsriTileLayerProps
>(
  (
    {
      logicalW,
      logicalH,
      projScale,
      projTranslate,
      centerLonDeg = -96,
      centerLatDeg = 52,
      clipAngleDeg = 88,
      transform,
    },
    ref
  ) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const liveTransformRef = useRef<ViewTransform>(transform);
    const propsRef = useRef({
      logicalW,
      logicalH,
      projScale,
      projTranslate,
      centerLonDeg,
      centerLatDeg,
      clipAngleDeg,
    });
    propsRef.current = {
      logicalW,
      logicalH,
      projScale,
      projTranslate,
      centerLonDeg,
      centerLatDeg,
      clipAngleDeg,
    };

    const glStateRef = useRef<{
      gl: WebGLRenderingContext;
      program: WebGLProgram;
      globalTex: WebGLTexture;
      detailTex: WebGLTexture;
      uAffine: WebGLUniformLocation | null;
      uSinPhi0: WebGLUniformLocation | null;
      uCosPhi0: WebGLUniformLocation | null;
      uLon0Rad: WebGLUniformLocation | null;
      uClipR2: WebGLUniformLocation | null;
      uGlobalTex: WebGLUniformLocation | null;
      uDetailTex: WebGLUniformLocation | null;
      uDetailBounds: WebGLUniformLocation | null;
      uHasDetail: WebGLUniformLocation | null;
      detailBounds: [number, number, number, number];
      hasDetail: boolean;
      globalCaptured: boolean;
    } | null>(null);

    const mapRef = useRef<MapLibreMap | null>(null);
    const styleReadyRef = useRef(false);
    const phaseRef = useRef<'boot-global' | 'detail'>('boot-global');
    const detailDirtyRef = useRef(true);
    const detailTargetRef = useRef<{ lon: number; lat: number; zoom: number } | null>(null);
    const drawRafRef = useRef<number | null>(null);
    const syncTimerRef = useRef<number | null>(null);
    const interactingRef = useRef(false);
    const lastEffectInputsRef = useRef<{
      k: number;
      x: number;
      y: number;
      projScale: number;
      tx: number;
      ty: number;
    } | null>(null);

    const drawFrameNow = () => {
      const canvas = canvasRef.current;
      const state = glStateRef.current;
      if (!canvas || !state) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 1400;
      const cssH = canvas.clientHeight || 860;
      const targetW = Math.max(1, Math.round(cssW * dpr));
      const targetH = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const {
        logicalW: lw,
        logicalH: lh,
        projScale: R,
        projTranslate: [tx0, ty0],
        centerLonDeg: lonDeg,
        centerLatDeg: latDeg,
        clipAngleDeg: clipDeg,
      } = propsRef.current;

      const vt = liveTransformRef.current;
      const sliceScale = Math.max(cssW / lw, cssH / lh);
      const offsetX = (cssW - lw * sliceScale) / 2;
      const offsetY = (cssH - lh * sliceScale) / 2;
      const denom = dpr * sliceScale * vt.k * R;

      const sx = 1 / denom;
      const ox = -((offsetX / sliceScale + vt.x) / vt.k + tx0) / R;
      const sy = 1 / denom;
      const oy = -(((cssH - offsetY) / sliceScale - vt.y) / vt.k - ty0) / R;

      const lat0Rad = (latDeg * Math.PI) / 180;
      const lon0Rad = (lonDeg * Math.PI) / 180;
      const sinClip = Math.sin((clipDeg * Math.PI) / 180);
      const clipR2 = sinClip * sinClip;

      const { gl } = state;
      gl.viewport(0, 0, targetW, targetH);
      gl.useProgram(state.program);

      gl.uniform4f(state.uAffine, sx, ox, sy, oy);
      gl.uniform1f(state.uSinPhi0, Math.sin(lat0Rad));
      gl.uniform1f(state.uCosPhi0, Math.cos(lat0Rad));
      gl.uniform1f(state.uLon0Rad, lon0Rad);
      gl.uniform1f(state.uClipR2, clipR2);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, state.globalTex);
      gl.uniform1i(state.uGlobalTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, state.detailTex);
      gl.uniform1i(state.uDetailTex, 1);
      gl.uniform4f(
        state.uDetailBounds,
        state.detailBounds[0],
        state.detailBounds[1],
        state.detailBounds[2],
        state.detailBounds[3]
      );
      gl.uniform1f(state.uHasDetail, state.hasDetail ? 1 : 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const scheduleRedraw = () => {
      if (drawRafRef.current !== null) return;
      drawRafRef.current = window.requestAnimationFrame(() => {
        drawRafRef.current = null;
        drawFrameNow();
      });
    };

    const syncDetailCamera = () => {
      const canvas = canvasRef.current;
      const state = glStateRef.current;
      const map = mapRef.current;
      if (!canvas || !state || !map || !styleReadyRef.current) return;
      if (phaseRef.current !== 'detail') return;

      const cssW = canvas.clientWidth || 1400;
      const cssH = canvas.clientHeight || 860;
      const {
        logicalW: lw,
        logicalH: lh,
        projScale: R,
        projTranslate,
        centerLonDeg: lonDeg,
        centerLatDeg: latDeg,
        clipAngleDeg: clipDeg,
      } = propsRef.current;

      const vt = liveTransformRef.current;
      const lat0Rad = (latDeg * Math.PI) / 180;
      const lon0Rad = (lonDeg * Math.PI) / 180;
      const sinClip = Math.sin((clipDeg * Math.PI) / 180);
      const clipR2 = sinClip * sinClip;

      const vis = sampleVisibleMercatorSpan(
        cssW,
        cssH,
        lw,
        lh,
        vt,
        R,
        projTranslate,
        lon0Rad,
        lat0Rad,
        clipR2
      );
      if (!vis.valid) return;

      const uSpanInfo = computeMinimalUSpan(vis.uSamples);
      if (!uSpanInfo) return;

      const vSpan = Math.max(0.0005, vis.vMax - vis.vMin);
      const reqSpan = Math.min(0.95, Math.max(uSpanInfo.uSpan, vSpan) * 1.22);
      const targetZoom = Math.max(1.2, Math.min(13.5, Math.log2(2 / reqSpan)));
      const renderedSpan = Math.pow(2, 1 - targetZoom);

      const cu = uSpanInfo.uStart + uSpanInfo.uSpan * 0.5;
      const cvRaw = (vis.vMin + vis.vMax) * 0.5;
      const cv = Math.max(
        renderedSpan * 0.5,
        Math.min(1 - renderedSpan * 0.5, cvRaw)
      );
      const [cLon, cLat] = mercatorToLngLat(cu, cv);

      const prev = detailTargetRef.current;
      if (prev) {
        const [pu, pv] = lngLatToMercator(prev.lon, prev.lat);
        const [nu, nv] = lngLatToMercator(cLon, cLat);
        const du = Math.min(Math.abs(nu - pu), 1 - Math.abs(nu - pu));
        const dv = Math.abs(nv - pv);
        const dz = Math.abs(targetZoom - prev.zoom);
        if (dz < 0.22 && du < renderedSpan * 0.08 && dv < renderedSpan * 0.08) {
          return;
        }
      }

      detailTargetRef.current = { lon: cLon, lat: cLat, zoom: targetZoom };
      detailDirtyRef.current = true;
      map.jumpTo({ center: [cLon, cLat], zoom: targetZoom, bearing: 0, pitch: 0 });
    };

    const scheduleDetailSync = (delayMs = 90) => {
      if (interactingRef.current) return;
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
      syncTimerRef.current = window.setTimeout(() => {
        syncTimerRef.current = null;
        if (!interactingRef.current) {
          syncDetailCamera();
        }
      }, delayMs);
    };

    useImperativeHandle(
      ref,
      () => ({
        redraw: (nextTransform: ViewTransform, interacting = false) => {
          liveTransformRef.current = nextTransform;
          interactingRef.current = interacting;
          scheduleRedraw();
          if (interacting) {
            if (syncTimerRef.current !== null) {
              window.clearTimeout(syncTimerRef.current);
              syncTimerRef.current = null;
            }
          } else {
            scheduleDetailSync();
          }
        },
        endInteraction: () => {
          interactingRef.current = false;
          if (syncTimerRef.current !== null) {
            window.clearTimeout(syncTimerRef.current);
            syncTimerRef.current = null;
          }
          scheduleRedraw();
          syncDetailCamera();
        },
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      []
    );

    // Initialize WebGL1 shader pipeline & offscreen MapLibre GL MapTiler renderer
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
      });
      if (!gl) return;

      const compile = (type: number, src: string) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      };

      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return;
      const program = gl.createProgram();
      if (!program) return;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
      const aPos = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const createTex = (fallbackRgba: [number, number, number, number]) => {
        const t = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          1,
          1,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          new Uint8Array(fallbackRgba)
        );
        return t;
      };

      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

      const globalTex = createTex([170, 198, 238, 255]);
      const detailTex = createTex([170, 198, 238, 255]);

      glStateRef.current = {
        gl,
        program,
        globalTex,
        detailTex,
        uAffine: gl.getUniformLocation(program, 'uAffine'),
        uSinPhi0: gl.getUniformLocation(program, 'uSinPhi0'),
        uCosPhi0: gl.getUniformLocation(program, 'uCosPhi0'),
        uLon0Rad: gl.getUniformLocation(program, 'uLon0Rad'),
        uClipR2: gl.getUniformLocation(program, 'uClipR2'),
        uGlobalTex: gl.getUniformLocation(program, 'uGlobalTex'),
        uDetailTex: gl.getUniformLocation(program, 'uDetailTex'),
        uDetailBounds: gl.getUniformLocation(program, 'uDetailBounds'),
        uHasDetail: gl.getUniformLocation(program, 'uHasDetail'),
        detailBounds: [0, 1, 0, 1],
        hasDetail: false,
        globalCaptured: false,
      };

      // Reset lifecycle refs cleanly on mount/remount
      styleReadyRef.current = false;
      phaseRef.current = 'boot-global';
      detailDirtyRef.current = true;
      detailTargetRef.current = null;

      // Hidden offscreen container for MapLibre GL rendering MapTiler Turtle Island
      const offscreenDiv = document.createElement('div');
      offscreenDiv.setAttribute('aria-hidden', 'true');
      offscreenDiv.style.position = 'fixed';
      offscreenDiv.style.left = '-12000px';
      offscreenDiv.style.top = '0px';
      offscreenDiv.style.width = `${OFFSCREEN_SIZE}px`;
      offscreenDiv.style.height = `${OFFSCREEN_SIZE}px`;
      offscreenDiv.style.opacity = '0';
      offscreenDiv.style.pointerEvents = 'none';
      offscreenDiv.style.overflow = 'hidden';
      document.body.appendChild(offscreenDiv);

      const map = new MapLibreMap({
        container: offscreenDiv,
        style: MAPTILER_STYLE_URL,
        center: [0, 0],
        zoom: 1,
        pitch: 0,
        bearing: 0,
        interactive: false,
        attributionControl: false,
        fadeDuration: 0,
        pixelRatio: OFFSCREEN_PIXEL_RATIO,
        canvasContextAttributes: {
          preserveDrawingBuffer: true,
          antialias: false,
        },
      });
      mapRef.current = map;

      let lastProgressiveUpload = 0;
      let bootFallbackTimer: number | null = null;

      const isSourceLoadedSafely = (sourceId: string): boolean => {
        try {
          if (!map.getSource(sourceId)) return false;
          return Boolean(map.isSourceLoaded(sourceId));
        } catch {
          return false;
        }
      };

      const clearBootFallback = () => {
        if (bootFallbackTimer !== null) {
          window.clearTimeout(bootFallbackTimer);
          bootFallbackTimer = null;
        }
      };

      const captureFrameFromMap = (
        requireFullyLoaded: boolean,
        allowFallback = false,
        settleOnIdle = false
      ) => {
        const st = glStateRef.current;
        if (!st || !styleReadyRef.current) return;

        const mapCanvas = map.getCanvas();
        if (!mapCanvas || !mapCanvas.width || !mapCanvas.height) return;

        const baseLoaded = isSourceLoadedSafely('maptiler_planet_v4');
        const demLoaded = isSourceLoadedSafely('terrain-rgb');
        const coreLoaded = baseLoaded && demLoaded;
        const fullyLoaded = map.loaded() && baseLoaded;

        if (phaseRef.current === 'boot-global') {
          if (Math.abs(map.getZoom() - 1) > 0.05) return;
          if (requireFullyLoaded && !fullyLoaded) return;
          if (!allowFallback && !baseLoaded) return;

          clearBootFallback();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, st.globalTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mapCanvas);
          st.globalCaptured = true;
          phaseRef.current = 'detail';
          detailDirtyRef.current = true;
          scheduleRedraw();
          syncDetailCamera();
          return;
        }

        if (!detailDirtyRef.current) return;
        if (requireFullyLoaded && !fullyLoaded) return;
        if (!allowFallback && !baseLoaded && st.hasDetail) return;

        const c = map.getCenter();
        const z = map.getZoom();
        const span = Math.pow(2, 1 - z);
        const [cu, cv] = lngLatToMercator(c.lng, c.lat);
        const uMinRaw = cu - span * 0.5;
        const uMin = uMinRaw - Math.floor(uMinRaw);
        const vMin = Math.max(0.0, Math.min(1.0 - span, cv - span * 0.5));

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, st.detailTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mapCanvas);
        st.detailBounds = [uMin, span, vMin, span];
        st.hasDetail = true;
        if (fullyLoaded || (settleOnIdle && coreLoaded)) {
          detailDirtyRef.current = false;
        }
        scheduleRedraw();
      };

      map.on('style.load', () => {
        styleReadyRef.current = true;
        try {
          if (map.getProjection?.()?.type !== 'mercator') {
            map.setProjection({ type: 'mercator' });
          }
        } catch {
          // ignore if already mercator
        }
        try {
          if (map.getLayer('Hillshade')) {
            map.setLayerZoomRange('Hillshade', 0, 24);
            map.setPaintProperty('Hillshade', 'hillshade-exaggeration', [
              'interpolate',
              ['linear'],
              ['zoom'],
              1,
              0.24,
              3,
              0.32,
              6,
              0.4,
              14,
              0.35,
              18,
              0.25,
            ]);
          }
        } catch {
          // ignore if style layer signature changes
        }
        map.jumpTo({ center: [0, 0], zoom: 1, bearing: 0, pitch: 0 });
        clearBootFallback();
        bootFallbackTimer = window.setTimeout(() => {
          bootFallbackTimer = null;
          if (phaseRef.current === 'boot-global') {
            captureFrameFromMap(false, true);
          }
        }, 4500);
      });

      map.on('load', () => {
        if (!interactingRef.current && phaseRef.current === 'boot-global') {
          captureFrameFromMap(false);
        }
      });

      map.on('sourcedata', (ev) => {
        if (phaseRef.current === 'detail' && (ev.isSourceLoaded || Boolean(ev.tile))) {
          detailDirtyRef.current = true;
        }
      });

      map.on('styledata', () => {
        if (phaseRef.current === 'detail') {
          detailDirtyRef.current = true;
        }
      });

      map.on('idle', () => {
        if (!interactingRef.current) {
          captureFrameFromMap(false, false, true);
        }
      });

      map.on('render', () => {
        if (!styleReadyRef.current || interactingRef.current) return;
        const now = performance.now();
        const baseLoaded = isSourceLoadedSafely('maptiler_planet_v4');
        if (phaseRef.current === 'boot-global') {
          if (map.loaded() && baseLoaded) {
            captureFrameFromMap(true);
            lastProgressiveUpload = now;
          }
          return;
        }
        if (!detailDirtyRef.current) return;
        if (map.loaded() && baseLoaded) {
          captureFrameFromMap(true);
          lastProgressiveUpload = now;
        } else if (now - lastProgressiveUpload > 280 && baseLoaded) {
          captureFrameFromMap(false);
          lastProgressiveUpload = now;
        }
      });

      map.on('error', (ev) => {
        const rawErr = ev?.error as unknown;
        if (!rawErr) return;
        const errObj = rawErr as { message?: string; status?: number };
        if (errObj.status === 204) return;
        const msg = typeof rawErr === 'string' ? rawErr : errObj.message || '';
        if (msg.includes('204') || msg.includes('AbortError')) return;
        console.warn('[Turtle Island MapLibre]', msg || rawErr);
      });

      drawFrameNow();

      const ro = new ResizeObserver(() => {
        scheduleRedraw();
        scheduleDetailSync();
      });
      ro.observe(canvas);

      return () => {
        ro.disconnect();
        clearBootFallback();
        if (drawRafRef.current !== null) {
          window.cancelAnimationFrame(drawRafRef.current);
          drawRafRef.current = null;
        }
        if (syncTimerRef.current !== null) {
          window.clearTimeout(syncTimerRef.current);
          syncTimerRef.current = null;
        }
        styleReadyRef.current = false;
        mapRef.current = null;
        try {
          map.remove();
        } catch {
          // ignore
        }
        offscreenDiv.remove();
        gl.deleteTexture(globalTex);
        gl.deleteTexture(detailTex);
        if (buf) gl.deleteBuffer(buf);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        glStateRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      const prev = lastEffectInputsRef.current;
      const projChanged =
        !prev ||
        prev.projScale !== projScale ||
        prev.tx !== projTranslate[0] ||
        prev.ty !== projTranslate[1] ||
        (prev as { lon?: number }).lon !== centerLonDeg ||
        (prev as { lat?: number }).lat !== centerLatDeg;
      const live = liveTransformRef.current;
      const tfAlreadyApplied =
        live.k === transform.k && live.x === transform.x && live.y === transform.y;

      lastEffectInputsRef.current = {
        k: transform.k,
        x: transform.x,
        y: transform.y,
        projScale,
        tx: projTranslate[0],
        ty: projTranslate[1],
        lon: centerLonDeg,
        lat: centerLatDeg,
      } as typeof prev & { lon?: number; lat?: number };

      if (!projChanged && tfAlreadyApplied) {
        return;
      }

      if (projChanged && glStateRef.current) {
        // Clear Canada detail patch when rotating far from previous view so the base global texture shines cleanly
        glStateRef.current.hasDetail = false;
        detailDirtyRef.current = true;
      }

      liveTransformRef.current = transform;
      scheduleRedraw();
      if (!interactingRef.current) {
        scheduleDetailSync();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [transform.k, transform.x, transform.y, projScale, projTranslate[0], projTranslate[1], centerLonDeg, centerLatDeg]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none block"
      />
    );
  }
);
