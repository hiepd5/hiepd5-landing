import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Normalize Windows drive-letter casing (C:\ vs c:\) to prevent `/@fs/` HMR cache mismatch
const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

/** Serve static subdirectory index.html files under public/ cleanly in Vite dev mode. */
function servePublicSubdirIndex() {
  return {
    name: 'serve-public-subdir-index',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const qIdx = req.url.indexOf('?');
        const rawPath = qIdx >= 0 ? req.url.slice(0, qIdx) : req.url;
        const query = qIdx >= 0 ? req.url.slice(qIdx + 1) : '';
        let pathname;
        try {
          pathname = decodeURIComponent(rawPath);
        } catch {
          return next();
        }
        if (pathname === '/' || pathname.startsWith('/@') || path.extname(pathname)) {
          return next();
        }
        const normalized = pathname.replace(/^\/+|\/+$/g, '');
        if (!normalized) return next();
        const resolved = path.resolve(PUBLIC_DIR, normalized, 'index.html');
        if (resolved.startsWith(PUBLIC_DIR + path.sep) && fs.existsSync(resolved)) {
          const suffix = query ? `?${query}` : '';
          if (!pathname.endsWith('/')) {
            res.writeHead(302, { Location: `/${normalized}/${suffix}` });
            res.end();
            return;
          }
          req.url = `/${normalized}/index.html${suffix}`;
        }
        return next();
      });
    },
  };
}

export default defineConfig({
  root: ROOT_DIR,
  plugins: [react(), servePublicSubdirIndex()],
  server: {
    port: 5188,
    strictPort: true,
    host: true,
    watch: {
      usePolling: true,
      interval: 400,
    },
  },
  preview: {
    port: 5188,
    strictPort: true,
    host: true,
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 600,
  },
});
