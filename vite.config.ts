import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  /**
   * Root `/` for Vercel, Netlify, and local dev. GitHub Pages needs your repo path, e.g.
   * `base: '/tradepilot-ai/'` — build with that only when publishing to `*.github.io/<repo>/`.
   */
  base: '/',
  plugins: [react()],
  /** Pre-bundle CJS Plotly factory so dev server resolves a real function (avoids `createPlotlyComponent is not a function`). */
  optimizeDeps: {
    include: ['react-plotly.js/factory', 'plotly.js-dist-min'],
  },
  server: {
    /** Default Vite port; explicit host helps http://localhost:5173/ resolve reliably on Windows. */
    port: 5173,
    strictPort: false,
    host: true,
  },
})