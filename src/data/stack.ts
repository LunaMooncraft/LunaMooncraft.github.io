/**
 * Skills for the Tech Stack tile. The tile shows the first 4 of each
 * column; the full list goes on the /stack subpage later.
 * First entry = top skill (shown brighter).
 */
export type StackArea = 'code' | 'design' | 'geo'

export const stack: { area: StackArea; label: string; skills: string[] }[] = [
  { area: 'code', label: 'Code', skills: ['Vue 3', 'TypeScript', 'HTML/CSS', 'WebGL'] },
  { area: 'design', label: 'Design', skills: ['Figma', 'Design systems', 'UX strategy', 'HMI'] },
  { area: 'geo', label: 'Geo', skills: ['OpenLayers', 'MapLibre', 'QGIS', 'H3'] },
]
