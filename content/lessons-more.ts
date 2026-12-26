import type { Lesson } from '../src/types.ts';

export const skimTraffic: Lesson['skim'] = {
  seconds: 60,
  purposes: ['A problem', 'An old solution that failed', 'A new idea and how it works', 'A warning about the new idea', 'The history of cars'],
  paragraphs: [
    { purpose: 'A problem', text: 'Drivers in large cities lose many hours a year in slow traffic. Delivery vans arrive late, buses miss their timetables, and the air beside busy roads is worse than anywhere else in the city.' },
    { purpose: 'An old solution that failed', text: 'For decades, the usual answer was to build wider roads. The results were disappointing. Within a few years, the extra space had filled with new traffic, because easier driving persuaded more people to drive.' },
    { purpose: 'A new idea and how it works', text: 'Some cities now charge drivers who enter the centre at busy times. Cameras read each number plate and a fee is taken automatically. The money is usually spent on buses and cycle lanes.' },
    { purpose: 'A warning about the new idea', text: 'However, a charge is not equally easy for everyone to pay. A nurse who starts work at six in the morning, before the first bus, may have no real choice. Unless such workers are protected, the policy may lose public support.' },
  ],
};

export const moreLessons: Lesson[] = [
  {
    id: 'reading-locate', skill: 'reading.locate', group: 'Reading', title: 'Go straight to the right place',
    body: `
Many marks are lost before you read closely, because you are reading the wrong sentence. Strong readers have a plan before they search.
## The plan
1. Choose **one strong clue** in the question: a name, a date, a number, or an unusual noun.
2. Use your **map** from skimming. Which paragraph should hold this idea?
3. Move your eyes down that paragraph. Look only for the clue, or another way to say it.
4. Stop. Now read that sentence, **and the one before and after**, slowly.
## Example
> Question: In what year did the factory begin to use solar power?
The clue is not "factory", because the whole text is about it. Look for a year near **sun, panels** or **energy**.
## Use the order
In True/False/Not Given, gap fills and multiple choice, answers usually come in text order. If you have questions 4 and 6, question 5 is between them.`,
    quiz: [
      { q: 'The text is about whales. Which clue is best for "Why did the 1986 agreement fail in Norway?"', options: ['whales', '1986', 'why'], right: 1, why: 'A date is easy to find and appears rarely.' },
      { q: 'You found questions 3 and 5. Where is 4 most likely?', options: ['At the start of the text', 'Between them', 'In the title'], right: 1, why: 'For most question types, answers follow the text order.' },
      { q: 'You found the clue. What next?', options: ['Answer at once', 'Read the sentences around it slowly'], right: 1, why: 'A clue shows the place, not the answer.' },
    ],
    use: 'Take any English article. Write two questions about it, and for each one write the clue that a reader should look for.',
  },
  {
    id: 'reading-paraphrase', skill: 'reading.paraphrase', group: 'Reading', title: 'Match the idea, not the word',
    body: `
Correct answers are usually written in **different words** from the text. Wrong answers often **repeat** words from it.
## Example
> Text: The scheme was abandoned after a year because few residents took part.
- "The scheme lasted a year and was popular with residents." The words match, but the idea is wrong.
- "Low participation ended the project." No words match, but the idea is the same.
## Common changes
- **another word:** cheap = affordable
- **another form:** decided = the decision
- **opposite + not:** rare = not common
- **a general word:** cars and buses = vehicles
- **active and passive:** people built it = it was built
## Check yourself
Say the sentence in your own words first. Then read the options.`,
    quiz: [
      { q: 'Text: "Few visitors stay longer than an hour." Which is the same?', options: ['Visitors stay for a few hours.', 'Most visits are short.', 'The visit costs an hour of work.'], right: 1, why: 'Few stay long = most visits are short.' },
      { q: 'Text: "The price is beyond the reach of most families." Which is the same?', options: ['Most families cannot afford it.', 'Most families live too far away.'], right: 0, why: '"Beyond the reach" is about money here, not distance.' },
      { q: 'An option repeats four words from the text. What should you do?', options: ['Choose it', 'Check it carefully'], right: 1, why: 'Repeated words are often a trap.' },
    ],
    use: 'Write this sentence in two different ways, without the words "increase" or "people": The number of people who work from home has increased.',
  },
  {
    id: 'reading-detail', skill: 'reading.detail', group: 'Reading', title: 'Small words that change the answer',
    body: `
Sometimes you find the right sentence and still lose the mark. A small word is usually the reason.
## Slow down for these words
- **limits:** only, some, most, at least, nearly, up to
- **change of direction:** however, although, yet, despite, instead of, rather than
- **negatives:** not, never, few, hardly, fail to, without
- **time:** before, after, until, since, no longer
- **certainty:** may, must, is likely to, claims
## Example
> The drug was approved only after a second trial.
Was it approved after the first trial? No. **Only after** means that the first trial was not enough.
## Method
Find the **main verb** first: who does what? Then ask what each small word changes.`,
    quiz: [
      { q: '"Nearly all of the houses were destroyed." Which is true?', options: ['Every house was destroyed.', 'A few houses survived.'], right: 1, why: 'Nearly all = not all.' },
      { q: '"The manager failed to mention the delay." What happened?', options: ['The manager talked about the delay.', 'The manager did not talk about it.'], right: 1, why: 'Fail to = not do something.' },
      { q: '"She no longer teaches at the college." Which is true?', options: ['She taught there before.', 'She never taught there.', 'She teaches for fewer hours.'], right: 0, why: 'No longer = it was true before, but not now.' },
    ],
    use: 'Write four true sentences about your life with: only, no longer, although, hardly ever.',
  },
  {
    id: 'listening-change', skill: 'listening.change', group: 'Listening', title: 'When the speaker changes the answer',
    body: `
The recording often mentions **two or three possible answers**. Only one is right, and it is usually not the first.
## Warning words
- **correction:** sorry, no wait, I mean, actually
- **contrast:** but, however, in fact, although
- **the past:** it used to be, last year it was, originally
- **refusal:** that is full, I am afraid not, that would be too expensive
## Example
> Shall we say ten o'clock? The room is busy until half past, so let's make it eleven.
Three times are mentioned: 10, 10.30 and 11. The answer is **eleven**.
## Method
Write the first answer lightly. Keep listening until the speaker moves to a **new topic**. Only then is it final.`,
    quiz: [
      { q: '"It was twelve pounds, but it has gone up to fifteen." What is the price now?', options: ['12', '15'], right: 1, why: '"Was" and "gone up" show the change.' },
      { q: '"I wanted the blue one, but they only had green, so I waited." Which one did they buy that day?', options: ['Blue', 'Green', 'Neither'], right: 2, why: 'They waited, so they bought nothing.' },
      { q: 'When is an answer final?', options: ['When you hear the first number', 'When the speaker moves to a new topic'], right: 1, why: 'Corrections come before the topic changes.' },
    ],
    use: 'Write a short phone conversation (4 to 6 lines) in which someone changes a time or a price.',
  },
  {
    id: 'listening-detail', skill: 'listening.detail', group: 'Listening', title: 'Numbers, names, endings and spelling',
    body: `
## Numbers
- **-teen or -ty:** thir**TEEN** is strong at the end, **THIR**ty at the start.
- **Phone numbers:** "double four" = 44. "Oh" = 0.
- **Times:** a quarter to six = 5.45. Half past six = 6.30.
## Names
Say the alphabet aloud. Learners often mix up **A, E and I**, **G and J**, **B, P and V**.
## Endings
Final **-s** and **-ed** are quiet, but they cost marks. Use grammar to help you.
> We need two ____ . (the word must be plural)
## Words join together
"Pick it up" can sound like one word. When you study a script, mark where words join, and then listen again.`,
    quiz: [
      { q: '"A quarter to nine" is ...', options: ['9.15', '8.45', '9.45'], right: 1, why: 'To = before the hour.' },
      { q: '"Oh seven double two five" is ...', options: ['07225', '7255', '072225'], right: 0, why: 'Oh = 0, double two = 22.' },
      { q: '"Visitors should bring warm ____ ." Which form fits?', options: ['clothe', 'clothes'], right: 1, why: 'The grammar needs a plural noun.' },
    ],
    use: 'Play one minute of any English video. Write the exact words you hear, then check with subtitles. What did you miss?',
  },
  {
    id: 'word-choice', skill: 'vocabulary.choice', group: 'Vocabulary', title: 'Choose the word that says what you mean',
    body: `
A wrong word can cost more than a simple one. Clear and correct is better than rare and wrong.
## Words that learners often confuse
- **so far** = until now. **From now on** = starting now. **At the moment** = now.
- **as long as** = only if. **As** or **while** = at the same time.
- **besides** = also. **Beside** = next to.
- **affect** is usually the verb, and **effect** the noun.
- **sound** is for ideas ("it sounds unclear"), **hear** is for people.
## Word families
Learn the forms together, and check which one the sentence needs.
> revise, revision / build, built / prevent, prevention / success, succeed, successful
After **a, the, my** or an adjective, you usually need a **noun**.`,
    quiz: [
      { q: '____ , I will study every morning.', options: ['So far', 'From now on'], right: 1, why: 'A plan that starts now needs from now on.' },
      { q: 'You can borrow it ____ you return it tomorrow.', options: ['as long as', 'while'], right: 0, why: 'As long as = only if.' },
      { q: 'The new law had a positive ____ on health.', options: ['affect', 'effect'], right: 1, why: 'After an adjective, you need the noun.' },
    ],
    use: 'Write four true sentences with: so far, from now on, as long as, besides.',
  },
  {
    id: 'tenses', skill: 'grammar.tenses', group: 'Grammar', title: 'The four tenses you need most',
    body: `
- **Past simple:** finished, with a finished time. I **took** the test in 2023.
- **Present perfect:** past, but connected to now. I **have not taken** it **yet**.
- **Present simple:** habits and facts. I **study** every day.
- **Present continuous:** now, or temporary. I **am preparing** for a test.
## Words that choose the tense
- yet, already, so far, since, for (until now): **present perfect**
- yesterday, last year, in 2020, ago: **past simple**
> I have studied English **for** five years. (I still study it.)
> I studied French for two years. (I stopped.)
## In the exam
Task 1 with past years: past simple. Essays: mostly present simple. A story in Speaking Part 2: past tenses.`,
    quiz: [
      { q: 'I ____ a test date yet.', options: ['did not book', 'have not booked', 'am not book'], right: 1, why: 'Yet needs the present perfect.' },
      { q: 'She ____ here since 2019.', options: ['works', 'worked', 'has worked'], right: 2, why: 'Since + a starting point = present perfect.' },
      { q: 'Sales ____ sharply in 2015.', options: ['rose', 'have risen', 'rise'], right: 0, why: 'A finished year needs the past simple.' },
    ],
    use: 'Write five sentences about your experience with English. Use: ago, since, yet, already, every day.',
  },
  {
    id: 'learn-words', skill: 'vocabulary.meaning', group: 'Vocabulary', title: 'Learn words so that they stay',
    body: `
Reading a list again feels easy, but **trying to remember** is what makes a word stay.
## For each new word
1. Read its meaning and one example.
2. Close your eyes and say the word.
3. Write a sentence that is **true for you**.
4. Remember it again tomorrow, then after longer gaps. This app chooses the dates.
## Guess before you check
In a text, look at the word's job and the words around it.
> The path was so **arduous** that only two climbers finished it.
Only two finished, so it probably means very difficult. You do not need more than that to answer a question.
## Which words?
Choose words you have met twice, or needed and did not have. Leave rare words alone.`,
    quiz: [
      { q: 'Which helps you remember best?', options: ['Reading the list five times', 'Trying to remember it, then checking'], right: 1, why: 'The effort of remembering makes memory stronger.' },
      { q: '"The evidence was so scant that the judge ended the case." Scant means ...', options: ['very little', 'very strong', 'very old'], right: 0, why: 'The case ended because there was not enough evidence.' },
      { q: 'You meet a very rare word in a reading test. What first?', options: ['Stop and worry', 'See if you can answer without it'], right: 1, why: 'Many unknown words do not matter for the question.' },
    ],
    use: 'Choose three words you met this week. Write one true sentence with each.',
  },
];
