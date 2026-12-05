<script setup lang="ts">
/** Brain mode panel: a switch + a preview of what a "why" note looks like. */
import { useSettings } from '../../composables/useSettings'
const { settings } = useSettings()
</script>

<template>
  <button
    type="button"
    role="switch"
    class="row"
    :aria-checked="settings.brain"
    @click="settings.brain = !settings.brain"
  >
    <span>Show my thoughts</span>
    <span class="switch" aria-hidden="true"><span class="knob" /></span>
  </button>

  <div class="note-preview" :class="{ 'note-preview--on': settings.brain }" aria-hidden="true">
    <span class="kicker mono">Why this?</span>
    I moved the layer list behind a question, because people under stress ask, they don't browse.
  </div>

  <p class="note">Little notes inside projects on why I decided what.</p>
</template>

<style scoped>
.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  min-height: 40px;
  margin-top: 12px;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: color-mix(in srgb, var(--color-bg) 60%, var(--color-surface));
  font-size: 12px;
  cursor: pointer;
}
.switch {
  position: relative;
  width: 34px;
  height: 20px;
  border-radius: 10px;
  background: var(--color-switch-off);
  transition: background 200ms ease;
}
.knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}
.row[aria-checked='true'] .switch {
  background: var(--color-accent-strong);
}
.row[aria-checked='true'] .knob {
  transform: translateX(14px);
}
.note-preview {
  margin-top: 12px;
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font-size: 11px;
  line-height: 15px;
  opacity: 0.5;
  transition: opacity 200ms ease, border-color 200ms ease;
}
.note-preview--on {
  opacity: 1;
  border-color: var(--color-accent);
  background: color-mix(in srgb, var(--color-design) 12%, transparent);
}
.kicker {
  display: block;
  font-size: 9px;
  text-transform: uppercase;
  color: var(--color-accent);
}
.note {
  margin: 10px 0 0;
  font-size: 11px;
  line-height: 15px;
  color: var(--color-text-muted);
}
</style>
