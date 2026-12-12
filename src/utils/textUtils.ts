import { CheckResponse, GrammarIssue } from '../types';

export interface TextMetrics {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  readingTimeLabel: string;
}

export function computeTextMetrics(text: string): TextMetrics {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const minutes = words / 200;

  let readingTimeLabel = '0 sec read';
  if (words > 0) {
    if (minutes < 1) {
      const secs = Math.max(5, Math.round(minutes * 60));
      readingTimeLabel = `${secs} sec read`;
    } else {
      const rounded = Math.ceil(minutes);
      readingTimeLabel = `${rounded} min read`;
    }
  }

  return { words, characters, charactersNoSpaces, readingTimeLabel };
}

function findNthOccurrence(haystack: string, needle: string, targetIndex: number): number {
  if (!needle) return -1;
  let count = 0;
  let fromIndex = 0;
  while (fromIndex <= haystack.length - needle.length) {
    const idx = haystack.indexOf(needle, fromIndex);
    if (idx === -1) break;
    if (count === targetIndex) return idx;
    count += 1;
    fromIndex = idx + 1;
  }
  return -1;
}

function findAllOccurrences(haystack: string, needle: string): number[] {
  const indices: number[] = [];
  if (!needle) return indices;
  let fromIndex = 0;
  while (fromIndex <= haystack.length - needle.length) {
    const idx = haystack.indexOf(needle, fromIndex);
    if (idx === -1) break;
    indices.push(idx);
    fromIndex = idx + 1;
  }
  return indices;
}

export function resolveIssueOffsets(
  text: string,
  rawIssues: CheckResponse['issues']
): GrammarIssue[] {
  const resolved: GrammarIssue[] = [];
  const occupied: Array<{ start: number; end: number }> = [];

  const overlaps = (start: number, end: number) =>
    occupied.some((range) => start < range.end && end > range.start);

  rawIssues.forEach((raw, idx) => {
    if (!raw.original || !Array.isArray(raw.replacements) || raw.replacements.length === 0) {
      return;
    }

    let start = findNthOccurrence(text, raw.original, Math.max(0, raw.occurrenceIndex ?? 0));

    if (start === -1 || overlaps(start, start + raw.original.length)) {
      const candidates = findAllOccurrences(text, raw.original);
      const fallback = candidates.find((pos) => !overlaps(pos, pos + raw.original.length));
      start = fallback !== undefined ? fallback : -1;
    }

    if (start === -1) return;

    const end = start + raw.original.length;
    if (overlaps(start, end)) return;

    occupied.push({ start, end });
    resolved.push({
      id: `issue-${idx}-${start}-${end}`,
      original: raw.original,
      replacements: raw.replacements.filter((r) => r.trim().length > 0 || r === ''),
      category: raw.category,
      explanation: raw.explanation,
      occurrenceIndex: raw.occurrenceIndex ?? 0,
      start,
      end,
    });
  });

  return resolved.sort((a, b) => a.start - b.start);
}

export function applySingleFix(
  text: string,
  issues: GrammarIssue[],
  issueId: string,
  replacement: string
): { newText: string; remainingIssues: GrammarIssue[] } {
  const target = issues.find((item) => item.id === issueId);
  if (!target) {
    return { newText: text, remainingIssues: issues };
  }

  const { start, end } = target;
  if (text.slice(start, end) !== target.original) {
    return { newText: text, remainingIssues: issues };
  }

  const newText = text.slice(0, start) + replacement + text.slice(end);
  const delta = replacement.length - (end - start);

  const remainingIssues = issues
    .filter((item) => item.id !== issueId)
    .flatMap((item) => {
      if (item.start >= end) {
        return [{ ...item, start: item.start + delta, end: item.end + delta }];
      }
      if (item.end <= start) {
        return [item];
      }
      return [];
    });

  return { newText, remainingIssues };
}

export function applyAllFixes(
  text: string,
  issues: GrammarIssue[]
): { newText: string; appliedCount: number } {
  const sortedDesc = [...issues].sort((a, b) => b.start - a.start);
  let currentText = text;
  let appliedCount = 0;

  for (const issue of sortedDesc) {
    const replacement = issue.replacements[0];
    if (replacement === undefined) continue;
    if (currentText.slice(issue.start, issue.end) === issue.original) {
      currentText =
        currentText.slice(0, issue.start) + replacement + currentText.slice(issue.end);
      appliedCount += 1;
    }
  }

  return { newText: currentText, appliedCount };
}

export interface DiffSegment {
  type: 'equal' | 'removed' | 'added';
  value: string;
}

export function computeWordDiff(original: string, polished: string): DiffSegment[] {
  const tokensA = original.split(/(\s+)/).filter((t) => t.length > 0);
  const tokensB = polished.split(/(\s+)/).filter((t) => t.length > 0);

  if (tokensA.length * tokensB.length > 350000) {
    return [
      { type: 'removed', value: original },
      { type: 'added', value: polished },
    ];
  }

  const m = tokensA.length;
  const n = tokensB.length;
  const dp: Uint16Array[] = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (tokensA[i] === tokensB[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const rawSegments: DiffSegment[] = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (tokensA[i] === tokensB[j]) {
      rawSegments.push({ type: 'equal', value: tokensA[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawSegments.push({ type: 'removed', value: tokensA[i] });
      i++;
    } else {
      rawSegments.push({ type: 'added', value: tokensB[j] });
      j++;
    }
  }

  while (i < m) {
    rawSegments.push({ type: 'removed', value: tokensA[i] });
    i++;
  }
  while (j < n) {
    rawSegments.push({ type: 'added', value: tokensB[j] });
    j++;
  }

  const merged: DiffSegment[] = [];
  for (const seg of rawSegments) {
    const prev = merged[merged.length - 1];
    if (prev && prev.type === seg.type) {
      prev.value += seg.value;
    } else {
      merged.push({ ...seg });
    }
  }

  return merged;
}

export function deriveTitleFromText(text: string): string {
  const firstLine = text
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  if (!firstLine) return 'Untitled Draft';
  return firstLine.length > 48 ? `${firstLine.slice(0, 48).trim()}...` : firstLine;
}
