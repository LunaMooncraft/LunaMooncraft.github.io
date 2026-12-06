<script setup lang="ts">
/** Create screen: the three come together: design card (indigo → purple) on the map query. */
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
    <!-- design + code card -->
    <defs>
      <linearGradient id="create-card-border" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="var(--color-design)" />
        <stop offset="1" stop-color="var(--color-code)" />
      </linearGradient>
    </defs>
    <rect x="10" y="10" width="84" height="46" rx="4" class="card" />
    <rect x="20" y="22" width="44" height="5" rx="2" class="bar" />
    <rect x="20" y="33" width="30" height="4" rx="2" class="bar bar--code" />
    <rect x="20" y="42" width="38" height="4" rx="2" class="bar bar--soft" />
  </svg>
</template>

<style scoped>
.query {
  fill: color-mix(in srgb, var(--color-geo) 10%, transparent);
  stroke: var(--color-geo);
}
.pt { fill: var(--color-decor); }
.hit { fill: var(--color-geo); }
.card { fill: var(--color-surface); stroke: url(#create-card-border); }
.bar { fill: var(--color-design); }
.bar--code { fill: var(--color-code); }
.bar--soft { opacity: 0.5; }
</style>
