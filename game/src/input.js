// LETTERLOOM — input.
// Two ways to trace a word: drag across tiles with the mouse (or click tile
// by tile, then Submit), and type it on the keyboard — each keystroke
// re-solves the typed letters to a path on the grid, Backspace steps back,
// Enter submits. This file only builds paths; the game itself decides if a
// path is a word.

import { areAdjacent, neighbours } from './grid.js';

/**
 * Wire up the grid and the keyboard.
 * `hooks` supplies: letters (current grid), onTrace(path, word),
 * onSubmit(), onInvalidKey(letter), onClear().
 */
export function createInput(doc, gridEl, hooks) {
  let path = [];
  let pressing = false;
  let moved = false;

  /** The word the current path spells. */
  function pathWord() {
    return path.map((i) => hooks.letters[i].toLowerCase()).join('');
  }

  /** Tell the game the trace changed. */
  function emitTrace() {
    hooks.onTrace(path, pathWord());
  }

  /** Add a tile to the trace when the move is legal; true when added. */
  function extend(index) {
    if (path.length === 0) {
      path = [index];
      emitTrace();
      return true;
    }
    const last = path[path.length - 1];
    if (index === last) return false;
    const at = path.indexOf(index);
    if (at !== -1) {
      // Stepping back onto an earlier tile rewinds the trace to it.
      path = path.slice(0, at + 1);
      emitTrace();
      return true;
    }
    if (areAdjacent(last, index)) {
      path = [...path, index];
      emitTrace();
      return true;
    }
    return false;
  }

  /** Start a fresh trace at one tile. */
  function restart(index) {
    path = [index];
    emitTrace();
  }

  /** Clear the trace (Escape, Clear button, after a submit). */
  function clear() {
    if (path.length === 0) return;
    path = [];
    emitTrace();
  }

  /**
   * Find a path spelling `word` on the grid, or null when none exists.
   * A plain greedy hop can paint itself into a corner (the right letter
   * exists, just not next to the tile greedily picked), so typing re-solves
   * the whole word from scratch each keystroke, preferring a path that
   * starts where the current trace starts so tiles do not jump around.
   */
  function solveWord(word) {
    const lower = word.toLowerCase();
    const visited = new Array(hooks.letters.length).fill(false);
    function dfs(pos, index, path) {
      if (hooks.letters[index].toLowerCase() !== lower[pos]) return null;
      const next = [...path, index];
      if (pos === lower.length - 1) return next;
      visited[index] = true;
      for (const n of neighbours(index)) {
        if (visited[n]) continue;
        const found = dfs(pos + 1, n, next);
        if (found) return found;
      }
      visited[index] = false;
      return null;
    }
    const starts = [];
    if (path.length > 0) starts.push(path[0]);
    for (let i = 0; i < hooks.letters.length; i += 1) {
      if (!starts.includes(i)) starts.push(i);
    }
    for (const start of starts) {
      const solved = dfs(0, start, []);
      if (solved) return solved;
    }
    return null;
  }

  /** Handle a click or the start of a drag on a tile. */
  function pressTile(index) {
    pressing = true;
    moved = false;
    if (path.length > 0 && path[path.length - 1] !== index) {
      if (!extend(index)) restart(index);
    } else if (path.length === 0) {
      restart(index);
    }
  }

  /** The tile under the pointer right now, or null. */
  function tileAt(clientX, clientY) {
    const el = doc.elementFromPoint(clientX, clientY);
    const tile = el && el.closest ? el.closest('.tile') : null;
    if (!tile || !gridEl.contains(tile)) return null;
    return Number(tile.dataset.index);
  }

  gridEl.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const index = tileAt(event.clientX, event.clientY);
    if (index === null) return;
    pressTile(index);
  });

  doc.addEventListener('pointermove', (event) => {
    if (!pressing) return;
    const index = tileAt(event.clientX, event.clientY);
    if (index === null || index === path[path.length - 1]) return;
    if (extend(index)) moved = true;
  });

  doc.addEventListener('pointerup', () => {
    if (!pressing) return;
    pressing = false;
    // A real drag ends the word; a plain click leaves the trace open so
    // the player can keep clicking tiles, then Submit.
    if (moved && path.length > 0) {
      hooks.onSubmit();
    }
  });

  doc.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    if (event.key === 'Enter') {
      if (path.length > 0) hooks.onSubmit();
      event.preventDefault();
      return;
    }
    if (event.key === 'Backspace') {
      path = path.slice(0, -1);
      emitTrace();
      event.preventDefault();
      return;
    }
    if (event.key === 'Escape') {
      clear();
      hooks.onClear();
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key)) {
      const letter = event.key.toLowerCase();
      const typed = pathWord() + letter;
      if (typed.length > 8) {
        hooks.onInvalidKey(letter);
        event.preventDefault();
        return;
      }
      const solved = solveWord(typed);
      if (solved === null) {
        hooks.onInvalidKey(letter);
      } else {
        path = solved;
        emitTrace();
      }
      event.preventDefault();
    }
  });

  return { clear, getPath: () => [...path] };
}
