import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  History,
  Loader2,
  Pencil,
  Quote,
  RotateCcw,
  Scissors,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import {
  getOrSeedArticle,
  listArticleVersions,
  saveArticleWithSnapshot,
} from '../services/articleStore';
import { useAuth } from '../contexts/AuthContext';
import { OWNER_EMAIL } from '../lib/firebase';
import { ArticleMarkdown } from './ArticleMarkdown';
import { ArticleTableOfContents } from './ArticleTableOfContents';
import { ArticleReferences } from './ArticleReferences';
import {
  GeminiAssistantPanel,
  type ProposedCitationInput,
} from './GeminiAssistantPanel';
import type { MacroConfederacyKey } from './UnifiedAtlasMap';
import type {
  ArticleCitation,
  ArticleDocument,
  ArticleSection,
  ArticleVersionSnapshot,
  SidebarNewsItem,
} from '../types';

function cloneDoc(docData: ArticleDocument): ArticleDocument {
  return JSON.parse(JSON.stringify(docData)) as ArticleDocument;
}

function getOrderedStandardSections(docData: ArticleDocument): ArticleSection[] {
  const standards = docData.sections.filter((s) => s.kind !== 'intro');
  const byId = new Map(standards.map((s) => [s.id, s]));
  const result: ArticleSection[] = [];
  for (const id of docData.sectionOrder) {
    const hit = byId.get(id);
    if (hit) {
      result.push(hit);
      byId.delete(id);
    }
  }
  for (const leftover of byId.values()) {
    result.push(leftover);
  }
  return result;
}

function formatSnapshotTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function useEditableArticle(
  articleKey: string | null,
  fallbackBuilder: () => ArticleDocument | null
) {
  const [savedDoc, setSavedDoc] = useState<ArticleDocument | null>(null);
  const [draftDoc, setDraftDoc] = useState<ArticleDocument | null>(null);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [undoStack, setUndoStack] = useState<ArticleDocument[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [versions, setVersions] = useState<ArticleVersionSnapshot[]>([]);
  const [loadingVersions, setLoadingVersions] = useState(false);

  const fallbackRef = useRef(fallbackBuilder);
  fallbackRef.current = fallbackBuilder;

  useEffect(() => {
    setEditMode(false);
    setUndoStack([]);
    setSaveError(null);
    setJustSaved(false);
    setVersions([]);

    if (!articleKey) {
      setSavedDoc(null);
      setDraftDoc(null);
      return;
    }

    const immediate = fallbackRef.current();
    if (immediate) {
      setSavedDoc(immediate);
      setDraftDoc(cloneDoc(immediate));
    }

    let cancelled = false;
    setLoading(true);
    getOrSeedArticle(articleKey, () => {
      const fb = fallbackRef.current();
      if (!fb) throw new Error(`Missing fallback builder for ${articleKey}`);
      return fb;
    })
      .then(({ docData }) => {
        if (cancelled) return;
        setSavedDoc(docData);
        setDraftDoc(cloneDoc(docData));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [articleKey]);

  const activeDoc = editMode ? draftDoc ?? savedDoc : savedDoc;

  const isDirty = useMemo(() => {
    if (!editMode || !savedDoc || !draftDoc) return false;
    return JSON.stringify(savedDoc) !== JSON.stringify(draftDoc);
  }, [editMode, savedDoc, draftDoc]);

  const mutateDraft = useCallback(
    (mutator: (prev: ArticleDocument) => ArticleDocument, recordUndo = true) => {
      setDraftDoc((prev) => {
        if (!prev) return prev;
        if (recordUndo) {
          setUndoStack((stk) => [...stk.slice(-59), cloneDoc(prev)]);
        }
        return mutator(cloneDoc(prev));
      });
      setSaveError(null);
      setJustSaved(false);
    },
    []
  );

  const undo = useCallback(() => {
    setUndoStack((stk) => {
      if (stk.length === 0) return stk;
      const previous = stk[stk.length - 1];
      setDraftDoc(previous);
      setSaveError(null);
      return stk.slice(0, -1);
    });
  }, []);

  const enterEditMode = useCallback(() => {
    if (!savedDoc) return;
    setDraftDoc(cloneDoc(savedDoc));
    setUndoStack([]);
    setSaveError(null);
    setEditMode(true);
  }, [savedDoc]);

  const exitEditMode = useCallback(() => {
    if (savedDoc) {
      setDraftDoc(cloneDoc(savedDoc));
    }
    setUndoStack([]);
    setSaveError(null);
    setEditMode(false);
  }, [savedDoc]);

  const loadVersions = useCallback(async () => {
    if (!articleKey) return;
    setLoadingVersions(true);
    try {
      const list = await listArticleVersions(articleKey);
      setVersions(list);
    } finally {
      setLoadingVersions(false);
    }
  }, [articleKey]);

  const save = useCallback(
    async (summaryNote?: string) => {
      if (!draftDoc) return;
      setSaving(true);
      setSaveError(null);
      try {
        const persisted = await saveArticleWithSnapshot(draftDoc, summaryNote);
        setSavedDoc(persisted);
        setDraftDoc(cloneDoc(persisted));
        setUndoStack([]);
        setJustSaved(true);
        window.setTimeout(() => setJustSaved(false), 2600);
        void loadVersions();
      } catch (err) {
        setSaveError(
          err instanceof Error
            ? `Save failed: ${err.message}`
            : 'Unable to save changes to Firestore.'
        );
      } finally {
        setSaving(false);
      }
    },
    [draftDoc, loadVersions]
  );

  const restoreSnapshot = useCallback(
    (snap: ArticleVersionSnapshot) => {
      mutateDraft((curr) => ({
        ...cloneDoc(snap.data),
        key: curr.key,
        kind: curr.kind,
        versionNumber: curr.versionNumber,
      }));
    },
    [mutateDraft]
  );

  const updateSectionBody = useCallback(
    (sectionId: string, body: string) => {
      mutateDraft((docData) => {
        docData.sections = docData.sections.map((s) =>
          s.id === sectionId ? { ...s, body } : s
        );
        return docData;
      });
    },
    [mutateDraft]
  );

  const moveSectionOrder = useCallback(
    (sectionId: string, delta: -1 | 1) => {
      mutateDraft((docData) => {
        const order = [...docData.sectionOrder];
        const idx = order.indexOf(sectionId);
        const target = idx + delta;
        if (idx === -1 || target < 0 || target >= order.length) return docData;
        const [moved] = order.splice(idx, 1);
        order.splice(target, 0, moved);
        docData.sectionOrder = order;
        return docData;
      });
    },
    [mutateDraft]
  );

  const insertFoldBreakAt = useCallback(
    (sectionId: string, cursorPos?: number) => {
      mutateDraft((docData) => {
        docData.sections = docData.sections.map((s) => {
          if (s.id !== sectionId) return s;
          const cleaned = s.body.replace(/\n*\s*(?:<!--\s*fold\s*-->|\[\[MORE\]\])\s*\n*/gi, '\n\n');
          if (typeof cursorPos === 'number' && cursorPos > 0 && cursorPos < cleaned.length) {
            const before = cleaned.slice(0, cursorPos).trimEnd();
            const after = cleaned.slice(cursorPos).trimStart();
            return { ...s, body: `${before}\n\n<!-- fold -->\n\n${after}` };
          }
          const paras = cleaned.split(/\r?\n\s*\r?\n/);
          if (paras.length >= 2) {
            return {
              ...s,
              body: `${paras[0].trimEnd()}\n\n<!-- fold -->\n\n${paras.slice(1).join('\n\n').trimStart()}`,
            };
          }
          return { ...s, body: `${cleaned.trimEnd()}\n\n<!-- fold -->\n\n` };
        });
        return docData;
      });
    },
    [mutateDraft]
  );

  const shiftFoldBreak = useCallback(
    (sectionId: string, delta: -1 | 1) => {
      mutateDraft((docData) => {
        docData.sections = docData.sections.map((s) => {
          if (s.id !== sectionId) return s;
          const chunks = s.body
            .split(/\r?\n\s*\r?\n/)
            .map((c) => c.trim())
            .filter(Boolean);
          const foldIdx = chunks.findIndex((c) =>
            /^(?:<!--\s*fold\s*-->|\[\[MORE\]\])$/i.test(c)
          );
          if (foldIdx === -1) return s;
          const nextIdx = foldIdx + delta;
          if (nextIdx < 1 || nextIdx >= chunks.length) return s;
          const nextChunks = [...chunks];
          const [marker] = nextChunks.splice(foldIdx, 1);
          nextChunks.splice(nextIdx, 0, marker);
          return { ...s, body: nextChunks.join('\n\n') };
        });
        return docData;
      });
    },
    [mutateDraft]
  );

  const removeFoldBreak = useCallback(
    (sectionId: string) => {
      mutateDraft((docData) => {
        docData.sections = docData.sections.map((s) =>
          s.id === sectionId
            ? {
                ...s,
                body: s.body.replace(/\n*\s*(?:<!--\s*fold\s*-->|\[\[MORE\]\])\s*\n*/gi, '\n\n').trim(),
              }
            : s
        );
        return docData;
      });
    },
    [mutateDraft]
  );

  const insertCitationAt = useCallback(
    (
      sectionId: string,
      cursorPos: number | null,
      input: ProposedCitationInput
    ): number => {
      let assignedNum = 1;
      mutateDraft((docData) => {
        const maxNum = docData.citations.reduce((m, c) => Math.max(m, c.num), 0);
        assignedNum = maxNum + 1;
        const formatted =
          input.formatted?.trim() ||
          [
            input.authorOrPublisher?.trim(),
            input.title.trim(),
            input.date ? `(${input.date.trim()})` : '',
            input.doi ? `DOI: ${input.doi.trim()}` : '',
          ]
            .filter(Boolean)
            .join('. ');

        const nextCite: ArticleCitation = {
          num: assignedNum,
          title: input.title.trim() || 'Source',
          authorOrPublisher: input.authorOrPublisher?.trim() || undefined,
          date: input.date?.trim() || undefined,
          url: input.url?.trim() || undefined,
          doi: input.doi?.trim() || undefined,
          formatted,
          extraLinks: input.url?.trim()
            ? [
                {
                  text: input.authorOrPublisher?.trim() || 'Source link',
                  url: input.url.trim(),
                },
              ]
            : [],
        };
        docData.citations = [...docData.citations, nextCite];

        const token = `{{cite:${assignedNum}}}`;
        docData.sections = docData.sections.map((s) => {
          if (s.id !== sectionId) return s;
          if (typeof cursorPos === 'number' && cursorPos >= 0 && cursorPos <= s.body.length) {
            return {
              ...s,
              body: `${s.body.slice(0, cursorPos)}${token}${s.body.slice(cursorPos)}`,
            };
          }
          return { ...s, body: `${s.body.trimEnd()}${token}` };
        });
        return docData;
      });
      return assignedNum;
    },
    [mutateDraft]
  );

  const removeCitation = useCallback(
    (num: number) => {
      mutateDraft((docData) => {
        docData.citations = docData.citations.filter((c) => c.num !== num);
        return docData;
      });
    },
    [mutateDraft]
  );

  const updateNews = useCallback(
    (nextNews: SidebarNewsItem[]) => {
      mutateDraft((docData) => {
        docData.news = nextNews;
        return docData;
      });
    },
    [mutateDraft]
  );

  const addNewsItems = useCallback(
    (items: SidebarNewsItem[]) => {
      mutateDraft((docData) => {
        docData.news = [...items, ...docData.news];
        return docData;
      });
    },
    [mutateDraft]
  );

  const applyGeminiDraft = useCallback(
    (
      sectionId: string,
      draftMarkdown: string,
      citationsToAdd: ProposedCitationInput[]
    ) => {
      mutateDraft((docData) => {
        let nextNum = docData.citations.reduce((m, c) => Math.max(m, c.num), 0);
        const appendedNotes: string[] = [];
        for (const c of citationsToAdd) {
          if (!c.title && !c.url) continue;
          nextNum += 1;
          const formatted =
            c.formatted?.trim() ||
            [c.authorOrPublisher, c.title, c.date ? `(${c.date})` : '']
              .filter(Boolean)
              .join('. ');
          docData.citations.push({
            num: nextNum,
            title: c.title || 'Source',
            authorOrPublisher: c.authorOrPublisher || undefined,
            date: c.date || undefined,
            url: c.url || undefined,
            formatted,
            extraLinks: c.url
              ? [{ text: c.authorOrPublisher || 'Source', url: c.url }]
              : [],
          });
          appendedNotes.push(`{{cite:${nextNum}}}`);
        }

        docData.sections = docData.sections.map((s) => {
          if (s.id !== sectionId) return s;
          const body =
            appendedNotes.length > 0 && !/\{\{cite:\d+\}\}/.test(draftMarkdown)
              ? `${draftMarkdown.trimEnd()}${appendedNotes.join('')}`
              : draftMarkdown;
          return { ...s, body };
        });
        return docData;
      });
    },
    [mutateDraft]
  );

  return {
    article: activeDoc,
    savedDoc,
    loading,
    editMode,
    isDirty,
    saving,
    saveError,
    justSaved,
    undoCount: undoStack.length,
    versions,
    loadingVersions,
    enterEditMode,
    exitEditMode,
    undo,
    save,
    loadVersions,
    restoreSnapshot,
    updateSectionBody,
    moveSectionOrder,
    insertFoldBreakAt,
    shiftFoldBreak,
    removeFoldBreak,
    insertCitationAt,
    removeCitation,
    updateNews,
    addNewsItems,
    applyGeminiDraft,
  };
}

interface ArticleMainBodyProps {
  controller: ReturnType<typeof useEditableArticle>;
  onSelectCountry: (countryId: string, sectionId?: string) => void;
  onSelectMacro: (macro: MacroConfederacyKey) => void;
  onOpenTreaty: (tagId: string) => void;
}

export function ArticleMainBody({
  controller,
  onSelectCountry,
  onSelectMacro,
  onOpenTreaty,
}: ArticleMainBodyProps) {
  const {
    article,
    loading,
    editMode,
    isDirty,
    saving,
    saveError,
    justSaved,
    undoCount,
    versions,
    loadingVersions,
    enterEditMode,
    exitEditMode,
    undo,
    save,
    loadVersions,
    restoreSnapshot,
    updateSectionBody,
    moveSectionOrder,
    insertFoldBreakAt,
    shiftFoldBreak,
    removeFoldBreak,
    insertCitationAt,
    removeCitation,
    addNewsItems,
    applyGeminiDraft,
  } = controller;

  const { user, signingIn, authError, isOwner, signInWithGoogle, signOutUser } = useAuth();
  const [previewMode, setPreviewMode] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [citeBoxOpen, setCiteBoxOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('intro');
  const cursorMapRef = useRef<Record<string, number>>({});

  // Smart Citation Box state
  const [citeLookupInput, setCiteLookupInput] = useState('');
  const [autofilling, setAutofilling] = useState(false);
  const [autofillError, setAutofillError] = useState<string | null>(null);
  const [citeForm, setCiteForm] = useState({
    title: '',
    authorOrPublisher: '',
    date: '',
    url: '',
    doi: '',
  });

  useEffect(() => {
    setPreviewMode(false);
    setHistoryOpen(false);
    setCiteBoxOpen(false);
    setActiveSectionId('intro');
  }, [article?.key, editMode]);

  useEffect(() => {
    if (!editMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        // When typing inside an input/textarea, allow Undo button cleanly if desired,
        // or capture global Ctrl+Z when not inside a text field
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          undo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editMode, undo]);

  if (!article) {
    return (
      <div className="py-6 text-xs text-[#6A6158] flex items-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading article…</span>
      </div>
    );
  }

  const introSection = article.sections.find((s) => s.kind === 'intro') ?? article.sections[0];
  const orderedSections = getOrderedStandardSections(article);

  const handleAutofillCitation = async () => {
    if (!citeLookupInput.trim()) return;
    setAutofilling(true);
    setAutofillError(null);
    try {
      const res = await fetch('/api/citations/autofill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: citeLookupInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not autofill from that URL or DOI.');
      }
      setCiteForm({
        title: data.title || '',
        authorOrPublisher: data.authorOrPublisher || '',
        date: data.date || '',
        url: data.url || '',
        doi: data.doi || '',
      });
    } catch (err) {
      setAutofillError(err instanceof Error ? err.message : 'Autofill failed.');
    } finally {
      setAutofilling(false);
    }
  };

  const handleInsertCitationSubmit = () => {
    if (!citeForm.title.trim()) return;
    const targetSecId =
      article.sections.find((s) => s.id === activeSectionId)?.id ?? introSection.id;
    const cursorPos = cursorMapRef.current[targetSecId] ?? null;
    insertCitationAt(targetSecId, cursorPos, {
      title: citeForm.title,
      authorOrPublisher: citeForm.authorOrPublisher,
      date: citeForm.date,
      url: citeForm.url,
      doi: citeForm.doi,
    });
    setCiteLookupInput('');
    setCiteForm({ title: '', authorOrPublisher: '', date: '', url: '', doi: '' });
    setCiteBoxOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Minimal Native Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5DDD0]">
        <div className="flex items-center gap-2 text-[11px] text-[#6A6158] font-mono">
          {loading ? (
            <span className="inline-flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Syncing…</span>
            </span>
          ) : (
            <span>v{article.versionNumber || 1}</span>
          )}
          {justSaved && (
            <span className="inline-flex items-center gap-1 text-[#2E6B47] font-medium">
              <Check className="w-3 h-3" />
              <span>Saved</span>
            </span>
          )}
        </div>

        {!editMode ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setHistoryOpen((v) => !v);
                if (!historyOpen) void loadVersions();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#D6CCBC] bg-[#FAF8F4] hover:bg-[#EFEAE1] text-xs font-medium text-[#3F3A34] cursor-pointer"
            >
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              <span>History</span>
            </button>
            <button
              type="button"
              onClick={enterEditMode}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-[#4B2E6B]/35 bg-[#FAF8F4] hover:bg-[#EFEAE1] text-xs font-semibold text-[#4B2E6B] cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={undo}
              disabled={undoCount === 0}
              title="Undo last edit"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#D6CCBC] bg-[#FAF8F4] hover:bg-[#EFEAE1] disabled:opacity-40 text-xs font-medium text-[#1A1816] cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Undo{undoCount > 0 ? ` (${undoCount})` : ''}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setHistoryOpen((v) => !v);
                if (!historyOpen) void loadVersions();
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-medium cursor-pointer ${
                historyOpen
                  ? 'border-[#4B2E6B] bg-[#EFEAE1] text-[#4B2E6B]'
                  : 'border-[#D6CCBC] bg-[#FAF8F4] hover:bg-[#EFEAE1] text-[#1A1816]'
              }`}
            >
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Versions</span>
            </button>

            <button
              type="button"
              onClick={() => setCiteBoxOpen((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-medium cursor-pointer ${
                citeBoxOpen
                  ? 'border-[#4B2E6B] bg-[#EFEAE1] text-[#4B2E6B]'
                  : 'border-[#D6CCBC] bg-[#FAF8F4] hover:bg-[#EFEAE1] text-[#1A1816]'
              }`}
            >
              <Quote className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Citation</span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewMode((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-medium cursor-pointer ${
                previewMode
                  ? 'border-[#4B2E6B] bg-[#4B2E6B] text-[#FAF8F4]'
                  : 'border-[#D6CCBC] bg-[#FAF8F4] hover:bg-[#EFEAE1] text-[#1A1816]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{previewMode ? 'Back to Edit' : 'Preview'}</span>
            </button>

            <button
              type="button"
              onClick={() => void save()}
              disabled={!isOwner || saving || !isDirty}
              title={
                !user
                  ? 'Sign in with Google to save changes to Firestore'
                  : !isOwner
                  ? `Only ${OWNER_EMAIL} can save changes to Firestore`
                  : 'Save changes to Firestore'
              }
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#4B2E6B] text-[#FAF8F4] hover:bg-[#321C4A] disabled:opacity-45 text-xs font-semibold cursor-pointer"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              <span>{saving ? 'Saving…' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={exitEditMode}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#D6CCBC] text-xs text-[#524B43] hover:bg-[#EFEAE1] cursor-pointer"
            >
              <span>Done</span>
            </button>
          </div>
        )}
      </div>

      {/* Compact Firebase Google Auth strip inside Edit Mode */}
      {editMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#E0D6C6] bg-[#F5F0E7] px-3 py-2 text-xs">
          {!user ? (
            <>
              <span className="text-[#524B43]">
                Sign in with your Google account to save edits to Firestore.
              </span>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={signingIn}
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-[#C9BFAF] bg-white hover:bg-[#FAF8F4] text-[#1A1816] font-medium shadow-2xs disabled:opacity-50 cursor-pointer shrink-0"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>{signingIn ? 'Signing in…' : 'Sign in with Google'}</span>
              </button>
            </>
          ) : (
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-[#524B43]">Signed in as</span>
                <span className="font-mono text-[11px] font-medium text-[#1A1816] truncate">
                  {user.email}
                </span>
                {!isOwner && (
                  <span className="text-[11px] text-[#A61C1C]">
                    (read-only — only {OWNER_EMAIL} can save)
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="text-[11px] font-medium text-[#4B2E6B] hover:underline cursor-pointer shrink-0"
              >
                Sign out
              </button>
            </div>
          )}
          {authError && (
            <p className="w-full text-[11px] text-[#A61C1C] mt-0.5">{authError}</p>
          )}
        </div>
      )}

      {saveError && (
        <div className="rounded border border-[#E5BABA] bg-[#FDF2F2] px-3 py-2 text-xs text-[#A61C1C]">
          {saveError}
        </div>
      )}

      {/* Version History Drawer */}
      {historyOpen && (
        <div className="rounded border border-[#C9BFAF] bg-[#F4EFE6] p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#1A1816]">
              Version History
            </span>
            <button
              type="button"
              onClick={() => setHistoryOpen(false)}
              className="p-0.5 text-[#6A6158] hover:text-[#1A1816] cursor-pointer"
              aria-label="Close history"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {loadingVersions ? (
            <p className="text-[#6A6158] flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Loading saved snapshots…</span>
            </p>
          ) : versions.length === 0 ? (
            <p className="text-[#6A6158]">
              No earlier saved snapshots yet. Every time you click Save in Edit Mode, a restore point is recorded here.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-56 overflow-y-auto atlas-scroll">
              {versions.map((snap) => (
                <div
                  key={snap.versionId}
                  className="flex items-center justify-between gap-3 rounded border border-[#E5DDD0] bg-[#FAF8F4] px-3 py-2"
                >
                  <div>
                    <p className="font-medium text-[#1A1816]">
                      <span className="font-mono text-[#4B2E6B] mr-1.5">
                        v{snap.versionNumber}
                      </span>
                      {snap.summaryNote || 'Saved snapshot'}
                    </p>
                    <p className="text-[10.5px] font-mono text-[#6A6158]">
                      {formatSnapshotTime(snap.savedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!editMode) enterEditMode();
                      restoreSnapshot(snap);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#4B2E6B]/40 text-[#4B2E6B] hover:bg-[#EFEAE1] font-medium cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restore</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Smart Citation Box */}
      {editMode && citeBoxOpen && (
        <div className="rounded border border-[#4B2E6B]/40 bg-[#F4EFE6] p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#4B2E6B]">
              Add Citation (Target: {article.sections.find((s) => s.id === activeSectionId)?.title ?? 'Intro'})
            </span>
            <button
              type="button"
              onClick={() => setCiteBoxOpen(false)}
              className="p-0.5 text-[#6A6158] hover:text-[#1A1816] cursor-pointer"
              aria-label="Close citation box"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={citeLookupInput}
              onChange={(e) => setCiteLookupInput(e.target.value)}
              placeholder="Paste source URL or DOI (e.g. 10.1080/...)"
              className="flex-1 px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
            />
            <button
              type="button"
              onClick={() => void handleAutofillCitation()}
              disabled={autofilling || !citeLookupInput.trim()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#4B2E6B] text-[#FAF8F4] font-medium hover:bg-[#321C4A] disabled:opacity-45 cursor-pointer shrink-0"
            >
              {autofilling ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{autofilling ? 'Fetching…' : 'Autofill'}</span>
            </button>
          </div>

          {autofillError && <p className="text-[#A61C1C]">{autofillError}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={citeForm.title}
              onChange={(e) => setCiteForm({ ...citeForm, title: e.target.value })}
              placeholder="Title *"
              className="sm:col-span-2 px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
            />
            <input
              type="text"
              value={citeForm.authorOrPublisher}
              onChange={(e) =>
                setCiteForm({ ...citeForm, authorOrPublisher: e.target.value })
              }
              placeholder="Author / Publisher"
              className="px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
            />
            <input
              type="text"
              value={citeForm.date}
              onChange={(e) => setCiteForm({ ...citeForm, date: e.target.value })}
              placeholder="Date (YYYY or YYYY-MM-DD)"
              className="px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
            />
            <input
              type="url"
              value={citeForm.url}
              onChange={(e) => setCiteForm({ ...citeForm, url: e.target.value })}
              placeholder="URL (https://...)"
              className="px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
            />
            <input
              type="text"
              value={citeForm.doi}
              onChange={(e) => setCiteForm({ ...citeForm, doi: e.target.value })}
              placeholder="DOI (optional)"
              className="px-2.5 py-1.5 rounded border border-[#C9BFAF] bg-white text-[#1A1816]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleInsertCitationSubmit}
              disabled={!citeForm.title.trim()}
              className="px-3 py-1 rounded bg-[#4B2E6B] text-[#FAF8F4] font-semibold hover:bg-[#321C4A] disabled:opacity-45 cursor-pointer"
            >
              Insert Citation at Cursor
            </button>
          </div>
        </div>
      )}

      {/* Embedded Gemini AI Writing Assistant */}
      {editMode && (
        <GeminiAssistantPanel
          articleTitle={article.title}
          articleKind={article.kind}
          sections={[introSection, ...orderedSections]}
          activeSectionId={activeSectionId}
          onApplySectionDraft={applyGeminiDraft}
          onAddCitation={(c) => {
            const targetSecId =
              article.sections.find((s) => s.id === activeSectionId)?.id ?? introSection.id;
            insertCitationAt(targetSecId, cursorMapRef.current[targetSecId] ?? null, c);
          }}
          onAddNewsItems={addNewsItems}
        />
      )}

      {editMode && !previewMode && (
        <p className="text-[11px] text-[#6A6158] leading-relaxed">
          Markdown supported: <code className="font-mono">## Subheading</code>,{' '}
          <code className="font-mono">**bold**</code>, <code className="font-mono">*italic*</code>,{' '}
          <code className="font-mono">- list</code>,{' '}
          <code className="font-mono">[[Denendeh]]</code> /{' '}
          <code className="font-mono">[[HT14|Treaty 8]]</code>,{' '}
          <code className="font-mono">[https://... link text]</code>,{' '}
          <code className="font-mono">{'{{cite:1}}'}</code>,{' '}
          <code className="font-mono">&lt;!-- fold --&gt;</code>.
        </p>
      )}

      {/* FIXED INTRO SECTION */}
      {introSection && (
        <section id={`article-sec-${introSection.id}`} className="space-y-3 scroll-mt-20">
          {editMode && !previewMode ? (
            <SectionMarkdownEditor
              section={introSection}
              isFixedIntro
              isFirstStandard={false}
              isLastStandard={false}
              isActive={activeSectionId === introSection.id}
              onFocusSection={() => setActiveSectionId(introSection.id)}
              onCursorUpdate={(pos) => {
                cursorMapRef.current[introSection.id] = pos;
              }}
              onChange={(body) => updateSectionBody(introSection.id, body)}
              onInsertFold={(pos) => insertFoldBreakAt(introSection.id, pos)}
              onShiftFold={(dir) => shiftFoldBreak(introSection.id, dir)}
              onRemoveFold={() => removeFoldBreak(introSection.id)}
            />
          ) : (
            <ArticleMarkdown
              sectionId={introSection.id}
              content={introSection.body}
              leadIntro
              onSelectCountry={onSelectCountry}
              onSelectMacro={onSelectMacro}
              onOpenTreaty={onOpenTreaty}
            />
          )}
        </section>
      )}

      {/* COLLAPSED TABLE OF CONTENTS (placed directly after Intro) */}
      <ArticleTableOfContents
        articleKey={article.key}
        orderedSections={orderedSections}
        hasReferences={article.citations.length > 0}
      />

      <hr className="border-[#E5DDD0]" />

      {/* REORDERABLE ARTICLE SECTIONS */}
      <div className="space-y-8">
        {orderedSections.map((section, idx) => (
          <section
            key={section.id}
            id={`article-sec-${section.id}`}
            className="space-y-3 scroll-mt-20"
          >
            {editMode && !previewMode ? (
              <SectionMarkdownEditor
                section={section}
                isFixedIntro={false}
                isFirstStandard={idx === 0}
                isLastStandard={idx === orderedSections.length - 1}
                isActive={activeSectionId === section.id}
                onFocusSection={() => setActiveSectionId(section.id)}
                onCursorUpdate={(pos) => {
                  cursorMapRef.current[section.id] = pos;
                }}
                onChange={(body) => updateSectionBody(section.id, body)}
                onMoveUp={() => moveSectionOrder(section.id, -1)}
                onMoveDown={() => moveSectionOrder(section.id, 1)}
                onInsertFold={(pos) => insertFoldBreakAt(section.id, pos)}
                onShiftFold={(dir) => shiftFoldBreak(section.id, dir)}
                onRemoveFold={() => removeFoldBreak(section.id)}
              />
            ) : (
              <>
                <h2 className="font-display text-xl font-bold text-[#1A1816] diacritic-safe">
                  {section.title}
                </h2>
                <ArticleMarkdown
                  sectionId={section.id}
                  content={section.body}
                  onSelectCountry={onSelectCountry}
                  onSelectMacro={onSelectMacro}
                  onOpenTreaty={onOpenTreaty}
                />
              </>
            )}
          </section>
        ))}
      </div>

      {/* REFERENCES */}
      <ArticleReferences
        citations={article.citations}
        editMode={editMode && !previewMode}
        onRemoveCitation={removeCitation}
      />
    </div>
  );
}

function SectionMarkdownEditor({
  section,
  isFixedIntro,
  isFirstStandard,
  isLastStandard,
  isActive,
  onFocusSection,
  onCursorUpdate,
  onChange,
  onMoveUp,
  onMoveDown,
  onInsertFold,
  onShiftFold,
  onRemoveFold,
}: {
  section: ArticleSection;
  isFixedIntro: boolean;
  isFirstStandard: boolean;
  isLastStandard: boolean;
  isActive: boolean;
  onFocusSection: () => void;
  onCursorUpdate: (pos: number) => void;
  onChange: (nextBody: string) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onInsertFold: (cursorPos?: number) => void;
  onShiftFold: (delta: -1 | 1) => void;
  onRemoveFold: () => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const hasFold = /(?:<!--\s*fold\s*-->|\[\[MORE\]\])/i.test(section.body);

  return (
    <div
      className={`rounded border p-3.5 space-y-2 transition-colors ${
        isActive ? 'border-[#4B2E6B]/60 bg-[#FAF8F4]' : 'border-[#D6CCBC] bg-[#F6F2EA]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-base font-bold text-[#1A1816]">{section.title}</h3>
          {isFixedIntro && (
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#7A7167]">
              Fixed Top
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1 text-[11px]">
          {!hasFold ? (
            <button
              type="button"
              onClick={() => onInsertFold(textareaRef.current?.selectionStart)}
              title="Insert a Read More collapsible cutoff break"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#D6CCBC] bg-white hover:bg-[#EFEAE1] text-[#4B2E6B] cursor-pointer"
            >
              <Scissors className="w-3 h-3" />
              <span>Add Read More Break</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onShiftFold(-1)}
                title="Move Read More break earlier"
                className="px-1.5 py-0.5 rounded border border-[#D6CCBC] bg-white hover:bg-[#EFEAE1] text-[#3F3A34] cursor-pointer"
              >
                Break ↑
              </button>
              <button
                type="button"
                onClick={() => onShiftFold(1)}
                title="Move Read More break later"
                className="px-1.5 py-0.5 rounded border border-[#D6CCBC] bg-white hover:bg-[#EFEAE1] text-[#3F3A34] cursor-pointer"
              >
                Break ↓
              </button>
              <button
                type="button"
                onClick={onRemoveFold}
                className="px-1.5 py-0.5 rounded border border-[#E5BABA] bg-white hover:bg-[#FDF2F2] text-[#A61C1C] cursor-pointer"
              >
                Remove Break
              </button>
            </>
          )}

          {!isFixedIntro && (
            <>
              <button
                type="button"
                onClick={onMoveUp}
                disabled={isFirstStandard}
                title="Move section up"
                className="p-1 rounded border border-[#D6CCBC] bg-white hover:bg-[#EFEAE1] disabled:opacity-35 cursor-pointer"
              >
                <ArrowUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={onMoveDown}
                disabled={isLastStandard}
                title="Move section down"
                className="p-1 rounded border border-[#D6CCBC] bg-white hover:bg-[#EFEAE1] disabled:opacity-35 cursor-pointer"
              >
                <ArrowDown className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      </div>

      <textarea
        ref={textareaRef}
        rows={Math.min(18, Math.max(5, section.body.split('\n').length + 1))}
        value={section.body}
        onFocus={() => {
          onFocusSection();
          if (textareaRef.current) {
            onCursorUpdate(textareaRef.current.selectionStart);
          }
        }}
        onClick={(e) => onCursorUpdate(e.currentTarget.selectionStart)}
        onKeyUp={(e) => onCursorUpdate(e.currentTarget.selectionStart)}
        onChange={(e) => {
          onFocusSection();
          onCursorUpdate(e.currentTarget.selectionStart);
          onChange(e.target.value);
        }}
        className="w-full px-3 py-2 rounded border border-[#C9BFAF] bg-white text-[13.5px] leading-relaxed text-[#1A1816] font-sans focus:outline-none focus:border-[#4B2E6B] resize-y diacritic-safe"
      />
    </div>
  );
}
