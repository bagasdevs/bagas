import assert from 'node:assert/strict'
import { test } from 'node:test'
import { coverCrop, cool, drawVeil, makeBands, makeTears, packHex, paint, quantize, stamp } from '../src/lib/dither.mjs'

const fill = (w, h, [r, g, b]) => {
  const px = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < px.length; i += 4) px.set([r, g, b, 255], i)
  return px
}
const count = (cells, value) => cells.reduce((n, c) => n + (c === value), 0)

test('black stays ground and white becomes solid light', () => {
  assert.equal(count(quantize(fill(8, 8, [0, 0, 0]), 8, 8), 0), 64)
  assert.equal(count(quantize(fill(8, 8, [255, 255, 255]), 8, 8), 2), 64)
})

test('a quarter-bright area is an even mix of ground and mid dots', () => {
  const cells = quantize(fill(8, 8, [64, 64, 64]), 8, 8)
  assert.equal(count(cells, 0), 32)
  assert.equal(count(cells, 1), 32)
})

test('red areas light up in the accent, cream and skin do not', () => {
  assert.ok(count(quantize(fill(8, 8, [220, 100, 90]), 8, 8), 3) > 32)
  assert.equal(count(quantize(fill(8, 8, [225, 212, 190]), 8, 8), 3), 0)
  assert.equal(count(quantize(fill(8, 8, [205, 155, 125]), 8, 8), 3), 0)
})

test('fade dissolves the picture into the ground at the chosen edge only', () => {
  const w = 16
  const h = 32
  const cells = quantize(fill(w, h, [255, 255, 255]), w, h, { fade: { bottom: 0.5 } })
  assert.equal(count(cells.subarray((h - 1) * w), 0), w)
  assert.equal(count(cells.subarray(0, w), 2), w)
})

test('a left fade dissolves the left side and leaves the right side solid', () => {
  const cells = quantize(fill(32, 8, [255, 255, 255]), 32, 8, { fade: { left: 0.5 } })
  for (let y = 0; y < 8; y++) {
    assert.equal(cells[y * 32], 0)
    assert.equal(cells[y * 32 + 31], 2)
  }
})

test('gain brightens a picture and gamma above 1 darkens it', () => {
  const lit = options => 64 - count(quantize(fill(8, 8, [64, 64, 64]), 8, 8, options), 0)
  assert.ok(lit({ gain: 1.5 }) > lit())
  assert.ok(lit({ gamma: 1.5 }) < lit())
})

test('paint maps cells to colours and shifts only torn rows, wrapping around', () => {
  const colors = Uint32Array.of(10, 11, 12, 13)
  const cells = Uint8Array.of(0, 1, 2, 0, 1, 2)
  const out = new Uint32Array(6)
  paint(cells, 3, colors, [{ y: 1, height: 1, shift: 1, accent: false }], out)
  assert.deepEqual([...out], [10, 11, 12, 12, 10, 11])
})

test('an accent tear recolours lit cells but leaves the ground dark', () => {
  const colors = Uint32Array.of(10, 11, 12, 13)
  const out = new Uint32Array(3)
  paint(Uint8Array.of(0, 1, 2), 3, colors, [{ y: 0, height: 1, shift: -1, accent: true }], out)
  assert.deepEqual([...out], [13, 13, 10])
})

test('tears never reach outside the picture', () => {
  for (const extreme of [0, 0.999999]) {
    for (const h of [1, 5, 200]) {
      for (const t of makeTears(h, 6, () => extreme)) {
        assert.ok(t.y >= 0 && t.height >= 1 && t.y + t.height <= h, JSON.stringify({ h, t }))
      }
    }
  }
})

test('tears can be thicker and thrown further, up to the asked limits', () => {
  const [left] = makeTears(100, 1, () => 0, { thickness: 0.2, reach: 40 })
  const [right] = makeTears(100, 1, () => 0.999999, { thickness: 0.2, reach: 40 })
  assert.equal(left.shift, -40)
  assert.deepEqual([right.shift, right.height], [40, 20])
})

test('packHex writes the bytes ImageData expects, with or without padding', () => {
  const bytes = hex => [...new Uint8Array(Uint32Array.of(packHex(hex)).buffer)]
  assert.deepEqual(bytes('#ff7d68'), [255, 125, 104, 255])
  assert.deepEqual(bytes(' #070a1e'), [7, 10, 30, 255])
})

test('coverCrop keeps the box ratio and stays inside the source', () => {
  for (const [bw, bh] of [[3000, 200], [200, 3000], [1600, 900]]) {
    for (const focus of [0, 0.5, 1]) {
      const c = coverCrop(1920, 1080, bw, bh, focus, focus)
      assert.ok(Math.abs(c.w / c.h - bw / bh) < 1e-6)
      assert.ok(c.x >= 0 && c.y >= 0 && c.x + c.w <= 1920 + 1e-6 && c.y + c.h <= 1080 + 1e-6)
    }
  }
})

test('coverCrop focus picks which side is kept', () => {
  assert.equal(coverCrop(200, 100, 100, 100, 0, 0.5).x, 0)
  assert.equal(coverCrop(200, 100, 100, 100, 1, 0.5).x, 100)
  assert.equal(coverCrop(100, 200, 100, 100, 0.5, 1).y, 100)
})

test('stamp heats a disc around the pointer', () => {
  const heat = new Float32Array(5 * 3)
  stamp(heat, 5, 3, 3, 1, 1)
  assert.deepEqual([...heat], [
    0, 0, 0, 1, 0,
    0, 0, 1, 1, 1,
    0, 0, 0, 1, 0
  ])
})

test('stamp at an edge does not wrap to the other side', () => {
  const left = new Float32Array(5 * 3)
  stamp(left, 5, 3, -1, 1, 1)
  assert.deepEqual([...left], [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  const right = new Float32Array(5 * 3)
  stamp(right, 5, 3, 5, 1, 1)
  assert.deepEqual([...right], [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0])
})

test('a passing pointer does not shorten a trail that was made to last', () => {
  const heat = new Float32Array(1)
  stamp(heat, 1, 1, 0, 0, 1, 3)
  stamp(heat, 1, 1, 0, 0, 1)
  assert.equal(heat[0], 3)
})

test('heat cools to exactly zero and then reports that nothing is left', () => {
  const heat = Float32Array.of(1, 0.5)
  assert.equal(cool(heat, 0.6), true)
  assert.equal(cool(heat, 0.6), false)
  assert.deepEqual([...heat], [0, 0])
})

const VEIL = { ground: 1, mid: 2, accent: 3 }
const LUCK = [
  () => 0,
  () => 0.999999,
  ...[3, 7, 11].map(seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)
]
const veilAt = (w, h, bands, t) => {
  const out = new Uint32Array(w * h)
  drawVeil(out, w, bands, t, VEIL)
  return out
}

test('the bands of the veil fill any height without gaps', () => {
  for (const random of LUCK) {
    for (const h of [5, 271, 300]) {
      let y = 0
      for (const band of makeBands(h, random)) {
        assert.equal(band.y, y)
        y += band.height
      }
      assert.equal(y, h)
    }
  }
})

test('the veil shows the whole page at 0 and nothing of it at 1, whatever the luck', () => {
  for (const random of LUCK) {
    const bands = makeBands(271, random)
    assert.equal(count(veilAt(125, 271, bands, 0), 0), 125 * 271)
    assert.equal(count(veilAt(125, 271, bands, 1), 0), 0)
  }
})

test('a dot of the veil flashes in the colour of its band before it turns to ground', () => {
  for (const accent of [false, true]) {
    const bands = makeBands(40, LUCK[2]).map(band => ({ ...band, accent }))
    const seen = Array.from({ length: 16 * 40 }, () => [])
    for (let step = 0; step <= 200; step++) {
      veilAt(16, 40, bands, step / 200).forEach((dot, i) => {
        if (seen[i].at(-1) !== dot) seen[i].push(dot)
      })
    }
    for (const colours of seen) assert.deepEqual(colours, [0, accent ? VEIL.accent : VEIL.mid, VEIL.ground])
  }
})

test('covering again halfway through clearing never shows more of the page or repeats a flash', () => {
  const w = 40
  const h = 60
  const out = veilAt(w, h, makeBands(h, LUCK[2]), 0.5)
  const before = out.slice()
  assert.ok(count(before, 0) > 0 && count(before, VEIL.ground) > 0)
  const bands = makeBands(h, LUCK[3])
  for (const t of [0, 0.3, 0.6, 1]) {
    drawVeil(out, w, bands, t, VEIL, true)
    before.forEach((dot, i) => { if (dot) assert.equal(out[i], VEIL.ground) })
  }
  assert.equal(count(out, VEIL.ground), w * h)
})
