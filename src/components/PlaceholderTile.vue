<script setup lang="ts">
/** Temporary stand-in until the real tile component exists. */
import BaseTile from './BaseTile.vue'
defineProps<{ area: string; title: string }>()
</script>

<template>
  <BaseTile :area="area" :title="title">
    <h2 class="title">{{ title }}</h2>
    <p class="todo mono">coming soon</p>
  </BaseTile>
</template>

<style scoped>
.title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.todo {
  margin: 8px 0 0;
  font-size: 11px;
  color: var(--color-text-muted);
}
</style>
