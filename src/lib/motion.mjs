import { ref, watchEffect } from 'vue'

const KEY = 'glitch'

// Browsers that block site data throw on any localStorage access.
function stored(action) {
  try {
    return action(window.localStorage)
  } catch {
    return null
  }
}

// Follows the system until the visitor picks 'on' or 'off'.
const system = window.matchMedia('(prefers-reduced-motion: reduce)')
let choice = stored(storage => storage.getItem(KEY))
const allowed = () => (choice ? choice === 'on' : !system.matches)

export const motion = ref(allowed())

system.addEventListener('change', () => {
  motion.value = allowed()
})

// GlitchText.vue reads the class.
watchEffect(() => document.documentElement.classList.toggle('motion', motion.value))

export function toggleMotion() {
  choice = motion.value ? 'off' : 'on'
  motion.value = allowed()
  stored(storage => storage.setItem(KEY, choice))
}
