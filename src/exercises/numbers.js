import { el, shuffle, pick, pickMany } from '../core/utils.js';
import { NUMBER_WORDS } from '../data/words.js';
import { choiceGrid, prompt, pickFresh, heChoice, heCard, enCard, speakButton } from './common.js';
import { makeSpellMode } from './writing.js';

const COUNT_EMOJI = ['⭐', '🎈', '🍕', '🚀', '⚽', '🐱', '🍩', '💎', '🎮'];
const digitChoice = (w) => `<span class="digit-choice">${w.digit}</span>`;
const wordChoice = (w) => `<span class="en">${w.en}</span>`;

// Neighbouring numbers make better distractors (six / seven)
function wrongNumbers(target, count) {
  const near = NUMBER_WORDS.filter((w) => w !== target && Math.abs(w.digit - target.digit) <= 3);
  const far = NUMBER_WORDS.filter((w) => w !== target && !near.includes(w));
  return [...pickMany(near, count), ...pickMany(far, count)].slice(0, count);
}

const TYPES = {
  1: ['hear', 'toWord', 'toDigit', 'he2en', 'en2he'],
  2: ['hear', 'toWord', 'toDigit', 'count', 'he2en', 'en2he'],
  3: ['hear', 'toWord', 'count', 'he2en', 'en2he'],
};

export default {
  id: 'numbers', title: 'מספרים 1-12', desc: 'שומעים, קוראים ומבינים מספרים', icon: '🔟', kind: 'questions',
  create(level, api) {
    const used = new Set();
    return {
      next() {
        const target = pickFresh(NUMBER_WORDS, used);
        const type = pick(TYPES[level]);
        const items = shuffle([target, ...wrongNumbers(target, level === 1 ? 2 : 3)]);
        const answer = (ok) => api.answer(ok, { word: target.en, text: `${target.digit} = ${target.en} = ${target.he}` });
        const onPick = (w, ok) => { api.speak(target.en); answer(ok); };
        const say = () => api.speak(target.en);
        return {
          render(container) {
            if (type === 'hear') {
              container.append(
                prompt('איזה מספר שמעתם?'),
                el('button.listen.huge', { type: 'button', 'aria-label': 'השמע שוב', onclick: say }, '🔊'),
                choiceGrid(items, { render: digitChoice, cols: items.length, cls: 'digits', correct: (w) => w === target, onPick: (w, ok) => answer(ok) }),
              );
              setTimeout(say, 300);
            } else if (type === 'toWord') {
              container.append(
                prompt('איך כותבים את המספר באנגלית?'),
                el('div.media-card', {}, el('span.media.lg.digit', {}, String(target.digit))),
                choiceGrid(items, { render: wordChoice, cols: 2, correct: (w) => w === target, onPick }),
              );
            } else if (type === 'toDigit') {
              container.append(
                prompt('איזה מספר כתוב כאן?'),
                enCard(target.en),
                choiceGrid(items, { render: digitChoice, cols: items.length, cls: 'digits', correct: (w) => w === target, onPick }),
              );
            } else if (type === 'count') {
              const emoji = pick(COUNT_EMOJI);
              container.append(
                prompt('כמה יש? בחרו את המילה'),
                el('div.count-box', { 'aria-label': `${target.digit} פריטים` }, ...Array.from({ length: target.digit }, (_, i) => el('span', { style: `--i:${i}` }, emoji))),
                choiceGrid(items, { render: wordChoice, cols: 2, correct: (w) => w === target, onPick }),
              );
            } else if (type === 'he2en') {
              container.append(
                prompt('איך כותבים באנגלית?'),
                heCard(target.he),
                choiceGrid(items, { render: wordChoice, cols: 2, correct: (w) => w === target, onPick }),
              );
            } else {
              container.append(
                prompt('מה הפירוש בעברית?'),
                enCard(target.en),
                speakButton(say, 'שמע'),
                choiceGrid(items, { render: heChoice, cols: 2, correct: (w) => w === target, onPick: (w, ok) => answer(ok) }),
              );
            }
          },
        };
      },
    };
  },
};

export const numspell = makeSpellMode({ id: 'numspell', title: 'כותבים מספרים', desc: 'רואים מספר וכותבים אותו באנגלית', icon: '✏️', pool: NUMBER_WORDS });
