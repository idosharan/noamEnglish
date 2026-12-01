// Visual game-feel effects: floating score pop-ups, combo banners, level-up overlay
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function popText(text, { x = innerWidth / 2, y = innerHeight / 2, cls = '' } = {}) {
  const n = document.createElement('div');
  n.className = `float-pop ${cls}`;
  n.textContent = text;
  n.style.left = `${Math.round(x)}px`;
  n.style.top = `${Math.round(y)}px`;
  document.body.append(n);
  setTimeout(() => n.remove(), reduced() ? 600 : 1100);
}

export function banner(text, { cls = '' } = {}) {
  document.querySelector('.combo-banner')?.remove();
  const n = document.createElement('div');
  n.className = `combo-banner ${cls}`;
  n.setAttribute('aria-hidden', 'true');
  n.textContent = text;
  document.body.append(n);
  setTimeout(() => n.remove(), 1300);
}

export function levelUpOverlay(level) {
  const n = document.createElement('div');
  n.className = 'levelup-overlay';
  n.setAttribute('role', 'status');
  n.innerHTML = `<div class="lu-wrap"><div class="lu-rays" aria-hidden="true"></div><div class="lu-card"><div class="lu-kicker">LEVEL UP!</div><div class="lu-num num">${Number(level)}</div><div class="lu-text">עלית רמה! 🎉</div></div></div>`;
  const close = () => { n.classList.add('closing'); setTimeout(() => n.remove(), 300); };
  n.addEventListener('click', close);
  document.body.append(n);
  setTimeout(close, 2600);
}

export const COMBO_LINES = { 3: 'COMBO x2! 🔥', 6: 'ON FIRE! x3 🔥🔥', 10: 'UNSTOPPABLE! ⚡', 15: 'LEGENDARY! 👑' };

// Counts a number up inside an element (results screen)
export function countUp(node, to, { prefix = '', duration = 900 } = {}) {
  if (reduced() || to <= 0) { node.textContent = `${prefix}${to}`; return; }
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / duration);
    node.textContent = `${prefix}${Math.round(to * (1 - (1 - p) ** 3))}`;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
