import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { openDb } from '../src/db.ts';
import { createApp } from '../src/app.ts';
import { createServer } from '../src/server.ts';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'english-coach-')), db = openDb(path.join(dir, 'test.db')), server = createServer(createApp(db), path.join(dir, 'audio'));
await new Promise<void>(r => server.listen(0, '127.0.0.1', () => r()));
const port = (server.address() as { port: number }).port, base = `http://127.0.0.1:${port}`;
after(() => { server.close(); server.closeAllConnections(); db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
const raw = (p: string, headers: Record<string, string> = {}) => new Promise<number>(r => http.get({ port, host: '127.0.0.1', path: p, headers }, res => { res.resume(); r(res.statusCode!); }));

test('pages and data are served', async () => {
  for (const p of ['/', '/style.css', '/js/main.js', '/api/home', '/api/start', '/api/library', '/api/progress', '/api/words', '/api/messages', '/api/exercise/r1', '/api/outside-types', '/api/check']) assert.equal((await fetch(base + p)).status, 200, p);
});
test('other websites and other folders cannot be reached', async () => {
  assert.equal(await raw('/api/home', { host: 'evil.example' }), 403); assert.equal((await fetch(base + '/api/home', { headers: { origin: 'https://evil.example' } })).status, 403);
  for (const p of ['/../package.json', '/..%2fpackage.json', '/%2e%2e/package.json', '/audio/..%2ftest.db', '/..%5cpackage.json']) assert.equal(await raw(p), 404, p);
  for (const p of ['/api/constructor', '/api/__proto__', '/nothing', '/%']) assert.ok([400, 404].includes(await raw(p)), p);
});
test('mistakes in a request give a clear message, not a crash', async () => {
  const post = (n: string, b: string) => fetch(`${base}/api/${n}`, { method: 'POST', body: b });
  assert.equal((await post('profile', 'not json')).status, 400); const r = await post('profile', '{"minutes":1}'); assert.equal(r.status, 400); assert.match((await r.json() as { error: string }).error, /between 10/);
  assert.equal((await post('profile', '{"minutes":40}')).status, 200); assert.equal((await fetch(base + '/api/exercise/nope')).status, 400);
});
test('recordings are saved and played back', async () => {
  const { audio } = await (await fetch(base + '/api/audio', { method: 'POST', body: Buffer.from('sound') })).json() as { audio: string }; assert.equal(await (await fetch(`${base}/audio/${audio}`)).text(), 'sound');
});
