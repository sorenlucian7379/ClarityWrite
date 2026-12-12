import { Clock, Trash2, X } from 'lucide-react';
import { DraftHistoryItem } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: DraftHistoryItem[];
  onLoadDraft: (item: DraftHistoryItem) => void;
  onDeleteDraft: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  items,
  onLoadDraft,
  onDeleteDraft,
  onClearAll,
}: HistoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div>
            <h2
              id="history-drawer-title"
              className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              Saved Draft History
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Stored locally in your browser
            </p>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close draft history"
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Drawer List */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-800/60">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                No saved drafts yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
                Drafts are saved automatically after each grammar check, or whenever you click Save
                Draft.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const formattedDate = new Date(item.updatedAt).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={item.id}
                    className="rounded-lg border border-zinc-200 bg-white p-3.5 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-zinc-900 line-clamp-1 dark:text-zinc-100">
                        {item.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onDeleteDraft(item.id)}
                        aria-label="Delete draft"
                        className="rounded p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="mt-1 text-xs text-zinc-600 line-clamp-2 dark:text-zinc-400">
                      {item.text}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                      <span>{item.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.wordCount} words</span>
                      {item.score !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Score {item.score}/100</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{formattedDate}</span>
                    </div>

                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => onLoadDraft(item)}
                        className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                      >
                        Restore Draft
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
