<script setup lang="ts">
/**
 * Settings slot (bottom left of the bento, 324×246, Handoff v3):
 *   top:    flat 1×2 Settings tile (324×115) with Accessibility + Brain mode
 *   bottom: two free 1×1 mini tiles (154×115), placeholders for now
 * A setting's panel opens over the whole slot.
 * (Theme and Motion were dropped: the site is dark only, motion follows the system.)
 *
 *  – Each sub-tile is a <button> showing the current value. It turns indigo
 *    only when the value differs from the default.
 *  – Clicking opens that setting's panel inside the same tile
 *    (aria-expanded). Focus moves to "‹"; "‹" or Esc closes the panel and
 *    gives focus back to the sub-tile.
 *  – Changes apply instantly, there is no save button (see useSettings).
 */
import { computed, ref } from 'vue'
import BaseTile from '../components/BaseTile.vue'
import PlaceholderTile from '../components/PlaceholderTile.vue'
import { DEFAULTS, useSettings } from '../composables/useSettings'
import AccessibilityPanel from './settings/AccessibilityPanel.vue'
import BrainPanel from './settings/BrainPanel.vue'
import SettingIcon from './settings/SettingIcon.vue'

type Key = 'contrast' | 'brain'

const { settings } = useSettings()

const items = computed(() => [
  {
    key: 'contrast' as Key,
    label: 'Accessibility',
    value: settings.contrast.toUpperCase(),
    changed: settings.contrast !== DEFAULTS.contrast,
    panel: AccessibilityPanel,
  },
  {
    key: 'brain' as Key,
    label: 'Brain mode',
    value: settings.brain ? 'On' : 'Off',
    changed: settings.brain !== DEFAULTS.brain,
    panel: BrainPanel,
  },
])

// ── Open / close a panel ────────────────────────────────────────────
const open = ref<Key | null>(null)
const openItem = computed(() => items.value.find((i) => i.key === open.value))
const backBtn = ref<HTMLButtonElement>()
const subTiles = ref<Record<string, HTMLButtonElement>>({})
let lastKey: Key | null = null

function openPanel(key: Key) {
  open.value = key
  lastKey = key
}
function closePanel() {
  open.value = null
}
// ── Bottom sheet (mobile): swipe down on the grabber closes it ─────────
let grabY: number | null = null
function onGrabStart(e: PointerEvent) {
  grabY = e.clientY
  ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
}
function onGrabMove(e: PointerEvent) {
  if (grabY !== null && e.clientY - grabY > 60) {
    grabY = null
    closePanel()
  }
}
function onGrabEnd() {
  grabY = null
}

// The new view only exists once the transition has swapped it in,
// so focus is moved here (not right after the click).
function onAfterEnter() {
  if (open.value) backBtn.value?.focus()
  else if (lastKey) subTiles.value[lastKey]?.focus()
}
</script>

<template>
  <div class="slot">
    <!-- Flat 1×2 tile: just the two setting buttons, no title -->
    <BaseTile area="settings-tile" title="Settings" class="settings-tile">
      <div class="row">
        <button
          v-for="item in items"
          :key="item.key"
          :ref="(el) => (subTiles[item.key] = el as HTMLButtonElement)"
          type="button"
          class="sub"
          :class="{ 'sub--changed': item.changed }"
          :aria-expanded="open === item.key"
          @click="openPanel(item.key)"
        >
          <SettingIcon :name="item.key" />
          <span class="sub__label">{{ item.label }}</span>
          <span class="sub__value mono">{{ item.value }}</span>
        </button>
      </div>
    </BaseTile>

    <PlaceholderTile area="mini-1" title="1×1 free" class="mini" />
    <PlaceholderTile area="mini-2" title="1×1 free" class="mini mini--2" />

    <!-- Mobile only: dimmed page behind the bottom sheet, tap closes -->
    <Transition name="scrim">
      <div v-if="openItem" class="scrim" aria-hidden="true" @click="closePanel" />
    </Transition>

    <!-- Panel of one setting, covers the whole slot (mobile: bottom sheet) -->
    <Transition name="panel" @after-enter="onAfterEnter" @after-leave="onAfterEnter">
      <section
        v-if="openItem"
        :key="openItem.key"
        class="panel"
        :aria-label="`${openItem.label} settings`"
        @keydown.esc="closePanel"
      >
        <!-- Mobile only: drag the grabber down to close -->
        <div
          class="grabber"
          aria-hidden="true"
          @pointerdown="onGrabStart"
          @pointermove="onGrabMove"
          @pointerup="onGrabEnd"
          @pointercancel="onGrabEnd"
        />
        <h2 class="title">
          <button ref="backBtn" type="button" class="back" @click="closePanel">
            <span aria-hidden="true">‹</span>
            <span class="sr-only">Back to settings, </span>{{ openItem.label }}
          </button>
        </h2>
        <component :is="openItem.panel" />
      </section>
    </Transition>
  </div>
</template>

<style scoped>
/* The slot is its own little grid: 1×2 tile on top, two minis below */
.slot {
  grid-area: settings;
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: var(--grid-gap);
  grid-template-areas:
    'settings-tile settings-tile'
    'mini-1        mini-2';
  min-width: 0;
}
.settings-tile {
  padding: 12px;
}
.mini {
  padding: 12px;
}
.mini :deep(.title) {
  font-size: 11px;
  font-weight: 400;
  font-family: var(--font-mono);
  color: var(--color-text-muted);
}
.mini :deep(.todo) {
  display: none;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  height: 100%;
}
.sub {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 12px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: color-mix(in srgb, var(--color-bg) 60%, var(--color-surface));
  color: var(--color-text-muted); /* icon + label; the value keeps its own colour */
  text-align: left;
  cursor: pointer;
  transition: transform 150ms ease, background 150ms ease, border-color 150ms ease;
}
.sub:hover {
  border-color: var(--color-border-control);
}
.sub:active {
  transform: scale(0.96);
}
.sub__label {
  margin-top: auto;
  font-size: 12px;
  line-height: 16px;
}
.sub__value {
  font-size: 11px;
  line-height: 14px;
  color: var(--color-text-muted);
}
/* Indigo only when the value differs from the default */
.sub--changed {
  color: var(--slate-50);
  border-color: var(--color-accent);
  background: color-mix(in srgb, var(--color-design) 18%, var(--color-surface));
}
.sub--changed .sub__value {
  color: var(--color-accent);
}

/* Panel: covers the whole 324×246 slot */
.panel {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  padding: var(--tile-padding);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-tile);
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.5);
  transform-origin: top center;
}
.title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: -4px;
  padding: 0 4px;
  min-height: 24px;
  border: none;
  background: none;
  font-weight: 600;
  cursor: pointer;
}
.back span[aria-hidden] {
  color: var(--color-text-muted);
}

/* Only on mobile (see the media query below) */
.scrim,
.grabber {
  display: none;
}

/* Panel grows out of the tile (~250 ms) */
.panel-enter-active {
  transition: opacity 200ms ease, transform 250ms cubic-bezier(0.22, 1, 0.36, 1);
}
.panel-leave-active {
  transition: opacity 150ms ease, transform 150ms ease;
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

/* ── Tablet: Settings tile + one free mini side by side, 115 high ── */
@media (max-width: 1199px) {
  .slot {
    grid-template-rows: 1fr;
    grid-template-areas: 'settings-tile mini-1';
  }
  .mini--2 {
    display: none;
  }
  /* The panel needs the desktop height: it grows upwards from the tile */
  .panel {
    inset: auto auto 0 0;
    width: calc(50% - var(--grid-gap) / 2);
    height: 246px;
    transform-origin: bottom center;
  }
}

/* ── Mobile: Settings tile only, panel as bottom sheet ── */
@media (max-width: 767px) {
  .slot {
    grid-template-columns: 1fr;
    grid-template-areas: 'settings-tile';
  }
  .mini {
    display: none;
  }
  .scrim {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 60;
    background: rgb(2 6 24 / 0.6);
  }
  .panel {
    position: fixed;
    inset: auto 0 0 0;
    z-index: 61;
    width: auto;
    height: auto;
    min-height: 280px;
    padding: 12px 16px calc(24px + env(safe-area-inset-bottom));
    border-radius: 16px 16px 0 0;
    border-bottom: none;
  }
  /* 44 px high touch area, the visible bar is drawn by ::after */
  .grabber {
    display: grid;
    place-items: center;
    height: 44px;
    margin: -12px -16px 0;
    touch-action: none;
    cursor: grab;
  }
  .grabber::after {
    content: '';
    width: 36px;
    height: 5px;
    border-radius: 3px;
    background: var(--slate-600);
  }
  .panel-enter-from,
  .panel-leave-to {
    opacity: 1;
    transform: translateY(100%);
  }
  .panel-enter-active,
  .panel-leave-active {
    transition: transform 250ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .scrim-enter-active,
  .scrim-leave-active {
    transition: opacity 200ms ease;
  }
  .scrim-enter-from,
  .scrim-leave-to {
    opacity: 0;
  }
}
</style>
