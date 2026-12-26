import { $, app, esc, get, head, md, plural, post, toast } from './lib.js';

export async function coach({ go }) {
  const { messages, waiting } = await get('messages');
  app.innerHTML = head('Coach', `Leave questions or ideas here at any time.${waiting ? ` ${plural(waiting, 'text')} of yours ${waiting === 1 ? 'is' : 'are'} waiting to be read.` : ''} To call your coach, open this folder in Claude Code and type /coach.`)
    + (messages.map(m => `<div class="msg ${m.sender === 'learner' ? 'student' : ''}"><div class="${m.sender === 'learner' ? 'pre' : ''}">${m.sender === 'learner' ? esc(m.text) : md(m.text)}</div><span class="small soft">${esc(m.created)}</span></div>`).join('') || '<p>No messages yet.</p>')
    + `<form class="card"><label for="t">Your message</label><textarea id="t" required spellcheck="false"></textarea><button>Leave message</button></form>`;
  $('form').onsubmit = async e => { e.preventDefault(); await post('message', { text: $('#t').value }); toast('Message saved'); go(); };
}
