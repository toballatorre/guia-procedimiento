/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    // Phase 6: works offline after the first visit. The data files ship inside the JS bundle,
    // so precaching the build is enough: no runtime caching or API to proxy (R8).
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null, // registered in main.tsx, to show «Puedes usar la guía sin internet»
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Prepara tu procedimiento',
        short_name: 'Mi cirugía',
        description: 'Guía para preparar tu cirugía ambulatoria: qué hacer, cuándo y dónde.',
        lang: 'es-CL',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#f8fafd',
        theme_color: '#0b57d0',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,svg,png,webmanifest}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    // Tests must not depend on the host time zone: the domain pins America/Santiago.
    env: { TZ: 'UTC' },
  },
});
