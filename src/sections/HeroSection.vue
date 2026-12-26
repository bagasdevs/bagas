<script setup>
import night from '../assets/scenes/night-1920.webp'
import nightSmall from '../assets/scenes/night-960.webp'
import DitherImage from '../components/DitherImage.vue'
import GlitchText from '../components/GlitchText.vue'
import { motion, toggleMotion } from '../lib/motion.mjs'
</script>

<template>
  <section class="relative flex min-h-[max(100svh,36rem)] flex-col justify-end overflow-hidden">
    <DitherImage
      class="!absolute inset-x-0 top-0 h-[60%] md:h-[76%]"
      :src="nightSmall"
      :full="night"
      alt="A sailboat glowing on a dark lake between two hills, drawn in dots"
      :focus="[0.52, 0.5]"
      :gamma="1.1"
      :gain="1.6"
      :fade="{ top: 0.16, bottom: 0.38 }"
      ambient
    />
    <p class="shell absolute inset-x-0 top-[calc(var(--nav)+0.75rem)] z-[1] text-right text-base">
      <button type="button" class="link plate py-2" @click="toggleMotion">
        {{ motion ? 'Stop glitch' : 'Play glitch' }}
      </button>
    </p>
    <div class="shell relative pb-8 md:pb-12">
      <h1 class="outlined text-[clamp(4rem,22.5vw,11rem)] uppercase leading-[0.95] tracking-tight md:whitespace-nowrap md:text-[clamp(6rem,15.6vw,16.5rem)]">
        <GlitchText text="Bagas" /> <GlitchText text="Pamungkas" />
      </h1>
      <div class="mt-8 flex flex-col gap-4 md:mt-10 md:flex-row md:items-end md:justify-between">
        <p class="max-w-[42ch] text-xl leading-snug md:text-2xl">
          Web developer from Magelang, Central Java. I build the back end, and the site people see on top of it.
        </p>
        <p class="flex gap-8 text-lg">
          <a class="link py-2" href="#work">See my work</a>
          <a class="link py-2" href="#contact">Contact me</a>
        </p>
      </div>
    </div>
  </section>
</template>
