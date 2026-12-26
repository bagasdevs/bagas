<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { PHONE_STYLES, STYLES, durationOf, strokesBetween } from '../lib/strokes.mjs'

// A hand that rubs a picture, each round in another way, and taps it, so visitors see what their
// own pointer can do.
const props = defineProps({
  picture: { type: Object, required: true }, // a DitherImage that fills the same box
  learned: Boolean // the visitor has tried it: finish this round, then stay away
})

const FIRST_MS = 1500
const REST_MS = 4000
const TAP_MS = 250
const LEAVE_MS = 250
const PHONE = 768 // pictures narrower than this get the thumb's trail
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
let round = 0
let thumb = false
let style = null
let rubMs = 0
let drawnMs = 0 // how much of the round is painted
let tip = null // where the hand is, in shares of the picture

function schedule(delay) {
  timer = setTimeout(begin, delay)
}

async function begin() {
  const inView = box.value.getBoundingClientRect().bottom > window.innerHeight * 0.25
  if (!inView || document.hidden) return schedule(REST_MS)
  await props.picture.loadColour()
  if (!box.value) return // left the page meanwhile
  thumb = box.value.clientWidth < PHONE
  style = (thumb ? PHONE_STYLES : STYLES)[round++ % STYLES.length]
  rubMs = durationOf(style)
  drawnMs = 0
  tip = style[0].at(0)
  shown.value = true
  startedAt = performance.now()
  frameId = requestAnimationFrame(move)
}

function move(now) {
  const elapsed = Math.max(0, now - startedAt)
  const progress = Math.min(1, elapsed / rubMs)
  const { left, top, width, height } = box.value.getBoundingClientRect()
  const onScreen = ([across, down]) => ({ x: left + across * width, y: top + down * height })

  // Every part stays lit until the tap, then goes out in the order it was drawn.
  const lasts = Math.max(0, rubMs - elapsed) + 300 + 800 * progress
  for (const [from, to] of strokesBetween(style, drawnMs, elapsed)) {
    props.picture.sweep(onScreen(from), onScreen(to), { thumb, lasts })
    tip = to
  }
  drawnMs = elapsed

  if (!tapping.value && elapsed >= rubMs && elapsed < rubMs + TAP_MS) {
    tapping.value = true
    props.picture.burst(9)
  } else if (elapsed >= rubMs + TAP_MS) {
    tapping.value = false
  }

  const press = tapping.value ? 2 * PIXEL : 0
  hand.value.style.transform = `translate(${tip[0] * width - FINGERTIP * PIXEL}px, ${tip[1] * height + press}px)`

  if (elapsed < rubMs + TAP_MS + LEAVE_MS) {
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
