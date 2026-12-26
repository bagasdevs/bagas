<script setup>
import { ref } from 'vue'
import arch from '../assets/scenes/arch-1920.webp'
import archSmall from '../assets/scenes/arch-960.webp'
import DitherImage from '../components/DitherImage.vue'
import GlitchText from '../components/GlitchText.vue'
import HoverDemo from '../components/HoverDemo.vue'

// In pixels of the small file: up the left pillar, over the arch, down the right one, into the gate.
const GATE = 'M414 440V190C414 126 440 88 478 88S537 126 537 190V370C537 440 474 440 474 370V250'

const picture = ref(null)
const learned = ref(false)
</script>

<template>
  <section class="relative flex min-h-[max(100svh,36rem)] flex-col justify-end overflow-hidden">
    <div class="absolute inset-x-0 top-[var(--nav)] h-[54%] md:h-[calc(76%-var(--nav))]">
      <DitherImage
        ref="picture"
        class="h-full"
        :src="archSmall"
        :full="arch"
        alt="A white stone arch in a field of red grass, with a young deer lying in front of it"
        :focus="[0.49, 0.4]"
        :gain="1.3"
        :fade="{ top: 0.1, bottom: 0.3 }"
        ambient
        @explore="learned = true"
      />
      <HoverDemo v-if="picture" :picture="picture" :path="GATE" :learned="learned" />
    </div>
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
