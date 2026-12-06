/**
 * Analytics consent (Figma: Handoff v3.2, "Consent banner (PostHog) · states").
 *
 * - The choice lives in localStorage: { status: 'granted' | 'denied', date }.
 *   No entry yet = the visitor has not decided, so the card shows.
 * - PostHog (EU host) is only downloaded and started after "Allow".
 *   "Not now" means it is never loaded at all.
 * - /legal can change the choice at any time (switch).
 *
 * The project key comes from VITE_POSTHOG_KEY (.env, it is a public key).
 * Without a key nothing is loaded, so the site also works without PostHog.
 */
import { ref, watch } from 'vue'

export type ConsentStatus = 'granted' | 'denied'

const STORAGE_KEY = 'analytics-consent'
const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined
const POSTHOG_HOST = 'https://eu.i.posthog.com'

function load(): ConsentStatus | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    return saved?.status === 'granted' || saved?.status === 'denied' ? saved.status : null
  } catch {
    return null
  }
}

/** null = not decided yet */
const status = ref<ConsentStatus | null>(load())

type PostHog = (typeof import('posthog-js'))['default']
let posthog: PostHog | null = null

async function startAnalytics() {
  if (!POSTHOG_KEY) {
    if (import.meta.env.DEV) console.info('[consent] granted, but VITE_POSTHOG_KEY is not set: PostHog stays off')
    return
  }
  if (posthog) {
    posthog.opt_in_capturing()
    return
  }
  // Loaded on demand: the PostHog code is not even downloaded before "Allow"
  posthog = (await import('posthog-js')).default
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    person_profiles: 'identified_only', // visitors stay anonymous
    disable_session_recording: true, // if replays get switched on, the consent copy must say so
  })
}

function stopAnalytics() {
  if (posthog) {
    posthog.opt_out_capturing()
    posthog.reset()
  }
  // Remove what PostHog left in the browser (keys start with "ph_")
  for (const key of Object.keys(localStorage)) if (key.startsWith('ph_')) localStorage.removeItem(key)
  for (const key of Object.keys(sessionStorage)) if (key.startsWith('ph_')) sessionStorage.removeItem(key)
  for (const c of document.cookie.split('; ')) {
    const name = c.split('=')[0]
    if (name.startsWith('ph_')) document.cookie = `${name}=; Max-Age=0; path=/`
  }
}

watch(
  status,
  (s) => {
    if (s === 'granted') startAnalytics()
    else if (s === 'denied') stopAnalytics()
  },
  { immediate: true },
)

export function useConsent() {
  function decide(s: ConsentStatus) {
    status.value = s
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ status: s, date: new Date().toISOString() }))
  }
  return { status, decide }
}
