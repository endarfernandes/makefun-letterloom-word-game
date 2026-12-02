# LETTERLOOM — Weave Words Into a Tapestry

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/endarfernandes/makefun-letterloom-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/endarfernandes/makefun-letterloom-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for the make.fun
`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01` bounty
("Build a Word Game People Want to Play"). It runs in desktop Chrome from
static files, with no install and no network.

## The game

**LETTERLOOM** — a 5×5 grid of letters. Trace a word by dragging across
touching tiles, or just type it. The twist: **every valid word stays woven**
— its tiles stay lit in a thread colour — and your next word must share at
least one lit tile with the weave. Each linked word raises a visible
multiplier (×2, ×3, …). A word that touches no lit tile breaks the weave:
the old tapestry fades, the multiplier resets to ×1, and a new weave
begins. Score = word length × weave multiplier + a bonus for long words.
One game lasts 3 minutes; the end screen shows the finished tapestry,
every word found, the best weave, and the score.

## How to play

1. **Trace a word** — drag across adjacent tiles (including diagonals), or
   type the letters. Words are 3–8 letters, from a hand-written list of
   1,186 common English words.
2. **It stays woven** — a valid word lights up in its thread colour and
   stays on the grid. Threads stitch each word's tiles together.
3. **Touch the weave** — the next word must share a lit tile, or the weave
   breaks and the multiplier resets.

Controls: mouse drag across tiles, or type + Enter. Backspace steps back,
Esc clears, the Submit button works for click-by-click play.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `game/index.html` + `game/style.css` — the page and its loom theme.
- `game/src/main.js` — the game: screens, clock, and the rules.
- `game/src/grid.js` — the 5×5 letter grid, adjacency, word search.
- `game/src/words.js` — 1,186 common English words, written by hand.
- `game/src/weave.js` — the weave: lit tiles, chain, multiplier, breaks.
- `game/src/score.js` — length × multiplier + long-word bonus.
- `game/src/render.js` — tiles, threads, HUD, feedback, end screen.
- `game/src/input.js` — mouse drag / click and keyboard tracing.
- `game/src/shots.js` — the three screenshot scenes (real play, fixed seed).
- `game/src/random.js` — the seeded random generator.
- `main.ts` — the make.fun hand-in (copies game/ + screenshots/, writes dossier.json).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — 3 real browser renders: how-to, play, end.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zpp83a0k&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
