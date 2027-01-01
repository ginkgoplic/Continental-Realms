import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { OWNER_EMAIL, auth, db } from '../lib/firebase';
import { buildAllSeedDocuments } from '../data/articleSeeds';
import type { ArticleDocument, ArticleVersionSnapshot } from '../types';

const ARTICLES_COL = 'articles';
const VERSIONS_SUBCOL = 'versions';

const sessionArticleCache = new Map<string, ArticleDocument>();
let initialSeedPromise: Promise<void> | null = null;

function sanitizeForFirestore<T>(value: T): T {
  // Strip undefined properties cleanly so Firestore writes never reject undefined fields
  return JSON.parse(JSON.stringify(value)) as T;
}

export function canWriteToFirestore(): boolean {
  const email = auth.currentUser?.email;
  return Boolean(email && email.trim().toLowerCase() === OWNER_EMAIL.toLowerCase());
}

/**
 * Checks whether the Firestore `articles` collection is empty when signed in as owner.
 * If empty, seeds all built-in Country, Macro, and Treaty articles into Firestore
 * without ever overwriting existing documents.
 */
export function ensureInitialFirestoreSeed(): Promise<void> {
  if (!canWriteToFirestore()) {
    return Promise.resolve();
  }
  if (initialSeedPromise) return initialSeedPromise;
  initialSeedPromise = (async () => {
    try {
      const checkSnap = await getDocs(
        query(collection(db, ARTICLES_COL), limit(1))
      );
      if (!checkSnap.empty) {
        return;
      }

      const seeds = buildAllSeedDocuments();
      const CHUNK_SIZE = 300;
      for (let i = 0; i < seeds.length; i += CHUNK_SIZE) {
        const chunk = seeds.slice(i, i + CHUNK_SIZE);
        const batch = writeBatch(db);
        for (const seed of chunk) {
          const clean = sanitizeForFirestore(seed);
          const ref = doc(db, ARTICLES_COL, clean.key);
          batch.set(ref, clean, { merge: true });
          sessionArticleCache.set(clean.key, clean);
        }
        await batch.commit();
      }
    } catch (err) {
      // Allow retry later if transient error occurred
      initialSeedPromise = null;
      console.warn('Firestore initial seed check skipped/failed:', err);
    }
  })();
  return initialSeedPromise;
}

/**
 * Loads the latest version of an article publicly from Firestore (no login required).
 * Never overwrites an existing Firestore article with older built-in text.
 * Only writes seed documents when signed in with the authorized Google account.
 */
export async function getOrSeedArticle(
  key: string,
  fallbackBuilder: () => ArticleDocument
): Promise<{ docData: ArticleDocument; source: 'firestore' | 'seeded' | 'fallback' }> {
  try {
    if (canWriteToFirestore()) {
      await ensureInitialFirestoreSeed();
    }
    const ref = doc(db, ARTICLES_COL, key);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const raw = snap.data() as Partial<ArticleDocument>;
      if (Array.isArray(raw.sections) && raw.sections.length > 0) {
        const fullDoc = raw as ArticleDocument;
        sessionArticleCache.set(key, fullDoc);
        return { docData: fullDoc, source: 'firestore' };
      }

      // If Firestore doc only held colour metadata so far, hydrate full article without losing colour fields
      const base = sanitizeForFirestore(fallbackBuilder());
      const merged: ArticleDocument = sanitizeForFirestore({
        ...base,
        ...(raw.customFillColor ? { customFillColor: raw.customFillColor } : {}),
        ...(raw.colorHistory ? { colorHistory: raw.colorHistory } : {}),
        ...(raw.subCustomColors ? { subCustomColors: raw.subCustomColors } : {}),
      });
      if (canWriteToFirestore()) {
        await setDoc(ref, merged, { merge: true });
      }
      sessionArticleCache.set(key, merged);
      return { docData: merged, source: canWriteToFirestore() ? 'seeded' : 'fallback' };
    }

    const seeded = sanitizeForFirestore(fallbackBuilder());
    if (canWriteToFirestore()) {
      await setDoc(ref, seeded, { merge: true });
      sessionArticleCache.set(key, seeded);
      return { docData: seeded, source: 'seeded' };
    }
    sessionArticleCache.set(key, seeded);
    return { docData: seeded, source: 'fallback' };
  } catch (err) {
    console.warn(`Firestore read failed for ${key}, using cached/fallback:`, err);
    const cached = sessionArticleCache.get(key);
    if (cached) {
      return { docData: cached, source: 'fallback' };
    }
    return { docData: fallbackBuilder(), source: 'fallback' };
  }
}

/**
 * Persists the updated article document directly to Firestore (requires authorized Google sign-in)
 * and records a permanent timestamped snapshot inside `articles/{key}/versions/{versionId}`.
 */
export async function saveArticleWithSnapshot(
  draft: ArticleDocument,
  summaryNote?: string
): Promise<ArticleDocument> {
  if (!canWriteToFirestore()) {
    throw new Error('Please sign in with your authorized Google account to save changes.');
  }

  const now = new Date().toISOString();
  const nextVersion = Math.max(1, (draft.versionNumber || 1) + 1);
  const updatedDoc: ArticleDocument = sanitizeForFirestore({
    ...draft,
    updatedAt: now,
    versionNumber: nextVersion,
  });

  const versionId = `v${String(nextVersion).padStart(4, '0')}_${Date.now()}`;
  const snapshot: ArticleVersionSnapshot = sanitizeForFirestore({
    versionId,
    versionNumber: nextVersion,
    savedAt: now,
    summaryNote: summaryNote?.trim() || `Saved version ${nextVersion}`,
    data: updatedDoc,
  });

  const articleRef = doc(db, ARTICLES_COL, updatedDoc.key);
  const versionRef = doc(db, ARTICLES_COL, updatedDoc.key, VERSIONS_SUBCOL, versionId);

  const batch = writeBatch(db);
  batch.set(articleRef, updatedDoc, { merge: true });
  batch.set(versionRef, snapshot);
  await batch.commit();

  sessionArticleCache.set(updatedDoc.key, updatedDoc);
  return updatedDoc;
}

/**
 * Fetches saved historical snapshots for an article publicly, newest first.
 */
export async function listArticleVersions(key: string): Promise<ArticleVersionSnapshot[]> {
  try {
    const q = query(
      collection(db, ARTICLES_COL, key, VERSIONS_SUBCOL),
      orderBy('versionNumber', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ArticleVersionSnapshot);
  } catch (err) {
    console.warn(`Unable to load version history for ${key}:`, err);
    return [];
  }
}
