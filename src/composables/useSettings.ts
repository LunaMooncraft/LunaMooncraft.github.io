/**
 * Site settings (Accessibility level, Brain mode).
 *
 * One shared reactive object for the whole app. Every change is
 *  1. saved to localStorage, so it survives a reload, and
 *  2. written as data-attributes on <html>, so plain CSS can react:
 *       data-contrast="aa|aaa"   data-brain="on|off"
 *
 * The site is dark only. Reduced motion is not a setting: it follows the
 * system (prefers-reduced-motion) and is exposed as data-motion.
 */
import { computed, reactive, ref, watchEffect } from 'vue'

export type Contrast = 'aa' | 'aaa'

export interface Settings {
  contrast: Contrast
  brain: boolean
}

export const DEFAULTS: Settings = { contrast: 'aa', brain: false }
const STORAGE_KEY = 'settings'

function load(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    return { contrast: saved.contrast ?? DEFAULTS.contrast, brain: saved.brain ?? DEFAULTS.brain }
  } catch {
    return { ...DEFAULTS }
  }
}

const settings = reactive<Settings>(load())

// System preference, kept live (it can change while the page is open)
const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
const systemReduced = ref(reducedQuery.matches)
reducedQuery.addEventListener('change', (e) => (systemReduced.value = e.matches))
const reducedMotion = computed(() => systemReduced.value)

watchEffect(() => {
  const html = document.documentElement
  html.dataset.motion = reducedMotion.value ? 'reduced' : 'full'
  html.dataset.contrast = settings.contrast
  html.dataset.brain = settings.brain ? 'on' : 'off'
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
})

export function useSettings() {
  return { settings, reducedMotion }
}
