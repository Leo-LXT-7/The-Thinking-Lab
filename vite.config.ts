import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Listen on the LAN so a phone on the same Wi-Fi can open the dev server.
    host: true,
  },
  preview: {
    // Same for the production preview used by npm run verify:ui.
    host: true,
  },
});
