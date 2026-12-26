<script setup>
import greenhouse from './assets/scenes/greenhouse-1920.webp'
import greenhouseSmall from './assets/scenes/greenhouse-960.webp'
import DitherImage from './components/DitherImage.vue'
import GlitchJump from './components/GlitchJump.vue'
import AboutSection from './sections/AboutSection.vue'
import ContactSection from './sections/ContactSection.vue'
import FoolSection from './sections/FoolSection.vue'
import HeroSection from './sections/HeroSection.vue'
import SkillsSection from './sections/SkillsSection.vue'
import WorkSection from './sections/WorkSection.vue'

const year = new Date().getFullYear()
</script>

<template>
  <a
    href="#main"
    class="fixed left-5 top-3 z-20 -translate-y-20 bg-accent px-4 py-2 text-ground focus:translate-y-0"
  >Skip to content</a>
  <header class="fixed inset-x-0 top-0 z-10 bg-ground">
    <nav aria-label="Main" class="shell flex h-[var(--nav)] items-center justify-between">
      <a href="#top" class="py-3 text-lg font-semibold hover:text-accent">bagas();</a>
      <ul class="flex gap-3 text-[0.9375rem] min-[360px]:gap-4 sm:gap-8 sm:text-base">
        <li v-for="name in ['About', 'Work', 'Skills', 'Contact']" :key="name">
          <a :href="`#${name.toLowerCase()}`" class="inline-block py-3 hover:text-accent">{{ name }}</a>
        </li>
      </ul>
    </nav>
  </header>
  <main id="main" tabindex="-1" class="outline-none">
    <HeroSection />
    <AboutSection />
    <WorkSection />
    <SkillsSection />
    <FoolSection />
    <ContactSection />
  </main>
  <footer class="relative mt-24 md:mt-40">
    <DitherImage
      class="scene"
      :src="greenhouseSmall"
      :full="greenhouse"
      alt="A white greenhouse in a field of red grass, with two rabbits nearby"
      :focus="[0.35, 0.8]"
      :gamma="1.5"
      :gain="1.1"
      :fade="{ top: 0.3 }"
      ambient
    />
    <div class="shell flex flex-wrap items-center justify-between gap-x-3 py-4 text-base text-muted">
      <p>© {{ year }} Bagas Cahya Pamungkas</p>
      <a href="#top" class="py-3 hover:text-accent">Back to top</a>
    </div>
  </footer>
  <GlitchJump />
</template>
