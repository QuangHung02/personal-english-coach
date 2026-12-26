import type { Question } from '../src/types.ts';

/** Short questions for later checks and for a second try. They must be different from the lesson quizzes. */
const b = (skill: string, items: [q: string, options: string[], right: number, why: string][]): Question[] =>
  items.map(([q, options, right, why]) => ({ type: 'Short check', skill, q, options, answer: [options[right]!], why }));
const TF = ['True', 'False', 'Not Given'];

export const bank: Question[] = [
  ...b('reading.main-idea', [
    ['"Glass is easy to recycle. It can be melted many times without losing quality, and sorting it by colour is simple." What is this paragraph for?', ['To explain why glass suits recycling', 'To describe how glass was invented', 'To compare glass prices'], 0, 'Every sentence supports the first one.'],
    ['"The first maps were drawn on clay. Later ones used silk, paper and, today, screens." What is the main idea?', ['Clay lasts longer than paper', 'The materials used for maps have changed', 'Modern maps are more accurate'], 1, 'The examples all show different materials over time.'],
    ['Which sentence is most likely to give the main idea?', ['For example, one school in Oslo began in 2015.', 'Many schools are now starting lessons later in the morning.', 'It opened with 214 pupils.'], 1, 'The others are an example and a detail.'],
    ['"Critics disagree. They point to the cost, the noise and the loss of parkland." What is this paragraph for?', ['To give arguments against a plan', 'To explain how a park is built', 'To support the plan'], 0, '"Critics disagree" tells you the purpose at once.'],
    ['A paragraph describes three failed experiments and then one success. The best heading is ...', ['The third experiment', 'A long search for an answer', 'Equipment in the laboratory'], 1, 'A heading must cover the whole paragraph.'],
  ]),
  ...b('reading.locate', [
    ['The whole text is about coffee. Which clue is best for: "What did Dr Lund measure in Brazil?"', ['coffee', 'Dr Lund', 'measure'], 1, 'A name appears rarely and is easy to see.'],
    ['Question: "How long does the tunnel take to cross?" What should your eyes look for?', ['A place name', 'A number with minutes or hours', 'The word "tunnel"'], 1, 'Predict the form of the answer, then scan for it.'],
    ['Your map says: A problem, B causes, C solutions. Where do you look for "What led to the shortage?"', ['A', 'B', 'C'], 1, 'Led to = cause.'],
    ['You have answered questions 7 and 9 from paragraphs D and E. Where do you look for 8?', ['Paragraph A', 'Between those two places', 'The last paragraph'], 1, 'Answers usually follow the order of the text.'],
    ['You cannot find an answer after a minute. What is best?', ['Read the whole text again', 'Guess, mark it, and move on'], 1, 'Every question has the same value. Protect your time.'],
  ]),
  ...b('reading.detail', [
    ['"The hotel accepts dogs only in winter." In July, can you bring a dog?', ['Yes', 'No'], 1, 'Only in winter = not in summer.'],
    ['"The museum was rebuilt rather than repaired." What happened?', ['It was built again', 'It was repaired', 'Nothing was done'], 0, 'Rather than = instead of.'],
    ['"At least forty people attended." How many came?', ['Exactly forty', 'Forty or more', 'Fewer than forty'], 1, 'At least = this number or more.'],
    ['"Hardly anyone noticed the change." How many noticed?', ['Almost nobody', 'Almost everybody'], 0, 'Hardly anyone = almost nobody.'],
    ['"The company claims that the product is safe." Does the writer say it is safe?', ['Yes', 'No, the writer only reports what the company says'], 1, 'Claims shows distance from the opinion.'],
  ]),
  ...b('reading.paraphrase', [
    ['"The island has no permanent residents." Which means the same?', ['Nobody lives there all year.', 'The residents want to leave.', 'The island is difficult to reach.'], 0, 'No permanent residents = nobody lives there all the time.'],
    ['"Demand soon exceeded supply." Which means the same?', ['There was not enough for everyone who wanted it.', 'Too much was produced.', 'The supply arrived soon.'], 0, 'Demand was greater than supply.'],
    ['"She was the only candidate without experience." Which means the same?', ['No candidate had experience.', 'All the others had experience.', 'She had the most experience.'], 1, 'Only she had none, so the others had some.'],
    ['"The noise made it impossible to work." Which means the same?', ['People could not work because of the noise.', 'The work was noisy.', 'Working stopped the noise.'], 0, 'The cause is noise, and the result is no work.'],
    ['Which word is closest to "affordable"?', ['valuable', 'reasonably priced', 'expensive'], 1, 'Affordable = not too expensive.'],
  ]),
  ...b('reading.limits', [
    ['Text: "The café opened in May and closed in September." Statement: "The café closed because it had few customers."', TF, 2, 'The text gives no reason.'],
    ['Text: "All of the students passed, some with very high marks." Statement: "Every student got a very high mark."', TF, 1, 'Only some did.'],
    ['Text: "The road is closed to cars, but bicycles may still use it." Statement: "Cyclists can use the road."', TF, 0, 'Bicycles may use it.'],
    ['Text: "The author wrote three novels before she was thirty." Statement: "Her first novel was her most successful."', TF, 2, 'Success is not mentioned.'],
    ['Text: "Tickets cost the same on every day of the week." Statement: "Tickets are cheaper on Mondays."', TF, 1, 'The same price every day contradicts it.'],
  ]),
  ...b('listening.predict', [
    ['Form: "Date of birth: 14th ____ 1998." What kind of answer?', ['A number', 'A month', 'A place'], 1, 'A day and a year are given, so the month is missing.'],
    ['"Students must wear ____ in the laboratory." What kind of answer?', ['A verb', 'A noun for clothing or equipment', 'A price'], 1, 'Wear + something you put on.'],
    ['"The journey takes about ____ minutes." What will you hear?', ['A number', 'A name', 'A colour'], 0, 'About + minutes needs a number.'],
    ['ONE WORD ONLY. You hear "the main entrance". What do you write for "Meet at the main ____ "?', ['main entrance', 'entrance', 'the entrance'], 1, 'Main is already printed, and only one word is allowed.'],
  ]),
  ...b('listening.change', [
    ['You hear: "The class is on Monday. No, sorry, that is the beginners. Yours is on Wednesday." Which day is your class?', ['Monday', 'Wednesday'], 1, 'Sorry introduces the correction.'],
    ['You hear: "I was going to fly, but the train turned out to be cheaper." How did the speaker travel?', ['By plane', 'By train'], 1, 'Was going to = a plan that changed.'],
    ['You hear: "We used to open at eight. These days it is half past nine." When do they open now?', ['8.00', '9.30'], 1, 'Used to = in the past.'],
    ['You hear: "Most people ask for a garden view, but I would rather face the sea." What does the speaker want?', ['A garden view', 'A sea view'], 1, 'I would rather gives the speaker\'s own choice.'],
  ]),
  ...b('writing.position', [
    ['Question: "Is this a positive or negative development?" Which answer is clearest?', ['There are many opinions about this.', 'I believe that this is mainly a positive development.', 'This development is very interesting.'], 1, 'It answers the exact question.'],
    ['Question: "Discuss both views and give your opinion." What must you include?', ['Only the view you agree with', 'Both views and your own opinion', 'Both views, without your opinion'], 1, 'There are three parts in the task.'],
    ['Your introduction agrees, but your conclusion disagrees. What is the problem?', ['The essay is too long', 'The position is not clear', 'There is no problem'], 1, 'Keep one position from start to end.'],
    ['Question: "Why is this happening, and what can be done?" You write only about the causes. What is the result?', ['Half of the task is missing', 'It is complete'], 0, 'Every part of the question needs an answer.'],
  ]),
  ...b('writing.develop', [
    ['Point: "Parks improve health." Which sentence develops it best?', ['Parks are also beautiful.', 'This is because people with a park nearby can exercise free of charge.', 'Health is very important for everyone.'], 1, 'It explains how the point works.'],
    ['Which example is strongest?', ['For example, many people like it.', 'For example, a student who works at night may miss morning classes.', 'For example, it is good.'], 1, 'It is specific, and it shows the result.'],
    ['Which paragraph plan is best?', ['Five ideas, one sentence each', 'One idea with a reason, result and example'], 1, 'Marks come from development, not from the number of ideas.'],
    ['"Tourism creates jobs." What should come next?', ['Tourism also damages nature.', 'Hotels and restaurants need local staff, so fewer young people have to leave.', 'In conclusion, tourism is good.'], 1, 'It gives the reason and the result.'],
  ]),
  ...b('writing.cohesion', [
    ['"The city banned cars. ____ made the centre quieter."', ['This decision', 'Moreover', 'However'], 0, 'This + noun links back to the first sentence.'],
    ['Which is more natural?', ['It is cheap. Moreover, it is fast. Furthermore, it is safe.', 'It is cheap and fast, and it is also safe.'], 1, 'One smooth sentence is better than three linkers.'],
    ['"Many people work at home. ____ , some miss their colleagues."', ['However', 'For example', 'As a result of'], 0, 'The second idea contrasts with the first.'],
    ['"Dogs need exercise. ____ should be walked every day."', ['It', 'They', 'This'], 1, 'Dogs is plural, so use they.'],
  ]),
  ...b('writing.overview', [
    ['Which sentence belongs in an overview?', ['In 2010, the figure was 23%.', 'Overall, sales of tea rose while sales of coffee fell.', 'Tea is healthier than coffee.'], 1, 'It gives the main trends, without details or opinions.'],
    ['A chart shows 12% in 2000 and 48% in 2020. Which is correct?', ['It was four times higher in 2020.', 'It increased four per cent.', 'It doubled.'], 0, '48 is four times 12.'],
    ['Which verb means "went up and down"?', ['fluctuated', 'peaked', 'stabilised'], 0, 'Peaked = reached the top. Stabilised = stopped changing.'],
    ['Should Task 1 say why the numbers changed?', ['Yes, give reasons', 'No, report only what is shown'], 1, 'Reasons that are not in the chart lose marks.'],
  ]),
  ...b('speaking.extend', [
    ['"Do you like your job?" Which answer is best?', ['Yes, I do.', 'Yes, mostly because I meet new people every day. Last week I helped a tourist from Peru.', 'My job is a job which I do in a company.'], 1, 'Answer, reason, detail.'],
    ['You have nothing to say about museums. What is best?', ['"No."', '"Not really. I prefer being outdoors, so I usually choose a park."'], 1, 'Explain what is true for you instead.'],
    ['Which phrase naturally adds a reason?', ['mainly because', 'in conclusion', 'on the contrary'], 0, 'The others do a different job.'],
    ['Part 1 answer: how long?', ['One or two words', 'Two to four sentences', 'Two minutes'], 1, 'Enough to show your English, but still a conversation.'],
  ]),
  ...b('speaking.long-turn', [
    ['What are the best notes for a two-minute talk?', ['Full sentences', 'Five key words in order'], 1, 'Key words let you speak naturally.'],
    ['You finish the card after one minute. What can you add?', ['One time something happened', 'The same points again'], 0, 'A short story is easy to extend.'],
    ['Which phrase moves the talk forward?', ['What I remember most is ...', 'I do not know.', 'That is all.'], 0, 'It opens a new part of the story.'],
    ['Describing a trip you took last year: which tense do you use most?', ['Present simple', 'Past simple'], 1, 'The trip is finished.'],
  ]),
  ...b('speaking.discuss', [
    ['"Why do people move to cities?" Which start is best?', ['I moved in 2018.', 'I would say it is mainly for work.', 'Cities are cities.'], 1, 'Part 3 asks about people in general.'],
    ['Which phrase introduces another side?', ['That said,', 'For instance,', 'Because of this,'], 0, 'That said = however.'],
    ['You know nothing about the topic. What is best?', ['"I am not an expert, but I suppose ..."', 'Stay silent'], 0, 'Your English is marked, not your knowledge.'],
    ['Which sentence compares past and present?', ['People used to cook more than they do now.', 'People cook every day.', 'Cooking is a skill.'], 0, 'Used to + now makes the comparison.'],
  ]),
  ...b('vocabulary.meaning', [
    ['"The two reports are remarkably similar." Remarkably means ...', ['slightly', 'surprisingly', 'never'], 1, 'Remarkably = in a way that you notice.'],
    ['"The law was introduced to curb smoking." Curb means ...', ['limit', 'encourage', 'study'], 0, 'A law about smoking normally limits it.'],
    ['"Water is scarce here in summer." Scarce means ...', ['dirty', 'not enough', 'expensive'], 1, 'Scarce = hard to find.'],
    ['"The two events coincided." This means they ...', ['happened at the same time', 'were cancelled', 'were similar'], 0, 'Coincide = happen together.'],
    ['"The results were inconclusive." This means ...', ['they proved nothing clearly', 'they were excellent', 'they were lost'], 0, 'Inconclusive = without a clear answer.'],
  ]),
  ...b('vocabulary.collocation', [
    ['We must ____ action now.', ['do', 'take', 'make'], 1, 'Take action.'],
    ['The two countries ____ an agreement.', ['reached', 'arrived', 'made up'], 0, 'Reach an agreement.'],
    ['There was ____ rain all night.', ['strong', 'heavy', 'big'], 1, 'Heavy rain, but strong wind.'],
    ['This may ____ a serious risk to health.', ['pose', 'do', 'put'], 0, 'Pose a risk.'],
    ['She ____ a lot of effort into the project.', ['put', 'gave', 'did'], 0, 'Put effort into something.'],
  ]),
  ...b('vocabulary.choice', [
    ['I have finished three chapters ____ .', ['so far', 'from now on'], 0, 'So far = until now.'],
    ['The rise in prices has ____ many families.', ['affected', 'effected'], 0, 'The verb is affect.'],
    ['It ____ a good idea to me.', ['hears', 'sounds'], 1, 'Ideas sound; people hear.'],
    ['Good ____ is important before a test.', ['prepare', 'preparation', 'prepared'], 1, 'An adjective needs a noun after it.'],
    ['She can ____ in business because she works hard.', ['success', 'succeed', 'successful'], 1, 'Can needs a verb.'],
  ]),
  ...b('grammar.sentence', [
    ['Which is a complete sentence?', ['Because it was late.', 'It seems expensive.', 'Seems expensive.'], 1, 'It has a subject and a verb.'],
    ['Which sentence uses "although" correctly?', ['Although it was raining, we went out.', 'Although it was raining, but we went out.'], 0, 'Use although or but, not both.'],
    ['Which sentence about studying abroad is correct?', ['There are many people want to study abroad.', 'There are many people who want to study abroad.'], 1, 'The second verb needs who.'],
    ['Which sentence uses "prevent" correctly?', ['The rule prevents us from entering.', 'The rule prevent us to enter.'], 0, 'Prevent someone from + -ing.'],
    ['"I like this city, it is quiet." What is the problem?', ['Two sentences are joined only by a comma', 'There is no problem'], 0, 'Use because, and, or a full stop.'],
  ]),
  ...b('grammar.verbs', [
    ['I look forward to ____ you.', ['meet', 'meeting', 'met'], 1, 'Here, to is a preposition: + -ing.'],
    ['They will ____ finish on time.', ['able to', 'be able to', 'can'], 1, 'Will + be able to.'],
    ['The bridge was ____ in 1990.', ['build', 'built', 'building'], 1, 'Passive: be + past participle.'],
    ['She suggested ____ earlier.', ['to leave', 'leaving', 'leave'], 1, 'Suggest + -ing.'],
    ['He is used to ____ early.', ['get up', 'getting up', 'got up'], 1, 'Be used to + -ing.'],
  ]),
  ...b('grammar.tenses', [
    ['We ____ in this house since 2015.', ['live', 'have lived', 'lived'], 1, 'Since = present perfect.'],
    ['Two years ago, the company ____ a new office.', ['has opened', 'opened', 'opens'], 1, 'Ago = past simple.'],
    ['If it rains tomorrow, we ____ at home.', ['stay', 'will stay', 'stayed'], 1, 'If + present, will + verb.'],
    ['____ you finished the report yet?', ['Did', 'Have', 'Are'], 1, 'Yet = present perfect.'],
    ['When I arrived, they ____ dinner.', ['were having', 'have had', 'have'], 0, 'An action in progress in the past.'],
  ]),
  ...b('grammar.articles', [
    ['She is ____ honest person.', ['a', 'an', '(nothing)'], 1, 'Honest begins with a vowel sound.'],
    ['____ happiness is more important than money.', ['The', 'A', '(nothing)'], 2, 'A general idea needs no article.'],
    ['It is ____ largest airport in Asia.', ['a', 'the', '(nothing)'], 1, 'Superlatives take the.'],
    ['He works as ____ engineer.', ['(nothing)', 'an', 'the'], 1, 'Jobs need a or an.'],
    ['I bought a lamp and a desk. ____ lamp was broken.', ['A', 'The', '(nothing)'], 1, 'The reader now knows which lamp.'],
  ]),
  ...b('grammar.nouns', [
    ['She gave me some useful ____ .', ['information', 'informations'], 0, 'Information is uncountable.'],
    ['One of my ____ lives in Japan.', ['friend', 'friends'], 1, 'One of + plural noun.'],
    ['The quality of the photos ____ poor.', ['is', 'are'], 0, 'The subject is quality.'],
    ['There is too ____ noise.', ['many', 'much'], 1, 'Noise is uncountable here.'],
    ['A number of people ____ waiting.', ['is', 'are'], 1, 'A number of = several, so it is plural.'],
  ]),
];

/** The language part of the starting check: two questions for each of these skills. */
export const startSkills = ['grammar.sentence', 'grammar.verbs', 'grammar.tenses', 'grammar.articles', 'grammar.nouns', 'vocabulary.meaning', 'vocabulary.collocation', 'vocabulary.choice', 'writing.cohesion'];
