<script setup lang="ts">
/**
 * One-screen bento layout (Figma "Handoff v2.2", 1440×900).
 * Grid: 4 columns à 324 px, gap 16, page padding 48.
 * Each tile places itself via `grid-area` (see the template areas below).
 */
import PlaceholderTile from './components/PlaceholderTile.vue'
import HeroTile from './tiles/Hero.vue'
import StackTile from './tiles/Stack.vue'
import SettingsTile from './tiles/Settings.vue'
import ExperienceTile from './tiles/Experience.vue'
import StackModal from './components/StackModal.vue'
import ConsentCard from './components/ConsentCard.vue'
import LegalPage from './pages/LegalPage.vue'
import { watch } from 'vue'
import { useRoute } from './composables/useRoute'

// Tiny hash router: #/stack opens the Tech Stack modal over the bento
const { route, go } = useRoute()

// Old links /privacy and /imprint now live together on /legal
const legacy = ['#/privacy', '#/imprint']
watch(
  route,
  (r) => {
    if (legacy.includes(r)) {
      history.replaceState(null, '', '#/legal')
      route.value = '#/legal'
    }
    // Sub pages always open at the top (no jump to an anchor)
    if (r === '#/legal' || legacy.includes(r)) window.scrollTo(0, 0)
  },
  { immediate: true },
)

function closeStack() {
  go('#/')
  // give focus back to the link that opened the modal
  document.querySelector<HTMLElement>('a[href="#/stack"]')?.focus()
}
</script>

<template>
  <div class="page">
    <nav class="nav">
      <a href="./" class="home mono">~/alicia</a>
    </nav>

    <main v-if="route === '#/legal'" class="subpage"><LegalPage /></main>
    <main v-else class="bento">
      <HeroTile />
      <PlaceholderTile area="webgis" title="WebGIS Lab" />
      <PlaceholderTile area="sync" title="Design System Sync" />
      <PlaceholderTile area="free" title="free" class="free" />
      <SettingsTile />
      <StackTile />
      <ExperienceTile />
    </main>

    <footer class="footer">
      <a href="https://www.linkedin.com/in/alicia-schramek-842ab41b0/" class="mono" target="_blank" rel="noopener">LinkedIn ↗</a>
      <a href="#/legal" class="mono">Imprint &amp; Privacy</a>
    </footer>

    <StackModal v-if="route === '#/stack'" @close="closeStack" />
    <ConsentCard />
  </div>
</template>

<style scoped>
.page {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 48px;
}
.nav {
  height: 64px;
  display: flex;
  align-items: center;
  padding-left: 24px; /* aligns with the text inside the hero tile */
}
.home,
.footer a {
  color: var(--color-text-muted);
  text-decoration: none;
  font-size: 14px;
}
.home {
  color: var(--color-text);
}
.home:hover,
.footer a:hover {
  text-decoration: underline;
}

.bento {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: 246px 246px 246px;
  gap: var(--grid-gap);
  grid-template-areas:
    'hero     webgis webgis     sync'
    'hero     webgis webgis     free'
    'settings stack  experience experience';
}

.footer {
  display: flex;
  gap: 20px;
  padding: 12px 24px;
}
.footer a {
  display: inline-flex;
  align-items: center;
  min-height: 24px; /* WCAG 2.5.8 target size */
  font-size: 11px; /* project minimum for real text */
}
.footer a:hover {
  color: var(--slate-50);
}

/* Sub pages (/legal): same height as the bento, so the footer stays put */
.subpage {
  height: calc(246px * 3 + var(--grid-gap) * 2);
}

/* Empty slot (Handoff v3): only a small mono label */
.free :deep(.title) {
  font-size: 11px;
  font-weight: 400;
  font-family: var(--font-mono);
  color: var(--color-text-muted);
}
.free :deep(.todo) {
  display: none;
}

/*
 * Responsive (Figma: Handoff v3.2, "Responsive · tablet 834 + mobile 390").
 * Desktop (≥ 1200 px) is the one-screen bento above. Smaller screens stack
 * the tiles and the page scrolls. Tiles keep their content; only their
 * size and order change here.
 */

/* Tablet 768–1199: two columns */
@media (max-width: 1199px) {
  .page {
    padding: 0 32px 32px;
  }
  .nav,
  .footer {
    padding-left: 0;
  }
  .footer {
    padding-top: 24px;
  }
  .bento {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 300px 572px 246px 246px 115px;
    grid-template-areas:
      'hero       hero'
      'webgis     webgis'
      'sync       stack'
      'experience experience'
      'settings   settings';
  }
  /* The big free tile has no place in the stacked layout */
  .free {
    display: none;
  }
  .subpage {
    height: auto;
    min-height: 60vh;
  }
}

/* Mobile < 768: one column */
@media (max-width: 767px) {
  .page {
    padding: 0 16px 16px;
  }
  .nav {
    height: 56px;
  }
  .bento {
    grid-template-columns: 1fr;
    grid-template-rows: 508px 460px 350px 246px 246px 115px;
    grid-template-areas:
      'hero'
      'webgis'
      'experience'
      'sync'
      'stack'
      'settings';
  }
}
</style>
