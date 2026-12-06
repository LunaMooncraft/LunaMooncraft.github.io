<script setup lang="ts">
/**
 * Hero tile: four states (Design → Code → Visualize → Create).
 *
 * Behaviour:
 *  – Autoplay: 6 s per state, loops (Create → Design → …).
 *  – A looping carousel needs a visible pause control (WCAG 2.2.2
 *    Pause/Stop/Hide), so there is a small ❚❚/▶ button next to the dots.
 *  – Hover or keyboard focus inside the tile pauses the autoplay.
 *  – While a modal/subpage (e.g. #/stack) covers the page it pauses too,
 *    and goes on when it closes.
 *  – Clicking a dot jumps there and stops the autoplay (▶ starts it again).
 *  – Reduced motion (system setting prefers-reduced-motion):
 *    no autoplay, show "Create" straight away.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue'
import { useRoute } from '../composables/useRoute'
import BaseTile from '../components/BaseTile.vue'
import { useSettings } from '../composables/useSettings'
import TileCta from '../components/TileCta.vue'
import ScreenDesign from './hero/ScreenDesign.vue'
import ScreenCode from './hero/ScreenCode.vue'
import ScreenVisualize from './hero/ScreenVisualize.vue'
import ScreenCreate from './hero/ScreenCreate.vue'

interface HeroState {
  id: string
  verb: string
  sub: string
  /** Shape colour: screen border and active dot */
  color: string
  /** Text colour for the verb (can differ from the shape colour, e.g. in AAA) */
  textColor: string
  screen: Component
}

const states: HeroState[] = [
  { id: 'design', verb: 'Design', sub: 'Making complex spatial data feel simple.', color: 'var(--color-design)', textColor: 'var(--color-design-text)', screen: ScreenDesign },
  { id: 'code', verb: 'Code', sub: 'Building what I design, made to scale.', color: 'var(--color-code)', textColor: 'var(--color-code-text)', screen: ScreenCode },
  { id: 'visualize', verb: 'Visualize', sub: 'Showing what the data means, not just where it is.', color: 'var(--color-geo)', textColor: 'var(--color-geo-text)', screen: ScreenVisualize },
  { id: 'create', verb: 'Create', sub: 'Where design, code and geodata meet.', color: 'var(--color-text)', textColor: 'var(--color-text)', screen: ScreenCreate },
]

const LAST = states.length - 1
const STEP_MS = 6000

const index = ref(0)
const current = computed(() => states[index.value])

// ── Autoplay ─────────────────────────────────────────────────────────
let timer: number | undefined
const stopped = ref(false) // true after a dot click or the pause button
const paused = ref(false) // true while hovered / focused

// A modal/subpage is open (any route other than the bento)
const { route } = useRoute()
const covered = computed(() => route.value !== '#/')
watch(covered, (c) => (c ? window.clearTimeout(timer) : schedule()))

function schedule() {
  window.clearTimeout(timer)
  if (stopped.value || paused.value || covered.value) return
  timer = window.setTimeout(() => {
    index.value = (index.value + 1) % states.length
    schedule()
  }, STEP_MS)
}

function pause() {
  paused.value = true
  window.clearTimeout(timer)
}
function resume() {
  paused.value = false
  schedule()
}

function togglePlay() {
  stopped.value = !stopped.value
  schedule()
}

function goTo(i: number) {
  stopped.value = true
  window.clearTimeout(timer)
  index.value = i
}

const { reducedMotion } = useSettings()

onMounted(() => {
  if (reducedMotion.value) {
    index.value = LAST
    stopped.value = true
  } else {
    schedule()
  }
})
onBeforeUnmount(() => window.clearTimeout(timer))

// focusout fires when focus moves between children too; only resume when
// focus really left the tile.
function onFocusOut(e: FocusEvent) {
  const tile = e.currentTarget as HTMLElement
  if (!tile.contains(e.relatedTarget as Node)) resume()
}
</script>

<template>
  <BaseTile area="hero" title="Intro">
    <div class="hero" @mouseenter="pause" @mouseleave="resume" @focusin="pause" @focusout="onFocusOut">
      <p class="label mono">UXD student M.Sc.</p>

      <!--
        Real crossfade: old and new state are on screen at the same time,
        stacked in one grid cell (see .stack), so nothing ever "blinks" empty.
        Only the changing parts animate; "digital geospatial experiences." stays put.
      -->
      <h1 class="headline">
        <span class="stack verb-stack">
          <Transition name="roll">
            <span :key="current.id" class="verb" :style="{ color: current.textColor }">{{ current.verb }}</span>
          </Transition>
        </span>
        <span class="what">digital geospatial experiences.</span>
      </h1>

      <div class="stack">
        <Transition name="sub">
          <p :key="current.id" class="sub">{{ current.sub }}</p>
        </Transition>
      </div>

      <Transition name="fade">
        <div
          :key="current.id"
          class="screen"
          :class="{ 'screen--create': current.id === 'create' }"
          :style="{ '--state': current.color }"
        >
          <component :is="current.screen" />
        </div>
      </Transition>

      <div class="footer">
        <TileCta href="#/about" label="More about me" />

        <div class="dots" role="group" aria-label="Intro slides">
          <button
            type="button"
            class="toggle"
            :aria-label="stopped ? 'Play intro' : 'Pause intro'"
            @click="togglePlay"
          >
            <svg v-if="stopped" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5v11l9-5.5z" /></svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h3v12H8zM13 6h3v12h-3z" /></svg>
          </button>
          <button
            v-for="(s, i) in states"
            :key="s.id"
            type="button"
            class="dot"
            :class="{ 'dot--active': i === index }"
            :style="{ '--state': s.color }"
            :aria-label="`Show ${s.id}`"
            :aria-current="i === index ? 'true' : undefined"
            @click="goTo(i)"
          />
        </div>
      </div>
    </div>
  </BaseTile>
</template>

<style scoped>
.hero {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.label {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--color-text-muted);
}

.headline {
  margin: 62px 0 0;
  font-weight: 400;
}
/* Stack children in one grid cell so leaving + entering overlap */
.stack {
  display: grid;
}
.stack > * {
  grid-area: 1 / 1;
}
.verb {
  display: block;
  font-size: 40px;
  line-height: 52px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.what {
  display: block;
  margin-top: 2px;
  font-size: 18px;
  line-height: 21px;
}
.sub {
  margin: 11px 0 0;
  font-size: 12px;
  line-height: 21px;
  color: var(--color-text-muted);
}

/* The little product screen, 276×140, border in the state colour.
   Absolutely placed (like in Figma) so it never jumps when a sub-header wraps. */
.screen {
  position: absolute;
  top: 262px;
  left: var(--tile-padding);
  width: 276px;
  height: 140px;
  border: 1px solid var(--state);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: color-mix(in srgb, var(--state) 4%, transparent);
}
.screen svg {
  display: block;
  width: 100%;
  height: 100%;
}
/* Create: gradient border (design → code → geo) */
.screen--create {
  border-color: transparent;
  background:
    linear-gradient(var(--color-surface), var(--color-surface)) padding-box,
    linear-gradient(90deg, var(--color-design), var(--color-code), var(--color-geo)) border-box;
}

/*
 * Transitions, tuned to feel smooth:
 *  – Verb "rolls": old word slides up out of a clipped line, new word slides
 *    in from below. The line clips (overflow: hidden), so two different words
 *    never sit on top of each other.
 *  – Sub-header: old one fades out quickly, new one fades in a bit later,
 *    so the text barely overlaps.
 *  – Screen: plain crossfade (images overlap nicely).
 * Only opacity + transform are animated: both run on the GPU, no layout work.
 */
.verb-stack {
  overflow: hidden;
}
.verb,
.sub,
.screen {
  will-change: opacity, transform;
}
.roll-enter-active,
.roll-leave-active {
  transition:
    transform 500ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 500ms cubic-bezier(0.22, 1, 0.36, 1);
}
.roll-enter-from {
  transform: translateY(100%);
  opacity: 0;
}
.roll-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}

.sub-leave-active {
  transition: opacity 150ms ease-out;
}
.sub-enter-active {
  transition:
    opacity 350ms ease-out 150ms,
    transform 350ms cubic-bezier(0.22, 1, 0.36, 1) 150ms;
}
.sub-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.sub-leave-to {
  opacity: 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 400ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.footer {
  margin-top: auto;
  /* The 24px buttons are taller than the 16px link line. Pull the row down
     by 4px so the link sits exactly where every other tile CTA sits
     (24px from the bottom, e.g. "All Skills →"), with the dots centred on it. */
  margin-bottom: -4px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
/* TileCta uses margin-top: auto + align-self: flex-start for the column
   layout; in this row it has to be centred like the dots */
.footer :deep(.cta) {
  margin-top: 0;
  align-self: center;
}

.dots {
  display: flex;
  margin-right: -3px; /* the active pill (18px) sits centred in a 24px button */
}
/* 24×24 hit area, the visible dot is drawn by ::before */
.dot {
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.dot::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 3px;
  background: var(--color-dot-inactive);
  transition: width 200ms ease, background 200ms ease;
}
.toggle {
  width: 24px;
  height: 24px;
  padding: 0;
  margin-right: 4px;
  border: none;
  background: none;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.toggle svg {
  width: 14px;
  height: 14px;
  fill: var(--color-text-muted);
  transition: fill 150ms ease;
}
.toggle:hover svg {
  fill: var(--color-text);
}
.dot--active::before {
  width: 18px;
  background: var(--state);
}

/* Tablet (Handoff v3.2 responsive): landscape tile, 300 high,
   text left, screen right */
@media (min-width: 768px) and (max-width: 1199px) {
  .label {
    margin-top: 0;
  }
  .headline {
    margin-top: 24px;
  }
  .screen {
    top: 80px;
    left: auto;
    right: var(--tile-padding);
  }
}

/* Touch: 44×44 hit area around dots and toggle, visuals stay the same */
@media (pointer: coarse) {
  .dot,
  .toggle {
    position: relative;
  }
  .dot::after,
  .toggle::after {
    content: '';
    position: absolute;
    inset: -10px;
  }
}
</style>
