<script setup lang="ts">
/**
 * Experience tile: hybrid CV timeline.
 *
 * Three lanes (geo / design / code) run left → right through time and
 * merge into one bundle at OroraTech. Every station is a dot (or a white
 * capsule once the lanes are merged). Selecting a station shows its text
 * above the timeline.
 *
 * Ways to select a station:
 *   – click / drag anywhere on the timeline (snaps to the nearest station)
 *   – ← / → / Home / End when the timeline has focus (it's an ARIA slider)
 *   – ▶ plays through all stations once (3 s each), then stops
 *
 * The legend buttons filter by lane: other lanes dim to 15 % and the
 * arrow keys skip stations that are filtered out.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { line, curveBumpX } from 'd3-shape'
import BaseTile from '../components/BaseTile.vue'
import { stations, lanes, type Lane } from '../data/experience'
import { geo, timeScale, toDate } from './experience/scale'

// ── State ────────────────────────────────────────────────────────────
const activeIndex = ref(stations.length - 1) // default = latest station
const filter = ref<Lane | null>(null)
const playing = ref(false)

const active = computed(() => stations[activeIndex.value])

// ── Lane paths (d3-shape) ────────────────────────────────────────────
// curveBumpX draws smooth S-bends with horizontal tangents, which is
// exactly the "lane changes track" look from the design.
type Pt = [number, number]
const path = line<Pt>().curve(curveBumpX)

// ── Responsive geometry ──────────────────────────────────────────────
// The SVG is as wide as the tile. The time axis runs from xStart to
// width − 24 (desktop 60 → 640). Narrow tiles (mobile) start at 40 and
// bend into the bundle over 30 px instead of 45.
const svgEl = ref<SVGSVGElement>()
const width = ref<number>(geo.width)
let resizeObserver: ResizeObserver | undefined
onMounted(() => {
  resizeObserver = new ResizeObserver(([entry]) => {
    if (entry.contentRect.width > 0) width.value = Math.round(entry.contentRect.width)
  })
  resizeObserver.observe(svgEl.value!)
})
onBeforeUnmount(() => resizeObserver?.disconnect())

const compact = computed(() => width.value < 500)
const layout = computed(() => ({
  xStart: compact.value ? 40 : geo.xStart,
  xEnd: width.value - 24,
  mergeBend: compact.value ? 30 : geo.mergeBend,
}))
const x = computed(() => timeScale(layout.value.xStart, layout.value.xEnd))

const lanePaths = computed(() => {
  const X = (d: string) => x.value(toDate(d))
  const { xStart, xEnd, mergeBend } = layout.value
  const mergeX = X(lanes.merge)
  const bendX = mergeX - mergeBend
  return {
    geo: path([
      [xStart, geo.laneY.geo],
      [bendX, geo.laneY.geo],
      [mergeX, geo.bundleY.geo],
      [xEnd, geo.bundleY.geo],
    ])!,
    designDashed: path([
      [X(lanes.design.branch), geo.laneY.design],
      [X(lanes.design.solidFrom), geo.laneY.design],
    ])!,
    design: path([
      [X(lanes.design.solidFrom), geo.laneY.design],
      [xEnd, geo.bundleY.design],
    ])!,
    codeDashed: path([
      [X(lanes.code.branch), geo.laneY.code],
      [X(lanes.code.solidFrom), geo.laneY.code],
    ])!,
    code: path([
      [X(lanes.code.solidFrom), geo.laneY.code],
      [bendX, geo.laneY.code],
      [mergeX, geo.bundleY.code],
      [xEnd, geo.bundleY.code],
    ])!,
  }
})

// ── Stations → screen positions ──────────────────────────────────────
const points = computed(() =>
  stations.map((s) => ({
    ...s,
    cx: s.id === 'msc' ? layout.value.xEnd : x.value(toDate(s.start)), // "now" is always the right edge
    cy: s.lane === 'all' ? (geo.bundleY.geo + geo.bundleY.code) / 2 : geo.laneY[s.lane],
  })),
)

const axisTicks = computed(() => [
  ...[2011, 2015, 2018, 2021].map((y) => ({ label: String(y), x: x.value(new Date(y, 0, 1)) })),
  { label: 'now', x: layout.value.xEnd },
])

// ── Filtering ────────────────────────────────────────────────────────
const isVisible = (lane: Lane | 'all') => !filter.value || lane === 'all' || lane === filter.value
const laneOpacity = (lane: Lane) => (isVisible(lane) ? 1 : 0.15)

function toggleFilter(lane: Lane) {
  filter.value = filter.value === lane ? null : lane
}

// ── Selecting ────────────────────────────────────────────────────────
const selectable = computed(() => points.value.map((p, i) => ({ p, i })).filter(({ p }) => isVisible(p.lane)))

function nearestIndex(px: number) {
  let best = selectable.value[0]
  for (const s of selectable.value) {
    if (Math.abs(s.p.cx - px) < Math.abs(best.p.cx - px)) best = s
  }
  return best.i
}

function step(dir: 1 | -1) {
  const list = selectable.value
  const pos = list.findIndex((s) => s.i === activeIndex.value)
  const next = list[Math.min(list.length - 1, Math.max(0, pos + dir))]
  activeIndex.value = next.i
}

function onKeydown(e: KeyboardEvent) {
  const keys: Record<string, () => void> = {
    ArrowRight: () => step(1),
    ArrowUp: () => step(1),
    ArrowLeft: () => step(-1),
    ArrowDown: () => step(-1),
    Home: () => (activeIndex.value = selectable.value[0].i),
    End: () => (activeIndex.value = selectable.value.at(-1)!.i),
  }
  if (keys[e.key]) {
    e.preventDefault()
    stop()
    keys[e.key]()
  }
}

// Pointer: convert screen px → SVG px, then snap to nearest station.
const dragging = ref(false)

function svgX(e: PointerEvent) {
  const rect = svgEl.value!.getBoundingClientRect()
  return ((e.clientX - rect.left) / rect.width) * width.value
}
// Touch: a swipe steps one station (stations can be closer than a finger),
// a tap snaps to the nearest one. Mouse/pen: press and drag snaps live.
let touchStartX: number | null = null

function onPointerDown(e: PointerEvent) {
  stop()
  ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
  if (e.pointerType === 'touch') {
    touchStartX = e.clientX
    return
  }
  dragging.value = true
  activeIndex.value = nearestIndex(svgX(e))
}
function onPointerMove(e: PointerEvent) {
  if (dragging.value) activeIndex.value = nearestIndex(svgX(e))
}
function onPointerUp(e: PointerEvent) {
  dragging.value = false
  if (touchStartX === null) return
  const dx = e.clientX - touchStartX
  touchStartX = null
  if (Math.abs(dx) > 30) step(dx < 0 ? 1 : -1)
  else activeIndex.value = nearestIndex(svgX(e))
}

function prev() {
  stop()
  step(-1)
}
function next() {
  stop()
  step(1)
}

// ── Autoplay (one pass, then rest on the latest station) ────────────
let timer: number | undefined

function play() {
  if (playing.value) return stop()
  playing.value = true
  activeIndex.value = selectable.value[0].i
  timer = window.setInterval(() => {
    const last = selectable.value.at(-1)!.i
    if (activeIndex.value === last) return stop()
    step(1)
  }, 3000)
}
function stop() {
  playing.value = false
  window.clearInterval(timer)
}
onBeforeUnmount(stop)

const laneLabels: { lane: Lane; label: string }[] = [
  { lane: 'geo', label: 'Geo' },
  { lane: 'design', label: 'Design' },
  { lane: 'code', label: 'Code' },
]
</script>

<template>
  <BaseTile area="experience" title="Experience" class="experience">
    <header class="head">
      <h2 class="title">Experience</h2>

      <div class="legend" role="group" aria-label="Filter by focus area">
        <button
          v-for="l in laneLabels"
          :key="l.lane"
          type="button"
          class="chip"
          :class="`chip--${l.lane}`"
          :aria-pressed="filter === l.lane"
          @click="toggleFilter(l.lane)"
        >
          <span class="chip__dot" aria-hidden="true" />{{ l.label }}
        </button>
      </div>
    </header>

    <!-- Station text. aria-live so screen readers hear the change. -->
    <Transition name="fade" mode="out-in">
      <div :key="active.id" class="station" aria-live="polite">
        <div class="station__left">
          <p class="period mono">{{ active.period }}</p>
          <h3 class="role">{{ active.role }}</h3>
          <p class="place">{{ active.place }}</p>
        </div>
        <p class="desc">{{ active.desc }}</p>
      </div>
    </Transition>

    <button
      type="button"
      class="play"
      :aria-label="playing ? 'Pause timeline' : 'Play timeline'"
      :aria-pressed="playing"
      @click="play"
    >
      <svg v-if="!playing" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5v11l9-5.5z" /></svg>
      <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h3v12H8zM13 6h3v12h-3z" /></svg>
    </button>

    <!-- Narrow tiles (mobile): big ‹ ▶ › controls instead of the small play button -->
    <div class="controls" role="group" aria-label="Timeline controls">
      <button type="button" class="ctrl" aria-label="Previous station" @click="prev">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" class="chev" /></svg>
      </button>
      <button
        type="button"
        class="ctrl"
        :aria-label="playing ? 'Pause timeline' : 'Play timeline'"
        :aria-pressed="playing"
        @click="play"
      >
        <svg v-if="!playing" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5v11l9-5.5z" /></svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h3v12H8zM13 6h3v12h-3z" /></svg>
      </button>
      <button type="button" class="ctrl" aria-label="Next station" @click="next">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6" class="chev" /></svg>
      </button>
    </div>

    <svg
      ref="svgEl"
      class="timeline"
      :viewBox="`0 0 ${width} ${geo.height}`"
      role="slider"
      tabindex="0"
      aria-label="Career timeline"
      aria-valuemin="0"
      :aria-valuemax="stations.length - 1"
      :aria-valuenow="activeIndex"
      :aria-valuetext="`${active.period}: ${active.role}`"
      @keydown="onKeydown"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <!-- Invisible hit area: only the timeline band reacts to the pointer -->
      <rect class="hit" :x="layout.xStart - 12" y="140" :width="layout.xEnd - layout.xStart + 24" height="96" />

      <!-- Lanes -->
      <g fill="none" stroke-width="2" stroke-linecap="round">
        <path :d="lanePaths.geo" class="lane" stroke="var(--color-geo)" :opacity="laneOpacity('geo')" />
        <path
          :d="lanePaths.designDashed"
          class="lane"
          stroke="var(--color-design)"
          stroke-width="1"
          stroke-dasharray="3 3"
          :opacity="laneOpacity('design')"
        />
        <path :d="lanePaths.design" class="lane" stroke="var(--color-design)" :opacity="laneOpacity('design')" />
        <path
          :d="lanePaths.codeDashed"
          class="lane"
          stroke="var(--color-code)"
          stroke-width="1"
          stroke-dasharray="3 3"
          :opacity="laneOpacity('code')"
        />
        <path :d="lanePaths.code" class="lane" stroke="var(--color-code)" :opacity="laneOpacity('code')" />
      </g>

      <!-- Stations -->
      <g v-for="(p, i) in points" :key="p.id" :opacity="isVisible(p.lane) ? 1 : 0.15" class="lane">
        <template v-if="p.lane === 'all'">
          <rect :x="p.cx - 5" :y="p.cy - 10" width="10" height="20" rx="5" class="capsule" />
          <rect
            v-if="i === activeIndex"
            :x="p.cx - 9"
            :y="p.cy - 15"
            width="18"
            height="30"
            rx="9"
            class="capsule-ring"
          />
        </template>
        <template v-else>
          <circle
            v-if="i === activeIndex"
            :cx="p.cx"
            :cy="p.cy"
            r="8.5"
            class="ring"
            :stroke="`var(--color-${p.lane})`"
            :style="{ filter: `drop-shadow(0 0 4px var(--color-${p.lane}))` }"
          />
          <circle :cx="p.cx" :cy="p.cy" r="4.5" class="dot" :stroke="`var(--color-${p.lane})`" />
        </template>
      </g>

      <!-- Playhead: vertical line + handle, slides to the active station -->
      <g class="playhead" :style="{ transform: `translateX(${points[activeIndex].cx}px)` }" aria-hidden="true">
        <line x1="0" x2="0" :y1="geo.playheadTop" :y2="geo.playheadBottom" />
        <circle cx="0" :cy="geo.playheadTop" r="6" />
      </g>


      <!-- Axis -->
      <g class="axis" aria-hidden="true">
        <text v-for="t in axisTicks" :key="t.label" :x="t.x" :y="geo.axisY" text-anchor="middle">{{ t.label }}</text>
      </g>
    </svg>
  </BaseTile>
</template>

<style scoped>
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  z-index: 1;
}
.title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

/* ── Legend / filter buttons ── */
.legend {
  display: flex;
  gap: 6px;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px; /* WCAG 2.5.8 min. target size */
  padding: 0 8px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: transparent;
  font-size: 12px;
  color: var(--color-text);
  cursor: pointer;
  --lane: var(--color-geo);
}
.chip--design { --lane: var(--color-design); }
.chip--code { --lane: var(--color-code); }
.chip__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--lane);
}
.chip:hover {
  background: var(--color-border);
}
.chip[aria-pressed='true'] {
  border-color: var(--lane);
  background: color-mix(in srgb, var(--lane) 15%, transparent);
}

/* ── Station text ── */
.station {
  display: grid;
  grid-template-columns: 304px 1fr;
  gap: 24px;
  margin-top: 8px;
  position: relative;
  z-index: 1;
  pointer-events: none;
}
.period {
  margin: 0;
  font-size: 11px;
  color: var(--color-text-muted);
}
.role {
  margin: 4px 0 2px;
  font-size: 18px;
  font-weight: 500;
}
.place,
.desc {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--color-text-muted);
}
.desc {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 200ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ── Timeline SVG covers the whole tile, so Figma coordinates match 1:1 ── */
.timeline {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none; /* only .hit receives pointer events … */
}
.hit {
  fill: transparent;
  pointer-events: all; /* … and they bubble up to the <svg> handlers */
  touch-action: none;
  cursor: pointer;
}
.timeline:focus-visible {
  outline-offset: -4px;
  border-radius: var(--radius-tile);
}
.lane {
  transition: opacity 200ms ease;
}
.dot {
  fill: var(--color-surface);
  stroke-width: 1.5;
}
.ring {
  fill: none;
  stroke-width: 1.5;
}
.capsule {
  fill: var(--color-surface);
  stroke: var(--color-text);
  stroke-width: 1.5;
}
.capsule-ring {
  fill: none;
  stroke: var(--color-text);
  stroke-width: 1.5;
}
.playhead {
  transition: transform 300ms ease;
  pointer-events: none;
}
.playhead line {
  stroke: var(--color-text);
  stroke-width: 1.5;
}
.playhead circle {
  fill: var(--color-text);
}
.axis text {
  font-family: var(--font-mono);
  font-size: 11px;
  fill: var(--color-text-muted);
}

/* ── Play button (above the SVG so it stays clickable) ── */
.play {
  position: absolute;
  left: 18px;
  top: 172px;
  z-index: 2;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--color-border);
  cursor: pointer;
  display: grid;
  place-items: center;
}
.play svg {
  width: 16px;
  height: 16px;
  fill: var(--color-text);
}

/* ── Mobile controls (hidden on wide tiles) ── */
.controls {
  display: none;
}
.ctrl {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--color-border);
  cursor: pointer;
}
.ctrl svg {
  width: 20px;
  height: 20px;
  fill: var(--color-text);
}
.ctrl .chev {
  fill: none;
  stroke: var(--color-text);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* ── Narrow tile (mobile, Handoff v3.2 responsive) ──
   Text on top, ‹ ▶ › below it, then the lanes. */
.experience {
  container-type: inline-size;
}
@container (max-width: 499px) {
  .station {
    grid-template-columns: 1fr;
    gap: 11px;
  }
  .play {
    display: none;
  }
  .controls {
    display: flex;
    gap: 8px;
    position: absolute;
    top: 196px;
    left: var(--tile-padding);
    z-index: 2;
  }
  .timeline {
    inset: 104px 0 auto 0;
    height: 246px;
  }
}

/* Touch: 44 px hit area for the filter chips (visual stays 24) */
@media (pointer: coarse) {
  .chip {
    position: relative;
  }
  .chip::after {
    content: '';
    position: absolute;
    inset: -10px -3px;
  }
}
</style>
