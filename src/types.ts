export type Paper = 'reading' | 'listening' | 'writing' | 'speaking';
export const PAPERS: Paper[] = ['reading', 'listening', 'writing', 'speaking'];

export interface Skill {
  id: string;
  name: string;
  meaning: string;
  papers: Paper[];
  /** How much the skill affects an IELTS score: 1 a little, 2 clearly, 3 a lot. */
  impact: 1 | 2 | 3;
  needs?: string[];
}

export type ReviewStatus = 'draft' | 'checked' | 'trusted';
export interface Source { status: ReviewStatus; author: string; licence: string; link?: string }

export interface Question {
  /** IELTS question type, shown to the learner. */
  type: string;
  skill: string;
  q: string;
  options?: string[];
  /** Accepted answers. The first one is shown to the learner. */
  answer: string[];
  why: string;
  /** Words from the text that prove the answer. Leave out for Not Given, headings and quizzes. */
  proof?: string;
  /** A tempting wrong answer, for example one the speaker corrects. */
  trap?: string;
}

export interface Lesson {
  id: string;
  skill: string;
  group: string;
  title: string;
  body: string;
  quiz: { q: string; options: string[]; right: number; why: string }[];
  /** A timed reading that disappears before its questions. */
  skim?: { seconds: number; paragraphs: { text: string; purpose: string }[]; purposes: string[] };
  /** Free production: the learner uses the skill in real English. */
  use: string;
}

export interface Chart { type: 'line' | 'bar'; unit: string; x: string[]; series: [string, number[]][] }

export interface Exercise {
  id: string;
  paper: Paper;
  title: string;
  minutes: number;
  /** Part of the starting check in "Get started". */
  start?: boolean;
  source: Source;
  intro?: string;
  /** One string per paragraph. */
  text?: string[];
  script?: [speaker: string, line: string][];
  voices?: Record<string, 'Male' | 'Female'>;
  questions?: Question[];
  prompt?: string;
  target?: number;
  chart?: Chart;
  parts?: [name: string, questions: string[]][];
}

export interface Word { id: string; word: string; pos: string; meaning: string; example?: string; topic: string }

export type SkillState = 'unknown' | 'weak' | 'growing' | 'strong' | 'kept';

export type EvidenceSource = 'test' | 'practice' | 'lesson' | 'check' | 'review' | 'outside' | 'coach' | 'chat';
export interface Evidence {
  id?: number;
  day: string;
  skill: string;
  ok: boolean;
  weight: number;
  source: EvidenceSource;
  /** What it came from, such as "attempt:12" or "chat:2026-01-31". */
  ref: string;
  note: string;
}
