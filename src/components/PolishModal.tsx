import { useMemo, useState } from 'react';
import { Check, Copy, Loader2, Sparkles, X } from 'lucide-react';
import { PolishResponse, ToneOption } from '../types';
import { computeWordDiff } from '../utils/textUtils';

interface PolishModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalText: string;
  polishResult: PolishResponse | null;
  isLoading: boolean;
  errorMessage: string | null;
  tone: ToneOption;
  onApplyPolished: (polishedText: string) => void;
  onRetry: () => void;
}

export function PolishModal({
  isOpen,
  onClose,
  originalText,
  polishResult,
  isLoading,
  errorMessage,
  tone,
  onApplyPolished,
  onRetry,
}: PolishModalProps) {
  const [viewMode, setViewMode] = useState<'side-by-side' | 'unified'>('side-by-side');
  const [copied, setCopied] = useState(false);

  const diffSegments = useMemo(() => {
    if (!polishResult) return [];
    return computeWordDiff(originalText, polishResult.polishedText);
  }, [originalText, polishResult]);

  if (!isOpen) return null;

  const handleCopyPolished = async () => {
    if (!polishResult?.polishedText) return;
    try {
      await navigator.clipboard.writeText(polishResult.polishedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="polish-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <div>
              <h2
                id="polish-modal-title"
                className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100"
              >
                Polish Entire Text
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Tone: {polishResult?.toneApplied ?? tone}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {polishResult && !isLoading && (
              <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-700 dark:bg-zinc-800">
                <button
                  type="button"
                  onClick={() => setViewMode('side-by-side')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'side-by-side'
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  Side-by-Side
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('unified')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'unified'
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  Unified Diff
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close polish modal"
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-emerald-600 dark:text-emerald-400" />
              <p className="mt-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Polishing your draft for {tone} tone...
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Refining grammar, flow, and clarity while preserving your meaning.
              </p>
            </div>
          )}

          {errorMessage && !isLoading && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
              <p className="font-medium">Could not polish text</p>
              <p className="mt-1 text-xs">{errorMessage}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-zinc-900 dark:text-rose-200 cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}

          {polishResult && !isLoading && !errorMessage && (
            <>
              {/* Summary of Key Changes */}
              {polishResult.summaryOfChanges.length > 0 && (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-800/40">
                  <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Summary of Key Changes
                  </h3>
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-2 text-xs text-zinc-700 dark:text-zinc-300">
                    {polishResult.summaryOfChanges.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Comparison View */}
              {viewMode === 'side-by-side' ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Original */}
                  <div className="flex flex-col rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/60 overflow-hidden">
                    <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                      Original Draft
                    </div>
                    <div className="whitespace-pre-wrap p-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {diffSegments.map((seg, idx) => {
                        if (seg.type === 'added') return null;
                        if (seg.type === 'removed') {
                          return (
                            <span
                              key={idx}
                              className="rounded bg-rose-100 px-0.5 text-rose-800 line-through decoration-rose-400 dark:bg-rose-950/70 dark:text-rose-300"
                            >
                              {seg.value}
                            </span>
                          );
                        }
                        return <span key={idx}>{seg.value}</span>;
                      })}
                    </div>
                  </div>

                  {/* Polished */}
                  <div className="flex flex-col rounded-lg border border-emerald-200 bg-white dark:border-emerald-900/60 dark:bg-zinc-950/60 overflow-hidden">
                    <div className="border-b border-emerald-200 bg-emerald-50/60 px-4 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
                      Polished Version
                    </div>
                    <div className="whitespace-pre-wrap p-4 text-sm leading-relaxed text-zinc-900 dark:text-zinc-100">
                      {diffSegments.map((seg, idx) => {
                        if (seg.type === 'removed') return null;
                        if (seg.type === 'added') {
                          return (
                            <span
                              key={idx}
                              className="rounded bg-emerald-100 px-0.5 font-medium text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-200"
                            >
                              {seg.value}
                            </span>
                          );
                        }
                        return <span key={idx}>{seg.value}</span>;
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-900 dark:text-zinc-100">
                    {diffSegments.map((seg, idx) => {
                      if (seg.type === 'removed') {
                        return (
                          <span
                            key={idx}
                            className="rounded bg-rose-100 px-0.5 text-rose-800 line-through decoration-rose-400 dark:bg-rose-950/70 dark:text-rose-300"
                          >
                            {seg.value}
                          </span>
                        );
                      }
                      if (seg.type === 'added') {
                        return (
                          <span
                            key={idx}
                            className="rounded bg-emerald-100 px-0.5 font-medium text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-200"
                          >
                            {seg.value}
                          </span>
                        );
                      }
                      return <span key={idx}>{seg.value}</span>;
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-200 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/80">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
          >
            Close
          </button>

          {polishResult && !isLoading && (
            <>
              <button
                type="button"
                onClick={handleCopyPolished}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Polished</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onApplyPolished(polishResult.polishedText)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Replace Draft with Polished Text</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
