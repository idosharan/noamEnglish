// Word bank for the grade-4 English test (Sunday 20/12/2026) — ONLY the material from the teacher's focus sheet:
// colors, numbers 1-12 and days of the week (meaning + writing in English) and the green vocabulary table (meaning only).
export const EXAM_DATE = '2026-12-20';
export const EXAM_LABEL = 'יום ראשון 20/12';

export const CATEGORIES = { colors: 'צבעים', numbers: 'מספרים', days: 'ימי השבוע', vocab: 'אוצר מילים' };

const C = (en, he, hex, level = 1, extra = {}) => ({ en, he, hex, category: 'colors', level, spell: true, ...extra });
export const COLORS = [
  C('red', 'אדום', '#ef4444'),
  C('yellow', 'צהוב', '#facc15'),
  C('blue', 'כחול', '#3b82f6'),
  C('green', 'ירוק', '#22c55e'),
  C('purple', 'סגול', '#a855f7', 2),
  C('pink', 'ורוד', '#f472b6'),
  C('brown', 'חום', '#92400e', 2),
  C('black', 'שחור', '#111111'),
  C('gray', 'אפור', '#9ca3af', 2, { alt: ['grey'] }),
  C('white', 'לבן', '#ffffff'),
  C('orange', 'כתום', '#f97316', 2),
];

const N = (digit, en, he) => ({ en, he, digit, category: 'numbers', level: digit <= 6 ? 1 : 2, spell: true });
export const NUMBER_WORDS = [
  N(1, 'one', 'אחת'), N(2, 'two', 'שתיים'), N(3, 'three', 'שלוש'), N(4, 'four', 'ארבע'),
  N(5, 'five', 'חמש'), N(6, 'six', 'שש'), N(7, 'seven', 'שבע'), N(8, 'eight', 'שמונה'),
  N(9, 'nine', 'תשע'), N(10, 'ten', 'עשר'), N(11, 'eleven', 'אחת-עשרה'), N(12, 'twelve', 'שתים-עשרה'),
];

const D = (day, en, he, short) => ({ en, he, day, short, category: 'days', level: 1, spell: true });
export const DAYS = [
  D(1, 'Sunday', 'יום ראשון', "א'"), D(2, 'Monday', 'יום שני', "ב'"), D(3, 'Tuesday', 'יום שלישי', "ג'"),
  D(4, 'Wednesday', 'יום רביעי', "ד'"), D(5, 'Thursday', 'יום חמישי', "ה'"), D(6, 'Friday', 'יום שישי', "ו'"),
  D(7, 'Saturday', 'יום שבת', "ש'"),
];

// Green table — the test asks only for the Hebrew meaning
const V = (en, he, emoji, level = 1, extra = {}) => ({ en, he, emoji, category: 'vocab', level, ...extra });
export const VOCAB = [
  V('town', 'עיר / יישוב', '🏘️'),
  V('need', 'צריך', '', 2),
  V('favorite', 'אהוב עליי', '❤️', 2),
  V('eraser', 'מחק', ''),
  V('meet', 'לפגוש', '🤝', 2),
  V('lesson', 'שיעור', '👩‍🏫'),
  V('fly', 'לעוף', '🕊️'),
  V('week', 'שבוע', '🗓️'),
  V('address', 'כתובת', '📮', 2),
  V('lunch', 'ארוחת צהריים', '🍽️'),
  V('family', 'משפחה', '👨‍👩‍👧‍👦'),
  V('grade', 'כיתה', '🏫', 2),
  V('want', 'רוצה', '', 2),
  V('math', 'מתמטיקה', '➗'),
  V('write', 'לכתוב', '✍️'),
  V('nice', 'נחמד / יפה', '😊'),
  V('art', 'אומנות', '🎨'),
  V('learn', 'ללמוד', '📚'),
  V("I don't have", 'אין לי', '🚫', 3),
  V('I have', 'יש לי', '', 3),
  V('number', 'מספר', '🔢'),
  V('sister', 'אחות', '👧'),
  V('brother', 'אח', '👦'),
  V('homework', 'שיעורי בית', '📝'),
  V('Do you have...?', 'האם יש לך?', '❓', 3, { say: 'Do you have' }),
  V('I live in...', 'אני גר ב...', '🏠', 3, { say: 'I live in' }),
  V('How old are you?', 'בן כמה אתה?', '🎂', 3),
];

export const WORDS = [...COLORS, ...NUMBER_WORDS, ...DAYS, ...VOCAB];
// Every word in the bank is exam material
export const EXAM_WORDS = WORDS;
export const SPELL_WORDS = WORDS.filter((w) => w.spell);

export const label = (w) => w.display || w.en;
export const spoken = (w) => w.say || label(w);
export const hasPicture = (w) => !!(w.emoji || w.hex);

export const byLevel = (list, level) => {
  const out = list.filter((w) => (w.level || 1) <= level);
  return out.length >= 6 ? out : list;
};

export const wordByEn = (en) => WORDS.find((w) => w.en.toLowerCase() === String(en).toLowerCase());

// Accepted spellings of a word (case-insensitive): gray / grey
export const spellingsOf = (w) => [w.en, ...(w.alt || [])].map((s) => s.toLowerCase());

export function swatchHtml(word, cls = 'media') {
  return `<span class="${cls} swatch" style="--sw:${word.hex}" role="img" aria-label="צבע"><i></i></span>`;
}

export function mediaHtml(word, cls = 'media') {
  if (word.hex) return swatchHtml(word, cls);
  if (word.digit) return `<span class="${cls} digit" role="img" aria-label="${word.digit}">${word.digit}</span>`;
  if (word.emoji) return `<span class="${cls} emoji" role="img" aria-hidden="true">${word.emoji}</span>`;
  return `<span class="${cls} word-card en">${label(word)}</span>`;
}
