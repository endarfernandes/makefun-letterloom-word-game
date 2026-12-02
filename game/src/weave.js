// LETTERLOOM — the weave.
// The twist: a valid word stays WOVEN (its tiles stay lit in a thread
// colour) and the next word must share at least one lit tile with the weave.
// Each linked word raises the multiplier; a word sharing no lit tile breaks
// the weave, the old tapestry fades, and a fresh weave begins.

import { wordPoints } from './score.js';

/** Thread colours, one per woven word, cycling. */
export const THREAD_COLOURS = [
  '#f2a71b', // amber
  '#e85d75', // rose
  '#2bb3a3', // teal
  '#8b7cf6', // violet
  '#f27d3a', // orange
];

/** A fresh weave state: nothing woven yet. */
export function newWeave() {
  return {
    /** Map "row,col" -> { wordIndex, colour } for every lit tile. */
    wovenTiles: new Map(),
    /** Words in the current unbroken chain, in order. */
    chain: [],
    /** Every word found this game, in order, with its points. */
    found: [],
    /** Best chain length reached this game. */
    bestChain: 0,
    /** How many times the weave has broken this game. */
    breaks: 0,
  };
}

/** Key for a tile index in the woven map. */
export function tileKey(index) {
  return String(index);
}

/** The multiplier the next linked word will score at. */
export function currentMultiplier(weave) {
  return weave.chain.length + 1;
}

/** True when the word's path touches at least one lit tile. */
export function touchesWeave(weave, path) {
  if (weave.wovenTiles.size === 0) return true;
  return path.some((index) => weave.wovenTiles.has(tileKey(index)));
}

/**
 * Weave a valid word in. Returns { points, multiplier, broke, bonus }.
 * A word that does not touch the weave breaks it first: the old tapestry
 * clears and this word starts a fresh weave at x1.
 */
export function weaveWord(weave, word, path) {
  const linked = touchesWeave(weave, path);
  let broke = false;
  if (!linked) {
    broke = true;
    weave.breaks += 1;
    weave.wovenTiles.clear();
    weave.chain = [];
  }
  const multiplier = weave.chain.length + 1;
  const points = wordPoints(word.length, multiplier);
  const colour = THREAD_COLOURS[weave.found.length % THREAD_COLOURS.length];
  const entry = {
    word,
    path: [...path],
    points,
    multiplier,
    colour,
    broke,
  };
  for (const index of path) {
    weave.wovenTiles.set(tileKey(index), {
      wordIndex: weave.found.length,
      colour,
    });
  }
  weave.chain.push(entry);
  weave.found.push(entry);
  if (weave.chain.length > weave.bestChain) {
    weave.bestChain = weave.chain.length;
  }
  return { points, multiplier, broke, entry };
}
