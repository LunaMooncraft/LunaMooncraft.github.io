import { scaleTime } from 'd3-scale'

/** 'YYYY-MM' → Date (first of that month) */
export const toDate = (ym: string) => {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m - 1, 1)
}

/**
 * Pixel geometry of the timeline, taken 1:1 from Figma (tile 664×246).
 * Keeping these numbers in one place makes it easy to tweak the layout.
 */
export const geo = {
  /** desktop defaults; the real width is measured (see Experience.vue) */
  width: 664,
  height: 246,
  xStart: 60,
  xEnd: 640,
  /** lane y positions before the merge … */
  laneY: { geo: 170, design: 184, code: 198 },
  /** … and inside the merged bundle (lanes squeeze together) */
  bundleY: { geo: 180, design: 184, code: 188 },
  /** how many px before the merge point the lanes start to bend */
  mergeBend: 45,
  axisY: 225,
  playheadTop: 158,
  playheadBottom: 210,
} as const

/**
 * Time → x. 2011 sits at xStart, "now" at xEnd.
 * Both depend on the tile width (responsive), see Experience.vue.
 */
export const timeScale = (xStart: number, xEnd: number) =>
  scaleTime()
    .domain([new Date(2011, 0, 1), new Date(2026, 0, 1)])
    .range([xStart, xEnd])
    .clamp(true)
