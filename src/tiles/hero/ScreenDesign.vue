<script setup lang="ts">
/** Design screen: sidebar + layout grid + one card with a redline (spacing 24). */
const cols = Array.from({ length: 15 }, (_, i) => 92 + i * 12)
const rows = Array.from({ length: 10 }, (_, i) => 14 + i * 12)
</script>

<template>
  <svg viewBox="0 0 276 140" aria-hidden="true">
    <!-- sidebar -->
    <rect x="10" y="10" width="70" height="120" rx="4" class="panel" />
    <rect x="18" y="20" width="54" height="8" rx="2" class="bar" />
    <rect x="18" y="36" width="40" height="6" rx="2" class="bar bar--soft" />
    <rect x="18" y="48" width="46" height="6" rx="2" class="bar bar--soft" />
    <!-- layout grid -->
    <g class="grid">
      <template v-for="x in cols" :key="x">
        <circle v-for="y in rows" :key="y" :cx="x + 0.75" :cy="y + 0.75" r="0.75" />
      </template>
    </g>
    <!-- card -->
    <rect x="116" y="38" width="120" height="64" rx="4" class="card" />
    <rect x="128" y="50" width="60" height="6" rx="2" class="bar" />
    <rect x="128" y="62" width="40" height="5" rx="2" class="bar bar--soft" />
    <!-- redline -->
    <line x1="116" x2="140" y1="110" y2="110" class="redline" />
    <text x="122" y="121" class="label">24</text>
  </svg>
</template>

<style scoped>
.panel { fill: color-mix(in srgb, var(--color-design) 18%, var(--color-surface)); }
.bar { fill: var(--color-design); }
.bar--soft { opacity: 0.6; }
.grid circle { fill: var(--color-decor); }
.card {
  fill: color-mix(in srgb, var(--color-design) 12%, transparent);
  stroke: var(--color-design);
}
.redline { stroke: var(--color-design); }
.label { font: 7px var(--font-mono); fill: var(--color-design-text); }
</style>
