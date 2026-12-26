export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const app = $('#app');
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Adds a full stop, unless the text already ends with one. */
export const stop = s => /[.!?]$/.test(s) ? '' : '.';
export const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
export const count = t => t.trim().split(/\s+/).filter(Boolean).length;
export const norm = s => String(s).toLowerCase().replace(/[’']/g, "'").replace(/[.,!?;:"]/g, '').replace(/\s+/g, ' ').trim();
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const head = (title, intro) => `<h1>${esc(title)}</h1>${intro ? `<p class="soft">${intro}</p>` : ''}`;
export const niceDay = d => new Date(d.slice(0, 10) + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const STATE = { unknown: 'Not sure yet', weak: 'Needs work', growing: 'Growing', strong: 'Strong', kept: 'Kept' };
export const stateTag = s => `<span class="state ${s}">${STATE[s]}</span>`;

const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
/** A small, safe subset of Markdown: headings, lists, quotes and bold. */
export function md(text) {
  let out = '', list = '';
  for (const line of String(text).trim().split('\n')) {
    const kind = line.startsWith('- ') ? 'ul' : /^\d+\. /.test(line) ? 'ol' : '';
    if (list && kind !== list) { out += `</${list}>`; list = ''; }
    if (kind) { if (!list) { out += `<${kind}>`; list = kind; } out += `<li>${inline(line.replace(/^(- |\d+\. )/, ''))}</li>`; }
    else if (line.startsWith('## ')) out += `<h2>${inline(line.slice(3))}</h2>`;
    else if (line.startsWith('> ')) out += `<p class="ex">${inline(line.slice(2))}</p>`;
    else if (line.trim()) out += `<p>${inline(line)}</p>`;
  }
  return out + (list ? `</${list}>` : '');
}
export const example = w => esc(w.example).replace(/\{(.+?)\}/, '<strong>$1</strong>');

export function toast(text) { const e = $('#toast'); e.textContent = text; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3500); }

export class NoServer extends Error {}
async function call(url, options) {
  let r; try { r = await fetch('/api/' + url, options); } catch { throw new NoServer('The server is not running. Start it again, then refresh this page.'); }
  const j = await r.json(); if (!r.ok) throw Error(j.error); return j;
}
export const get = url => call(url);
const busy = new Set();
/** Saves something. A second click while the first is still saving does nothing. */
export async function post(name, data, raw = false) {
  if (busy.has(name)) return new Promise(() => {});
  busy.add(name);
  try { return await call(name, { method: 'POST', body: raw ? data : JSON.stringify(data ?? {}) }); }
  catch (e) { toast(e.message); throw e; }
  finally { busy.delete(name); }
}

/** Things to stop when the learner leaves a page: timers, sound, the microphone. */
let stops = [];
export const onLeave = f => stops.push(f);
export const leave = () => { stops.forEach(f => f()); stops = []; speechSynthesis.cancel(); };

export const stopwatch = () => { const t = Date.now(); return () => Math.min(14400, Math.round((Date.now() - t) / 1000)); };
export function timer(minutes) {
  const end = Date.now() + minutes * 60000;
  const show = () => { const s = Math.round((end - Date.now()) / 1000), e = $('#time'), a = Math.abs(s); if (e) e.textContent = `${s < 0 ? 'Over time by' : 'Time left:'} ${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; };
  show(); const id = setInterval(show, 1000), stop = () => clearInterval(id); onLeave(stop); return stop;
}
/** Keeps unfinished text in this browser. */
export function draft(key, field = $('#txt'), counter = $('#n')) {
  field.value = localStorage.getItem(key) ?? '';
  const save = () => { if (field.value) localStorage.setItem(key, field.value); else localStorage.removeItem(key); if (counter) counter.textContent = plural(count(field.value), 'word'); };
  field.addEventListener('input', save); save(); return () => localStorage.removeItem(key);
}
export function say(text) {
  return new Promise(done => {
    const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().filter(x => x.lang.startsWith('en')); let spoke = false;
    u.lang = 'en-GB'; u.rate = 0.95; u.voice = v.find(x => x.lang.includes('GB')) ?? v[0] ?? null; u.onstart = () => { spoke = true; };
    u.onend = u.onerror = () => { if (!spoke) toast('This browser cannot read aloud. Try Chrome or Edge.'); done(spoke); }; speechSynthesis.speak(u);
  });
}
export const hearButtons = (root = app) => $$('[data-say]', root).forEach(b => { b.onclick = () => { speechSynthesis.cancel(); say(b.dataset.say); }; });

/** Questions as a form. `flags` adds an "I am not sure" box to each one. */
export const questionFields = (questions, flags = false) => questions.map((q, i) => `<fieldset class="q" style="border-top-width:${i ? 1 : 0}px"><p id="l${i}" class="pre">${i + 1}. ${esc(q.q)}</p>${choices(q, 'q' + i, 'l' + i)}${flags ? `<label class="opt small soft"><input type="checkbox" name="u${i}">I am not sure</label>` : ''}<div class="out" role="status"></div></fieldset>`).join('');
export const choices = (q, name, label) => q.options ? q.options.map(o => `<label class="opt"><input type="radio" name="${name}" value="${esc(o)}">${esc(o)}</label>`).join('') : `<input name="${name}" aria-labelledby="${label}" autocomplete="off" autocapitalize="off" spellcheck="false">`;
export const answersOf = (form, questions) => questions.map((q, i) => form['q' + i].value);
export const lock = form => $$('input,textarea,button,select', form).forEach(x => { x.disabled = true; });
export const verdict = (ok, answer, why) => `<div class="${ok ? 'good' : 'fix'}"><strong>${ok ? 'Correct.' : `The answer is: ${esc(answer)}${stop(answer)}`}</strong> ${esc(why)}</div>`;
export const tick = done => `<span class="tick" role="img" aria-label="${done ? 'Done' : 'Not done'}">${done ? '✓' : ''}</span>`;
export const row = (done, title, detail, button) => `<div class="task ${done ? 'done' : ''}">${tick(done)}<div><h3>${esc(title)}</h3>${detail ? `<p class="soft small">${detail}</p>` : ''}</div><div class="row">${button}</div></div>`;
export const link = (href, label, alt = true) => `<a class="btn ${alt ? 'alt' : ''}" href="${esc(href)}">${esc(label)}</a>`;
