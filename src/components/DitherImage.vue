<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cool, coverCrop, makeTears, packHex, paint, quantize, stamp } from '../lib/dither.mjs'

const props = defineProps({
  src: { type: String, required: true }, // enough for the dots, so a small file will do
  full: { type: String, required: true }, // loaded once colour is needed; may be the same file
  alt: { type: String, required: true },
  cell: { type: Number, default: 3 }, // dot size in CSS pixels
  focus: { type: Array, default: () => [0.5, 0.5] },
  gamma: { type: Number, default: 1 },
  gain: { type: Number, default: 1 },
  fade: { type: Object, default: () => ({}) },
  ambient: Boolean, // keep tearing now and then while visible
  shatter: Boolean, // tear harder, with some slices in the original colours
  // null: colour follows the pointer. true/false: the parent shows or hides it.
  revealed: { type: Boolean, default: null }
})
const emit = defineEmits(['explore']) // the visitor's own pointer is on the picture

const BLOCK = 8 // cells per reveal block, one dither tile
const TRAIL_RADIUS = 3 // blocks
const TRAIL_MS = 1100
const REVEAL_MS = 380
const TEAR_MS = 70
// Large slices change at most 7 times a second, so they stay within 3 flashes (WCAG 2.3.1).
const SHATTER_MS = 150

const box = ref(null)
const dots = ref(null)
const colour = ref(null)

let image = null
let imageLoading = false
let fullImage = null
let fullLoading = false

let px = 1 // dot size in device pixels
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
let colourChanged = false

let tears = []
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
  px = Math.max(1, Math.round(props.cell * dpr))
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
  // The build may shorten #ffffff to #fff or a name; a canvas always hands back #rrggbb.
  palette = Uint32Array.from(['--ground', '--mid', '--light', '--accent'], name => {
    ctx.fillStyle = style.getPropertyValue(name)
    return packHex(ctx.fillStyle)
  })
  frame = new ImageData(w, h)
  pixels = new Uint32Array(frame.data.buffer)
  tears = []
  drawDots()

  cols = Math.ceil(w / BLOCK)
  rows = Math.ceil(h / BLOCK)
  heat = new Float32Array(cols * rows)
  order = Float32Array.from(heat, () => Math.random())
  colour.value.width = 0
  if (fullImage && progress > 0) drawColour()
}

function drawDots() {
  paint(cells, w, palette, tears, pixels)
  dots.value.getContext('2d').putImageData(frame, 0, 0)
}

function drawColour() {
  const canvas = colour.value
  if (canvas.width !== w * px || canvas.height !== h * px) {
    canvas.width = w * px
    canvas.height = h * px
  }
  // Dots must not peek out around a cut-out picture that is fully in colour.
  canvas.style.background = progress >= 1 ? 'var(--ground)' : ''
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const crop = coverCrop(fullImage.naturalWidth, fullImage.naturalHeight, w, h, ...props.focus)
  if (progress >= 1) {
    ctx.drawImage(fullImage, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height)
  } else {
    drawBlocks(ctx, crop)
  }
  if (props.shatter) drawTornColour(ctx, crop)
}

function drawBlocks(ctx, crop) {
  const size = BLOCK * px
  const srcSize = (crop.w / w) * BLOCK
  for (let i = 0; i < heat.length; i++) {
    if (heat[i] <= 0 && order[i] >= progress) continue
    const x = i % cols
    const y = (i - x) / cols
    // A block about to go dark shows its neighbour: a decode error.
    const slip = progress === 0 && heat[i] < 0.25 ? srcSize : 0
    ctx.drawImage(
      fullImage,
      crop.x + x * srcSize + slip, crop.y + y * srcSize, srcSize, srcSize,
      x * size, y * size, size, size
    )
  }
}

// Follows the torn dots below: every slice once revealed, else only the accent ones.
function drawTornColour(ctx, crop) {
  const { width } = ctx.canvas
  const unit = crop.h / h
  for (const { y, height, shift, accent } of tears) {
    if (progress === 0 && !accent) continue
    ctx.clearRect(0, y * px, width, height * px)
    ctx.drawImage(
      fullImage,
      crop.x, crop.y + y * unit, crop.w, height * unit,
      shift * px, y * px, width, height * px
    )
  }
}

// Each step says whether it needs another frame.
function stepTears(now) {
  if (tearsLeft === 0) return false
  if (now < nextTear) return true
  nextTear = now + (props.shatter ? SHATTER_MS : TEAR_MS)
  tearsLeft--
  tears = props.shatter
    ? makeTears(h, tearsLeft * 2, Math.random, { thickness: 0.12, reach: w * 0.18 })
    : makeTears(h, tearsLeft, Math.random)
  drawDots()
  if (props.shatter) colourChanged = true
  return true
}

// Runs even while the colour file loads, so no old trail pops up later.
function stepTrail(elapsed) {
  if (!heat.some(v => v > 0)) return false
  colourChanged = true
  return cool(heat, elapsed / TRAIL_MS)
}

function stepReveal(elapsed) {
  const target = props.revealed ? 1 : 0
  if (!fullImage || progress === target) return false
  const step = elapsed / REVEAL_MS
  progress = target ? Math.min(1, progress + step) : Math.max(0, progress - step)
  colourChanged = true
  return progress !== target
}

function tick(now) {
  const elapsed = Math.min(100, now - lastTime)
  lastTime = now
  colourChanged = false
  const busy = [stepTears(now), stepTrail(elapsed), stepReveal(elapsed)].some(Boolean)
  if (fullImage && colourChanged) drawColour()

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
  if (!cells) return
  if (props.shatter) loadColour()
  tearsLeft = Math.max(tearsLeft, strength)
  wake()
}

async function loadColour() {
  if (fullImage || fullLoading) return
  fullLoading = true
  try {
    fullImage = props.full === props.src ? image : await load(props.full)
    wake()
  } catch {
    // Connection trouble: the next pointer event tries again.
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

// Lights the colours around a point of the window; says whether it hit the picture.
function revealAt(x, y) {
  if (!cells) return false
  const rect = box.value.getBoundingClientRect()
  if (x < rect.left || x >= rect.right || y < rect.top || y >= rect.bottom) return false
  loadColour()
  const block = (dots.value.getBoundingClientRect().width / w) * BLOCK
  stamp(
    heat, cols, rows,
    (x - rect.left) / block - 0.5,
    (y - rect.top) / block - 0.5,
    TRAIL_RADIUS
  )
  wake()
  return true
}

function onPointer(event) {
  if (revealAt(event.clientX, event.clientY)) emit('explore')
}

function scheduleAmbient() {
  const rest = 4000 + Math.random() * 5000
  ambientTimer = setTimeout(() => {
    if (!document.hidden) burst(5)
    scheduleAmbient()
  }, props.shatter ? rest / 2 : rest)
}

function setVisible(now) {
  if (now === visible) return
  visible = now
  const followsPointer = props.revealed === null
  if (visible) {
    burst(9)
    // On window, so text laid over the picture does not block the trail.
    if (followsPointer) {
      window.addEventListener('pointermove', onPointer, { passive: true })
      window.addEventListener('pointerdown', onPointer, { passive: true })
    }
    if (props.ambient) scheduleAmbient()
  } else {
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('pointerdown', onPointer)
    clearTimeout(ambientTimer)
  }
}

watch(() => props.revealed, on => {
  if (on) loadColour()
  burst(4)
})

// For HoverDemo.vue, which strokes the picture the way a visitor would.
defineExpose({ loadColour, revealAt })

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
  cells = null // an image that arrives after this must not start drawing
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
