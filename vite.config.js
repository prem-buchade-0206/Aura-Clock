import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Pure Vite config — Tailwind v4 standalone core.
// No PostCSS, no postcss.config.js, no autoprefixer.
// @tailwindcss/vite handles bundling + vendor prefixing internally via its Rust engine.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    open: true,
  },
  build: {
    target: 'esnext',
    sourcemap: false,
  },
});
