<script setup lang="ts">
/** Code screen: six code lines as bars with line numbers, row 4 highlighted. */
const lines = [
  { x: 30, w: 60, y: 20, o: 0.7 },
  { x: 42, w: 90, y: 36, o: 0.35 },
  { x: 42, w: 70, y: 52, o: 0.35 },
  { x: 54, w: 110, y: 67, o: 0.9 },
  { x: 42, w: 50, y: 84, o: 0.35 },
  { x: 30, w: 30, y: 100, o: 0.7 },
]
</script>

<template>
  <svg viewBox="0 0 276 140" aria-hidden="true">
    <rect x="6" y="61" width="264" height="18" rx="2" class="highlight" />
    <template v-for="(l, i) in lines" :key="i">
      <text x="12" :y="l.y + 2.5" dominant-baseline="central">{{ i + 1 }}</text>
      <rect :x="l.x" :y="l.y" :width="l.w" height="5" rx="2" class="bar" :opacity="l.o" />
    </template>
  </svg>
</template>

<style scoped>
.highlight { fill: color-mix(in srgb, var(--color-code) 8%, transparent); }
.bar { fill: var(--color-code); }
text { font: 8px var(--font-mono); fill: var(--color-decor); }
</style>
