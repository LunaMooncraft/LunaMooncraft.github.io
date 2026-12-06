<script setup lang="ts">
/**
 * Tech Stack tile: top 4 skills per area in three columns.
 * The whole tile links to the full, filterable stack (/stack subpage).
 */
import BaseTile from '../components/BaseTile.vue'
import TileCta from '../components/TileCta.vue'
import { stack } from '../data/stack'
</script>

<template>
  <BaseTile area="stack" title="Tech Stack">
    <h2 class="title">Tech Stack</h2>

    <div class="columns">
      <div v-for="col in stack" :key="col.area" class="col">
        <h3 class="col__label mono">
          <span class="dot" :style="{ background: `var(--color-${col.area})` }" aria-hidden="true" />
          {{ col.label }}
        </h3>
        <ul class="skills">
          <li v-for="skill in col.skills" :key="skill">{{ skill }}</li>
        </ul>
      </div>
    </div>

    <TileCta href="#/stack" label="All Skills" stretched />
  </BaseTile>
</template>

<style scoped>
.title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.columns {
  display: grid;
  grid-template-columns: repeat(3, 84px); /* fixed columns, Handoff v3.2 */
  column-gap: 12px;
  margin-top: 14px;
}
.col__label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 11px;
  font-weight: 400;
  color: var(--color-text-muted);
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.skills {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: grid;
  gap: 6px;
  font-size: 13px;
  line-height: 16px;
  color: var(--color-text-muted);
  /* long names wrap to two lines instead of overflowing the column */
}
/* Top skill per column is brighter */
.skills li:first-child {
  color: var(--color-text);
}
</style>
