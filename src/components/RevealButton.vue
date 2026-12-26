<script setup>
import { computed, ref } from 'vue'

defineProps({ label: { type: String, required: true } })

const hovered = ref(false)
const pinned = ref(false)
const revealed = computed(() => hovered.value || pinned.value)

// Touch also fires pointerenter; there the tap itself should decide.
function onEnter(event) {
  hovered.value = event.pointerType === 'mouse'
}
</script>

<template>
  <button
    type="button"
    class="block"
    :aria-pressed="pinned"
    :aria-label="label"
    @pointerenter="onEnter"
    @pointerleave="hovered = false"
    @click="pinned = !pinned"
  >
    <slot :revealed="revealed" />
  </button>
</template>
