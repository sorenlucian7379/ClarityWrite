export type IssueCategory = 'Spelling' | 'Grammar' | 'Punctuation' | 'Clarity / Style';

export type ToneOption = 'General' | 'Professional / Email' | 'Academic' | 'Casual';

export interface GrammarIssue {
  id: string;
  original: string;
  replacements: string[];
  category: IssueCategory;
  explanation: string;
  occurrenceIndex: number;
  start: number;
  end: number;
}

export interface CheckResponse {
  issues: Omit<GrammarIssue, 'id' | 'start' | 'end'>[];
  summary: string;
  writingScore: number;
}

export interface PolishResponse {
  polishedText: string;
  summaryOfChanges: string[];
  toneApplied: ToneOption;
}

export interface DraftHistoryItem {
  id: string;
  title: string;
  text: string;
  tone: ToneOption;
  wordCount: number;
  score: number | null;
  issuesCount: number;
  updatedAt: string;
}

export type PageView = 'home' | 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer';
