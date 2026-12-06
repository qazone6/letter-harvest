// Letter Harvest — hands and keys.
// One delegated click listener (tiles and the start / play-again buttons
// carry data attributes) and one keyboard listener. Input only reports
// what the player did; harvest.js decides what it means.

export function attachInput(root, handlers) {
  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target === null) return;
    const action = target.closest('[data-action]');
    if (action !== null) {
      if (action.getAttribute('data-action') === 'start') handlers.onStart();
      return;
    }
    const tile = target.closest('[data-tile]');
    if (tile !== null) handlers.onTile(Number(tile.getAttribute('data-tile')));
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Enter') {
      handlers.onEnter();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      handlers.onBackspace();
    } else if (event.key === 'Escape') {
      handlers.onClear();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      handlers.onLetter(event.key.toUpperCase());
    }
  });
}
