import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
// GitHub Pages needs a repo subpath; Vercel serves from the domain root.
const base = process.env.VERCEL ? '/' : (process.env.VITE_BASE_PATH || '/');

export default defineConfig({
  base,
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
