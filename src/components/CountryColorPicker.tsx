import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Loader2, Pipette, RotateCcw, Undo2 } from 'lucide-react';
import { normalizeHex } from '../services/colorStore';

interface HSV {
  h: number; // 0..360
  s: number; // 0..100
  v: number; // 0..100
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const vv = Math.max(0, Math.min(100, v)) / 100;
  const c = vv * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = vv - c;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hh < 60) [r1, g1, b1] = [c, x, 0];
  else if (hh < 120) [r1, g1, b1] = [x, c, 0];
  else if (hh < 180) [r1, g1, b1] = [0, c, x];
  else if (hh < 240) [r1, g1, b1] = [0, x, c];
  else if (hh < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return [
    Math.round((r1 + m) * 255),
    Math.round((g1 + m) * 255),
    Math.round((b1 + m) * 255),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function hsvToHex(hsv: HSV): string {
  const [r, g, b] = hsvToRgb(hsv.h, hsv.s, hsv.v);
  return rgbToHex(r, g, b);
}

function hexToHsv(rawHex: string, fallbackHue = 0): HSV {
  const norm = normalizeHex(rawHex) ?? '#888888';
  const r = parseInt(norm.slice(1, 3), 16) / 255;
  const g = parseInt(norm.slice(3, 5), 16) / 255;
  const b = parseInt(norm.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = fallbackHue;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h, s, v };
}

interface CountryColorPickerProps {
  colorKey: string;
  savedColor: string;
  builtInColor: string;
  savedHistory: string[];
  recentColors: string[];
  onPreviewColor: (hex: string | null) => void;
  onConfirmSave: (hex: string) => Promise<void>;
}

const WHEEL_SIZE = 136;

interface EyeDropperLike {
  open: () => Promise<{ sRGBHex: string }>;
}

function parseCssColorToHex(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const t = raw.trim();
  if (!t || t === 'none' || t === 'transparent') return null;
  if (t.startsWith('#')) return normalizeHex(t);
  const m = t.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
  if (!m) return null;
  if (m[4] !== undefined && parseFloat(m[4]) <= 0.01) return null;
  return rgbToHex(Number(m[1]), Number(m[2]), Number(m[3]));
}

function sampleElementColor(target: EventTarget | null): string | null {
  let el = target instanceof Element ? target : null;
  while (el) {
    const cs = window.getComputedStyle(el);
    const hit =
      parseCssColorToHex(el.getAttribute('fill')) ??
      parseCssColorToHex(cs.fill) ??
      parseCssColorToHex(cs.backgroundColor);
    if (hit) return hit;
    el = el.parentElement;
  }
  return null;
}

export function CountryColorPicker({
  colorKey,
  savedColor,
  builtInColor,
  savedHistory,
  recentColors,
  onPreviewColor,
  onConfirmSave,
}: CountryColorPickerProps) {
  const normalizedSaved = normalizeHex(savedColor) ?? savedColor.toUpperCase();
  const normalizedBuiltIn = normalizeHex(builtInColor) ?? builtInColor.toUpperCase();

  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(normalizedSaved));
  const [hexInput, setHexInput] = useState<string>(normalizedSaved);
  const [undoStack, setUndoStack] = useState<string[]>([]);
    const [pickingFromPage, setPickingFromPage] = useState(false);

  const handleEyedropper = async () => {
    setSaveError(null);
    const Ctor = (window as unknown as { EyeDropper?: new () => EyeDropperLike }).EyeDropper;
    if (Ctor) {
      try {
        const res = await new Ctor().open();
        if (res?.sRGBHex) handlePickSwatch(res.sRGBHex);
        return;
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }
    setPickingFromPage((prev) => !prev);
  };

  useEffect(() => {
    if (!pickingFromPage) return;
    const prevCursor = document.body.style.cursor;
    document.body.style.cursor = 'crosshair';
    const onClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const sampled = sampleElementColor(e.target);
      if (sampled) handlePickSwatch(sampled);
      setPickingFromPage(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickingFromPage(false);
    };
    window.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.body.style.cursor = prevCursor;
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [pickingFromPage]);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [popoverPos, setPopoverPos] = useState<{ left: number; top: number } | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const wheelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wheelDraggingRef = useRef(false);
  const dragStartHexRef = useRef<string | null>(null);
  const onPreviewRef = useRef(onPreviewColor);
  onPreviewRef.current = onPreviewColor;

  const activeHex = useMemo(() => hsvToHex(hsv), [hsv]);

  // Reset picker & discard unsaved preview whenever the selected country/sub changes
  useEffect(() => {
    setOpen(false);
    setHsv(hexToHsv(normalizedSaved));
    setHexInput(normalizedSaved);
    setUndoStack([]);
    setSaveError(null);
    onPreviewRef.current(null);
  }, [colorKey, normalizedSaved]);

  // Ensure closing or collapsing the parent hovercard also discards any unsaved preview
  useEffect(() => {
    return () => {
      onPreviewRef.current(null);
    };
  }, []);

  const buildInitialUndoTrail = useCallback(() => {
    const cleanHist = savedHistory
      .map((c) => normalizeHex(c))
      .filter((c): c is string => Boolean(c));
    if (cleanHist.length > 0) {
      if (cleanHist[cleanHist.length - 1] === normalizedSaved) {
        return cleanHist.slice(0, -1);
      }
      return cleanHist;
    }
    if (normalizedSaved !== normalizedBuiltIn) {
      return [normalizedBuiltIn];
    }
    return [];
  }, [savedHistory, normalizedSaved, normalizedBuiltIn]);

  const closeWithoutSaving = useCallback(() => {
    setOpen(false);
    setHsv(hexToHsv(normalizedSaved));
    setHexInput(normalizedSaved);
    setUndoStack([]);
    setSaveError(null);
    onPreviewRef.current(null);
  }, [normalizedSaved]);

  const handleToggleOpen = () => {
    if (open) {
      closeWithoutSaving();
      return;
    }
    setHsv(hexToHsv(normalizedSaved));
    setHexInput(normalizedSaved);
    setUndoStack(buildInitialUndoTrail());
    setSaveError(null);
    setOpen(true);
  };

  const updatePopoverPosition = useCallback(() => {
    const triggerEl = rootRef.current;
    if (!triggerEl) return;
    const rect = triggerEl.getBoundingClientRect();
    const width = 224;
    const measuredHeight = popoverRef.current?.offsetHeight ?? 286;
    const left = Math.min(
      Math.max(8, rect.right - width),
      Math.max(8, window.innerWidth - width - 8)
    );
    const spaceAbove = rect.top - 8;
    const top =
      spaceAbove >= measuredHeight
        ? rect.top - measuredHeight - 8
        : Math.min(
            Math.max(8, window.innerHeight - measuredHeight - 8),
            rect.bottom + 8
          );
    setPopoverPos({ left, top });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPopoverPos(null);
      return;
    }
    updatePopoverPosition();
    window.addEventListener('resize', updatePopoverPosition);
    window.addEventListener('scroll', updatePopoverPosition, true);
    return () => {
      window.removeEventListener('resize', updatePopoverPosition);
      window.removeEventListener('scroll', updatePopoverPosition, true);
    };
  }, [open, updatePopoverPosition, recentColors.length, saveError]);

  // Close & discard when clicking outside or pressing Escape
  useEffect(() => {
    if (!open || pickingFromPage) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        closeWithoutSaving();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWithoutSaving();
    };
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, closeWithoutSaving]);

  // Draw the circular hue-saturation colour wheel whenever open or Value changes
  useEffect(() => {
    if (!open) return;
    const canvas = wheelCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = WHEEL_SIZE;
    const radius = size / 2;
    const img = ctx.createImageData(size, size);
    const data = img.data;

    for (let y = 0; y < size; y++) {
      const dy = y - radius + 0.5;
      for (let x = 0; x < size; x++) {
        const dx = x - radius + 0.5;
        const dist = Math.hypot(dx, dy);
        const idx = (y * size + x) * 4;
        if (dist <= radius) {
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          const hue = (angle + 360) % 360;
          const sat = Math.min(100, (dist / radius) * 100);
          const [r, g, b] = hsvToRgb(hue, sat, hsv.v);
          const edgeAlpha = dist > radius - 1.2 ? Math.max(0, (radius - dist) / 1.2) : 1;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = Math.round(edgeAlpha * 255);
        } else {
          data[idx + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [open, hsv.v]);

  const pushUndoHex = useCallback((hexToPush: string) => {
    const norm = normalizeHex(hexToPush);
    if (!norm) return;
    setUndoStack((prev) => {
      if (prev[prev.length - 1] === norm) return prev;
      return [...prev, norm];
    });
  }, []);

  const applyHsvChange = useCallback(
    (nextHsv: HSV, recordImmediateUndo = false) => {
      const prevHex = hsvToHex(hsv);
      const nextHex = hsvToHex(nextHsv);
      if (recordImmediateUndo && prevHex !== nextHex) {
        pushUndoHex(prevHex);
      }
      setHsv(nextHsv);
      setHexInput(nextHex);
      setSaveError(null);
      onPreviewRef.current(nextHex);
    },
    [hsv, pushUndoHex]
  );

  const beginGesture = useCallback(() => {
    if (dragStartHexRef.current === null) {
      dragStartHexRef.current = hsvToHex(hsv);
    }
  }, [hsv]);

  const endGesture = useCallback(() => {
    const startHex = dragStartHexRef.current;
    dragStartHexRef.current = null;
    if (startHex) {
      const currentHex = hsvToHex(hsv);
      if (startHex !== currentHex) {
        pushUndoHex(startHex);
      }
    }
  }, [hsv, pushUndoHex]);

  const updateWheelFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = wheelCanvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const radius = rect.width / 2;
      const dx = clientX - (rect.left + radius);
      const dy = clientY - (rect.top + radius);
      const dist = Math.min(radius, Math.hypot(dx, dy));
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const h = (angle + 360) % 360;
      const s = (dist / radius) * 100;
      setHsv((prev) => {
        const next = { ...prev, h, s };
        const nextHex = hsvToHex(next);
        setHexInput(nextHex);
        onPreviewRef.current(nextHex);
        return next;
      });
      setSaveError(null);
    },
    []
  );

  const handleHexInputChange = (val: string) => {
    const sanitized = val.startsWith('#') ? `#${val.slice(1).replace(/[^0-9a-fA-F]/g, '').slice(0, 6)}` : `#${val.replace(/[^0-9a-fA-F]/g, '').slice(0, 6)}`;
    setHexInput(sanitized.toUpperCase());
    const parsed = normalizeHex(sanitized);
    if (parsed && parsed !== activeHex) {
      pushUndoHex(activeHex);
      setHsv((prev) => hexToHsv(parsed, prev.h));
      setSaveError(null);
      onPreviewRef.current(parsed);
    }
  };

  const handlePickSwatch = (swatchHex: string) => {
    const norm = normalizeHex(swatchHex);
    if (!norm || norm === activeHex) return;
    pushUndoHex(activeHex);
    setHsv((prev) => hexToHsv(norm, prev.h));
    setHexInput(norm);
    setSaveError(null);
    onPreviewRef.current(norm);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prevHex = undoStack[undoStack.length - 1];
    setUndoStack((stk) => stk.slice(0, -1));
    setHsv((curr) => hexToHsv(prevHex, curr.h));
    setHexInput(prevHex);
    setSaveError(null);
    onPreviewRef.current(prevHex);
  };

  const handleRevert = () => {
    if (activeHex === normalizedBuiltIn) return;
    pushUndoHex(activeHex);
    setHsv((curr) => hexToHsv(normalizedBuiltIn, curr.h));
    setHexInput(normalizedBuiltIn);
    setSaveError(null);
    onPreviewRef.current(normalizedBuiltIn);
  };

  const handleConfirm = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await onConfirmSave(activeHex);
      setOpen(false);
      setUndoStack([]);
      onPreviewRef.current(null);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save colour.');
    } finally {
      setSaving(false);
    }
  };

  // Crosshair coordinates on the colour wheel
  const wheelRadius = WHEEL_SIZE / 2;
  const rad = (hsv.h * Math.PI) / 180;
  const rPx = (hsv.s / 100) * (wheelRadius - 2);
  const knobX = wheelRadius + Math.cos(rad) * rPx;
  const knobY = wheelRadius + Math.sin(rad) * rPx;

  const [fullRgbR, fullRgbG, fullRgbB] = hsvToRgb(hsv.h, hsv.s, 100);
  const fullBrightCss = `rgb(${fullRgbR}, ${fullRgbG}, ${fullRgbB})`;
  const [satRgbR, satRgbG, satRgbB] = hsvToRgb(hsv.h, 100, hsv.v);
  const fullSatCss = `rgb(${satRgbR}, ${satRgbG}, ${satRgbB})`;
  const grayAtV = Math.round((hsv.v / 100) * 255);
  const grayCss = `rgb(${grayAtV}, ${grayAtV}, ${grayAtV})`;

  const displayedSwatch = open ? activeHex : normalizedSaved;

  return (
    <div
      ref={rootRef}
      className="relative inline-flex items-center"
      data-popup-selectable
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Icon-only colour swatch square trigger */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleToggleOpen();
        }}
        aria-label="Customize country colour"
        aria-expanded={open}
        title="Customize country colour"
        style={{ backgroundColor: displayedSwatch }}
        className="w-4 h-4 rounded-xs border border-white/85 ring-1 ring-black/30 shadow-2xs hover:scale-110 transition-transform cursor-pointer shrink-0"
      />

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Country colour picker"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            style={
              popoverPos
                ? { left: `${popoverPos.left}px`, top: `${popoverPos.top}px` }
                : { left: '-9999px', top: '-9999px' }
            }
            className="fixed w-[224px] rounded border border-[#B8AD9D] bg-[#FAF8F4] text-[#1A1816] shadow-xl p-2.5 z-[9999] space-y-2.5 select-none cursor-default"
          >
          {/* Circular Colour Wheel */}
          <div className="flex justify-center">
            <div className="relative" style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
              <canvas
                ref={wheelCanvasRef}
                width={WHEEL_SIZE}
                height={WHEEL_SIZE}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  wheelDraggingRef.current = true;
                  beginGesture();
                  updateWheelFromClient(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (!wheelDraggingRef.current) return;
                  updateWheelFromClient(e.clientX, e.clientY);
                }}
                onPointerUp={(e) => {
                  if (!wheelDraggingRef.current) return;
                  wheelDraggingRef.current = false;
                  try {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                  } catch {
                    // ignore
                  }
                  endGesture();
                }}
                onPointerCancel={() => {
                  wheelDraggingRef.current = false;
                  endGesture();
                }}
                className="block rounded-full cursor-crosshair touch-none shadow-inner ring-1 ring-[#C9BFAF]"
              />
              <span
                aria-hidden="true"
                style={{
                  left: `${knobX}px`,
                  top: `${knobY}px`,
                  backgroundColor: activeHex,
                }}
                className="pointer-events-none absolute w-3.5 h-3.5 -ml-[7px] -mt-[7px] rounded-full border-2 border-white ring-1 ring-black/45 shadow-sm"
              />
            </div>
          </div>

          {/* Clean Saturation & Brightness Sliders */}
          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(hsv.s)}
              aria-label="Saturation"
              onPointerDown={beginGesture}
              onPointerUp={endGesture}
              onPointerCancel={endGesture}
              onChange={(e) =>
                applyHsvChange({ ...hsv, s: Number(e.target.value) }, false)
              }
              style={{
                background: `linear-gradient(to right, ${grayCss}, ${fullSatCss})`,
              }}
              className="w-full h-2 rounded-xs appearance-none cursor-pointer border border-[#C9BFAF] accent-[#1A1816]"
            />
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(hsv.v)}
              aria-label="Brightness"
              onPointerDown={beginGesture}
              onPointerUp={endGesture}
              onPointerCancel={endGesture}
              onChange={(e) =>
                applyHsvChange({ ...hsv, v: Number(e.target.value) }, false)
              }
              style={{
                background: `linear-gradient(to right, #000000, ${fullBrightCss})`,
              }}
              className="w-full h-2 rounded-xs appearance-none cursor-pointer border border-[#C9BFAF] accent-[#1A1816]"
            />
          </div>

          {/* Hex Input */}
          <div className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              style={{ backgroundColor: activeHex }}
              className="w-6 h-6 rounded-xs border border-[#B8AD9D] shrink-0"
            />
            <input
              type="text"
              value={hexInput}
              onChange={(e) => handleHexInputChange(e.target.value)}
              onBlur={() => setHexInput(activeHex)}
              maxLength={7}
              spellCheck={false}
              aria-label="Hex colour code"
              className="w-full h-6 px-2 rounded-xs border border-[#C9BFAF] bg-white font-mono text-[11.5px] text-[#1A1816] uppercase focus:outline-none focus:border-[#4B2E6B]"
            />
            <button
  type="button"
  onClick={() => void handleEyedropper()}
  disabled={saving}
  aria-label="Sample colour from page"
  aria-pressed={pickingFromPage}
  title="Sample colour from page"
  className="w-6 h-6 rounded-xs border border-[#C9BFAF] bg-white hover:bg-[#EFEAE1] inline-flex items-center justify-center shrink-0 cursor-pointer text-[#1A1816]"
>
  <Pipette className="w-3.5 h-3.5" aria-hidden="true" />
</button>
          </div>

          {/* Recently Used Swatches */}
          {recentColors.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 pt-0.5">
              {recentColors.slice(0, 8).map((rc) => (
                <button
                  key={rc}
                  type="button"
                  onClick={() => handlePickSwatch(rc)}
                  aria-label={`Use recent colour ${rc}`}
                  title={rc}
                  style={{ backgroundColor: rc }}
                  className={`w-4 h-4 rounded-xs border cursor-pointer transition-transform hover:scale-110 ${
                    activeHex === rc
                      ? 'border-[#1A1816] ring-1 ring-[#1A1816]'
                      : 'border-black/20'
                  }`}
                />
              ))}
            </div>
          )}

          {saveError && (
            <p className="text-[10px] text-[#A61C1C] leading-snug">{saveError}</p>
          )}

          {/* Icon-only Action Row: Undo | Revert to Built-in | Confirm Save */}
          <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#E5DDD0]">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0 || saving}
                aria-label="Undo colour"
                title="Undo colour"
                className="w-7 h-7 rounded-xs border border-[#C9BFAF] bg-white hover:bg-[#EFEAE1] disabled:opacity-35 inline-flex items-center justify-center text-[#1A1816] cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleRevert}
                disabled={activeHex === normalizedBuiltIn || saving}
                aria-label="Revert to built-in colour"
                title="Revert to built-in colour"
                className="w-7 h-7 rounded-xs border border-[#C9BFAF] bg-white hover:bg-[#EFEAE1] disabled:opacity-35 inline-flex items-center justify-center text-[#1A1816] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleConfirm()}
              disabled={saving}
              aria-label="Confirm and save colour"
              title="Confirm and save colour"
              className="w-7 h-7 rounded-xs bg-[#4B2E6B] hover:bg-[#321C4A] disabled:opacity-50 inline-flex items-center justify-center text-[#FAF8F4] cursor-pointer"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
          </div>,
          document.body
        )}
    </div>
  );
}
