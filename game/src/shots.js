// Letter Harvest — screenshot scenes.
// The entry's screenshots are taken from ?shot=start|play|end&seed=N.
// Each scene drives the real game forward with the seeded field — the
// play scene harvests two genuine words and leaves a third half-typed
// with its harvest feedback showing; the end scene plays a full round
// out to the tally. Same seed, same frame, every time.

import { matchTiles, startRound, submitWord, typeLetter, tick } from './harvest.js';

function spell(state, rng, word) {
  if (word === null) return state;
  for (const letter of word) typeLetter(state, letter);
  return submitWord(state, rng);
}

/** Stage the scene named by the ?shot= parameter, if there is one. */
export function applyShot(state, rng, params) {
  const shot = params.get('shot');
  if (shot === null) return false;
  if (shot === 'start') {
    return true; // The start screen as it first appears.
  }
  if (shot === 'play') {
    startRound(state, rng);
    spell(state, rng, pickSpellable(state, ['HARVEST', 'GARDEN', 'LETTER', 'GOLDEN', 'ORCHARD']));
    spell(state, rng, pickSpellable(state, ['FIELD', 'APPLE', 'GROW', 'WORD', 'SUN', 'CAKE', 'STAR', 'TREE', 'LEAF', 'SEED', 'RAIN', 'TEA', 'EAT', 'THE', 'FOR', 'AND']));
    // A third word, half-typed, with the last harvest's praise still up.
    const next = pickSpellable(state, ['BLOOM', 'SEED', 'LEAF', 'TREE', 'RAIN', 'STAR', 'CAKE', 'FIELD', 'GROW']);
    if (next !== null) {
      for (const letter of next.slice(0, Math.min(4, next.length - 1))) typeLetter(state, letter);
    }
    state.timeLeft = 57;
    return true;
  }
  if (shot === 'end') {
    startRound(state, rng);
    for (const candidate of ['HARVEST', 'GARDEN', 'LETTER', 'GOLDEN', 'FIELD', 'BLOOM', 'APPLE', 'SEED', 'GROW', 'WORD', 'SUN', 'RAIN', 'LEAF', 'TREE', 'STAR', 'CAKE']) {
      if (state.found.length >= 6) break;
      spell(state, rng, pickSpellable(state, [candidate]));
    }
    tick(state, state.timeLeft); // Run the clock out: the tally screen.
    return true;
  }
  return false;
}

// The first candidate the current field can actually spell, else null.
// Scenes must never fake a word the field cannot grow.
function pickSpellable(state, candidates) {
  for (const candidate of candidates) {
    if (matchTiles(state.field, candidate) !== null) return candidate;
  }
  return null;
}
