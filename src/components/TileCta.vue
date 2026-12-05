<script setup lang="ts">
/**
 * The in-tile call to action, identical in every tile (Handoff v2.2):
 * indigo-400, 12px, "label →", sits at the bottom-left of the tile.
 *
 * `stretched`: an invisible ::after layer covers the whole tile, so the
 * entire tile is clickable, while screen readers still hear just one link
 * with a clear name (instead of reading the whole tile's text as a link).
 * This works because the link itself is NOT positioned, so the ::after
 * is placed relative to the tile (BaseTile has position: relative).
 */
defineProps<{ href: string; label: string; stretched?: boolean }>()
</script>

<template>
  <a :href="href" class="cta" :class="{ 'cta--stretched': stretched }">
    {{ label }} <span aria-hidden="true">→</span>
  </a>
</template>

<style scoped>
.cta {
  margin-top: auto; /* pushes the link to the bottom of the flex-column tile */
  align-self: flex-start;
  font-size: 12px;
  line-height: 16px;
  color: var(--color-accent);
  text-decoration: none;
}
.cta:hover {
  text-decoration: underline;
}
.cta--stretched::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: var(--radius-tile);
}
/* Focus ring around the whole tile instead of just the small text */
.cta--stretched:focus-visible {
  outline: none;
}
.cta--stretched:focus-visible::after {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}
</style>
