import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Installable app + offline support. Everything runs in the browser, so
    // the whole app works offline.
    VitePWA({
      // A new deploy's service worker takes over in the background and the
      // next launch gets the new version; the open page is never reloaded
      // from under someone mid-claim. That holds because registration is the
      // generated registerSW.js, which only registers the worker: don't
      // import virtual:pwa-register, whose autoUpdate helper reloads pages.
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "cOnSpIrAfY",
        short_name: "cOnSpIrAfY",
        description:
          "Conspirafy your text on a split-flap board: every letter flips a coin.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: "#0c0c0d",
        background_color: "#0c0c0d",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            // The flap sits inside the safe zone, so the same art masks well
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        // Fonts for other alphabets still load online when text needs them
        // (each @font-face has a unicode-range); precaching them would more
        // than double the install for letters the board rarely shows
        globIgnores: [
          "**/*-{cyrillic,cyrillic-ext,greek,greek-ext,vietnamese}-*",
        ],
        // Shared links (/?q=...) load the app shell offline
        navigateFallback: "/index.html",
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
