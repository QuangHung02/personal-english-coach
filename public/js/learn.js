import { $, $$, answersOf, app, cap, count, draft, esc, example, get, head, hearButtons, link, lock, md, norm, onLeave, plural, post, questionFields, row, say, stateTag, stop, stopwatch, toast, verdict } from './lib.js';

export async function library() {
  const l = await get('library'), groups = Object.groupBy(l.lessons, x => x.group), w = l.words;
  app.innerHTML = head('Learn', 'Your plan chooses these for you, but you can open anything at any time.')
    + `<section class="card">${row(!w.due && !w.fresh, 'Words and mistakes', `${w.due} to review and ${w.fresh} new words left today. You are learning ${w.learning} of ${w.total} words.`, link('#/review', 'Review', false) + link('#/words', 'All words') + (l.mistakes ? link('#/mistakes', 'My mistakes') : ''))}</section>`
    + Object.entries(groups).map(([g, items]) => `<h2>${esc(g)}</h2><section class="card">${items.map(x => row(!!x.done, x.title, `${x.focus ? '<strong>Focus this week.</strong> ' : ''}${esc(x.skillName)} ${stateTag(x.state)}`, link('#/lesson/' + x.id, x.done ? 'Read again' : 'Open') + link('#/drill/' + x.skill, 'Practise'))).join('')}</section>`).join('');
}

export async function lesson({ id }) {
  const l = await get('lesson/' + id), time = stopwatch(); let skim = null;
  app.innerHTML = head(l.title, `Skill: ${esc(l.skillName)}`) + `<article>${md(l.body)}</article>${l.skim ? '<h2>Try it: skim against the clock</h2><div id="skim" class="card"></div>' : ''}<h2>Check that it is clear</h2><form class="card">${l.quiz.map((q, i) => `<fieldset class="q" style="border-top-width:${i ? 1 : 0}px"><p>${i + 1}. ${esc(q.q)}</p>${q.options.map((o, j) => `<label class="opt"><input type="radio" name="q${i}" value="${j}" required>${esc(o)}</label>`).join('')}<div class="out" role="status"></div></fieldset>`).join('')}<button>Check answers</button></form><div id="end"></div>`;
  if (l.skim) skimming(l.skim, r => { skim = r; });
  $('form').onsubmit = async e => {
    e.preventDefault(); const picks = l.quiz.map((q, i) => +e.target['q' + i].value), r = await post('lesson', { id, picks, skim, seconds: time() });
    l.quiz.forEach((q, i) => { $$('.out', e.target)[i].innerHTML = verdict(picks[i] === q.right, q.options[q.right], q.why); }); lock(e.target);
    $('#end').innerHTML = `<p><strong>${r.score} of ${r.total} correct.</strong> A quiz shows that you understand. The next step shows that you can use it.</p><div class="row">${link('#/use/' + l.skill, 'Use it in my own English', false)}${link('#/drill/' + l.skill, 'New questions')}${link('#/', 'Back to today')}</div>`; $('#end a').focus();
  };
}

function skimming(s, done) {
  const box = $('#skim');
  box.innerHTML = `<p>You will see ${s.paragraphs.length} short paragraphs for ${s.seconds} seconds. Then they disappear, and you say what each one was for. Read the first sentence of each, and look for words such as "however".</p><button>Show the text</button>`;
  $('button', box).onclick = () => {
    let left = s.seconds; box.innerHTML = `<p class="soft" id="left"></p>${s.paragraphs.map((p, i) => `<p><strong>${i + 1}</strong> ${esc(p.text)}</p>`).join('')}<button class="alt">I am ready</button>`;
    const ask = () => {
      clearInterval(id); box.innerHTML = s.paragraphs.map((p, i) => `<p><label for="k${i}">Paragraph ${i + 1} was for:</label><select id="k${i}"><option value="">Choose</option>${s.purposes.map(x => `<option>${esc(x)}</option>`).join('')}</select> <span class="out2"></span></p>`).join('') + '<button>Check</button>';
      $('button', box).onclick = () => { const r = s.paragraphs.map((p, i) => $('#k' + i).value); if (r.some(x => !x)) { toast('Choose one for every paragraph'); return; } done(r); s.paragraphs.forEach((p, i) => { $$('.out2', box)[i].innerHTML = r[i] === p.purpose ? '<strong>Correct.</strong>' : `<span class="wrong">It was: ${esc(p.purpose)}.</span>`; }); lock(box); box.insertAdjacentHTML('beforeend', `<details style="margin-top:12px"><summary>Show the text again</summary>${s.paragraphs.map((p, i) => `<p><strong>${i + 1}</strong> ${esc(p.text)}</p>`).join('')}</details>`); };
    };
    const show = () => { $('#left').textContent = `${left} seconds left`; }; show(); const id = setInterval(() => { if (--left <= 0) ask(); else show(); }, 1000); onLeave(() => clearInterval(id)); $('button', box).onclick = ask;
  };
}

export async function drill({ id, go }) {
  const d = await get('drill/' + id), time = stopwatch();
  if (!d.questions.length) { app.innerHTML = head(d.skill.name, esc(d.skill.meaning)) + `<p>There are no short questions for this skill. It needs real practice.</p><div class="row">${d.lesson ? link('#/lesson/' + d.lesson, 'Open the lesson') : ''}${link('#/tests', 'Choose an exercise', false)}</div>`; return; }
  app.innerHTML = head(d.skill.name, esc(d.skill.meaning)) + `<form class="card">${questionFields(d.questions)}<button>Check answers</button></form><div id="end"></div>`;
  $('form').onsubmit = async e => {
    e.preventDefault(); const a = answersOf(e.target, d.questions); if (a.some(x => !x)) { toast('Answer every question. A guess is fine.'); return; }
    const r = await post('drill', { skill: id, answers: d.questions.map((q, i) => ({ q: q.q, given: a[i] })), seconds: time() });
    r.detail.forEach((x, i) => { $$('.out', e.target)[i].innerHTML = verdict(x.ok, x.answer, x.why); }); lock(e.target);
    $('#end').innerHTML = `<p><strong>${r.score} of ${r.total} correct.</strong></p><div class="row">${link('#/', 'Back to today', false)}${d.lesson ? link('#/lesson/' + d.lesson, 'Read the lesson') : ''}${link('#/use/' + id, 'Use it in my own English')}</div>`; $('#end a').focus();
  };
}

export async function use({ id }) {
  const u = await get('use/' + id), time = stopwatch();
  app.innerHTML = head('Use it in your own English', `Skill: ${esc(u.skillName)}. Your coach reads this. Mistakes are welcome, because they show what to practise.`)
    + `<form class="card"><fieldset style="padding:0"><label class="opt"><input type="radio" name="p" value="${esc(u.prompt)}" checked><span>${esc(u.prompt)}</span></label><label class="opt"><input type="radio" name="p" value="${esc(u.daily)}"><span>${esc(u.daily)}</span></label></fieldset>${u.words.length ? `<p class="soft" style="margin-top:12px">Try to use one or two of your new words: ${u.words.map(esc).join(', ')}.</p>` : ''}<label for="txt" style="margin-top:14px">Your answer</label><textarea id="txt" required spellcheck="false" style="min-height:200px"></textarea><div class="row between"><span id="n" class="soft"></span><button>Save for my coach</button></div></form>${u.lesson ? `<p><a href="#/lesson/${u.lesson}">Open the lesson again</a></p>` : ''}`;
  const clear = draft('use-' + id);
  $('form').onsubmit = async e => { e.preventDefault(); await post('text', { kind: 'use', prompt: e.target.p.value, body: $('#txt').value, seconds: time() }); clear(); toast('Saved for your coach'); location.hash = '#/'; };
}

export async function review({ id }) {
  const r = await get('review'); let queue = id === 'new' ? [] : r.items, fresh = id === 'new' ? (await get('new-words/5')).words : r.fresh, again = new Set(), n = 0, learned = 0;
  const end = () => { app.innerHTML = head(n || learned ? 'Review finished' : 'Nothing to review now', n || learned ? `${plural(n, 'item')} remembered and ${plural(learned, 'new word')} started. Each one comes back when you are about to forget it.` : 'Come back tomorrow, or learn a few more words.') + `<div class="row">${link('#/', 'Back to today', false)}${id === 'new' ? '<button class="alt" id="more">5 more words</button>' : link('#/review/new', '5 more words')}</div>`; if ($('#more')) $('#more').onclick = () => review({ id }); };
  const save = async (item, ok) => { if (!again.has(item.ref)) await post('review', { kind: item.kind, ref: item.ref, ok }); if (ok) n++; else if (!again.has(item.ref)) { again.add(item.ref); queue.push(item); } else queue.push(item); };
  const next = () => {
    const item = queue.shift(); if (!item) return newWord();
    const left = `<p class="soft">${queue.length + 1} to review${fresh.length ? `, then ${plural(fresh.length, 'new word')}` : ''}</p>`;
    if (item.kind === 'mistake') {
      app.innerHTML = `${left}<form class="card"><p class="soft small">You wrote this. What is the mistake?</p><p class="wrong" style="font-size:20px">${esc(item.wrong)}</p><label for="ans">Write it correctly</label><textarea id="ans" required spellcheck="false"></textarea><button>Compare</button></form>`; $('#ans').focus();
      $('form').onsubmit = e => {
        e.preventDefault(); const mine = $('#ans').value, same = norm(mine) === norm(item.right);
        e.target.innerHTML = `<p class="wrong">${esc(item.wrong)}</p><p>You wrote: ${esc(mine)}</p><div class="good"><strong>${same ? 'Exactly right.' : 'One good version:'}</strong> ${esc(item.right)}</div><p>${esc(item.why)}</p>${same ? '' : '<p class="soft">Your version can be different and still correct. Did you fix the main mistake?</p>'}<div class="row"><button type="button" data-ok="1">${same ? 'Next' : 'Yes, I fixed it'}</button>${same ? '' : '<button type="button" class="alt" data-ok="">Not yet</button>'}</div>`;
        $$('[data-ok]').forEach(b => { b.onclick = async () => { await save(item, !!b.dataset.ok); next(); }; }); $('[data-ok]').focus();
      }; return;
    }
    const m = /\{(.+?)\}/.exec(item.example ?? ''), answer = m ? m[1] : item.word;
    app.innerHTML = `${left}<form class="card"><p>${esc(item.meaning)}${item.pos ? ` <span class="soft">(${esc(item.pos)})</span>` : ''}</p>${m ? `<p class="ex" style="font-size:20px">${esc(item.example).replace(/\{.+?\}/, '<strong>_____</strong>')}</p>` : ''}<label for="ans">${m ? 'Write the missing word or phrase' : 'Write the word'}</label><p class="row"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false"><span class="soft">Starts with "${esc(answer[0])}", ${plural(count(answer), 'word')}, ${answer.length} letters</span></p><button>Check</button></form>`; $('#ans').focus();
    $('form').onsubmit = async e => {
      e.preventDefault(); if ($('#nx')) return; const ok = [answer, item.word].some(a => norm(a) === norm($('#ans').value)); await save(item, ok); lock(e.target);
      e.target.insertAdjacentHTML('beforeend', `<div class="${ok ? 'good' : 'fix'}" role="status"><strong>${ok ? 'Correct.' : `The answer is: ${esc(answer)}${stop(answer)}`}</strong> ${item.example ? example(item) : ''}</div><button type="button" id="nx">Next</button> <button type="button" class="alt" data-say="${esc(item.word)}">Listen</button>`); hearButtons(); $('#nx').onclick = next; $('#nx').focus();
    };
  };
  const newWord = () => {
    const w = fresh.shift(); if (!w) return end();
    app.innerHTML = `<p class="soft">New word, ${fresh.length} more after this. ${esc(w.topic)}</p><form class="card"><div class="row between"><div class="word">${esc(w.word)}</div><button type="button" class="alt" data-say="${esc(w.word)}">Listen</button></div><p class="soft">${esc(w.pos)}</p><p>${esc(w.meaning)}</p>${w.example ? `<p class="ex">${example(w)}</p>` : ''}<label for="sen">Write a sentence that is true for you</label><textarea id="sen" spellcheck="false"></textarea><div class="row"><button>Save and continue</button><button type="button" class="alt" id="skip">Continue without a sentence</button></div></form>`; hearButtons(); $('#sen').focus();
    const start = async sentence => { await post('start-word', { id: w.id, sentence }); learned++; newWord(); };
    $('form').onsubmit = e => { e.preventDefault(); if ($('#sen').value.trim()) start($('#sen').value); else toast('Write a sentence first, or continue without one'); }; $('#skip').onclick = () => start('');
  };
  next();
}

export async function words({ go }) {
  const { words: all } = await get('words'), topics = [...new Set(all.map(w => w.topic))], known = all.filter(w => w.card);
  app.innerHTML = head('Words', `You are learning ${known.length} of ${all.length} words and phrases. A word is really yours when you use it correctly in your own sentence.`)
    + `<details class="card"><summary><strong>Add your own word</strong></summary><form style="margin-top:14px"><p><label for="aw">Word or phrase</label><input id="aw" required></p><p><label for="am">Meaning, in English or your language</label><input id="am" required style="width:100%"></p><p><label for="ae">Sentence where you saw it (optional)</label><input id="ae" style="width:100%"></p><button>Add word</button></form></details>
    <p class="row"><input id="find" type="search" placeholder="Search" aria-label="Search words"><select id="topic" aria-label="Topic"><option value="">All topics</option><option value="*">Words I am learning</option>${topics.map(t => `<option>${esc(t)}</option>`).join('')}</select></p><div id="list"></div>`;
  let shown = 40;
  const draw = () => {
    const q = norm($('#find').value), t = $('#topic').value, r = all.filter(w => (!t || (t === '*' ? w.card : w.topic === t)) && (!q || norm(`${w.word} ${w.meaning}`).includes(q)));
    $('#list').innerHTML = r.length ? `<section class="card">${r.slice(0, shown).map(w => `<div class="q"><div class="row between"><h3>${esc(w.word)} <span class="soft small" style="font-weight:400">${esc(w.pos)}</span></h3><div class="row"><button class="alt" data-say="${esc(w.word)}">Listen</button>${w.card ? `<span class="soft small">${w.card.used ? 'Used well' : `Next review ${w.card.due}`}</span>` : `<button class="alt" data-learn="${esc(w.id)}">Learn</button>`}</div></div><p style="margin:0">${esc(w.meaning)}</p>${w.example ? `<p class="soft" style="margin:0">${example(w)}</p>` : ''}</div>`).join('')}</section>${r.length > shown ? `<button class="alt" id="more">Show more (${r.length - shown} left)</button>` : ''}` : '<p>No words found. Try another search, or add the word above.</p>';
    hearButtons(); if ($('#more')) $('#more').onclick = () => { shown += 60; draw(); };
    $$('[data-learn]').forEach(b => { b.onclick = async () => { await post('start-word', { id: b.dataset.learn }); b.replaceWith('First review tomorrow'); }; });
  };
  draw(); $('#find').oninput = $('#topic').onchange = () => { shown = 40; draw(); };
  $('form').onsubmit = async e => { e.preventDefault(); await post('add-word', { word: $('#aw').value, meaning: $('#am').value, example: $('#ae').value }); toast('Word added. It will be one of your next new words.'); go(); };
}

export async function mistakes() {
  const { mistakes: list } = await get('mistakes'), groups = Object.entries(Object.groupBy(list, m => m.skillName)).sort((a, b) => b[1].length - a[1].length);
  app.innerHTML = head('My mistakes', list.length ? 'Sentences you really wrote. They come back in your reviews until they feel easy.' : 'Nothing here yet. Your coach adds sentences after reading your work.')
    + groups.map(([g, ms]) => `<h2>${esc(g)} (${ms.length})</h2>${ms.map(m => `<details class="card"><summary class="wrong">${esc(m.wrong)}</summary><p style="margin-top:10px"><strong>${esc(m.right)}</strong></p><p class="soft" style="margin:0">${esc(m.why)}</p></details>`).join('')}`).join('');
}
