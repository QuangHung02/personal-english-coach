import { $, $$, answersOf, app, cap, choices, count, draft, esc, get, head, link, onLeave, plural, post, questionFields, row, say, stop as dot, stopwatch, timer, toast } from './lib.js';
import { chart } from './chart.js';

const OFFICIAL = [['IELTS sample tests', 'https://www.ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test'], ['British Council practice tests', 'https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic']];

export async function tests() {
  const l = await get('library');
  app.innerHTML = head('Tests', 'A test finds problems. You improve when you learn why each mark was lost, so every test here ends with that step.')
    + `<div class="card"><h2 style="margin-top:0">Use a real test</h2><p>Take a test from ${OFFICIAL.map(([n, u]) => `<a href="${u}" target="_blank" rel="noreferrer">${n}</a>`).join(' or ')}, or from a book you own. Then enter your answers. This is the best way to know your level. Once every two weeks is enough.</p><div class="row">${link('#/outside', 'Enter Reading or Listening answers', false)}${link('#/outside-text', 'Enter Writing or Speaking')}</div></div>`
    + ['reading', 'listening', 'writing', 'speaking'].map(p => `<h2>${cap(p)}</h2><section class="card">${l.exercises.filter(x => x.paper === p).map(x => row(!!x.done, x.title, `${x.minutes} minutes${x.status === 'draft' ? '. Not yet checked by a teacher' : ''}${x.done ? `. Last done ${x.done}` : ''}`, link(`#/exercise/${x.id}`, x.done ? 'Again' : 'Practise') + (x.done ? '' : link(`#/exercise/${x.id}/test`, 'As a test')))).join('')}</section>`).join('');
}

const passage = (sentences, attrs = () => '') => { const groups = Object.values(Object.groupBy(sentences, s => s.paragraph)); return groups.map((g, i) => `<p><strong>${String.fromCharCode(65 + i)}</strong> ${g.map(s => `<span class="s" data-s="${s.n}" ${attrs(s)}>${esc(s.text)}</span>`).join(' ')}</p>`).join(''); };

export async function exercise({ id, mode }) {
  const x = await get('exercise/' + id), flow = mode === 'test' || mode === 'start' ? mode : 'today', time = stopwatch();
  if (x.paper === 'writing') return writing(x, flow, time); if (x.paper === 'speaking') return speaking(x, flow, time);
  app.classList.toggle('wide', x.paper === 'reading');
  const form = `<form class="card">${questionFields(x.questions, true)}<button>Finish</button></form>`;
  app.innerHTML = head(x.title, esc(x.intro)) + (x.repeated ? '<div class="fix">You have done this before, so the result will not change your skill map. It is still good practice.</div>' : '') + '<p id="time" class="soft"></p>'
    + (x.sentences ? `<div class="split"><article class="card passage">${passage(x.sentences)}</article>${form}</div>` : `<div class="card row"><button id="play">Play the recording</button><span class="soft" id="info" role="status">Read the questions first. It plays once, as in the real test.</span></div>${form}`);
  timer(x.minutes); if (x.paper === 'listening') player(x);
  $('form').onsubmit = async e => {
    e.preventDefault(); const answers = answersOf(e.target, x.questions), empty = answers.filter(a => !a.trim()).length; if (empty && !confirm(`${plural(empty, 'question')} without an answer. Finish now?`)) return;
    const r = await post('exercise', { id, flow, answers, unsure: x.questions.map((q, i) => e.target['u' + i].checked), seconds: time() }); location.hash = '#/result/' + r.id;
  };
}

function player(x) {
  const audio = new Audio(`listening/${x.id}.wav`), info = t => { if ($('#info')) $('#info').textContent = t; }; let on = true; onLeave(() => { on = false; audio.pause(); });
  const ended = () => info('The recording has finished. Check your answers.'); audio.onended = ended;
  $('#play').onclick = async () => {
    $('#play').disabled = true;
    try { await audio.play(); info('Playing. Listen carefully.'); }
    catch { // There is no audio file yet, so the browser reads the script aloud.
      info('Playing with the voice of your browser.');
      for (const [, line] of x.script) { if (!on) return; if (!await say(line)) { $('#play').disabled = false; info('There is no sound. Run "npm run audio" once, or open this page in Chrome or Edge.'); return; } }
      ended();
    }
  };
}

export async function result({ id, go }) {
  const r = await get('result/' + id), wrong = r.responses.filter(x => !x.ok), left = wrong.filter(x => x.retry === null), reading = !!r.sentences, fixing = r.state !== 'corrected' && left.length > 0;
  app.classList.toggle('wide', reading && fixing);
  const summary = `<p><strong>${r.score} of ${r.total} correct.</strong>${r.band ? ` That is approximately ${r.band}. The exact marks change a little between tests.` : ''}</p>`;
  if (!fixing) {
    const causes = Object.entries(Object.groupBy(wrong.filter(x => x.cause), x => x.cause)).sort((a, b) => b[1].length - a[1].length), start = r.flow === 'start';
    app.innerHTML = head(r.title, wrong.length && causes.length ? 'You found a cause for every lost mark.' : '') + summary
      + (causes.length ? `<div class="card"><h2 style="margin-top:0">Why marks were lost</h2>${causes.map(([c, xs]) => { const k = r.causes.find(y => y.id === c); return `<p style="margin:0 0 10px"><strong>${esc(k.label)}: ${xs.length}.</strong> <span class="soft">${esc(k.advice)}</span></p>`; }).join('')}</div>` : '')
      + `<div class="row">${link(start ? '#/start' : '#/', start ? 'Back to the starting check' : 'See my new plan', false)}${link('#/progress', 'My skills')}</div>`
      + `<h2>All answers</h2><section class="card">${r.responses.map(x => `<div class="q"><p class="pre">${x.n}. ${esc(x.q)}</p><p style="font-weight:400;margin:0">${x.ok ? `Correct: ${esc(x.answer)}${x.unsure ? ' <span class="soft">(you were not sure, so read this explanation too)</span>' : ''}${dot(x.answer)}` : `<span class="wrong">${esc(x.given) || 'No answer'}</span>${dot(x.given)} The answer is <strong>${esc(x.answer)}</strong>${dot(x.answer)}`} <span class="soft">${esc(x.why)}</span></p></div>`).join('')}</section>`
      + (r.script ? `<h2>What was said</h2><section class="card">${r.script.map(([, l]) => `<p>${esc(l)}</p>`).join('')}</section>` : '');
    return;
  }
  const x = left[0];
  app.innerHTML = head(r.title) + summary + `<p class="soft">Lost mark ${wrong.length - left.length + 1} of ${wrong.length}. First find the cause, then try again. You see the answer after that.</p>`
    + (reading ? `<div class="split"><article class="card passage pick">${passage(r.sentences, () => 'tabindex="0" role="button"')}</article><div id="step" class="card"></div></div>` : '<div id="step" class="card"></div>');
  const step = $('#step'), question = `<p class="soft small">${esc(x.type)}</p><p><strong class="pre">${x.n}. ${esc(x.q)}</strong></p><p>Your answer: <span class="wrong">${esc(x.given) || 'none'}</span></p>`, mark = (n, c) => { $$(`.s.${c}`).forEach(e => e.classList.remove(c)); const e = $(`.s[data-s="${n}"]`); if (e) { e.classList.add(c); e.scrollIntoView({ block: 'nearest' }); } };

  const askCause = suggestion => {
    step.innerHTML = `${question}<form><p><strong>Why did you lose this mark?</strong>${suggestion ? ' <span class="soft">We suggest one, but you know best.</span>' : ''}</p>${r.causes.map(c => `<label class="opt"><input type="radio" name="c" value="${c.id}" ${c.id === suggestion ? 'checked' : ''}><span>${esc(c.label)}${c.id === suggestion ? ' <span class="soft">(suggested)</span>' : ''}</span></label>`).join('')}${r.outside ? '<label for="note" style="margin-top:10px">Note for myself (optional)</label><input id="note" placeholder="For example, the word that confused me" style="width:100%">' : ''}<p style="margin-top:14px"><button>This is the reason</button></p></form>`;
    $('form', step).onsubmit = async e => { e.preventDefault(); if (!e.target.c.value) { toast('Choose a reason'); return; } tryAgain(await post('cause', { activityId: r.id, n: x.n, cause: e.target.c.value, note: $('#note')?.value })); };
  };
  const tryAgain = c => {
    step.innerHTML = `${question}<div class="good">${esc(c.advice)}</div><form><p id="rl"><strong>Now try again.</strong>${r.outside ? ' Go back to your book or website, and find the answer.' : ''}</p>${choices(x, 'a', 'rl')}<p style="margin-top:14px"><button>Check</button></p></form>`; ($('form input:not([type=radio])', step) ?? $('form input', step)).focus();
    $('form', step).onsubmit = async e => {
      e.preventDefault(); const a = e.target.a.value; if (!a.trim()) { toast('Try an answer, even if it is a guess'); return; }
      const t = await post('retry', { activityId: r.id, n: x.n, answer: a }); if (t.proof !== null) mark(t.proof, 'proof');
      step.innerHTML = `${question}<div class="${t.ok ? 'good' : 'fix'}" role="status"><strong>${t.ok ? 'Yes, this time it is correct.' : `The answer is: ${esc(t.answer)}${dot(t.answer)}`}</strong> ${esc(t.why)}</div>${t.proof !== null ? '<p class="soft">The proof is marked in green in the text.</p>' : ''}<div class="row"><button id="nx">${left.length > 1 ? 'Next lost mark' : 'Finish'}</button></div>${c.lesson ? `<p class="soft small" style="margin-top:12px">Lesson for this problem: <a href="#/lesson/${c.lesson.id}">${esc(c.lesson.title)}</a></p>` : ''}`; $('#nx').onclick = () => { go(); }; $('#nx').focus();
    };
  };
  const suggest = async sentence => askCause((await post('suggest-cause', { activityId: r.id, n: x.n, sentence })).cause);
  if (x.cause) { const c = r.causes.find(y => y.id === x.cause); tryAgain({ advice: c.advice }); return; }
  if (reading && x.given && !/heading|information$/i.test(x.type)) {
    let chosen = null; step.innerHTML = `${question}<p><strong>Which sentence did you use?</strong> Click it in the text.</p><div class="row"><button id="ok" disabled>I used this sentence</button><button class="alt" id="none">I did not use a sentence</button></div>`;
    const pick = e => { const s = e.target.closest('.s'); if (!s || !$('#ok') || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); chosen = +s.dataset.s; mark(chosen, 'chosen'); $('#ok').disabled = false; };
    $('.passage').onclick = pick; $('.passage').onkeydown = pick; $('#ok').onclick = () => suggest(chosen); $('#none').onclick = () => suggest(null);
  } else if (r.outside || r.kind === 'quiz') askCause(null); else suggest(null);
}

export async function outside() {
  const types = await get('outside-types'); let ranges = [];
  app.innerHTML = head('Enter a test you took', 'For Reading and Listening tests from a book or an official website. Only your answers are saved, never the text of the book.')
    + `<form class="card"><div class="fields"><div><label for="paper">Paper</label><select id="paper"><option value="reading">Academic Reading</option><option value="listening">Listening</option></select></div><div><label for="name">Book or website, and test number</label><input id="name" required placeholder="For example: practice book 1, test 2"></div><div><label for="mins">Minutes you needed</label><input id="mins" type="number" min="1" max="180" value="60"></div></div>
      <div class="split"><div><label for="mine">My answers, one per line</label><textarea id="mine" class="keys" required spellcheck="false" placeholder="1. true&#10;2. water&#10;3."></textarea><p class="soft small">Leave a line empty if you had no answer.</p></div><div><label for="key">Answer key, one per line</label><textarea id="key" class="keys" required spellcheck="false" placeholder="1. true&#10;2. water / rain&#10;3. B"></textarea><p class="soft small">Write / between answers that are both accepted.</p></div></div>
      <h3>Question types</h3><p class="soft small">These tell us which skill each question tests.</p><div id="ranges"></div><p><button type="button" class="alt" id="addr">Add a question type</button></p><button>Mark my test</button></form>`;
  const draw = () => { $('#ranges').innerHTML = ranges.map((r, i) => `<p class="row">Questions <input type="number" min="1" max="40" value="${r.from}" data-i="${i}" data-k="from" aria-label="From question" style="width:76px"> to <input type="number" min="1" max="40" value="${r.to}" data-i="${i}" data-k="to" aria-label="To question" style="width:76px"><select data-i="${i}" data-k="type" aria-label="Question type">${types[$('#paper').value].map(([t]) => `<option ${t === r.type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select><button type="button" class="alt" data-del="${i}">Remove</button></p>`).join(''); $$('[data-k]').forEach(e => { e.onchange = () => { ranges[e.dataset.i][e.dataset.k] = e.value; }; }); $$('[data-del]').forEach(b => { b.onclick = () => { ranges.splice(b.dataset.del, 1); draw(); }; }); };
  const addRange = () => { const from = Math.min(40, Number(ranges.at(-1)?.to ?? 0) + 1); ranges.push({ from, to: Math.min(40, from + 4), type: types[$('#paper').value][0][0] }); draw(); };
  addRange(); $('#addr').onclick = addRange; $('#paper').onchange = () => { ranges = []; addRange(); $('#mins').value = $('#paper').value === 'reading' ? 60 : 30; };
  $('form').onsubmit = async e => { e.preventDefault(); const r = await post('outside', { paper: $('#paper').value, name: $('#name').value, answers: $('#mine').value, key: $('#key').value, types: ranges, seconds: $('#mins').value * 60 }); if (r.repeated) toast('You entered this test before, so it will not change your skill map.'); location.hash = '#/result/' + r.id; };
}

export async function outsideText() {
  app.innerHTML = head('Enter Writing or Speaking', 'For a task from a book or website. Your coach will mark it.') + `<form class="card"><div class="fields"><div><label for="kind">Paper</label><select id="kind"><option value="writing">Writing</option><option value="speaking">Speaking (what you said)</option></select></div><div><label for="title">Book or website, and test number</label><input id="title" required></div><div><label for="mins">Minutes you needed</label><input id="mins" type="number" min="1" max="180" value="40"></div></div><label for="prompt">The question</label><textarea id="prompt" required></textarea><p class="soft small">For a chart, describe the main numbers too, because your coach cannot see it.</p><label for="txt">Your answer</label><textarea id="txt" required class="essay" spellcheck="false"></textarea><div class="row between"><span id="n" class="soft"></span><button>Save for my coach</button></div></form>`;
  const clear = draft('outside-text');
  $('form').onsubmit = async e => { e.preventDefault(); const r = await post('text', { kind: $('#kind').value, title: $('#title').value, prompt: $('#prompt').value, body: $('#txt').value, seconds: $('#mins').value * 60, flow: 'test' }); clear(); location.hash = '#/feedback/' + r.id; };
}

function writing(x, flow, time) {
  app.classList.add('wide'); const essay = x.target > 200;
  app.innerHTML = head(x.title, 'Spelling help is off, as in the test. Your text is kept in this browser until you save it.') + `<p class="row between"><span id="time" class="soft"></span>${flow === 'today' ? `<a href="#/lesson/${essay ? 'brainstorm' : 'task1-overview'}" target="_blank">Open the method in a new tab</a>` : ''}</p><div class="split"><div><div class="card"><p class="pre">${esc(x.prompt)}</p>${x.chart ? chart(x.chart) : ''}</div><div class="card"><label for="plan">Plan first (not marked)</label><textarea id="plan" spellcheck="false" style="min-height:140px" placeholder="${essay ? 'My answer:&#10;Idea 1, because, so, example:&#10;Idea 2, because, so, example:' : 'Two biggest features:&#10;Group A:&#10;Group B:'}"></textarea></div></div><div class="card"><label for="txt">Your answer</label><textarea id="txt" class="essay" spellcheck="false"></textarea><div class="row between"><span><span id="n"></span> <span class="soft">(at least ${x.target})</span></span><button id="save">Save for my coach</button></div></div></div>`;
  const clear = [draft('text-' + x.id), draft('plan-' + x.id, $('#plan'), null)]; timer(x.minutes);
  $('#save').onclick = async () => { const n = count($('#txt').value); if (n && n < x.target && !confirm(`You have ${n} words. The test asks for at least ${x.target}. Save anyway?`)) return; const r = await post('text', { exerciseId: x.id, body: $('#txt').value, seconds: time(), flow }); clear.forEach(f => f()); location.hash = flow === 'start' ? '#/start' : '#/feedback/' + r.id; };
}

function speaking(x, flow, time) {
  const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  app.innerHTML = head(x.title, 'Record all your answers in one go. In Part 2, prepare for 1 minute, then speak for up to 2 minutes.') + x.parts.map(([p, qs]) => `<div class="card"><h3>${esc(p)}</h3>${qs.map(q => `<div class="row between" style="flex-wrap:nowrap;align-items:start"><p class="pre">${esc(q)}</p><button class="alt" data-say="${esc(q.replace(/\n-?/g, ', '))}">Listen</button></div>`).join('')}</div>`).join('') + `<div class="card"><div class="row"><button id="rec">Start recording</button><span id="st" class="soft" role="status"></span></div><audio id="au" controls hidden style="margin-top:12px"></audio>${SR ? '<label class="opt" style="margin:14px 0"><input type="checkbox" id="auto"><span>Write my words automatically. Your browser may send your voice to its maker, such as Google or Microsoft. Leave this off to keep your voice on this computer.</span></label>' : ''}<label for="txt">What you said</label><textarea id="txt" style="min-height:180px" spellcheck="false" placeholder="Your coach reads this text. Listen to your recording and type what you really said, including mistakes."></textarea><p class="soft small">Your coach checks fluency, vocabulary and grammar from this text. Pronunciation is not judged.</p><div class="row between"><span id="n" class="soft"></span><button id="save">Save for my coach</button></div></div>`;
  const clear = draft('text-' + x.id); $$('[data-say]').forEach(b => { b.onclick = () => { speechSynthesis.cancel(); say(b.dataset.say); }; });
  let recorder, listener, blob, on = false, tick, stream;
  const stop = () => { on = false; clearInterval(tick); if (recorder?.state === 'recording') recorder.stop(); try { listener?.stop(); } catch { /* it had already stopped */ } stream?.getTracks().forEach(t => t.stop()); }; onLeave(stop);
  $('#rec').onclick = async () => {
    if (on) { stop(); $('#rec').textContent = 'Record again'; return; }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { $('#st').textContent = 'The microphone is not available. Allow it in your browser, or type your answers below.'; return; }
    if (!$('#rec')) { stream.getTracks().forEach(t => t.stop()); return; }
    speechSynthesis.cancel(); const parts = []; recorder = new MediaRecorder(stream); recorder.ondataavailable = e => parts.push(e.data); recorder.onstop = () => { blob = new Blob(parts, { type: 'audio/webm' }); if ($('#au')) { $('#au').src = URL.createObjectURL(blob); $('#au').hidden = false; $('#st').textContent = 'Recorded. Listen to yourself, then write what you said.'; } }; recorder.start(); on = true; $('#rec').textContent = 'Stop recording';
    const t0 = Date.now(), show = () => { const s = Math.floor((Date.now() - t0) / 1000); $('#st').textContent = `Recording ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }; show(); tick = setInterval(show, 1000);
    if ($('#auto')?.checked) { listener = new SR(); listener.lang = 'en-US'; listener.continuous = true; listener.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal && $('#txt')) { $('#txt').value += e.results[i][0].transcript.trim() + '. '; $('#txt').dispatchEvent(new Event('input')); } }; listener.onend = () => { if (on) try { listener.start(); } catch { /* it is already running */ } }; listener.onerror = e => { if (['not-allowed', 'network', 'service-not-allowed'].includes(e.error)) { listener.onend = null; toast('Automatic writing is not available here. Please type your words.'); } }; listener.start(); }
  };
  $('#save').onclick = async () => { if (on) { toast('Stop the recording first'); return; } if (!$('#txt').value.trim() && blob && !confirm('Without text, your coach cannot mark this. Save only the recording?')) return; const audio = blob ? (await post('audio', blob, true)).audio : undefined, r = await post('text', { exerciseId: x.id, body: $('#txt').value, audio, seconds: time(), flow }); clear(); location.hash = flow === 'start' ? '#/start' : '#/feedback/' + r.id; };
}
