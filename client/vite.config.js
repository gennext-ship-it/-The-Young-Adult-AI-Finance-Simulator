import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import offlineBundlePlugin from './scripts/offline-bundle-plugin.js'

export default defineConfig({
  plugins: [react(), offlineBundlePlugin()],
  server: { port: 5173 },
  build: {
    // Target modern browsers — smaller output, no legacy polyfills
    target: 'es2020',
    // Raise chunk warning threshold (our single-page app is intentionally bundled)
    chunkSizeWarningLimit: 400,
    rollupOptions: {
      output: {
        // Split vendor libs into separate cacheable chunk
        manualChunks: {
          vendor: ['react', 'react-dom', 'zustand'],
        },
      },
    },
  },
})
