// Commands for the coach (an AI assistant or a human teacher).
//   npm run coach -- report            what the learner did, and what is waiting
//   npm run coach -- apply file.json   save marks, corrections, plans and personal material
import fs from 'node:fs';
import { openDb, type DB, type Row } from './db.ts';
import { createApp, must, UserError } from './app.ts';
import * as content from './content.ts';
import { skillState, WEIGHT } from './states.ts';
import { causesFor } from './diagnose.ts';
import { createEmptyCard } from 'ts-fsrs';

export const GUIDE = 'public-descriptors-2023-05/v1';
const CRITERIA: Record<string, string[]> = { writing: ['task', 'coherence', 'vocabulary', 'grammar'], speaking: ['fluency', 'vocabulary', 'grammar'] };
const squash = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();

export function report(db: DB, clock?: () => Date) {
  const app = createApp(db, clock), ev = app.internals.evidenceBySkill();
  return {
    today: app.today(),
    learner: Object.fromEntries(db.all("SELECT * FROM profile WHERE key NOT LIKE 'focus:%'").map(r => [r.key, r.value])),
    focus: app.internals.focus(),
    skills: content.skills.map(s => { const e = ev.get(s.id) ?? [], r = skillState(e); return { id: s.id, state: r.state, reason: r.reason, recentProblems: e.filter(x => !x.ok).slice(-3).map(x => x.note) }; }),
    waiting: db.all('SELECT id, kind, parent_id, prompt, text, words, seconds, audio IS NOT NULL hasAudio, created FROM submission s WHERE NOT EXISTS(SELECT 1 FROM assessment a WHERE a.submission_id=s.id) ORDER BY id'),
    recentWork: db.all('SELECT id, flow, kind, title, paper, state, score, total, seconds, day FROM activity ORDER BY id DESC LIMIT 20'),
    wrongAnswers: db.all('SELECT a.title, a.paper, r.type, r.skill, r.q, r.given, r.answer, r.cause, r.cause_note note, r.retry_ok FROM response r JOIN activity a ON a.id=r.activity_id WHERE r.ok=0 ORDER BY r.id DESC LIMIT 25').map(r => ({ ...r, cause: r.cause && (causesFor(r.paper).find(c => c.id === r.cause)?.label ?? r.cause) })),
    refused: db.all("SELECT ref, title, refused_why, count(*) times FROM plan_item WHERE status='refused' GROUP BY ref"),
    hardToRemember: db.all('SELECT kind, ref, rights, wrongs FROM review WHERE wrongs>1 ORDER BY wrongs DESC LIMIT 15'),
    savedMistakes: db.all('SELECT skill, wrong FROM mistake ORDER BY id DESC LIMIT 60'),
    messages: db.all('SELECT sender, text, created FROM message ORDER BY id DESC LIMIT 10').reverse(),
    exercisesLeft: Object.fromEntries((['reading', 'listening', 'writing', 'speaking'] as const).map(p => [p, app.internals.exercises().filter(x => x.paper === p && !db.get('SELECT 1 x FROM activity WHERE ref=?', 'exercise:' + x.id)).length])),
  };
}

export function apply(db: DB, d: Row, clock?: () => Date) {
  const app = createApp(db, clock), { addEvidence, addPlanItem, now } = app.internals, saved: Record<string, number> = {};
  const add = (k: string) => { saved[k] = (saved[k] ?? 0) + 1; };
  const skill = (id: unknown, where: string) => must(content.skillById.get(String(id))?.id, `${where}: unknown skill "${id}". Use one of: ${content.skills.map(s => s.id).join(', ')}`);
  const known = ['assessments', 'mistakes', 'strengths', 'words', 'plan', 'exercises', 'lessons', 'questions', 'message'], odd = Object.keys(d).filter(k => !known.includes(k));
  must(!odd.length, `Unknown keys: ${odd.join(', ')}. Use: ${known.join(', ')}`);
  const list = (k: string): Row[] => { const v = d[k] ?? []; must(Array.isArray(v), `${k} must be a list`); return v; };

  return db.tx(() => {
    for (const a of list('assessments')) {
      const s = must(db.get('SELECT * FROM submission WHERE id=?', Number(a.submission)), `There is no submission ${a.submission}`), where = `Submission ${s.id}`;
      must(a.summary, `${where}: write a summary`); const need = CRITERIA[s.kind], criteria: Row[] = a.criteria ?? [];
      if (need) {
        must(s.text, `${where}: there is no text, so it cannot be marked. Ask for a transcript.`);
        for (const n of need) must(criteria.some(c => c.name === n), `${where}: missing criterion "${n}"`);
        must(/^\d(\.5)?(-\d(\.5)?)?$/.test(String(a.band ?? '')), `${where}: give an estimated band or a range, such as "5.5-6"`);
      }
      for (const c of criteria) {
        must(c.name && c.comment && c.next, `${where}: every criterion needs name, comment and next`);
        // A judgement without the learner's own words cannot be checked.
        must(c.quote && squash(s.text).includes(squash(c.quote)), `${where}, ${c.name}: "quote" must be copied exactly from the learner's text`);
      }
      db.run('INSERT INTO assessment(submission_id,marker,guide,band,criteria,summary,created) VALUES(?,?,?,?,?,?,?)', s.id, a.marker ?? 'AI coach', GUIDE, need ? String(a.band) : null, JSON.stringify(criteria), a.summary, now());
      for (const e of a.evidence ?? []) addEvidence(skill(e.skill, where), !!e.ok, WEIGHT.free, 'coach', 'submission:' + s.id, must(e.note, `${where}: evidence needs a note`));
      if (s.kind === 'sentence' && a.ok) { const w = app.internals.words().find(w => s.prompt === `Use this word: ${w.word}`); if (w) db.run("UPDATE review SET used=used+1 WHERE kind='word' AND ref=?", w.id); }
      if (s.activity_id && !s.parent_id) db.run("UPDATE activity SET state='diagnosed' WHERE id=? AND state IN ('submitted','graded')", s.activity_id);
      add('assessments');
    }
    for (const m of list('mistakes')) {
      const id = skill(m.skill, 'Mistake'), source = m.source ?? 'coach'; must(m.wrong && m.right && m.why, 'A mistake needs skill, wrong, right and why');
      must(source !== 'chat' || db.profile('saveChat', 'yes') === 'yes', 'The learner does not want chat mistakes to be saved');
      if (db.get('SELECT 1 x FROM mistake WHERE wrong=?', m.wrong)) continue;
      const row = db.run('INSERT INTO mistake(skill,wrong,right,why,source,created) VALUES(?,?,?,?,?,?)', id, m.wrong, m.right, m.why, source, now()).lastInsertRowid;
      db.run("INSERT INTO review(kind,ref,card,due,started) VALUES('mistake',?,?,?,?)", String(row), JSON.stringify(createEmptyCard(clock?.() ?? new Date())), app.today(), app.today());
      addEvidence(id, false, WEIGHT.normal, source === 'chat' ? 'chat' : 'coach', `${source}:${app.today()}`, m.wrong); add('mistakes');
    }
    for (const s of list('strengths')) { const src = s.source === 'chat' ? 'chat' : 'coach'; addEvidence(skill(s.skill, 'Strength'), true, WEIGHT.normal, src, `${src}:${app.today()}`, must(s.quote, 'A strength needs a quote')); add('strengths'); }
    for (const w of list('words')) {
      must(w.word && w.meaning, 'A word needs word and meaning'); must(!w.example || /\{.+?\}/.test(w.example), `${w.word}: put the word in {braces} in the example`);
      if (db.run('INSERT OR IGNORE INTO custom_word VALUES(?,?,?,?,?,?,?)', 'coach-' + w.word.toLowerCase().replace(/[^a-z0-9]+/g, '-'), w.word, w.pos ?? '', w.meaning, w.example ?? '', 'From your coach', now()).changes) add('words');
    }
    const personal = (kind: string, id: string, x: Row, errors: string[]) => { must(!errors.length, errors.join('\n')); db.run('INSERT INTO personal_content VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET json=excluded.json', id, kind, JSON.stringify(x), now()); add(kind + 's'); };
    for (const x of list('exercises') as any[]) { must(!content.exercises.some(e => e.id === x.id), `The id "${x.id}" is already used`); must(x.source?.status === 'draft', `${x.id}: new material must have the status "draft"`); personal('exercise', x.id, x, content.validateExercise(x)); }
    for (const l of list('lessons') as any[]) { must(!content.lessons.some(e => e.id === l.id), `The id "${l.id}" is already used`); personal('lesson', l.id, l, content.validateLesson(l)); }
    for (const q of list('questions') as any[]) { must(!content.bank.some(b => b.q === q.q), `This question already exists: ${q.q}`); must(q.options?.length > 1, `This question needs options: ${q.q}`); personal('question', 'q:' + q.q, q, content.validateQuestion(q, 'Question')); }
    for (const p of list('plan')) { must(p.title && p.reason && String(p.link ?? '').startsWith('#/'), 'A plan item needs title, reason and a link that starts with #/'); const [, page, id] = p.link.split('/'); addPlanItem({ slot: 'coach', title: p.title, reason: p.reason, link: p.link, ref: id ? `${page}:${id}` : page!, skill: p.skill ? skill(p.skill, 'Plan') : null, minutes: Number(p.minutes) || 10 }, 'coach', p.day ?? app.today()); add('plan'); }
    if (d.message) { db.run("INSERT INTO message(sender,text,created) VALUES('coach',?,?)", String(d.message), now()); add('message'); }
    if (db.profile('onboarded')) app.internals.replan();
    return saved;
  });
}

if (import.meta.main) {
  const [cmd, file] = process.argv.slice(2);
  try {
    if (cmd === 'report') console.log(JSON.stringify(report(openDb()), null, 1));
    else if (cmd === 'apply' && file) console.log('Saved:', JSON.stringify(apply(openDb(), JSON.parse(fs.readFileSync(file, 'utf8')))));
    else console.log('Use: npm run coach -- report   or   npm run coach -- apply file.json');
  } catch (e) { console.error(e instanceof UserError || e instanceof SyntaxError ? `Nothing was saved. ${e.message}` : e); process.exitCode = 1; }
}
