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
├─ App.vue                      one-screen bento grid (Figma "Handoff v2.2")
├─ styles/
│  ├─ tokens.css                design tokens: primitives + semantic (dark mode)
│  └─ base.css                  reset, fonts, focus ring, reduced motion
├─ data/experience.ts           CV stations: edit texts here
└─ components/
   ├─ BaseTile.vue              shared tile frame
   ├─ PlaceholderTile.vue       stand-in for tiles not built yet
   └─ experience/
      ├─ ExperienceTile.vue     hybrid timeline (SVG + d3-scale/d3-shape)
      └─ useTimelineScale.ts    time → x scale and lane geometry
```

## Design tokens

`src/styles/tokens.css` is hand-written for now and mirrors the Figma
collections *Tailwind* (primitives) and *Theme* (semantic). Plan: export the
Figma variables with Tokens Studio → transform with Style Dictionary → generate
this file.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml` and publishes to
https://lunamooncraft.github.io. One-time setup: *Settings → Pages → Source:
GitHub Actions*.
