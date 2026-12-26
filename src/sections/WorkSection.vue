<script setup>
import gallery from '../assets/scenes/gallery-1920.webp'
import gallerySmall from '../assets/scenes/gallery-960.webp'
import DitherImage from '../components/DitherImage.vue'
import GlitchText from '../components/GlitchText.vue'
import PointerHint from '../components/PointerHint.vue'
import { projects } from '../content'
import ProjectCard from './ProjectCard.vue'
</script>

<template>
  <section id="work" class="mt-28 md:mt-44">
    <div class="relative">
      <DitherImage
        class="scene"
        :src="gallerySmall"
        :full="gallery"
        alt="A painting of a royal couple walking through a hall of marble statues"
        :cell="2"
        :focus="[0.8, 0.5]"
        :gamma="0.75"
        :gain="1.7"
        :fade="{ top: 0.12, bottom: 0.2, left: 0.45 }"
      />
      <div class="shell relative -mt-24 md:absolute md:inset-x-0 md:bottom-12 md:mt-0">
        <h2 class="section-title outlined"><GlitchText text="Work" /></h2>
        <p class="mt-4 max-w-[32ch] text-xl leading-snug md:text-2xl">
          <span class="plate py-1">
            From school attendance to a Quran reader.
            <PointerHint>a screenshot to see its real colours.</PointerHint>
          </span>
        </p>
      </div>
    </div>
    <div class="shell mt-14 grid gap-x-8 gap-y-16 md:mt-20 md:grid-cols-12 md:gap-y-24">
      <ProjectCard
        v-for="(project, i) in projects"
        :key="project.name"
        :project="project"
        :class="i % 4 === 0 || i % 4 === 3 ? 'md:col-span-7' : 'md:col-span-5'"
      />
    </div>
  </section>
</template>
