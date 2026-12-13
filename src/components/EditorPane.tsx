import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eraser,
  FileDown,
  FileText,
  Loader2,
  Sparkles,
  Undo2,
  Upload,
} from 'lucide-react';
import { SAMPLE_TEXTS, SampleTextItem } from '../data/samples';
import { GrammarIssue, ToneOption } from '../types';
import { CATEGORY_STYLES } from '../utils/categoryStyles';
import { TextMetrics } from '../utils/textUtils';

interface EditorPaneProps {
  text: string;
  onChangeText: (nextText: string) => void;
  tone: ToneOption;
  onChangeTone: (nextTone: ToneOption) => void;
  issues: GrammarIssue[];
  activeIssueId: string | null;
  onSelectIssue: (issueId: string | null) => void;
  onCheckGrammar: () => void;
  onPolishText: () => void;
  isChecking: boolean;
  isPolishing: boolean;
  autoCheck: boolean;
  onToggleAutoCheck: () => void;
  onUndo: () => void;
  canUndo: boolean;
  onClear: () => void;
  onLoadSample: (sample: SampleTextItem) => void;
  metrics: TextMetrics;
  onExportMarkdown: () => void;
  onExportPdf: () => void;
  jumpRequestToken: number;
}

const TONE_OPTIONS: ToneOption[] = ['General', 'Professional / Email', 'Academic', 'Casual'];

export function EditorPane({
  text,
  onChangeText,
  tone,
  onChangeTone,
  issues,
  activeIssueId,
  onSelectIssue,
  onCheckGrammar,
  onPolishText,
  isChecking,
  isPolishing,
  autoCheck,
  onToggleAutoCheck,
  onUndo,
  canUndo,
  onClear,
  onLoadSample,
  metrics,
  onExportMarkdown,
  onExportPdf,
  jumpRequestToken,
}: EditorPaneProps) {
  const [viewMode, setViewMode] = useState<'write' | 'annotated'>('write');
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const annotatedContainerRef = useRef<HTMLDivElement | null>(null);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy via temporary textarea
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const syncScroll = () => {
    if (textareaRef.current && backdropRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  // Detect if cursor clicked inside an issue span in Write mode
  const handleTextareaCursorActivity = () => {
    const el = textareaRef.current;
    if (!el || issues.length === 0) return;
    const pos = el.selectionStart;
    const hit = issues.find((issue) => pos >= issue.start && pos <= issue.end);
    if (hit && hit.id !== activeIssueId) {
      onSelectIssue(hit.id);
    }
  };

  // Jump to & highlight span when user clicks an issue card
  useEffect(() => {
    if (!activeIssueId || jumpRequestToken === 0) return;
    const issue = issues.find((item) => item.id === activeIssueId);
    if (!issue) return;

    if (viewMode === 'write' && textareaRef.current) {
      const el = textareaRef.current;
      el.focus();
      el.setSelectionRange(issue.start, issue.end);
      // Scroll roughly to selection line
      const textBefore = text.slice(0, issue.start);
      const lineNumber = textBefore.split('\n').length;
      const approxTop = Math.max(0, (lineNumber - 3) * 28);
      el.scrollTo({ top: approxTop, behavior: 'smooth' });
      if (backdropRef.current) {
        backdropRef.current.scrollTop = approxTop;
      }
    } else if (viewMode === 'annotated' && annotatedContainerRef.current) {
      const targetMark = annotatedContainerRef.current.querySelector(
        `[data-issue-id="${issue.id}"]`
      );
      if (targetMark instanceof HTMLElement) {
        targetMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [jumpRequestToken]);

  const segments = useMemo(() => {
    if (issues.length === 0) {
      return [{ type: 'plain' as const, text, key: 'plain-all' }];
    }
    const result: Array<
      | { type: 'plain'; text: string; key: string }
      | { type: 'issue'; text: string; issue: GrammarIssue; key: string }
    > = [];
    let cursor = 0;

    for (const issue of issues) {
      if (issue.start < cursor || issue.end > text.length) continue;
      if (issue.start > cursor) {
        result.push({
          type: 'plain',
          text: text.slice(cursor, issue.start),
          key: `plain-${cursor}-${issue.start}`,
        });
      }
      result.push({
        type: 'issue',
        text: text.slice(issue.start, issue.end),
        issue,
        key: issue.id,
      });
      cursor = issue.end;
    }

    if (cursor < text.length) {
      result.push({
        type: 'plain',
        text: text.slice(cursor),
        key: `plain-${cursor}-end`,
      });
    }

    return result;
  }, [text, issues]);

  return (
    <section
      id="workspace-editor"
      aria-label="Writing Editor"
      className="flex flex-col rounded-xl border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none overflow-hidden"
    >
      {/* Top Workspace Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        {/* Sample Texts */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
            Try sample:
          </span>
          {SAMPLE_TEXTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onLoadSample(sample)}
              className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>

        {/* Utility Tools */}
        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.markdown,text/plain,text/markdown"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Upload .txt or .md draft"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload</span>
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo last change"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-700 dark:text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40 disabled:cursor-not-allowed dark:text-zinc-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Action & Tone Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/70 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-center gap-3">
          {/* Tone Selector */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="tone-select"
              className="text-xs font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap"
            >
              Tone:
            </label>
            <select
              id="tone-select"
              value={tone}
              onChange={(e) => onChangeTone(e.target.value as ToneOption)}
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 cursor-pointer"
            >
              {TONE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Write vs Annotated Mode Switch */}
          <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setViewMode('write')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'write'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setViewMode('annotated')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'annotated'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              Highlighted View
            </button>
          </div>

          {/* Auto-check toggle */}
          <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300 cursor-pointer select-none whitespace-nowrap">
            <button
              type="button"
              role="switch"
              aria-checked={autoCheck}
              onClick={onToggleAutoCheck}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                autoCheck
                  ? 'bg-emerald-600 dark:bg-emerald-500'
                  : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  autoCheck ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </button>
            <span>Auto-check</span>
          </label>
        </div>

        {/* Primary Check & Polish Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPolishText}
            disabled={!text.trim() || isPolishing || isChecking}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 disabled:opacity-45 disabled:cursor-not-allowed dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPolishing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            )}
            <span>Polish Entire Text</span>
          </button>

          <button
            type="button"
            onClick={onCheckGrammar}
            disabled={!text.trim() || isChecking}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isChecking && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            <span>{isChecking ? 'Checking...' : 'Check Grammar'}</span>
          </button>
        </div>
      </div>

      {/* Main Writing Canvas */}
      <div className="relative min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] flex-1 bg-white dark:bg-zinc-900">
        {viewMode === 'write' ? (
          <div className="relative h-full min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] w-full">
            {/* Synchronized Underlay Backdrop for Visual Issue Underlines */}
            <div
              ref={backdropRef}
              aria-hidden="true"
              className="editor-typography pointer-events-none absolute inset-0 overflow-y-auto whitespace-pre-wrap break-words px-6 py-5 text-transparent select-none"
            >
              {segments.map((seg) => {
                if (seg.type === 'plain') {
                  return <span key={seg.key}>{seg.text}</span>;
                }
                const style = CATEGORY_STYLES[seg.issue.category];
                const isActive = seg.issue.id === activeIssueId;
                return (
                  <mark
                    key={seg.key}
                    className={`rounded-xs text-transparent underline decoration-2 underline-offset-4 ${
                      style.underlineClass
                    } ${isActive ? style.activeHighlightBgClass : style.highlightBgClass}`}
                  >
                    {seg.text}
                  </mark>
                );
              })}
              {text.endsWith('\n') ? '\n ' : ''}
            </div>

            {/* Real Editable Textarea */}
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => onChangeText(e.target.value)}
              onScroll={syncScroll}
              onClick={handleTextareaCursorActivity}
              onKeyUp={handleTextareaCursorActivity}
              spellCheck={false}
              placeholder="Start typing, paste your draft, upload a .txt/.md file, or click a sample text above to check grammar, spelling, punctuation, and clarity..."
              aria-label="Draft text editor"
              className="editor-typography relative z-10 h-full min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] w-full resize-none bg-transparent px-6 py-5 text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>
        ) : (
          <div
            ref={annotatedContainerRef}
            className="editor-typography h-full min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] overflow-y-auto whitespace-pre-wrap break-words px-6 py-5 text-zinc-900 dark:text-zinc-100"
          >
            {text.length === 0 ? (
              <p className="text-zinc-400 dark:text-zinc-500">
                No text to inspect yet. Switch to Editor or load a sample text to begin.
              </p>
            ) : (
              segments.map((seg) => {
                if (seg.type === 'plain') {
                  return <span key={seg.key}>{seg.text}</span>;
                }
                const style = CATEGORY_STYLES[seg.issue.category];
                const isActive = seg.issue.id === activeIssueId;
                return (
                  <button
                    key={seg.key}
                    type="button"
                    data-issue-id={seg.issue.id}
                    onClick={() => onSelectIssue(seg.issue.id)}
                    title={`${seg.issue.category}: ${seg.issue.explanation}`}
                    className={`inline cursor-pointer rounded-xs text-left underline decoration-2 underline-offset-4 transition-colors ${
                      style.underlineClass
                    } ${isActive ? style.activeHighlightBgClass : style.highlightBgClass}`}
                  >
                    {seg.text}
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Footer Status Bar */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/70 px-4 py-2.5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
        <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
          <span>{metrics.words} words</span>
          <span aria-hidden="true">·</span>
          <span>{metrics.characters} characters</span>
          <span aria-hidden="true">·</span>
          <span>{metrics.readingTimeLabel}</span>
        </div>

        {/* Mobile Export Shortcut */}
        <div className="flex sm:hidden items-center gap-3">
          <button
            type="button"
            onClick={onExportMarkdown}
            disabled={!text}
            className="inline-flex items-center gap-1 hover:text-zinc-900 disabled:opacity-40 dark:hover:text-zinc-100"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>MD</span>
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            disabled={!text}
            className="inline-flex items-center gap-1 hover:text-zinc-900 disabled:opacity-40 dark:hover:text-zinc-100"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PDF</span>
          </button>
        </div>

        <div className="hidden sm:block text-zinc-400 dark:text-zinc-500">
          {issues.length > 0
            ? 'Click any underlined phrase or issue card to jump to it'
            : 'Drafts are stored locally in your browser'}
        </div>
      </footer>
    </section>
  );
}
