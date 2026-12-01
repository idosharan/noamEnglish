import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, COLORS, NUMBER_WORDS, DAYS, VOCAB, spellingsOf } from '../src/data/words.js';
import { SENTENCES, CLOZE, tokensOf } from '../src/data/sentences.js';
import { MODES, WORLDS, roundLength } from '../src/exercises/index.js';
import { EXAM_LENGTH } from '../src/exercises/exam.js';
import { translationOptions, buildPool } from '../src/exercises/sentences.js';
import { nextDay, prevDay } from '../src/exercises/days.js';
import { PLAY_MODES } from '../src/game/badges.js';
import { QUEST_TEMPLATES } from '../src/game/quests.js';
import { recordWords, defaultState } from '../src/core/store.js';

// The teacher's focus sheet for the 20/12 test
const SHEET = {
  colors: ['red', 'yellow', 'blue', 'green', 'purple', 'pink', 'brown', 'black', 'gray', 'white', 'orange'],
  numbers: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  vocab: ['town', 'need', 'favorite', 'eraser', 'meet', 'lesson', 'fly', 'week', 'address', 'lunch', 'family', 'grade', 'want', 'math',
    'write', 'nice', 'art', 'learn', "I don't have", 'I have', 'number', 'sister', 'brother', 'homework', 'Do you have...?', 'I live in...', 'How old are you?'],
};

test('word bank is exactly the focus sheet', () => {
  assert.deepEqual(COLORS.map((w) => w.en), SHEET.colors);
  assert.deepEqual(NUMBER_WORDS.map((w) => w.en), SHEET.numbers);
  assert.deepEqual(NUMBER_WORDS.map((w) => w.digit), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(DAYS.map((w) => w.en), SHEET.days);
  assert.deepEqual(VOCAB.map((w) => w.en), SHEET.vocab);
  assert.equal(WORDS.length, 11 + 12 + 7 + 27);
  assert.ok(WORDS.every((w) => w.he), 'every word has a Hebrew meaning');
  assert.equal(new Set(WORDS.map((w) => w.en.toLowerCase())).size, WORDS.length, 'duplicate words');
  assert.deepEqual(spellingsOf(COLORS.find((c) => c.en === 'gray')), ['gray', 'grey']);
});

test('only colors, numbers and days are written in English (vocab is meaning only)', () => {
  assert.ok([...COLORS, ...NUMBER_WORDS, ...DAYS].every((w) => w.spell));
  assert.ok(VOCAB.every((w) => !w.spell));
});

test('days wrap around the week', () => {
  assert.equal(nextDay(DAYS[6]).en, 'Sunday');
  assert.equal(prevDay(DAYS[0]).en, 'Saturday');
  assert.equal(nextDay(DAYS[1]).en, 'Tuesday');
});

test('sentences are well formed', () => {
  assert.equal(new Set(SENTENCES.map((s) => s.id)).size, SENTENCES.length);
  for (const s of SENTENCES) {
    assert.ok(/[.?]$/.test(s.en), s.en);
    assert.ok(s.he && s.he !== s.trap, s.id);
    for (const a of s.alt || []) assert.deepEqual([...tokensOf(a)].sort(), [...tokensOf(s.en)].sort(), `alt of ${s.id}`);
  }
  for (const lv of [1, 2, 3]) assert.ok(buildPool(lv).length >= 8, `build pool L${lv}`);
  assert.ok(buildPool(1).every((s) => tokensOf(s.en).length <= 4));
});

test('translation options: one correct answer, no duplicates, near-misses at higher levels', () => {
  for (const s of SENTENCES) {
    for (const lv of [1, 2, 3]) {
      const opts = translationOptions(s, lv);
      assert.equal(opts.filter((o) => o === s.he).length, 1, `${s.id} L${lv}`);
      assert.equal(new Set(opts).size, opts.length);
      assert.equal(opts.length, lv === 3 ? 4 : 3);
    }
    if (s.trap) assert.ok(translationOptions(s, 3).includes(s.trap), `trap shown for ${s.id}`);
  }
});

test('fill-in-the-blank items have one blank and the answer among the options', () => {
  for (const z of CLOZE) {
    assert.equal(z.en.split('___').length, 2, z.en);
    assert.equal(z.options.filter((o) => o === z.answer).length, 1, z.en);
    assert.equal(new Set(z.options).size, z.options.length, z.en);
    assert.ok(z.he, z.en);
  }
  assert.ok(CLOZE.length >= 25);
});

test('every mode generates questions at every level', () => {
  const api = { level: 1, speak() {}, speakList() {}, sfx() {}, onCleanup() {}, answer() {}, finish() {} };
  assert.equal(MODES.length, new Set(MODES.map((m) => m.id)).size);
  for (const mode of MODES) {
    for (const level of [1, 2, 3]) {
      const gen = mode.create(level, { ...api, level });
      for (let i = 0; i < 60; i++) assert.equal(typeof gen.next().render, 'function', `${mode.id} L${level}`);
    }
  }
  assert.equal(WORLDS.flatMap((w) => w.modes).length + 2, MODES.length);
  assert.deepEqual([...PLAY_MODES].sort(), MODES.map((m) => m.id).sort(), 'badge mode list matches the map');
});

test('quests only reference existing modes', () => {
  const ids = new Set(MODES.map((m) => m.id));
  for (const q of QUEST_TEMPLATES) {
    for (const mode of ids) q.progress({ type: 'answer', mode, correct: true });
  }
  const modeQuests = ['colors_8', 'numbers_8', 'days_8', 'vocab_10', 'spell_8', 'sentences_6'];
  for (const id of modeQuests) {
    const q = QUEST_TEMPLATES.find((t) => t.id === id);
    assert.ok([...ids].some((mode) => q.progress({ type: 'answer', mode, correct: true }) === 1), id);
  }
});

test('mock exam has 20 questions (badge exam_90 expects 18/20)', () => {
  assert.equal(EXAM_LENGTH, 20);
  assert.equal(roundLength(MODES.find((m) => m.id === 'exam')), 20);
});

test('recordWords tracks right and wrong per word', () => {
  let s = recordWords(defaultState(), [{ correct: true, word: 'red' }, { correct: false, word: 'red' }, { correct: true }], '2026-12-01');
  s = recordWords(s, [{ correct: true, word: 'Monday' }], '2026-12-02');
  assert.deepEqual(s.words.red, { c: 1, w: 1, last: '2026-12-01', lastOk: false });
  assert.equal(s.words.Monday.c, 1);
  assert.equal(Object.keys(s.words).length, 2);
});
