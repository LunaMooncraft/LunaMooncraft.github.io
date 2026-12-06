/**
 * Content of the Experience tile (CV timeline).
 * Edit texts here, the component only renders them.
 */

export type Lane = 'geo' | 'design' | 'code'

export interface Station {
  id: string
  /** Start as 'YYYY-MM' – this is where the dot sits on the timeline */
  start: string
  /** Label shown above the role, e.g. "2011 – 2014" */
  period: string
  role: string
  place: string
  desc: string
  /** Which lane the dot sits on. 'all' = merged bundle (capsule marker) */
  lane: Lane | 'all'
}

export const stations: Station[] = [
  {
    id: 'apprenticeship',
    start: '2011-09',
    period: '2011 – 2014',
    role: 'Apprenticeship, Geomatics',
    place: 'LDBV, Munich',
    desc: 'Where it started: survey data, maps, the rules behind a good one and the media design to make it look good.',
    lane: 'geo',
  },
  {
    id: 'geomatics-specialist',
    start: '2014-06',
    period: '2014 – 2015',
    role: 'Geomatics Specialist',
    place: 'LDBV, Munich',
    desc: 'Kept official topographic data clean and consistent. Learned how much care good geodata takes.',
    lane: 'geo',
  },
  {
    id: 'bsc',
    start: '2015-09',
    period: '2015 – 2020',
    role: 'B.Sc. Interactive Media',
    place: 'University of Applied Sciences, Augsburg',
    desc: 'Switched from maps to interfaces: interaction design, 2D/3D animation and coding.',
    lane: 'design',
  },
  {
    id: 'mpunkt',
    start: '2018-09',
    period: '2018 – 2019',
    role: 'Web Developer, practical semester',
    place: 'mpunkt, Augsburg',
    desc: 'First production code: an online survey for ADAC, plus PHP e-commerce boilerplate.',
    lane: 'code',
  },
  {
    id: 'student-assistant',
    start: '2019-08',
    period: '2019 – 2020',
    role: 'Student Assistant',
    place: 'University of Applied Sciences, Augsburg',
    desc: 'Research project on digital tools under stress: usability-focused web app for radiological emergencies with the Bavarian State Office for the Environment.',
    lane: 'code',
  },
  {
    id: 'thesis',
    start: '2020-04',
    period: '2020',
    role: 'Bachelor Thesis',
    place: 'University of Applied Sciences, Augsburg',
    desc: 'WebGIS for live CBRN track analysis in radiation emergencies. Designed with Nielsen’s heuristics and Crampton’s interaction types, built with Laravel + WebSockets.',
    lane: 'design',
  },
  {
    id: 'ororatech',
    start: '2021-02',
    period: '2021 – 2026',
    role: 'Frontend Dev | UX Designer',
    place: 'OroraTech, Munich',
    desc: 'Wildfire detection & monitoring from space: Vue 2 to Vue 3 + TypeScript, laid the design system foundation and set up a UX framework with metrics.',
    lane: 'all',
  },
  {
    id: 'msc',
    start: '2026-01',
    period: '2026 – now',
    role: 'M.Sc. UX Design',
    place: 'University of Applied Sciences, Ingolstadt',
    desc: 'UX research, design strategy & management, interaction design.',
    lane: 'all',
  },
]

/** Lane geometry over time. Dates as 'YYYY-MM'. */
export const lanes = {
  geo: { from: '2011-01' },
  /** Design starts on its own lane (dashed) and turns solid with the B.Sc. */
  design: { branch: '2012-09', solidFrom: '2015-09' },
  /** Code starts on its own lane (dashed, 3rd apprenticeship year) and turns solid at mpunkt */
  code: { branch: '2013-09', solidFrom: '2018-09' },
  /** All three lanes merge into one bundle here (OroraTech) */
  merge: '2021-02',
} as const
