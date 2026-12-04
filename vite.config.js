import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Deploy base path: defaults to /displaydesignspace/ for the GitHub Pages site.
// Set RENDER_PATH to override (e.g. RENDER_PATH=/ for a domain root).
const basePath = process.env.RENDER_PATH === undefined ? '/displaydesignspace/' : process.env.RENDER_PATH

export default defineConfig({
  base: basePath,
  plugins: [vue()],
})
