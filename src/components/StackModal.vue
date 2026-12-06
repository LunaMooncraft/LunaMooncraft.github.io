<script setup lang="ts">
/**
 * Tech Stack modal (/stack), Figma "Portfolio Layouts" sections 53 + 54.
 *
 *  ┌ Title + close ─────────────────────────────────────────┐
 *  │ Timeline: 4 lanes (Geo / Design / Code / AI), 2011 → now │
 *  │   one dot per station, bigger dot = more skills          │
 *  ├──────────────────────────────────────────────────────────┤
 *  │ Tabs: All · Code · Design · Geo · AI                     │
 *  │ Chips (in use) + "Show N retired" (dashed chips)          │
 *  │ Info card for the selected skill                         │
 *  └──────────────────────────────────────────────────────────┘
 *
 * Interaction:
 *  – Tab: its lane is coloured, the others grey.
 *  – Hover / focus a station dot: guide line, station name, popover.
 *    Click on the dot, Enter, or the popover's button: the chip list
 *    shows only that station's skills (the popover stays while the
 *    pointer moves into it).
 *  – Chip: everything goes grey, only the skill's usage span stays in
 *    colour, with rings + names on its stations. Info card below.
 *  – Timeline zoom: wheel / pinch, drag to pan, double-click resets.
 *    Keyboard (focus on the chart): + / − zoom, ← / → pan, 0 resets.
 *
 * It is a native <dialog> opened with showModal(): focus is trapped,
 * Esc closes, the page behind is inert.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { scaleLinear, scaleSqrt } from 'd3-scale'
import { select } from 'd3-selection'
import { zoom as d3zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom'
import 'd3-transition'
import {
  NOW,
  areas,
  skills,
  skillSpan,
  spanText,
  stationById,
  stations,
  type Skill,
  type SkillArea,
  type StationId,
} from '../data/skills'
import { useSettings } from '../composables/useSettings'
import { experienceFocus } from '../composables/useExperienceFocus'

const emit = defineEmits<{ close: [] }>()
const { reducedMotion } = useSettings()

// ── Geometry (px, same as the Figma frame) ─────────────────────────
const W = 960
const H = 228
const X0 = 128 // 2011
const X1 = 900 // now
const LANE_Y: Record<SkillArea, number> = { geo: 40, design: 84, code: 128, ai: 172 }
const AXIS_Y = 202
const LABEL_Y = 12 // station names above the lanes

const baseX = scaleLinear().domain([2011, NOW]).range([X0, X1])
const transform = shallowRef<ZoomTransform>(zoomIdentity)
const x = computed(() => transform.value.rescaleX(baseX))

// ── State ──────────────────────────────────────────────────────────
type Tab = 'all' | SkillArea
const tab = ref<Tab>('code')
const selected = ref<Skill | null>(null)
const stationFilter = ref<StationId | null>(null)
const showRetired = ref(false)
const hovered = ref<{ area: SkillArea; station: StationId } | null>(null)

const areaColor = (a: SkillArea) => `var(--color-${a})`
const areaText = (a: SkillArea) => `var(--color-${a}-text)`

// ── Data per lane ──────────────────────────────────────────────────
// A lane's dots: one per station that has at least one skill of that area
const dotCount = (area: SkillArea, st: StationId) =>
  skills.filter((s) => s.area === area && s.stations.includes(st)).length

const maxCount = Math.max(...areas.flatMap((a) => stations.map((s) => dotCount(a.id, s.id))))
const r = scaleSqrt().domain([1, maxCount]).range([4.5, 11])

const lanes = computed(() =>
  areas.map((a) => {
    const dots = stations
      .map((s) => ({ station: s, count: dotCount(a.id, s.id), at: a.at?.[s.id] ?? s.at }))
      .filter((d) => d.count > 0)
      .map((d) => ({ ...d, cx: x.value(d.at), r: r(d.count) }))
    const start = Math.min(...dots.map((d) => d.at))
    const dashEnd = a.dashedUntil && a.dashedUntil > start ? a.dashedUntil : start
    return {
      ...a,
      y: LANE_Y[a.id],
      dots,
      dashed: dashEnd > start ? { x1: x.value(start), x2: x.value(dashEnd) } : null,
      solid: { x1: x.value(dashEnd), x2: x.value(NOW) },
    }
  }),
)

// Is a lane shown in colour?
const laneActive = (a: SkillArea) => !selected.value && (tab.value === 'all' || tab.value === a)

// Selected skill: coloured usage span + its station dots get rings
const selectedSpan = computed(() => {
  if (!selected.value) return null
  const [from, to] = skillSpan(selected.value)
  // the lane itself starts at its first dot, the span never sticks out left of it
  const lane = lanes.value.find((l) => l.id === selected.value!.area)!
  const laneStart = Math.min(...lane.dots.map((d) => d.at))
  return { area: selected.value.area, x1: x.value(Math.max(from, laneStart)), x2: x.value(to) }
})
const isRinged = (a: SkillArea, st: StationId) =>
  (selected.value?.area === a && selected.value.stations.includes(st)) ||
  (hovered.value?.area === a && hovered.value.station === st) ||
  (stationFilter.value === st && tab.value === a)

function dotFill(a: SkillArea, st: StationId) {
  if (selected.value) return isRinged(a, st) ? areaColor(a) : 'var(--color-dot-inactive)'
  if (!laneActive(a)) return 'var(--color-dot-inactive)'
  return areaColor(a)
}
function dotOpacity(a: SkillArea, st: StationId) {
  // while hovering a dot, the other dots of that lane step back
  if (hovered.value && hovered.value.area === a && hovered.value.station !== st && laneActive(a)) return 0.4
  return 1
}

// Station names above the chart (only for highlighted stations)
const stationLabels = computed(() => {
  const out: { id: string; label: string; x: number }[] = []
  const add = (a: SkillArea, st: StationId) => {
    const dot = lanes.value.find((l) => l.id === a)!.dots.find((d) => d.station.id === st)
    if (dot && !out.some((o) => o.id === st)) out.push({ id: st, label: dot.station.label, x: dot.cx })
  }
  if (selected.value) selected.value.stations.forEach((st) => add(selected.value!.area, st))
  if (hovered.value) add(hovered.value.area, hovered.value.station)
  return out
})

// ── Axis ───────────────────────────────────────────────────────────
const ticks = computed(() => {
  const step = transform.value.k >= 2.5 ? 1 : 2
  const out: { label: string; x: number }[] = []
  for (let y = 2011; y < NOW - 0.5; y += step) out.push({ label: String(y), x: x.value(y) })
  out.push({ label: 'now', x: x.value(NOW) })
  return out.filter((t) => t.x >= X0 - 1 && t.x <= X1 + 1)
})

// ── Popover (hover / focus on a dot) ───────────────────────────────
const popover = computed(() => {
  if (!hovered.value) return null
  const { area, station } = hovered.value
  const lane = lanes.value.find((l) => l.id === area)!
  const dot = lane.dots.find((d) => d.station.id === station)
  if (!dot) return null
  const list = skills.filter((s) => s.area === area && s.stations.includes(station))
  const shown = list.slice(0, 7).map((s) => s.name)
  const rest = list.length - shown.length
  const left = dot.cx > 480 ? dot.cx - 24 - 300 : dot.cx + 24
  const top = Math.min(Math.max(dot.r + lane.y - 34, 0), H - 120)
  return {
    title: stationById[station].label,
    meta: `${stationById[station].years}, ${list.length} ${area === 'geo' ? 'geo' : area === 'ai' ? 'AI' : area} skill${list.length === 1 ? '' : 's'}`,
    list: shown.join(', ') + (rest > 0 ? ` +${rest}` : ''),
    left,
    top,
    guideX: dot.cx,
  }
})

function dotLabel(area: SkillArea, st: StationId, count: number) {
  const s = stationById[st]
  return `${s.label}, ${s.years}, ${count} ${areas.find((a) => a.id === area)!.label} skills. Press Enter to list them.`
}

// Hover bridge: the popover stays while the pointer travels from the dot
// into it, so its button can be clicked
let hideTimer: number | undefined
function showPopover(area: SkillArea, station: StationId) {
  cancelHide()
  hovered.value = { area, station }
}
function cancelHide() {
  window.clearTimeout(hideTimer)
}
function hidePopoverSoon() {
  cancelHide()
  hideTimer = window.setTimeout(() => (hovered.value = null), 250)
}
function pickFromPopover() {
  if (!hovered.value) return
  const { area, station } = hovered.value
  stationFilter.value = null // pickStation toggles, here we always want "on"
  pickStation(area, station)
  hovered.value = null
}

function pickStation(area: SkillArea, st: StationId) {
  selected.value = null
  tab.value = area
  stationFilter.value = stationFilter.value === st ? null : st
}

// ── Tabs + chips ───────────────────────────────────────────────────
const tabs = computed(() => [
  { id: 'all' as Tab, label: 'All', count: null },
  ...(['code', 'design', 'geo', 'ai'] as SkillArea[]).map((a) => ({
    id: a as Tab,
    label: areas.find((x) => x.id === a)!.tab,
    count: skills.filter((s) => s.area === a && !s.retired).length,
  })),
])

const inTab = computed(() =>
  skills.filter(
    (s) =>
      (tab.value === 'all' || s.area === tab.value) &&
      (!stationFilter.value || s.stations.includes(stationFilter.value)),
  ),
)
const inUse = computed(() => inTab.value.filter((s) => !s.retired))
const retired = computed(() => inTab.value.filter((s) => s.retired))

function setTab(t: Tab) {
  tab.value = t
  stationFilter.value = null
  if (selected.value && t !== 'all' && selected.value.area !== t) selected.value = null
}

// Arrow keys move between tabs (ARIA tabs pattern, automatic activation)
const tabEls = ref<HTMLButtonElement[]>([])
function onTabKey(e: KeyboardEvent, i: number) {
  const n = tabs.value.length
  const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key]
  if (to === undefined) return
  e.preventDefault()
  setTab(tabs.value[to].id)
  tabEls.value[to]?.focus()
}

function toggleSkill(s: Skill) {
  selected.value = selected.value?.name === s.name ? null : s
}

function openInExperience() {
  if (!selected.value) return
  const last = selected.value.stations.at(-1)!
  experienceFocus.value = stationById[last].experienceId
  close()
}

// ── Zoom / pan (d3-zoom, x only) ───────────────────────────────────
const svgEl = ref<SVGSVGElement>()
let zoomer: ZoomBehavior<SVGSVGElement, unknown> | undefined

onMounted(() => {
  zoomer = d3zoom<SVGSVGElement, unknown>()
    .scaleExtent([1, 6])
    .extent([
      [X0, 0],
      [X1, H],
    ])
    .translateExtent([
      [X0, 0],
      [X1, H],
    ])
    .on('zoom', (e) => (transform.value = e.transform))
  select(svgEl.value!).call(zoomer).on('dblclick.zoom', null)
})

function zoomBy(k: number) {
  if (!zoomer) return
  const sel = select(svgEl.value!)
  if (reducedMotion.value) zoomer.scaleBy(sel, k)
  else zoomer.scaleBy(sel.transition().duration(200), k)
}
function panBy(px: number) {
  if (zoomer) zoomer.translateBy(select(svgEl.value!), px / transform.value.k, 0)
}
function resetZoom() {
  if (!zoomer) return
  const sel = select(svgEl.value!)
  if (reducedMotion.value) zoomer.transform(sel, zoomIdentity)
  else zoomer.transform(sel.transition().duration(250), zoomIdentity)
}
function onChartKey(e: KeyboardEvent) {
  const keys: Record<string, () => void> = {
    '+': () => zoomBy(1.5),
    '=': () => zoomBy(1.5),
    '-': () => zoomBy(1 / 1.5),
    '0': resetZoom,
    ArrowLeft: () => panBy(60),
    ArrowRight: () => panBy(-60),
  }
  if (keys[e.key]) {
    e.preventDefault()
    keys[e.key]()
  }
}

// ── Dialog ─────────────────────────────────────────────────────────
const dialog = ref<HTMLDialogElement>()
onMounted(async () => {
  dialog.value!.showModal()
  await nextTick()
  dialog.value!.querySelector<HTMLElement>('.close')?.blur()
  dialog.value!.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus()
})
function close() {
  dialog.value?.close()
}
// Click on the backdrop (the dialog element itself, outside the panel)
function onDialogClick(e: MouseEvent) {
  if (e.target === dialog.value) close()
}
onBeforeUnmount(() => {
  cancelHide()
  if (dialog.value?.open) dialog.value.close()
})

watch(tab, () => (hovered.value = null))
</script>

<template>
  <dialog ref="dialog" class="modal" aria-labelledby="stack-title" @close="emit('close')" @click="onDialogClick">
    <div class="panel">
      <header class="head">
        <h2 id="stack-title" class="title">Tech Stack</h2>
        <p class="sub">Where my skills come from, 2011 to now. Bigger dot, more skills.</p>
        <button type="button" class="close" aria-label="Close" @click="close">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
        </button>
      </header>

      <!-- ── Timeline ── -->
      <div class="chart" role="group" aria-label="Skill timeline" @keydown="onChartKey">
        <p id="chart-help" class="sr-only">
          Each dot is a station of my CV. Tab to a dot to hear its skills, Enter lists them below. Plus and minus zoom,
          arrow keys pan, zero resets.
        </p>
        <svg
          ref="svgEl"
          :viewBox="`0 0 ${W} ${H}`"
          class="svg"
          aria-describedby="chart-help"
          @dblclick="resetZoom"
        >
          <defs>
            <!-- keeps zoomed lines out of the lane labels -->
            <clipPath id="plot-clip"><rect :x="X0 - 8" y="0" :width="X1 - X0 + 22" :height="H" /></clipPath>
          </defs>

          <!-- lane labels (not zoomed) -->
          <text
            v-for="l in lanes"
            :key="'l' + l.id"
            class="lane-label"
            x="112"
            :y="l.y + 4"
            text-anchor="end"
            :style="{ fill: laneActive(l.id) || selected?.area === l.id ? areaText(l.id) : undefined }"
          >
            {{ l.label }}
          </text>

          <g clip-path="url(#plot-clip)">
            <!-- hover guide line -->
            <line v-if="popover" class="guide" :x1="popover.guideX" :x2="popover.guideX" y1="20" :y2="AXIS_Y - 4" />

            <g v-for="l in lanes" :key="l.id">
              <line
                v-if="l.dashed"
                class="lane lane--dashed"
                :x1="l.dashed.x1"
                :x2="l.dashed.x2"
                :y1="l.y"
                :y2="l.y"
                :style="laneActive(l.id) ? { stroke: areaColor(l.id) } : undefined"
              />
              <line
                class="lane"
                :class="{ 'lane--on': laneActive(l.id) }"
                :x1="l.solid.x1"
                :x2="l.solid.x2"
                :y1="l.y"
                :y2="l.y"
                :style="laneActive(l.id) ? { stroke: areaColor(l.id) } : undefined"
              />
              <!-- selected skill: its usage span in colour -->
              <line
                v-if="selectedSpan && selectedSpan.area === l.id"
                class="lane lane--on"
                :x1="selectedSpan.x1"
                :x2="selectedSpan.x2"
                :y1="l.y"
                :y2="l.y"
                :style="{ stroke: areaColor(l.id) }"
              />

              <g
                v-for="d in l.dots"
                :key="d.station.id"
                class="dot"
                role="button"
                tabindex="0"
                :aria-label="dotLabel(l.id, d.station.id, d.count)"
                :aria-pressed="stationFilter === d.station.id && tab === l.id"
                :transform="`translate(${d.cx}, ${l.y})`"
                @pointerenter="showPopover(l.id, d.station.id)"
                @pointerleave="hidePopoverSoon"
                @focus="hovered = { area: l.id, station: d.station.id }"
                @blur="hovered = null"
                @click="pickStation(l.id, d.station.id)"
                @keydown.enter.prevent="pickStation(l.id, d.station.id)"
                @keydown.space.prevent="pickStation(l.id, d.station.id)"
              >
                <!-- 24px hit area -->
                <circle class="hit" r="12" />
                <circle
                  v-if="isRinged(l.id, d.station.id)"
                  class="ring"
                  :r="d.r + 4"
                  :style="{ stroke: areaColor(l.id) }"
                />
                <circle
                  :r="d.r"
                  :style="{ fill: dotFill(l.id, d.station.id), opacity: dotOpacity(l.id, d.station.id) }"
                />
              </g>
            </g>

            <!-- station names, only for highlighted stations -->
            <text v-for="s in stationLabels" :key="'s' + s.id" class="station-label" :x="s.x" :y="LABEL_Y" text-anchor="middle">
              {{ s.label }}
            </text>
          </g>

          <!-- axis -->
          <line class="axis" :x1="X0" :x2="X1" :y1="AXIS_Y" :y2="AXIS_Y" />
          <g v-for="t in ticks" :key="t.label">
            <line class="axis" :x1="t.x" :x2="t.x" :y1="AXIS_Y - 3" :y2="AXIS_Y + 1" />
            <text class="tick" :x="t.x" :y="AXIS_Y + 20" text-anchor="middle">{{ t.label }}</text>
          </g>
        </svg>

        <div
          v-if="popover"
          class="popover"
          :style="{ left: `${popover.left}px`, top: `${popover.top}px` }"
          aria-hidden="true"
          @pointerenter="cancelHide"
          @pointerleave="hidePopoverSoon"
        >
          <p class="pop-head">
            <span class="pop-title">{{ popover.title }}</span>
            <span class="pop-meta mono">{{ popover.meta }}</span>
          </p>
          <p class="pop-list">{{ popover.list }}</p>
          <!-- keyboard users get the same via Enter on the dot -->
          <button type="button" class="pop-cta" tabindex="-1" @click="pickFromPopover">Show them in the list →</button>
        </div>
      </div>

      <div class="divider" />

      <!-- ── Tabs ── -->
      <div class="tabs" role="tablist" aria-label="Filter skills">
        <button
          v-for="(t, i) in tabs"
          :key="t.id"
          :ref="(el) => (tabEls[i] = el as HTMLButtonElement)"
          type="button"
          role="tab"
          class="tab"
          :aria-selected="tab === t.id"
          :tabindex="tab === t.id ? 0 : -1"
          aria-controls="skill-list"
          :aria-label="t.count === null ? t.label : `${t.label}, ${t.count} skills`"
          @click="setTab(t.id)"
          @keydown="onTabKey($event, i)"
        >
          {{ t.label }}<span v-if="t.count !== null" class="count">{{ t.count }}</span>
        </button>
      </div>

      <!-- ── Chips ── -->
      <div id="skill-list" role="tabpanel" class="list">
        <p v-if="stationFilter" class="station-filter">
          <span>{{ stationById[stationFilter].label }}, {{ inTab.length }} skills</span>
          <button type="button" class="link" @click="stationFilter = null">Show all</button>
        </p>

        <ul class="chips" aria-label="Skills in use">
          <li v-for="s in inUse" :key="s.name">
            <button
              type="button"
              class="chip"
              :aria-pressed="selected?.name === s.name"
              :style="{ '--chip': areaColor(s.area) }"
              @click="toggleSkill(s)"
            >
              {{ s.name }}
            </button>
          </li>
        </ul>

        <template v-if="retired.length">
          <ul v-if="showRetired" class="chips chips--retired" aria-label="Retired skills">
            <li v-for="s in retired" :key="s.name">
              <button
                type="button"
                class="chip chip--retired"
                :aria-pressed="selected?.name === s.name"
                :style="{ '--chip': areaColor(s.area) }"
                @click="toggleSkill(s)"
              >
                {{ s.name }}
              </button>
            </li>
          </ul>
          <div class="retired-row">
            <button type="button" class="link" :aria-expanded="showRetired" @click="showRetired = !showRetired">
              {{ showRetired ? 'Hide retired' : `Show ${retired.length} retired` }}
            </button>
          </div>
        </template>
      </div>

      <!-- ── Info card ── -->
      <section v-if="selected" class="info" aria-live="polite">
        <p class="info-head">
          <span class="info-name">{{ selected.name }}</span>
          <span class="info-span">{{ spanText(selected) }}</span>
        </p>
        <p v-if="selected.story" class="info-story">{{ selected.story }}</p>
        <button type="button" class="link info-cta" @click="openInExperience">Open in Experience →</button>
      </section>
    </div>
  </dialog>
</template>

<style scoped>
/* ── Dialog shell ── */
.modal {
  width: 960px;
  max-width: calc(100vw - 32px);
  max-height: calc(100vh - 32px);
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-tile);
  background: var(--color-surface);
  color: var(--color-text);
  overflow-y: auto;
  overflow-x: hidden;
}
.modal::backdrop {
  background: rgb(2 6 24 / 0.7);
}
.modal[open] {
  animation: pop 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes pop {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
}
[data-motion='reduced'] .modal[open] {
  animation: none;
}
.panel {
  position: relative;
  padding: 28px 32px 32px;
}

/* ── Header ── */
.title {
  margin: 0;
  font-size: 20px;
  line-height: 26px;
  font-weight: 600;
}
.sub {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--color-text-muted);
}
.close {
  position: absolute;
  top: 24px;
  right: 24px;
  width: 32px;
  height: 32px;
  padding: 0;
  display: grid;
  place-items: center;
  border: 1px solid var(--color-border-control);
  border-radius: var(--radius-sm);
  background: none;
  cursor: pointer;
}
.close svg {
  width: 16px;
  height: 16px;
  stroke: var(--color-text);
  stroke-width: 1.5;
  stroke-linecap: round;
}
.close:hover {
  background: var(--color-border);
}

/* ── Chart ── */
.chart {
  position: relative;
  /* the SVG spans the full modal width like in Figma; no fixed px width,
     so it can't overflow the dialog's border (that caused a scrollbar) */
  margin: 12px -32px 0;
}
.svg {
  display: block;
  width: 100%;
  height: auto;
  cursor: grab;
  touch-action: none;
  overflow: visible;
}
.svg:active {
  cursor: grabbing;
}
.lane-label {
  font-size: 13px;
  fill: var(--color-text-muted);
}
.lane {
  stroke: var(--color-border-control);
  stroke-width: 1.5;
}
.lane--on {
  stroke-width: 2;
}
.lane--dashed {
  stroke-dasharray: 4 4;
}
.dot {
  cursor: pointer;
  outline: none;
}
.dot circle {
  transition: fill 150ms ease, opacity 150ms ease;
}
.hit {
  fill: transparent;
}
.ring {
  fill: none;
  stroke-width: 1.5;
}
.dot:focus-visible .hit {
  stroke: var(--color-focus);
  stroke-width: var(--focus-width);
}
.guide {
  stroke: var(--color-border-control);
}
.station-label {
  font-size: 12px;
  font-weight: 500;
  fill: var(--color-text);
}
.axis {
  stroke: var(--color-border);
}
.tick {
  font-family: var(--font-mono);
  font-size: 11px;
  fill: var(--color-text-muted);
}

.popover {
  position: absolute;
  width: 300px;
  padding: 14px 16px;
  border: 1px solid var(--color-border-control);
  border-radius: 10px;
  background: var(--color-border);
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.45);
  z-index: 2;
}
.popover p {
  margin: 0;
}
.pop-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.pop-title {
  font-size: 13px;
  font-weight: 500;
}
.pop-meta {
  font-size: 11px;
  color: var(--color-text-muted);
}
.pop-list {
  margin-top: 10px !important;
  font-size: 12px;
  line-height: 18px;
}
.pop-cta {
  margin-top: 6px;
  min-height: 24px;
  padding: 0;
  border: none;
  background: none;
  font-size: 12px;
  color: var(--color-accent);
  cursor: pointer;
}
.pop-cta:hover {
  text-decoration: underline;
}

.divider {
  height: 1px;
  margin: 18px 0 20px;
  background: var(--color-border);
}

/* ── Tabs ── */
.tabs {
  display: flex;
  gap: 8px;
}
.tab {
  min-height: 30px;
  padding: 0 12px;
  border: 1px solid var(--color-border-control);
  border-radius: var(--radius-sm);
  background: none;
  font-size: 13px;
  color: var(--color-text);
  cursor: pointer;
}
.count {
  margin-left: 4px;
}
.tab:hover {
  background: var(--color-border);
}
.tab[aria-selected='true'] {
  background: var(--color-control-active-bg);
  border-color: var(--color-control-active-bg);
  color: var(--color-control-active-text);
}

/* ── Chips ── */
.list {
  margin-top: 14px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.chips--retired {
  margin-top: 6px;
}
.chip {
  min-height: 26px;
  padding: 0 10px;
  border: 1px solid var(--color-border-control);
  border-radius: 6px;
  background: none;
  font-size: 13px;
  color: var(--color-text);
  cursor: pointer;
}
.chip:hover {
  background: var(--color-border);
}
.chip[aria-pressed='true'] {
  border-color: var(--chip);
  background: color-mix(in srgb, var(--chip) 14%, transparent);
}
.chip--retired {
  border-style: dashed;
  color: var(--color-text-muted);
}
.station-filter {
  display: flex;
  gap: 12px;
  align-items: baseline;
  margin: 0 0 10px;
  font-size: 12px;
  color: var(--color-text-muted);
}
.link {
  min-height: 24px;
  padding: 0;
  border: none;
  background: none;
  font-size: 12px;
  color: var(--color-accent);
  cursor: pointer;
}
.link:hover {
  text-decoration: underline;
}
.retired-row {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 10px;
}

/* ── Info card ── */
.info {
  margin-top: 14px;
  padding: 18px 20px;
  border-radius: 12px;
  background: var(--color-bg);
}
.info p {
  margin: 0;
}
.info-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
}
.info-name {
  font-size: 13px;
  font-weight: 500;
}
.info-span {
  font-size: 12px;
  color: var(--color-text-muted);
}
.info-story {
  margin-top: 10px !important;
  font-size: 13px;
  line-height: 20px;
}
.info-cta {
  margin-top: 8px;
}
</style>
