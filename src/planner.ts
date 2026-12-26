import type { Evidence, Exercise, Lesson, Paper, Skill } from './types.ts';
import { PAPERS } from './types.ts';
import { daysBetween } from './dates.ts';
import { RULES, need, skillState } from './states.ts';

export interface PlanItem { slot: string; title: string; reason: string; link: string; ref: string; skill: string | null; minutes: number }
export interface PlanInput {
  today: string;
  minutes: number;
  skills: Skill[];
  evidence: Map<string, Evidence[]>;
  lessons: Lesson[];
  exercises: Exercise[];
  /** ref -> last day it was done, for example "lesson:articles". */
  done: Map<string, string>;
  /** Days each paper was practised this week. */
  paperDays: Record<Paper, number>;
  focus: string[];
  due: number;
  fresh: number;
}

/** Chooses the few skills to work on this week: most needed, most useful, and with the basics first. */
export function chooseFocus(skills: Skill[], evidence: Map<string, Evidence[]>, today: string, count = RULES.focusPerWeek): string[] {
  const of = (id: string) => need(evidence.get(id) ?? [], today), byId = new Map(skills.map(s => [s.id, s]));
  const ranked = skills.map(s => ({ s, p: of(s.id) * s.impact })).sort((a, b) => b.p - a.p || a.s.id.localeCompare(b.s.id));
  const chosen: string[] = [];
  for (const { s } of ranked) {
    // If a skill it depends on is at least as weak, that one comes first.
    const base = (s.needs ?? []).map(id => byId.get(id)!).filter(d => of(d.id) > of(s.id)).sort((a, b) => of(b.id) - of(a.id))[0];
    const pick = base ?? s, area = pick.id.split('.')[0];
    if (chosen.some(id => id.split('.')[0] === area)) continue;
    chosen.push(pick.id);
    if (chosen.length === count) break;
  }
  return chosen;
}

export function reasonFor(skill: Skill, evidence: Evidence[] = []): string {
  const r = skillState(evidence);
  if (!evidence.length) return `${skill.name}: no results yet, so we need to find out.`;
  return r.state === 'unknown' ? `${skill.name}: ${r.right} of ${r.total} correct so far.` : `${skill.name}: ${r.reason}.`;
}

export function makePlan(p: PlanInput): PlanItem[] {
  const items: PlanItem[] = [], byId = new Map(p.skills.map(s => [s.id, s]));
  const left = () => p.minutes - items.reduce((s, i) => s + i.minutes, 0);
  const since = (ref: string) => { const d = p.done.get(ref); return d ? daysBetween(d, p.today) : Infinity; };
  const focus = p.focus.map(id => byId.get(id)).filter(s => !!s);

  if (p.due || p.fresh) items.push({ slot: 'review', title: p.due ? 'Review words and mistakes' : 'Learn new words', reason: [p.due && `${p.due} ready to remember again`, p.fresh && `${p.fresh} new words`].filter(Boolean).join(', ') + '.', link: '#/review', ref: 'review', skill: null, minutes: Math.max(5, Math.floor(p.minutes * RULES.reviewShare)) });

  // Every paper should appear each week, so the least practised paper goes first. Between equals, a short one
  // comes first: a long essay would push out the lesson, and its turn comes anyway later in the week.
  const focusPapers = new Set(focus.flatMap(s => s.papers));
  const papers = [...PAPERS].sort((a, b) => p.paperDays[a] - p.paperDays[b] || Number(focusPapers.has(b)) - Number(focusPapers.has(a)));
  const matches = (x: Exercise) => x.questions?.filter(q => p.focus.includes(q.skill)).length ?? 0;
  const practices = papers.flatMap(paper => p.exercises.filter(x => x.paper === paper && x.minutes <= left() + 5 && since('exercise:' + x.id) > 20)
    .sort((a, b) => Number(p.done.has('exercise:' + a.id)) - Number(p.done.has('exercise:' + b.id)) || matches(b) - matches(a)).slice(0, 1));
  const practice = practices.filter(x => p.paperDays[x.paper] === p.paperDays[practices[0]!.paper]).sort((a, b) => Number(a.minutes > 30) - Number(b.minutes > 30))[0];

  // A long writing task fills the day, so it replaces the lesson.
  const lesson = focus.map(s => ({ s, l: p.lessons.find(l => l.skill === s.id && since('lesson:' + l.id) > 14) })).find(x => x.l);
  const roomForLesson = left() - (practice?.minutes ?? 0) >= 10 || !practice;
  if (lesson?.l && roomForLesson && left() >= 12) items.push({ slot: 'learn', title: lesson.l.title, reason: reasonFor(lesson.s, p.evidence.get(lesson.s.id)), link: '#/lesson/' + lesson.l.id, ref: 'lesson:' + lesson.l.id, skill: lesson.s.id, minutes: 15 });
  else if (focus.length && roomForLesson) { const s = focus[lesson ? 0 : Math.abs(daysBetween('2026-01-01', p.today)) % focus.length]!; items.push({ slot: 'learn', title: `Short practice: ${s.name.toLowerCase()}`, reason: reasonFor(s, p.evidence.get(s.id)), link: '#/drill/' + s.id, ref: 'drill:' + s.id, skill: s.id, minutes: 5 }); }

  if (practice && practice.minutes <= left() + 5) items.push({ slot: 'practise', title: practice.title, reason: p.paperDays[practice.paper] ? `More ${practice.paper} practice this week.` : `You have not practised ${practice.paper} this week.`, link: '#/exercise/' + practice.id, ref: 'exercise:' + practice.id, skill: null, minutes: practice.minutes });
  const used = focus.find(s => s.id === items.find(i => i.slot === 'learn')?.skill) ?? focus[0];
  if (left() >= 8 && used) items.push({ slot: 'use', title: 'Use it in your own English', reason: `Using "${used.name.toLowerCase()}" freely proves more than a quiz.`, link: '#/use/' + used.id, ref: 'use', skill: used.id, minutes: 10 });
  if (left() >= 8) items.push({ slot: 'input', title: 'Read or listen for pleasure', reason: 'Vocabulary and speed grow from English you enjoy, not only from questions.', link: '#/enjoy', ref: 'input', skill: null, minutes: Math.min(15, left()) });
  if (left() >= 5) {
    const best = p.skills.map(s => ({ s, r: skillState(p.evidence.get(s.id) ?? []) })).filter(x => ['growing', 'strong', 'kept'].includes(x.r.state)).sort((a, b) => b.r.ratio - a.r.ratio)[0];
    if (best && !p.focus.includes(best.s.id)) items.push({ slot: 'strength', title: `Keep a strength: ${best.s.name.toLowerCase()}`, reason: reasonFor(best.s, p.evidence.get(best.s.id)), link: '#/drill/' + best.s.id, ref: 'drill:' + best.s.id, skill: best.s.id, minutes: 5 });
  }
  return items;
}
