<script setup lang="ts">
/** Visualize screen: scattered points + radius query, hits light up in cyan. */
import { points, query, isInside } from './points'
</script>

<template>
  <svg viewBox="0 0 276 140" aria-hidden="true">
    <circle :cx="query.cx" :cy="query.cy" :r="query.r" class="query" />
    <circle
      v-for="(p, i) in points"
      :key="i"
      :cx="p[0]"
      :cy="p[1]"
      :r="p[2] / 2"
      :class="isInside(p) ? 'hit' : 'pt'"
    />
    <text x="192" y="112">r = 2 km</text>
  </svg>
</template>

<style scoped>
.query {
  fill: color-mix(in srgb, var(--cyan-400) 10%, transparent);
  stroke: var(--cyan-400);
}
.pt { fill: var(--zinc-600); }
.hit { fill: var(--cyan-400); }
text { font: 8px var(--font-mono); fill: var(--cyan-400); }
</style>
