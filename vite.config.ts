import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const rawBase = process.env.VITE_BASE_PATH || '/';
const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', '.nojekyll'],
      manifest: {
        name: 'PDF Pilot — Free Online PDF Tools',
        short_name: 'PDF Pilot',
        description:
          '100% client-side, private, offline PDF Pilot suite running locally in your browser.',
        theme_color: '#2563eb',
        background_color: '#0f172a',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,ico,mjs}', 'engines/qpdf/**'],
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern: /\/engines\/(ghostscript|tesseract|pdfjs)\//i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'pdf-pilot-wasm-engines-v1',
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /\.traineddata(\.gz)?$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'tesseract-lang-data-v1',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  optimizeDeps: {
    exclude: ['@wasm-zoo/qpdf', '@wasm-zoo/ghostscript'],
  },
  worker: {
    format: 'es',
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
