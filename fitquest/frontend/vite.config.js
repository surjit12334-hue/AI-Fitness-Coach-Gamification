import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The backend runs on port 5000 by default. We proxy /api to it during dev
// so the frontend can use relative API paths and avoid CORS issues.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Bind to all interfaces so the app is reachable on the LAN as well as
    // localhost (e.g. http://192.168.1.37:5173 from other devices).
    host: true,
    // Allow the Cloudflare quick-tunnel host so the public URL isn't blocked.
    allowedHosts: [
      'representations-given-speaking-counties.trycloudflare.com',
      '.trycloudflare.com',
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
