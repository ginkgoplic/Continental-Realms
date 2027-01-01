import { deleteField, doc, getDoc, setDoc } from 'firebase/firestore';
import { OWNER_EMAIL, auth, db } from '../lib/firebase';

const SETTINGS_COL = 'appSettings';
const COUNTRY_FLAGS_DOC = 'countryFlags';

export interface FlagOverrideEntry {
  url?: string;
  label?: string;
  bg?: string;
  isLight?: boolean;
  removed?: boolean;
  updatedAt?: string;
}

export interface SavedCountryFlagsState {
  flags: Record<string, FlagOverrideEntry>;
}

export const EMPTY_SAVED_FLAGS_STATE: SavedCountryFlagsState = {
  flags: {},
};

export function getCountryFlagKey(
  countryId: string,
  subIndexOneBased?: number | null
): string {
  if (typeof subIndexOneBased === 'number' && subIndexOneBased >= 1) {
    return `${countryId}::sub-${subIndexOneBased - 1}`;
  }
  return countryId;
}

function canWriteFlags(): boolean {
  const email = auth.currentUser?.email;
  return Boolean(email && email.trim().toLowerCase() === OWNER_EMAIL.toLowerCase());
}

function sanitizeFlagUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return undefined;
}

export async function loadSavedCountryFlags(): Promise<SavedCountryFlagsState> {
  try {
    const snap = await getDoc(doc(db, SETTINGS_COL, COUNTRY_FLAGS_DOC));
    if (!snap.exists()) {
      return EMPTY_SAVED_FLAGS_STATE;
    }
    const raw = snap.data() as { flags?: Record<string, unknown> } | undefined;
    const flags: Record<string, FlagOverrideEntry> = {};
    if (raw?.flags && typeof raw.flags === 'object') {
      for (const [k, v] of Object.entries(raw.flags)) {
        if (!v || typeof v !== 'object') continue;
        const item = v as Record<string, unknown>;
        const removed = item.removed === true;
        const url = sanitizeFlagUrl(item.url);
        if (!removed && !url) continue;
        flags[k] = {
          ...(url ? { url } : {}),
          ...(typeof item.label === 'string' && item.label.trim() ? { label: item.label.trim() } : {}),
          ...(typeof item.bg === 'string' && item.bg.trim() ? { bg: item.bg.trim() } : {}),
          ...(typeof item.isLight === 'boolean' ? { isLight: item.isLight } : {}),
          ...(removed ? { removed: true } : {}),
          ...(typeof item.updatedAt === 'string' ? { updatedAt: item.updatedAt } : {}),
        };
      }
    }
    return { flags };
  } catch (err) {
    console.warn('Unable to load saved country flags from Firestore:', err);
    return EMPTY_SAVED_FLAGS_STATE;
  }
}

export async function saveCountryFlagOverride(params: {
  flagKey: string;
  entry: FlagOverrideEntry | null; // null = restore built-in default
  currentState: SavedCountryFlagsState;
}): Promise<SavedCountryFlagsState> {
  if (!canWriteFlags()) {
    throw new Error('Please sign in with your authorized Google account to manage flags.');
  }

  const now = new Date().toISOString();
  const nextFlags = { ...params.currentState.flags };
  const docRef = doc(db, SETTINGS_COL, COUNTRY_FLAGS_DOC);

  if (params.entry === null) {
    delete nextFlags[params.flagKey];
    await setDoc(
      docRef,
      {
        flags: {
          [params.flagKey]: deleteField(),
        },
        updatedAt: now,
      },
      { merge: true }
    );
    return { flags: nextFlags };
  }

  const cleanEntry: FlagOverrideEntry = {
    updatedAt: now,
  };
  if (params.entry.removed) {
    cleanEntry.removed = true;
  } else {
    const validUrl = sanitizeFlagUrl(params.entry.url);
    if (!validUrl) {
      throw new Error('Please provide a valid flag image file or URL.');
    }
    if (validUrl.length > 380000) {
      throw new Error('Flag image is too large to store. Please choose a smaller image.');
    }
    cleanEntry.url = validUrl;
    if (params.entry.label?.trim()) cleanEntry.label = params.entry.label.trim();
    if (params.entry.bg?.trim()) cleanEntry.bg = params.entry.bg.trim();
    if (typeof params.entry.isLight === 'boolean') cleanEntry.isLight = params.entry.isLight;
  }

  nextFlags[params.flagKey] = cleanEntry;
  await setDoc(
    docRef,
    {
      flags: {
        [params.flagKey]: cleanEntry,
      },
      updatedAt: now,
    },
    { merge: true }
  );

  return { flags: nextFlags };
}

function sampleEdgeTheme(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): { bg: string; isLight: boolean } {
  try {
    const points: [number, number][] = [
      [Math.min(w - 1, 2), Math.min(h - 1, 2)],
      [Math.max(0, w - 3), Math.min(h - 1, 2)],
      [Math.min(w - 1, 2), Math.max(0, h - 3)],
      [Math.max(0, w - 3), Math.max(0, h - 3)],
      [Math.floor(w / 2), Math.max(0, h - 2)],
    ];
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    let count = 0;
    for (const [px, py] of points) {
      const data = ctx.getImageData(px, py, 1, 1).data;
      if (data[3] > 180) {
        rSum += data[0];
        gSum += data[1];
        bSum += data[2];
        count++;
      }
    }
    if (count === 0) {
      return { bg: '#FAF8F4', isLight: true };
    }
    const r = Math.round(rSum / count);
    const g = Math.round(gSum / count);
    const b = Math.round(bSum / count);
    const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
    const bg = `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return { bg, isLight: lum > 0.63 };
  } catch {
    return { bg: '#FAF8F4', isLight: true };
  }
}

export async function processUploadedFlagFile(
  file: File
): Promise<{ url: string; bg: string; isLight: boolean }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload an image file (PNG, JPG, WebP, GIF, or SVG).');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read the selected image.'));
    };
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  // Load into Image so we can both inspect edge colour and compress large rasters for Firestore
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    el.src = rawDataUrl;
  });

  const maxDim = 520;
  const natW = Math.max(1, img.naturalWidth || 320);
  const natH = Math.max(1, img.naturalHeight || 200);
  const scale = Math.min(1, maxDim / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { url: rawDataUrl, bg: '#FAF8F4', isLight: true };
  }
  ctx.drawImage(img, 0, 0, w, h);
  const theme = sampleEdgeTheme(ctx, w, h);

  // Preserve compact SVGs / small PNGs / animated GIFs directly if already under 150 KB
  if (rawDataUrl.length <= 150000) {
    return { url: rawDataUrl, ...theme };
  }

  // Otherwise export as compact WebP (falling back to PNG/JPEG if huge)
  let compressed = canvas.toDataURL('image/webp', 0.86);
  if (!compressed.startsWith('data:image/webp') || compressed.length > 260000) {
    compressed = canvas.toDataURL('image/png');
  }
  if (compressed.length > 320000) {
    compressed = canvas.toDataURL('image/jpeg', 0.82);
  }
  return { url: compressed, ...theme };
}
