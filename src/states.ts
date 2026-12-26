import type { Evidence, SkillState } from './types.ts';
import { daysBetween } from './dates.ts';

/** First values. Change them here, in one place, as real use teaches us more. */
export const RULES = { minResults: 10, window: 10, growing: 0.6, strong: 0.85, minUnaided: 5, keptChecks: 3, focusPerWeek: 2, reviewShare: 0.25, testEveryDays: 14, checkEveryDays: 7, delayedCheckDays: 7 };

/** Using a skill freely proves twice as much as choosing an option; unsure or self-reported results prove half. */
export const WEIGHT = { free: 2, normal: 1, weak: 0.5 };

export interface SkillReport { state: SkillState; right: number; total: number; ratio: number; texts: number; lastDay: string | null; reason: string }

/** `evidence` must be for one skill, oldest first. */
export function skillState(evidence: Evidence[]): SkillReport {
  const recent = evidence.slice(-RULES.window), right = recent.filter(e => e.ok).length, total = recent.length;
  const weight = recent.reduce((s, e) => s + e.weight, 0), ratio = weight ? recent.reduce((s, e) => s + (e.ok ? e.weight : 0), 0) / weight : 0;
  const texts = new Set(evidence.map(e => e.ref)).size, lastDay = evidence.at(-1)?.day ?? null;
  const base = { right, total, ratio, texts, lastDay };
  if (evidence.length < RULES.minResults || texts < 2) return { ...base, state: 'unknown', reason: evidence.length ? `${right} of ${total} correct${texts < 2 ? ', but all from one source' : ' so far'}, which is not enough to be sure` : 'No results yet' };
  const said = `${right} of the last ${total} correct`;
  if (ratio < RULES.growing) return { ...base, state: 'weak', reason: said };
  if (ratio < RULES.strong) return { ...base, state: 'growing', reason: said };
  // Lessons give help, so they cannot make a skill strong.
  const unaided = recent.filter(e => e.source !== 'lesson');
  if (unaided.length < RULES.minUnaided) return { ...base, state: 'growing', reason: `${said}, but mostly with help` };
  if (new Set(recent.filter(e => e.ok).map(e => e.day)).size < 2) return { ...base, state: 'growing', reason: `${said}, but all on one day` };
  const checks = evidence.filter(e => e.source === 'check').slice(-5), kept = checks.filter(e => e.ok).length;
  if (kept >= RULES.keptChecks && kept / checks.length >= 0.6) return { ...base, state: 'kept', reason: `${said}, and still correct in later checks` };
  return { ...base, state: 'strong', reason: said };
}

/** 0 = no need, 1 = greatest need. Unknown skills start near the middle, so the app explores them too. */
export function need(evidence: Evidence[], today: string): number {
  const recent = evidence.slice(-RULES.window), wrong = recent.reduce((s, e) => s + (e.ok ? 0 : e.weight), 0), all = recent.reduce((s, e) => s + e.weight, 0);
  const last = evidence.at(-1)?.day, stale = last ? Math.min(1, Math.max(0, daysBetween(last, today)) / 14) : 0.5;
  return ((wrong + 1) / (all + 2)) * (0.8 + 0.2 * stale);
}
