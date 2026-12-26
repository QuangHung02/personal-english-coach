import type { Paper } from './types.ts';

export const normalise = (s: string) => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:"()£$]/g, ' ').trimStart().replace(/^(a|an|the) /, '').replace(/\s+/g, ' ').trim();
export const isCorrect = (given: string, accepted: string[]) => normalise(given) !== '' && accepted.some(a => normalise(a) === normalise(given));

/** Official approximate marks for bands 5, 6, 7 and 8 (ielts.org). They change slightly between tests, so the app shows a range. */
const MARKS: Record<'reading' | 'listening', number[]> = { listening: [16, 23, 30, 35], reading: [15, 23, 30, 35] };
export function bandRange(paper: Paper, score: number, total: number): string | null {
  if (total !== 40 || (paper !== 'reading' && paper !== 'listening')) return null;
  const n = MARKS[paper].filter(m => score >= m).length;
  if (n === 0) return 'below band 5';
  if (n === 4) return 'band 8 or higher';
  return `between band ${4 + n} and ${5 + n}`;
}

/** Average of the papers to the nearest half band; .25 and .75 round up. */
export const overallBand = (bands: number[]) => Math.floor((bands.reduce((a, b) => a + b, 0) / bands.length) * 2 + 0.5) / 2;

/** One answer per line. "1. cat", "1) cat" and "cat" are all accepted. A number is removed only when it matches its line, so "7.15" stays. */
export const parseAnswers = (text: string) => text.replace(/\r/g, '').trimEnd().split('\n').map((l, i) => l.replace(new RegExp(`^\\s*${i + 1}(\\s*[.):-]\\s*(?=\\D)|\\s*[.):-]\\s+|\\s+)`), '').trim());

export function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
  return row[b.length]!;
}
