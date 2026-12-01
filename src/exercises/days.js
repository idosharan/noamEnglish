import { el, shuffle, pick } from '../core/utils.js';
import { DAYS } from '../data/words.js';
import { choiceGrid, wordChoice, heChoice, prompt, pickFresh, distractorsFor, enCard, heCard, speakButton } from './common.js';
import { makeSpellMode } from './writing.js';

const LOOKALIKE = [['Tuesday', 'Thursday'], ['Saturday', 'Sunday'], ['Monday', 'Sunday']];
const nearDay = (target) => (w) => Math.abs(w.day - target.day) <= 1 || LOOKALIKE.some((g) => g.includes(w.en) && g.includes(target.en));
export const nextDay = (d) => DAYS[d.day % 7];
export const prevDay = (d) => DAYS[(d.day + 5) % 7];

const TYPES = { 1: ['he2en', 'en2he'], 2: ['he2en', 'en2he', 'hear', 'next'], 3: ['he2en', 'en2he', 'hear', 'next', 'prev'] };

export default {
  id: 'days', title: 'ימי השבוע', desc: 'Sunday עד Saturday – פירוש וסדר', icon: '📅', kind: 'questions',
  create(level, api) {
    const used = new Set();
    return {
      next() {
        const type = pick(TYPES[level]);
        const asked = pickFresh(DAYS, used);
        const target = type === 'next' ? nextDay(asked) : type === 'prev' ? prevDay(asked) : asked;
        const items = shuffle([target, ...distractorsFor(target, DAYS, level === 1 ? 2 : 3, { near: nearDay(target) })]);
        const correct = (w) => w.en === target.en;
        const say = () => api.speak(target.en);
        const done = (ok) => api.answer(ok, { word: target.en, text: `${target.en} = ${target.he}` });
        return {
          render(container) {
            if (type === 'he2en') {
              container.append(
                prompt('איך כותבים באנגלית?'),
                heCard(target.he),
                choiceGrid(items, { render: wordChoice, cols: 2, correct, onPick: (w, ok) => { say(); done(ok); } }),
              );
            } else if (type === 'en2he') {
              container.append(
                prompt('מה הפירוש בעברית?'),
                enCard(target.en),
                speakButton(say, 'שמע'),
                choiceGrid(items, { render: heChoice, cols: 2, correct, onPick: (w, ok) => done(ok) }),
              );
              setTimeout(say, 250);
            } else if (type === 'hear') {
              container.append(
                prompt('איזה יום שמעתם?'),
                el('button.listen.huge', { type: 'button', 'aria-label': 'השמע שוב', onclick: say }, '🔊'),
                choiceGrid(items, { render: wordChoice, cols: 2, correct, onPick: (w, ok) => done(ok) }),
              );
              setTimeout(say, 300);
            } else {
              const after = type === 'next';
              container.append(
                prompt(after ? 'איזה יום בא אחרי…' : 'איזה יום בא לפני…'),
                el('div.day-hop', {}, enCard(asked.en), el('span.hop-arrow', { 'aria-hidden': 'true' }, after ? '⏭️' : '⏮️')),
                choiceGrid(items, { render: wordChoice, cols: 2, correct, onPick: (w, ok) => { say(); api.answer(ok, { word: target.en, text: `${after ? 'אחרי' : 'לפני'} ${asked.en} בא ${target.en}` }); } }),
              );
            }
          },
        };
      },
    };
  },
};

const MISSPELLED = { Sunday: 'Sanday', Monday: 'Munday', Tuesday: 'Tusday', Wednesday: 'Wensday', Thursday: 'Thirsday', Friday: 'Fryday', Saturday: 'Saterday' };

// Mini-game: tap the days in order to build the week train
export const weektrain = {
  id: 'weektrain', title: 'רכבת השבוע', desc: 'מסדרים את ימי השבוע לפי הסדר', icon: '🚂', kind: 'questions', count: 3,
  create(level, api) {
    return {
      next() {
        const decoys = level === 3 ? shuffle(Object.entries(MISSPELLED)).slice(0, 2).map(([, bad]) => ({ en: bad, decoy: true })) : [];
        const cards = shuffle([...DAYS, ...decoys]);
        return {
          render(container) {
            let pos = 0;
            let mistakes = 0;
            const cars = DAYS.map((d, i) => el('span.train-car', { style: `--i:${i}` }, el('span.car-num', {}, String(i + 1))));
            const train = el('div.train', { dir: 'ltr' }, el('span.loco', { 'aria-hidden': 'true' }, '🚂'), ...cars);
            const deck = el('div.day-deck');
            cards.forEach((d, i) => {
              const b = el('button.day-chip', { type: 'button', style: `--i:${i}` },
                el('span.en', {}, d.en),
                level === 1 && !d.decoy ? el('small', {}, d.he) : null,
              );
              b.addEventListener('click', () => {
                if (b.disabled || pos >= 7) return;
                if (d.en === DAYS[pos].en) {
                  api.speak(d.en);
                  api.sfx('tick');
                  b.disabled = true;
                  b.classList.add('gone');
                  setTimeout(() => { b.hidden = true; }, 260);
                  const car = cars[pos];
                  car.classList.add('filled');
                  car.append(el('span.en.car-word', {}, d.en));
                  pos++;
                  if (pos === 7) {
                    train.classList.add('go');
                    const ok = mistakes === 0;
                    api.answer(ok, { text: ok ? 'הרכבת יוצאת לדרך! 🚂💨' : `הרכבת מוכנה (${mistakes} טעויות) – Sunday, Monday, Tuesday…` });
                  }
                } else {
                  mistakes++;
                  api.sfx('wrong');
                  b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
                  if (d.decoy) { b.disabled = true; b.classList.add('decoy-out'); }
                }
              });
              deck.append(b);
            });
            container.append(
              prompt('בנו את רכבת השבוע', level === 3 ? 'זהירות! יש קרונות עם שגיאות כתיב 🙈' : 'לחצו על הימים לפי הסדר – מתחילים ב-Sunday'),
              train,
              deck,
            );
          },
        };
      },
    };
  },
};

export const dayspell = makeSpellMode({ id: 'dayspell', title: 'כותבים ימים', desc: 'רואים יום בעברית וכותבים באנגלית', icon: '🗓️', pool: DAYS });
