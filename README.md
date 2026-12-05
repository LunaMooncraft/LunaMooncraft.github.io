# ~/alicia

Portfolio: design, code and geodata. Vue 3 + TypeScript + Vite, hosted on GitHub Pages.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

## Structure

```
src/
├─ App.vue               one-screen bento grid (Figma "Handoff v3")
├─ main.ts
├─ tiles/                one file per bento tile
│  ├─ Hero.vue           + hero/ (screen graphics)
│  ├─ Experience.vue     + experience/ (time scale, lane geometry)
│  ├─ Stack.vue
│  └─ Settings.vue       1×2 tile (Accessibility, Brain mode) + two free 1×1, panels in settings/
├─ components/           shared bits: BaseTile, TileCta, PlaceholderTile
├─ composables/useSettings.ts  settings state, saved in localStorage, data-* on <html>
├─ data/                 content: experience.ts, stack.ts
├─ tokens/theme.css      design tokens: primitives + semantic (dark, AA/AAA)
└─ styles/base.css       reset, fonts, focus ring, reduced motion
```

## Design tokens

`src/tokens/theme.css` is hand-written for now and mirrors the Figma
collections *Tailwind* (primitives) and *Theme* (semantic). Plan: export the
Figma variables with Tokens Studio → transform with Style Dictionary → generate
this file.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml` and publishes to
https://lunamooncraft.github.io. One-time setup: *Settings → Pages → Source:
GitHub Actions*.
