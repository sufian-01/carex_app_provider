import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo-wordmark.png', 'logo-mark.png', 'favicon.png', 'apple-touch-icon.png'],
      manifest: {
        id: '/',
        name: 'CareX Partner',
        short_name: 'CareX Partner',
        description: 'Accept care requests near you and earn with CareX.',
        lang: 'en-IN',
        start_url: '/?source=pwa',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#060b14',
        background_color: '#060b14',
        categories: ["business","health"],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        shortcuts: [{ name: 'Earnings', url: '/earnings', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] }]
      },
      workbox: {
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'],
        runtimeCaching: [
          { urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i, handler: 'StaleWhileRevalidate', options: { cacheName: 'fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } } },
          { urlPattern: /\/v1\/media\/photos\/.*/i, handler: 'CacheFirst', options: { cacheName: 'photos', expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 7 }, cacheableResponse: { statuses: [200] } } }
        ]
      }
    })
  ],
  server: { port: 5174 }
});
