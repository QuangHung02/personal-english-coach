import type { Lesson } from '../src/types.ts';
import { moreLessons, skimTraffic } from './lessons-more.ts';

/** body: "## " heading, "- " list, "> " example, **bold**. */
export const lessons: Lesson[] = [
  {
    id: "brainstorm", skill: "writing.develop", group: "Writing", title: "Find ideas in 5 minutes",
    body: `
Strong essays need only **two or three clear ideas**. The problem is usually not a lack of ideas, but choosing too late.
## Step 1: Read the question (1 minute)
Underline the topic, the limit and the instruction.
> Some people think **university education should be free**. To what extent do you **agree or disagree**?
## Step 2: Ask WHO and HOW (2 minutes)
- **Who** is affected? Students, families, employers, the government.
- **How** are they affected? Money, health, time, skills, fairness, environment.
Combine them: students + fairness = poorer students get an equal chance.
## Step 3: Choose and build (2 minutes)
Pick the two ideas you can explain best, not the cleverest ones. Build each one as a chain:
- **Point:** free university gives poorer students an equal chance.
- **Because:** fees force many of them to start work at 18.
- **So:** talented people never reach the jobs that suit them.
- **Example:** a gifted student from a farming family may never train as a doctor.
If you cannot write the "because" and the "so", choose another idea.`,
    quiz: [
      {"q":"Which idea should you choose for a paragraph?","options":["The most unusual one","The one you can explain and support best","The one with the most difficult words"],"right":1,"why":"You are marked on how well you develop ideas, not how original they are."},
      {"q":"What should follow your main point?","options":["A new point","A reason and a result","The conclusion"],"right":1,"why":"Point, because, so, example."},
      {"q":"How long should planning take in Task 2?","options":["No time","About 5 minutes","About 15 minutes"],"right":1,"why":"Five minutes of planning saves time when you write."},
    ],
    use: "Question: should cities ban private cars? Choose one idea and write it as a chain: point, because, so, example.",
  },
  {
    id: "essay-structure", skill: "writing.position", group: "Writing", title: "Build a Task 2 essay in four paragraphs",
    body: `
## Introduction (2 sentences)
1. Say the question again in your own words. 2. Give your clear answer.
> It is often suggested that university education should be free of charge. I largely agree, because free education creates fairer opportunities and a more skilled workforce.
## Body 1 and Body 2 (about 90 words each)
One main idea each, using the chain: point, because, so, example.
> **The main reason** for removing fees is fairness. When a degree is expensive, students from low-income families often start work immediately after school. **As a result**, talent is wasted. **For example**, a gifted student may never train as a doctor simply because of the cost.
## Conclusion (1 or 2 sentences)
Repeat your answer in new words. Do not add new ideas.
> In conclusion, I believe the social benefits of free universities outweigh the cost to taxpayers.
## Useful first sentences
- The main reason for this is that ...
- Another important factor is ...
- Those who disagree argue that ... However, ...
Avoid long memorised phrases. Examiners recognise them and they do not add marks.`,
    quiz: [
      {"q":"Where should your opinion first appear?","options":["In the introduction","Only in the conclusion","In body paragraph 2"],"right":0,"why":"A clear position from the start and all the way through is important."},
      {"q":"What belongs in the conclusion?","options":["A new example","Your answer in new words","A question for the reader"],"right":1,"why":"Never introduce a new idea there."},
      {"q":"Which is better development?","options":["Free university is good. It is also modern. It is also popular.","Free university is fair, because cost no longer stops poorer students from studying."],"right":1,"why":"One idea explained is better than three ideas listed."},
    ],
    use: "Question: some people think homework is unnecessary. Do you agree? Write only the introduction, in two sentences.",
  },
  {
    id: "articles", skill: "grammar.articles", group: "Grammar", title: "A, an, the, or nothing",
    body: `
Ask these questions in order.
- **1. Does the reader know which one I mean?** Yes: use **the**.
> I read a book. **The** book was excellent.
- **2. Is it one countable thing, and not specific?** Use **a / an**.
> She wants to become **an** engineer.
- **3. Is it a general plural or an uncountable noun?** Use **nothing**.
> Children need love. (not: The children need the love.)
## Always check these
- a **singular countable noun** can never stand alone. "I took test" is wrong. "I took **a** test" is right.
- superlatives take **the**: the best, the most important.
- "**the** number of cars **is** rising", but "**a** number of people **are** waiting".
- Use a capital letter and no article for most countries: Vietnam, Japan. But: the UK, the USA.`,
    quiz: [
      {"q":"Choose the correct sentence.","options":["I need to take test next month.","I need to take a test next month.","I need to take the tests next month one time."],"right":1,"why":"Test is singular and countable, so it needs an article."},
      {"q":"___ pollution is a serious problem in big cities.","options":["The","A","(nothing)"],"right":2,"why":"Pollution in general is uncountable, so no article."},
      {"q":"She is ___ best student in the class.","options":["a","the","(nothing)"],"right":1,"why":"Superlatives take the."},
      {"q":"___ number of tourists has increased.","options":["A","The"],"right":1,"why":"The number of + plural noun + singular verb."},
    ],
    use: "Describe the room you are in, in four sentences. Check every noun for a, an, the, or nothing.",
  },
  {
    id: "reading-tfng", skill: "reading.limits", group: "Reading", title: "True, False or Not Given",
    body: `
- **True:** the text says the same thing.
- **False:** the text says the **opposite**, or something that cannot be true at the same time.
- **Not Given:** the text does not tell you, even if it seems likely.
## Method
1. Underline the key information in the statement.
2. Find that place in the text. The answers come in the same order as the questions.
3. Ask: "Can I put my finger on the words that prove it true or false?" If not, choose Not Given.
## Example
> Text: The museum opened in 1990 and attracted large crowds in its first year.
- "The museum was popular when it opened." **True**
- "Few people visited the museum in its first year." **False**
- "The museum was free to enter." **Not Given**
## Warning words
Look carefully at **all, only, always, most, some, first, never**. One small word often changes the answer. Never use your own knowledge.`,
    quiz: [
      {"q":"Text: \"Some birds sleep while flying.\" Statement: \"All birds can sleep while flying.\"","options":["True","False","Not Given"],"right":1,"why":"\"Some\" in the text, used in contrast with \"all\", contradicts the statement."},
      {"q":"Text: \"The bridge took six years to build.\" Statement: \"The bridge cost more than expected.\"","options":["True","False","Not Given"],"right":2,"why":"The text says nothing about cost."},
      {"q":"Text: \"The bridge was finished two years late.\" Statement: \"The bridge was completed on time.\"","options":["True","False","Not Given"],"right":1,"why":"Late is the opposite of on time."},
    ],
    use: "Read any short news article in English. Write one statement about it that is true, one that is false and one that is not given.",
  },
  {
    id: "verb-patterns", skill: "grammar.verbs", group: "Grammar", title: "Verb patterns that lose marks",
    body: `
Learn a verb together with what comes after it.
## After can, should, must, will: the plain verb
> I **should be** able to finish. (not: I should able to)
"Able" is an adjective, so it needs **be**.
## Verb + to + verb
want, plan, hope, decide, need, would like
> I **plan to take** the test in May.
## Verb + -ing
enjoy, avoid, finish, consider, suggest, practise
> I **avoid making** the same mistake.
## Preposition + -ing
after "of, for, in, by, without, look forward to"
> I am interested **in improving** my writing.
## Hard, difficult, easy
> **I find it hard to** recognise my mistakes. / **It is hard for me to** recognise them. (not: I am hard to)
## Help and let
help someone (to) do, let someone do, make someone do, allow someone **to** do`,
    quiz: [
      {"q":"Choose the correct sentence.","options":["I should able to speak fluently.","I should be able to speak fluently.","I should be able speak fluently."],"right":1,"why":"should + be + able to + verb."},
      {"q":"I find ___ hard to remember new words.","options":["it","me","that"],"right":0,"why":"find it + adjective + to + verb."},
      {"q":"She avoided ___ about the problem.","options":["to talk","talk","talking"],"right":2,"why":"avoid + -ing."},
      {"q":"This lesson will allow you ___ faster.","options":["to read","read","reading"],"right":0,"why":"allow someone to do something."},
    ],
    use: "Write four true sentences about yourself with: plan to, avoid, be able to, look forward to.",
  },
  {
    id: "listening-predict", skill: "listening.predict", group: "Listening", title: "Predict before you listen",
    body: `
You hear the recording once, so the work starts **before** it begins.
## Use the reading time
- Decide the **type** of answer: a number, a name, a date, a noun, a verb?
> The tour costs £____ per person. (a number)
- Underline key words, then think of **other ways to say them**. "Cheap" may become "good value".
- Check the word limit. "NO MORE THAN TWO WORDS" means three words are wrong.
## Traps
- **The correction:** "Let's meet on Tuesday. Oh, wait, I work then. **Wednesday**." The last answer is usually right.
- **The distractor:** all the options are mentioned, but only one answers the question.
- **Spelling and plurals:** "ticket" and "tickets" are different answers.
## If you miss one
Leave it at once and move to the next question. One lost answer is better than four.`,
    quiz: [
      {"q":"\"It starts at 9, sorry, I mean 9.30.\" What do you write?","options":["9","9.30","both"],"right":1,"why":"Wait for the correction."},
      {"q":"The answer is \"library card\" and the limit is ONE WORD. What do you do?","options":["Write library card","Look for the single word that fits","Leave it empty"],"right":1,"why":"Too many words is always marked wrong."},
      {"q":"You missed question 4. What now?","options":["Keep thinking about it","Go straight to question 5"],"right":1,"why":"Guess at the end; an empty answer can never be right."},
    ],
    use: "Write three gaps that could appear in a form for joining a gym, and say what kind of answer each one needs.",
  },
  {
    id: "speaking-part1", skill: "speaking.extend", group: "Speaking", title: "Speaking Part 1: short, natural answers",
    body: `
The examiner asks about your life: home, work, studies, hobbies. Aim for **2 to 4 sentences**.
## Answer + reason + detail
> **Do you like cooking?** Yes, I'm really keen on it, mainly because it helps me relax after work. I usually make noodle soup at the weekend.
## Give yourself time to think
- That's an interesting question. Let me think.
- I've never really thought about that, but ...
- It depends on ...
## Do not
- answer only "yes" or "no"
- give a memorised speech; the examiner will change the question
- worry about your accent; being **clear** is what matters
## Practise
Record yourself, listen once, and fix **one** thing. Then record again.`,
    quiz: [
      {"q":"How long should a Part 1 answer be?","options":["One word","2 to 4 sentences","Two minutes"],"right":1,"why":"Enough to show your language, but still a conversation."},
      {"q":"Which answer is best for \"Do you like music?\"","options":["Yes.","Yes, especially jazz, because it helps me concentrate when I study.","Music is a universal language which has existed for centuries."],"right":1,"why":"It is direct, with a reason and a detail."},
      {"q":"You need time to think. What should you do?","options":["Stay silent","Use a natural phrase such as \"Let me think\""],"right":1,"why":"Short natural fillers keep you fluent."},
    ],
    use: "Answer in 2 to 4 sentences: what do you usually do at the weekend?",
  },
  {
    id: "task1-overview", skill: "writing.overview", group: "Writing", title: "Task 1: write a strong overview",
    body: `
The overview is the most important part of Task 1. Without a clear one, it is hard to score above band 5 for the task.
## Structure (20 minutes, 160 to 190 words)
- **1. Introduction:** say what the chart shows in your own words.
- **2. Overview:** the 2 biggest features, with no exact numbers.
- **3. Details A** and **4. Details B:** grouped, compared, with numbers.
> The line graph **illustrates how** people in one city travelled to work between 2000 and 2020.
> **Overall**, car use fell considerably, **whereas** cycling became much more popular.
## Find the overview quickly
- What is the biggest, and what is the smallest?
- What went up, and what went down?
- Did anything change position?
## Rules
- Do not give reasons or opinions. Describe only what you see.
- Compare. Do not list every number.
- Use the past simple for past years.`,
    quiz: [
      {"q":"Which sentence is an overview?","options":["In 2004, 45% of people used cars.","Overall, car use fell while cycling became more popular.","People like cycling because it is healthy."],"right":1,"why":"Main trends, no details and no reasons."},
      {"q":"Should you explain why the numbers changed?","options":["Yes","No"],"right":1,"why":"Only report what the visual shows."},
      {"q":"How should you organise the details?","options":["Every number, one by one","In groups, with comparisons"],"right":1,"why":"Grouping shows that you understand the data."},
    ],
    use: "A chart shows that phone sales rose from 10 to 60 thousand while camera sales fell from 40 to 5 thousand. Write the overview, without numbers.",
  },
  {
    id: "nouns", skill: "grammar.nouns", group: "Grammar", title: "Countable, uncountable and plural nouns",
    body: `
## Common uncountable nouns: no -s, no "a"
advice, information, knowledge, research, equipment, furniture, homework, progress, traffic, work (jobs), vocabulary (usually)
> I need some **advice**. She did **a piece of research**.
## Plural after these words
one of **the reasons**, many **ways**, several **ideas**, these **problems**, different **kinds**
> It is one of the main **causes** of stress.
## Much and many
- **many / few / a number of** + countable: many people
- **much / little / an amount of** + uncountable: much time
## Verb agreement
> The **quality** of these products **is** poor. (quality is, not products are)
> Everyone **has** a different opinion.`,
    quiz: [
      {"q":"Choose the correct sentence.","options":["She gave me many advices.","She gave me a lot of advice.","She gave me an advice."],"right":1,"why":"Advice is uncountable."},
      {"q":"It is one of the best ___ to learn.","options":["way","ways"],"right":1,"why":"one of the + plural noun."},
      {"q":"The number of cars on the roads ___ rising.","options":["is","are"],"right":0,"why":"The subject is number."},
      {"q":"There is too ___ traffic.","options":["much","many"],"right":0,"why":"Traffic is uncountable."},
    ],
    use: "Give a friend advice about learning English in four sentences. Use: advice, information, one of the.",
  },
  {
    id: "reading-time", skill: "reading.main-idea", group: "Reading", title: "Read faster: skim, scan, then read",
    body: `
You have about **20 minutes per text**, so you cannot read every word carefully.
## 1. Skim (2 to 3 minutes)
Read the title, the first paragraph, and the first sentence of every other paragraph. Write 2 or 3 words beside each one: "history", "problem", "new method".
## 2. Scan
Take the key words from a question and search only for them. Names, numbers and dates are easiest.
## 3. Read closely
Read the 2 or 3 sentences around that place very carefully. The answer is there, usually **in different words**.
## Matching headings
- Do this type first, while you are skimming.
- Choose the heading for the **whole** paragraph, not for one detail.
- A heading that repeats a word from the text is often a trap.
## Stuck for more than a minute?
Guess, mark it, move on. Wrong answers do not lose marks.`,
    quiz: [
      {"q":"What do you read when you skim?","options":["Every word","The title and first sentences","Only the last paragraph"],"right":1,"why":"You want a map of the text."},
      {"q":"Do wrong answers lose marks?","options":["Yes","No"],"right":1,"why":"So never leave an empty answer."},
      {"q":"A heading contains the same unusual word as the paragraph. It is ...","options":["certainly right","possibly a trap"],"right":1,"why":"Check that it matches the main idea."},
    ],
    use: "Skim any English article for two minutes, then close it. Write what each part was for.",
    skim: skimTraffic,
  },
  {
    id: "speaking-part2", skill: "speaking.long-turn", group: "Speaking", title: "Speaking Part 2: talk for two minutes",
    body: `
You get a card, **1 minute** to prepare, and should talk for up to **2 minutes**.
## Prepare with 5 key words, not sentences
- **Past:** how did it start?
- **Description:** who, where, what was it like?
- **Story:** one thing that happened
- **Feeling:** why was it important?
- **Future:** what about now or later?
## Useful phrases
- I'd like to talk about ...
- What I remember most is ...
- The reason this is so special to me is that ...
- Looking back, ...
## If you run out of ideas
Add one small story. "I remember one time when ..." easily gives you 30 seconds more, and shows past tenses too.`,
    quiz: [
      {"q":"What should you write in the preparation minute?","options":["Full sentences","Key words"],"right":1,"why":"There is no time for sentences, and reading them sounds unnatural."},
      {"q":"You have finished after one minute. What helps most?","options":["Stop","Tell a short story about it","Repeat the first part"],"right":1,"why":"Stories add length and show different tenses."},
    ],
    use: "Prepare for one minute, then write or record: describe a teacher you remember well. Include one short story.",
  },
  {
    id: "complex-sentences", skill: "grammar.sentence", group: "Grammar", title: "Complex sentences without mistakes",
    body: `
Higher bands need a mix of simple and complex sentences, and many sentences with **no mistakes**.
## Four safe patterns
- **Although** + sentence, sentence: Although it is expensive, it is popular. (never add "but")
- **which / who**: Students who read widely write better.
- **If** + present, will / can: If fares fall, more people will take the bus.
- **While**: While some prefer cities, others value quiet.
## Two common mistakes
**Run-on:** two sentences joined only by a comma.
> Wrong: I like cities, they are lively. Right: I like cities **because** they are lively.
**Fragment:** half a sentence standing alone.
> Wrong: Because it is cheap. Right: People choose it because it is cheap.
## Tip
If a sentence is longer than about 25 words, check it twice or cut it into two.`,
    quiz: [
      {"q":"Choose the correct sentence.","options":["Although it rained, but we went out.","Although it rained, we went out."],"right":1,"why":"Use although or but, not both."},
      {"q":"\"The city is busy, it never sleeps.\" What is this?","options":["Correct","A run-on sentence"],"right":1,"why":"Join with \"and\", or use a full stop."},
      {"q":"Which is a full sentence?","options":["Because many people work.","Many people work because they need money."],"right":1,"why":"A because-clause needs a main clause."},
    ],
    use: "Write three sentences about your city with: although, because, which.",
  },
  {
    id: "collocations", skill: "vocabulary.collocation", group: "Vocabulary", title: "Learn words in groups, not alone",
    body: `
Rare words do not give a high score by themselves. **Natural combinations** do.
## Verb + noun
- **make** a decision, a mistake, progress, an effort
- **do** research, homework, damage, your best
- **take** a test, a break, action, responsibility
- **have** an effect on, a chance to, difficulty in
- **raise** money, awareness, a question
## Adjective + noun
heavy traffic, strong evidence, a serious problem, a key factor, high quality
## How to learn
1. Learn the group: not "decision", but "make a difficult decision".
2. Write **your own** sentence about your life.
3. Use it again within 24 hours, when you speak or write.
## About idioms
Use idioms in Speaking, not in formal essays. One that fits is better than five that do not.`,
    quiz: [
      {"q":"We need to ___ a decision.","options":["do","make","have"],"right":1,"why":"make a decision."},
      {"q":"She did ___ on climate change.","options":["a research","research","researches"],"right":1,"why":"do research, uncountable."},
      {"q":"The traffic was very ___.","options":["heavy","strong","big"],"right":0,"why":"heavy traffic."},
      {"q":"Where do idioms fit best?","options":["Writing Task 2","Speaking"],"right":1,"why":"Formal essays need a neutral, formal style."},
    ],
    use: "Write four sentences about work or study with: make a decision, do research, take responsibility, heavy traffic.",
  },
  {
    id: "speaking-part3", skill: "speaking.discuss", group: "Speaking", title: "Speaking Part 3: discuss ideas",
    body: `
Part 3 is about **society**, not you. Give longer answers of 4 to 6 sentences.
## Answer, explain, example, other side
> **Why do people move to cities?** I'd say it's mainly for work. Cities have a wide range of jobs, whereas small towns depend on one or two industries. My cousin, for instance, moved for an IT job. That said, remote work may change this.
## Useful phrases
- I'd say it's mainly because ...
- It's hard to generalise, but ...
- That said, ...
- Compared with the past, ...
- I imagine this will ...
## If you do not know
> I'm not an expert on this, but I suppose ...
You are marked on your **English**, not on your knowledge.`,
    quiz: [
      {"q":"Part 3 questions are mostly about ...","options":["your daily routine","society and general ideas"],"right":1,"why":"Move from \"I\" to \"people\"."},
      {"q":"Which phrase introduces the other side?","options":["That said,","For instance,","Mainly because"],"right":0,"why":"Similar to however, and natural in speech."},
    ],
    use: "Answer in 4 to 6 sentences: why do people today have less free time? Give a reason, an example and another side.",
  },
  {
    id: "linking", skill: "writing.cohesion", group: "Writing", title: "Link ideas without sounding like a robot",
    body: `
Starting every sentence with "Moreover" or "Furthermore" lowers your score. Good linking is often invisible.
## Three ways to connect
- **this / these + noun:** Rents have doubled. **This increase** has forced families to move.
- **a new word for the same idea:** cars ... these vehicles
- **linkers inside the sentence:** because, so that, which means, while
## Compare
> Weak: Cars are bad. Moreover, they are noisy. Furthermore, they pollute.
> Better: Cars are noisy and polluting, **which means** that people living near main roads often have poorer health.
## Grammar of linkers
- **Despite** + noun or -ing: despite the rain. **Although** + sentence: although it rained.
- **However** starts a new sentence: ... . However, ...
- **Besides** = in addition; **beside** = next to.`,
    quiz: [
      {"q":"___ the high cost, many people travel.","options":["Although","Despite","However"],"right":1,"why":"A noun phrase follows, so use despite."},
      {"q":"___ working, she studies at night.","options":["Beside","Besides"],"right":1,"why":"Besides = in addition to."},
      {"q":"Rents doubled. ___ increase forced families to leave.","options":["This","Moreover","It"],"right":0,"why":"this + noun links smoothly."},
    ],
    use: "Write four sentences about rising rents. Use \"this + noun\" once, and do not use moreover or furthermore.",
  },
  {
    id: "overview", skill: "writing.position", group: "Exam", title: "How IELTS Academic works today",
    body: `
The test has four parts. Your overall band is the average of the four, rounded to the nearest half band.
- **Listening:** 4 parts, 40 questions, about 30 minutes. You hear everything once.
- **Reading:** 3 long texts, 40 questions, 60 minutes. There is no extra time to copy answers.
- **Writing:** 60 minutes. Task 1 describes visual information (150 words or more). Task 2 is an essay (250 words or more). Task 2 counts twice as much.
- **Speaking:** 11 to 14 minutes with an examiner, in 3 parts.
## How Writing is marked
- **Task:** did you answer every part of the question?
- **Coherence and cohesion:** is it well organised and easy to follow?
- **Lexical resource:** is your vocabulary varied and accurate?
- **Grammar:** do you use different structures, with few mistakes?
Each one is worth 25%. Many learners study only vocabulary and grammar, but the first two are worth half the mark.
## What this means for you
A score that stays at 5.5 for a long time usually needs **feedback on repeated mistakes**, not only more tests. That is why this website saves your mistakes and brings them back.`,
    quiz: [
      {"q":"How much is Writing Task 2 worth compared with Task 1?","options":["The same","Twice as much","Three times as much"],"right":1,"why":"Task 2 counts double, so protect 40 minutes for it."},
      {"q":"How many times do you hear each Listening recording?","options":["Once","Twice"],"right":0,"why":"Only once, so reading the questions first is essential."},
      {"q":"Which is NOT one of the four Writing criteria?","options":["Coherence and cohesion","Handwriting","Lexical resource"],"right":1,"why":"The fourth is the task itself, plus grammar."},
    ],
    use: "In three sentences, say which part of the exam is hardest for you and why.",
  },
  ...moreLessons,
];
