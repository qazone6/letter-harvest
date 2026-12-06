// Letter Harvest — drawing the game.
// render(state) paints the whole page from the game state: a header with
// score and clock that never moves, then one of three screens — the
// how-to-play start panel, the field in play, or the end-of-round tally.
// Pure presentation: every rule lives in harvest.js.

import { GOLDEN_MULTIPLIER, isGoldenLetter } from './config.js';
import { bestWord, longestWord, tileValue } from './harvest.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatClock(seconds) {
  const whole = Math.ceil(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** Tiles the word being built would use, matched greedily for highlight. */
function matchedIndexes(field, typed) {
  const used = new Set();
  for (const letter of typed) {
    for (let i = 0; i < field.length; i += 1) {
      if (!used.has(i) && field[i] === letter) { used.add(i); break; }
    }
  }
  return used;
}

function fieldHtml(state, interactive) {
  const matched = state.screen === 'playing' ? matchedIndexes(state.field, state.typed) : new Set();
  const tiles = state.field.map((letter, index) => {
    const classes = ['tile'];
    if (isGoldenLetter(letter)) classes.push('golden');
    if (matched.has(index)) classes.push('picked');
    if (state.freshTiles.has(index) && state.screen === 'playing') classes.push('fresh');
    const points = tileValue(letter);
    return `<button type="button" class="${classes.join(' ')}" data-tile="${index}" ${interactive ? '' : 'tabindex="-1"'}>
      <span class="letter">${letter}</span><span class="value">${points}</span>
    </button>`;
  }).join('');
  return `<div class="field" role="grid" aria-label="Letter field">${tiles}</div>`;
}

function headerHtml(state) {
  const low = state.screen === 'playing' && state.timeLeft <= 10;
  return `<header class="topbar">
    <div class="brand">🌻 Letter Harvest</div>
    <div class="stat"><span class="stat-label">Score</span><span class="stat-value">${state.score}</span></div>
    <div class="stat"><span class="stat-label">Words</span><span class="stat-value">${state.found.length}</span></div>
    <div class="stat ${low ? 'low' : ''}"><span class="stat-label">Time</span><span class="stat-value">${formatClock(state.timeLeft)}</span></div>
  </header>`;
}

function startHtml(state) {
  return `<section class="panel start-panel">
    <h1>🌻 Letter Harvest</h1>
    <p class="tagline">A word game in a living orchard of letters.</p>
    <div class="rules">
      <p>🌱 <strong>Spell words from the field.</strong> Type (or tap) letters to build a word of 3+ letters — each tile can be picked once per word.</p>
      <p>🧺 <strong>Press Enter to harvest.</strong> A good word scores its letters and the tiles are picked…</p>
      <p>🌿 <strong>…and the field regrows.</strong> Fresh letters sprout where the old ones were, so the next word is never the one you planned.</p>
      <p>⭐ <strong>Golden letters pay triple.</strong> J, Q, X and Z glow gold and pay ${GOLDEN_MULTIPLIER}× their value. Long words earn bonuses: 5 letters +5, 6 letters +10, 7 or more +20.</p>
      <p>⏱️ <strong>You have 90 seconds.</strong> Harvest as many words as you can before the sun goes down.</p>
    </div>
    <p class="controls">Controls: <kbd>A</kbd>–<kbd>Z</kbd> type &nbsp;·&nbsp; <kbd>Enter</kbd> harvest &nbsp;·&nbsp; <kbd>⌫</kbd> delete &nbsp;·&nbsp; <kbd>Esc</kbd> clear &nbsp;·&nbsp; or tap the tiles</p>
    <button type="button" class="big-button" data-action="start">Start harvesting</button>
  </section>
  <div class="preview">${fieldHtml(state, false)}</div>`;
}

function playHtml(state) {
  const feedback = state.feedback
    ? `<p class="feedback ${state.feedback.kind}" data-shake="${state.shake}">${escapeHtml(state.feedback.text)}</p>`
    : '<p class="feedback info">&nbsp;</p>';
  const typed = state.typed.length > 0
    ? [...state.typed].map((letter) => `<span class="chip">${letter}</span>`).join('')
    : '<span class="typed-hint">Type a word…</span>';
  return `<section class="play">
    ${feedback}
    <div class="typed ${state.feedback && state.feedback.kind === 'bad' ? 'shake' : ''}" aria-label="Word being built">${typed}</div>
    ${fieldHtml(state, true)}
    <p class="hint">Enter ↵ harvest &nbsp;·&nbsp; ⌫ delete &nbsp;·&nbsp; Esc clear</p>
  </section>`;
}

function overHtml(state) {
  const best = bestWord(state);
  const longest = longestWord(state);
  const chips = state.found.length > 0
    ? state.found.map((entry) => `<span class="chip small">${entry.word} · ${entry.points}</span>`).join('')
    : '<span class="typed-hint">No words this round — the field keeps its secrets.</span>';
  return `<section class="panel over-panel">
    <h1>🌅 Time's up!</h1>
    <p class="final-score">${state.score}<span class="final-label"> points</span></p>
    <div class="tally">
      <p>🧺 Words harvested: <strong>${state.found.length}</strong></p>
      <p>⭐ Best word: <strong>${best ? `${best.word} (${best.points} pts)` : '—'}</strong></p>
      <p>📏 Longest word: <strong>${longest ? `${longest.word} (${longest.word.length} letters)` : '—'}</strong></p>
    </div>
    <div class="basket">${chips}</div>
    <button type="button" class="big-button" data-action="start">Play again</button>
  </section>`;
}

/** Paint the whole page from the current state. */
export function render(state, root) {
  const screen = state.screen === 'start'
    ? startHtml(state)
    : state.screen === 'over'
      ? overHtml(state)
      : playHtml(state);
  root.innerHTML = `${headerHtml(state)}<main>${screen}</main>`;
}
