import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCheck,
  CheckCircle2,
  FileSearch,
  RefreshCw,
  X,
} from 'lucide-react';
import { GrammarIssue, IssueCategory } from '../types';
import { CATEGORY_STYLES } from '../utils/categoryStyles';

interface SuggestionsPanelProps {
  issues: GrammarIssue[];
  activeIssueId: string | null;
  onSelectAndJump: (issueId: string) => void;
  onAcceptFix: (issueId: string, replacement: string) => void;
  onDismissIssue: (issueId: string) => void;
  onAcceptAll: () => void;
  isChecking: boolean;
  hasChecked: boolean;
  hasText: boolean;
  writingScore: number | null;
  summary: string;
  errorMessage: string | null;
  onRetryCheck: () => void;
}

const CATEGORIES: IssueCategory[] = ['Spelling', 'Grammar', 'Punctuation', 'Clarity / Style'];

export function SuggestionsPanel({
  issues,
  activeIssueId,
  onSelectAndJump,
  onAcceptFix,
  onDismissIssue,
  onAcceptAll,
  isChecking,
  hasChecked,
  hasText,
  writingScore,
  summary,
  errorMessage,
  onRetryCheck,
}: SuggestionsPanelProps) {
  const [filterCategory, setFilterCategory] = useState<'All' | IssueCategory>('All');
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const countsByCategory = useMemo(() => {
    const counts: Record<IssueCategory, number> = {
      Spelling: 0,
      Grammar: 0,
      Punctuation: 0,
      'Clarity / Style': 0,
    };
    for (const issue of issues) {
      if (counts[issue.category] !== undefined) {
        counts[issue.category] += 1;
      }
    }
    return counts;
  }, [issues]);

  const filteredIssues = useMemo(() => {
    if (filterCategory === 'All') return issues;
    return issues.filter((issue) => issue.category === filterCategory);
  }, [issues, filterCategory]);

  // Reset filter to All if the currently selected category reaches 0
  useEffect(() => {
    if (filterCategory !== 'All' && countsByCategory[filterCategory] === 0) {
      setFilterCategory('All');
    }
  }, [countsByCategory, filterCategory]);

  // Scroll active card into view when selected from editor
  useEffect(() => {
    if (!activeIssueId) return;
    const node = cardRefs.current[activeIssueId];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeIssueId]);

  const displayScore = useMemo(() => {
    if (writingScore === null) return null;
    if (issues.length === 0 && hasChecked) return Math.max(writingScore, 98);
    return writingScore;
  }, [writingScore, issues.length, hasChecked]);

  return (
    <aside
      aria-label="Suggestions and Writing Review"
      className="flex flex-col rounded-xl border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none overflow-hidden"
    >
      {/* Panel Header: Score & Accept All */}
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-3.5 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Review & Suggestions
            </h2>
            {hasChecked && !isChecking && !errorMessage && (
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                {displayScore !== null && (
                  <>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Score {displayScore}/100
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>
                  {issues.length} {issues.length === 1 ? 'issue' : 'issues'} remaining
                </span>
              </div>
            )}
          </div>

          {issues.length > 0 && !isChecking && (
            <button
              type="button"
              onClick={onAcceptAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Accept All Fixes</span>
            </button>
          )}
        </div>

        {/* Unboxed Category Breakdown Summary */}
        {hasChecked && issues.length > 0 && !isChecking && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
            {CATEGORIES.map((cat) => {
              const count = countsByCategory[cat];
              if (count === 0) return null;
              const style = CATEGORY_STYLES[cat];
              return (
                <span key={cat} className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <span className={`h-2 w-2 rounded-full ${style.dotClass}`} aria-hidden="true" />
                  <span className={style.textClass}>
                    {count} {style.shortLabel}
                  </span>
                </span>
              );
            })}
          </div>
        )}

        {/* Interactive Category Filter Tabs */}
        {issues.length > 0 && !isChecking && (
          <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800/80">
            <button
              type="button"
              onClick={() => setFilterCategory('All')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterCategory === 'All'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              All ({issues.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = countsByCategory[cat];
              if (count === 0) return null;
              const style = CATEGORY_STYLES[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterCategory === cat
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {style.shortLabel} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Panel Body */}
      <div className="flex-1 overflow-y-auto p-4 max-h-[600px] lg:max-h-[620px]">
        {/* Error Banner */}
        {errorMessage && !isChecking && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <div className="flex-1">
                <p className="font-medium">Unable to check text</p>
                <p className="mt-1 text-xs text-rose-700 dark:text-rose-300">{errorMessage}</p>
                {hasText && (
                  <button
                    type="button"
                    onClick={onRetryCheck}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-medium text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-zinc-900 dark:text-rose-200 dark:hover:bg-rose-900/40 cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    <span>Try again</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {isChecking && (
          <div className="space-y-3" aria-busy="true" aria-label="Analyzing writing">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="flex items-center justify-between">
                  <div className="h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-4 w-12 rounded bg-zinc-200 dark:bg-zinc-800" />
                </div>
                <div className="mt-3 h-5 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="mt-2 h-3.5 w-full rounded bg-zinc-100 dark:bg-zinc-800/70" />
                <div className="mt-4 flex gap-2">
                  <div className="h-8 w-24 rounded-md bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-8 w-20 rounded-md bg-zinc-100 dark:bg-zinc-800/70" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Initial Unchecked State */}
        {!isChecking && !errorMessage && !hasChecked && (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-400">
              <FileSearch className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Ready to review your writing
            </h3>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              Type or paste your text in the editor, pick your target tone, and click{' '}
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Check Grammar</span>{' '}
              or load one of the sample texts.
            </p>
          </div>
        )}

        {/* Clean State (0 Issues Found) */}
        {!isChecking && !errorMessage && hasChecked && issues.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-400">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Looks great! No issues found
            </h3>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              {summary || 'Your spelling, grammar, punctuation, and clarity look clean and ready to share.'}
            </p>
          </div>
        )}

        {/* Issue Cards List */}
        {!isChecking && !errorMessage && filteredIssues.length > 0 && (
          <div className="space-y-3">
            {summary && (
              <p className="px-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {summary}
              </p>
            )}

            {filteredIssues.map((issue) => {
              const style = CATEGORY_STYLES[issue.category];
              const isActive = issue.id === activeIssueId;
              const primaryReplacement = issue.replacements[0] ?? '';

              return (
                <div
                  key={issue.id}
                  ref={(el) => {
                    cardRefs.current[issue.id] = el;
                  }}
                  onClick={() => onSelectAndJump(issue.id)}
                  className={`group rounded-lg border p-3.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-emerald-600 bg-emerald-50/30 ring-2 ring-emerald-600/15 dark:border-emerald-500 dark:bg-emerald-950/20 dark:ring-emerald-500/20'
                      : 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700'
                  }`}
                >
                  {/* Category Header */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${style.badgeTextClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${style.dotClass}`} aria-hidden="true" />
                      <span>{style.label}</span>
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDismissIssue(issue.id);
                      }}
                      aria-label={`Dismiss ${issue.category} suggestion`}
                      title="Dismiss suggestion"
                      className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Original -> Replacement Preview */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm">
                    <span className="rounded bg-rose-50 px-1.5 py-0.5 font-medium text-rose-700 line-through decoration-rose-400 dark:bg-rose-950/50 dark:text-rose-300">
                      {issue.original}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                      {primaryReplacement || '(remove)'}
                    </span>
                  </div>

                  {/* Explanation */}
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {issue.explanation}
                  </p>

                  {/* Actions: Accept Fix + Optional Alternatives + Dismiss */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAcceptFix(issue.id, primaryReplacement);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Accept Fix</span>
                    </button>

                    {issue.replacements.slice(1, 3).map((alt, altIdx) => (
                      <button
                        key={`${issue.id}-alt-${altIdx}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAcceptFix(issue.id, alt);
                        }}
                        className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Use &ldquo;{alt}&rdquo;
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDismissIssue(issue.id);
                      }}
                      className="ml-auto rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
