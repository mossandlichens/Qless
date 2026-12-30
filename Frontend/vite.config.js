import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const FRONTEND = path.dirname(fileURLToPath(import.meta.url));
const BACKEND = path.resolve(FRONTEND, '../Backend');
const SHIMS = path.join(FRONTEND, 'demo/shims');

// Node-only packages the backend imports, and their in-browser stand-ins.
const PACKAGE_SHIMS = {
  express: 'express.js',
  helmet: 'noop-middleware.js',
  cors: 'noop-middleware.js',
  morgan: 'noop-middleware.js',
  'cookie-parser': 'noop-middleware.js',
  'express-rate-limit': 'noop-middleware.js',
  jsonwebtoken: 'jsonwebtoken.js',
  bcryptjs: 'bcryptjs.js',
  '@prisma/client': 'prisma-client.js',
  'node:crypto': 'crypto.js',
  'node:path': 'path.js',
};
const FILE_SHIMS = {
  [path.join(BACKEND, 'src/config/env.js')]: 'env.js',
  [path.join(BACKEND, 'src/config/prisma.js')]: 'prisma-instance.js',
};

// Demo mode (GitHub Pages): bundles the real backend into the app, swapping its
// Node-only pieces for browser shims. In normal builds the demo entry is empty.
function qlessDemo(enabled) {
  return {
    name: 'qless-demo',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (source === 'virtual:qless-demo') return enabled ? path.join(FRONTEND, 'demo/install.js') : '\0qless-demo-off';
      const from = importer?.split('?')[0];
      if (!enabled || !from) return null;
      if (source.startsWith('.')) {
        const file = FILE_SHIMS[path.resolve(path.dirname(from), source)];
        if (file) return path.join(SHIMS, file);
      }
      if (!from.startsWith(BACKEND)) return null;
      if (PACKAGE_SHIMS[source]) return path.join(SHIMS, PACKAGE_SHIMS[source]);
      if (source === 'zod') return this.resolve('zod', path.join(FRONTEND, 'src/main.jsx'), { skipSelf: true });
      return null;
    },
    load: (id) => (id === '\0qless-demo-off' ? 'export {};' : null),
  };
}

export default defineConfig(({ mode }) => {
  const demo = mode === 'demo';
  return {
    // GitHub Pages serves the demo from https://<owner>.github.io/Qless/
    base: demo ? '/Qless/' : '/',
    plugins: [qlessDemo(demo), react(), tailwindcss()],
    resolve: { alias: { '@': path.join(FRONTEND, 'src') } },
    define: { 'import.meta.env.VITE_DEMO': JSON.stringify(demo) },
    build: {
      outDir: demo ? 'dist-demo' : 'dist',
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom', 'react-redux', '@reduxjs/toolkit', '@tanstack/react-query'],
            ui: ['@base-ui/react', 'lucide-react', 'sonner'],
            charts: ['recharts'],
          },
        },
      },
      chunkSizeWarningLimit: 1600,
    },
    server: {
      port: demo ? 5174 : 5173,
      fs: { allow: [FRONTEND, BACKEND] },
      ...(!demo && { proxy: { '/api': 'http://localhost:4000' } }),
    },
  };
});
