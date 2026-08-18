import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-icon-512.png'],
      manifestFilename: 'manifest.webmanifest',
      workbox: {
        navigateFallback: '/track/offline',
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /^\/public\/trips\/[^/]+$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'trip-api',
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60
              }
            }
          },
          {
            urlPattern: ({ url }) => /^\/public\/trips\/[^/]+\/messages$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'chat-api',
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60
              }
            }
          }
        ]
      },
      manifest: {
        name: 'Cargo Transfer Tracking',
        short_name: 'Transfer Track',
        description: "Track your driver's live location and arrival time",
        start_url: '/track/offline',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#111827',
        background_color: '#ffffff',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: '/icons/maskable-icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ]
});
