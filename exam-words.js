// TOEFL and IELTS words shared by all the typing games. One line each: word | picture | meaning | natural phrase | sentence
// Games type the words first, then the phrases, then the sentences. The teacher explains them and checks them after a round.
import { teach, warm } from './typing-teacher.js';
const B1 = `achieve|🏆|To reach a goal by working hard.|achieve a goal|many students achieve their goals with practice
benefit|👍|A good result or a help.|a health benefit|regular exercise has a clear health benefit
create|🎨|To make something new.|create new jobs|new factories create jobs for local people
data|📊|Facts and numbers used to learn something.|collect data|scientists collect data before they decide
effect|💥|A change caused by something.|a positive effect|sleep has a positive effect on memory
factor|🧩|One of the things that cause a result.|a key factor|cost is a key factor in this choice
goal|🎯|Something you want to do or reach.|set a clear goal|set a clear goal before you begin to study
habit|🔁|Something you do often, without thinking.|a daily habit|reading is a useful daily habit
identify|🔍|To find out and say what something is.|identify the problem|first we must identify the main problem
journey|🧳|A trip from one place to another.|a long journey|the journey to work takes an hour by bus
knowledge|🧠|What you know and understand.|gain knowledge|students gain knowledge by asking questions
lecture|🧑‍🏫|A talk that teaches a class.|attend a lecture|over fifty students attend the lecture
major|⭐|Very large or important.|a major problem|traffic is a major problem in big cities
notice|👀|To see or become aware of something.|notice a change|visitors soon notice a change in the weather
opinion|💬|What a person thinks about something.|in my opinion|in my opinion museums should be free
process|⚙️|A set of steps that leads to a result.|a slow process|learning a language is a slow process
require|📋|To need something.|require more time|difficult tasks require more time and care
source|📰|Where something comes from.|a reliable source|use a reliable source in your essay
topic|🏷️|The subject you talk or write about.|a common topic|education is a common topic in the exam
urban|🏙️|About cities and towns.|urban areas|most people now live in urban areas
volunteer|🤝|A person who works without pay.|a young volunteer|every volunteer helped to clean the beach
wildlife|🦌|Animals and plants that live in nature.|protect wildlife|national parks protect wildlife from harm
increase|📈|To become larger, or to make larger.|a sharp increase|prices often increase during the holidays
profit|💰|The money left after you pay the costs.|make a profit|the shop made a profit in its first year
demand|🛒|How much people want to buy something.|meet the demand|farmers grew more rice to meet the demand
supply|📦|An amount that is ready to use.|a steady supply|every town needs a steady supply of water
budget|🧾|A plan for how to spend money.|a small budget|they planned the trip on a small budget
afford|💳|To have enough money for something.|afford the rent|young people cannot always afford the rent
export|🚢|To sell goods to another country.|export goods|many countries export goods by sea
limit|🚫|The most that is allowed.|a time limit|the writing task has a strict time limit`;
const B2 = `abundant|🌾|More than enough.|abundant rainfall|crops grow well with abundant rainfall
accurate|✅|Correct in every detail.|accurate results|careful tests give more accurate results
adapt|🦎|To change to fit a new situation.|adapt to change|animals must adapt to change to survive
climate|🌡️|The usual weather of a place.|a dry climate|few plants grow well in a dry climate
conclude|🏁|To decide after thinking about the facts.|we can conclude|the authors conclude that sleep helps learning
contrast|🌓|A clear difference between two things.|in contrast|in contrast the north has very cold winters
decline|📉|To become smaller or weaker.|a steady decline|bird numbers decline when forests are cut down
efficient|⏱️|Working well without wasting time or energy.|an efficient system|trains are an efficient way to travel
emerge|🌱|To appear or become known.|new ideas emerge|new ideas often emerge from simple questions
evidence|🔎|Facts that show something is true.|strong evidence|there is strong evidence to support this view
expand|🎈|To become bigger.|expand rapidly|cities expand rapidly when industry grows
flexible|🤸|Able to change easily.|flexible hours|parents often prefer flexible working hours
generate|⚡|To produce something.|generate power|wind farms generate power without smoke
habitat|🌳|The natural home of a plant or animal.|a natural habitat|the forest is a natural habitat for bears
impact|☄️|A strong effect.|a lasting impact|teachers have a lasting impact on children
justify|⚖️|To give a good reason for something.|justify the cost|the results justify the cost of the project
maintain|🔧|To keep something in good condition.|maintain a balance|workers need to maintain a healthy balance
negative|➖|Bad or harmful.|a negative effect|noise can have a negative effect on learning
obtain|🎟️|To get something.|obtain permission|you must obtain permission to use the photo
participate|🙋|To take part in something.|participate in class|good students participate in class every day
predict|🔮|To say what will happen.|predict the weather|satellites help us predict the weather
significant|❗|Large or important enough to notice.|a significant change|the survey shows a significant change
theory|💡|An idea that explains facts.|test a theory|the experiment was designed to test a theory
trend|📈|The way things are changing over time.|a growing trend|working from home is a growing trend
widespread|🌐|Found in many places.|widespread use|the widespread use of phones has changed us
invest|🏦|To spend money now to gain more later.|invest in education|governments should invest in education
overcome|🧗|To succeed in dealing with a problem.|overcome a fear|practice helps us overcome a fear of speaking
unique|❄️|Unlike anything else.|a unique culture|the island has a unique culture and language
yield|🌽|To produce a result or a crop.|yield good results|small changes can yield good results
link|🔗|A connection between two things.|a close link|there is a close link between diet and health`;
const B3 = `advocate|📣|To support an idea in public.|advocate for change|doctors advocate for healthier school meals
ambiguous|❓|Having more than one possible meaning.|an ambiguous answer|the question was ambiguous and hard to answer
comprehensive|📚|Including everything that is needed.|a comprehensive guide|the book is a comprehensive guide to history
crucial|🔑|Extremely important.|a crucial role|bees play a crucial role in farming
deteriorate|🏚️|To become worse.|begin to deteriorate|old buildings deteriorate without regular care
diminish|🔽|To become less.|diminish over time|the pain will diminish over time
distinguish|👯|To see the difference between things.|distinguish the two|it is hard to distinguish fact from opinion
elaborate|🗣️|To explain with more detail.|elaborate on a point|speakers should elaborate on each main point
facilitate|🛠️|To make something easier.|facilitate learning|good tools facilitate learning in the classroom
fluctuate|〰️|To go up and down often.|prices fluctuate|oil prices fluctuate throughout the year
fundamental|🧱|Basic and very important.|a fundamental right|education is a fundamental right for every child
hypothesis|🧪|An idea that has not been proved yet.|test a hypothesis|researchers test a hypothesis with experiments
inevitable|🌅|Certain to happen.|an inevitable result|some mistakes are inevitable when you learn
infrastructure|🛣️|Roads, power and other basic systems.|modern infrastructure|the city needs better infrastructure for buses
innovative|🚀|New and clever.|an innovative idea|the team found an innovative way to save water
notion|💭|An idea or belief.|reject the notion|some experts reject the notion of perfect memory
obsolete|📼|No longer used because something newer exists.|become obsolete|many machines become obsolete within ten years
phenomenon|🌌|Something that happens and can be studied.|a natural phenomenon|a rainbow is a natural phenomenon
prevalent|🦠|Very common in a place or time.|a prevalent view|the disease is more prevalent in warm countries
reluctant|😬|Not willing to do something.|reluctant to change|some people are reluctant to change their habits
substantial|🐘|Large in size or amount.|a substantial amount|the project needs a substantial amount of money
sustainable|♻️|Able to continue without harming nature.|sustainable energy|solar power is a sustainable form of energy
tentative|🤔|Not certain or final.|a tentative plan|we made a tentative plan to meet in june
undergo|🦋|To experience a change or a treatment.|undergo a change|caterpillars undergo a complete change
versatile|🔪|Useful in many different ways.|a versatile tool|a computer is a versatile tool for learning
vulnerable|🐣|Easy to hurt or harm.|vulnerable to disease|weak plants are more vulnerable to disease
quantitative|🔢|About amounts and numbers.|quantitative research|quantitative research depends on careful counting
keen|😃|Very interested or eager.|a keen interest|she has a keen interest in ancient history
legislation|📜|Laws made by a government.|pass new legislation|the country passed legislation to reduce waste
gradual|🐢|Happening slowly, step by step.|a gradual change|the graph shows a gradual rise in sales`;
const parse = (t, band) => t.split('\n').map(l => { const [w, pic, m, phrase, sentence] = l.split('|'); return { w, pic, m, phrase, sentence, band }; });
export const BANK = [...parse(B1, 1), ...parse(B2, 2), ...parse(B3, 3)];
const byText = new Map(); for (const x of BANK) for (const t of [x.w, x.phrase, x.sentence]) byText.set(t, x);

// ---------- what this student has learned, kept on this device and shared by every game ----------
const KEY = 'examWords'; let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };
export const learned = () => BANK.filter(x => mem[x.w]);
export const mark = (w, right) => { const k = mem[w] ||= { ok: 0, miss: 0 }; if (right) { k.ok++; k.miss = Math.max(0, k.miss - 1); } else k.miss = Math.min(3, k.miss + 2); save(); };
export const weak = x => mem[x.w]?.miss > 0;
// Words answered wrongly come up more often. band can be a number or a list of numbers.
const from = (band, f) => { const l = BANK.filter(x => [].concat(band).includes(x.band)); return [...l, ...l.filter(weak), ...l.filter(weak)].map(f); };
export const words = (band = [1, 2, 3]) => from(band, x => x.w), phrases = (band = [1, 2, 3]) => from(band, x => x.phrase), sentences = (band = [1, 2, 3]) => from(band, x => x.sentence);
export const proper = s => s[0].toUpperCase() + s.slice(1) + '.';

// ---------- one round: note() every finished text, then study() at the end ----------
let round = [];
export const note = t => { const x = byText.get(t); if (x && !round.includes(x)) round.push(x); };
export const scan = text => { const t = text.toLowerCase(); for (const x of BANK) if (new RegExp('\\b' + x.w + '\\b').test(t)) note(x.w); };
export const fresh = () => { round = []; };
export function study(done, { title = 'Words from this round', sound = () => true, onVoice, max = 3, ok = true } = {}) {
  const l = round.sort(() => Math.random() - .5).sort((a, b) => (weak(b) - weak(a)) || (!!mem[a.w] - !!mem[b.w])).slice(0, max); round = [];
  if (!l.length || document.getElementById('teach')) return done();
  for (const x of l) mem[x.w] ||= { ok: 0, miss: 0 }; save();
  teach({ title, intro: ok ? 'Well done! Look at these words.' : 'Good try! Look at these words.', outro: 'Great work. Use these words when you write and speak.', sound, onVoice, done, words: l.map(x => [x.w, x.pic, x.m, proper(x.sentence)]), gaps: l.slice(0, 2).map(x => ({ w: x.w, m: x.m, s: proper(x.sentence) })), onGap: mark });
}
export const listHTML = () => { const l = learned(); return l.length ? `<p>You have met ${l.length} of ${BANK.length} exam words. Words marked "practise again" come up more often.</p><div style="display:grid;gap:12px;margin-bottom:16px">${l.map(x => `<div style="display:flex;gap:12px"><span style="font-size:32px;line-height:1.2" aria-hidden="true">${x.pic}</span><span><b>${x.w}</b>${weak(x) ? ' (practise again)' : ''}<br>${x.m}<br><i>${proper(x.sentence)}</i></span></div>`).join('')}</div>` : '<p>No words yet. Finish a round and the teacher will show you some.</p>'; };
warm().catch(() => {});
