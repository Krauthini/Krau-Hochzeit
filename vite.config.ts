import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // New versions install in the background and apply on the next visit.
      registerType: "autoUpdate",
      includeAssets: ["favicon.png", "apple-touch-icon.png"],
      manifest: {
        name: "Hochzeitsplaner",
        short_name: "Hochzeit",
        description: "Hochzeitsplanung für zwei",
        lang: "de",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#fafaf9",
        theme_color: "#8c6a55",
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
        ],
      },
      workbox: {
        // Only the app's own files are cached. Wedding data never goes into the
        // service worker cache, because the device may be shared.
        globPatterns: ["**/*.{js,css,html,svg,png,webmanifest}"],
        // Deep links such as /guests still open the app when offline.
        navigateFallback: "/index.html",
      },
      // The service worker is only generated for production builds.
      devOptions: { enabled: false },
    }),
  ],
});
