<script setup lang="ts">
/** Create screen: the three come together: design card + map query + code popover. */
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
    <!-- design card -->
    <rect x="10" y="10" width="84" height="46" rx="4" class="card" />
    <rect x="20" y="22" width="44" height="5" rx="2" class="bar" />
    <rect x="20" y="33" width="30" height="4" rx="2" class="bar bar--soft" />
    <rect x="20" y="42" width="38" height="4" rx="2" class="bar bar--soft" />
    <!-- code popover -->
    <rect x="172" y="10" width="94" height="40" rx="4" class="popover" />
    <text x="181" y="26" class="tag">&lt;Popover&gt;</text>
    <text x="181" y="40" class="value">12 within 2 km</text>
  </svg>
</template>

<style scoped>
.query {
  fill: color-mix(in srgb, var(--color-geo) 10%, transparent);
  stroke: var(--color-geo);
}
.pt { fill: var(--color-decor); }
.hit { fill: var(--color-geo); }
.card { fill: var(--color-surface); stroke: var(--color-design); }
.bar { fill: var(--color-design); }
.bar--soft { opacity: 0.6; }
.popover { fill: var(--color-bg); stroke: var(--color-text); }
.tag { font: 8px var(--font-mono); fill: var(--color-code-text); }
.value { font: 9px var(--font-mono); fill: var(--color-text); }
</style>
