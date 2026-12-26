import { skills } from '../content/skills.ts';
import { lessons } from '../content/lessons.ts';
import { exercises } from '../content/exercises.ts';
import { words } from '../content/words.ts';
import { bank, startSkills } from '../content/bank.ts';
import { daily } from '../content/daily.ts';
import type { Exercise, Lesson, Question, Word } from './types.ts';
import { proofSentence } from './diagnose.ts';
import { isCorrect } from './grade.ts';

export { skills, lessons, exercises, words, bank, daily, startSkills };
export const skillById = new Map(skills.map(s => [s.id, s]));
export const skillName = (id: string) => skillById.get(id)?.name ?? id;

/** Reports every problem at once, so a contributor can fix them together. */
export function validateQuestion(q: Question, where: string, text?: string[]): string[] {
  const e: string[] = [];
  if (!skillById.has(q.skill)) e.push(`${where}: unknown skill "${q.skill}"`);
  if (!q.q?.trim() || !q.type?.trim()) e.push(`${where}: a question needs a type and text`);
  if (!Array.isArray(q.answer) || !q.answer.length || q.answer.some(a => !a.trim())) e.push(`${where}: no answer`);
  else {
    if (q.options && !q.options.includes(q.answer[0]!)) e.push(`${where}: the answer is not one of the options`);
    if (q.trap && isCorrect(q.trap, q.answer)) e.push(`${where}: the trap is also a correct answer`);
  }
  if (q.options && new Set(q.options).size !== q.options.length) e.push(`${where}: two options are the same`);
  if (!q.why?.trim()) e.push(`${where}: no explanation`);
  if (q.proof && (!text || proofSentence(text, q.proof) < 0)) e.push(`${where}: the proof "${q.proof}" is not inside one sentence of the text`);
  return e;
}

export function validateExercise(x: Exercise): string[] {
  const e: string[] = [];
  if (!x.id || !/^[a-z0-9-]+$/.test(x.id)) e.push(`${x.id}: the id may use only a-z, 0-9 and -`);
  if (!x.title || !(x.minutes > 0)) e.push(`${x.id}: needs a title and minutes`);
  if (!x.source?.author || !x.source.licence || !['draft', 'checked', 'trusted'].includes(x.source.status)) e.push(`${x.id}: needs a source with author, licence and status`);
  if (x.paper === 'reading' && !x.text?.length) e.push(`${x.id}: a reading needs a text`);
  if (x.paper === 'listening' && !x.script?.length) e.push(`${x.id}: a listening needs a script`);
  if ((x.paper === 'reading' || x.paper === 'listening') && !x.questions?.length) e.push(`${x.id}: needs questions`);
  if (x.paper === 'writing' && (!x.prompt || !x.target)) e.push(`${x.id}: needs a prompt and a target number of words`);
  if (x.paper === 'speaking' && !x.parts?.length) e.push(`${x.id}: needs parts`);
  x.questions?.forEach((q, i) => e.push(...validateQuestion(q, `${x.id} question ${i + 1}`, x.text)));
  return e;
}

export function validateLesson(l: Lesson): string[] {
  const e: string[] = [];
  if (!skillById.has(l.skill)) e.push(`${l.id}: unknown skill "${l.skill}"`);
  if (!l.id || !l.title || !l.body?.trim() || !l.use?.trim() || !l.group) e.push(`${l.id}: needs id, title, group, body and use`);
  if (!l.quiz?.length) e.push(`${l.id}: needs a quiz`);
  l.quiz?.forEach((q, i) => { if (!q.options?.[q.right] || !q.why) e.push(`${l.id} quiz ${i + 1}: needs a right option and an explanation`); });
  l.skim?.paragraphs.forEach((p, i) => { if (!l.skim!.purposes.includes(p.purpose)) e.push(`${l.id} skim ${i + 1}: the purpose is not in the list`); });
  return e;
}

export function validateAll(): string[] {
  const e: string[] = [];
  const unique = (kind: string, ids: string[]) => ids.forEach((id, i) => { if (ids.indexOf(id) !== i) e.push(`${kind}: "${id}" is used twice`); });
  unique('skill', skills.map(s => s.id)); unique('lesson', lessons.map(l => l.id)); unique('exercise', exercises.map(x => x.id)); unique('word', words.map(w => w.id)); unique('bank', bank.map(q => q.q));
  for (const s of skills) { for (const n of s.needs ?? []) if (!skillById.has(n)) e.push(`${s.id}: needs unknown skill "${n}"`); if (!lessons.some(l => l.skill === s.id)) e.push(`${s.id}: has no lesson`); }
  exercises.forEach(x => e.push(...validateExercise(x))); lessons.forEach(l => e.push(...validateLesson(l))); bank.forEach((q, i) => e.push(...validateQuestion(q, `bank ${i + 1}`)));
  words.forEach((w: Word) => { if (!w.meaning) e.push(`${w.id}: no meaning`); });
  return e;
}
