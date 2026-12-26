import assert from 'node:assert/strict'
import { test } from 'node:test'
import 'vue' // first, so it does not mistake the stand-in document below for a real one

// A fresh copy of the module in a page whose system asks for less motion or not.
let visits = 0
async function visit({ reduce, storage = new Map() }) {
  const system = Object.assign(new EventTarget(), { matches: reduce })
  global.window = {
    matchMedia: () => system,
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) }
  }
  global.document = { documentElement: { classList: { toggle() {} } } }
  const page = await import(`../src/lib/motion.mjs?visit=${visits++}`)
  const setSystem = matches => {
    system.matches = matches
    system.dispatchEvent(new Event('change'))
  }
  return { ...page, setSystem, storage }
}

test('glitches follow the system setting, also when it changes on an open page', async () => {
  const { motion, setSystem } = await visit({ reduce: true })
  assert.equal(motion.value, false)
  setSystem(false)
  assert.equal(motion.value, true)
})

test('a visitor choice beats the system, now and on the next visit', async () => {
  const { motion, toggleMotion, setSystem, storage } = await visit({ reduce: true })
  toggleMotion()
  setSystem(false)
  setSystem(true)
  assert.equal(motion.value, true)
  assert.equal((await visit({ reduce: true, storage })).motion.value, true)
})
