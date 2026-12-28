import { defineConfig } from 'vite';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwind()],
  publicDir: false,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: 'led-assets',
    lib: { entry: 'src/App.tsx', name: 'PortfolioLED', formats: ['iife'], fileName: () => 'rails.js', cssFileName: 'preview' },
    copyPublicDir: false
  }
});
