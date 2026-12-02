// LETTERLOOM — the game itself.
// Owns the state machine (how-to -> play -> end), the clock, and the rules
// that turn a traced path into points: length, word list, already woven,
// then the weave — linked words raise the multiplier, a word that touches
// no lit tile breaks it. Rendering, input and the word list live elsewhere.

import { GRID_SIZE, MIN_WORD, dealPlayableGrid } from './grid.js';
import { isValidWord, wordCount } from './words.js';
import { newWeave, weaveWord, currentMultiplier } from './weave.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

export const GAME_SECONDS = 180;

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const startSeed = Number.isInteger(seedParam) ? seedParam : (Date.now() % 2147483647);

const renderer = createRenderer(document);

const state = {
  screen: 'title',
  letters: [],
  seed: startSeed,
  weave: newWeave(),
  score: 0,
  timeLeftMs: GAME_SECONDS * 1000,
  deadlineMs: 0,
  timerId: 0,
  tracePath: [],
  traceWord: '',
};

/** Start a fresh 3-minute game on a new grid. */
function newGame(seed) {
  const deal = dealPlayableGrid(seed);
  state.letters = deal.letters;
  state.seed = seed;
  state.weave = newWeave();
  state.score = 0;
  state.timeLeftMs = GAME_SECONDS * 1000;
  state.deadlineMs = performance.now() + state.timeLeftMs;
  state.tracePath = [];
  state.traceWord = '';
  renderer.buildGrid(state.letters);
  renderer.paintWoven(state.weave);
  renderer.drawThreads(state.weave);
  renderer.showFoundList(state.weave);
  renderer.showCurrentWord('');
  renderer.showFeedback(
    'Trace a word — drag across tiles or just type it.',
    'info',
  );
  renderer.updateHud(state);
  renderer.showScreen('play');
  state.screen = 'play';
  window.clearInterval(state.timerId);
  state.timerId = window.setInterval(tickClock, 250);
}

/** The clock: count down, end the game at zero. */
function tickClock() {
  state.timeLeftMs = Math.max(0, state.deadlineMs - performance.now());
  renderer.updateHud(state);
  if (state.timeLeftMs <= 0) endGame();
}

/** Stop the clock and show the finished tapestry and score breakdown. */
function endGame() {
  window.clearInterval(state.timerId);
  state.timeLeftMs = 0;
  renderer.updateHud(state);
  renderer.showEnd(state);
  renderer.showScreen('end');
  state.screen = 'end';
}

/**
 * Turn the traced path into a play: check length, word list and duplicates,
 * then weave it in and score it. Returns true when a word was woven.
 */
function submitPath(path) {
  // The clock may hit zero between a trace and its submit; a finished game
  // takes no more words.
  if (state.screen !== 'play') return false;
  const word = path.map((i) => state.letters[i].toLowerCase()).join('');
  if (word.length < MIN_WORD) {
    renderer.showFeedback(
      `“${word.toUpperCase()}” is too short — words need ${MIN_WORD} letters or more.`,
      'bad',
    );
    return false;
  }
  if (!isValidWord(word)) {
    renderer.showFeedback(
      `“${word.toUpperCase()}” is not in the word list — try another path.`,
      'bad',
    );
    return false;
  }
  if (state.weave.found.some((entry) => entry.word === word)) {
    renderer.showFeedback(
      `“${word.toUpperCase()}” is already woven — find a fresh word.`,
      'bad',
    );
    return false;
  }
  const result = weaveWord(state.weave, word, path);
  state.score += result.points;
  renderer.paintWoven(state.weave);
  renderer.drawThreads(state.weave);
  renderer.showFoundList(state.weave);
  renderer.updateHud(state);
  if (result.broke) {
    renderer.showFeedback(
      `“${word.toUpperCase()}” touched no lit tile — the old tapestry faded, a new weave begins at ×1. +${result.points}`,
      'warn',
    );
  } else {
    renderer.showFeedback(
      `WOVEN! “${word.toUpperCase()}” +${result.points} at ×${result.multiplier} — next word must touch the weave.`,
      'good',
    );
  }
  input.clear();
  renderer.showCurrentWord('');
  return true;
}

/** The trace changed: show the word being spelled. */
function onTrace(path, word) {
  state.tracePath = path;
  state.traceWord = word;
  renderer.paintTrace(path);
  renderer.showCurrentWord(word.toUpperCase());
}

const input = createInput(document, renderer.els.grid, {
  get letters() {
    return state.letters;
  },
  onTrace,
  onSubmit() {
    if (state.screen !== 'play' || state.tracePath.length === 0) return;
    submitPath(state.tracePath);
  },
  onInvalidKey(letter) {
    renderer.showFeedback(
      `No “${letter.toUpperCase()}” next to the trace — try another tile.`,
      'bad',
    );
  },
  onClear() {
    renderer.showCurrentWord('');
    renderer.paintTrace([]);
  },
});

document.getElementById('btn-start').addEventListener('click', () => {
  newGame((Date.now() % 2147483647) || 1);
});
document.getElementById('btn-again').addEventListener('click', () => {
  newGame((Date.now() % 2147483647) || 1);
});
document.getElementById('btn-submit').addEventListener('click', () => {
  if (state.screen === 'play' && state.tracePath.length > 0) {
    submitPath(state.tracePath);
  }
});
document.getElementById('btn-clear').addEventListener('click', () => {
  input.clear();
  renderer.showCurrentWord('');
  renderer.paintTrace([]);
});

// The how-to screen notes how many words the list holds.
document.getElementById('word-count').textContent = String(wordCount());

// A small handle for local testing and for the screenshot scenes: it lets a
// test drive the real rules (submit a path, end the game) without shortcuts.
window.__loom = {
  state,
  newGame,
  submitPath,
  endGame,
  dealPlayableGrid,
};

// Screenshot scenes (?shot=howto|play|end) stage the real game, never a
// mock: the autopilot plays the actual rules forward from a fixed seed.
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state, renderer, newGame, submitPath, endGame);
} else {
  renderer.showScreen('title');
  state.screen = 'title';
}
