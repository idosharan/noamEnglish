import { el, shuffle, pick } from '../core/utils.js';
import { VOCAB, label, spoken } from '../data/words.js';
import { choiceGrid, heChoice, wordChoice, prompt, pickFresh, distractorsFor, confusable, heCard, speakButton } from './common.js';

const TYPES = { 1: ['en2he'], 2: ['en2he', 'en2he', 'hear2he'], 3: ['en2he', 'hear2he', 'he2en'] };

// Green table: the test asks only for the meaning in Hebrew
export default {
  id: 'vocab', title: 'מה הפירוש?', desc: 'מילה באנגלית ← פירוש בעברית', icon: '📗', kind: 'questions',
  create(level, api) {
    const used = new Set();
    return {
      next() {
        const target = pickFresh(VOCAB, used);
        const type = pick(TYPES[level]);
        const items = shuffle([target, ...distractorsFor(target, VOCAB, level === 1 ? 2 : 3)]);
        const correct = (w) => w.en === target.en;
        const say = () => api.speak(spoken(target));
        const done = (ok) => api.answer(ok, { word: target.en, text: `${label(target)} = ${target.he}` });
        return {
          render(container) {
            if (type === 'he2en') {
              container.append(
                prompt('איזו מילה באנגלית מתאימה?'),
                heCard(target.he),
                choiceGrid(items, { render: wordChoice, cols: 1, cls: 'stack', correct, onPick: (w, ok) => { say(); done(ok); } }),
              );
              return;
            }
            const hear = type === 'hear2he';
            container.append(...[
              prompt(hear ? 'הקשיבו – מה הפירוש?' : 'מה הפירוש בעברית?'),
              hear ? el('button.listen.huge', { type: 'button', 'aria-label': 'השמע שוב', onclick: say }, '🔊') : null,
              hear ? null : el('div.vocab-card', {},
                level === 1 && target.emoji ? el('span.vocab-emoji', { 'aria-hidden': 'true' }, target.emoji) : null,
                el('span.en', {}, label(target)),
              ),
              hear ? null : speakButton(say, 'שמע'),
              choiceGrid(items, { render: heChoice, cols: 2, correct, onPick: (w, ok) => done(ok) }),
            ].filter(Boolean));
            setTimeout(say, 250);
          },
        };
      },
    };
  },
};

// Memory game: match each English card with its Hebrew meaning
export const memory = {
  id: 'memory', title: 'משחק הזיכרון', desc: 'הופכים קלפים ומתאימים אנגלית לעברית', icon: '🃏', kind: 'questions', count: 3,
  create(level, api) {
    const pairs = level + 3;
    return {
      next() {
        const words = [];
        for (const w of shuffle(VOCAB)) {
          if (words.length >= pairs) break;
          if (!words.some((o) => confusable(o, w))) words.push(w);
        }
        const cards = shuffle(words.flatMap((w) => [{ w, side: 'en' }, { w, side: 'he' }]));
        return {
          render(container) {
            let open = [];
            let matched = 0;
            let moves = 0;
            let busy = false;
            const movesEl = el('span.num', {}, '0');
            const grid = el('div.memory-grid', { style: `--n:${cards.length}` });
            cards.forEach((c, i) => {
              const b = el('button.mem-card', { type: 'button', 'aria-label': `קלף ${i + 1}`, style: `--i:${i}` },
                el('span.mem-inner', {},
                  el('span.mem-back', { 'aria-hidden': 'true' }, '❔'),
                  el(c.side === 'en' ? 'span.mem-face.en' : 'span.mem-face.he', {}, c.side === 'en' ? label(c.w) : c.w.he),
                ),
              );
              b._c = c;
              b.addEventListener('click', () => {
                if (busy || b.classList.contains('flipped')) return;
                b.classList.add('flipped');
                b.setAttribute('aria-label', c.side === 'en' ? label(c.w) : c.w.he);
                api.sfx('flip');
                if (c.side === 'en') api.speak(spoken(c.w));
                open.push(b);
                if (open.length < 2) return;
                moves++;
                movesEl.textContent = String(moves);
                const [a, z] = open;
                open = [];
                if (a._c.w === z._c.w) {
                  a.classList.add('matched'); z.classList.add('matched');
                  a.disabled = true; z.disabled = true;
                  api.sfx('coin');
                  matched++;
                  if (matched === pairs) {
                    const ok = moves <= pairs * 2;
                    api.answer(ok, { text: ok ? `זיכרון של אלופים! ${moves} מהלכים 🧠` : `סיימת ב-${moves} מהלכים – נסו בפחות!` });
                  }
                } else {
                  busy = true;
                  setTimeout(() => {
                    a.classList.remove('flipped'); z.classList.remove('flipped');
                    a.setAttribute('aria-label', 'קלף'); z.setAttribute('aria-label', 'קלף');
                    busy = false;
                  }, 850);
                }
              });
              grid.append(b);
            });
            container.append(
              prompt('מצאו את הזוגות', 'כל מילה באנגלית + הפירוש שלה בעברית'),
              el('div.mem-stats', {}, '🔄 מהלכים: ', movesEl),
              grid,
            );
          },
        };
      },
    };
  },
};
