import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  resolve: {
    alias: [
      { find: 'jsmediatags', replacement: path.resolve(__dirname, 'node_modules/jsmediatags/dist/jsmediatags.min.js') },
    ],
  },
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      devOptions: {
        enabled: true,
        type: 'module' // Ayuda a que el Service Worker cargue correctamente en desarrollo
      },
      manifest: {
  name: 'Svelte Music Player',
  short_name: 'SvelteMusic',
  description: 'Un reproductor de música ligero, rápido y offline',
  theme_color: '#111827',
  background_color: '#111827',
  display: 'standalone',
  icons: [
    {
      src: 'pwa-192x192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any' // Solo para uso normal
    },
    {
      src: 'pwa-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any' // Solo para uso normal
    },
    {
      src: 'pwa-512x512.png', 
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable' // Separado completamente para evitar la advertencia
    }
  ],
  // Capturas corregidas con los estándares actuales:
  screenshots: [
    {
      src: 'screenshot-mobile.png',
      sizes: '3072x4080',
      type: 'image/png',
      form_factor: 'narrow' // Especifica que es para móviles
    },
    {
      src: 'screenshot-desktop.png',
      sizes: '1920x1080',
      type: 'image/png',
      form_factor: 'wide' // Especifica que es para PC
    }
  ]
}
    })
  ]
})