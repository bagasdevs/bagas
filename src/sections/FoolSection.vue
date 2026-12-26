<script setup>
import fool from '../assets/scenes/fool.webp'
import DitherImage from '../components/DitherImage.vue'
import GlitchText from '../components/GlitchText.vue'
import RevealButton from '../components/RevealButton.vue'
</script>

<template>
  <section class="shell mt-28 grid items-center gap-y-10 md:mt-44 md:grid-cols-12">
    <!-- The file has clear margins, a quarter of the card's width on each side, for torn slices. -->
    <RevealButton
      v-slot="{ revealed }"
      class="card relative mx-auto md:col-span-6"
      label="Show The Fool in its original colours"
      aria-describedby="fool-picture"
    >
      <DitherImage
        class="pointer-events-none !absolute inset-y-0 inset-x-[-25%]"
        :src="fool"
        :full="fool"
        alt="The Fool tarot card"
        :cell="2"
        :gamma="1.5"
        :revealed="revealed"
        ambient
        shatter
      />
    </RevealButton>
    <p id="fool-picture" class="sr-only">
      A tarot card: a young man with a bundle on a stick steps toward a cliff edge, a white dog at his heels.
    </p>
    <div class="md:col-span-5 md:col-start-8">
      <h2 class="section-title"><GlitchText text="The Fool" /></h2>
      <p class="mt-6 max-w-[34ch] text-xl leading-snug md:text-2xl">
        Card zero of the tarot. He sets off with one small bag and a dog at his heels, and that is how
        most new projects start too.
      </p>
    </div>
  </section>
</template>

<style scoped>
.card {
  --room: 64vw;
  aspect-ratio: 800 / 1380;
  width: min(var(--room), clamp(14rem, (100svh - var(--nav) - 4rem) * 0.58, 30rem));
  border-radius: 4.5% / 2.6%;
}

/* Two columns: the margin for torn slices has to stop short of the text. */
@media (min-width: 768px) {
  .card {
    --room: 36vw;
  }
}

/* The picture's margin would cover a normal outline, so the ring sits on top. */
.card:focus-visible {
  outline: none;
}

.card:focus-visible::after {
  content: '';
  position: absolute;
  inset: -6px;
  border: 2px solid var(--accent);
  border-radius: inherit;
}
</style>
