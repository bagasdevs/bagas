import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sectionFor } from '../src/lib/legacy-path.mjs'

test('old pages map to their sections, with or without a trailing slash', () => {
  assert.equal(sectionFor('/about'), '#about')
  assert.equal(sectionFor('/about/'), '#about')
  assert.equal(sectionFor('/portfolio'), '#work')
  assert.equal(sectionFor('/portfolio/'), '#work')
  assert.equal(sectionFor('/About'), '#about')
})

test('other paths have no section', () => {
  for (const path of ['/', '/aboutus', '/portfolio/1', '/constructor']) {
    assert.equal(sectionFor(path), null)
  }
})
