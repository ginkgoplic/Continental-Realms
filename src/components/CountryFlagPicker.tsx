import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Flag,
  Loader2,
  Maximize2,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useFlagOverrides } from '../contexts/FlagOverridesContext';
import { processUploadedFlagFile } from '../services/flagStore';
import { FlagLightboxModal, VERIFIED_FLAG_URLS } from './CountryFlag';
import type { OfficialFlagId } from '../types';

interface CountryFlagPickerProps {
  flagKey: string;
  label: string;
  builtInFlags: { id: OfficialFlagId; label: string }[];
  buttonTone?: 'popup' | 'hero' | 'light';
}

export function CountryFlagPicker({
  flagKey,
  label,
  builtInFlags,
  buttonTone = 'popup',
}: CountryFlagPickerProps) {
  const { getFlagOverride, saveFlagOverride } = useFlagOverrides();
  const override = getFlagOverride(flagKey);

  const [open, setOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [popoverPos, setPopoverPos] = useState<{ left: number; top: number } | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const primaryBuiltIn = builtInFlags.find((f) => VERIFIED_FLAG_URLS[f.id]);
  const builtInUrl = primaryBuiltIn ? VERIFIED_FLAG_URLS[primaryBuiltIn.id] : undefined;
  const hasBuiltIn = Boolean(builtInUrl);

  const isRemoved = Boolean(override?.removed);
  const customUrl = !isRemoved ? override?.url : undefined;
  const activePreviewUrl = customUrl ?? (!isRemoved ? builtInUrl : undefined);
  const activeIsRotated = Boolean(!customUrl && primaryBuiltIn?.id === 'mikmaq');
  const isModified = Boolean(override?.removed || override?.url);

  useEffect(() => {
    setOpen(false);
    setError(null);
    setUrlInput(override?.url && !override.url.startsWith('data:') ? override.url : '');
  }, [flagKey, override?.url]);

  const updatePopoverPosition = useCallback(() => {
    const triggerEl = rootRef.current;
    if (!triggerEl) return;
    const rect = triggerEl.getBoundingClientRect();
    const width = 248;
    const measuredHeight = popoverRef.current?.offsetHeight ?? 250;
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
  }, [open, updatePopoverPosition, error, isRemoved, activePreviewUrl]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setOpen(false);
        setError(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setError(null);
      }
    };
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSaving(true);
    setError(null);
    try {
      const processed = await processUploadedFlagFile(file);
      await saveFlagOverride(flagKey, {
        url: processed.url,
        label,
        bg: processed.bg,
        isLight: processed.isLight,
      });
      setUrlInput('');
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload flag.');
    } finally {
      setSaving(false);
    }
  };

  const handleApplyUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = urlInput.trim();
    if (!cleaned) return;
    setSaving(true);
    setError(null);
    try {
      await saveFlagOverride(flagKey, {
        url: cleaned,
        label,
        bg: '#FAF8F4',
        isLight: true,
      });
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save flag URL.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFlag = async () => {
    setSaving(true);
    setError(null);
    try {
      if (!hasBuiltIn) {
        // No built-in flag underneath, so restoring null leaves zero flag cleanly
        await saveFlagOverride(flagKey, null);
      } else {
        await saveFlagOverride(flagKey, { removed: true });
      }
      setUrlInput('');
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove flag.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreDefault = async () => {
    setSaving(true);
    setError(null);
    try {
      await saveFlagOverride(flagKey, null);
      setUrlInput('');
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to restore built-in flag.');
    } finally {
      setSaving(false);
    }
  };

  const triggerClass =
    buttonTone === 'hero'
      ? 'inline-flex items-center justify-center w-7 h-7 rounded bg-black/45 hover:bg-black/65 text-[#FAF8F4] border border-white/30 backdrop-blur-xs cursor-pointer transition-colors shrink-0'
      : buttonTone === 'light'
      ? 'inline-flex items-center justify-center w-7 h-7 rounded border border-[#C9BFAF] bg-white hover:bg-[#EFEAE1] text-[#1A1816] cursor-pointer transition-colors shrink-0'
      : 'p-0.5 rounded-xs hover:opacity-80 cursor-pointer shrink-0';

  return (
    <div
      ref={rootRef}
      className="relative inline-flex items-center"
      data-popup-selectable
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setError(null);
          setOpen((v) => !v);
        }}
        aria-label={activePreviewUrl ? 'Manage flag (upload, change, remove)' : 'Upload flag'}
        aria-expanded={open}
        title={activePreviewUrl ? 'Manage flag (upload, change, remove)' : 'Upload flag'}
        className={triggerClass}
      >
        <Flag className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handleUploadFile(e)}
        className="hidden"
      />

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Manage flag"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            style={
              popoverPos
                ? { left: `${popoverPos.left}px`, top: `${popoverPos.top}px` }
                : { left: '-9999px', top: '-9999px' }
            }
            className="fixed w-[248px] rounded border border-[#B8AD9D] bg-[#FAF8F4] text-[#1A1816] shadow-xl p-2.5 z-[9999] space-y-2.5 select-none cursor-default"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#1A1816] truncate">
                Flag · {label}
              </span>
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#4B2E6B] shrink-0" />}
            </div>

            {activePreviewUrl ? (
              <div className="relative rounded border border-[#D6CCBC] bg-[#EFEAE1] overflow-hidden flex items-center justify-center h-24">
                <img
                  src={activePreviewUrl}
                  alt={`Current flag of ${label}`}
                  referrerPolicy="no-referrer"
                  className={
                    activeIsRotated
                      ? '-rotate-90 max-w-none h-[120%] w-auto object-contain'
                      : 'max-w-full max-h-full object-contain'
                  }
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  title="Enlarge flag"
                  aria-label="Enlarge flag"
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded bg-[#141210]/70 hover:bg-[#141210] text-white inline-flex items-center justify-center cursor-pointer"
                >
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="rounded border border-dashed border-[#C9BFAF] bg-[#F4EFE6] px-3 py-4 text-center text-[11px] text-[#6A6158]">
                {isRemoved ? 'Flag hidden / removed' : 'No custom flag set'}
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 h-7 px-2.5 rounded-xs bg-[#4B2E6B] hover:bg-[#321C4A] disabled:opacity-50 text-[#FAF8F4] text-[11px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3 h-3" aria-hidden="true" />
                <span>{activePreviewUrl ? 'Change' : 'Upload'}</span>
              </button>

              {activePreviewUrl && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleRemoveFlag()}
                  title="Remove flag"
                  aria-label="Remove flag"
                  className="h-7 px-2 rounded-xs border border-[#D8B4B4] bg-white hover:bg-[#FDF2F2] disabled:opacity-50 text-[#9B1C1C] text-[11px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              )}

              {isModified && hasBuiltIn && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleRestoreDefault()}
                  title="Restore default flag"
                  aria-label="Restore default flag"
                  className="w-7 h-7 rounded-xs border border-[#C9BFAF] bg-white hover:bg-[#EFEAE1] disabled:opacity-50 text-[#1A1816] inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <form onSubmit={(e) => void handleApplyUrl(e)} className="flex items-center gap-1">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Or paste flag image URL…"
                aria-label="Flag image URL"
                className="flex-1 min-w-0 h-6 px-2 rounded-xs border border-[#C9BFAF] bg-white text-[11px] text-[#1A1816] placeholder:text-[#8A8177] focus:outline-none focus:border-[#4B2E6B]"
              />
              <button
                type="submit"
                disabled={saving || !urlInput.trim()}
                aria-label="Apply flag URL"
                title="Apply flag URL"
                className="w-6 h-6 rounded-xs border border-[#C9BFAF] bg-white hover:bg-[#EFEAE1] disabled:opacity-40 inline-flex items-center justify-center text-[#1A1816] cursor-pointer shrink-0"
              >
                <Check className="w-3 h-3" aria-hidden="true" />
              </button>
            </form>

            {error && <p className="text-[10px] text-[#A61C1C] leading-snug">{error}</p>}
          </div>,
          document.body
        )}

      {lightboxOpen && activePreviewUrl && (
        <FlagLightboxModal
          src={activePreviewUrl}
          label={label}
          rotateHorizontal={activeIsRotated}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
