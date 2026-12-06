/**
 * Full skill list for the Tech Stack modal (/stack).
 *
 * Source: Alicia's confirmed table (2026-12-06, skills-confirmed CSV),
 * names match the Tech Stack tile (Figma sections 53–58).
 * Many stations are still guesses there, so this is the one file to fix.
 *
 * - `from` / `to`: real years of use ('now' = still in use). They move a
 *   lane's dot when all its skills at a station started later, and end
 *   the coloured span of a retired skill.
 * - `stations`: where the skill was used (ids below, same as Experience);
 *   they decide the dots and their size.
 * - `retired`: not used any more (chip goes behind "Show N retired").
 */
export type SkillArea = 'code' | 'design' | 'geo' | 'ai'
export type StationId = 'apprenticeship' | 'bsc' | 'mpunkt' | 'assistant' | 'ororatech' | 'msc'

export interface Station {
  id: StationId
  /** Name in the chart and popover */
  label: string
  /** Shown in the popover, e.g. "2021–26" */
  years: string
  /** 'YYYY-MM'; start months match the Experience tile */
  start: string
  end: string | 'now'
}

export const NOW = 2027 // right edge of the axis ("now")

/** 'YYYY-MM' → decimal year (Sep 2011 → 2011.67) */
export const ym = (d: string) => {
  const [y, m] = d.split('-').map(Number)
  return y + (m - 1) / 12
}

// Chart stations. Geomatics specialist is folded into the apprenticeship,
// "This site" into the M.Sc., and the bachelor thesis into the student
// assistant job (the thesis was part of that job, same skills).
// The Experience tile still shows them as separate stations.
// Figma section 57: every dot sits at the START of its station.
export const stations: Station[] = [
  { id: 'apprenticeship', label: 'Apprenticeship', years: '2011–15', start: '2011-09', end: '2015-09' },
  { id: 'bsc', label: 'B.Sc.', years: '2015–20', start: '2015-09', end: '2020-07' },
  { id: 'mpunkt', label: 'mpunkt', years: '2018–19', start: '2018-09', end: '2019-02' },
  { id: 'assistant', label: 'Student assistant & thesis', years: '2019–20', start: '2019-08', end: '2020-08' },
  { id: 'ororatech', label: 'OroraTech', years: '2021–26', start: '2021-02', end: '2026-03' },
  { id: 'msc', label: 'M.Sc.', years: '2026–now', start: '2026-01', end: 'now' },
]

export interface Area {
  id: SkillArea
  label: string
  tab: string
  /** Dashed (side activity) until this station starts, solid after */
  dashedUntil?: StationId
  /** Own first dot at a station, e.g. code only from the 3rd apprenticeship year */
  start?: Partial<Record<StationId, string>>
}

export const areas: Area[] = [
  // Geo from day one of the apprenticeship, solid
  { id: 'geo', label: 'Geospatial', tab: 'Geo' },
  // Media design in the 2nd apprenticeship year, design for real from the B.Sc.
  { id: 'design', label: 'Design', tab: 'Design', dashedUntil: 'bsc', start: { apprenticeship: '2012-09' } },
  // Programming in the 3rd apprenticeship year, real coding from mpunkt on
  { id: 'code', label: 'Code', tab: 'Code', dashedUntil: 'mpunkt', start: { apprenticeship: '2013-09' } },
  { id: 'ai', label: 'AI', tab: 'AI' },
]

export interface Skill {
  name: string
  area: SkillArea
  /** First year used */
  from: number
  /** Last year used, or 'now' */
  to: number | 'now'
  stations: StationId[]
  retired?: boolean
}

export const skills: Skill[] = [
  // ── Code: in use (18) ──
  { name: 'Vue 3', area: 'code', from: 2021, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'TypeScript', area: 'code', from: 2021, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'JavaScript', area: 'code', from: 2015, to: 'now', stations: ['bsc', 'mpunkt', 'ororatech', 'msc'] },
  { name: 'HTML/CSS', area: 'code', from: 2013, to: 'now', stations: ['apprenticeship', 'bsc', 'mpunkt', 'ororatech', 'msc'] },
  { name: 'Pinia', area: 'code', from: 2025, to: 'now', stations: ['ororatech'] },
  { name: 'PrimeVue', area: 'code', from: 2021, to: 'now', stations: ['ororatech'] },
  { name: 'Tailwind', area: 'code', from: 2021, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'd3.js', area: 'code', from: 2021, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'three.js / WebGL', area: 'code', from: 2015, to: 'now', stations: ['bsc', 'msc'] },
  { name: 'SQL', area: 'code', from: 2013, to: 'now', stations: ['apprenticeship', 'ororatech'] },
  { name: 'Vite', area: 'code', from: 2021, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'CI/CD', area: 'code', from: 2025, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'Git', area: 'code', from: 2015, to: 'now', stations: ['bsc', 'mpunkt', 'assistant', 'ororatech', 'msc'] },
  { name: 'Bash', area: 'code', from: 2015, to: 'now', stations: ['bsc', 'assistant', 'ororatech', 'msc'] },
  { name: 'Playwright', area: 'code', from: 2024, to: 'now', stations: ['ororatech'] },
  { name: 'Linting', area: 'code', from: 2021, to: 'now', stations: ['ororatech'] },
  { name: 'PostHog', area: 'code', from: 2024, to: 'now', stations: ['ororatech'] },
  { name: 'C++', area: 'code', from: 2026, to: 'now', stations: ['msc'] },
  // ── Code: retired (16) ──
  { name: 'Localazy', area: 'code', from: 2021, to: 2026, stations: ['ororatech'], retired: true },
  { name: 'Python', area: 'code', from: 2018, to: 2020, stations: ['bsc'], retired: true },
  { name: 'Vue 2', area: 'code', from: 2021, to: 2025, stations: ['ororatech'], retired: true },
  { name: 'Vuex', area: 'code', from: 2021, to: 2025, stations: ['ororatech'], retired: true },
  { name: 'Buefy', area: 'code', from: 2021, to: 2025, stations: ['ororatech'], retired: true },
  { name: 'eCharts', area: 'code', from: 2023, to: 2026, stations: ['ororatech'], retired: true },
  { name: 'Webpack', area: 'code', from: 2021, to: 2025, stations: ['ororatech'], retired: true },
  { name: 'Highcharts', area: 'code', from: 2019, to: 2020, stations: ['assistant'], retired: true },
  { name: 'Laravel', area: 'code', from: 2019, to: 2020, stations: ['assistant'], retired: true },
  { name: 'Redis', area: 'code', from: 2019, to: 2020, stations: ['assistant'], retired: true },
  { name: 'Node.js', area: 'code', from: 2019, to: 2020, stations: ['assistant'], retired: true },
  { name: 'socket.io', area: 'code', from: 2019, to: 2020, stations: ['assistant'], retired: true },
  { name: 'PHP', area: 'code', from: 2018, to: 2019, stations: ['mpunkt'], retired: true },
  { name: 'jQuery', area: 'code', from: 2018, to: 2019, stations: ['mpunkt'], retired: true },
  { name: 'TYPO3', area: 'code', from: 2018, to: 2019, stations: ['mpunkt'], retired: true },
  { name: 'Arduino', area: 'code', from: 2015, to: 2020, stations: ['bsc'], retired: true },
  // ── Design: in use (10) ──
  { name: 'Figma', area: 'design', from: 2019, to: 'now', stations: ['bsc', 'ororatech', 'msc'] },
  { name: 'Design systems', area: 'design', from: 2021, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'Accessibility', area: 'design', from: 2015, to: 'now', stations: ['bsc', 'assistant', 'ororatech', 'msc'] },
  { name: 'UX research', area: 'design', from: 2019, to: 'now', stations: ['bsc', 'assistant', 'ororatech', 'msc'] },
  { name: 'Heuristics', area: 'design', from: 2019, to: 'now', stations: ['bsc', 'assistant', 'ororatech', 'msc'] },
  { name: 'Interaction design', area: 'design', from: 2015, to: 'now', stations: ['bsc', 'mpunkt', 'assistant', 'ororatech', 'msc'] },
  { name: 'HMI', area: 'design', from: 2015, to: 'now', stations: ['bsc', 'mpunkt', 'assistant', 'ororatech', 'msc'] },
  { name: 'UX strategy', area: 'design', from: 2026, to: 'now', stations: ['msc'] },
  { name: 'Prototyping', area: 'design', from: 2015, to: 'now', stations: ['bsc', 'mpunkt', 'assistant', 'ororatech', 'msc'] },
  { name: 'Vizcom', area: 'design', from: 2026, to: 'now', stations: ['msc'] },
  // ── Design: retired (6) ──
  { name: 'UX framework', area: 'design', from: 2024, to: 2026, stations: ['ororatech'], retired: true },
  { name: 'Illustrator', area: 'design', from: 2012, to: 2015, stations: ['apprenticeship'], retired: true },
  { name: 'InDesign', area: 'design', from: 2012, to: 2015, stations: ['apprenticeship'], retired: true },
  { name: 'Adobe CS', area: 'design', from: 2015, to: 2020, stations: ['bsc'], retired: true },
  { name: 'Cinema4D', area: 'design', from: 2015, to: 2020, stations: ['bsc'], retired: true },
  { name: 'Maya', area: 'design', from: 2015, to: 2020, stations: ['bsc'], retired: true },
  // ── Geo: in use (9) ──
  { name: 'Cartography', area: 'geo', from: 2011, to: 'now', stations: ['apprenticeship', 'assistant', 'ororatech'] },
  { name: 'QGIS', area: 'geo', from: 2011, to: 'now', stations: ['apprenticeship', 'assistant', 'msc'] },
  { name: 'OpenLayers', area: 'geo', from: 2021, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'MapLibre', area: 'geo', from: 2026, to: 'now', stations: ['msc'] },
  { name: 'Mapbox', area: 'geo', from: 2021, to: 'now', stations: ['ororatech'] },
  { name: 'MapTiler', area: 'geo', from: 2021, to: 'now', stations: ['ororatech'] },
  { name: 'COG', area: 'geo', from: 2021, to: 'now', stations: ['ororatech'] },
  { name: 'H3', area: 'geo', from: 2021, to: 'now', stations: ['ororatech'] },
  { name: 'GeoJSON', area: 'geo', from: 2013, to: 'now', stations: ['apprenticeship', 'assistant', 'ororatech', 'msc'] },
  // ── Geo: retired (3) ──
  { name: 'Data capture', area: 'geo', from: 2011, to: 2015, stations: ['apprenticeship'], retired: true },
  { name: 'ATKIS', area: 'geo', from: 2011, to: 2015, stations: ['apprenticeship'], retired: true },
  { name: 'ArcGIS Pro', area: 'geo', from: 2011, to: 2015, stations: ['apprenticeship'], retired: true },
  // ── AI: in use (4) ──
  { name: 'Claude', area: 'ai', from: 2023, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'Gemini', area: 'ai', from: 2023, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'ChatGPT', area: 'ai', from: 2022, to: 'now', stations: ['ororatech', 'msc'] },
  { name: 'Agentic workflows', area: 'ai', from: 2025, to: 'now', stations: ['ororatech', 'msc'] },
]

// ── Helpers ─────────────────────────────────────────────────────────
export const stationById = Object.fromEntries(stations.map((s) => [s.id, s])) as Record<StationId, Station>

const areaById = Object.fromEntries(areas.map((a) => [a.id, a])) as Record<SkillArea, Area>

/**
 * Where a lane's dot for a station sits (decimal year):
 *  – the station start, or the lane's own start there (apprenticeship),
 *  – but never before the earliest skill of that lane at that station
 *    (AI at OroraTech sits at 2022 = ChatGPT, not Feb 2021).
 */
export function dotAt(area: SkillArea, st: StationId): number {
  const own = areaById[area].start?.[st]
  const base = ym(own ?? stationById[st].start)
  const firstSkill = Math.min(...skills.filter((s) => s.area === area && s.stations.includes(st)).map((s) => s.from))
  return Math.max(base, firstSkill)
}

/**
 * Coloured span of a selected skill: from the dot of its first station
 * to now, or for retired skills to max(end of its last year, last dot).
 */
export function skillSpan(skill: Skill): [number, number] {
  const dots = skill.stations.map((st) => dotAt(skill.area, st))
  const from = Math.min(...dots)
  const to = skill.to === 'now' ? NOW : Math.min(Math.max(skill.to + 1, Math.max(...dots)), NOW)
  return [from, to]
}
