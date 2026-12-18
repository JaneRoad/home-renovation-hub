import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 800,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:3000',
      '/share': 'http://127.0.0.1:3000',
      '/finance': 'http://127.0.0.1:3000',
      '/showroom': 'http://127.0.0.1:3000',
    },
  },
});
