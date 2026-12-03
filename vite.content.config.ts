import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/**
 * Dedicated IIFE build for the Chrome MV3 content script.
 * Chrome content scripts cannot use top-level ES module imports without
 * dynamic loaders, so bundling content/index.ts as a self-contained IIFE
 * guarantees reliable injection on x.com and twitter.com.
 */
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, 'src/content/index.ts'),
      name: 'SpoilerShieldContent',
      formats: ['iife'],
      fileName: () => 'content.js',
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) {
            return 'content.css';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
