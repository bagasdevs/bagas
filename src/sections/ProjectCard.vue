<script setup>
import DitherImage from '../components/DitherImage.vue'
import RevealButton from '../components/RevealButton.vue'

defineProps({ project: { type: Object, required: true } })
</script>

<template>
  <article>
    <RevealButton
      v-slot="{ revealed }"
      class="w-full"
      :label="`Show ${project.name} in its original colours`"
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
    </RevealButton>
    <h3 class="mt-5 text-4xl md:text-5xl">{{ project.name }}</h3>
    <p class="mt-2 max-w-[48ch]">{{ project.summary }}</p>
    <p class="mt-1 text-base text-muted">{{ project.tech }}</p>
  </article>
</template>
