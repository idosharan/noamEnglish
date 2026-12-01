import { el, shuffle, pick, escapeHtml } from '../core/utils.js';
import { SENTENCES, SENTENCE_GROUPS, CLOZE, tokensOf, endMark, wordCount } from '../data/sentences.js';
import { wordByEn } from '../data/words.js';
import { choiceGrid, textChoice, prompt, pickFresh, speakButton } from './common.js';

const sentenceCard = (en) => el('div.sentence-card.en', { dir: 'ltr' }, en);
const pickSentence = (pool, usedGroups) => {
  const groups = [...new Set(pool.map((s) => s.group))];
  const g = pickFresh(groups.map((id) => ({ en: id })), usedGroups).en;
  return pick(pool.filter((s) => s.group === g));
};

// Hebrew options for a sentence: look-alikes (same template / trap) first at higher levels
export function translationOptions(target, level) {
  const near = [
    ...(target.trap ? [target.trap] : []),
    ...shuffle(SENTENCES.filter((s) => s.group === target.group && s.id !== target.id).map((s) => s.he)),
  ].filter((he) => he !== target.he);
  // one far distractor per group, so the wrong answers do not look alike each other
  const far = shuffle(SENTENCES.filter((s) => s.group !== target.group))
    .filter((s, i, a) => a.findIndex((o) => o.group === s.group) === i)
    .map((s) => s.he).filter((he) => he !== target.he);
  const nNear = level === 1 ? 0 : level === 2 ? 1 : 2;
  const total = level === 3 ? 3 : 2;
  const out = [];
  for (const he of [...near.slice(0, nNear), ...far]) {
    if (out.length >= total) break;
    if (!out.includes(he)) out.push(he);
  }
  return shuffle([target.he, ...out]);
}

export const sentrans = {
  id: 'sentrans', title: 'תרגום משפטים', desc: 'קוראים משפט באנגלית ובוחרים תרגום', icon: '💬', kind: 'questions',
  create(level, api) {
    const usedGroups = new Set();
    return {
      next() {
        const target = pickSentence(SENTENCES, usedGroups);
        const options = translationOptions(target, level);
        return {
          render(container) {
            const say = () => api.speak(target.en, { rate: 0.85 });
            container.append(
              prompt('מה פירוש המשפט?', level === 3 ? 'שימו לב לכל מילה!' : ''),
              sentenceCard(target.en),
              speakButton(say, 'הקראה'),
              choiceGrid(options, {
                render: textChoice, cols: 1, cls: 'stack sentences',
                correct: (he) => he === target.he,
                onPick: (he, ok) => api.answer(ok, { text: ok ? 'תרגום מושלם!' : `${target.en} = ${target.he}` }),
              }),
            );
            if (level < 3) setTimeout(say, 300);
          },
        };
      },
    };
  },
};

const BUILD_MAX = { 1: 4, 2: 6, 3: 99 };
export const buildPool = (level) => SENTENCES.filter((s) => !s.en.includes('...') && wordCount(s) <= BUILD_MAX[level] && wordCount(s) >= 3);

export const sentbuild = {
  id: 'sentbuild', title: 'בונים משפט', desc: 'כותבים משפט ממאגר מילים', icon: '🧱', kind: 'questions', count: 8,
  create(level, api) {
    const pool = buildPool(level);
    const usedGroups = new Set();
    return {
      next() {
        const target = pickSentence(pool, usedGroups);
        const words = tokensOf(target.en);
        const decoys = level === 3
          ? shuffle([...new Set(SENTENCES.flatMap((s) => tokensOf(s.en)))].filter((t) => !words.includes(t) && t !== t.toUpperCase())).slice(0, 2)
          : [];
        const chips = shuffle([...words, ...decoys]).map((t, i) => ({ t, i }));
        const answers = [target.en, ...(target.alt || [])].map((s) => tokensOf(s).join(' '));
        return {
          render(container) {
            const built = [];
            let locked = false;
            const strip = el('div.sentence-strip.en', { dir: 'ltr', 'aria-live': 'polite' });
            const bank = el('div.word-bank', { role: 'group', 'aria-label': 'מאגר מילים' });
            const chipEls = chips.map((c) => {
              const b = el('button.word-chip', { type: 'button', style: `--i:${c.i}` }, c.t);
              b.addEventListener('click', () => {
                if (locked || b.classList.contains('used')) return;
                built.push(c);
                b.classList.add('used');
                api.sfx('tick');
                draw();
                if (built.length === words.length) check();
              });
              b._c = c;
              bank.append(b);
              return b;
            });

            function draw() {
              strip.innerHTML = '';
              built.forEach((c, idx) => {
                const piece = el('button.strip-word', { type: 'button', 'aria-label': `הסר ${c.t}` }, c.t);
                piece.addEventListener('click', () => {
                  if (locked) return;
                  built.splice(idx, 1);
                  chipEls.find((x) => x._c === c)?.classList.remove('used');
                  draw();
                });
                strip.append(piece);
              });
              for (let i = built.length; i < words.length; i++) strip.append(el('span.strip-gap'));
              strip.append(el('span.strip-end', {}, endMark(target.en)));
            }

            function check() {
              locked = true;
              const ok = answers.includes(built.map((c) => c.t).join(' '));
              strip.classList.add(ok ? 'is-correct' : 'is-wrong');
              if (!ok) {
                strip.innerHTML = '';
                words.forEach((t) => strip.append(el('span.strip-word.reveal', {}, t)));
                strip.append(el('span.strip-end', {}, endMark(target.en)));
              }
              api.speak(target.en, { rate: 0.85 });
              api.answer(ok, { text: ok ? `${target.en} – מעולה!` : `המשפט הנכון: ${target.en}` });
            }

            draw();
            container.append(
              prompt('בנו את המשפט באנגלית', level === 3 ? 'יש במאגר מילים מיותרות!' : 'לחצו על המילים לפי הסדר · לחיצה על מילה במשפט מחזירה אותה'),
              el('div.he-sentence', {}, target.he),
              strip,
              bank,
            );
          },
        };
      },
    };
  },
};

export const cloze = {
  id: 'cloze', title: 'השלמת משפטים', desc: 'בוחרים את המילה שמתאימה למשפט', icon: '🧩', kind: 'questions',
  create(level, api) {
    const used = new Set();
    return {
      next() {
        const item = pickFresh(CLOZE, used, (z) => z.en);
        const full = item.en.replace('___', item.answer);
        return {
          render(container) {
            const [before, after] = item.en.split('___');
            const blank = el('span.blank', {}, '?');
            const card = el('div.sentence-card.en', { dir: 'ltr' }, before, blank, after);
            const hintBox = el('div.he-sentence', { hidden: level !== 1 }, item.he);
            const hintBtn = level === 2 ? el('button.ghost.small', { type: 'button', onclick: (e) => { hintBox.hidden = false; e.currentTarget.remove(); } }, '💡 רמז בעברית') : null;
            container.append(...[
              prompt('איזו מילה משלימה את המשפט?'),
              card,
              hintBox,
              hintBtn,
              choiceGrid(shuffle(item.options), {
                render: (t) => `<span class="en">${escapeHtml(t)}</span>`, cols: item.options.length,
                correct: (t) => t === item.answer,
                onPick: (t, ok) => {
                  blank.textContent = item.answer;
                  blank.classList.add(ok ? 'ok' : 'bad');
                  hintBox.hidden = false;
                  hintBtn?.remove();
                  api.speak(full, { rate: 0.85 });
                  api.answer(ok, { word: wordByEn(item.answer)?.en || null, text: ok ? `${full}` : `התשובה: ${item.answer} · ${full}` });
                },
              }),
            ].filter(Boolean));
          },
        };
      },
    };
  },
};
