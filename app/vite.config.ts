import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// AutoCaption Studio — React + Vite + TypeScript + Tailwind v4.
// Zero paid services: no CDN fonts, no analytics, no network calls at runtime.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
