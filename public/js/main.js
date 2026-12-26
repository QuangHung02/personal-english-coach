import { $, app, esc, get, head, leave, link, NoServer } from './lib.js';
import { enjoy, start, startLanguage, today } from './today.js';
import { drill, lesson, library, mistakes, review, use, words } from './learn.js';
import { exercise, outside, outsideText, result, tests } from './tests.js';
import { check, feedback, progress } from './progress.js';
import { coach } from './coach.js';

const NAV = [['', 'Today'], ['learn', 'Learn'], ['tests', 'Tests'], ['progress', 'Progress'], ['coach', 'Coach']];
/** page: [function, the menu item it belongs to] */
const PAGES = {
  '': [today, ''], start: [a => a.id === 'language' ? startLanguage(a) : start(a), ''], enjoy: [enjoy, ''],
  learn: [library, 'learn'], lesson: [lesson, 'learn'], drill: [drill, 'learn'], use: [use, 'learn'], review: [review, 'learn'], words: [words, 'learn'], mistakes: [mistakes, 'learn'],
  tests: [tests, 'tests'], exercise: [exercise, 'tests'], result: [result, 'tests'], outside: [outside, 'tests'], 'outside-text': [outsideText, 'tests'],
  progress: [progress, 'progress'], check: [check, 'progress'], feedback: [feedback, 'progress'], coach: [coach, 'coach'],
};
let turn = 0;
async function go() {
  leave(); const mine = ++turn, [page = '', id, mode] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent), [show, menu] = Object.hasOwn(PAGES, page) ? PAGES[page] : [null, null];
  $('nav').innerHTML = NAV.map(([k, n]) => `<a href="#/${k}" ${k === menu ? 'aria-current="page"' : ''}>${n}</a>`).join(''); app.className = '';
  try { if (show) await show({ id, mode, go }); else throw Error('This page does not exist.'); }
  catch (e) { if (mine === turn) app.innerHTML = head(e instanceof NoServer ? 'The server is not running' : 'This page cannot be shown', esc(e.message)) + link('#/', 'Back to today'); console.error(e); }
  if (mine === turn && page !== 'coach') get('home').then(h => { const c = $('nav a[href="#/coach"]'); if (h.unread && c && !$('.bad-dot')) c.insertAdjacentHTML('beforeend', `<span class="bad-dot">${h.unread}</span>`); }).catch(() => {});
}
addEventListener('hashchange', async () => { await go(); scrollTo(0, 0); app.focus({ preventScroll: true }); });
go();
