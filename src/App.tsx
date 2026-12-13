import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EditorPane } from './components/EditorPane';
import { Header } from './components/Header';
import { HistoryDrawer } from './components/HistoryDrawer';
import { PolishModal } from './components/PolishModal';
import { SuggestionsPanel } from './components/SuggestionsPanel';
import { SampleTextItem } from './data/samples';
import { CheckResponse, DraftHistoryItem, GrammarIssue, PolishResponse, ToneOption } from './types';
import { exportAsMarkdown, exportAsPdf } from './utils/exportUtils';
import {
  applyAllFixes,
  applySingleFix,
  computeTextMetrics,
  deriveTitleFromText,
  resolveIssueOffsets,
} from './utils/textUtils';

const HISTORY_STORAGE_KEY = 'claritywrite_history_v1';
const THEME_STORAGE_KEY = 'claritywrite_theme_v1';
const DRAFT_STORAGE_KEY = 'claritywrite_active_draft_v1';

interface UndoSnapshot {
  text: string;
  issues: GrammarIssue[];
  writingScore: number | null;
  hasChecked: boolean;
}

function adjustIssuesForManualEdit(
  prevText: string,
  nextText: string,
  issues: GrammarIssue[]
): GrammarIssue[] {
  if (issues.length === 0 || prevText === nextText) return issues;

  let prefix = 0;
  const minLen = Math.min(prevText.length, nextText.length);
  while (prefix < minLen && prevText[prefix] === nextText[prefix]) {
    prefix++;
  }

  let suffix = 0;
  while (
    suffix < minLen - prefix &&
    prevText[prevText.length - 1 - suffix] === nextText[nextText.length - 1 - suffix]
  ) {
    suffix++;
  }

  const editStart = prefix;
  const prevEditEnd = prevText.length - suffix;
  const delta = nextText.length - prevText.length;

  return issues.flatMap((issue) => {
    if (issue.end <= editStart) {
      return [issue];
    }
    if (issue.start >= prevEditEnd) {
      const nextStart = issue.start + delta;
      const nextEnd = issue.end + delta;
      if (nextText.slice(nextStart, nextEnd) === issue.original) {
        return [{ ...issue, start: nextStart, end: nextEnd }];
      }
      return [];
    }
    return [];
  });
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [text, setText] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(DRAFT_STORAGE_KEY) ?? '';
  });
  const [tone, setTone] = useState<ToneOption>('General');
  const [issues, setIssues] = useState<GrammarIssue[]>([]);
  const [activeIssueId, setActiveIssueId] = useState<string | null>(null);
  const [jumpRequestToken, setJumpRequestToken] = useState<number>(0);

  const [isChecking, setIsChecking] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);
  const [writingScore, setWritingScore] = useState<number | null>(null);
  const [summary, setSummary] = useState<string>('');
  const [checkError, setCheckError] = useState<string | null>(null);

  const [autoCheck, setAutoCheck] = useState(false);
  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>([]);

  const [isPolishOpen, setIsPolishOpen] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [polishResult, setPolishResult] = useState<PolishResponse | null>(null);
  const [polishError, setPolishError] = useState<string | null>(null);

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [savedJustNow, setSavedJustNow] = useState(false);
  const [historyItems, setHistoryItems] = useState<DraftHistoryItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const checkAbortRef = useRef<AbortController | null>(null);
  const lastTypingUndoAtRef = useRef<number>(0);
  const skipNextAutoCheckRef = useRef<boolean>(false);

  const metrics = useMemo(() => computeTextMetrics(text), [text]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(DRAFT_STORAGE_KEY, text);
  }, [text]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(historyItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [historyItems]);

  const pushUndoSnapshot = useCallback(
    (snapshotText: string, snapshotIssues: GrammarIssue[], score: number | null, checked: boolean) => {
      setUndoStack((prev) => [
        ...prev.slice(-24),
        { text: snapshotText, issues: snapshotIssues, writingScore: score, hasChecked: checked },
      ]);
    },
    []
  );

  const saveDraftToHistory = useCallback(
    (draftText: string, draftTone: ToneOption, score: number | null, issuesCount: number) => {
      if (!draftText.trim()) return;
      const draftMetrics = computeTextMetrics(draftText);
      const entry: DraftHistoryItem = {
        id: `draft-${Date.now()}`,
        title: deriveTitleFromText(draftText),
        text: draftText,
        tone: draftTone,
        wordCount: draftMetrics.words,
        score,
        issuesCount,
        updatedAt: new Date().toISOString(),
      };

      setHistoryItems((prev) => {
        const filtered = prev.filter((item) => item.text !== draftText);
        return [entry, ...filtered].slice(0, 30);
      });
    },
    []
  );

  const runGrammarCheck = useCallback(
    async (targetText: string, targetTone: ToneOption) => {
      if (!targetText.trim()) {
        setCheckError('Please enter or paste some text before checking grammar.');
        return;
      }

      if (checkAbortRef.current) {
        checkAbortRef.current.abort();
      }
      const controller = new AbortController();
      checkAbortRef.current = controller;

      setIsChecking(true);
      setCheckError(null);

      try {
        const res = await fetch('/api/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: targetText, tone: targetTone }),
          signal: controller.signal,
        });

        const rawBody = await res.text();
        let parsed: (CheckResponse & { error?: string }) | null = null;
        try {
          parsed = rawBody ? (JSON.parse(rawBody) as CheckResponse & { error?: string }) : null;
        } catch {
          parsed = null;
        }

        if (!res.ok) {
          throw new Error(
            parsed?.error ||
              (res.status === 502 || res.status === 504
                ? 'The request timed out while checking your text. Please try again.'
                : `Unable to check grammar (HTTP ${res.status}). Please try again.`)
          );
        }

        if (!parsed || !Array.isArray(parsed.issues)) {
          throw new Error('Received an unexpected response from the server. Please try again.');
        }

        const resolved = resolveIssueOffsets(targetText, parsed.issues);
        setIssues(resolved);
        setActiveIssueId(resolved[0]?.id ?? null);
        setWritingScore(parsed.writingScore);
        setSummary(parsed.summary);
        setHasChecked(true);
        saveDraftToHistory(targetText, targetTone, parsed.writingScore, resolved.length);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setCheckError(
          err instanceof Error ? err.message : 'Unable to connect to the grammar service.'
        );
      } finally {
        if (checkAbortRef.current === controller) {
          setIsChecking(false);
        }
      }
    },
    [saveDraftToHistory]
  );

  // Debounced auto-check when enabled
  useEffect(() => {
    if (!autoCheck) return;
    if (skipNextAutoCheckRef.current) {
      skipNextAutoCheckRef.current = false;
      return;
    }
    if (!text.trim()) {
      setIssues([]);
      setHasChecked(false);
      setWritingScore(null);
      setSummary('');
      return;
    }

    const timer = window.setTimeout(() => {
      runGrammarCheck(text, tone);
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [text, tone, autoCheck, runGrammarCheck]);

  const handleChangeText = (nextText: string) => {
    const now = Date.now();
    if (now - lastTypingUndoAtRef.current > 1000) {
      pushUndoSnapshot(text, issues, writingScore, hasChecked);
      lastTypingUndoAtRef.current = now;
    }
    const updatedIssues = adjustIssuesForManualEdit(text, nextText, issues);
    setText(nextText);
    setIssues(updatedIssues);
    if (checkError) setCheckError(null);
    if (!nextText.trim()) {
      setHasChecked(false);
      setWritingScore(null);
      setSummary('');
      setActiveIssueId(null);
    }
  };

  const handleLoadSample = (sample: SampleTextItem) => {
    if (text.trim()) {
      pushUndoSnapshot(text, issues, writingScore, hasChecked);
    }
    skipNextAutoCheckRef.current = true;
    setText(sample.text);
    setTone(sample.tone);
    setIssues([]);
    setActiveIssueId(null);
    setCheckError(null);
    runGrammarCheck(sample.text, sample.tone);
  };

  const handleAcceptFix = (issueId: string, replacement: string) => {
    pushUndoSnapshot(text, issues, writingScore, hasChecked);
    skipNextAutoCheckRef.current = true;
    const { newText, remainingIssues } = applySingleFix(text, issues, issueId, replacement);
    setText(newText);
    setIssues(remainingIssues);
    if (activeIssueId === issueId) {
      setActiveIssueId(remainingIssues[0]?.id ?? null);
    }
    if (remainingIssues.length === 0) {
      setWritingScore(100);
      setSummary('All detected issues have been resolved.');
    }
  };

  const handleDismissIssue = (issueId: string) => {
    const remaining = issues.filter((item) => item.id !== issueId);
    setIssues(remaining);
    if (activeIssueId === issueId) {
      setActiveIssueId(remaining[0]?.id ?? null);
    }
  };

  const handleAcceptAll = () => {
    if (issues.length === 0) return;
    pushUndoSnapshot(text, issues, writingScore, hasChecked);
    skipNextAutoCheckRef.current = true;
    const { newText } = applyAllFixes(text, issues);
    setText(newText);
    setIssues([]);
    setActiveIssueId(null);
    setWritingScore(100);
    setSummary('All suggested corrections have been applied.');
    saveDraftToHistory(newText, tone, 100, 0);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    skipNextAutoCheckRef.current = true;
    setUndoStack((prev) => prev.slice(0, -1));
    setText(last.text);
    setIssues(last.issues);
    setWritingScore(last.writingScore);
    setHasChecked(last.hasChecked);
    setActiveIssueId(last.issues[0]?.id ?? null);
    setCheckError(null);
  };

  const handleClear = () => {
    if (!text) return;
    pushUndoSnapshot(text, issues, writingScore, hasChecked);
    skipNextAutoCheckRef.current = true;
    setText('');
    setIssues([]);
    setActiveIssueId(null);
    setHasChecked(false);
    setWritingScore(null);
    setSummary('');
    setCheckError(null);
  };

  const handlePolishText = async () => {
    if (!text.trim()) {
      setCheckError('Please enter some text before polishing.');
      return;
    }

    setIsPolishOpen(true);
    setIsPolishing(true);
    setPolishError(null);
    setPolishResult(null);

    try {
      const res = await fetch('/api/polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, tone }),
      });

      const rawBody = await res.text();
      let parsed: (PolishResponse & { error?: string }) | null = null;
      try {
        parsed = rawBody ? (JSON.parse(rawBody) as PolishResponse & { error?: string }) : null;
      } catch {
        parsed = null;
      }

      if (!res.ok) {
        throw new Error(
          parsed?.error ||
            (res.status === 502 || res.status === 504
              ? 'The request timed out while polishing your text. Please try again.'
              : `Unable to polish text (HTTP ${res.status}). Please try again.`)
        );
      }

      if (!parsed || typeof parsed.polishedText !== 'string') {
        throw new Error('Received an unexpected response from the server. Please try again.');
      }

      setPolishResult(parsed);
    } catch (err) {
      setPolishError(
        err instanceof Error ? err.message : 'Unable to polish text right now.'
      );
    } finally {
      setIsPolishing(false);
    }
  };

  const handleApplyPolished = (polishedText: string) => {
    pushUndoSnapshot(text, issues, writingScore, hasChecked);
    skipNextAutoCheckRef.current = true;
    setText(polishedText);
    setIssues([]);
    setActiveIssueId(null);
    setHasChecked(true);
    setWritingScore(99);
    setSummary('Draft updated with full AI polish.');
    setIsPolishOpen(false);
    saveDraftToHistory(polishedText, tone, 99, 0);
  };

  const handleSelectAndJump = (issueId: string) => {
    setActiveIssueId(issueId);
    setJumpRequestToken((prev) => prev + 1);
  };

  const handleManualSaveDraft = () => {
    if (!text.trim()) return;
    saveDraftToHistory(text, tone, writingScore, issues.length);
    setSavedJustNow(true);
    setTimeout(() => setSavedJustNow(false), 1800);
  };

  const handleLoadFromHistory = (item: DraftHistoryItem) => {
    if (text.trim() && text !== item.text) {
      pushUndoSnapshot(text, issues, writingScore, hasChecked);
    }
    skipNextAutoCheckRef.current = true;
    setText(item.text);
    setTone(item.tone);
    setIssues([]);
    setHasChecked(false);
    setWritingScore(item.score);
    setSummary('');
    setCheckError(null);
    setIsHistoryOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyCount={historyItems.length}
        onSaveDraft={handleManualSaveDraft}
        onExportMarkdown={() => text.trim() && exportAsMarkdown(text, tone, writingScore)}
        onExportPdf={() => text.trim() && exportAsPdf(text, tone, writingScore)}
        hasText={Boolean(text.trim())}
        savedJustNow={savedJustNow}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,1fr)] items-start">
          <EditorPane
            text={text}
            onChangeText={handleChangeText}
            tone={tone}
            onChangeTone={(nextTone) => {
              setTone(nextTone);
            }}
            issues={issues}
            activeIssueId={activeIssueId}
            onSelectIssue={setActiveIssueId}
            onCheckGrammar={() => runGrammarCheck(text, tone)}
            onPolishText={handlePolishText}
            isChecking={isChecking}
            isPolishing={isPolishing}
            autoCheck={autoCheck}
            onToggleAutoCheck={() => setAutoCheck((prev) => !prev)}
            onUndo={handleUndo}
            canUndo={undoStack.length > 0}
            onClear={handleClear}
            onLoadSample={handleLoadSample}
            metrics={metrics}
            onExportMarkdown={() => text.trim() && exportAsMarkdown(text, tone, writingScore)}
            onExportPdf={() => text.trim() && exportAsPdf(text, tone, writingScore)}
            jumpRequestToken={jumpRequestToken}
          />

          <SuggestionsPanel
            issues={issues}
            activeIssueId={activeIssueId}
            onSelectAndJump={handleSelectAndJump}
            onAcceptFix={handleAcceptFix}
            onDismissIssue={handleDismissIssue}
            onAcceptAll={handleAcceptAll}
            isChecking={isChecking}
            hasChecked={hasChecked}
            hasText={Boolean(text.trim())}
            writingScore={writingScore}
            summary={summary}
            errorMessage={checkError}
            onRetryCheck={() => runGrammarCheck(text, tone)}
          />
        </div>
      </main>

      <PolishModal
        isOpen={isPolishOpen}
        onClose={() => setIsPolishOpen(false)}
        originalText={text}
        polishResult={polishResult}
        isLoading={isPolishing}
        errorMessage={polishError}
        tone={tone}
        onApplyPolished={handleApplyPolished}
        onRetry={handlePolishText}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        items={historyItems}
        onLoadDraft={handleLoadFromHistory}
        onDeleteDraft={(id) =>
          setHistoryItems((prev) => prev.filter((item) => item.id !== id))
        }
        onClearAll={() => setHistoryItems([])}
      />
    </div>
  );
}
