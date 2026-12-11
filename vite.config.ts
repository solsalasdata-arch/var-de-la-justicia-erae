import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    manifest: true,
    // three.js va en un chunk aparte que se carga en diferido (solo las escenas 3D lo piden).
    chunkSizeWarningLimit: 1100,
  },
})
