import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base: GitHub Pages serves the site from /athena-prototype/
export default defineConfig({
  base: '/athena-prototype/',
  plugins: [react(), tailwindcss()],
})
