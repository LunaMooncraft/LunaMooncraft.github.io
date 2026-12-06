/**
 * Minimal hash routing (GitHub Pages has no server-side routes):
 * `route` is the current location.hash, `go()` changes it.
 * Pages like /about or /privacy can hook in here later.
 */
import { ref } from 'vue'

const route = ref(location.hash || '#/')
window.addEventListener('hashchange', () => (route.value = location.hash || '#/'))

export function useRoute() {
  function go(hash: string) {
    if (location.hash !== hash) history.pushState(null, '', hash === '#/' ? location.pathname : hash)
    route.value = hash
  }
  return { route, go }
}
