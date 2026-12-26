<!-- Starts a sentence with what this device can do: "Hover over" or "Tap". -->
<template>
  <span><span class="mouse">Hover over</span><span class="touch">Tap</span> <slot /></span>
</template>

<style scoped>
.touch {
  display: none;
}

@media (hover: none) {
  .mouse {
    display: none;
  }

  .touch {
    display: inline;
  }
}
</style>
