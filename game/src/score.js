// LETTERLOOM — scoring.
// Score = word length x weave multiplier, plus a bonus for long words.
// The multiplier is the length of the current unbroken weave (1 for the
// first word of a weave, 2 for the next linked word, and so on).

/** Points for a word of `length` woven at `multiplier`. */
export function wordPoints(length, multiplier) {
  const bonus = length >= 6 ? (length - 5) * 5 : 0;
  return length * multiplier + bonus;
}

/** The long-word bonus alone, for the score breakdown on the end screen. */
export function longWordBonus(length) {
  return length >= 6 ? (length - 5) * 5 : 0;
}
