import { COLORS, DAYS, NUMBER_WORDS } from './words.js';

// Sentences use only words from the focus sheet plus basic glue words (I, my, a, the, is, on, in, to, and).
// `trap` = a Hebrew sentence that is almost right (tests real reading). `alt` = other correct word orders.
const F = (id, en, he, trap, extra = {}) => ({ id, group: id, en, he, trap, ...extra });

const FIXED = [
  F('need-eraser', 'I need an eraser.', 'אני צריך מחק.', 'אני רוצה מחק.'),
  F('want-lunch', 'I want lunch.', 'אני רוצה ארוחת צהריים.', 'אני צריך ארוחת צהריים.'),
  F('have-eraser-q', 'Do you have an eraser?', 'האם יש לך מחק?', 'אין לי מחק.'),
  F('no-homework-fri', "I don't have homework on Friday.", 'אין לי שיעורי בית ביום שישי.', 'יש לי שיעורי בית ביום שישי.'),
  F('sister-brother', 'I have a sister and a brother.', 'יש לי אחות ואח.', 'אין לי אחות ואח.', { alt: ['I have a brother and a sister.'] }),
  F('learn-math', 'I learn math.', 'אני לומד מתמטיקה.', 'אני לומד אומנות.'),
  F('write-address', 'I write my address.', 'אני כותב את הכתובת שלי.', 'אני כותב את המספר שלי.'),
  F('meet-family-sat', 'I meet my family on Saturday.', 'אני פוגש את המשפחה שלי ביום שבת.', 'אני פוגש את המשפחה שלי ביום שישי.'),
  F('fav-lesson-art', 'My favorite lesson is art.', 'השיעור האהוב עליי הוא אומנות.', 'השיעור האהוב עליי הוא מתמטיקה.'),
  F('nice-town', 'I live in a nice town.', 'אני גר בעיר נחמדה.', 'אני רוצה עיר נחמדה.'),
  F('grade-four', 'I am in grade four.', "אני בכיתה ד'.", 'אני בן ארבע.'),
  F('want-fly', 'I want to fly.', 'אני רוצה לעוף.', 'אני רוצה ללמוד.'),
  F('week-seven', 'A week has seven days.', 'בשבוע יש שבעה ימים.', 'בשבוע יש שישה ימים.'),
  F('how-old', 'How old are you?', 'בן כמה אתה?', 'איפה אתה גר?'),
  F('have-sister-q', 'Do you have a sister?', 'האם יש לך אחות?', 'יש לי אחות.'),
  F('two-brothers', 'I have two brothers.', 'יש לי שני אחים.', 'יש לי שתי אחיות.'),
  F('meet-you', 'I want to meet you.', 'אני רוצה לפגוש אותך.', 'אני רוצה לכתוב לך.'),
  F('your-address', 'What is your address?', 'מה הכתובת שלך?', 'מה המספר שלך?'),
  F('need-learn', 'I need to learn.', 'אני צריך ללמוד.', 'אני רוצה לעוף.'),
  F('family-nice', 'My family is nice.', 'המשפחה שלי נחמדה.', 'העיר שלי נחמדה.'),
  F('nice-family', 'I have a nice family.', 'יש לי משפחה נחמדה.', 'יש לי עיר נחמדה.'),
  F('live-town', 'I live in a town.', 'אני גר בעיר.', 'אני לומד בעיר.'),
  F('math-art-mon', 'I have math and art on Monday.', 'יש לי מתמטיקה ואומנות ביום שני.', 'יש לי מתמטיקה ואומנות ביום ראשון.', { alt: ['I have art and math on Monday.'] }),
  F('homework-q', 'Do you have homework?', 'האם יש לך שיעורי בית?', 'יש לי שיעורי בית.'),
  F('brother-grade', 'My brother is in grade six.', "האח שלי בכיתה ו'.", "האחות שלי בכיתה ו'."),
  F('pink-eraser', 'I need a pink eraser.', 'אני צריך מחק ורוד.', 'אני צריך מחק כחול.'),
];

const LESSONS = [
  { en: 'math', he: 'מתמטיקה' },
  { en: 'art', he: 'אומנות' },
  { en: 'homework', he: 'שיעורי בית' },
];

// Template variants: the near-miss distractors are the same sentence with another color / day / number
const TEMPLATED = [
  ...COLORS.map((c) => ({ group: 'fav-color', key: c.en, en: `My favorite color is ${c.en}.`, he: `הצבע האהוב עליי הוא ${c.he}.` })),
  ...COLORS.map((c) => ({ group: 'eraser-color', key: c.en, en: `My eraser is ${c.en}.`, he: `המחק שלי ${c.he}.` })),
  ...DAYS.flatMap((d) => LESSONS.map((l) => ({ group: `lesson-day-${l.en}`, key: d.en, en: `I have ${l.en} on ${d.en}.`, he: `יש לי ${l.he} ב${d.he}.` }))),
  ...DAYS.map((d) => ({ group: 'fav-day', key: d.en, en: `My favorite day is ${d.en}.`, he: `היום האהוב עליי הוא ${d.he}.` })),
  ...NUMBER_WORDS.map((n) => ({ group: 'fav-number', key: n.en, en: `My favorite number is ${n.en}.`, he: `המספר האהוב עליי הוא ${n.he}.` })),
  ...NUMBER_WORDS.filter((n) => n.digit >= 7).map((n) => ({ group: 'age', key: n.en, en: `I am ${n.en}.`, he: `אני בן ${n.he}.` })),
].map((s) => ({ ...s, id: `${s.group}:${s.key}` }));

export const SENTENCES = [...FIXED, ...TEMPLATED];
export const SENTENCE_GROUPS = [...new Set(SENTENCES.map((s) => s.group))];

// Word tokens without the final punctuation mark: "I need an eraser." -> ["I","need","an","eraser"]
export const tokensOf = (en) => en.replace(/[.?!]$/, '').split(' ');
export const endMark = (en) => (/[.?!]$/.test(en) ? en.at(-1) : '');
export const wordCount = (s) => tokensOf(s.en).length;

// Fill in the blank: exactly one option fits the sentence (the others are from other topics)
const Z = (en, answer, options, he) => ({ en, answer, options, he });
export const CLOZE = [
  Z('I ___ an eraser.', 'need', ['need', 'Monday', 'blue'], 'אני צריך מחק.'),
  Z('I have math on ___.', 'Sunday', ['Sunday', 'eraser', 'write'], 'יש לי מתמטיקה ביום ראשון.'),
  Z('My favorite ___ is blue.', 'color', ['color', 'learn', 'eleven'], 'הצבע האהוב עליי הוא כחול.'),
  Z('How ___ are you?', 'old', ['old', 'Friday', 'homework'], 'בן כמה אתה?'),
  Z('I ___ in a nice town.', 'live', ['live', 'lesson', 'red'], 'אני גר בעיר נחמדה.'),
  Z('Do you ___ a brother?', 'have', ['have', 'eight', 'town'], 'האם יש לך אח?'),
  Z('I have a sister and a ___.', 'brother', ['brother', 'learn', 'write'], 'יש לי אחות ואח.'),
  Z("I don't have ___ on Friday.", 'homework', ['homework', 'fly', 'nice'], 'אין לי שיעורי בית ביום שישי.'),
  Z('A week has ___ days.', 'seven', ['seven', 'Sunday', 'art'], 'בשבוע יש שבעה ימים.'),
  Z('I ___ math.', 'learn', ['learn', 'town', 'ten'], 'אני לומד מתמטיקה.'),
  Z('I want ___.', 'lunch', ['lunch', 'write', 'need'], 'אני רוצה ארוחת צהריים.'),
  Z('Superman can ___.', 'fly', ['fly', 'lunch', 'address'], 'סופרמן יכול לעוף.'),
  Z('I ___ my address.', 'write', ['write', 'family', 'pink'], 'אני כותב את הכתובת שלי.'),
  Z('My ___ is nice.', 'family', ['family', 'learn', 'need'], 'המשפחה שלי נחמדה.'),
  Z('I am in ___ four.', 'grade', ['grade', 'write', 'yellow'], "אני בכיתה ד'."),
  Z('I live in a nice ___.', 'town', ['town', 'learn', 'nine'], 'אני גר בעיר נחמדה.'),
  Z('Red, blue and ___ are colors.', 'green', ['green', 'Friday', 'family'], 'אדום, כחול וירוק הם צבעים.'),
  Z('Five, six, ___, eight.', 'seven', ['seven', 'gray', 'meet'], 'חמש, שש, שבע, שמונה.'),
  Z('Monday, Tuesday, ___.', 'Wednesday', ['Wednesday', 'eleven', 'eraser'], 'יום שני, יום שלישי, יום רביעי.'),
  Z('I ___ to meet my family.', 'want', ['want', 'lunch', 'orange'], 'אני רוצה לפגוש את המשפחה שלי.'),
  Z('My favorite lesson is ___.', 'art', ['art', 'need', 'write'], 'השיעור האהוב עליי הוא אומנות.'),
  Z('___ you have an eraser?', 'Do', ['Do', 'Red', 'Six'], 'האם יש לך מחק?'),
  Z('I ___ have homework.', "don't", ["don't", 'nice', 'Thursday'], 'אין לי שיעורי בית.'),
  Z('What is your ___?', 'address', ['address', 'fly', 'white'], 'מה הכתובת שלך?'),
  Z('I ___ my sister on Saturday.', 'meet', ['meet', 'lunch', 'eleven'], 'אני פוגש את אחותי ביום שבת.'),
  Z('Math is my favorite ___.', 'lesson', ['lesson', 'fly', 'nine'], 'מתמטיקה היא השיעור האהוב עליי.'),
  Z('I have ___ on Wednesday.', 'homework', ['homework', 'write', 'nice'], 'יש לי שיעורי בית ביום רביעי.'),
  Z('My eraser is ___.', 'pink', ['pink', 'Friday', 'learn'], 'המחק שלי ורוד.'),
  Z('There are seven days in a ___.', 'week', ['week', 'blue', 'write'], 'יש שבעה ימים בשבוע.'),
  Z('Ten, eleven, ___.', 'twelve', ['twelve', 'Tuesday', 'brown'], 'עשר, אחת-עשרה, שתים-עשרה.'),
  Z('Saturday, Sunday, ___.', 'Monday', ['Monday', 'purple', 'three'], 'יום שבת, יום ראשון, יום שני.'),
  Z('Black and ___ are colors.', 'white', ['white', 'Thursday', 'homework'], 'שחור ולבן הם צבעים.'),
];
