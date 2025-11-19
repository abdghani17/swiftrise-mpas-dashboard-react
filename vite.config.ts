import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    host: true,
    port: process.env.VITE_APP_PORT ? parseInt(process.env.VITE_APP_PORT) : 3000,
    strictPort: false,
  },
  build: {
    outDir: "build",
    // Generate manifest for cache busting
    manifest: true,
    // Ensure files are hashed for cache busting
    rollupOptions: {
      output: {
        // Hash all assets (JS, CSS, images, etc)
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
        // Manual chunk splitting for better caching
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          ui: ["@headlessui/react", "@heroicons/react", "lucide-react"],
          forms: ["react-hook-form", "@hookform/resolvers", "yup"],
          state: ["@reduxjs/toolkit", "react-redux"],
        },
      },
    },
    // Clear output directory before build
    emptyOutDir: true,
    // Optimize chunk size
    chunkSizeWarningLimit: 1000,
    // Speed up build
    minify: "esbuild", // faster than terser
    sourcemap: false, // disable in production for faster build
    // Optimize dependencies
    commonjsOptions: {
      include: [/node_modules/],
    },
  },
  // Optimize dependencies pre-bundling
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-router-dom",
      "@headlessui/react",
      "@heroicons/react",
      "lucide-react",
    ],
  },
  publicDir: "public",
});
