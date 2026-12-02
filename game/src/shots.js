// LETTERLOOM — screenshot scenes.
// ?shot=howto|play|end stages a real game for the camera: the autopilot
// plays the actual rules forward from a fixed seed (it traces real words
// through submitPath, so every lit tile and thread in the frame is a word
// the game itself accepted). Nothing here is a mock or a still image.

import { findWords } from './grid.js';

const PLAY_WORDS = 4;
const END_WORDS = 8;
const PLAY_SECONDS_LEFT = 134;

/** The seed from the page URL, or the default scene seed. */
function sceneSeed() {
  const seed = Number(new URLSearchParams(window.location.search).get('seed'));
  return Number.isInteger(seed) && seed > 0 ? seed : 42;
}

/**
 * Play `count` words by the real rules: each pick is the longest word that
 * touches the weave (so the tapestry grows instead of breaking), falling
 * back to the longest word on the grid when the weave is empty.
 */
function autopilot(state, submitPath, count) {
  const used = new Set(state.weave.found.map((e) => e.word));
  for (let step = 0; step < count; step += 1) {
    const candidates = findWords(state.letters, 400).filter(
      (c) => !used.has(c.word),
    );
    if (candidates.length === 0) break;
    const woven = new Set(state.weave.wovenTiles.keys());
    const touches = (c) =>
      woven.size === 0 || c.path.some((i) => woven.has(String(i)));
    const linked = candidates.filter(touches);
    const pool = linked.length > 0 ? linked : candidates;
    pool.sort((a, b) => b.word.length - a.word.length);
    const pick = pool[0];
    used.add(pick.word);
    submitPath(pick.path);
  }
}

/**
 * Stage one scene. `newGame`, `submitPath` and `endGame` are the real game
 * functions from main.js; `state` and `renderer` are its live objects.
 */
export function stageShot(name, state, renderer, newGame, submitPath, endGame) {
  const seed = sceneSeed();
  if (name === 'play') {
    newGame(seed);
    autopilot(state, submitPath, PLAY_WORDS);
    // Freeze the clock mid-game for the frame.
    state.deadlineMs = performance.now() + PLAY_SECONDS_LEFT * 1000;
    state.timeLeftMs = PLAY_SECONDS_LEFT * 1000;
    renderer.updateHud(state);
    return;
  }
  if (name === 'end') {
    newGame(seed);
    autopilot(state, submitPath, END_WORDS);
    endGame();
    return;
  }
  // Any other name (including 'howto') is the how-to screen.
  renderer.showScreen('title');
  state.screen = 'title';
}
