<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({ text: { type: String, required: true } })

const root = ref(null)
const live = ref(false)
let observer

onMounted(() => {
  observer = new IntersectionObserver(entries => {
    if (entries.at(-1).isIntersecting) live.value = true
  }, { threshold: 0.6 })
  observer.observe(root.value)
})
onBeforeUnmount(() => observer.disconnect())
</script>

<template>
  <span
    ref="root"
    class="glitch"
    :class="{ live }"
    :data-text="text"
    @pointerenter="live = true"
    @animationend="live = false"
  >{{ text }}</span>
</template>

<style scoped>
.glitch {
  position: relative;
  display: inline-block;
}

/* The real text never moves; coloured slices flash over it. */
.glitch::before,
.glitch::after {
  content: attr(data-text);
  content: attr(data-text) / '';
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  text-shadow: none;
}

.glitch::before {
  color: var(--accent);
}

.glitch::after {
  color: var(--mid);
}

/* motion.mjs puts this class on the page when glitches may play. */
.motion .live::before {
  animation: slice-a 0.62s steps(1);
}

.motion .live::after {
  animation: slice-b 0.62s steps(1);
}

@keyframes slice-a {
  0% { opacity: 1; clip-path: inset(12% 0 71% 0); transform: translateX(-0.09em); }
  20% { clip-path: inset(58% 0 22% 0); transform: translateX(0.12em); }
  40% { clip-path: inset(33% 0 55% 0); transform: translateX(-0.05em); }
  60% { clip-path: inset(78% 0 6% 0); transform: translateX(0.07em); }
  80% { clip-path: inset(24% 0 68% 0); transform: translateX(-0.03em); }
  100% { opacity: 0; }
}

@keyframes slice-b {
  0% { opacity: 1; clip-path: inset(66% 0 15% 0); transform: translateX(0.1em); }
  20% { clip-path: inset(8% 0 80% 0); transform: translateX(-0.07em); }
  40% { clip-path: inset(48% 0 38% 0); transform: translateX(0.13em); }
  60% { clip-path: inset(20% 0 66% 0); transform: translateX(-0.06em); }
  80% { clip-path: inset(84% 0 4% 0); transform: translateX(0.04em); }
  100% { opacity: 0; }
}
</style>
