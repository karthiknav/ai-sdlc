import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    // Proxying keeps the browser on a single origin (no CORS). Override with BACKEND_URL.
    proxy: {
      '/api': process.env.BACKEND_URL ?? 'http://localhost:8081',
      '/actuator': process.env.BACKEND_URL ?? 'http://localhost:8081',
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
})
