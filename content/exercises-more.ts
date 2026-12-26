import type { Exercise, Source } from '../src/types.ts';

const DRAFT: Source = { status: 'draft', author: 'Personal English Coach contributors, with AI help', licence: 'MIT' };
const YN = ['Yes', 'No', 'Not Given'];
const PARA = ['A', 'B', 'C', 'D', 'E'];
const LIST = ['cost', 'speed', 'sleep', 'comfort', 'connections', 'noise'];

export const more: Exercise[] = [
  {
    id: 'r3', paper: 'reading', title: 'The return of the night train', minutes: 20, source: DRAFT,
    intro: 'Read the text and answer 13 questions. This set uses question types that are not in the other readings.',
    text: [
      'For much of the twentieth century, the overnight train was an ordinary way to cross a continent. Travellers boarded after dinner, slept in narrow beds, and arrived in time for breakfast. By the early 2000s, however, many of these services had disappeared. Low-cost airlines offered the same journeys in two hours, often for less than the price of a bed, and railway companies, faced with ageing carriages, chose to close routes rather than replace them.',
      'The arithmetic of a sleeping carriage explains much of the difficulty. A daytime carriage may hold eighty passengers and make several trips a day, so that each seat is sold many times. A sleeping carriage holds perhaps forty and is used once in twenty-four hours. It also needs staff through the night, clean sheets and, in many cases, permission to cross several national networks, each of which charges for the use of its tracks.',
      'Despite this, a number of operators have begun to reopen overnight routes. Environmental concern is the reason most often given in newspapers, yet passenger surveys suggest a more practical explanation. Travellers say that they value arriving in the centre of a city early in the morning, without the cost of a hotel or the journey from a distant airport. The lower emissions are welcome, but few would accept a much higher fare for that reason alone.',
      'Whether the revival can last is less certain. New carriages take years to order and build, and the old ones now in use break down frequently. Much night-time track work is done precisely when these trains need to run. It would be a mistake, in my view, to expect overnight trains to replace flying. Their natural place is on journeys of between eight and twelve hours, where they can compete on convenience instead of price.',
      'Governments could help at modest cost. Reducing the charge for using tracks at night, when most lines are quiet, would remove one of the largest expenses. A single booking system would help even more: at present, a passenger who needs three trains in three countries may have to buy three tickets, and has little protection if the first train is late.',
    ],
    questions: [
      { type: 'Matching information', skill: 'reading.main-idea', q: 'Which paragraph compares how often two kinds of carriage can earn money?', options: PARA, answer: ['B'], why: 'Paragraph B compares seats sold many times with beds used once a day.' },
      { type: 'Matching information', skill: 'reading.main-idea', q: 'Which paragraph suggests a change that would make tickets easier to buy?', options: PARA, answer: ['E'], why: 'Paragraph E proposes a single booking system.' },
      { type: 'Matching information', skill: 'reading.main-idea', q: 'Which paragraph describes how overnight travel used to be a normal choice?', options: PARA, answer: ['A'], why: 'Paragraph A begins with overnight trains as "an ordinary way" to travel.' },
      { type: 'Yes / No / Not Given', skill: 'reading.detail', q: 'The writer believes that overnight trains will take the place of air travel.', options: YN, answer: ['No'], why: 'The writer calls this expectation "a mistake".', proof: 'It would be a mistake' },
      { type: 'Yes / No / Not Given', skill: 'reading.paraphrase', q: 'Overnight trains suit some lengths of journey better than others.', options: YN, answer: ['Yes'], why: 'The writer says that their natural place is on journeys of eight to twelve hours.', proof: 'Their natural place' },
      { type: 'Yes / No / Not Given', skill: 'reading.limits', q: 'Airlines should pay higher taxes.', options: YN, answer: ['Not Given'], why: 'The writer never mentions taxes on airlines.' },
      { type: 'Sentence endings', skill: 'reading.paraphrase', q: 'According to surveys, passengers choose night trains mainly because', options: ['they produce fewer emissions.', 'they save time and hotel costs.', 'they are cheaper than any flight.', 'they offer better food.'], answer: ['they save time and hotel costs.'], why: 'Arriving early in the centre without paying for a hotel is what passengers say they value.', proof: 'without the cost of a hotel', trap: 'they produce fewer emissions.' },
      { type: 'Sentence endings', skill: 'reading.detail', q: 'Railway companies closed routes because', options: ['passengers complained about the beds.', 'they did not want to buy new carriages.', 'governments asked them to.', 'the tracks were too old.'], answer: ['they did not want to buy new carriages.'], why: 'They "chose to close routes rather than replace" the ageing carriages.', proof: 'rather than replace them' },
      { type: 'Summary with a word list', skill: 'reading.paraphrase', q: 'A sleeping carriage earns less because it is used only once a day. In the future, night trains can compete through ____ rather than price.', options: LIST, answer: ['comfort'], why: 'None of the words is in the text: "convenience" is closest in meaning to "comfort".', proof: 'compete on convenience' },
      { type: 'Summary with a word list', skill: 'reading.paraphrase', q: 'A shared booking system would protect passengers who miss their ____ .', options: LIST, answer: ['connections'], why: 'A late first train means that a passenger misses the next one: a missed connection.', proof: 'little protection if the first train is late' },
      { type: 'Short answer', skill: 'reading.locate', q: 'What do the old carriages often do? (TWO WORDS from the text)', answer: ['break down'], why: 'The old carriages "break down frequently".', proof: 'break down frequently' },
      { type: 'Gap fill', skill: 'reading.locate', q: 'Track ____ is often done at night, when these trains need to run. (ONE WORD from the text)', answer: ['work'], why: 'The text says "night-time track work".', proof: 'night-time track work' },
      { type: 'Multiple choice', skill: 'reading.detail', q: 'What does the writer say about the charge for using tracks?', options: ['It should be lower at night', 'It is the same in every country', 'It should pay for new carriages'], answer: ['It should be lower at night'], why: 'Reducing it at night "would remove one of the largest expenses".', proof: 'Reducing the charge' },
    ],
  },
  {
    id: 'l3', paper: 'listening', title: 'A lecture about city bees', minutes: 9, source: DRAFT, voices: { A: 'Female' },
    intro: 'You will hear part of a lecture once. Complete the notes with ONE WORD AND/OR A NUMBER.',
    script: [
      ['A', 'Good afternoon. Today I want to look at bees in cities, a subject which is less simple than it first appears.'],
      ['A', 'Many people assume that the countryside is the best place for bees. In fact, large farms often grow a single crop, which flowers for perhaps two weeks. For the rest of the year, there is very little food. Cities, on the other hand, have gardens, parks and even railway lines, where something is in flower from spring until autumn.'],
      ['A', 'So researchers were not surprised to find a wide variety of wild bees in cities. What did surprise them was where. They expected the parks to have the most. Actually, it was private gardens, because gardeners grow many different plants in a small space.'],
      ['A', 'Now, keeping honey bees on rooftops has become fashionable. Companies like it, because it looks good. But there is a problem. One hive may contain fifty thousand honey bees in summer, and they compete with wild bees for the same flowers. So more hives do not always mean healthier bees.'],
      ['A', 'What should cities do, then? The first thing people suggest is planting more flowers, and that certainly helps. However, for many wild bees the greatest need is somewhere to nest. About seventy percent of wild species nest in the ground, so they need bare soil, not perfect grass.'],
      ['A', 'Finally, a cheap measure that works. Several councils now cut the grass at the roadside only twice a year, instead of every month. It saves money, and it lets wild plants flower. For next week, please read chapter six, not chapter five as it says on your sheet.'],
    ],
    questions: [
      { type: 'Note completion', skill: 'listening.predict', q: 'Large farms often grow only one ____ .', answer: ['crop'], why: '"Large farms often grow a single crop."' },
      { type: 'Note completion', skill: 'listening.change', q: 'The greatest variety of wild bees was found in private ____ .', answer: ['gardens'], trap: 'parks', why: 'Researchers expected parks, but "actually, it was private gardens".' },
      { type: 'Note completion', skill: 'listening.detail', q: 'In summer, one hive may hold ____ honey bees.', answer: ['50,000', '50000', '50 000', 'fifty thousand'], why: '"Fifty thousand honey bees in summer."' },
      { type: 'Note completion', skill: 'listening.predict', q: 'Honey bees and wild bees compete for the same ____ .', answer: ['flowers'], why: 'They compete "for the same flowers".' },
      { type: 'Multiple choice', skill: 'listening.change', q: 'What do many wild bees need most?', options: ['More flowers', 'Places to nest', 'More hives'], answer: ['Places to nest'], trap: 'More flowers', why: 'Flowers help, "however, the greatest need is somewhere to nest".' },
      { type: 'Note completion', skill: 'listening.detail', q: 'About ____ % of wild species nest in the ground.', answer: ['70', 'seventy'], why: '"About seventy percent."' },
      { type: 'Note completion', skill: 'listening.detail', q: 'Councils now cut roadside grass ____ a year.', answer: ['twice', '2 times', 'two times'], trap: 'every month', why: '"Only twice a year, instead of every month."' },
      { type: 'Note completion', skill: 'listening.change', q: 'Reading for next week: chapter ____', answer: ['6', 'six'], trap: '5', why: 'Chapter five on the sheet is wrong.' },
    ],
  },
];
