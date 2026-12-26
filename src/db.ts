import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

/** Each entry runs once, in order. Never edit an old entry: add a new one. */
const MIGRATIONS = [`
CREATE TABLE profile(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE activity(
  id INTEGER PRIMARY KEY, flow TEXT NOT NULL, kind TEXT NOT NULL, ref TEXT NOT NULL, title TEXT NOT NULL, paper TEXT,
  state TEXT NOT NULL CHECK(state IN ('submitted','graded','diagnosed','corrected')),
  started TEXT NOT NULL, day TEXT NOT NULL, seconds INTEGER NOT NULL DEFAULT 0, score INTEGER, total INTEGER, source TEXT NOT NULL DEFAULT ''
);
CREATE TABLE response(
  id INTEGER PRIMARY KEY, activity_id INTEGER NOT NULL REFERENCES activity(id) ON DELETE CASCADE, n INTEGER NOT NULL,
  type TEXT NOT NULL, skill TEXT NOT NULL, q TEXT NOT NULL, given TEXT NOT NULL, answer TEXT NOT NULL, why TEXT NOT NULL DEFAULT '',
  ok INTEGER NOT NULL, unsure INTEGER NOT NULL DEFAULT 0, sentence INTEGER, cause TEXT, cause_note TEXT NOT NULL DEFAULT '', retry TEXT, retry_ok INTEGER, evidence_id INTEGER
);
CREATE TABLE evidence(
  id INTEGER PRIMARY KEY, day TEXT NOT NULL, skill TEXT NOT NULL, ok INTEGER NOT NULL, weight REAL NOT NULL, source TEXT NOT NULL, ref TEXT NOT NULL, note TEXT NOT NULL
);
CREATE INDEX evidence_skill ON evidence(skill, id);
CREATE TABLE custom_word(id TEXT PRIMARY KEY, word TEXT NOT NULL, pos TEXT NOT NULL, meaning TEXT NOT NULL, example TEXT NOT NULL, topic TEXT NOT NULL, created TEXT NOT NULL);
CREATE TABLE mistake(id INTEGER PRIMARY KEY, skill TEXT NOT NULL, wrong TEXT NOT NULL UNIQUE, right TEXT NOT NULL, why TEXT NOT NULL, source TEXT NOT NULL, created TEXT NOT NULL);
CREATE TABLE review(
  kind TEXT NOT NULL CHECK(kind IN ('word','mistake')), ref TEXT NOT NULL, card TEXT NOT NULL, due TEXT NOT NULL, started TEXT NOT NULL,
  rights INTEGER NOT NULL DEFAULT 0, wrongs INTEGER NOT NULL DEFAULT 0, used INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(kind, ref)
);
CREATE TABLE submission(
  id INTEGER PRIMARY KEY, activity_id INTEGER REFERENCES activity(id) ON DELETE SET NULL, parent_id INTEGER REFERENCES submission(id), kind TEXT NOT NULL,
  prompt TEXT NOT NULL, text TEXT NOT NULL, audio TEXT, words INTEGER NOT NULL, seconds INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL, day TEXT NOT NULL
);
CREATE TABLE assessment(id INTEGER PRIMARY KEY, submission_id INTEGER NOT NULL REFERENCES submission(id), marker TEXT NOT NULL, guide TEXT NOT NULL, band TEXT, criteria TEXT NOT NULL, summary TEXT NOT NULL, created TEXT NOT NULL);
CREATE TABLE plan_item(
  id INTEGER PRIMARY KEY, day TEXT NOT NULL, slot TEXT NOT NULL, title TEXT NOT NULL, reason TEXT NOT NULL, link TEXT NOT NULL, ref TEXT NOT NULL, skill TEXT,
  minutes INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo','done','refused')), author TEXT NOT NULL DEFAULT 'app', refused_why TEXT NOT NULL DEFAULT ''
);
CREATE TABLE message(id INTEGER PRIMARY KEY, sender TEXT NOT NULL CHECK(sender IN ('learner','coach')), text TEXT NOT NULL, created TEXT NOT NULL, seen INTEGER NOT NULL DEFAULT 0);
CREATE TABLE asked(q TEXT PRIMARY KEY, day TEXT NOT NULL);
CREATE TABLE snapshot(day TEXT PRIMARY KEY, states TEXT NOT NULL);
CREATE TABLE personal_content(id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('exercise','lesson','question')), json TEXT NOT NULL, created TEXT NOT NULL);
`];

export type Row = Record<string, any>;
export type DB = ReturnType<typeof openDb>;

export function openDb(file = process.env.LEARNER_DB || path.join(import.meta.dirname, '..', 'data', 'learner.db')) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000; PRAGMA foreign_keys=ON');
  const version = Number(db.prepare('PRAGMA user_version').get()!.user_version);
  if (version > MIGRATIONS.length) throw new Error('This database was made by a newer version of the app. Please update the app.');
  for (let v = version; v < MIGRATIONS.length; v++) db.exec(`BEGIN; ${MIGRATIONS[v]} PRAGMA user_version=${v + 1}; COMMIT;`);
  const api = {
    file,
    all: (sql: string, ...a: SQLInputValue[]) => db.prepare(sql).all(...a) as Row[],
    get: (sql: string, ...a: SQLInputValue[]) => db.prepare(sql).get(...a) as Row | undefined,
    run: (sql: string, ...a: SQLInputValue[]) => db.prepare(sql).run(...a),
    /** All or nothing: an error undoes every change made inside. */
    tx<T>(f: () => T): T { db.exec('BEGIN IMMEDIATE'); try { const r = f(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } },
    profile: (key: string, fallback = '') => String(api.get('SELECT value FROM profile WHERE key=?', key)?.value ?? fallback),
    setProfile: (key: string, value: string | number) => { api.run('INSERT INTO profile VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', key, String(value)); },
    close: () => db.close(),
  };
  return api;
}
