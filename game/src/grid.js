// LETTERLOOM — the letter grid.
// Deals a 5x5 grid of letters from an English-frequency bag, checks the deal
// actually holds enough findable words, and re-deals (same seed stream) when
// it does not. Also answers adjacency and finds words on the grid, which the
// typing input and the screenshot autopilot both use.

import { WORD_SET } from './words.js';
import { makeRandom, pick } from './random.js';

export const GRID_SIZE = 5;
export const MIN_WORD = 3;
export const MAX_WORD = 8;

/** Letter bag weighted like English text, so common letters show up often. */
const LETTER_BAG =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOO' +
  'NNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGG' +
  'BBCCMMPPFFHHVVWWYYKJXQZ';

/** Every prefix of every word, for pruning the word search. */
const PREFIX_SET = new Set();
for (const word of WORD_SET) {
  for (let end = 1; end < word.length; end += 1) {
    PREFIX_SET.add(word.slice(0, end));
  }
}

/** Row and column of a flat grid index. */
export function rowOf(index) {
  return Math.floor(index / GRID_SIZE);
}

/** Row and column of a flat grid index. */
export function colOf(index) {
  return index % GRID_SIZE;
}

/** True when two tiles touch, including diagonally, and are not the same. */
export function areAdjacent(a, b) {
  if (a === b) return false;
  const dr = Math.abs(rowOf(a) - rowOf(b));
  const dc = Math.abs(colOf(a) - colOf(b));
  return dr <= 1 && dc <= 1;
}

/** All neighbours of a tile, in reading order. */
export function neighbours(index) {
  const out = [];
  const r = rowOf(index);
  const c = colOf(index);
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
        out.push(nr * GRID_SIZE + nc);
      }
    }
  }
  return out;
}

/** Deal one grid of letters from the random stream. */
function dealLetters(random) {
  const letters = [];
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i += 1) {
    letters.push(pick(random, LETTER_BAG));
  }
  return letters;
}

/**
 * Find every word of length >= 3 the grid holds, as { word, path } pairs
 * (path = tile indexes in trace order). Stops after `limit` finds.
 */
export function findWords(letters, limit = 400) {
  const found = [];
  const seen = new Set();
  const visited = new Array(letters.length).fill(false);

  function walk(index, word, path) {
    if (found.length >= limit) return;
    const next = word + letters[index].toLowerCase();
    if (next.length >= MIN_WORD && WORD_SET.has(next) && !seen.has(next)) {
      seen.add(next);
      found.push({ word: next, path: [...path, index] });
    }
    if (next.length >= MAX_WORD || !PREFIX_SET.has(next)) return;
    visited[index] = true;
    for (const n of neighbours(index)) {
      if (!visited[n]) walk(n, next, [...path, index]);
    }
    visited[index] = false;
  }

  for (let start = 0; start < letters.length; start += 1) {
    if (found.length >= limit) break;
    walk(start, '', []);
  }
  return found;
}

/**
 * Deal a grid that holds at least `minWords` findable words. Returns the
 * letters plus the words found on them, so the caller never re-searches.
 */
export function dealPlayableGrid(seed, minWords = 24) {
  const random = makeRandom(seed);
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const letters = dealLetters(random);
    const words = findWords(letters, minWords + 40);
    if (words.length >= minWords) return { letters, words };
  }
  // Extremely unlikely: fall back to the last deal whatever it holds.
  const letters = dealLetters(random);
  return { letters, words: findWords(letters, 64) };
}
