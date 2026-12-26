import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.ts';
import { createApp } from '../src/app.ts';
import { apply, report } from '../src/coach.ts';
import * as content from '../src/content.ts';

function setup() {
  let time = new Date('2026-01-05T10:00'); const clock = () => time, db = openDb(':memory:'), app = createApp(db, clock);
  return { db, app, clock, later: (days: number) => { time = new Date(time.getTime() + days * 864e5); } };
}
const right = (id: string) => content.exercises.find(x => x.id === id)!.questions!.map(q => q.answer[0]!);
const bankAnswer = (q: string) => content.bank.find(b => b.q === q)!.answer[0]!;
const begin = (s: ReturnType<typeof setup>, minutes = 60) => { s.app.saveProfile({ minutes }); s.app.finishStart(); };

test('Get started: profile, check, then a plan with a focus', () => {
  const s = setup(); assert.equal(s.app.home().onboarded, false);
  assert.throws(() => s.app.saveProfile({ minutes: 5 }), /between 10 and 240/);
  s.app.saveProfile({ minutes: 45, goal: '7.0', testDate: '' });
  const { questions } = s.app.startLanguage(); assert.ok(questions.length >= 10); assert.ok(!('answer' in questions[0]!), 'answers must not be sent');
  const r = s.app.submitStartLanguage({ answers: questions.map(q => ({ q: q.q, given: bankAnswer(q.q) })) }); assert.equal(r.score, r.total);
  s.app.submitExercise({ id: 'r1', answers: right('r1'), flow: 'start' });
  assert.deepEqual(s.app.start().parts.filter(p => p.done).length, 2);
  s.app.finishStart(); const h = s.app.home(); assert.ok(h.onboarded && h.plan.length > 1); assert.equal(h.focus.length, 2);
  assert.deepEqual(s.app.home().plan.map(p => p.id), h.plan.map(p => p.id), 'the plan does not change when the page is opened again');
});

test('Study today: finishing activities finishes the plan', () => {
  const s = setup(); begin(s); const learn = s.app.home().plan.find(p => p.slot === 'learn')!;
  const l = s.app.lesson(learn.ref.slice(7)); s.app.submitLesson({ id: l.id, picks: l.quiz.map(q => q.right), skim: null });
  assert.equal(s.app.home().plan.find(p => p.id === learn.id)!.status, 'done');
  const before = s.db.get('SELECT count(*) n FROM evidence')!.n; s.app.submitLesson({ id: l.id, picks: l.quiz.map(q => q.right), skim: null });
  assert.equal(s.db.get('SELECT count(*) n FROM evidence')!.n, before, 'the same lesson twice is not new evidence');
  for (let i = 0; i < 40; i++) { const r = s.app.review(); if (!r.fresh.length) break; s.app.startWord({ id: r.fresh[0]!.id, sentence: i ? '' : 'I use it.' }); }
  assert.equal(s.app.home().plan.find(p => p.slot === 'review')!.status, 'done');
  assert.equal(s.app.review().items.length, 0); s.later(1); const due = s.app.review().items; assert.ok(due.length > 0);
  s.app.answerReview({ kind: 'word', ref: due[0]!.ref, ok: true }); assert.ok(!s.app.review().items.some(i => i.ref === due[0]!.ref));
});
test('missed work is planned again, not added', () => { const s = setup(); begin(s, 30); s.app.home(); s.later(3); assert.ok(s.app.home().plan.reduce((n, p) => n + p.minutes, 0) <= 35); });
test('refusing three times is noticed', () => {
  const s = setup(); begin(s); const times: number[] = [];
  for (let i = 0; i < 3; i++) { const p = s.app.home().plan.find(x => x.ref === 'review')!; times.push(s.app.refuse({ id: p.id, why: 'No time' }).times); assert.equal(s.app.home().plan.find(x => x.id === p.id)!.status, 'refused'); s.later(1); } assert.deepEqual(times, [1, 2, 3]);
});
test('a refused activity is replaced, unless there is no time', () => {
  const s = setup(); begin(s, 45); const p = s.app.home().plan.find(x => x.slot === 'practise')!; s.app.refuse({ id: p.id, why: 'Too easy' });
  const other = s.app.home().plan.filter(x => x.slot === 'practise' && x.status === 'todo'); assert.equal(other.length, 1); assert.notEqual(other[0]!.ref, p.ref);
  s.app.refuse({ id: other[0]!.id, why: 'No time' }); assert.ok(!s.app.home().plan.some(x => x.slot === 'practise' && x.status === 'todo'));
});
test('in one week, an hour a day practises all four papers and keeps teaching', () => {
  const s = setup(); begin(s); const papers = new Set<string>(); let lessons = 0;
  for (let d = 0; d < 7; d++) { for (const p of s.app.home().plan) { if (p.slot === 'learn') lessons++; if (p.slot === 'practise') { const x = s.app.exercise(p.ref.slice(9)); papers.add(x.paper); if (x.questions) s.app.submitExercise({ id: x.id, answers: right(x.id), flow: 'today' }); else s.app.submitText({ exerciseId: x.id, body: 'My answer.', flow: 'today' }); } } s.later(1); }
  assert.equal(papers.size, 4); assert.ok(lessons >= 5, `only ${lessons} days with a lesson`);
});
test('the same bank question twice does not count twice', () => {
  const s = setup(), k = 'grammar.articles', go = () => s.app.submitDrill({ skill: k, answers: s.app.drill(k).questions.map(q => ({ q: q.q, given: bankAnswer(q.q) })) });
  go(); const n = s.db.get('SELECT count(*) n FROM evidence')!.n; for (let i = 0; i < 6; i++) go(); assert.equal(s.db.get('SELECT count(*) n FROM evidence')!.n, new Set(s.db.all('SELECT q FROM asked').map(r => r.q)).size); assert.ok(n > 0);
});

test('Test: every lost mark needs a cause and a second try before the answer is shown', () => {
  const s = setup(); begin(s); const a = right('r1'); a[0] = 'nonsense'; a[1] = '';
  const { id } = s.app.submitExercise({ id: 'r1', answers: a, unsure: a.map((_, i) => i === 2), flow: 'test' });
  let r = s.app.result(String(id)); assert.equal(r.score, r.total - 2); assert.equal(r.band, null);
  assert.ok(!('answer' in r.responses[0]!) && !('why' in r.responses[0]!), 'the answer must stay hidden');
  assert.ok(!('proof' in s.app.exercise('r1').questions![0]!));
  assert.equal(s.db.get('SELECT weight FROM evidence ORDER BY id LIMIT 1 OFFSET 2')!.weight, 0.5, 'an unsure correct answer is weak evidence');
  assert.throws(() => s.app.retry({ activityId: id, n: 1, answer: 'x' }), /why it went wrong/);
  assert.throws(() => s.app.setCause({ activityId: id, n: 3, cause: 'slip' }), /correct/);
  assert.equal(s.app.suggestCause({ activityId: id, n: 1, sentence: null }).cause !== undefined, true); assert.equal(s.app.suggestCause({ activityId: id, n: 2, sentence: null }).cause, 'time');
  s.app.setCause({ activityId: id, n: 1, cause: 'vocabulary' }); assert.equal(s.db.get('SELECT skill FROM evidence ORDER BY id LIMIT 1')!.skill, 'vocabulary.meaning', 'the evidence moves to the real cause');
  const t = s.app.retry({ activityId: id, n: 1, answer: right('r1')[0] }); assert.ok(t.ok && t.why); assert.equal(s.app.home().unfinished.length, 1);
  s.app.setCause({ activityId: id, n: 2, cause: 'time' }); s.app.retry({ activityId: id, n: 2, answer: 'wrong again' });
  r = s.app.result(String(id)); assert.equal(r.state, 'corrected'); assert.equal(s.app.home().unfinished.length, 0);
  const n = s.db.get('SELECT count(*) n FROM evidence')!.n; s.app.submitExercise({ id: 'r1', answers: a, flow: 'test' }); assert.equal(s.db.get('SELECT count(*) n FROM evidence')!.n, n, 'a repeated test is not new proof');
});
test('Outside test: marked with the key, shown as a range, and counted as weak evidence', () => {
  const s = setup(); begin(s); const key = Array.from({ length: 40 }, (_, i) => i === 0 ? 'cat / cats' : 'w' + i), mine = key.map((k, i) => i === 0 ? 'cats' : i < 25 ? k : 'no');
  const o = { paper: 'reading', name: 'Book 1 test 1', answers: mine.join('\n'), key: key.join('\n'), types: [{ from: 1, to: 40, type: 'Matching headings' }] };
  const { id } = s.app.submitOutside(o), r = s.app.result(String(id)); assert.equal(r.score, 25); assert.equal(r.band, 'between band 6 and 7');
  assert.ok(s.db.all('SELECT * FROM evidence').every(e => e.weight === 0.5 && e.skill === 'reading.main-idea')); assert.equal(s.app.submitOutside(o).repeated, true);
  assert.throws(() => s.app.submitOutside({ ...o, name: 'B', key: 'a\n\nb' }), /line 2/); assert.throws(() => s.app.submitOutside({ ...o, name: 'C', key: 'a' }), /but the key has 1/);
  assert.equal(s.app.suggestCause({ activityId: id, n: 30, sentence: null }).cause, null);
});
test('Writing: feedback must quote the learner, and a second version finishes it', () => {
  const s = setup(); begin(s); const { id } = s.app.submitText({ exerciseId: 'w2', body: 'People should able to work at home.', flow: 'test' });
  assert.equal(report(s.db, s.clock).waiting.length, 1);
  const c = (quote: string) => ({ assessments: [{ submission: id, band: '5.5', summary: 'Clear answer.', criteria: ['task', 'coherence', 'vocabulary', 'grammar'].map(name => ({ name, band: '5.5', quote, comment: 'c', next: 'n' })), evidence: [{ skill: 'grammar.verbs', ok: false, note: 'should able to' }] }], message: 'Read it' });
  assert.throws(() => apply(s.db, c('People can fly'), s.clock), /copied exactly/); assert.equal(s.db.get('SELECT count(*) n FROM message')!.n, 0, 'nothing is saved after an error');
  apply(s.db, c('people should  able to'), s.clock); assert.equal(s.app.home().feedback.length, 1); assert.equal(s.app.home().unread, 1);
  s.app.submitText({ parentId: id, body: 'People should be able to work at home.' }); assert.equal(s.app.home().feedback.length, 0);
  assert.equal(s.db.get('SELECT state FROM activity')!.state, 'corrected'); const [v2] = s.app.submission(String(id)).later; assert.ok(v2 && !v2.assessment);
  const again = c('People should be able to'); again.assessments[0]!.submission = v2.id; apply(s.db, again, s.clock); assert.equal(s.app.submission(String(id)).later[0]!.assessment.summary, 'Clear answer.');
});
test('the coach cannot save invalid or unlabelled material', () => {
  const s = setup(), x = { ...structuredClone(content.exercises.find(e => e.id === 'r1')!), id: 'my-r9' };
  assert.throws(() => apply(s.db, { exercises: [{ ...x, source: { ...x.source, status: 'trusted' } }] }), /draft/);
  assert.throws(() => apply(s.db, { wrong: [] }), /Unknown keys/); assert.throws(() => apply(s.db, { mistakes: [{ skill: 'x', wrong: 'a', right: 'b', why: 'c' }] }), /unknown skill/);
  apply(s.db, { exercises: [{ ...x, source: { ...x.source, status: 'draft' } }] }); assert.equal(s.app.exercise('my-r9').id, 'my-r9');
});
test('chat mistakes need permission', () => {
  const s = setup(), m = { mistakes: [{ skill: 'grammar.verbs', wrong: 'a', right: 'b', why: 'c', source: 'chat' }] };
  s.app.saveProfile({ minutes: 30, saveChat: 'no' }); assert.throws(() => apply(s.db, m, s.clock), /does not want/); s.app.saveProfile({ minutes: 30, saveChat: 'yes' }); apply(s.db, m, s.clock); assert.equal(s.app.review().items.length, 1);
});

test('Check my progress: new questions, later, change the map and the plan', () => {
  const s = setup(); begin(s); assert.equal(s.app.check().questions.length, 0);
  const l = content.lessons.find(x => x.skill === 'grammar.articles')!; s.app.submitLesson({ id: l.id, picks: l.quiz.map(q => q.right) });
  s.app.submitDrill({ skill: 'grammar.articles', answers: s.app.drill('grammar.articles').questions.map(q => ({ q: q.q, given: bankAnswer(q.q) })) });
  s.later(8); assert.ok(s.app.home().checkDue); const c = s.app.check(); assert.ok(c.questions.length >= 2);
  const seen = new Set(s.db.all('SELECT q FROM asked').map(r => r.q)); assert.ok(c.questions.every(q => !seen.has(q.q)), 'check questions must be new');
  const r = s.app.submitCheck({ answers: c.questions.map(q => ({ q: q.q, given: bankAnswer(q.q) })), sentences: [] }); assert.equal(r.score, r.total); assert.equal(r.focus.length, 2);
  assert.equal(s.db.get("SELECT count(*) n FROM evidence WHERE source='check'")!.n, c.questions.length); assert.ok(!s.app.home().checkDue);
  const p = s.app.progress(); assert.equal(p.skills.length, content.skills.length); assert.ok(p.since); assert.ok(p.timeline.length >= 3);
});
