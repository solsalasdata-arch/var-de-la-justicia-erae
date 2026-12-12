import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    manifest: true,
    rollupOptions: { input: ['index.html', 'en/index.html', 'pt/index.html'] },
    // three.js va en un chunk aparte que se carga en diferido (solo las escenas 3D lo piden).
    chunkSizeWarningLimit: 1100,
  },
})
