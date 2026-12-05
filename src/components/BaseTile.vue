<script setup lang="ts">
/**
 * Shared frame for every bento tile: surface colour, border, radius, padding.
 * The tile's position in the grid is set from outside via `area`.
 */
defineProps<{
  /** grid-area name, see App.vue */
  area: string
  /** Visible title; also used as the accessible name of the section */
  title?: string
}>()
</script>

<template>
  <section class="tile" :style="{ gridArea: area }" :aria-label="title">
    <slot />
  </section>
</template>

<style scoped>
.tile {
  position: relative;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-tile);
  padding: var(--tile-padding);
  min-width: 0;
  /* Column layout: content flows top-down, a TileCta sticks to the bottom */
  display: flex;
  flex-direction: column;
}
</style>
