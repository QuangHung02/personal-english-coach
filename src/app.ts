import { createEmptyCard, fsrs, Rating } from 'ts-fsrs';
import type { DB, Row } from './db.ts';
import type { Evidence, EvidenceSource, Exercise, Lesson, Paper, Question, SkillState, Word } from './types.ts';
import * as content from './content.ts';
import { addDays, daysBetween, toDay, toTime, weekOf } from './dates.ts';
import { bandRange, isCorrect, parseAnswers } from './grade.ts';
import { causesFor, numberSentences, proofSentence, suggestListening, suggestReading } from './diagnose.ts';
import { RULES, WEIGHT, skillState } from './states.ts';
import { chooseFocus, makePlan } from './planner.ts';

export class UserError extends Error { status = 400; }
export function must<T>(value: T | null | undefined | false | '' | 0, message: string): T { if (!value) throw new UserError(message); return value as T; }

/** Question types of tests taken outside the app, and the skill each one mostly needs. */
export const OUTSIDE_TYPES: Record<'reading' | 'listening', [type: string, skill: string][]> = {
  reading: [['Multiple choice', 'reading.detail'], ['True / False / Not Given', 'reading.limits'], ['Yes / No / Not Given', 'reading.limits'], ['Matching information', 'reading.locate'], ['Matching headings', 'reading.main-idea'], ['Matching features', 'reading.locate'], ['Sentence endings', 'reading.paraphrase'], ['Sentence completion', 'reading.locate'], ['Summary, notes, table or flow chart', 'reading.paraphrase'], ['Diagram labels', 'reading.detail'], ['Short answers', 'reading.locate']],
  listening: [['Form, notes, table or summary', 'listening.predict'], ['Multiple choice', 'listening.change'], ['Matching', 'listening.change'], ['Plan, map or diagram', 'listening.detail'], ['Sentence completion', 'listening.detail'], ['Short answers', 'listening.detail']],
};
const scheduler = fsrs({ enable_short_term: false, enable_fuzz: false });
const count = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
const text = (v: unknown, max = 40000) => String(v ?? '').slice(0, max).trim();
const seconds = (v: unknown) => Math.min(14400, Math.max(0, Math.round(Number(v) || 0)));

export function createApp(db: DB, clock: () => Date = () => new Date()) {
  const today = () => toDay(clock()), now = () => toTime(clock());

  // ---- content: shared files plus personal items added by the coach ----
  const personal = <T>(kind: string) => db.all('SELECT json FROM personal_content WHERE kind=? ORDER BY created DESC', kind).map(r => JSON.parse(r.json) as T);
  const lessons = () => [...personal<Lesson>('lesson'), ...content.lessons];
  const exercises = () => [...personal<Exercise>('exercise'), ...content.exercises];
  const words = (): Word[] => [...db.all('SELECT * FROM custom_word ORDER BY created DESC, rowid DESC') as unknown as Word[], ...content.words];
  const exercise = (id: string) => must(exercises().find(x => x.id === id), 'This exercise does not exist');

  // ---- evidence ----
  const addEvidence = (skill: string, ok: boolean, weight: number, source: EvidenceSource, ref: string, note: string) =>
    Number(db.run('INSERT INTO evidence(day,skill,ok,weight,source,ref,note) VALUES(?,?,?,?,?,?,?)', today(), skill, ok ? 1 : 0, weight, source, ref, note.slice(0, 400)).lastInsertRowid);
  function evidenceBySkill() {
    const m = new Map<string, Evidence[]>();
    for (const r of db.all('SELECT * FROM evidence ORDER BY id')) { const e = { ...r, ok: !!r.ok } as unknown as Evidence; const l = m.get(e.skill); if (l) l.push(e); else m.set(e.skill, [e]); }
    return m;
  }
  const states = () => { const m = evidenceBySkill(); return Object.fromEntries(content.skills.map(s => [s.id, skillState(m.get(s.id) ?? []).state])) as Record<string, SkillState>; };

  // ---- activities and the plan ----
  const lastDone = () => new Map(db.all("SELECT ref, max(day) d FROM activity GROUP BY ref").map(r => [r.ref as string, r.d as string]));
  function addActivity(a: { flow: string; kind: string; ref: string; title: string; paper?: Paper | null; state: string; seconds?: number; score?: number; total?: number; source?: string }) {
    return Number(db.run('INSERT INTO activity(flow,kind,ref,title,paper,state,started,day,seconds,score,total,source) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)', a.flow, a.kind, a.ref, a.title, a.paper ?? null, a.state, now(), today(), a.seconds ?? 0, a.score ?? null, a.total ?? null, a.source ?? '').lastInsertRowid);
  }
  const finish = (ref: string) => db.run("UPDATE plan_item SET status='done' WHERE day=? AND ref=? AND status='todo'", today(), ref);

  function focus(renew = false): string[] {
    const key = 'focus:' + weekOf(today()), saved = db.profile(key);
    if (saved && !renew) return JSON.parse(saved);
    const f = chooseFocus(content.skills, evidenceBySkill(), today()); db.setProfile(key, JSON.stringify(f)); return f;
  }
  const minutes = () => Number(db.profile('minutes', '60'));
  function reviewLimits() {
    const limit = Math.max(6, Math.round(minutes() * RULES.reviewShare * 1.5)), did = db.get("SELECT count(*) n FROM evidence WHERE day=? AND source='review'", today())!.n;
    const newLimit = Number(db.profile('newWords', String(Math.min(10, Math.max(3, Math.round(minutes() / 10))))));
    const started = db.get("SELECT count(*) n FROM review WHERE kind='word' AND started=?", today())!.n;
    const due = db.get('SELECT count(*) n FROM review WHERE due<=?', today())!.n;
    return { due: Math.min(due, Math.max(0, limit - did)), fresh: Math.max(0, newLimit - started), newLimit };
  }
  function buildPlan() {
    const paperDays = { reading: 0, listening: 0, writing: 0, speaking: 0 } as Record<Paper, number>;
    for (const r of db.all('SELECT paper, count(DISTINCT day) n FROM activity WHERE paper IS NOT NULL AND day>=? GROUP BY paper', weekOf(today()))) paperDays[r.paper as Paper] = r.n;
    // Something refused today is treated as done today, so the planner looks for another activity.
    const refused = db.all("SELECT ref FROM plan_item WHERE day=? AND status='refused'", today()).map(r => [r.ref, today()] as const), { due, fresh } = reviewLimits();
    return makePlan({ today: today(), minutes: minutes(), skills: content.skills, evidence: evidenceBySkill(), lessons: lessons(), exercises: exercises(), done: new Map([...lastDone(), ...refused]), paperDays, focus: focus(), due, fresh });
  }
  const addPlanItem = (i: { slot: string; title: string; reason: string; link: string; ref: string; skill?: string | null; minutes: number }, author: string, day = today()) =>
    db.run('INSERT INTO plan_item(day,slot,title,reason,link,ref,skill,minutes,author) VALUES(?,?,?,?,?,?,?,?,?)', day, i.slot, i.title, i.reason, i.link, i.ref, i.skill ?? null, i.minutes, author);
  function plan() {
    if (!db.get("SELECT 1 x FROM plan_item WHERE day=? AND author='app'", today())) db.tx(() => buildPlan().forEach(i => addPlanItem(i, 'app')));
    return db.all("SELECT * FROM plan_item WHERE day=? OR (author='coach' AND status='todo' AND day<?) ORDER BY author='app', id", today(), today());
  }
  /** Keeps what is finished or refused, and plans the rest of the day again from the newest evidence. */
  function replan(newFocus = false) {
    if (newFocus) focus(true);
    const kept = db.all("SELECT slot, ref, minutes, status, refused_why FROM plan_item WHERE day=? AND author='app' AND status<>'todo'", today());
    db.run("DELETE FROM plan_item WHERE day=? AND author='app' AND status='todo'", today());
    let left = minutes() - kept.filter(k => k.status === 'done' || k.refused_why === 'No time').reduce((s, k) => s + k.minutes, 0);
    for (const i of buildPlan()) if (!kept.some(k => k.ref === i.ref || (k.slot === i.slot && (k.status === 'done' || k.refused_why === 'No time'))) && (left >= i.minutes - 5 || i.slot === 'review')) { addPlanItem(i, 'app'); left -= i.minutes; }
  }

  function saveSnapshot() { db.run('INSERT INTO snapshot VALUES(?,?) ON CONFLICT(day) DO UPDATE SET states=excluded.states', today(), JSON.stringify(states())); }

  // ---- grading ----
  interface Marked { q: Question; given: string; unsure: boolean; repeated?: boolean }
  function record(activityId: number, items: Marked[], source: EvidenceSource, ref: string, weight = WEIGHT.normal, counts = true) {
    let score = 0;
    items.forEach(({ q, given, unsure, repeated }, i) => {
      const ok = isCorrect(given, q.answer); if (ok) score++;
      // A lucky guess is weak evidence of skill, but an unsure mistake is still a mistake.
      const ev = counts && !repeated ? addEvidence(q.skill, ok, ok && unsure ? Math.min(weight, WEIGHT.weak) : weight, source, ref, `${q.type}: ${q.q}`) : null;
      db.run('INSERT INTO response(activity_id,n,type,skill,q,given,answer,why,ok,unsure,evidence_id) VALUES(?,?,?,?,?,?,?,?,?,?,?)', activityId, i + 1, q.type, q.skill, q.q, given, q.answer[0]!, q.why, ok ? 1 : 0, unsure ? 1 : 0, ev);
    });
    db.run('UPDATE activity SET score=?, total=?, state=? WHERE id=?', score, items.length, score === items.length ? 'corrected' : 'graded', activityId);
    return score;
  }
  const activity = (id: unknown) => must(db.get('SELECT * FROM activity WHERE id=?', Number(id)), 'This result does not exist');
  const response = (id: unknown, n: unknown) => must(db.get('SELECT * FROM response WHERE activity_id=? AND n=?', Number(id), Number(n)), 'This question does not exist');
  const exerciseOf = (a: Row) => a.ref.startsWith('exercise:') ? exercises().find(x => x.id === a.ref.slice(9)) : undefined;

  const strip = ({ answer, why, proof, trap, ...q }: Question) => q;
  const seenBank = () => new Map(db.all('SELECT q, day FROM asked').map(r => [r.q as string, r.day as string]));
  /** The last two shared questions of each skill are kept for the weekly check, so practice cannot use them up. */
  const bank = () => [...personal<Question>('question'), ...content.bank];
  function pickBank(skill: string, n: number, part: 'practice' | 'check') {
    const seen = seenBank(), shared = content.bank.filter(q => q.skill === skill), own = personal<Question>('question').filter(q => q.skill === skill);
    const pool = [...own, ...(part === 'check' ? shared.slice(-2) : shared.slice(0, -2))];
    // New questions first. If there are none left, use the ones asked longest ago.
    return pool.map((q, i) => ({ q, i, d: seen.get(q.q) ?? '' })).sort((a, b) => a.d.localeCompare(b.d) || a.i - b.i).slice(0, n).map(x => x.q);
  }
  const bankQuestion = (q: unknown) => must(bank().find(x => x.q === q), 'This question does not exist');
  const markAsked = (q: string) => db.run('INSERT INTO asked VALUES(?,?) ON CONFLICT(q) DO UPDATE SET day=excluded.day', q, today());

  function saveSubmission(s: { activityId: number | null; parent?: number | null; kind: string; prompt: string; body: string; audio?: string | null; seconds?: number }) {
    return Number(db.run('INSERT INTO submission(activity_id,parent_id,kind,prompt,text,audio,words,seconds,created,day) VALUES(?,?,?,?,?,?,?,?,?,?)', s.activityId, s.parent ?? null, s.kind, s.prompt, s.body, s.audio ?? null, count(s.body), s.seconds ?? 0, now(), today()).lastInsertRowid);
  }
  const assessments = () => db.all('SELECT * FROM assessment ORDER BY id').map(a => ({ ...a, criteria: JSON.parse(a.criteria) }) as Row);

  const startParts = () => {
    const done = new Set(db.all("SELECT ref FROM activity WHERE flow='start'").map(r => r.ref));
    return [{ ref: 'start:language', title: 'Grammar and vocabulary', minutes: 8, link: '#/start/language' }, ...content.exercises.filter(x => x.start).map(x => ({ ref: 'exercise:' + x.id, title: `${x.paper[0]!.toUpperCase()}${x.paper.slice(1)}: ${x.title}`, minutes: x.minutes, link: `#/exercise/${x.id}/start` }))].map(p => ({ ...p, done: done.has(p.ref) }));
  };
  const finishIfComplete = (a: Row) => {
    const rows = db.all('SELECT ok, cause, retry FROM response WHERE activity_id=?', a.id).filter(r => !r.ok);
    const state = rows.every(r => r.retry !== null) ? 'corrected' : rows.every(r => r.cause) ? 'diagnosed' : 'graded';
    if (state === a.state) return state;
    db.run('UPDATE activity SET state=? WHERE id=?', state, a.id);
    if (state === 'corrected') { finish('fix:' + a.id); replan(a.flow === 'test'); }
    return state;
  };

  return {
    db, today,

    // ================= read =================
    home() {
      const onboarded = db.profile('onboarded');
      const lastTest = db.get("SELECT max(day) d FROM activity WHERE kind IN ('exercise','outside') AND flow IN ('test','start')")!.d as string | null, lastCheck = db.get("SELECT max(day) d FROM activity WHERE kind='check'")!.d as string | null;
      const learned = db.get("SELECT count(*) n, min(day) d FROM activity WHERE kind IN ('lesson','drill')")!;
      const days = new Set(db.all('SELECT DISTINCT day FROM activity UNION SELECT DISTINCT day FROM evidence WHERE source=\'review\'').map(r => r.day)); let streak = 0; for (let i = days.has(today()) ? 0 : 1; days.has(addDays(today(), -i)); i++) streak++;
      const ev = evidenceBySkill();
      return {
        day: today(), onboarded: !!onboarded, minutes: minutes(), testDate: db.profile('testDate'), plan: onboarded ? plan() : [], streak,
        focus: onboarded ? focus().map(id => ({ id, name: content.skillName(id), reason: skillState(ev.get(id) ?? []).reason })) : [],
        unread: db.get("SELECT count(*) n FROM message WHERE sender='coach' AND seen=0")!.n,
        unfinished: db.all("SELECT id, title, score, total FROM activity WHERE state IN ('graded','diagnosed') AND kind IN ('exercise','outside') ORDER BY id DESC LIMIT 3"),
        feedback: db.all('SELECT s.id, s.kind, s.prompt FROM submission s JOIN assessment a ON a.submission_id=s.id WHERE s.kind IN (\'writing\',\'speaking\') AND s.parent_id IS NULL AND NOT EXISTS(SELECT 1 FROM submission x WHERE x.parent_id=s.id) ORDER BY s.id DESC LIMIT 3'),
        testDue: !!onboarded && daysBetween(lastTest ?? onboarded, today()) >= RULES.testEveryDays,
        checkDue: !!onboarded && learned.n > 0 && daysBetween(lastCheck ?? learned.d, today()) >= RULES.checkEveryDays,
      };
    },
    start: () => ({ profile: Object.fromEntries(db.all("SELECT * FROM profile WHERE key NOT LIKE 'focus:%'").map(r => [r.key, r.value])), parts: startParts(), onboarded: !!db.profile('onboarded') }),
    startLanguage: () => ({ questions: content.startSkills.flatMap(s => pickBank(s, 2, 'practice')).map(strip) }),
    library() {
      const done = lastDone(), f = focus(), st = states();
      return {
        lessons: lessons().map(l => ({ id: l.id, title: l.title, group: l.group, skill: l.skill, skillName: content.skillName(l.skill), focus: f.includes(l.skill), state: st[l.skill], done: done.get('lesson:' + l.id) })),
        exercises: exercises().map(x => ({ id: x.id, title: x.title, paper: x.paper, minutes: x.minutes, status: x.source.status, done: done.get('exercise:' + x.id) })),
        words: { learning: db.get("SELECT count(*) n FROM review WHERE kind='word'")!.n, total: words().length, ...reviewLimits() }, mistakes: db.get('SELECT count(*) n FROM mistake')!.n,
      };
    },
    lesson(id: string) { const l = must(lessons().find(x => x.id === id), 'This lesson does not exist'); return { ...l, skillName: content.skillName(l.skill) }; },
    exercise(id: string) {
      const x = exercise(id), done = db.get('SELECT 1 x FROM activity WHERE ref=?', 'exercise:' + id);
      return { ...x, sentences: x.text ? numberSentences(x.text) : undefined, questions: x.questions?.map(strip), repeated: !!done };
    },
    result(id: string) {
      const a = activity(id), x = exerciseOf(a), rows = db.all('SELECT * FROM response WHERE activity_id=? ORDER BY n', a.id);
      const paper = a.paper as Paper | null;
      return {
        ...a, state: a.state as string, score: a.score as number, total: a.total as number, band: a.total ? bandRange(paper ?? 'writing', a.score, a.total) : null, outside: a.kind === 'outside', causes: causesFor(paper),
        sentences: x?.text ? numberSentences(x.text) : null, script: a.state === 'corrected' ? x?.script ?? null : null,
        // Answers stay hidden until the learner has tried again.
        responses: rows.map(r => { const open = r.ok || r.retry !== null || a.state === 'corrected', q = x?.questions?.[r.n - 1]; return { n: r.n, type: r.type, skill: r.skill, skillName: content.skillName(r.skill), q: r.q, options: q?.options ?? null, given: r.given, ok: !!r.ok, unsure: !!r.unsure, sentence: r.sentence, cause: r.cause, retry: r.retry, retryOk: r.retry_ok === null ? null : !!r.retry_ok, ...(open ? { answer: r.answer, why: r.why, proof: q?.proof && x?.text ? proofSentence(x.text, q.proof) : null } : {}) }; }),
      };
    },
    review() {
      const { due, fresh, newLimit } = reviewLimits(), byId = new Map(words().map(w => [w.id, w]));
      const items = db.all('SELECT kind, ref FROM review WHERE due<=? ORDER BY due, kind, rowid LIMIT ?', today(), due).map(r => r.kind === 'word' ? { kind: 'word', ref: r.ref, ...(byId.get(r.ref) ?? { word: r.ref, meaning: '(this word was removed)' }) } : { kind: 'mistake', ref: r.ref, ...db.get('SELECT wrong, right, why, skill FROM mistake WHERE id=?', Number(r.ref)) });
      return { items, fresh: this.newWords(fresh), newLimit };
    },
    newWords(n: number): Word[] {
      const started = new Set(db.all("SELECT ref FROM review WHERE kind='word'").map(r => r.ref)), left = words().filter(w => !started.has(w.id));
      const own = left.filter(w => w.topic === 'My words' || w.topic === 'From your coach'), academic = left.filter(w => w.topic === 'Academic word list'), phrases = left.filter(w => !own.includes(w) && !academic.includes(w));
      const topics = [...new Set(phrases.map(w => w.topic))], mixed: Word[] = [];
      for (let i = 0; mixed.length < phrases.length; i++) for (const t of topics) { const w = phrases.filter(x => x.topic === t)[i]; if (w) mixed.push(w); }
      // Two useful phrases for every academic word.
      const out = [...own]; for (let p = 0, a = 0; out.length < n && (p < mixed.length || a < academic.length);) { out.push(...mixed.slice(p, p + 2)); p += 2; if (academic[a]) out.push(academic[a]!); a++; }
      return out.slice(0, Math.max(0, Math.min(30, n)));
    },
    words() { const cards = new Map(db.all("SELECT ref, due, rights, wrongs, used FROM review WHERE kind='word'").map(r => [r.ref, r])); return { words: words().map(w => ({ ...w, card: cards.get(w.id) ?? null })) }; },
    mistakes: () => ({ mistakes: db.all("SELECT m.*, r.due, r.rights, r.wrongs FROM mistake m LEFT JOIN review r ON r.kind='mistake' AND r.ref=CAST(m.id AS TEXT) ORDER BY m.id DESC").map(m => ({ ...m, skillName: content.skillName(m.skill) })) }),
    drill(skill: string) {
      const s = must(content.skillById.get(skill), 'This skill does not exist'), lesson = lessons().find(l => l.skill === skill);
      return { skill: s, lesson: lesson?.id ?? null, questions: pickBank(skill, 5, 'practice').map(strip) };
    },
    use(skill: string) {
      const l = lessons().find(x => x.skill === skill), recent = db.all("SELECT ref FROM review WHERE kind='word' AND used=0 ORDER BY started DESC, rowid DESC LIMIT 6").map(r => words().find(w => w.id === r.ref)?.word).filter(Boolean);
      return { skill, skillName: content.skillName(skill), prompt: l?.use ?? content.daily[0], lesson: l?.id ?? null, daily: content.daily[Math.abs(daysBetween('2026-01-01', today())) % content.daily.length], words: recent };
    },
    check() {
      const done = lastDone(), ev = evidenceBySkill();
      const age = (id: string) => { const l = lessons().find(x => x.skill === id), days = [done.get('drill:' + id), l && done.get('lesson:' + l.id)].filter(Boolean) as string[]; return days.length ? daysBetween(days.sort()[0]!, today()) : -1; };
      const learned = content.skills.filter(s => bank().some(q => q.skill === s.id)).map(s => ({ s, age: age(s.id) })).filter(x => x.age >= 0).sort((a, b) => b.age - a.age).slice(0, 6);
      const words2 = db.all("SELECT ref FROM review WHERE kind='word' AND used=0 AND rights>0 ORDER BY rights DESC LIMIT 3").map(r => words().find(w => w.id === r.ref)).filter(Boolean);
      return { questions: learned.flatMap(x => pickBank(x.s.id, 3, 'check')).map(strip), skills: learned.map(x => ({ id: x.s.id, name: x.s.name, delayed: x.age >= RULES.delayedCheckDays, state: skillState(ev.get(x.s.id) ?? []).state })), words: words2 };
    },
    progress() {
      const ev = evidenceBySkill(), marks = assessments();
      const snaps = db.all('SELECT * FROM snapshot ORDER BY day').map(s => ({ day: s.day, states: JSON.parse(s.states) as Record<string, SkillState> })), before = snaps.filter(s => s.day < today()).at(-1);
      const skills = content.skills.map(s => { const list = ev.get(s.id) ?? [], r = skillState(list); return { id: s.id, name: s.name, meaning: s.meaning, papers: s.papers, ...r, before: before?.states[s.id] ?? null, lesson: lessons().find(l => l.skill === s.id)?.id ?? null, evidence: list.slice(-10).reverse() }; });
      return {
        skills, since: before?.day ?? null, focus: focus(),
        timeline: db.all("SELECT a.*, (SELECT s.id FROM submission s WHERE s.activity_id=a.id LIMIT 1) submission FROM activity a ORDER BY a.id DESC LIMIT 60").map(a => ({ ...a, band: a.total ? bandRange(a.paper ?? 'writing', a.score, a.total) : null })),
        causes: db.all("SELECT cause, a.paper, count(*) n FROM response r JOIN activity a ON a.id=r.activity_id WHERE cause IS NOT NULL GROUP BY cause, a.paper ORDER BY n DESC").map(c => ({ n: c.n, paper: c.paper, label: causesFor(c.paper).find(x => x.id === c.cause)?.label ?? c.cause })),
        submissions: db.all('SELECT * FROM submission ORDER BY id DESC').map(s => ({ ...s, assessment: marks.filter(m => m.submission_id === s.id).at(-1) ?? null })),
        minutes: db.all('SELECT day, round(sum(seconds)/60.0) m FROM activity GROUP BY day ORDER BY day DESC LIMIT 14'),
      };
    },
    submission(id: string) {
      const s = must(db.get('SELECT * FROM submission WHERE id=?', Number(id)), 'This text does not exist');
      return { ...s, assessment: assessments().filter(a => a.submission_id === s.id).at(-1) ?? null, later: db.all('SELECT id, text, created FROM submission WHERE parent_id=? ORDER BY id', s.id).map(v => ({ ...v, assessment: assessments().filter(a => a.submission_id === v.id).at(-1) ?? null }) as Row) };
    },
    messages() { const messages = db.all('SELECT * FROM message ORDER BY id'); db.run("UPDATE message SET seen=1 WHERE sender='coach'"); return { messages, waiting: db.get('SELECT count(*) n FROM submission s WHERE NOT EXISTS(SELECT 1 FROM assessment a WHERE a.submission_id=s.id)')!.n }; },
    outsideTypes: () => OUTSIDE_TYPES,

    // ================= write =================
    saveProfile(p: Row) {
      const m = Number(p.minutes); must(m >= 10 && m <= 240, 'Choose between 10 and 240 minutes a day');
      if (p.testDate) must(/^\d{4}-\d{2}-\d{2}$/.test(p.testDate), 'Write the test date as a date');
      if (p.newWords) must(Number(p.newWords) >= 1 && Number(p.newWords) <= 30, 'Choose between 1 and 30 new words');
      const changed = String(m) !== db.profile('minutes') || String(p.newWords ?? '') !== db.profile('newWords');
      db.tx(() => { for (const k of ['testDate', 'saveChat', 'newWords']) if (p[k] !== undefined) { if (k === 'newWords' && !p[k]) db.run("DELETE FROM profile WHERE key='newWords'"); else db.setProfile(k, text(p[k], 300)); } db.setProfile('minutes', Math.round(m)); if (changed && db.profile('onboarded')) replan(); });
    },
    finishStart() { if (!db.profile('onboarded')) db.tx(() => { db.setProfile('onboarded', today()); if (!db.profile('minutes')) db.setProfile('minutes', 60); focus(true); saveSnapshot(); }); },
    submitStartLanguage({ answers, seconds: s }: Row) {
      must(Array.isArray(answers) && answers.length, 'There are no answers');
      return db.tx(() => {
        must(!db.get("SELECT 1 x FROM activity WHERE ref='start:language'"), 'You have already done this part');
        const id = addActivity({ flow: 'start', kind: 'quiz', ref: 'start:language', title: 'Grammar and vocabulary check', state: 'submitted', seconds: seconds(s) });
        const items: Marked[] = answers.map((a: Row) => ({ q: bankQuestion(a.q), given: text(a.given, 300), unsure: !!a.unsure }));
        const score = record(id, items, 'test', 'start:language'); items.forEach(i => markAsked(i.q.q));
        db.run("UPDATE activity SET state='corrected' WHERE id=?", id);
        return { id, score, total: items.length };
      });
    },
    submitExercise({ id, answers, unsure, flow, seconds: s }: Row) {
      const x = exercise(String(id)); must(x.questions && Array.isArray(answers), 'This exercise has no questions');
      const f = ['start', 'test', 'today'].includes(flow) ? flow : 'today', ref = 'exercise:' + x.id;
      return db.tx(() => {
        const repeated = !!db.get('SELECT 1 x FROM activity WHERE ref=?', ref);
        const a = addActivity({ flow: f, kind: 'exercise', ref, title: x.title, paper: x.paper, state: 'submitted', seconds: seconds(s) });
        record(a, x.questions!.map((q, i) => ({ q, given: text(answers[i], 300), unsure: !!unsure?.[i] })), f === 'today' ? 'practice' : 'test', ref, WEIGHT.normal, !repeated);
        finish(ref); return { id: a };
      });
    },
    submitOutside({ paper, name, answers, key, types, seconds: s }: Row) {
      const kind = must((paper === 'reading' || paper === 'listening') && paper, 'Choose Reading or Listening') as 'reading' | 'listening', title = must(text(name, 120), 'Write the name of the book or website, and the test');
      const given = parseAnswers(text(answers)), right = parseAnswers(text(key)); must(text(answers) && text(key), 'Enter your answers and the answer key');
      const missing = right.findIndex(k => !k); must(missing < 0, `The answer key has no answer on line ${missing + 1}`);
      must(given.length <= right.length, `You entered ${given.length} answers, but the key has ${right.length}`);
      must(right.length <= 40, 'A test has at most 40 questions');
      const typeOf = (n: number) => { const t = (Array.isArray(types) ? types : []).find((r: Row) => n >= Number(r.from) && n <= Number(r.to)); return OUTSIDE_TYPES[kind].find(x => x[0] === t?.type) ?? ['Type not chosen', kind + '.detail']; };
      const ref = `outside:${kind}:${title.toLowerCase()}`;
      return db.tx(() => {
        const repeated = !!db.get('SELECT 1 x FROM activity WHERE ref=?', ref);
        const a = addActivity({ flow: 'test', kind: 'outside', ref, title, paper: kind, state: 'submitted', seconds: seconds(s), source: title });
        record(a, right.map((k, i) => { const [type, skill] = typeOf(i + 1); return { q: { type, skill, q: `Question ${i + 1}`, answer: k.split('/').map(v => v.trim()).filter(Boolean), why: '' }, given: given[i] ?? '', unsure: false }; }), 'outside', ref, WEIGHT.weak, !repeated);
        return { id: a, repeated };
      });
    },
    /** Step 1 of learning from a wrong answer: suggest the cause. */
    suggestCause({ activityId, n, sentence }: Row) {
      const a = activity(activityId), r = response(activityId, n), x = exerciseOf(a), q = x?.questions?.[r.n - 1]; must(!r.ok, 'This answer was correct');
      const chosen = sentence === null || sentence === undefined ? null : Number(sentence);
      if (chosen !== null) db.run('UPDATE response SET sentence=? WHERE id=?', chosen, r.id);
      let cause: string | null = null;
      if (q && x?.text) cause = !r.given ? 'time' : q.type === 'Matching headings' || q.type === 'Matching information' ? null : suggestReading(q, r.given, x.text, chosen);
      else if (q && x?.script) cause = suggestListening(q, r.given);
      return { cause };
    },
    /** Step 2: the learner decides. The evidence moves to the skill that really caused the mistake. */
    setCause({ activityId, n, cause, note }: Row) {
      const a = activity(activityId), r = response(activityId, n), c = must(causesFor(a.paper).find(x => x.id === cause), 'Choose a cause'); must(!r.ok, 'This answer was correct');
      return db.tx(() => {
        db.run('UPDATE response SET cause=?, cause_note=? WHERE id=?', c.id, text(note, 300), r.id);
        if (r.evidence_id) db.run('UPDATE evidence SET skill=?, weight=? WHERE id=?', c.skill ?? r.skill, c.id === 'slip' || a.kind === 'outside' ? WEIGHT.weak : WEIGHT.normal, r.evidence_id);
        const skill = c.skill ?? r.skill, l = lessons().find(x => x.skill === skill);
        return { advice: c.advice, lesson: l ? { id: l.id, title: l.title } : null, state: finishIfComplete(a) };
      });
    },
    /** Step 3: try again before seeing the answer. */
    retry({ activityId, n, answer }: Row) {
      const a = activity(activityId), r = response(activityId, n), x = exerciseOf(a), q = x?.questions?.[r.n - 1]; must(!r.ok, 'This answer was correct'); must(r.cause, 'First choose why it went wrong'); must(r.retry === null, 'You have already tried this question again');
      return db.tx(() => {
        const accepted = q?.answer ?? [r.answer], given = text(answer, 300), ok = isCorrect(given, accepted);
        db.run('UPDATE response SET retry=?, retry_ok=? WHERE id=?', given, ok ? 1 : 0, r.id);
        const state = finishIfComplete(a);
        return { ok, answer: r.answer, why: r.why, proof: q?.proof && x?.text ? proofSentence(x.text, q.proof) : null, skill: r.skill, state };
      });
    },
    submitDrill({ skill, answers, seconds: s }: Row) {
      const k = must(content.skillById.get(skill), 'This skill does not exist'); must(Array.isArray(answers) && answers.length, 'There are no answers');
      return db.tx(() => {
        const a = addActivity({ flow: 'today', kind: 'drill', ref: 'drill:' + k.id, title: `Short practice: ${k.name.toLowerCase()}`, state: 'submitted', seconds: seconds(s) }), seen = seenBank();
        const items: Marked[] = answers.map((x: Row) => ({ q: bankQuestion(x.q), given: text(x.given, 300), unsure: false, repeated: seen.has(x.q) }));
        // Questions already seen show memory of the answer, so they do not count.
        const score = record(a, items, 'practice', 'bank:' + today(), WEIGHT.normal); items.forEach(i => markAsked(i.q.q));
        db.run("UPDATE activity SET state='corrected' WHERE id=?", a); finish('drill:' + k.id);
        return { score, total: items.length, detail: items.map(i => ({ ok: isCorrect(i.given, i.q.answer), answer: i.q.answer[0], why: i.q.why })) };
      });
    },
    submitLesson({ id, picks, skim, seconds: s }: Row) {
      const l = must(lessons().find(x => x.id === id), 'This lesson does not exist'); must(Array.isArray(picks) && picks.length === l.quiz.length, 'Answer every question');
      return db.tx(() => {
        const first = !db.get('SELECT 1 x FROM activity WHERE ref=?', 'lesson:' + l.id), ok = l.quiz.map((q, i) => Number(picks[i]) === q.right), skimOk = l.skim && Array.isArray(skim) ? l.skim.paragraphs.map((p, i) => p.purpose === skim[i]) : [];
        if (first) { l.quiz.forEach((q, i) => addEvidence(l.skill, ok[i]!, WEIGHT.normal, 'lesson', 'lesson:' + l.id, q.q)); skimOk.forEach((v, i) => addEvidence(l.skill, v, WEIGHT.normal, 'practice', 'skim:' + l.id, `Skimming, paragraph ${i + 1}`)); }
        const all = [...ok, ...skimOk], score = all.filter(Boolean).length;
        addActivity({ flow: 'today', kind: 'lesson', ref: 'lesson:' + l.id, title: l.title, state: 'corrected', seconds: seconds(s), score, total: all.length }); finish('lesson:' + l.id);
        return { score, total: all.length };
      });
    },
    submitText({ kind, exerciseId, prompt, title, body, audio, seconds: s, parentId, flow }: Row) {
      const b = text(body); must(b || audio, 'There is nothing to save yet');
      if (audio) must(/^[0-9]+\.webm$/.test(audio), 'This recording does not exist');
      return db.tx(() => {
        if (parentId) {
          const p = must(db.get('SELECT * FROM submission WHERE id=?', Number(parentId)), 'The first version does not exist');
          const id = saveSubmission({ activityId: p.activity_id, parent: p.id, kind: p.kind, prompt: p.prompt, body: b, seconds: seconds(s) });
          if (p.activity_id) db.run("UPDATE activity SET state='corrected', seconds=seconds+? WHERE id=?", seconds(s), p.activity_id); return { id };
        }
        if (kind === 'use' || kind === 'input') {
          const a = addActivity({ flow: 'today', kind, ref: kind, title: kind === 'use' ? 'Used a skill freely' : 'Read or listened for pleasure', state: 'submitted', seconds: seconds(s) });
          finish(kind); return { id: saveSubmission({ activityId: a, kind, prompt: must(text(prompt, 2000), 'There is no question'), body: b, seconds: seconds(s) }) };
        }
        const x = exerciseId ? exercise(String(exerciseId)) : null, paper = must((x?.paper ?? kind) === 'writing' ? 'writing' : (x?.paper ?? kind) === 'speaking' ? 'speaking' : null, 'Choose Writing or Speaking') as Paper;
        const ask = x ? x.prompt ?? `${x.title}\n${x.parts!.map(p => p[1].join('\n')).join('\n')}` : must(text(prompt, 4000), 'Copy the question first'), ref = x ? 'exercise:' + x.id : 'outside:' + paper + ':' + (text(title, 120) || ask.slice(0, 60)).toLowerCase();
        const a = addActivity({ flow: ['start', 'test', 'today'].includes(flow) ? flow : 'today', kind: x ? 'exercise' : 'outside', ref, title: x?.title ?? (text(title, 120) || ask.slice(0, 60)), paper, state: 'submitted', seconds: seconds(s), source: x ? '' : text(title, 120) });
        finish(ref); return { id: saveSubmission({ activityId: a, kind: paper, prompt: ask, body: b, audio: audio ?? null, seconds: seconds(s) }) };
      });
    },
    startWord({ id, sentence }: Row) {
      const w = must(words().find(x => x.id === id), 'This word does not exist');
      db.tx(() => {
        db.run("INSERT OR IGNORE INTO review(kind,ref,card,due,started) VALUES('word',?,?,?,?)", w.id, JSON.stringify(createEmptyCard(clock())), addDays(today(), 1), today());
        if (text(sentence)) saveSubmission({ activityId: null, kind: 'sentence', prompt: `Use this word: ${w.word}`, body: text(sentence, 1000) });
        const l = reviewLimits(); if (!l.due && !l.fresh) finish('review');
      });
    },
    answerReview({ kind, ref, ok }: Row) {
      const r = must(db.get('SELECT * FROM review WHERE kind=? AND ref=?', String(kind), String(ref)), 'This review does not exist');
      db.tx(() => {
        const card = JSON.parse(r.card, (k, v) => (k === 'due' || k === 'last_review') && v ? new Date(v) : v), next = scheduler.next(card, clock(), ok ? Rating.Good : Rating.Again).card, day = toDay(next.due);
        db.run(`UPDATE review SET card=?, due=?, ${ok ? 'rights=rights+1' : 'wrongs=wrongs+1'} WHERE kind=? AND ref=?`, JSON.stringify(next), day > today() ? day : addDays(today(), 1), r.kind, r.ref);
        const m = r.kind === 'mistake' ? db.get('SELECT skill, wrong FROM mistake WHERE id=?', Number(r.ref)) : null;
        addEvidence(m?.skill ?? 'vocabulary.meaning', !!ok, WEIGHT.weak, 'review', 'review:' + today(), m ? `Corrected: ${m.wrong}` : `Remembered: ${words().find(w => w.id === r.ref)?.word ?? r.ref}`);
        const l = reviewLimits(); if (!l.due && !l.fresh) finish('review');
      });
    },
    addWord({ word, meaning, example }: Row) {
      const w = must(text(word, 100), 'Write the word'), m = must(text(meaning, 300), 'Write the meaning'), id = 'my-' + w.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-');
      must(!db.get('SELECT 1 x FROM custom_word WHERE id=?', id), 'This word is already in your list');
      db.run('INSERT INTO custom_word VALUES(?,?,?,?,?,?,?)', id, w, '', m, text(example, 500), 'My words', now());
    },
    submitCheck({ answers, sentences, seconds: s }: Row) {
      must(Array.isArray(answers) && answers.length, 'There are no answers');
      return db.tx(() => {
        const delayed = new Map(this.check().skills.map(k => [k.id, k.delayed])), before = states();
        const a = addActivity({ flow: 'check', kind: 'check', ref: 'check', title: 'Weekly check', state: 'submitted', seconds: seconds(s) }), seen = seenBank();
        const items: Marked[] = answers.map((x: Row) => ({ q: bankQuestion(x.q), given: text(x.given, 300), unsure: false })); let score = 0;
        const detail = items.map(({ q, given }, i) => {
          const ok = isCorrect(given, q.answer); if (ok) score++;
          if (!seen.has(q.q) || daysBetween(seen.get(q.q)!, today()) > 30) addEvidence(q.skill, ok, WEIGHT.normal, delayed.get(q.skill) ? 'check' : 'practice', 'check:' + today(), q.q); markAsked(q.q);
          db.run('INSERT INTO response(activity_id,n,type,skill,q,given,answer,why,ok) VALUES(?,?,?,?,?,?,?,?,?)', a, i + 1, q.type, q.skill, q.q, given, q.answer[0]!, q.why, ok ? 1 : 0);
          return { q: q.q, skill: q.skill, skillName: content.skillName(q.skill), given, ok, answer: q.answer[0], why: q.why };
        });
        for (const x of Array.isArray(sentences) ? sentences : []) if (text(x.text)) saveSubmission({ activityId: a, kind: 'sentence', prompt: `Use this word: ${text(x.word, 100)}`, body: text(x.text, 1000) });
        db.run("UPDATE activity SET state='corrected', score=?, total=? WHERE id=?", score, items.length, a); finish('check');
        const after = states(); replan(true); saveSnapshot();
        return { score, total: items.length, detail, changed: content.skills.filter(k => before[k.id] !== after[k.id]).map(k => ({ name: k.name, from: before[k.id], to: after[k.id] })), focus: focus().map(content.skillName) };
      });
    },
    refuse({ id, why }: Row) {
      const p = must(db.get('SELECT * FROM plan_item WHERE id=?', Number(id)), 'Your plan has changed. Here is the new one.');
      db.run("UPDATE plan_item SET status='refused', refused_why=? WHERE id=?", text(why, 200), p.id);
      if (p.author === 'app' && p.day === today()) db.tx(() => replan());
      return { times: db.get("SELECT count(*) n FROM plan_item WHERE status='refused' AND ref=?", p.ref)!.n };
    },
    setDone({ id, done }: Row) { db.run('UPDATE plan_item SET status=? WHERE id=?', done ? 'done' : 'todo', Number(id)); },
    sendMessage({ text: t }: Row) { db.run("INSERT INTO message(sender,text,created) VALUES('learner',?,?)", must(text(t, 5000), 'Write a message first'), now()); },

    // ================= for the coach =================
    internals: { addEvidence, addPlanItem, evidenceBySkill, states, focus, replan, words, lessons, exercises, assessments, now },
  };
}
export type App = ReturnType<typeof createApp>;
