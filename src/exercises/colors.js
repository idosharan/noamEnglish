import { el, shuffle, pick } from '../core/utils.js';
import { COLORS, swatchHtml } from '../data/words.js';
import { burst } from '../core/confetti.js';
import { choiceGrid, wordChoice, heChoice, pictureChoice, prompt, pickFresh, distractorsFor, enCard, heCard, speakButton } from './common.js';
import { makeSpellMode } from './writing.js';

const TYPES = { 1: ['swatch2en', 'en2swatch', 'he2en', 'en2he'], 2: ['swatch2en', 'en2swatch', 'he2en', 'en2he', 'hear2swatch'], 3: ['swatch2en', 'en2swatch', 'he2en', 'en2he', 'hear2swatch'] };

export default {
  id: 'colors', title: 'מה הצבע?', desc: 'צבע ← מילה באנגלית ← עברית', icon: '🎨', kind: 'questions',
  create(level, api) {
    const pool = COLORS;
    const used = new Set();
    return {
      next() {
        const target = pickFresh(pool, used);
        const type = pick(TYPES[level]);
        const swatchOpts = shuffle([target, ...distractorsFor(target, COLORS, level === 1 ? 2 : level === 2 ? 3 : 5)]);
        const wordOpts = shuffle([target, ...distractorsFor(target, COLORS, level === 1 ? 2 : 3)]);
        const correct = (w) => w.en === target.en;
        const done = (ok) => api.answer(ok, { word: target.en, text: `${target.en} = ${target.he}` });
        return {
          render(container) {
            const say = () => api.speak(target.en);
            if (type === 'swatch2en') {
              container.append(
                prompt('איך אומרים את הצבע הזה באנגלית?'),
                el('div.media-card.paint', { html: swatchHtml(target, 'media lg') }),
                choiceGrid(wordOpts, { render: wordChoice, cols: 2, correct, onPick: (w, ok) => { say(); done(ok); } }),
              );
            } else if (type === 'en2swatch' || type === 'hear2swatch') {
              const hear = type === 'hear2swatch';
              container.append(...[
                prompt(hear ? 'הקשיבו ובחרו את הצבע' : 'בחרו את הצבע הנכון'),
                hear ? el('button.listen.huge', { type: 'button', 'aria-label': 'השמע שוב', onclick: say }, '🔊') : enCard(target.en),
                hear ? null : speakButton(say, 'שמע'),
                choiceGrid(swatchOpts, { render: pictureChoice, cols: swatchOpts.length > 4 ? 3 : swatchOpts.length === 4 ? 2 : 3, cls: 'swatches', correct, onPick: (w, ok) => done(ok) }),
              ].filter(Boolean));
              setTimeout(say, 300);
            } else if (type === 'he2en') {
              container.append(
                prompt('איך כותבים באנגלית?'),
                heCard(target.he),
                choiceGrid(wordOpts, { render: wordChoice, cols: 2, correct, onPick: (w, ok) => { say(); done(ok); } }),
              );
            } else {
              container.append(
                prompt('מה הפירוש בעברית?'),
                enCard(target.en),
                speakButton(say, 'שמע'),
                choiceGrid(wordOpts, { render: heChoice, cols: 2, correct, onPick: (w, ok) => done(ok) }),
              );
              setTimeout(say, 250);
            }
          },
        };
      },
    };
  },
};

// Mini-game: floating balloons — pop the one with the right color
export const balloons = {
  id: 'balloons', title: 'פיצוץ בלונים', desc: 'קוראים או שומעים צבע ומפוצצים את הבלון', icon: '🎈', kind: 'questions', count: 8,
  create(level, api) {
    const used = new Set();
    const n = level + 3;
    return {
      next() {
        const target = pickFresh(COLORS, used);
        const items = shuffle([target, ...distractorsFor(target, COLORS, n - 1)]);
        return {
          render(container) {
            const say = () => api.speak(target.en);
            let locked = false;
            const arena = el('div.balloon-arena', { style: `--n:${n}` });
            items.forEach((c, i) => {
              const b = el('button.balloon', {
                type: 'button', 'aria-label': `בלון ${i + 1}`,
                style: `--sw:${c.hex};--d:${(i * 0.37) % 1.6}s;--t:${2.6 + (i % 3) * 0.5}s`,
              }, el('span.balloon-shine'));
              b._c = c;
              b.addEventListener('click', () => {
                if (locked) return;
                locked = true;
                const ok = c.en === target.en;
                const r = b.getBoundingClientRect();
                if (ok) {
                  b.classList.add('popped');
                  api.sfx('coin');
                  burst({ count: 36, x: r.left + r.width / 2, y: r.top + r.height / 3 });
                } else {
                  b.classList.add('wobble');
                  arena.querySelectorAll('.balloon').forEach((x) => { if (x._c.en === target.en) x.classList.add('hint-glow'); });
                }
                arena.querySelectorAll('.balloon').forEach((x) => (x.disabled = true));
                say();
                api.answer(ok, { word: target.en, text: ok ? `בום! ${target.en} = ${target.he}` : `הבלון הנכון: ${target.en} = ${target.he}` });
              });
              arena.append(b);
            });
            container.append(...[
              prompt('פוצצו את הבלון בצבע:', level === 3 ? 'הקשיבו טוב!' : ''),
              level === 3 ? el('button.listen.huge', { type: 'button', 'aria-label': 'השמע שוב', onclick: say }, '🔊') : enCard(target.en),
              level === 2 ? speakButton(say, 'שמע') : null,
              arena,
            ].filter(Boolean));
            if (level !== 2) setTimeout(say, 300);
          },
        };
      },
    };
  },
};

export const colorspell = makeSpellMode({ id: 'colorspell', title: 'כותבים צבעים', desc: 'רואים צבע בעברית וכותבים באנגלית', icon: '🖍️', pool: COLORS });
