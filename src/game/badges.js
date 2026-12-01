const perfectIn = (s, ids) => ids.some((id) => (s.stats[id]?.perfect || 0) >= 1);
const correctIn = (s, ids) => ids.reduce((sum, id) => sum + (s.stats[id]?.correct || 0), 0);
export const SPELL_MODES = ['colorspell', 'numspell', 'dayspell'];
export const PLAY_MODES = ['colors', 'balloons', 'colorspell', 'numbers', 'numspell', 'days', 'weektrain', 'dayspell', 'vocab', 'memory', 'sentrans', 'cloze', 'sentbuild', 'boss', 'exam'];

// Badge definitions. `test(state)` is pure and receives the full store state.
export const BADGES = [
  { id: 'first_round', icon: '🎬', title: 'סרטון ראשון', desc: 'סיימת סבב ראשון', test: (s) => totalRounds(s) >= 1 },
  { id: 'subs_100', icon: '💯', title: '100 סאבים', desc: 'הגעת ל-100 סאבים', test: (s) => s.subs >= 100 },
  { id: 'subs_1k', icon: '🥈', title: '1K סאבים', desc: 'הגעת ל-1,000 סאבים', test: (s) => s.subs >= 1000 },
  { id: 'subs_10k', icon: '🥇', title: '10K סאבים', desc: 'הגעת ל-10,000 סאבים', test: (s) => s.subs >= 10000 },
  { id: 'streak_3', icon: '🔥', title: '3 ימים ברצף', desc: 'תרגלת 3 ימים ברצף', test: (s) => s.streak.best >= 3 },
  { id: 'streak_7', icon: '🌋', title: 'שבוע ברצף', desc: 'תרגלת 7 ימים ברצף', test: (s) => s.streak.best >= 7 },
  { id: 'boss_first', icon: '👾', title: 'מנצח בוסים', desc: 'ניצחת את הבוס בפעם הראשונה', test: (s) => (s.stats.boss?.wins || 0) >= 1 },
  { id: 'boss_5', icon: '🐉', title: 'צייד בוסים', desc: 'ניצחת 5 בוסים', test: (s) => (s.stats.boss?.wins || 0) >= 5 },
  { id: 'perfect_colors', icon: '🌈', title: 'מלך הצבעים', desc: 'סבב מושלם בעולם הצבעים', test: (s) => perfectIn(s, ['colors', 'balloons', 'colorspell']) },
  { id: 'perfect_numbers', icon: '🔟', title: 'אלוף המספרים', desc: 'סבב מושלם במספרים', test: (s) => perfectIn(s, ['numbers', 'numspell']) },
  { id: 'perfect_days', icon: '📅', title: 'שליט השבוע', desc: 'סבב מושלם בימי השבוע', test: (s) => perfectIn(s, ['days', 'weektrain', 'dayspell']) },
  { id: 'perfect_vocab', icon: '📗', title: 'מילון מהלך', desc: 'סבב מושלם באוצר מילים', test: (s) => perfectIn(s, ['vocab', 'memory']) },
  { id: 'perfect_sentences', icon: '💬', title: 'מתרגם מקצועי', desc: 'סבב מושלם במשפטים', test: (s) => perfectIn(s, ['sentrans', 'cloze', 'sentbuild']) },
  { id: 'balloon_pop', icon: '🎈', title: 'מפוצץ בלונים', desc: '8/8 בפיצוץ בלונים', test: (s) => (s.stats.balloons?.perfect || 0) >= 1 },
  { id: 'train_master', icon: '🚂', title: 'נהג הרכבת', desc: 'רכבת שבוע בלי טעויות', test: (s) => (s.stats.weektrain?.perfect || 0) >= 1 },
  // exam has 20 questions — 18 correct is a 90
  { id: 'exam_90', icon: '🎓', title: 'מוכן למבחן!', desc: 'ציון 90+ במבחן ניסיון', test: (s) => (s.stats.exam?.best || 0) >= 18 },
  { id: 'words_50', icon: '✍️', title: 'כותב אלוף', desc: 'כתבת נכון 50 מילים באנגלית', test: (s) => correctIn(s, SPELL_MODES) >= 50 },
  { id: 'level_5', icon: '⭐', title: 'רמה 5', desc: 'הגעת לרמה 5', test: (s) => s.level >= 5 },
  { id: 'level_10', icon: '🌟', title: 'רמה 10', desc: 'הגעת לרמה 10', test: (s) => s.level >= 10 },
  { id: 'combo_6', icon: '🚀', title: 'קומבו x3', desc: '6 תשובות נכונות ברצף', test: (s) => (s.bestCombo || 0) >= 6 },
  { id: 'all_modes', icon: '🎮', title: 'שחקן כל-יכול', desc: 'שיחקת ב-12 מצבים שונים', test: (s) => PLAY_MODES.filter((id) => s.stats[id]?.rounds > 0).length >= 12 },
];

function totalRounds(s) {
  return Object.values(s.stats).reduce((sum, m) => sum + (m.rounds || 0), 0);
}

// Returns ids of badges that pass test() and are not yet in state.badges
export function evaluate(state) {
  const owned = new Set(state.badges || []);
  return BADGES.filter((b) => !owned.has(b.id) && b.test(state)).map((b) => b.id);
}

export function badgeById(id) {
  return BADGES.find((b) => b.id === id);
}
