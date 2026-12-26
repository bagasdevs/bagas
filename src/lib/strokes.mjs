// The ways HoverDemo.vue strokes the picture. A style is a list of moves; `at` maps 0..1 to shares
// of the picture's width and height. Between two moves the hand may jump, and paints nothing there.

const TURN = 2 * Math.PI
const GATE = [0.5, 0.42] // the opening of the stone gate

const line = (ms, from, to) => ({ ms, at: t => from.map((start, axis) => start + (to[axis] - start) * t) })

const CORNERS = [[0.2, 0.02], [0.8, 0.2], [0.2, 0.39], [0.8, 0.57], [0.2, 0.74]]
const zigzag = [
  ...CORNERS.slice(1).map((corner, i) => line(335, CORNERS[i], corner)),
  line(210, CORNERS.at(-1), [0.5, 0.55])
]

const infinity = [{
  ms: 1625,
  at: t => [GATE[0] + 0.32 * Math.sin(TURN * t), GATE[1] + 0.26 * Math.sin(2 * TURN * t)]
}]

// Turns faster as it tightens, or the hand would crawl into the gate.
const spiral = [{
  ms: 1625,
  at: t => {
    const radius = Math.sqrt(1 - t)
    const angle = 2 * TURN * (1 - radius)
    return [GATE[0] - 0.32 * radius * Math.sin(angle), GATE[1] - 0.4 * radius * Math.cos(angle)]
  }
}]

// Sits higher than the others, or the tap at its end would hide behind the name.
const loops = [{
  ms: 1750,
  at: t => {
    const angle = 3 * TURN * t
    return [0.24 + 0.52 * t + 0.12 * Math.sin(angle), 0.34 + 0.22 * Math.cos(angle)]
  }
}]

// The third row, the first, the fourth, then the second, so the hand ends in the gate.
const slices = [
  line(335, [0.18, 0.62], [0.62, 0.62]),
  line(335, [0.72, 0.08], [0.28, 0.08]),
  line(335, [0.32, 0.89], [0.76, 0.89]),
  line(335, [0.94, 0.35], [0.5, 0.35])
]

export const STYLES = [zigzag, infinity, spiral, loops, slices]

// A thumb's trail is wide for a phone's small picture, so there the paths keep closer to the gate.
// The round ones shrink in height too: a tall picture would stretch them. The way is several times
// shorter than on a wide screen, so it takes less time, or the hand would creep.
const pull = (style, across, down) => style.map(({ ms, at }) => ({
  ms: ms * 0.75,
  at: t => {
    const [x, y] = at(t)
    return [GATE[0] + (x - GATE[0]) * across, GATE[1] + (y - GATE[1]) * down]
  }
}))

export const PHONE_STYLES = [
  pull(zigzag, 0.75, 1),
  pull(infinity, 0.75, 0.5),
  pull(spiral, 0.75, 0.6),
  pull(loops, 0.75, 0.6),
  pull(slices, 0.75, 1)
]

export const durationOf = style => style.reduce((sum, { ms }) => sum + ms, 0)

const PIECE_MS = 12 // a slower frame paints several pieces, or its curves would turn into corners

// Starts and ends a move at half its pace. A full stop there would make the hand look slow.
const ease = t => t - Math.sin(TURN * t) / (2 * TURN)

// The [from, to] pairs to paint between two moments of a round, in milliseconds.
export function strokesBetween(style, before, now) {
  const strokes = []
  let start = 0
  for (const { ms, at } of style) {
    const [from, to] = [before, now].map(time => Math.min(1, Math.max(0, (time - start) / ms)))
    const pieces = Math.ceil(((to - from) * ms) / PIECE_MS)
    const point = i => at(ease(from + ((to - from) * i) / pieces))
    for (let i = 1; i <= pieces; i++) strokes.push([point(i - 1), point(i)])
    start += ms
  }
  return strokes
}
