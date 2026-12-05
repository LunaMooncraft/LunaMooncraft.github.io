<script setup lang="ts">
/** Code screen: Vue component tree, <MapView> highlighted. */
const nodes = [
  { x: 20, y: 26, label: '<App>' },
  { x: 36, y: 50, label: '<MapView>', active: true },
  { x: 52, y: 74, label: '<LayerPanel>' },
  { x: 52, y: 98, label: '<Legend>' },
  { x: 36, y: 122, label: '<Popover>' },
]
</script>

<template>
  <svg viewBox="0 0 276 140" aria-hidden="true">
    <g class="tree">
      <line x1="22" x2="22" y1="30" y2="120" />
      <line x1="38" x2="38" y1="54" y2="94" />
      <line x1="30" x2="38" y1="46" y2="46" />
      <line x1="46" x2="54" y1="70" y2="70" />
      <line x1="46" x2="54" y1="94" y2="94" />
      <line x1="30" x2="38" y1="118" y2="118" />
    </g>
    <text v-for="n in nodes" :key="n.label" :x="n.x" :y="n.y" :class="{ active: n.active }">{{ n.label }}</text>
  </svg>
</template>

<style scoped>
.tree line { stroke: var(--color-decor); }
text { font: 10px var(--font-mono); fill: var(--color-text-muted); }
text.active { fill: var(--color-code-text); }
</style>
