import { el } from '../core/utils.js';
import colors, { colorspell } from './colors.js';
import numbers, { numspell } from './numbers.js';
import days, { dayspell } from './days.js';
import vocab from './vocab.js';
import { sentrans, sentbuild, cloze } from './sentences.js';

// Same topics, in the same order, as the teacher's focus sheet for the 20/12 test
export const EXAM_PLAN = [
  { mode: colors, n: 2, title: 'צבעים – פירוש בעברית' },
  { mode: colorspell, n: 1, title: 'צבעים – כתיבה באנגלית' },
  { mode: numbers, n: 2, title: 'מספרים – פירוש בעברית' },
  { mode: numspell, n: 1, title: 'מספרים – כתיבה באנגלית' },
  { mode: days, n: 2, title: 'ימי השבוע – פירוש בעברית' },
  { mode: dayspell, n: 1, title: 'ימי השבוע – כתיבה באנגלית' },
  { mode: vocab, n: 4, title: 'אוצר מילים – מה הפירוש?' },
  { mode: sentrans, n: 3, title: 'תרגמו את המשפט מאנגלית לעברית' },
  { mode: sentbuild, n: 2, title: 'כתבו משפט ממאגר המילים' },
  { mode: cloze, n: 2, title: 'בחרו מילה מתאימה להשלמת המשפט' },
];
export const EXAM_LENGTH = EXAM_PLAN.reduce((s, p) => s + p.n, 0);

export default {
  id: 'exam', title: 'מבחן ניסיון', desc: 'כל סוגי השאלות של המבחן ב-20/12', icon: '📝', kind: 'questions', count: EXAM_LENGTH,
  create(level, api) {
    const sections = EXAM_PLAN.map((p, i) => ({ ...p, index: i + 1, gen: p.mode.create(level, api) }));
    const queue = sections.flatMap((s) => Array.from({ length: s.n }, () => s));
    let i = 0;
    return {
      next() {
        const s = queue[i++ % queue.length];
        const q = s.gen.next();
        return {
          render(container) {
            container.append(el('div.exam-section', {}, el('span.exam-num', {}, String(s.index)), el('span', {}, s.title)));
            q.render(container);
          },
        };
      },
    };
  },
};
