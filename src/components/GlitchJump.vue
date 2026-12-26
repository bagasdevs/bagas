<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { drawVeil, makeBands, packHex } from '../lib/dither.mjs'

const DOT = 3 // CSS pixels, like the hero picture
const COVER_MS = 180
const CLEAR_MS = 290
const MAX_STEP_MS = 50 // a slow frame counts for no more, or it would swallow the animation

const veil = ref(null)

let phase = 'idle' // then 'cover', 'jump' and 'clear'
let target = ''
let covered = 0 // from 0 to 1
let lastTime = 0
let lastAccent = -Infinity
let bands = null
let palette = null
let ctx = null
let frame = null
let pixels = null
let frameId = 0

function open() {
  const canvas = veil.value
  const dpr = window.devicePixelRatio || 1
  const px = Math.max(1, Math.round(DOT * dpr))
  const { width, height } = canvas.getBoundingClientRect()
  canvas.width = Math.ceil((width * dpr) / px)
  canvas.height = Math.ceil((height * dpr) / px)
  canvas.style.width = `${(canvas.width * px) / dpr}px`
  canvas.style.height = `${(canvas.height * px) / dpr}px`
  ctx = canvas.getContext('2d')
  frame = ctx.createImageData(canvas.width, canvas.height)
  pixels = new Uint32Array(frame.data.buffer)

  const style = getComputedStyle(canvas)
  const colour = name => {
    // A canvas always hands back #rrggbb, however the build shortened the colour.
    ctx.fillStyle = style.getPropertyValue(name)
    return packHex(ctx.fillStyle)
  }
  palette = { ground: colour('--ground'), mid: colour('--mid'), accent: colour('--accent') }
}

function close() {
  phase = 'idle'
  frame = pixels = null
  veil.value.width = 0
  veil.value.style.width = veil.value.style.height = '' // the window may have another size next time
}

function draw(keep) {
  drawVeil(pixels, frame.width, bands, covered, palette, keep)
  ctx.putImageData(frame, 0, 0)
}

function tick(now) {
  const step = Math.min(MAX_STEP_MS, now - lastTime)
  lastTime = now
  if (phase === 'cover') {
    covered = Math.min(1, covered + step / COVER_MS)
    draw(true)
    if (covered === 1) phase = 'jump'
  } else if (phase === 'jump') {
    // Unlike setting location.hash, this also scrolls when the address has the hash already.
    location.assign(target)
    phase = 'clear'
    bands = makeBands(frame.height, Math.random)
  } else {
    covered -= step / CLEAR_MS
    if (covered <= 0) return close()
    draw(false)
  }
  frameId = requestAnimationFrame(tick)
}

function onClick(event) {
  if (event.defaultPrevented || event.button !== 0) return
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const link = event.target.closest('a[href^="#"]:not([href="#main"])')
  if (!link) return
  event.preventDefault()
  target = link.hash
  if (phase === 'cover' || phase === 'jump') return
  if (phase === 'idle') {
    open()
    frameId = requestAnimationFrame(tick)
  }
  phase = 'cover'
  bands = makeBands(frame.height, Math.random)
  covered = 0
  lastTime = performance.now()
  // Only the accent is bright enough to count as a flash, twice per jump (WCAG 2.3.1: 3 a second).
  if (lastTime - lastAccent < 1000) palette.accent = palette.mid
  else lastAccent = lastTime
}

onMounted(() => document.addEventListener('click', onClick))

onBeforeUnmount(() => {
  document.removeEventListener('click', onClick)
  cancelAnimationFrame(frameId)
})
</script>

<template>
  <canvas ref="veil" class="veil" width="0" height="0" aria-hidden="true" />
</template>

<style scoped>
.veil {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9; /* right under the header */
  width: 100%;
  height: 100vh; /* also covers the strip a phone's address bar gives back */
  max-width: none;
  pointer-events: none;
  image-rendering: pixelated;
}
</style>
