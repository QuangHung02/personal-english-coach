import type { Skill } from '../src/types.ts';

/** The shared language of the app: every question, lesson and mistake points to one of these. */
export const skills: Skill[] = [
  { id: 'reading.main-idea', name: 'Finding the main idea', meaning: 'Say what a paragraph is for, without its details', papers: ['reading'], impact: 2 },
  { id: 'reading.locate', name: 'Finding the right place', meaning: 'Go quickly to the sentence that answers the question', papers: ['reading'], impact: 3, needs: ['reading.main-idea'] },
  { id: 'reading.detail', name: 'Understanding details', meaning: 'Understand exactly what a sentence says', papers: ['reading'], impact: 3, needs: ['reading.locate'] },
  { id: 'reading.paraphrase', name: 'Same meaning, other words', meaning: 'Match ideas, not repeated words', papers: ['reading'], impact: 3, needs: ['vocabulary.meaning'] },
  { id: 'reading.limits', name: 'Staying inside the text', meaning: 'Know when the text does not give the answer', papers: ['reading'], impact: 2, needs: ['reading.detail'] },
  { id: 'listening.predict', name: 'Predicting the answer', meaning: 'Know what kind of word or number to listen for', papers: ['listening'], impact: 2 },
  { id: 'listening.detail', name: 'Hearing details', meaning: 'Catch the exact word, number or spelling', papers: ['listening'], impact: 3, needs: ['listening.predict'] },
  { id: 'listening.change', name: 'Following a change', meaning: 'Notice when a speaker corrects or rejects something', papers: ['listening'], impact: 3 },
  { id: 'writing.position', name: 'Answering the question', meaning: 'Give a clear answer to every part of the task', papers: ['writing'], impact: 3 },
  { id: 'writing.develop', name: 'Developing an idea', meaning: 'Support one idea with a reason, a result and an example', papers: ['writing', 'speaking'], impact: 3, needs: ['writing.position'] },
  { id: 'writing.cohesion', name: 'Connecting ideas', meaning: 'Link sentences naturally, without too many linkers', papers: ['writing', 'speaking'], impact: 3 },
  { id: 'writing.overview', name: 'Describing data', meaning: 'Choose and compare the main features of a chart', papers: ['writing'], impact: 2 },
  { id: 'speaking.extend', name: 'Extending an answer', meaning: 'Add a reason and a detail without being asked', papers: ['speaking'], impact: 3 },
  { id: 'speaking.long-turn', name: 'Speaking for two minutes', meaning: 'Organise and continue a longer talk', papers: ['speaking'], impact: 2, needs: ['speaking.extend'] },
  { id: 'speaking.discuss', name: 'Discussing ideas', meaning: 'Talk about society, compare, and see two sides', papers: ['speaking'], impact: 2, needs: ['speaking.extend'] },
  { id: 'vocabulary.meaning', name: 'Knowing words', meaning: 'Understand and remember useful words', papers: ['reading', 'listening', 'writing', 'speaking'], impact: 3 },
  { id: 'vocabulary.collocation', name: 'Words that go together', meaning: 'Use natural combinations, such as "heavy traffic"', papers: ['writing', 'speaking'], impact: 2 },
  { id: 'vocabulary.choice', name: 'Choosing the right word', meaning: 'Use the word or word form that says what you mean', papers: ['writing', 'speaking'], impact: 3 },
  { id: 'grammar.sentence', name: 'Complete sentences', meaning: 'Give every sentence a subject, a verb and correct joins', papers: ['writing', 'speaking'], impact: 3 },
  { id: 'grammar.verbs', name: 'Verb patterns', meaning: 'Use the right form after another verb or a preposition', papers: ['writing', 'speaking'], impact: 3 },
  { id: 'grammar.tenses', name: 'Tenses', meaning: 'Show clearly when something happens', papers: ['writing', 'speaking'], impact: 2 },
  { id: 'grammar.articles', name: 'A, an and the', meaning: 'Choose the right article, or none', papers: ['writing', 'speaking'], impact: 2 },
  { id: 'grammar.nouns', name: 'Singular and plural', meaning: 'Use countable and uncountable nouns with the right verb', papers: ['writing', 'speaking'], impact: 2 },
];
