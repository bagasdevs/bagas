<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

// A hand that traces something in a picture and taps it, so visitors see what their own pointer can do.
const props = defineProps({
  picture: { type: Object, required: true }, // a DitherImage that fills the same box
  path: { type: String, required: true }, // SVG path data, in pixels of the picture's `src` file
  learned: Boolean // the visitor has tried it: finish this round, then stay away
})

const FIRST_MS = 1500
const REST_MS = 4000
const TRACE_MS = 3800
const TAP_MS = 350
const LEAVE_MS = 500
const REACH = 48 // how far the colours reach from the path, in pixels of the `src` file
const PIXEL = 3 // CSS pixels, like the dots of the picture

const HAND = [
  '.....XX.........',
  '....X##X........',
  '....X##X........',
  '....X##X........',
  '....X##X........',
  '....X##XXX......',
  '....X##X##XXX...',
  '....X##X##X##XX.',
  '.XX.X##X##X##X#X',
  'X##XX##########X',
  'X###X##########X',
  '.X#############X',
  '..X############X',
  '..X############X',
  '...X###########X',
  '...X##########X.',
  '....X#########X.',
  '....X########X..',
  '....X########X..',
  '....XXXXXXXXXX..'
]
const COLS = HAND[0].length
const FINGERTIP = 6 // column that points at the picture
const SPARKS = 'M5-7h2v4h-2zM0-4h1v1h1v1h1v1h-1v-1h-1v-1h-1zM12-4h-1v1h-1v1h-1v1h1v-1h1v-1h1z'

const pixelsOf = mark =>
  HAND.flatMap((row, y) => [...row].map((cell, x) => (cell === mark ? `M${x} ${y}h1v1h-1z` : ''))).join('')
const outline = pixelsOf('X')
const skin = pixelsOf('#')

const box = ref(null)
const hand = ref(null)
const route = ref(null)
const shown = ref(false)
const tapping = ref(false)

let timer = 0
let frameId = 0
let startedAt = 0

function schedule(delay) {
  timer = setTimeout(begin, delay)
}

async function begin() {
  const inView = box.value.getBoundingClientRect().bottom > window.innerHeight * 0.25
  if (!inView || document.hidden) return schedule(REST_MS)
  await props.picture.loadColour()
  if (!box.value) return // left the page meanwhile
  if (!props.picture.locate(0, 0)) return schedule(REST_MS)
  shown.value = true
  startedAt = performance.now()
  frameId = requestAnimationFrame(move)
}

function move(now) {
  const elapsed = Math.max(0, now - startedAt)
  const progress = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, elapsed / TRACE_MS))
  const point = route.value.getPointAtLength(progress * route.value.getTotalLength())
  const { x, y, scale } = props.picture.locate(point.x, point.y)

  if (elapsed < TRACE_MS) {
    // Every part stays lit until the tap, then goes out in the order it was drawn.
    const lasts = TRACE_MS - elapsed + 300 + 800 * progress
    props.picture.revealAt(x, y, { radius: REACH * scale, lasts })
  } else if (!tapping.value && elapsed < TRACE_MS + TAP_MS) {
    tapping.value = true
    props.picture.burst(9)
  } else if (elapsed >= TRACE_MS + TAP_MS) {
    tapping.value = false
  }

  const { left, top } = box.value.getBoundingClientRect()
  const press = tapping.value ? 2 * PIXEL : 0
  hand.value.style.transform = `translate(${x - left - FINGERTIP * PIXEL}px, ${y - top + press}px)`

  if (elapsed < TRACE_MS + TAP_MS + LEAVE_MS) {
    frameId = requestAnimationFrame(move)
    return
  }
  shown.value = false
  if (!props.learned) schedule(REST_MS)
}

onMounted(() => schedule(FIRST_MS))
onBeforeUnmount(() => {
  clearTimeout(timer)
  cancelAnimationFrame(frameId)
})
</script>

<template>
  <div ref="box" class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <svg
      ref="hand"
      class="hand"
      :class="{ shown }"
      :width="COLS * PIXEL"
      :height="HAND.length * PIXEL"
      :viewBox="`0 0 ${COLS} ${HAND.length}`"
      shape-rendering="crispEdges"
    >
      <path :d="outline" fill="var(--ground)" />
      <path :d="skin" fill="var(--text)" />
      <path v-show="tapping" :d="SPARKS" fill="var(--accent)" />
      <path ref="route" :d="path" fill="none" />
    </svg>
  </div>
</template>

<style scoped>
.hand {
  position: absolute;
  top: 0;
  left: 0;
  overflow: visible;
  opacity: 0;
  transition: opacity 0.3s;
}

.shown {
  opacity: 1;
}
</style>
