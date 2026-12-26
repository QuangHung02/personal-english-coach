import type { Paper, Question } from './types.ts';
import { editDistance, normalise } from './grade.ts';

export interface Cause { id: string; label: string; advice: string; skill?: string }

/** The learner can always choose another cause: a suggestion is not a verdict. */
export const CAUSES: Record<'reading' | 'listening' | 'other', Cause[]> = {
  reading: [
    { id: 'place', label: 'I looked in the wrong place', skill: 'reading.locate', advice: 'Before you read closely, decide which paragraph should hold the answer.' },
    { id: 'word-match', label: 'I chose it because the same word was in the text', skill: 'reading.paraphrase', advice: 'A repeated word is often a trap. Check that the whole idea is the same.' },
    { id: 'meaning', label: 'I found the place but misunderstood it', skill: 'reading.detail', advice: 'Read the sentence before and after. Look for however, only, not, before and after.' },
    { id: 'vocabulary', label: 'I did not know an important word', skill: 'vocabulary.meaning', advice: 'Add the word to your list, with the sentence you found it in.' },
    { id: 'outside', label: 'I used my own knowledge or guessed beyond the text', skill: 'reading.limits', advice: 'If you cannot point to the words that prove it, the answer is Not Given.' },
    { id: 'time', label: 'I ran out of time', skill: 'reading.locate', advice: 'Give each question about a minute, then guess, mark it and move on.' },
    { id: 'slip', label: 'I knew it, but made a careless mistake', advice: 'Check spelling, word limits and plurals in the last two minutes.' },
  ],
  listening: [
    { id: 'changed', label: 'The speaker changed the answer, and I kept the first one', skill: 'listening.change', advice: 'Keep listening after the first possible answer. Words such as actually, but and sorry warn you.' },
    { id: 'lost', label: 'I lost my place in the recording', skill: 'listening.predict', advice: 'Always look one question ahead, so you know what comes next.' },
    { id: 'sound', label: 'I heard it, but did not recognise the word', skill: 'listening.detail', advice: 'Read the script aloud once, then listen to the same part again.' },
    { id: 'vocabulary', label: 'I did not know the word', skill: 'vocabulary.meaning', advice: 'Add the word to your list, and listen to how it sounds.' },
    { id: 'spelling', label: 'Spelling, or a missing -s', skill: 'listening.detail', advice: 'Ask before the recording: could this answer be plural?' },
    { id: 'slip', label: 'I knew it, but made a careless mistake', advice: 'Use the checking time for word limits and spelling.' },
  ],
  other: [
    { id: 'rule', label: 'I did not know this rule', advice: 'Read the short lesson for this skill, then try new questions.' },
    { id: 'vocabulary', label: 'I did not know a word', skill: 'vocabulary.meaning', advice: 'Add the word to your list.' },
    { id: 'slip', label: 'I knew it, but made a careless mistake', advice: 'Slow down on this kind of question.' },
  ],
};
export const causesFor = (paper: Paper | null) => CAUSES[paper === 'reading' || paper === 'listening' ? paper : 'other'];

/** Splits a paragraph into sentences. Keeps the punctuation. */
export const sentences = (paragraph: string) => paragraph.match(/[^.!?]+[.!?]+["'’”]?\s*|[^.!?]+$/g)?.map(s => s.trim()).filter(Boolean) ?? [];

/** Numbered sentences of a whole text, with the paragraph each belongs to. */
export const numberSentences = (text: string[]) => text.flatMap((p, paragraph) => sentences(p).map(s => ({ paragraph, text: s }))).map((s, n) => ({ n, ...s }));

export const proofSentence = (text: string[], proof: string) => numberSentences(text).find(s => s.text.includes(proof))?.n ?? -1;

const COMMON = new Set('this that with from they them their there have more than when what which were been being into only also some most many such these those will would could should about because your does'.split(' '));
const contentWords = (s: string) => normalise(s).split(' ').filter(w => w.length > 3 && !COMMON.has(w)).map(w => w.replace(/(ing|ed|es|s)$/, ''));

/** Suggests why a reading answer was wrong, from the sentence the learner says they used (null = none). */
export function suggestReading(q: Question, given: string, text: string[], chosen: number | null): string {
  if (chosen === null) return q.proof ? 'place' : 'outside';
  if (!q.proof) return 'outside';
  if (chosen === proofSentence(text, q.proof)) return 'meaning';
  const used = new Set(contentWords(numberSentences(text)[chosen]?.text ?? ''));
  // For True/False the answer itself says nothing, so compare the statement instead.
  const claim = q.options && !/^(true|false|yes|no|not given)$/i.test(given) ? given : q.q;
  return contentWords(claim).some(w => used.has(w)) ? 'word-match' : 'place';
}

export function suggestListening(q: Question, given: string): string {
  if (!given.trim()) return 'lost';
  if (q.trap && normalise(q.trap) === normalise(given)) return 'changed';
  if (!q.options && q.answer.some(a => editDistance(normalise(a), normalise(given)) <= 2)) return 'spelling';
  return 'sound';
}
