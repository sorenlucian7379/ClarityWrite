import { BookmarkPlus, FileDown, FileText, History, Moon, Sun } from 'lucide-react';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenHistory: () => void;
  historyCount: number;
  onSaveDraft: () => void;
  onExportMarkdown: () => void;
  onExportPdf: () => void;
  hasText: boolean;
  savedJustNow: boolean;
}

export function Header({
  theme,
  onToggleTheme,
  onOpenHistory,
  historyCount,
  onSaveDraft,
  onExportMarkdown,
  onExportPdf,
  hasText,
  savedJustNow,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#workspace"
          className="font-display text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 dark:text-zinc-100"
        >
          ClarityWrite
        </a>

        {/* Zone 2: Clean single-line utility navigation */}
        <nav className="flex items-center gap-4 sm:gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400 overflow-x-auto">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 py-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span>History</span>
            <span className="font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
              ({historyCount})
            </span>
          </button>

          <button
            type="button"
            onClick={onSaveDraft}
            disabled={!hasText}
            className="inline-flex items-center gap-1.5 py-1.5 hover:text-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            <span>{savedJustNow ? 'Saved' : 'Save Draft'}</span>
          </button>

          <button
            type="button"
            onClick={onExportMarkdown}
            disabled={!hasText}
            className="hidden sm:inline-flex items-center gap-1.5 py-1.5 hover:text-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Markdown</span>
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            disabled={!hasText}
            className="hidden sm:inline-flex items-center gap-1.5 py-1.5 hover:text-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>Export PDF</span>
          </button>
        </nav>

        {/* Zone 3: Single primary appearance action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
