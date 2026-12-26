import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Evidence, EvidenceSource, Paper } from '../src/types.ts';
import { bandRange, isCorrect, overallBand, parseAnswers } from '../src/grade.ts';
import { skillState } from '../src/states.ts';
import { numberSentences, proofSentence, suggestListening, suggestReading } from '../src/diagnose.ts';
import { chooseFocus, makePlan } from '../src/planner.ts';
import * as content from '../src/content.ts';

const ev = (n: number, o: Partial<Evidence> = {}): Evidence[] => Array.from({ length: n }, (_, i) => ({ day: `2026-01-0${1 + (i % 3)}`, skill: 'x', ok: true, weight: 1, source: 'practice' as EvidenceSource, ref: 'r' + (i % 3), note: '', ...o }));

test('all shared content is valid', () => assert.deepEqual(content.validateAll(), []));
test('there are enough bank questions to practise and to check later', () => {
  for (const s of new Set(content.bank.map(q => q.skill))) assert.ok(content.bank.filter(q => q.skill === s).length >= 4, s);
});

test('answers ignore capitals, articles and punctuation, but not spelling', () => {
  assert.ok(isCorrect(' The Library. ', ['library'])); assert.ok(!isCorrect('libary', ['library'])); assert.ok(!isCorrect('', ['']));
});
test('pasted answers keep their numbers when they are part of the answer', () => {
  assert.deepEqual(parseAnswers('1. cat\n2) dog\n7.15\n\n5 bird'), ['cat', 'dog', '7.15', '', 'bird']);
  assert.deepEqual(parseAnswers('1.15'), ['1.15']);
});
test('a band is shown only for a full paper', () => {
  assert.equal(bandRange('reading', 10, 13), null); assert.equal(bandRange('writing', 40, 40), null);
  assert.equal(bandRange('reading', 23, 40), 'between band 6 and 7'); assert.equal(bandRange('listening', 15, 40), 'below band 5'); assert.equal(bandRange('reading', 35, 40), 'band 8 or higher');
});
test('overall band rounds .25 and .75 up', () => { assert.equal(overallBand([6.5, 6.5, 6, 6]), 6.5); assert.equal(overallBand([6, 6, 6, 6.5]), 6); assert.equal(overallBand([7, 7, 6.5, 6.5]), 7); });

test('one text can never decide a state', () => assert.equal(skillState(ev(20, { ref: 'same' })).state, 'unknown'));
test('lessons alone cannot make a skill strong', () => { assert.equal(skillState(ev(12, { source: 'lesson' })).state, 'growing'); assert.equal(skillState(ev(12)).state, 'strong'); });
test('one good day cannot make a skill strong', () => assert.equal(skillState(ev(12, { day: '2026-01-01' })).state, 'growing'));
test('a strong skill becomes kept after later checks', () => assert.equal(skillState([...ev(10), ...ev(3, { source: 'check' })]).state, 'kept'));
test('free use counts double', () => assert.equal(skillState([...ev(6), ...ev(4, { ok: false, weight: 2 })]).state, 'weak'));

test('a cause is suggested from the sentence the learner used', () => {
  const text = ['Cats sleep a lot. Dogs run in the park.', 'Only birds sing at night.'], q = { type: 'Multiple choice', skill: 'reading.detail', q: 'What do birds do?', answer: ['sing'], options: ['sing', 'park runs'], why: '', proof: 'birds sing' };
  assert.equal(numberSentences(text).length, 3); assert.equal(proofSentence(text, q.proof), 2);
  assert.equal(suggestReading(q, 'park runs', text, 2), 'meaning'); assert.equal(suggestReading(q, 'park runs', text, 1), 'word-match'); assert.equal(suggestReading(q, 'park runs', text, 0), 'place');
  assert.equal(suggestReading(q, 'park runs', text, null), 'place'); assert.equal(suggestReading({ ...q, proof: undefined }, 'x', text, 1), 'outside');
  const l = { type: 'Notes', skill: 'listening.change', q: 'Time', answer: ['library'], why: '', trap: 'museum' };
  assert.deepEqual(['', 'museum', 'libary', 'station'].map(g => suggestListening(l, g)), ['lost', 'changed', 'spelling', 'sound']);
});

const input = (o: object) => ({ today: '2026-01-07', minutes: 60, skills: content.skills, evidence: new Map<string, Evidence[]>(), lessons: content.lessons, exercises: content.exercises, done: new Map<string, string>(), paperDays: { reading: 0, listening: 0, writing: 0, speaking: 0 } as Record<Paper, number>, focus: chooseFocus(content.skills, new Map(), '2026-01-07'), due: 5, fresh: 5, ...o });
test('two different areas are chosen for the week', () => { const f = chooseFocus(content.skills, new Map(), '2026-01-07'); assert.equal(f.length, 2); assert.notEqual(f[0]!.split('.')[0], f[1]!.split('.')[0]); });
test('the weakest skill comes into focus', () => assert.ok(chooseFocus(content.skills, new Map([['grammar.verbs', ev(20, { ok: false })]]), '2026-01-07').includes('grammar.verbs')));
test('a plan fits the time, gives reasons, and keeps reviews small', () => {
  for (const minutes of [10, 15, 20, 30, 45, 60, 90, 120, 240]) {
    const p = makePlan(input({ minutes })), sum = p.reduce((s, i) => s + i.minutes, 0);
    assert.ok(p.length, `${minutes}: empty`); assert.ok(sum <= minutes + 5, `${minutes}: ${sum}`); assert.ok(p.every(i => i.reason && i.link.startsWith('#/')));
    assert.ok(p.find(i => i.slot === 'review')!.minutes <= Math.max(5, minutes / 4), `${minutes}: review`);
  }
});
test('the paper practised least comes first', () => assert.match(makePlan(input({ paperDays: { reading: 2, listening: 2, writing: 2, speaking: 0 } })).find(i => i.slot === 'practise')!.reason, /speaking/));
