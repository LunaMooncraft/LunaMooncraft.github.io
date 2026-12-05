<script setup lang="ts">
/** 18px line icons for the settings (decorative). */
defineProps<{ name: 'contrast' | 'brain' }>()
</script>

<template>
  <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" class="icon">
    <template v-if="name === 'contrast'">
      <circle cx="9" cy="9" r="8" />
      <circle cx="9" cy="5" r="1" class="fill" />
      <path d="M5 7.5h8M9 7.5v4M9 11.5l-2 3M9 11.5l2 3" />
    </template>
    <template v-else>
      <path d="M2.5 3.5h13v8h-7l-3 3v-3h-3z" />
    </template>
  </svg>
</template>

<style scoped>
.icon {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fill {
  fill: currentColor;
  stroke: none;
}
</style>
