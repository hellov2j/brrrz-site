import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5186, strictPort: true, proxy: { '/api': 'http://localhost:8790' } },
  preview: { port: 4400, strictPort: true, proxy: { '/api': 'http://localhost:8790' } },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.js'],
    environmentMatchGlobs: [['server/**', 'node']],
  },
});
