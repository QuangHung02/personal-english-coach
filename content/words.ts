import fs from 'node:fs';
import type { Word } from '../src/types.ts';

// One word per line:  word | type | meaning | example with {the word} in braces
// The braces become the gap in review quizzes.
const topics: Record<string, string> = {
'Essay: giving opinions': `
I would argue that|phrase|a formal way to give your opinion|{I would argue that} public transport should be free for students.
be of the opinion that|phrase|to think or believe something (formal)|Many parents {are of the opinion that} homework is necessary.
a compelling argument|phrase|a reason that is strong and easy to believe|There is {a compelling argument} for banning cars from city centres.
be widely regarded as|phrase|most people think of it this way|Education {is widely regarded as} the key to a better life.
to a large extent|phrase|mostly, but not completely|I agree with this view {to a large extent}.
outweigh|verb|to be more important or greater than something else|The benefits of working from home {outweigh} the drawbacks.
drawback|noun|a disadvantage or negative side|The main {drawback} of online learning is the lack of social contact.
controversial|adj|causing a lot of disagreement|Animal testing remains a {controversial} issue.`,
'Essay: linking ideas': `
whereas|linker|used to compare two different facts|Older people prefer newspapers, {whereas} teenagers get news online.
nevertheless|linker|in spite of that; however|The plan is expensive. {Nevertheless}, it is worth the cost.
consequently|linker|as a result|Many factories closed. {Consequently}, unemployment rose.
furthermore|linker|also, and more importantly|Cycling is cheap. {Furthermore}, it keeps people healthy.
despite|preposition|without being affected by something (+ noun or -ing)|{Despite} earning less, she is happier in her new job.
provided that|linker|only if|Children can benefit from tablets {provided that} their use is limited.
in terms of|phrase|when we think about one particular side of something|Cities are better {in terms of} job opportunities.
this is largely because|phrase|the main reason for this is|Few people cycle here. {This is largely because} the roads are dangerous.
a case in point|phrase|a very good example of what you just said|Small actions matter. Recycling at home is {a case in point}.
thereby|linker|by doing this (+ -ing)|Firms can hire remote staff, {thereby} reducing office costs.`,
'Essay: cause, effect and solutions': `
stem from|verb|to be caused by something|Many health problems {stem from} a poor diet.
contribute to|verb|to be one of the causes of something|Cars {contribute to} air pollution in big cities.
lead to|verb|to cause a result (+ noun or -ing)|Long working hours can {lead to} stress.
give rise to|phrase|to cause something to begin (formal)|Rapid growth has {given rise to} housing shortages.
tackle|verb|to try to deal with a problem|Governments must {tackle} youth unemployment.
alleviate|verb|to make a problem less serious|New bus lanes could {alleviate} traffic congestion.
take measures to|phrase|to take official action for a purpose|Schools should {take measures to} prevent bullying.
exacerbate|verb|to make a bad situation worse|Building more roads may {exacerbate} the problem.
have a detrimental effect on|phrase|to harm something|Lack of sleep can {have a detrimental effect on} memory.
raise awareness of|phrase|to help people know about an issue|The campaign helped {raise awareness of} plastic waste.
far-reaching|adj|having a great effect on many people or things|The new law will have {far-reaching} consequences.
root cause|noun|the main, deepest reason for a problem|Poverty is often the {root cause} of crime.`,
'Task 1: describing data': `
increase dramatically|phrase|to go up very quickly and by a lot|Sales {increased dramatically} between 2010 and 2015.
decline gradually|phrase|to go down slowly|The number of smokers {declined gradually} over the period.
fluctuate|verb|to go up and down many times|Oil prices {fluctuated} throughout the decade.
remain stable|phrase|to stay at about the same level|The figure for bus use {remained stable} at 20%.
reach a peak of|phrase|to arrive at the highest point|Visitor numbers {reached a peak of} 5 million in July.
account for|verb|to form a particular part of a total|Housing {accounted for} a third of all spending.
the proportion of|phrase|the part of a whole, as a percentage|{The proportion of} women in the workforce rose to 48%.
respectively|adverb|in the same order as the things just mentioned|Spain and Italy received 40 and 35 million tourists {respectively}.
twice as many|phrase|two times the number (countable nouns)|There were {twice as many} cars as buses.
approximately|adverb|about; not exactly|{Approximately} 60% of students lived at home.
overall|adverb|used to introduce the main features|{Overall}, coal use fell while gas use rose.
overtake|verb|to become greater than another number|Online sales {overtook} shop sales in 2018.
marginally|adverb|by a very small amount|Coffee was {marginally} more popular than tea.
a marked difference|phrase|a clear, easily seen difference|There was {a marked difference} between the two age groups.`,
'Education': `
acquire knowledge|phrase|to get knowledge by learning|Children {acquire knowledge} faster through play.
tuition fees|noun|money paid to study at a school or university|High {tuition fees} discourage poorer students.
well-rounded|adj|having many different abilities|Sport and music help produce {well-rounded} students.
academic performance|noun|how well someone does in their studies|Class size can affect {academic performance}.
curriculum|noun|all the subjects taught in a school or course|Life skills should be part of the {curriculum}.
critical thinking|noun|judging ideas carefully instead of simply accepting them|Debate helps students develop {critical thinking}.
equip somebody with|phrase|to give someone the skills they need|Schools should {equip students with} practical skills.
drop out of|verb|to leave school before finishing|Some teenagers {drop out of} school to earn money.
lifelong learning|noun|continuing to learn through your whole life|{Lifelong learning} helps workers adapt to change.`,
'Environment': `
renewable energy|noun|power from sources that do not run out, such as wind|Investment in {renewable energy} has grown quickly.
carbon footprint|noun|the amount of carbon dioxide a person or activity produces|Flying less reduces your {carbon footprint}.
sustainable|adj|able to continue without harming the environment|We need more {sustainable} ways of farming.
biodiversity|noun|the variety of plants and animals in an area|Cutting down forests threatens {biodiversity}.
dispose of|verb|to throw away or get rid of something|Many factories {dispose of} waste illegally.
environmentally friendly|adj|not harmful to nature|Trains are more {environmentally friendly} than planes.
fossil fuels|noun|coal, oil and gas|Most countries still depend on {fossil fuels}.
natural habitat|noun|the place where an animal or plant normally lives|Tigers are losing their {natural habitat}.
impose a ban on|phrase|to officially stop something being allowed|Some cities have {imposed a ban on} plastic bags.
scarce|adj|not enough of it; hard to find|Clean water is becoming {scarce} in some regions.`,
'Technology and media': `
cutting-edge|adj|the newest and most advanced|The hospital uses {cutting-edge} equipment.
rely heavily on|phrase|to need something very much|Modern offices {rely heavily on} the internet.
obsolete|adj|no longer used because something newer exists|Many phones become {obsolete} within a few years.
replace|verb|to take the place of something|Robots may {replace} some factory workers.
breach of privacy|noun|an act that wrongly shares personal information|Reading a child's messages is a {breach of privacy}.
misleading|adj|making people believe something untrue|{Misleading} headlines spread quickly online.
keep pace with|phrase|to move or change as fast as something else|Laws rarely {keep pace with} technology.
streamline|verb|to make a process simpler and faster|Software can {streamline} office tasks.
instant access to|phrase|the ability to get something immediately|Smartphones give us {instant access to} information.
screen time|noun|the time spent looking at screens|Parents should limit their children's {screen time}.`,
'Work and money': `
job satisfaction|noun|the good feeling you get from your work|For many people, {job satisfaction} matters more than pay.
work-life balance|noun|a healthy division of time between work and personal life|Flexible hours improve {work-life balance}.
make ends meet|phrase|to have just enough money to live|Many families struggle to {make ends meet}.
job security|noun|knowing you are unlikely to lose your job|Public-sector jobs usually offer {job security}.
a steady income|phrase|regular money that does not change much|Freelancers do not always have {a steady income}.
afford to|verb|to have enough money to do something|Young people cannot {afford to} buy a house.
standard of living|noun|the level of comfort and money people have|Economic growth can raise the {standard of living}.
boost the economy|phrase|to help a country's economy grow|Tourism can {boost the economy} of small towns.
income inequality|noun|the gap between rich and poor people|Tax reform may reduce {income inequality}.
workforce|noun|all the people who work in a company or country|An ageing population means a smaller {workforce}.`,
'Health and lifestyle': `
sedentary lifestyle|noun|a way of life with too much sitting|A {sedentary lifestyle} increases the risk of heart disease.
life expectancy|noun|how long a person is expected to live|{Life expectancy} has risen thanks to better medicine.
prevention|noun|stopping something before it happens|{Prevention} is cheaper than treatment.
obesity|noun|the condition of being dangerously overweight|Childhood {obesity} is a growing concern.
mental well-being|noun|the state of having a healthy mind|Green spaces improve {mental well-being}.
balanced diet|noun|eating the right amounts of different foods|A {balanced diet} includes plenty of vegetables.
be prone to|phrase|to be likely to suffer from something|Tired drivers {are prone to} accidents.
medical treatment|noun|care given to a sick or injured person|Everyone should have access to {medical treatment}.
addictive|adj|making you want more and more of it|Social media can be highly {addictive}.`,
'Cities, society and crime': `
urbanisation|noun|the growth of cities as people move there|Rapid {urbanisation} puts pressure on housing.
infrastructure|noun|basic systems such as roads, power and water|Poor {infrastructure} slows economic growth.
overcrowded|adj|with too many people in one place|Trains are {overcrowded} during rush hour.
the cost of living|phrase|the money needed for food, housing and other basics|{The cost of living} is higher in the capital.
sense of community|noun|the feeling of belonging to a group|Local festivals create a {sense of community}.
commit a crime|phrase|to do something illegal|Few people {commit a crime} without a reason.
deterrent|noun|something that stops people from doing something|Heavy fines act as a {deterrent}.
rehabilitate|verb|to help a criminal return to normal life|Prisons should {rehabilitate} offenders.
ageing population|noun|a population in which more and more people are old|Japan has an {ageing population}.
cultural heritage|noun|traditions and buildings from the past that a society values|Museums protect our {cultural heritage}.
vulnerable|adj|easily hurt and needing protection|The state must support {vulnerable} people.`,
'Speaking: natural phrases': `
I'm really keen on|phrase|I like it a lot (+ noun or -ing)|{I'm really keen on} learning languages.
off the top of my head|idiom|without thinking carefully or checking|{Off the top of my head}, I'd say about ten people.
once in a blue moon|idiom|very rarely|I eat fast food {once in a blue moon}.
get the hang of|idiom|to learn how to do something|It took me a week to {get the hang of} driving.
a blessing in disguise|idiom|something that seems bad but turns out well|Losing that job was {a blessing in disguise}.
be snowed under with|idiom|to have too much work|I{'m snowed under with} assignments this month.
it depends on|phrase|used when the answer changes with the situation|{It depends on} the weather, really.
look forward to|verb|to feel happy about a future event (+ noun or -ing)|I {look forward to} meeting my friends at weekends.
come up with|verb|to think of an idea or plan|She always {comes up with} brilliant ideas.
broaden my horizons|idiom|to increase my experience and knowledge|Travelling helps me {broaden my horizons}.
strike a balance between|phrase|to give two things the right amount of attention|I try to {strike a balance between} work and family.
as far as I know|phrase|I believe this, but I am not completely sure|{As far as I know}, the park opened in 2005.
be fed up with|phrase|to be annoyed and bored by something|I{'m fed up with} the traffic in my city.
from time to time|phrase|sometimes, not often|I cook for my family {from time to time}.`,
'Better than "very", "good" and "bad"': `
crucial|adj|extremely important (better than "very important")|Sleep is {crucial} for good health.
beneficial|adj|having a good effect (better than "good")|Regular exercise is {beneficial} to everyone.
harmful|adj|causing damage (better than "bad")|Too much sugar is {harmful} to children.
a wide range of|phrase|many different (better than "a lot of")|The city offers {a wide range of} services.
considerable|adj|large enough to be important (better than "big")|The project needs a {considerable} amount of money.
rewarding|adj|giving you a good feeling (better than "nice")|Teaching is a {rewarding} career.
exhausted|adj|extremely tired (better than "very tired")|By Friday, I am usually {exhausted}.
inevitable|adj|certain to happen|Some mistakes are {inevitable} when you learn.
enhance|verb|to improve the quality of something (better than "make better")|Good lighting can {enhance} concentration.
obtain|verb|to get something, especially by effort (better than "get")|Students must {obtain} permission first.`
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const phrases: Word[] = Object.entries(topics).flatMap(([topic, t]) => t.trim().split('\n').map(l => { const [word = '', pos = '', meaning = '', example] = l.split('|'); return { id: slug(word), word, pos, meaning, example, topic }; }));

/** New Academic Word List 1.2, most frequent words first. See NAWL-LICENCE.txt. */
const known = new Set(phrases.map(w => w.word));
const academic: Word[] = fs.readFileSync(new URL('./nawl.tsv', import.meta.url), 'utf8').trim().split(/\r?\n/).map(l => { const [word = '', pos = '', meaning = ''] = l.split('\t'); return { id: 'nawl-' + slug(word), word, pos, meaning, topic: 'Academic word list' }; }).filter(w => !known.has(w.word));

export const words: Word[] = [...phrases, ...academic];
