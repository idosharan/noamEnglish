import colors, { balloons, colorspell } from './colors.js';
import numbers, { numspell } from './numbers.js';
import days, { weektrain, dayspell } from './days.js';
import vocab, { memory } from './vocab.js';
import { sentrans, sentbuild, cloze } from './sentences.js';
import boss from './boss.js';
import exam from './exam.js';

// The map: one world per topic on the teacher's focus sheet
export const WORLDS = [
  { id: 'colors', title: 'עולם הצבעים', icon: '🎨', color: 'coral', modes: [colors, balloons, colorspell] },
  { id: 'numbers', title: 'מספרים 1-12', icon: '🔢', color: 'sun', modes: [numbers, numspell] },
  { id: 'days', title: 'ימי השבוע', icon: '📅', color: 'sky', modes: [days, weektrain, dayspell] },
  { id: 'vocab', title: 'אוצר מילים', icon: '📗', color: 'lime', modes: [vocab, memory] },
  { id: 'sentences', title: 'משפטים', icon: '💬', color: 'mint', modes: [sentrans, cloze, sentbuild] },
];

export const MODES = [...WORLDS.flatMap((w) => w.modes), boss, exam];
export const QUESTIONS_PER_ROUND = 10;
export const roundLength = (mode) => mode.count || QUESTIONS_PER_ROUND;

export const modeById = (id) => MODES.find((m) => m.id === id);
export const worldOf = (id) => WORLDS.find((w) => w.modes.some((m) => m.id === id));

export const LEVEL_LABELS = { 1: 'קל', 2: 'בינוני', 3: 'קשה' };
