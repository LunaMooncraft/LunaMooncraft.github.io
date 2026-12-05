import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// base: './' = relative asset paths. Works on GitHub Pages no matter
// whether the site lives at the root (user.github.io) or under /<repo>/.
export default defineConfig({
  base: './',
  plugins: [vue()],
})
