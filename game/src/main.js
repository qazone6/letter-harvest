// Letter Harvest — wiring and boot.
// Builds the game, paints it, connects the input, and runs the clock.
// A ?shot= scene (see shots.js) freezes the clock and stages one frame
// for the entry's screenshots; without it, a fresh field waits behind
// the start panel and the round runs in real time.

import { createGame, startRound, submitWord, typeLetter, backspace, clearTyped, tick } from './harvest.js';
import { createRng } from './random.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed'));
const rng = createRng(Number.isInteger(seedParam) && seedParam > 0 ? seedParam : (Date.now() % 2147483647));

const root = document.getElementById('app');
const game = createGame(rng);
const staged = applyShot(game, rng, params);

function refresh() {
  render(game, root);
}
refresh();

attachInput(root, {
  onStart() {
    if (game.screen === 'playing') return;
    startRound(game, rng);
    refresh();
  },
  onTile(index) {
    if (game.screen !== 'playing') return;
    typeLetter(game, game.field[index]);
    refresh();
  },
  onLetter(letter) {
    if (game.screen === 'start' || game.screen === 'over') return;
    typeLetter(game, letter);
    refresh();
  },
  onBackspace() {
    if (game.screen !== 'playing') return;
    backspace(game);
    refresh();
  },
  onClear() {
    if (game.screen !== 'playing') return;
    clearTyped(game);
    refresh();
  },
  onEnter() {
    if (game.screen === 'start' || game.screen === 'over') {
      startRound(game, rng);
    } else {
      submitWord(game, rng);
    }
    refresh();
  },
});

// The clock: four ticks a second is plenty smooth for a countdown, and
// each tick carries its real elapsed time so a busy tab cannot stretch
// a round. Screenshot scenes stand still.
if (!staged) {
  let last = performance.now();
  setInterval(() => {
    const now = performance.now();
    const elapsed = (now - last) / 1000;
    last = now;
    if (game.screen === 'playing') {
      const before = Math.ceil(game.timeLeft);
      tick(game, elapsed);
      if (Math.ceil(game.timeLeft) !== before || game.screen === 'over') refresh();
    }
  }, 100);
}
