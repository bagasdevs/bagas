// A finger on a picture either paints its colours or scrolls the page.

const HOLD_MS = 250
const SLOP = 4 // CSS pixels a resting finger may tremble
const LEAN = 0.7 // sideways share of a stroke, about 35 degrees off the vertical

// `dx` and `dy` count from where the finger came down, `held` in milliseconds.
export function wantsToPaint(dx, dy, held) {
  if (held >= HOLD_MS) return true
  return Math.hypot(dx, dy) >= SLOP && Math.abs(dx) > LEAN * Math.abs(dy)
}
