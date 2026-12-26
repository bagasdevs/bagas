<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cool, coverCrop, makeTears, packHex, paint, quantize, stamp } from '../lib/dither.mjs'
import { wantsToPaint } from '../lib/touch.mjs'

const props = defineProps({
  src: { type: String, required: true }, // enough for the dots, so a small file will do
  full: { type: String, required: true }, // sharper colours, loaded once needed; may be the same file
  alt: { type: String, required: true },
  cell: { type: Number, default: 3 }, // dot size in CSS pixels
  focus: { type: Array, default: () => [0.5, 0.5] },
  gamma: { type: Number, default: 1 },
  gain: { type: Number, default: 1 },
  fade: { type: Object, default: () => ({}) },
  ambient: Boolean, // keep tearing now and then while visible
  shatter: Boolean, // tear harder, with some slices in the original colours
  // null: colour follows the mouse. true/false: the parent shows or hides it.
  // A finger always paints its own trail.
  revealed: { type: Boolean, default: null }
})
const emit = defineEmits(['explore']) // the visitor's own pointer is on the picture

const BLOCK = 8 // cells per reveal block, one dither tile
const TRAIL_RADIUS = 3 // blocks
const FINGER_RADIUS = 84 // CSS pixels, so the colours reach out from under a thumb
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
let colourImage = null // the small file, until the full one is in
let fullLoad = null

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
let finger = null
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
  if (progress > 0) drawColour()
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
  const crop = coverCrop(colourImage.naturalWidth, colourImage.naturalHeight, w, h, ...props.focus)
  if (progress >= 1) {
    ctx.drawImage(colourImage, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height)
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
      colourImage,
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
      colourImage,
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

function stepTrail(elapsed) {
  if (finger) revealAt(finger.x, finger.y, { radius: FINGER_RADIUS }) // stays lit under a resting finger
  if (!heat.some(v => v > 0)) return false
  colourChanged = true
  return cool(heat, elapsed / TRAIL_MS)
}

function stepReveal(elapsed) {
  const target = props.revealed ? 1 : 0
  if (progress === target) return false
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
  if (colourChanged) drawColour()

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
  tearsLeft = Math.max(tearsLeft, strength)
  wake()
}

function loadColour() {
  // Connection trouble: the small file keeps serving, and the next touch or move tries again.
  fullLoad ??= sharpen().catch(() => { fullLoad = null })
  return fullLoad
}

async function sharpen() {
  if (props.full === props.src) return
  colourImage = await load(props.full)
  if (cells && progress > 0) drawColour()
}

async function setNearby(now) {
  nearby = now
  if (!nearby) return
  if (!image && !imageLoading) {
    imageLoading = true
    try {
      image = await load(props.src)
      colourImage ??= image
    } catch {
      // Connection trouble: scrolling back tries again.
    } finally {
      imageLoading = false
    }
  }
  if (box.value && stale) layout()
  if (visible) burst(9)
}

function covers(x, y) {
  const { left, right, top, bottom } = box.value.getBoundingClientRect()
  return x >= left && x < right && y >= top && y < bottom
}

// Lights the colours around a point of the window. `radius` is in CSS pixels.
function revealAt(x, y, { radius, lasts = TRAIL_MS } = {}) {
  if (!cells || !covers(x, y)) return
  const { left, top, width } = dots.value.getBoundingClientRect()
  const block = (width / w) * BLOCK
  stamp(
    heat, cols, rows,
    (x - left) / block - 0.5,
    (y - top) / block - 0.5,
    radius ? radius / block : TRAIL_RADIUS,
    lasts / TRAIL_MS
  )
  wake()
}

// Where a pixel of the `src` file sits in the window, and how large it is there.
// Null while the picture is not drawn yet.
function locate(x, y) {
  if (!cells) return null
  const crop = coverCrop(image.naturalWidth, image.naturalHeight, w, h, ...props.focus)
  const { left, top, width } = dots.value.getBoundingClientRect()
  const scale = width / crop.w
  return { x: left + (x - crop.x) * scale, y: top + (y - crop.y) * scale, scale }
}

function onPointer(event) {
  if (event.pointerType === 'touch' || !covers(event.clientX, event.clientY)) return
  loadColour()
  revealAt(event.clientX, event.clientY)
  emit('explore')
}

function onClick(event) {
  if (covers(event.clientX, event.clientY)) burst(9)
}

function onTouchStart(event) {
  if (event.touches.length > 1) { // pinch zoom
    finger = null
    return
  }
  const { clientX: x, clientY: y } = event.touches[0]
  finger = { x, y, startX: x, startY: y, startedAt: event.timeStamp, paints: false }
  loadColour()
  revealAt(x, y, { radius: FINGER_RADIUS })
}

// Pointer events stop as soon as the browser takes a sliding finger for scrolling; touch events
// go on, and stop the scrolling when cancelled early enough.
function onTouchMove(event) {
  if (!finger) return
  const { clientX: x, clientY: y } = event.touches[0]
  if (event.cancelable) {
    if (!finger.paints && wantsToPaint(x - finger.startX, y - finger.startY, event.timeStamp - finger.startedAt)) {
      finger.paints = true
      emit('explore')
    }
    if (finger.paints) event.preventDefault()
  }
  // A fast thumb leaves gaps between two events.
  const steps = Math.ceil(Math.hypot(x - finger.x, y - finger.y) / (FINGER_RADIUS / 2))
  for (let i = 1; i < steps; i++) {
    const t = i / steps
    revealAt(finger.x + (x - finger.x) * t, finger.y + (y - finger.y) * t, { radius: FINGER_RADIUS })
  }
  finger.x = x
  finger.y = y
  wake()
}

function onTouchEnd() {
  finger = null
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
      window.addEventListener('click', onClick)
    }
    if (props.ambient) scheduleAmbient()
  } else {
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('click', onClick)
    clearTimeout(ambientTimer)
  }
}

watch(() => props.revealed, on => {
  if (on) loadColour()
  burst(4)
})

// For HoverDemo.vue, which strokes the picture the way a visitor would.
defineExpose({ loadColour, revealAt, locate, burst })

onMounted(() => {
  // Safari only lets listeners that were there before the touch stop the scrolling.
  const surface = box.value.closest('button') || box.value
  surface.addEventListener('touchstart', onTouchStart, { passive: true })
  surface.addEventListener('touchmove', onTouchMove, { passive: false })
  surface.addEventListener('touchend', onTouchEnd)
  surface.addEventListener('touchcancel', onTouchEnd)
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
  /* Holding a finger here paints; it must not select or lift the picture. */
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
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
