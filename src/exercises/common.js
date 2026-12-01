import { el, escapeHtml, shuffle, pickMany, pick } from '../core/utils.js';
import { mediaHtml, label } from '../data/words.js';

// Picks an item from pool avoiding `used` keys where possible, marks the pick as used.
export function pickFresh(pool, used, key = (w) => w.en) {
  const fresh = pool.filter((w) => !used.has(key(w)));
  const source = fresh.length ? fresh : (used.clear(), pool);
  const item = pick(source);
  used.add(key(item));
  return item;
}

// Phrases that mean nearly the same must never compete as answers
const SYNONYMS = [['I have', 'Do you have...?']];
export function confusable(a, b) {
  if (a.en === b.en || a.he === b.he) return true;
  return SYNONYMS.some((g) => g.includes(a.en) && g.includes(b.en));
}

export function distractorsFor(target, pool, count, { near = null } = {}) {
  let candidates = pool.filter((w) => !confusable(w, target));
  // near(w) ranks look-alike distractors first (Tuesday / Thursday, six / seven)
  if (near) candidates = [...shuffle(candidates.filter(near)), ...shuffle(candidates.filter((w) => !near(w)))];
  else candidates = shuffle(candidates);
  const out = [];
  for (const w of candidates) {
    if (out.length >= count) break;
    if (!out.some((o) => confusable(o, w))) out.push(w);
  }
  return out;
}

export function mediaCard(word, { hint = '', size = 'lg' } = {}) {
  return el('div.media-card', { html: `${mediaHtml(word, `media ${size}`)}${hint ? `<div class="hint">${escapeHtml(hint)}</div>` : ''}` });
}

export function speakButton(onSpeak, text = 'השמע') {
  return el('button.listen', { type: 'button', onclick: onSpeak, 'aria-label': text }, el('span.listen-ico', { 'aria-hidden': 'true' }, '🔊'), text);
}

// Grid of answer buttons; onPick(item, ok, btn). Locks all buttons after first pick and colors result.
export function choiceGrid(items, { render, onPick, correct, cols, cls = '' }) {
  const grid = el(`div.choices${cls ? ' ' + cls : ''}`, { role: 'group', style: cols ? `--cols:${cols}` : null });
  let locked = false;
  items.forEach((item, i) => {
    const btn = el('button.choice', { type: 'button', style: `--i:${i}` });
    const content = render(item);
    if (content instanceof Node) btn.append(content); else btn.innerHTML = content;
    btn.addEventListener('click', () => {
      if (locked) return;
      locked = true;
      const ok = correct(item);
      btn.classList.add(ok ? 'is-correct' : 'is-wrong');
      if (!ok) {
        const right = [...grid.children].find((b) => b !== btn && correct(b._item));
        right?.classList.add('is-correct', 'reveal');
      }
      grid.querySelectorAll('button').forEach((b) => (b.disabled = true));
      onPick(item, ok, btn);
    });
    btn._item = item;
    grid.append(btn);
  });
  return grid;
}

export const wordChoice = (w) => `<span class="en">${escapeHtml(label(w))}</span>`;
export const pictureChoice = (w) => `${mediaHtml(w, 'media md')}<span class="sr-only">${escapeHtml(w.en)}</span>`;
export const textChoice = (t) => `<span>${escapeHtml(t)}</span>`;
export const heChoice = (w) => `<span>${escapeHtml(w.he)}</span>`;

export function prompt(text, sub = '') {
  return el('div.prompt', {}, el('h2', {}, text), sub ? el('p.sub', {}, sub) : null);
}

export const enCard = (text) => el('div.en-word.en', {}, text);
export const heCard = (text) => el('div.he-card', {}, text);

export { pickMany };
