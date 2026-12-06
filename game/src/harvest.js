// Letter Harvest — the game itself: state, rules and scoring.
// This module owns the field, the word being built, the clock and the
// score. It knows nothing about the page; render.js draws what is here
// and input.js asks for the changes made here.

import {
  LETTER_VALUES,
  GOLDEN_MULTIPLIER,
  MIN_WORD_LENGTH,
  ROUND_SECONDS,
  isGoldenLetter,
  lengthBonus,
} from './config.js';
import { drawLetter, growField, topUpVowels } from './random.js';
import { WORDS } from './words.js';

/** A fresh game, sitting on its start screen with a field behind it. */
export function createGame(rng) {
  return {
    screen: 'start', // 'start' | 'playing' | 'over'
    field: growField(rng),
    typed: '',
    score: 0,
    timeLeft: ROUND_SECONDS,
    found: [], // [{ word, points }] in the order they were harvested
    feedback: null, // { kind: 'good' | 'bad' | 'info', text }
    shake: 0, // bumped on every rejection so the page can re-shake
    freshTiles: new Set(), // field indexes that just regrew (for a pop-in)
  };
}

/** Begin a round: a new field, an empty basket and a full clock. */
export function startRound(state, rng) {
  state.screen = 'playing';
  state.field = growField(rng);
  state.typed = '';
  state.score = 0;
  state.timeLeft = ROUND_SECONDS;
  state.found = [];
  state.feedback = { kind: 'info', text: 'Type a word from the field — Enter harvests it.' };
  state.freshTiles = new Set();
  return state;
}

/** What one tile pays when harvested: face value, trebled if golden. */
export function tileValue(letter) {
  const face = LETTER_VALUES[letter] ?? 1;
  return isGoldenLetter(letter) ? face * GOLDEN_MULTIPLIER : face;
}

/**
 * Match a word against the field, one tile per letter, each tile used at
 * most once. Returns the tile indexes the word would harvest, or null
 * when the field does not hold the letters for it.
 */
export function matchTiles(field, word) {
  const used = new Array(field.length).fill(false);
  const indexes = [];
  for (const letter of word) {
    let foundAt = -1;
    for (let i = 0; i < field.length; i += 1) {
      if (!used[i] && field[i] === letter) { foundAt = i; break; }
    }
    if (foundAt === -1) return null;
    used[foundAt] = true;
    indexes.push(foundAt);
  }
  return indexes;
}

/** The points a word on those tiles is worth, length bonus included. */
export function scoreWord(field, indexes) {
  let points = 0;
  for (const index of indexes) points += tileValue(field[index]);
  return points + lengthBonus(indexes.length);
}

/** Add a letter to the word being built (typing or tapping a tile). */
export function typeLetter(state, letter) {
  if (state.screen !== 'playing') return state;
  if (state.typed.length >= state.field.length) return state;
  state.typed += letter.toUpperCase();
  return state;
}

export function backspace(state) {
  state.typed = state.typed.slice(0, -1);
  return state;
}

export function clearTyped(state) {
  state.typed = '';
  return state;
}

function reject(state, reason) {
  state.feedback = { kind: 'bad', text: reason };
  state.shake += 1;
  return state;
}

/**
 * Judge the word being built. In order: long enough, spellable from the
 * field, and in the dictionary. A good word is harvested — its tiles are
 * scored, picked and regrown — and a turned-away word says exactly why.
 */
export function submitWord(state, rng) {
  if (state.screen !== 'playing') return state;
  const word = state.typed;
  if (word.length < MIN_WORD_LENGTH) {
    return reject(state, `Words need ${MIN_WORD_LENGTH}+ letters — “${word || '…'}” is too short.`);
  }
  const indexes = matchTiles(state.field, word);
  if (indexes === null) {
    return reject(state, `That letter is not on the field — “${word}” cannot grow here.`);
  }
  if (!WORDS.has(word.toLowerCase())) {
    return reject(state, `Not in the word list — “${word}” is not one we know.`);
  }
  const points = scoreWord(state.field, indexes);
  state.score += points;
  state.found.push({ word, points });
  state.feedback = { kind: 'good', text: `+${points}  ${word}` };
  // Harvest: the used tiles are picked and fresh letters grow in.
  const letters = [...state.field];
  state.freshTiles = new Set(indexes);
  for (const index of indexes) letters[index] = drawLetter(rng);
  state.field = topUpVowels(rng, letters, new Set());
  state.typed = '';
  return state;
}

/** Run the clock down; at zero the round ends and the basket is counted. */
export function tick(state, seconds) {
  if (state.screen !== 'playing') return state;
  state.timeLeft = Math.max(0, state.timeLeft - seconds);
  if (state.timeLeft <= 0) {
    state.screen = 'over';
    state.typed = '';
    state.feedback = null;
  }
  return state;
}

/** The highest-scoring word of the round, or null when none was picked. */
export function bestWord(state) {
  let best = null;
  for (const entry of state.found) {
    if (best === null || entry.points > best.points) best = entry;
  }
  return best;
}

/** The longest word of the round, or null when none was picked. */
export function longestWord(state) {
  let longest = null;
  for (const entry of state.found) {
    if (longest === null || entry.word.length > longest.word.length) longest = entry;
  }
  return longest;
}
