<script setup>
import crown from '../assets/scenes/crown-1920.webp'
import crownSmall from '../assets/scenes/crown-960.webp'
import portrait from '../assets/scenes/portrait.webp'
import DitherImage from '../components/DitherImage.vue'
import GlitchText from '../components/GlitchText.vue'
</script>

<template>
  <section id="about" class="mt-20 max-md:scroll-mt-8 md:mt-32">
    <div class="grid items-end gap-y-10 md:grid-cols-12">
      <div class="px-5 md:col-span-5 md:pb-16 md:pl-10 md:pr-0">
        <h2 class="section-title"><GlitchText text="About" /></h2>
        <p class="mt-8 max-w-[46ch]">
          I'm Bagas, a forward deployed engineer from Kaliangkrik, Magelang. I have worked on the back
          end of websites since 2021, and now I take that work to where it is used. I enjoy what I do:
          to me, writing programs is a job, and also an art with its own beauty.
        </p>
      </div>
      <DitherImage
        class="h-[clamp(20rem,46vw,44rem)] md:col-span-6 md:col-start-7"
        :src="portrait"
        :full="portrait"
        alt="Bagas with a backpack on a foggy path, looking back over tall grass"
        :focus="[0.4, 1]"
        :gamma="1.5"
        :gain="1.35"
      />
    </div>
    <div class="mt-16 grid items-center gap-y-10 md:mt-0 md:grid-cols-12">
      <DitherImage
        class="order-last h-[clamp(20rem,46vw,44rem)] md:order-none md:col-span-7"
        :src="crownSmall"
        :full="crown"
        alt="A painting of a young man setting a crown on its stand while an older man reads from a scroll"
        :cell="2"
        :focus="[0.72, 0.5]"
        :gamma="0.75"
        :gain="1.8"
        :fade="{ left: 0.25 }"
      />
      <p class="max-w-[46ch] px-5 md:col-span-4 md:col-start-9 md:pl-0 md:pr-10">
        My job is to understand a problem where it happens, build a tool that fits the way you work, and
        get it running in your own systems. It has to be easy to use, and it should still look good.
      </p>
    </div>
  </section>
</template>
