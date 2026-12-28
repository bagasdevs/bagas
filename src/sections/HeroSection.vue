<script setup>
import { ref } from 'vue'
import arch from '../assets/scenes/arch-1920.webp'
import archSmall from '../assets/scenes/arch-960.webp'
import DitherImage from '../components/DitherImage.vue'
import GlitchText from '../components/GlitchText.vue'
import HoverDemo from '../components/HoverDemo.vue'

const picture = ref(null)
const learned = ref(false)
</script>

<template>
  <section class="relative flex min-h-[max(100svh,36rem)] flex-col justify-end overflow-hidden">
    <!-- On phones the picture ends behind the name; the text below it is about 15rem high. -->
    <div class="absolute inset-x-0 top-[var(--nav)] h-[calc(100%-var(--nav)-15.5rem)] md:h-[calc(76%-var(--nav))]">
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
      <HoverDemo v-if="picture" :picture="picture" :learned="learned" />
    </div>
    <div class="shell relative pb-8 md:pb-12">
      <h1 class="outlined whitespace-nowrap text-[clamp(4rem,26vw,12rem)] uppercase leading-[0.95] tracking-tight md:text-[clamp(6rem,20vw,20rem)]">
        <GlitchText text="I’m" /> <GlitchText text="Bagas" />
      </h1>
      <div class="mt-8 flex flex-col gap-4 md:mt-10 md:flex-row md:items-end md:justify-between">
        <p class="max-w-[42ch] text-xl leading-snug md:text-2xl">
          Forward deployed engineer from Magelang, Central Java. I&nbsp;join your team and build what solves the problem.
        </p>
        <p class="flex shrink-0 gap-8 text-lg">
          <a class="link py-2" href="#work">See my work</a>
          <a class="link py-2" href="#contact">Contact me</a>
        </p>
      </div>
    </div>
  </section>
</template>
