// LETTERLOOM — rendering.
// Everything the player sees: the tile grid, the coloured threads that link
// woven words across it, the HUD (score, multiplier, timer), feedback text,
// the found-words list, and the three screens (how-to, play, end). No game
// rules live here — this file only paints state other files own.

import { GRID_SIZE, rowOf, colOf } from './grid.js';

const SCREENS = ['title', 'play', 'end'];

/** Build the renderer around the page's elements. */
export function createRenderer(doc) {
  const $ = (id) => doc.getElementById(id);
  const els = {
    screens: {
      title: $('screen-title'),
      play: $('screen-play'),
      end: $('screen-end'),
    },
    grid: $('grid'),
    threads: $('threads'),
    board: $('board'),
    score: $('hud-score'),
    multiplier: $('hud-multiplier'),
    timer: $('hud-timer'),
    words: $('hud-words'),
    currentWord: $('current-word'),
    feedback: $('feedback'),
    foundList: $('found-list'),
    foundCount: $('found-count'),
    endScore: $('end-score'),
    endWords: $('end-words'),
    endBest: $('end-best'),
    endBreaks: $('end-breaks'),
    endTapestry: $('end-tapestry'),
    endTitle: $('end-title'),
  };

  /** Show one screen, hide the others. */
  function showScreen(name) {
    for (const key of SCREENS) {
      els.screens[key].classList.toggle('hidden', key !== name);
    }
  }

  /** Build the 25 tile buttons for a fresh grid of letters. */
  function buildGrid(letters) {
    els.grid.innerHTML = '';
    els.threads.innerHTML = '';
    letters.forEach((letter, index) => {
      const tile = doc.createElement('button');
      tile.type = 'button';
      tile.className = 'tile';
      tile.textContent = letter;
      tile.dataset.index = String(index);
      tile.dataset.row = String(rowOf(index));
      tile.dataset.col = String(colOf(index));
      tile.setAttribute('aria-label', `Tile ${letter}`);
      els.grid.appendChild(tile);
    });
  }

  /** Centre of a tile, in board pixels (for the thread lines). */
  function tileCentre(index) {
    const tile = els.grid.children[index];
    return {
      x: tile.offsetLeft + tile.offsetWidth / 2,
      y: tile.offsetTop + tile.offsetHeight / 2,
    };
  }

  /** Draw one coloured thread per woven word, tile to tile, into `svg`. */
  function drawThreadsInto(svg, centre, weave) {
    svg.innerHTML = '';
    const box = svg.parentElement;
    svg.setAttribute('viewBox', `0 0 ${box.offsetWidth} ${box.offsetHeight}`);
    for (const entry of weave.found) {
      if (entry.path.length < 2) continue;
      const joined = entry.path
        .map((i) => centre(i))
        .map((p) => `${p.x},${p.y}`)
        .join(' ');
      // Dark casing underlay so the thread reads against every tile colour.
      const casing = doc.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      casing.setAttribute('points', joined);
      casing.setAttribute('fill', 'none');
      casing.setAttribute('stroke', '#1b2340');
      casing.setAttribute('stroke-width', '14');
      casing.setAttribute('stroke-linecap', 'round');
      casing.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(casing);
      const line = doc.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      line.setAttribute('points', joined);
      line.setAttribute('fill', 'none');
      line.setAttribute('stroke', entry.colour);
      line.setAttribute('stroke-width', '10');
      line.setAttribute('stroke-linecap', 'round');
      line.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(line);
    }
  }

  /** Draw the woven threads across the play board. */
  function drawThreads(weave) {
    drawThreadsInto(els.threads, tileCentre, weave);
  }

  /** Light every woven tile in its word's thread colour. */
  function paintWoven(weave) {
    for (const tile of els.grid.children) {
      const hit = weave.wovenTiles.get(tile.dataset.index);
      tile.classList.toggle('woven', Boolean(hit));
      if (hit) {
        tile.style.setProperty('--thread', hit.colour);
      } else {
        tile.style.removeProperty('--thread');
      }
    }
  }

  /** Highlight the tiles of the word being traced right now. */
  function paintTrace(path) {
    const inPath = new Set(path);
    for (const tile of els.grid.children) {
      tile.classList.toggle('tracing', inPath.has(Number(tile.dataset.index)));
    }
  }

  /** Show the word the player is tracing, or the hint text when empty. */
  function showCurrentWord(text) {
    els.currentWord.textContent = text || 'Trace a word…';
    els.currentWord.classList.toggle('empty', !text);
  }

  /** Feedback line under the grid: good news, bad news, or a hint. */
  function showFeedback(text, kind = 'info') {
    els.feedback.textContent = text;
    els.feedback.dataset.kind = kind;
  }

  /** Score, multiplier, timer and word count in the HUD. */
  function updateHud(state) {
    els.score.textContent = String(state.score);
    els.multiplier.textContent = `×${state.weave.chain.length + 1}`;
    els.multiplier.classList.toggle(
      'hot',
      state.weave.chain.length >= 2,
    );
    const left = Math.max(0, Math.ceil(state.timeLeftMs / 1000));
    const mm = Math.floor(left / 60);
    const ss = String(left % 60).padStart(2, '0');
    els.timer.textContent = `${mm}:${ss}`;
    els.timer.classList.toggle('low', left <= 30);
    els.words.textContent = String(state.weave.found.length);
  }

  /** The list of words found so far, newest first. */
  function showFoundList(weave) {
    els.foundList.innerHTML = '';
    els.foundCount.textContent = String(weave.found.length);
    const items = [...weave.found].reverse();
    for (const entry of items) {
      const li = doc.createElement('li');
      const dot = doc.createElement('span');
      dot.className = 'dot';
      dot.style.background = entry.colour;
      const word = doc.createElement('b');
      word.textContent = entry.word.toUpperCase();
      const pts = doc.createElement('span');
      pts.className = 'pts';
      pts.textContent = `+${entry.points} ×${entry.multiplier}`;
      li.append(dot, word, pts);
      els.foundList.appendChild(li);
    }
  }

  /** Fill the end screen: final tapestry, score and breakdown. */
  function showEnd(state) {
    els.endTitle.textContent =
      state.weave.found.length === 0
        ? 'No words woven yet!'
        : 'Time’s up — your tapestry is finished!';
    els.endScore.textContent = String(state.score);
    els.endBest.textContent = `Best weave: ${state.weave.bestChain} word${state.weave.bestChain === 1 ? '' : 's'} in a row`;
    els.endBreaks.textContent =
      state.weave.breaks === 0
        ? 'Never broke the weave — flawless!'
        : `Weave broken ${state.weave.breaks} time${state.weave.breaks === 1 ? '' : 's'}`;
    els.endWords.innerHTML = '';
    for (const entry of state.weave.found) {
      const li = doc.createElement('li');
      const dot = doc.createElement('span');
      dot.className = 'dot';
      dot.style.background = entry.colour;
      const word = doc.createElement('b');
      word.textContent = entry.word.toUpperCase();
      const pts = doc.createElement('span');
      pts.className = 'pts';
      pts.textContent = `+${entry.points}`;
      li.append(dot, word, pts);
      els.endWords.appendChild(li);
    }
    // The finished tapestry: a still copy of the grid with woven tiles lit,
    // and the same bold threads stitched across it as on the play board.
    els.endTapestry.innerHTML = '';
    const cells = [];
    for (let i = 0; i < state.letters.length; i += 1) {
      const cell = doc.createElement('div');
      cell.className = 'mini-tile';
      cell.textContent = state.letters[i];
      const hit = state.weave.wovenTiles.get(String(i));
      if (hit) {
        cell.classList.add('woven');
        cell.style.setProperty('--thread', hit.colour);
      }
      els.endTapestry.appendChild(cell);
      cells.push(cell);
    }
    // The end screen is still hidden when showEnd runs (endGame shows it
    // just after), so show it first — tile centres read as 0 while hidden.
    showScreen('end');
    els.endTapestry.style.position = 'relative';
    const overlay = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.position = 'absolute';
    overlay.style.inset = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.pointerEvents = 'none';
    overlay.style.zIndex = '2';
    els.endTapestry.appendChild(overlay);
    const miniCentre = (index) => {
      const cell = cells[index];
      return {
        x: cell.offsetLeft + cell.offsetWidth / 2,
        y: cell.offsetTop + cell.offsetHeight / 2,
      };
    };
    drawThreadsInto(overlay, miniCentre, state.weave);
  }

  return {
    els,
    showScreen,
    buildGrid,
    drawThreads,
    paintWoven,
    paintTrace,
    showCurrentWord,
    showFeedback,
    updateHud,
    showFoundList,
    showEnd,
  };
}
