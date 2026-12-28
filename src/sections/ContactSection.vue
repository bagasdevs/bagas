<script setup>
import banquet from '../assets/scenes/banquet-1920.webp'
import banquetSmall from '../assets/scenes/banquet-960.webp'
import DitherImage from '../components/DitherImage.vue'
import GlitchText from '../components/GlitchText.vue'
import { contact } from '../content'
</script>

<template>
  <section id="contact" class="relative mt-28 md:mt-44">
    <DitherImage
      class="scene"
      :src="banquetSmall"
      :full="banquet"
      alt="A painting of five people in lively conversation around a table"
      :cell="2"
      :focus="[0.72, 0.4]"
      :gamma="0.75"
      :gain="1.6"
      :fade="{ top: 0.1, bottom: 0.15, left: 0.45 }"
    />
    <div class="shell relative -mt-16 md:absolute md:inset-x-0 md:bottom-16 md:mt-0">
      <h2 class="section-title outlined"><GlitchText text="Contact" /></h2>
      <p class="mt-6 max-w-[30ch] text-xl leading-snug md:text-2xl">
        <span class="plate py-1">Want to hire me, or have a problem to solve together? Write to me.</span>
      </p>
      <ul class="mt-4 flex flex-wrap gap-x-8 text-lg">
        <li><a class="link plate inline-block py-2" :href="`mailto:${contact.email}`">{{ contact.email }}</a></li>
        <li><a class="link plate inline-block py-2" :href="contact.github">GitHub</a></li>
        <li><a class="link plate inline-block py-2" :href="contact.instagram">Instagram</a></li>
      </ul>
    </div>
  </section>
</template>
