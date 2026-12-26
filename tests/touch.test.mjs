import assert from 'node:assert/strict'
import { test } from 'node:test'
import { wantsToPaint } from '../src/lib/touch.mjs'

test('a quick swipe up or down scrolls, even when the thumb drifts a little', () => {
  assert.equal(wantsToPaint(0, -20, 40), false)
  assert.equal(wantsToPaint(8, 20, 40), false)
  assert.equal(wantsToPaint(-8, -20, 40), false)
})

test('a sideways or diagonal stroke paints at once', () => {
  assert.equal(wantsToPaint(20, 0, 40), true)
  assert.equal(wantsToPaint(-15, 15, 40), true)
  assert.equal(wantsToPaint(15, -15, 40), true)
})

test('after holding still, any direction paints', () => {
  assert.equal(wantsToPaint(0, 20, 300), true)
  assert.equal(wantsToPaint(0, 0, 300), true)
})

test('a trembling finger has not decided yet', () => {
  assert.equal(wantsToPaint(2, 0, 40), false)
})
