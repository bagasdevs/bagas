<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

// A hand that rubs a picture in a zigzag and taps it, so visitors see what their own pointer can do.
const props = defineProps({
  picture: { type: Object, required: true }, // a DitherImage that fills the same box
  learned: Boolean // the visitor has tried it: finish this round, then stay away
})

const FIRST_MS = 1500
const REST_MS = 4000
const RUB_MS = 3400
const TAP_MS = 350
const LEAVE_MS = 500
// Shares of the width and height. The tap lands on the last point.
const CORNERS = [[0.2, 0.02], [0.8, 0.2], [0.2, 0.39], [0.8, 0.57], [0.2, 0.74], [0.5, 0.55]]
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
  shown.value = true
  startedAt = performance.now()
  frameId = requestAnimationFrame(move)
}

// `progress` runs from 0 to 1; the hand slows down at every corner.
function along(progress) {
  const strokes = CORNERS.length - 1
  const stroke = Math.min(strokes - 1, Math.floor(progress * strokes))
  const t = 0.5 - 0.5 * Math.cos(Math.PI * (progress * strokes - stroke))
  const [from, to] = [CORNERS[stroke], CORNERS[stroke + 1]]
  return from.map((start, axis) => start + (to[axis] - start) * t)
}

function move(now) {
  const elapsed = Math.max(0, now - startedAt)
  const progress = Math.min(1, elapsed / RUB_MS)
  const { left, top, width, height } = box.value.getBoundingClientRect()
  const [across, down] = along(progress)
  const x = across * width
  const y = down * height

  if (elapsed < RUB_MS) {
    // Every part stays lit until the tap, then goes out in the order it was drawn.
    props.picture.revealAt(left + x, top + y, { lasts: RUB_MS - elapsed + 300 + 800 * progress })
  } else if (!tapping.value && elapsed < RUB_MS + TAP_MS) {
    tapping.value = true
    props.picture.burst(9)
  } else if (elapsed >= RUB_MS + TAP_MS) {
    tapping.value = false
  }

  const press = tapping.value ? 2 * PIXEL : 0
  hand.value.style.transform = `translate(${x - FINGERTIP * PIXEL}px, ${y + press}px)`

  if (elapsed < RUB_MS + TAP_MS + LEAVE_MS) {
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
