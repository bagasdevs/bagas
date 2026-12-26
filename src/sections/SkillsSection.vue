<script setup>
import salon from '../assets/scenes/salon-1920.webp'
import salonSmall from '../assets/scenes/salon-960.webp'
import DitherImage from '../components/DitherImage.vue'
import GlitchText from '../components/GlitchText.vue'
import { skills } from '../content'
</script>

<template>
  <section id="skills" class="mt-28 md:mt-44">
    <div class="relative">
      <DitherImage
        class="scene"
        :src="salonSmall"
        :full="salon"
        alt="A painting of a woman at a piano with a cellist and a violinist"
        :cell="2"
        :focus="[0.85, 0.5]"
        :gamma="0.75"
        :gain="1.8"
        :fade="{ top: 0.12, bottom: 0.2, left: 0.45 }"
      />
      <h2 class="section-title outlined shell relative -mt-20 md:absolute md:inset-x-0 md:bottom-4 md:mt-0">
        <GlitchText text="Skills" />
      </h2>
    </div>
    <dl class="shell mt-10">
      <div
        v-for="group in skills"
        :key="group.level"
        class="grid gap-x-8 gap-y-2 border-t border-mid py-6 md:grid-cols-12 md:py-8"
      >
        <dt class="text-muted md:col-span-3 md:pt-3">{{ group.level }}</dt>
        <dd class="font-display text-4xl font-extralight leading-tight md:col-span-9 md:text-6xl md:leading-tight">
          {{ group.names.join(', ') }}
        </dd>
      </div>
    </dl>
  </section>
</template>
