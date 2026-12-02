// LETTERLOOM — seeded random numbers.
// One tiny deterministic generator (mulberry32) so a screenshot seed always
// deals the same grid, and normal play gets a fresh deal from the clock.

/** Make a random function seeded by a 32-bit integer. */
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from `items` using the given random function. */
export function pick(random, items) {
  return items[Math.floor(random() * items.length)];
}
