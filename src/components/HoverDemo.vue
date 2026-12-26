<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

// A hand that strokes a picture by itself, so visitors see what their own pointer can do.
const props = defineProps({
  picture: { type: Object, required: true }, // a DitherImage that fills the same box
  learned: Boolean // the visitor has tried it: finish this stroke, then stay away
})

const FIRST_MS = 1500
const REST_MS = 4000
const STROKE_MS = 5000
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

const pixelsOf = mark =>
  HAND.flatMap((row, y) => [...row].map((cell, x) => (cell === mark ? `M${x} ${y}h1v1h-1z` : ''))).join('')
const outline = pixelsOf('X')
const skin = pixelsOf('#')

const box = ref(null)
const hand = ref(null)
const stroking = ref(false)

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
  stroking.value = true
  startedAt = performance.now()
  frameId = requestAnimationFrame(move)
}

// There and back across the picture, swaying up and down.
function move(now) {
  const turn = Math.min(1, (now - startedAt) / STROKE_MS) * 2 * Math.PI
  const { left, top, width, height } = box.value.getBoundingClientRect()
  const x = width * (0.5 - 0.3 * Math.cos(turn))
  const y = height * (0.42 + 0.17 * Math.sin(turn * 2))
  hand.value.style.transform = `translate(${x - FINGERTIP * PIXEL}px, ${y}px)`
  props.picture.revealAt(left + x, top + y)
  if (turn < 2 * Math.PI) {
    frameId = requestAnimationFrame(move)
    return
  }
  stroking.value = false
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
      :class="{ stroking }"
      :width="COLS * PIXEL"
      :height="HAND.length * PIXEL"
      :viewBox="`0 0 ${COLS} ${HAND.length}`"
      shape-rendering="crispEdges"
    >
      <path :d="outline" fill="var(--ground)" />
      <path :d="skin" fill="var(--text)" />
    </svg>
  </div>
</template>

<style scoped>
.hand {
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
  transition: opacity 0.3s;
}

.stroking {
  opacity: 1;
}
</style>
