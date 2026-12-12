import { IssueCategory } from '../types';

export interface CategoryStyle {
  label: string;
  shortLabel: string;
  textClass: string;
  underlineClass: string;
  highlightBgClass: string;
  activeHighlightBgClass: string;
  badgeTextClass: string;
  dotClass: string;
}

export const CATEGORY_STYLES: Record<IssueCategory, CategoryStyle> = {
  Spelling: {
    label: 'Spelling',
    shortLabel: 'Spelling',
    textClass: 'text-rose-700 dark:text-rose-400',
    underlineClass: 'decoration-rose-500 dark:decoration-rose-400',
    highlightBgClass: 'bg-rose-500/12 dark:bg-rose-400/15',
    activeHighlightBgClass: 'bg-rose-500/25 dark:bg-rose-400/30 ring-1 ring-rose-500/50',
    badgeTextClass: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800/70',
    dotClass: 'bg-rose-500',
  },
  Grammar: {
    label: 'Grammar',
    shortLabel: 'Grammar',
    textClass: 'text-amber-700 dark:text-amber-400',
    underlineClass: 'decoration-amber-500 dark:decoration-amber-400',
    highlightBgClass: 'bg-amber-500/12 dark:bg-amber-400/15',
    activeHighlightBgClass: 'bg-amber-500/25 dark:bg-amber-400/30 ring-1 ring-amber-500/50',
    badgeTextClass: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/70',
    dotClass: 'bg-amber-500',
  },
  Punctuation: {
    label: 'Punctuation',
    shortLabel: 'Punctuation',
    textClass: 'text-blue-700 dark:text-blue-400',
    underlineClass: 'decoration-blue-500 dark:decoration-blue-400',
    highlightBgClass: 'bg-blue-500/12 dark:bg-blue-400/15',
    activeHighlightBgClass: 'bg-blue-500/25 dark:bg-blue-400/30 ring-1 ring-blue-500/50',
    badgeTextClass: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/70',
    dotClass: 'bg-blue-500',
  },
  'Clarity / Style': {
    label: 'Clarity / Style',
    shortLabel: 'Clarity',
    textClass: 'text-purple-700 dark:text-purple-400',
    underlineClass: 'decoration-purple-500 dark:decoration-purple-400',
    highlightBgClass: 'bg-purple-500/12 dark:bg-purple-400/15',
    activeHighlightBgClass: 'bg-purple-500/25 dark:bg-purple-400/30 ring-1 ring-purple-500/50',
    badgeTextClass: 'text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800/70',
    dotClass: 'bg-purple-500',
  },
};
