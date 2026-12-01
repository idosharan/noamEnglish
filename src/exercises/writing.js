import { el, shuffle } from '../core/utils.js';
import { spellingsOf, mediaHtml } from '../data/words.js';
import { prompt, pickFresh, speakButton } from './common.js';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

// Visual cue for a word: color blob, digit, or a calendar page for a day
export function cueFor(word, size = 'md') {
  if (word.day) {
    return el('div.cal-card', { 'aria-hidden': 'true' },
      el('span.cal-rings', {}, el('i'), el('i')),
      el('span.cal-top', {}, '📅'),
      el('strong.cal-day', {}, word.short),
    );
  }
  return el('div.media-card', { html: mediaHtml(word, `media ${size}`) });
}

function result(target, typed) {
  const ok = spellingsOf(target).includes(typed.toLowerCase());
  // Days must start with a capital letter in the test
  const capsTip = ok && target.day && typed[0] !== typed[0].toUpperCase() ? ' (ימי השבוע מתחילים באות גדולה!)' : '';
  return { ok, text: ok ? `${target.en} — מושלם!${capsTip}` : `כותבים: ${target.en}` };
}

export function renderTiles(container, target, api, extra) {
  const letters = [...target.en];
  const extras = shuffle([...ALPHABET].filter((c) => !letters.map((l) => l.toLowerCase()).includes(c))).slice(0, extra);
  const tiles = shuffle([...letters, ...extras]);
  const answer = [];
  let locked = false;

  const slots = el('div.spell-slots.en', { 'aria-live': 'polite' });
  const drawSlots = () => {
    slots.innerHTML = letters.map((_, i) => `<span class="slot ${answer[i] ? 'filled' : ''}">${answer[i] || ''}</span>`).join('');
  };
  drawSlots();

  const bank = el('div.tile-bank');
  const tileEls = tiles.map((ch, i) => {
    const t = el('button.letter-tile', { type: 'button', style: `--i:${i}` }, ch);
    t.addEventListener('click', () => {
      if (locked || t.disabled) return;
      answer.push(ch);
      t.disabled = true;
      t.dataset.pos = answer.length - 1;
      api.sfx('tick');
      drawSlots();
      if (answer.length === letters.length) check();
    });
    return t;
  });
  bank.append(...tileEls);

  const undo = el('button.ghost.small', { type: 'button' }, '↩ מחק אות');
  undo.addEventListener('click', () => {
    if (locked || !answer.length) return;
    answer.pop();
    const t = tileEls.find((x) => x.disabled && Number(x.dataset.pos) === answer.length);
    if (t) { t.disabled = false; delete t.dataset.pos; }
    drawSlots();
  });

  function check() {
    locked = true;
    const r = result(target, answer.join(''));
    slots.classList.add(r.ok ? 'is-correct' : 'is-wrong');
    if (!r.ok) slots.innerHTML = letters.map((ch) => `<span class="slot filled reveal">${ch}</span>`).join('');
    api.speak(target.en);
    api.answer(r.ok, { word: target.en, text: r.text });
  }

  container.append(slots, bank, undo);
}

export function renderTyping(container, target, api) {
  const form = el('form.type-form', { autocomplete: 'off' });
  const input = el('input.type-input.en', {
    type: 'text', inputmode: 'latin', autocapitalize: 'off', autocorrect: 'off', spellcheck: false,
    placeholder: '_'.repeat(target.en.length), maxlength: target.en.length + 3, 'aria-label': 'הקלדת המילה באנגלית',
  });
  const hint = el('div.type-hint', {}, `${target.en.length} אותיות · מתחילה ב-`, el('span.en', {}, target.en[0]));
  const submit = el('button.primary', { type: 'submit' }, 'בדיקה ✅');
  form.append(input, hint, submit);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const typed = input.value.trim();
    if (!typed) return;
    const r = result(target, typed);
    input.disabled = true;
    submit.disabled = true;
    input.classList.add(r.ok ? 'is-correct' : 'is-wrong');
    if (!r.ok) input.value = target.en;
    api.speak(target.en);
    api.answer(r.ok, { word: target.en, text: r.text });
  });
  container.append(form);
  setTimeout(() => input.focus(), 50);
}

// Level 1: letter tiles · level 2: tiles + decoy letters · level 3: type it
export function renderWriting(container, target, api, level) {
  if (level >= 3) renderTyping(container, target, api);
  else renderTiles(container, target, api, level === 2 ? 3 : 0);
}

// "Hebrew -> write it in English" mode for colors, numbers and days
export function makeSpellMode({ id, title, desc, icon, pool }) {
  return {
    id, title, desc, icon, kind: 'questions',
    create(level, api) {
      const list = pool;
      const used = new Set();
      return {
        next() {
          const target = pickFresh(list, used);
          return {
            render(container) {
              container.append(...[
                prompt('כתבו באנגלית', level === 1 ? 'לחצו על האותיות לפי הסדר' : ''),
                el('div.spell-cue', {}, cueFor(target), el('div.he-card', {}, target.he)),
                level === 1 ? speakButton(() => api.speak(target.en), 'רמז: שמע') : null,
              ].filter(Boolean));
              renderWriting(container, target, api, level);
            },
          };
        },
      };
    },
  };
}
