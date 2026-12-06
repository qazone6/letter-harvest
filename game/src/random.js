// Letter Harvest — growing letters.
// A small seeded random source (so a screenshot scene or a shared seed
// always grows the same field) plus the drawing rules: letters come from
// the frequency bag, golden letters sometimes force their way in, and a
// finished field is checked so it never starves the player of vowels.

import {
  GOLDEN_CHANCE,
  GOLDEN_LETTERS,
  LETTER_WEIGHTS,
  MIN_VOWELS,
  TILE_COUNT,
  VOWELS,
  isVowel,
} from './config.js';

/** A mulberry32 generator: tiny, fast and identical from seed to seed. */
export function createRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The frequency bag, flattened once: each letter repeated by its weight.
const BAG = [];
for (const [letter, weight] of Object.entries(LETTER_WEIGHTS)) {
  for (let i = 0; i < weight; i += 1) BAG.push(letter);
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/**
 * Draw one fresh letter for one tile. Most draws come from the frequency
 * bag; now and then a golden letter pushes in instead, so a golden tile
 * is a regular small delight rather than a rumour.
 */
export function drawLetter(rng) {
  if (rng() < GOLDEN_CHANCE) return pick(rng, GOLDEN_LETTERS);
  return pick(rng, BAG);
}

/**
 * Grow a whole new field of letters, then top up its vowels: while the
 * field holds fewer than MIN_VOWELS vowels, a random consonant tile is
 * quietly replanted as a random vowel.
 */
export function growField(rng) {
  const letters = [];
  for (let i = 0; i < TILE_COUNT; i += 1) letters.push(drawLetter(rng));
  let vowels = letters.filter(isVowel).length;
  let guard = 0;
  while (vowels < MIN_VOWELS && guard < TILE_COUNT * 4) {
    guard += 1;
    const index = Math.floor(rng() * TILE_COUNT);
    if (!isVowel(letters[index])) {
      letters[index] = pick(rng, VOWELS);
      vowels += 1;
    }
  }
  return letters;
}

/**
 * After a harvest, make sure the field still holds enough vowels; if the
 * regrowth left it short, replant consonant tiles (never ones the player
 * is halfway through spelling with) until it does not.
 */
export function topUpVowels(rng, letters, protectedIndexes) {
  let vowels = letters.filter(isVowel).length;
  let guard = 0;
  while (vowels < MIN_VOWELS && guard < TILE_COUNT * 4) {
    guard += 1;
    const index = Math.floor(rng() * TILE_COUNT);
    if (!isVowel(letters[index]) && !protectedIndexes.has(index)) {
      letters[index] = pick(rng, VOWELS);
      vowels += 1;
    }
  }
  return letters;
}
