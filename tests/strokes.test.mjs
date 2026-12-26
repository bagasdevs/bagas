import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PHONE_STYLES, STYLES, durationOf, strokesBetween } from '../src/lib/strokes.mjs'

const [zigzag, infinity, spiral, , slices] = STYLES
const distance = ([ax, ay], [bx, by]) => Math.hypot(ax - bx, ay - by)
const samples = ({ at }) => Array.from({ length: 501 }, (_, i) => at(i / 500))

// What a device that draws a frame every `ms` paints in one round.
const play = (style, ms) => {
  const frames = []
  for (let time = 0; time < durationOf(style); time += ms) frames.push(strokesBetween(style, time, time + ms))
  return frames.flat()
}

test('the hand never leaves the picture', () => {
  for (const style of [...STYLES, ...PHONE_STYLES]) {
    for (const [x, y] of style.flatMap(samples)) {
      assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1, `${x}, ${y}`)
    }
  }
})

test('no move jumps within itself', () => {
  for (const points of STYLES.flat().map(samples)) {
    for (let i = 1; i < points.length; i++) assert.ok(distance(points[i - 1], points[i]) < 0.02)
  }
})

test('the hand never slows to a crawl', () => {
  for (const [styles, width, height] of [[STYLES, 1440, 620], [PHONE_STYLES, 375, 438]]) {
    for (const style of styles) {
      const travelled = (from, to) => strokesBetween(style, from, to)
        .reduce((sum, [a, b]) => sum + Math.hypot((b[0] - a[0]) * width, (b[1] - a[1]) * height), 0)
      const parts = 25
      const part = durationOf(style) / parts
      const mean = travelled(0, durationOf(style)) / parts
      for (let i = 0; i < parts; i++) assert.ok(travelled(i * part, (i + 1) * part) > mean / 3, `part ${i}`)
    }
  }
})

test('a slow frame around a corner paints right into the corner', () => {
  const strokes = strokesBetween(zigzag, zigzag[0].ms - 80, zigzag[0].ms + 80)
  assert.ok(strokes.some(([, to]) => distance(to, zigzag[0].at(1)) < 1e-9))
})

test('a slow device still draws round curves, not a polygon', () => {
  for (const [from, to] of play(infinity, 300)) assert.ok(distance(from, to) < 0.08)
})

test('the slices stay apart on any device: a jump between rows is not painted', () => {
  for (const ms of [7, 16, 130, 900]) {
    const strokes = play(slices, ms)
    for (const [from, to] of strokes) assert.equal(from[1], to[1])
    assert.equal(new Set(strokes.map(([from]) => from[1])).size, 4)
  }
})

test('the trail has no holes between frames and reaches the end', () => {
  for (const style of [zigzag, infinity, spiral]) {
    const strokes = play(style, 130)
    for (let i = 1; i < strokes.length; i++) assert.ok(distance(strokes[i - 1][1], strokes[i][0]) < 1e-9)
    assert.deepEqual(strokes.at(-1)[1], style.at(-1).at(1))
  }
})
