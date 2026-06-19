import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      '/projects': {
        target: 'http://localhost:5042',
        changeOrigin: true,
        secure: false,
      },
      '/subcontracts': {
        target: 'http://localhost:5042',
        changeOrigin: true,
        secure: false,
      },
    }
  },
  plugins: [
    react(),
  ],
  resolve: {
    alias: [
      { find: /^@\/components\/estimator\//, replacement: path.resolve(__dirname, './src/features/rate-estimator/components') + '/' },
      { find: /^@\/components\/report\//, replacement: path.resolve(__dirname, './src/features/reports/components') + '/' },
      { find: /^@\/components\/subcontracts?\//, replacement: path.resolve(__dirname, './src/features/subcontracts/components') + '/' },
      { find: /^@\/components\/trades?\//, replacement: path.resolve(__dirname, './src/features/trades/components') + '/' },
      { find: /^@\/components\/users?\//, replacement: path.resolve(__dirname, './src/features/users/components') + '/' },
      { find: /^@\/components\/projects?\//, replacement: path.resolve(__dirname, './src/features/projects/components') + '/' },
      { find: /^@\/components\//, replacement: path.resolve(__dirname, './src/components') + '/' },
      { find: /^@\/hooks\//, replacement: path.resolve(__dirname, './src/shared/hooks') + '/' },
      { find: /^@\/contexts\//, replacement: path.resolve(__dirname, './src/shared/contexts') + '/' },
      { find: /^@\/types\//, replacement: path.resolve(__dirname, './src/shared/types') + '/' },
      { find: /^@\/utils\//, replacement: path.resolve(__dirname, './src/shared/utils') + '/' },
      { find: '@', replacement: path.resolve(__dirname, './src') },
    ],
  },
  build: {
    target: 'es2020',
    minify: 'esbuild',
    // Raise chunk warning threshold to 1MB (expect individual vendor chunks to be large)
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // ── Manual chunk splitting: heavy libs go into their own cached files ──
        manualChunks(id) {
          // React core — tiny but changes rarely, split for caching
          if (id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router-dom/') ||
              id.includes('node_modules/scheduler/')) {
            return 'vendor-react';
          }

          // Recharts — ~500kB, only needed on Dashboard + Reports
          if (id.includes('node_modules/recharts') ||
              id.includes('node_modules/d3-') ||
              id.includes('node_modules/victory-') ||
              id.includes('node_modules/robust-predicates')) {
            return 'vendor-charts';
          }

          // Excel export — ~800kB, only needed on Reports
          if (id.includes('node_modules/xlsx') ||
              id.includes('node_modules/exceljs')) {
            return 'vendor-excel';
          }

          // PDF export — ~1.3MB, only needed on Reports
          if (id.includes('node_modules/jspdf') ||
              id.includes('node_modules/html2canvas') ||
              id.includes('node_modules/html2pdf')) {
            return 'vendor-pdf';
          }

          // React Query
          if (id.includes('node_modules/@tanstack/')) {
            return 'vendor-query';
          }

          // Icons — lucide ships many SVGs
          if (id.includes('node_modules/lucide-react') ||
              id.includes('node_modules/@radix-ui/react-icons')) {
            return 'vendor-icons';
          }

          // All Radix UI primitives — split into one chunk (they're tree-shaken but still large)
          if (id.includes('node_modules/@radix-ui/')) {
            return 'vendor-radix';
          }

          // Form libraries
          if (id.includes('node_modules/react-hook-form') ||
              id.includes('node_modules/zod') ||
              id.includes('node_modules/@hookform/')) {
            return 'vendor-forms';
          }

          // Dates
          if (id.includes('node_modules/date-fns') ||
              id.includes('node_modules/react-day-picker')) {
            return 'vendor-dates';
          }

          // Utility
          if (id.includes('node_modules/axios') ||
              id.includes('node_modules/clsx') ||
              id.includes('node_modules/class-variance-authority') ||
              id.includes('node_modules/tailwind-merge') ||
              id.includes('node_modules/dompurify') ||
              id.includes('node_modules/sonner') ||
              id.includes('node_modules/next-themes') ||
              id.includes('node_modules/cmdk') ||
              id.includes('node_modules/vaul') ||
              id.includes('node_modules/embla-carousel')) {
            return 'vendor-utils';
          }

          // Remaining node_modules go into a general vendor chunk
          if (id.includes('node_modules/')) {
            return 'vendor-misc';
          }
        },
      },
    },
  },
});
