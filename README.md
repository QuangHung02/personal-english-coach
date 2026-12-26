# Personal English Coach

A study website for IELTS Academic that runs on your own computer. It finds out **why** you lose marks, plans what to practise next, and checks later that you kept it.

![A reading test after marking. The learner chooses why a mark was lost before seeing the answer.](.github/screenshot.jpg)

## Why

Many learners take test after test and stay at the same band. A score says how many answers were wrong, but not what to change. Personal English Coach asks for the cause of every lost mark, connects it to one of 23 skills, and builds the next day of study from that.

## Start

You need [Node.js](https://nodejs.org) 24 or newer.

```
git clone <the address of this repository>
cd <the new folder>
npm install
npm run audio
npm start
```

Then open http://localhost:4321. On Windows you can double-click `start.bat` instead.

`npm run audio` makes the listening recordings with the voices of your computer (Windows, macOS, or Linux with `espeak-ng`). Without it, the browser reads the scripts aloud.

## The four main flows

| Flow | When | What happens |
|---|---|---|
| Get started | once | Set your study time, do a short starting check, get your first plan |
| Study today | every day | Review, learn, practise and use one or two focus skills |
| Take a test and learn from it | about every two weeks | Take a test here, or enter answers from a book. Find each cause, try again, then see the answer |
| Check my progress | every week | New questions on skills you learned earlier show what you kept |

## Your coach

The website works alone, but it cannot judge writing or speaking. For that, a coach joins in: an AI assistant or a human teacher.

With [Claude Code](https://code.claude.com), open this folder and type `/coach`. The coach reads your work, marks it with quotes from your own text, saves useful mistakes and natural phrases for review, and can change your plan. When you do this, your work is sent to the AI service you use.

Any other assistant or teacher can use the same two commands. [The coach guide](.claude/skills/coach/SKILL.md) explains the file format.

```
npm run coach -- report
npm run coach -- apply feedback.json
```

## Your data

Everything is saved in `data/` on your computer, and Git ignores that folder. There is no account and no tracking. Copy `data/` to make a backup. One option is different: automatic writing of your speech uses your browser's own service, which may send your voice to its maker. It is off until you turn it on.

## How it decides

- One text can never decide a skill. A result needs at least 10 answers from two or more sources.
- Using a skill freely counts twice as much as choosing an option. A lucky guess counts half.
- A lesson quiz alone cannot make a skill "strong", and neither can one good day.
- A band is shown only for a full 40-question paper, as a range.
- Reviews take a quarter of your time at most. Missed work is planned again, not added on top.

The numbers are in [src/states.ts](src/states.ts). They are first values, not research results, and better ones are welcome.

## Limits

- The lessons and exercises are original, written with AI help, and **not yet checked by a teacher**. The website labels them.
- The exercises are for practice. For your real level, use official tests or a book, and enter your answers.
- Bands from the coach are estimates. Pronunciation is not judged.

## Contributing

| Folder | What is inside |
|---|---|
| `content/` | Skills, lessons, exercises, words and short questions |
| `src/` | Rules, planner, database, server and coach commands |
| `public/` | The website, without a build step |
| `test/` | Rules, complete flows and the server |

Run `npm run check` before a pull request. It checks the types, all content and every flow.

Teachers can help most: read an exercise, correct it, then change its `status` from `draft` to `checked`. Someone other than the writer should do this.

Write original material only. Never add text from Cambridge books, official tests or other websites.

## Licence

Code, lessons and exercises: [MIT](LICENSE). The word list in `content/nawl.tsv` comes from the New Academic Word List 1.2 by Browne, Culligan and Phillips, under [CC BY-SA 4.0](content/NAWL-LICENCE.txt).

IELTS is a registered trademark of its owners. This project is independent, and they have not approved or endorsed it.
