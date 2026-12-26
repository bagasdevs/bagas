<script setup>
import { computed, ref } from 'vue'
import DitherImage from '../components/DitherImage.vue'

defineProps({ project: { type: Object, required: true } })

const hovered = ref(false)
const pinned = ref(false)
const revealed = computed(() => hovered.value || pinned.value)

// Touch also fires pointerenter; there the tap itself should decide.
function onEnter(event) {
  hovered.value = event.pointerType === 'mouse'
}
</script>

<template>
  <article>
    <button
      type="button"
      class="block w-full"
      :aria-pressed="pinned"
      :aria-label="`Show ${project.name} in its original colours`"
      @pointerenter="onEnter"
      @pointerleave="hovered = false"
      @click="pinned = !pinned"
    >
      <DitherImage
        class="h-[clamp(14rem,29vw,28rem)]"
        :src="project.small"
        :full="project.image"
        :alt="`Screenshot of ${project.name}`"
        :cell="2"
        :focus="[0, 0]"
        :gamma="1.5"
        :revealed="revealed"
      />
    </button>
    <h3 class="mt-5 text-4xl md:text-5xl">{{ project.name }}</h3>
    <p class="mt-2 max-w-[48ch]">{{ project.summary }}</p>
    <p class="mt-1 text-base text-muted">{{ project.tech }}</p>
  </article>
</template>
