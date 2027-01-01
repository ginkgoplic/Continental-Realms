import { doc, getDoc, writeBatch } from 'firebase/firestore';
import { OWNER_EMAIL, auth, db } from '../lib/firebase';

const SETTINGS_COL = 'appSettings';
const COUNTRY_COLORS_DOC = 'countryColors';
const ARTICLES_COL = 'articles';

export interface SavedCountryColorsState {
  colors: Record<string, string>;
  histories: Record<string, string[]>;
  recentColors: string[];
}

export const EMPTY_SAVED_COLORS_STATE: SavedCountryColorsState = {
  colors: {},
  histories: {},
  recentColors: [],
};

export function normalizeHex(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

function canWriteColors(): boolean {
  const email = auth.currentUser?.email;
  return Boolean(email && email.trim().toLowerCase() === OWNER_EMAIL.toLowerCase());
}

/**
 * Loads saved country colours, per-country colour histories, and recent swatches publicly
 * from Firestore without ever overwriting saved values with built-in defaults.
 */
export async function loadSavedCountryColors(): Promise<SavedCountryColorsState> {
  try {
    const snap = await getDoc(doc(db, SETTINGS_COL, COUNTRY_COLORS_DOC));
    if (!snap.exists()) {
      return EMPTY_SAVED_COLORS_STATE;
    }
    const raw = snap.data() as Partial<SavedCountryColorsState> | undefined;
    const colors: Record<string, string> = {};
    if (raw?.colors && typeof raw.colors === 'object') {
      for (const [k, v] of Object.entries(raw.colors)) {
        if (typeof v === 'string') {
          const hex = normalizeHex(v);
          if (hex) colors[k] = hex;
        }
      }
    }

    const histories: Record<string, string[]> = {};
    if (raw?.histories && typeof raw.histories === 'object') {
      for (const [k, arr] of Object.entries(raw.histories)) {
        if (Array.isArray(arr)) {
          const valid = arr
            .filter((item): item is string => typeof item === 'string')
            .map((item) => normalizeHex(item))
            .filter((item): item is string => Boolean(item));
          if (valid.length > 0) histories[k] = valid;
        }
      }
    }

    const recentColors: string[] = Array.isArray(raw?.recentColors)
      ? raw.recentColors
          .filter((item): item is string => typeof item === 'string')
          .map((item) => normalizeHex(item))
          .filter((item): item is string => Boolean(item))
          .slice(0, 12)
      : [];

    return { colors, histories, recentColors };
  } catch (err) {
    console.warn('Unable to load saved country colours from Firestore:', err);
    return EMPTY_SAVED_COLORS_STATE;
  }
}

/**
 * Saves a customized map colour to Firestore alongside that country's article record,
 * appends it to the country's saved colour history list, and updates the global recent swatches.
 */
export async function saveCountryColorToFirestore(params: {
  colorKey: string;
  articleKey?: string | null;
  hex: string;
  builtInColor: string;
  currentState: SavedCountryColorsState;
}): Promise<SavedCountryColorsState> {
  if (!canWriteColors()) {
    throw new Error('Please sign in with your authorized Google account to save colours.');
  }

  const normalizedHex = normalizeHex(params.hex);
  if (!normalizedHex) {
    throw new Error('Invalid hex colour.');
  }
  const builtInHex = normalizeHex(params.builtInColor) ?? params.builtInColor.toUpperCase();

  const prevColors = { ...params.currentState.colors };
  const prevHistory = [...(params.currentState.histories[params.colorKey] ?? [])];

  // Ensure the built-in original sits at the root of saved history before the first customization
  if (prevHistory.length === 0 && builtInHex !== normalizedHex) {
    prevHistory.push(builtInHex);
  }
  if (prevHistory[prevHistory.length - 1] !== normalizedHex) {
    prevHistory.push(normalizedHex);
  }
  const nextHistory = prevHistory.slice(-48);

  const nextColors: Record<string, string> = {
    ...prevColors,
    [params.colorKey]: normalizedHex,
  };

  const nextHistories: Record<string, string[]> = {
    ...params.currentState.histories,
    [params.colorKey]: nextHistory,
  };

  const nextRecent = [
    normalizedHex,
    ...params.currentState.recentColors.filter((c) => c !== normalizedHex),
  ].slice(0, 12);

  const now = new Date().toISOString();
  const batch = writeBatch(db);

  batch.set(
    doc(db, SETTINGS_COL, COUNTRY_COLORS_DOC),
    {
      colors: nextColors,
      histories: nextHistories,
      recentColors: nextRecent,
      updatedAt: now,
    },
    { merge: true }
  );

  if (params.articleKey) {
    const articleRef = doc(db, ARTICLES_COL, params.articleKey);
    if (params.colorKey.includes('::sub-')) {
      batch.set(
        articleRef,
        {
          subCustomColors: {
            [params.colorKey]: normalizedHex,
          },
          updatedAt: now,
        },
        { merge: true }
      );
    } else {
      batch.set(
        articleRef,
        {
          customFillColor: normalizedHex,
          colorHistory: nextHistory,
          updatedAt: now,
        },
        { merge: true }
      );
    }
  }

  await batch.commit();

  return {
    colors: nextColors,
    histories: nextHistories,
    recentColors: nextRecent,
  };
}
