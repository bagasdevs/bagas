<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cool, coverCrop, makeTears, packHex, paint, quantize, stamp } from '../lib/dither.mjs'

const props = defineProps({
  src: { type: String, required: true }, // small file, enough for the dots
  full: { type: String, required: true }, // loaded only once colour is asked for
  alt: { type: String, required: true },
  cell: { type: Number, default: 3 }, // dot size in CSS pixels
  focus: { type: Array, default: () => [0.5, 0.5] },
  gamma: { type: Number, default: 1 },
  gain: { type: Number, default: 1 },
  fade: { type: Object, default: () => ({}) },
  ambient: Boolean, // keep tearing now and then while visible
  // null: colour follows the pointer. true/false: the parent shows or hides it.
  revealed: { type: Boolean, default: null }
})

const BLOCK = 8 // cells per reveal block, one dither tile
const TRAIL_RADIUS = 3 // blocks
const TRAIL_MS = 1100
const REVEAL_MS = 380
const TEAR_MS = 70

const box = ref(null)
const dots = ref(null)
const colour = ref(null)

const calm = window.matchMedia('(prefers-reduced-motion: reduce)')

let image = null
let imageLoading = false
let fullImage = null
let fullLoading = false

let w = 0
let h = 0
let cells = null
let frame = null
let pixels = null
let palette = null

let cols = 0
let rows = 0
let heat = null
let order = null
let progress = 0

let tearsLeft = 0
let nextTear = 0
let frameId = 0
let lastTime = 0
let ambientTimer = 0
let nearby = false
let stale = true // the dots do not match the box size yet
let visible = false

const observers = []

async function load(url) {
  const img = new Image()
  img.src = url
  await img.decode()
  return img
}

function layout() {
  const { width, height } = box.value.getBoundingClientRect()
  if (!image || !width || !height) return
  stale = false
  const dpr = window.devicePixelRatio || 1
  const px = Math.max(1, Math.round(props.cell * dpr))
  w = Math.ceil((width * dpr) / px)
  h = Math.ceil((height * dpr) / px)

  for (const canvas of [dots.value, colour.value]) {
    canvas.style.width = `${(w * px) / dpr}px`
    canvas.style.height = `${(h * px) / dpr}px`
  }
  dots.value.width = w
  dots.value.height = h

  const crop = coverCrop(image.naturalWidth, image.naturalHeight, w, h, ...props.focus)
  const scratch = document.createElement('canvas')
  scratch.width = w
  scratch.height = h
  const ctx = scratch.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, crop.x, crop.y, crop.w, crop.h, 0, 0, w, h)
  cells = quantize(ctx.getImageData(0, 0, w, h).data, w, h, props)

  const style = getComputedStyle(box.value)
  palette = Uint32Array.from(['--ground', '--mid', '--light', '--accent'], name =>
    packHex(style.getPropertyValue(name))
  )
  frame = new ImageData(w, h)
  pixels = new Uint32Array(frame.data.buffer)
  drawDots([])

  cols = Math.ceil(w / BLOCK)
  rows = Math.ceil(h / BLOCK)
  heat = new Float32Array(cols * rows)
  order = Float32Array.from(heat, () => Math.random())
  colour.value.width = 0
  if (fullImage && progress > 0) drawColour()
}

function drawDots(tears) {
  paint(cells, w, palette, tears, pixels)
  dots.value.getContext('2d').putImageData(frame, 0, 0)
}

function drawColour() {
  const canvas = colour.value
  const dpr = window.devicePixelRatio || 1
  const px = Math.max(1, Math.round(props.cell * dpr))
  if (canvas.width !== w * px || canvas.height !== h * px) {
    canvas.width = w * px
    canvas.height = h * px
  }
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const crop = coverCrop(fullImage.naturalWidth, fullImage.naturalHeight, w, h, ...props.focus)
  if (progress >= 1) {
    ctx.drawImage(fullImage, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height)
    return
  }
  const size = BLOCK * px
  const srcSize = (crop.w / w) * BLOCK
  for (let i = 0; i < heat.length; i++) {
    if (heat[i] <= 0 && order[i] >= progress) continue
    const x = i % cols
    const y = (i - x) / cols
    // A block about to go dark shows its neighbour: a decode error.
    const slip = progress === 0 && heat[i] < 0.25 && !calm.matches ? srcSize : 0
    ctx.drawImage(
      fullImage,
      crop.x + x * srcSize + slip, crop.y + y * srcSize, srcSize, srcSize,
      x * size, y * size, size, size
    )
  }
}

function tick(now) {
  const elapsed = Math.min(100, now - lastTime)
  lastTime = now
  let busy = false

  if (tearsLeft > 0) {
    busy = true
    if (now >= nextTear) {
      nextTear = now + TEAR_MS
      tearsLeft--
      drawDots(makeTears(h, tearsLeft, Math.random))
    }
  }

  // Blocks cool even while the colour file loads, so no old trail pops up later.
  let changed = heat.some(v => v > 0)
  if (changed) busy = cool(heat, elapsed / TRAIL_MS) || busy
  const target = props.revealed ? 1 : 0
  if (fullImage && progress !== target) {
    const step = calm.matches ? 1 : elapsed / REVEAL_MS
    progress = target ? Math.min(1, progress + step) : Math.max(0, progress - step)
    changed = true
    busy = busy || progress !== target
  }
  if (fullImage && changed) drawColour()

  frameId = busy ? requestAnimationFrame(tick) : 0
  // A large screen needs tens of megabytes per colour canvas; give them back.
  if (!busy && progress === 0) colour.value.width = 0
}

function wake() {
  if (frameId || !cells) return
  lastTime = performance.now()
  frameId = requestAnimationFrame(tick)
}

function burst(strength) {
  if (calm.matches || !cells) return
  tearsLeft = Math.max(tearsLeft, strength)
  wake()
}

async function requestFull() {
  if (fullImage || fullLoading) return
  fullLoading = true
  try {
    fullImage = await load(props.full)
    wake()
  } catch {
    // Connection trouble: the next hover or tap tries again.
  } finally {
    fullLoading = false
  }
}

async function setNearby(now) {
  nearby = now
  if (!nearby) return
  if (!image && !imageLoading) {
    imageLoading = true
    try {
      image = await load(props.src)
    } catch {
      // Connection trouble: scrolling back tries again.
    } finally {
      imageLoading = false
    }
  }
  if (box.value && stale) layout()
  if (visible) burst(9)
}

function onPointerMove(event) {
  if (!cells) return
  const rect = box.value.getBoundingClientRect()
  const inside =
    event.clientX >= rect.left && event.clientX < rect.right &&
    event.clientY >= rect.top && event.clientY < rect.bottom
  if (!inside) return
  requestFull()
  const block = (dots.value.getBoundingClientRect().width / w) * BLOCK
  stamp(
    heat, cols, rows,
    (event.clientX - rect.left) / block - 0.5,
    (event.clientY - rect.top) / block - 0.5,
    TRAIL_RADIUS
  )
  wake()
}

function scheduleAmbient() {
  ambientTimer = setTimeout(() => {
    if (!document.hidden) burst(5)
    scheduleAmbient()
  }, 4000 + Math.random() * 5000)
}

function setVisible(now) {
  if (now === visible) return
  visible = now
  const followsPointer = props.revealed === null
  if (visible) {
    burst(9)
    // On window, so text laid over the picture does not block the trail.
    if (followsPointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('pointerdown', onPointerMove, { passive: true })
    }
    if (props.ambient) scheduleAmbient()
  } else {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerdown', onPointerMove)
    clearTimeout(ambientTimer)
  }
}

watch(() => props.revealed, on => {
  if (on) requestFull()
  burst(4)
  wake()
})

onMounted(() => {
  // Pictures far off screen only redraw when they come close again.
  const resize = new ResizeObserver(() => {
    stale = true
    if (nearby) layout()
  })
  const near = new IntersectionObserver(
    entries => setNearby(entries.at(-1).isIntersecting),
    { rootMargin: '500px' }
  )
  const seen = new IntersectionObserver(
    entries => setVisible(entries.at(-1).isIntersecting),
    { threshold: 0.1 }
  )
  observers.push(resize, near, seen)
  observers.forEach(observer => observer.observe(box.value))
})

onBeforeUnmount(() => {
  observers.forEach(observer => observer.disconnect())
  setVisible(false)
  cancelAnimationFrame(frameId)
})
</script>

<template>
  <div ref="box" class="dither" role="img" :aria-label="alt">
    <canvas ref="dots" />
    <canvas ref="colour" width="0" height="0" />
  </div>
</template>

<style scoped>
.dither {
  position: relative;
  overflow: hidden;
  background: var(--ground);
  contain: strict;
}

canvas {
  position: absolute;
  top: 0;
  left: 0;
  max-width: none;
  image-rendering: pixelated;
}

canvas + canvas {
  image-rendering: auto;
}
</style>
