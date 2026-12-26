import { $, $$, app, cap, esc, get, head, link, plural, post, row, stopwatch, draft, questionFields, answersOf, toast } from './lib.js';

export async function today({ go }) {
  const h = await get('home');
  if (!h.onboarded) {
    app.innerHTML = head('Find the cause of every lost mark', 'Personal English Coach helps you prepare for IELTS Academic. It looks at why you lose marks, plans what to practise, and checks later that you kept it.') + `<div class="card"><h2 style="margin-top:0">Get started</h2><p>Tell us your goal, then do a short starting check. You can do its parts on different days.</p>${link('#/start', 'Get started', false)}</div>`; return;
  }
  const todo = h.plan.filter(p => p.status === 'todo'), done = h.plan.filter(p => p.status === 'done'), date = new Date(h.day + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const days = h.testDate ? Math.round((Date.parse(h.testDate) - Date.parse(h.day)) / 864e5) : -1;
  const notes = [
    h.unread && ['Your coach left you a message.', '#/coach', 'Read it'],
    ...h.feedback.map(f => [`Your ${f.kind} has been marked. Read the feedback and write a better version.`, '#/feedback/' + f.id, 'Open feedback']),
    ...h.unfinished.map(u => [`${u.title}: ${u.score} of ${u.total}. Find out why you lost the other marks.`, '#/result/' + u.id, 'Learn from it']),
    h.checkDue && ['It is time for your weekly check. See what you kept.', '#/check', 'Check my progress'],
    h.testDue && ['It has been two weeks since your last test.', '#/tests', 'Take a test'],
  ].filter(Boolean);
  app.innerHTML = head(todo.length ? 'Today' : 'Today is complete', `${date}. ${todo.length ? `About ${todo.reduce((s, t) => s + t.minutes, 0)} minutes left.` : 'Rest, or choose something you enjoy.'}${h.streak > 1 ? ` You have studied ${h.streak} days in a row.` : ''}${days > 0 ? ` Your test is in ${plural(days, 'day')}.` : ''}`)
    + notes.map(([t, href, label]) => `<div class="good row between"><span>${esc(t)}</span><a href="${href}">${label}</a></div>`).join('')
    + `<section class="card" aria-label="Plan for today">${h.plan.length ? h.plan.filter(p => p.status !== 'refused').map(p => row(p.status === 'done', p.title, `${p.author === 'coach' ? 'From your coach. ' : ''}${esc(p.reason)} (${p.minutes} min)`, p.status === 'done' ? link(p.link, 'Again') : `${link(p.link, 'Start', p !== todo[0])}${p.author === 'coach' ? `<button class="alt" data-done="${p.id}">Done</button>` : `<button class="alt" data-refuse="${p.id}">Not today</button>`}`)).join('') : '<p>There is nothing planned.</p>'}</section>
    ${h.focus.length ? `<h2>Focus this week</h2><div class="card">${h.focus.map(f => `<p style="margin:0 0 6px"><strong>${esc(f.name)}.</strong> <span class="soft">${esc(f.reason)}.</span></p>`).join('')}<p class="soft small" style="margin:8px 0 0">Two skills at a time are easier to change. <a href="#/progress">See all skills</a></p></div>` : ''}
    <p class="soft small">${done.length} of ${h.plan.length} done. Your day is set to ${h.minutes} minutes. <a href="#/start">Change it</a></p>`;
  $$('[data-done]').forEach(b => { b.onclick = () => post('plan-done', { id: +b.dataset.done, done: true }).then(go, go); });
  $$('[data-refuse]').forEach(b => { b.onclick = () => {
    const box = b.closest('.row'); box.innerHTML = `<label class="small" style="margin:0">Why not? <select><option value="">Choose</option><option>No time</option><option>Too easy</option><option>Too difficult</option><option>Not useful for me</option></select></label>`;
    $('select', box).focus(); $('select', box).onchange = async e => {
      // An error means that the plan changed while this page was open, so show the new plan.
      const r = await post('refuse', { id: +b.dataset.refuse, why: e.target.value }).catch(() => ({ times: 0 })); if (r.times >= 3) toast('You have skipped this three times. Tell your coach, so it can find another way.'); go();
    };
  }; });
}

export async function start({ go }) {
  const s = await get('start'), p = s.profile, left = s.parts.filter(x => !x.done);
  app.innerHTML = head('Get started', s.onboarded ? 'Change your study settings here.' : 'First your goal, then a short check of what you can do now.')
    + `<form class="card"><h2 style="margin-top:0">My study</h2><div class="fields">
      <div><label for="minutes">Minutes a day</label><input id="minutes" type="number" min="10" max="240" value="${esc(p.minutes ?? 60)}" required></div>
      <div><label for="goal">Target band</label><input id="goal" value="${esc(p.goal)}" placeholder="For example 7.0"></div>
      <div><label for="testDate">Test date (optional)</label><input id="testDate" type="date" value="${esc(p.testDate)}"></div>
      <div><label for="firstLanguage">First language</label><input id="firstLanguage" value="${esc(p.firstLanguage)}"></div>
      <div><label for="interests">Topics I enjoy</label><input id="interests" value="${esc(p.interests)}" placeholder="For example music, football"></div>
      <div><label for="newWords">New words a day (optional)</label><input id="newWords" type="number" min="1" max="30" value="${esc(p.newWords)}" placeholder="Automatic"></div></div>
      <label class="opt" style="margin-bottom:14px"><input id="saveChat" type="checkbox" ${p.saveChat === 'no' ? '' : 'checked'}><span>My coach may save useful mistakes from our conversations, so I can practise them.</span></label><button>Save</button></form>`
    + (s.parts.some(x => x.done) || p.minutes ? `<h2>Starting check</h2><p class="soft">Do not prepare for it. If you are not sure of an answer, say so: that is useful too.</p><section class="card">${s.parts.map(x => row(x.done, x.title, `${x.minutes} minutes`, x.done ? '' : link(x.link, 'Start', x !== left[0]))).join('')}</section>
      ${s.onboarded ? link('#/', 'Back to today', false) : left.length ? `<p>You can make a plan now and finish the check later. The plan improves as it learns more about you.</p><button id="finish" class="${left.length === s.parts.length ? 'alt' : ''}">Make my first plan</button>` : '<button id="finish">Make my first plan</button>'}` : '');
  $('form').onsubmit = async e => { e.preventDefault(); await post('profile', { ...Object.fromEntries(['minutes', 'goal', 'testDate', 'firstLanguage', 'interests', 'newWords'].map(k => [k, $('#' + k).value])), saveChat: $('#saveChat').checked ? 'yes' : 'no' }); toast('Saved'); go(); };
  if ($('#finish')) $('#finish').onclick = async () => { await post('finish-start'); location.hash = '#/'; };
}

export async function startLanguage() {
  const { questions } = await get('start-language'), time = stopwatch();
  app.innerHTML = head('Grammar and vocabulary check', `${questions.length} short questions. Choose the best answer.`) + `<form class="card">${questionFields(questions, true)}<button>Finish</button></form>`;
  $('form').onsubmit = async e => {
    e.preventDefault(); const a = answersOf(e.target, questions); if (a.some(x => !x) && !confirm(`${plural(a.filter(x => !x).length, 'question')} without an answer. Finish now?`)) return;
    const r = await post('start-language', { answers: questions.map((q, i) => ({ q: q.q, given: a[i], unsure: e.target['u' + i].checked })), seconds: time() });
    toast(`${r.score} of ${r.total} correct`); location.hash = '#/result/' + r.id;
  };
}

export async function enjoy() {
  const time = stopwatch();
  app.innerHTML = head('Read or listen for pleasure', 'Choose something in English that you would enjoy in your own language. You should understand most of it. Do not stop for every new word.') + `<div class="card"><h3>If you have no idea what to choose</h3><p><a href="https://learningenglish.voanews.com/" target="_blank" rel="noreferrer">VOA Learning English</a> has news and stories with slow audio. <a href="https://simple.wikipedia.org/" target="_blank" rel="noreferrer">Simple English Wikipedia</a> covers almost any topic.</p></div><form class="card"><label for="txt">In one or two sentences: what was it about, and what did you think?</label><textarea id="txt" required spellcheck="false"></textarea><div class="row between"><span id="n" class="soft"></span><button>Save</button></div></form>`;
  const clear = draft('enjoy');
  $('form').onsubmit = async e => { e.preventDefault(); await post('text', { kind: 'input', prompt: 'What did you read or listen to, and what did you think?', body: $('#txt').value, seconds: time() }); clear(); location.hash = '#/'; };
}
