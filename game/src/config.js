// Letter Harvest — the numbers that shape a round.
// Everything tunable lives here: field size, round length, letter values,
// length bonuses and the letter-frequency table the field is grown from.

// The field is a square of letter tiles, FIELD_SIZE to a side.
export const FIELD_SIZE = 5;
export const TILE_COUNT = FIELD_SIZE * FIELD_SIZE;

// One round lasts this long, in seconds.
export const ROUND_SECONDS = 90;

// Words shorter than this are turned away at the gate.
export const MIN_WORD_LENGTH = 3;

// The field always keeps at least this many vowel tiles in play, so a
// player is never staring at a wall of consonants.
export const MIN_VOWELS = 6;

// Letters worth treasuring: J, Q, X and Z grow as golden tiles and pay
// GOLDEN_MULTIPLIER times their face value when harvested.
export const GOLDEN_LETTERS = ['J', 'Q', 'X', 'Z'];
export const GOLDEN_MULTIPLIER = 3;

// When a fresh tile grows in, this is the chance it is forced golden
// (on top of the golden letters' natural rarity in the bag below).
export const GOLDEN_CHANCE = 0.05;

// Face value of every letter: everyday letters 1, middling letters 2,
// scarce letters 3. Golden letters also sit at 3 before their multiplier.
export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, R: 1, S: 1, T: 1,
  D: 2, G: 2, B: 2, C: 2, M: 2, P: 2,
  F: 3, H: 3, V: 3, W: 3, Y: 3, K: 3,
  J: 3, X: 3, Q: 3, Z: 3,
};

// A harvested word earns a bonus on top of its letters once it reaches
// these lengths: the key is the word length, the value the bonus.
export const LENGTH_BONUS = { 5: 5, 6: 10, 7: 20 };

// The bonus for a word of `length` letters (0 below five letters, and
// the top bonus for anything longer than the table's last rung).
export function lengthBonus(length) {
  let bonus = 0;
  for (const rung of Object.keys(LENGTH_BONUS)) {
    if (length >= Number(rung)) bonus = LENGTH_BONUS[rung];
  }
  return bonus;
}

// How often each letter turns up when the field grows: roughly the
// frequency of letters in everyday English, scaled to whole weights.
export const LETTER_WEIGHTS = {
  E: 120, A: 82, I: 70, O: 75, U: 28, L: 40, N: 67, R: 60, S: 63, T: 91,
  D: 43, G: 20, B: 15, C: 28, M: 24, P: 19,
  F: 22, H: 61, V: 10, W: 24, Y: 20, K: 8,
  J: 2, X: 2, Q: 1, Z: 1,
};

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export function isGoldenLetter(letter) {
  return GOLDEN_LETTERS.includes(letter);
}

export function isVowel(letter) {
  return VOWELS.includes(letter);
}
