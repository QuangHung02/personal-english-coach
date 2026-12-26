import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { openDb } from './db.ts';
import { createApp, UserError, type App } from './app.ts';

const PUBLIC = path.join(import.meta.dirname, '..', 'public');
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webm': 'audio/webm', '.wav': 'audio/wav', '.svg': 'image/svg+xml' };

function routes(app: App) {
  const read: Record<string, (id: string) => unknown> = {
    home: app.home, start: app.start, 'start-language': app.startLanguage, library: app.library, lesson: app.lesson, exercise: app.exercise, result: app.result, review: () => app.review(),
    'new-words': n => ({ words: app.newWords(Number(n) || 5) }), words: app.words, mistakes: app.mistakes, drill: app.drill, use: app.use, check: app.check, progress: app.progress, submission: app.submission, messages: app.messages, 'outside-types': app.outsideTypes,
  };
  const write: Record<string, (body: any) => unknown> = {
    profile: app.saveProfile, 'start-language': app.submitStartLanguage, 'finish-start': app.finishStart, exercise: app.submitExercise, outside: app.submitOutside, 'suggest-cause': app.suggestCause, cause: app.setCause, retry: app.retry,
    drill: app.submitDrill, lesson: app.submitLesson, text: app.submitText, 'start-word': app.startWord, review: app.answerReview, 'add-word': app.addWord, check: b => app.submitCheck(b), refuse: app.refuse, 'plan-done': app.setDone, message: app.sendMessage,
  };
  return { read, write };
}

function body(req: http.IncomingMessage, max: number) {
  return new Promise<Buffer>((resolve, reject) => {
    const parts: Buffer[] = []; let size = 0;
    req.on('data', (c: Buffer) => { size += c.length; if (size > max) { reject(new UserError('This file is too large')); req.destroy(); } else parts.push(c); });
    req.on('end', () => resolve(Buffer.concat(parts))); req.on('error', reject);
  });
}

export function createServer(app: App, audioDir: string) {
  const { read, write } = routes(app); fs.mkdirSync(audioDir, { recursive: true });
  const json = (res: http.ServerResponse, code: number, v: unknown) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(v ?? { ok: true })); };
  const server = http.createServer(async (req, res) => {
    try {
      // Only pages from this computer may use the server. This also stops other websites from reaching it through the browser.
      const port = (server.address() as { port: number }).port, hosts = [`localhost:${port}`, `127.0.0.1:${port}`], origin = req.headers.origin;
      if (!hosts.includes(req.headers.host ?? '') || (origin && !hosts.includes(origin.replace(/^http:\/\//, '')))) return json(res, 403, { error: 'Not allowed' });
      const url = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname), [, root, name = '', ...rest] = url.split('/');
      if (root === 'api' && req.method === 'GET') return Object.hasOwn(read, name) ? json(res, 200, read[name]!(rest.join('/'))) : json(res, 404, { error: 'Not found' });
      if (root === 'api' && req.method === 'POST') {
        if (name === 'audio') { const f = `${Date.now()}.webm`; fs.writeFileSync(path.join(audioDir, f), await body(req, 60e6)); return json(res, 200, { audio: f }); }
        if (!Object.hasOwn(write, name)) return json(res, 404, { error: 'Not found' });
        return json(res, 200, write[name]!(JSON.parse((await body(req, 1e6)).toString() || '{}')));
      }
      const [dir, file] = root === 'audio' ? [audioDir, name] : [PUBLIC, url === '/' ? 'index.html' : url.slice(1)], full = path.resolve(dir, file);
      if (req.method !== 'GET' || !full.startsWith(dir + path.sep) || !fs.existsSync(full) || !fs.statSync(full).isFile()) return json(res, 404, { error: 'Not found' });
      res.writeHead(200, { 'content-type': TYPES[path.extname(full)] ?? 'application/octet-stream', 'cache-control': 'no-store', 'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:" });
      fs.createReadStream(full).pipe(res);
    } catch (e) {
      const known = e instanceof UserError || e instanceof SyntaxError || e instanceof URIError; if (!known) console.error(e);
      if (!res.headersSent) json(res, known ? 400 : 500, { error: known ? (e as Error).message : 'Something went wrong. The details are in the server window.' });
    }
  });
  return server;
}

if (import.meta.main) {
  const port = Number(process.env.PORT) || 4321, db = openDb();
  createServer(createApp(db), path.join(path.dirname(db.file), 'audio')).listen(port, '127.0.0.1', () => console.log(`Personal English Coach is ready: http://localhost:${port}`))
    .on('error', (e: NodeJS.ErrnoException) => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is already in use. The website may already be open: http://localhost:${port}` : e); process.exit(1); });
}
