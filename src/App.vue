<script setup lang="ts">
/**
 * One-screen bento layout (Figma "Handoff v2.2", 1440×900).
 * Grid: 4 columns à 324 px, gap 16, page padding 48.
 * Each tile places itself via `grid-area` (see the template areas below).
 */
import ExperienceTile from './components/experience/ExperienceTile.vue'
import PlaceholderTile from './components/PlaceholderTile.vue'
import StackTile from './components/tiles/StackTile.vue'
import HeroTile from './components/hero/HeroTile.vue'
</script>

<template>
  <div class="page">
    <nav class="nav">
      <a href="./" class="home mono">~/alicia</a>
    </nav>

    <main class="bento">
      <HeroTile />
      <PlaceholderTile area="webgis" title="WebGIS Lab" />
      <PlaceholderTile area="sync" title="Design System Sync" />
      <PlaceholderTile area="settings" title="Settings" />
      <PlaceholderTile area="repo" title="Interactive Repo" />
      <StackTile />
      <ExperienceTile />
    </main>

    <footer class="footer">
      <a href="https://www.linkedin.com/in/alicia-schramek-842ab41b0/" class="mono" target="_blank" rel="noopener">LinkedIn ↗</a>
    </footer>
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
    'hero   webgis webgis sync'
    'hero   webgis webgis settings'
    'repo   stack  experience experience';
}

.footer {
  padding: 16px 24px;
}

/* Small screens: simple single column (to be designed properly later) */
@media (max-width: 1100px) {
  .bento {
    grid-template-columns: 1fr;
    grid-template-rows: none;
    grid-auto-rows: minmax(246px, auto);
    grid-template-areas: none;
  }
  .bento > :deep(.tile) {
    grid-area: auto !important;
  }
}
</style>
