<script setup lang="ts">
/**
 * Accessibility panel: WCAG level AA | AAA as a segmented control,
 * plus a live preview that measures the real contrast of the muted text
 * (the weakest text on the site) against the tile background.
 */
import { nextTick, onMounted, ref, watch } from 'vue'
import { useSettings, type Contrast } from '../../composables/useSettings'

const { settings } = useSettings()
const options: { value: Contrast; label: string }[] = [
  { value: 'aa', label: 'AA' },
  { value: 'aaa', label: 'AAA' },
]

// ── Contrast ratio (WCAG 2 formula) ─────────────────────────────────
function luminance(hex: string) {
  const n = parseInt(hex.trim().replace('#', ''), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function ratio(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

const measured = ref('')
async function measure() {
  await nextTick()
  const css = getComputedStyle(document.documentElement)
  const r = ratio(css.getPropertyValue('--color-text-muted'), css.getPropertyValue('--color-surface'))
  measured.value = `${r.toFixed(1)} : 1`
}
onMounted(measure)
watch(() => settings.contrast, measure)
</script>

<template>
  <p class="caption">Contrast level</p>
  <div class="segmented" role="radiogroup" aria-label="Contrast level">
    <label v-for="o in options" :key="o.value" class="seg">
      <input v-model="settings.contrast" type="radio" name="contrast" :value="o.value" class="sr-only" />
      <span>{{ o.label }}</span>
    </label>
  </div>

  <div class="preview">
    <span class="aa" aria-hidden="true">Aa</span>
    <span class="sample">
      <span class="body">Body text sample</span>
      <span class="ratio mono">
        <span class="sr-only">Muted text contrast </span>{{ measured }}
      </span>
    </span>
    <a href="#" class="link" @click.prevent>Link</a>
  </div>

  <p class="note">AAA: 7:1 contrast, larger body text, underlined links, bigger focus rings.</p>
</template>

<style scoped>
.caption {
  margin: 12px 0 6px;
  font-size: 11px;
  color: var(--color-text-muted);
}
.segmented {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 2px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--color-bg) 60%, var(--color-surface));
  border: 1px solid var(--color-border);
}
.seg {
  display: grid;
  place-items: center;
  min-height: 26px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--color-text-muted);
  cursor: pointer;
}
.seg:has(input:checked) {
  background: var(--color-control-active-bg);
  color: var(--color-control-active-text);
}
.seg:has(input:focus-visible) {
  outline: var(--focus-width) solid var(--color-focus);
  outline-offset: 1px;
}
.preview {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 10px;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
}
.aa {
  font-size: 22px;
  font-weight: 500;
}
.sample {
  display: flex;
  flex-direction: column;
  font-size: 12px;
}
.ratio {
  font-size: 10px;
  color: var(--color-accent);
}
.link {
  margin-left: auto;
  font-size: 12px;
  color: var(--color-accent);
  text-decoration: underline;
}
.note {
  margin: 10px 0 0;
  font-size: 11px;
  line-height: 15px;
  color: var(--color-text-muted);
}
</style>
