import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const PRECACHE_PLACEHOLDER =
  /\/\*\s*__RESQ_AI_PRECACHE_URLS_START__\s*\*\/[\s\S]*?\/\*\s*__RESQ_AI_PRECACHE_URLS_END__\s*\*\//;
const VERSION_PLACEHOLDER = "'__RESQ_AI_CACHE_VERSION__'";

function collectDistFiles(rootDir: string, currentDir: string, acc: string[] = []): string[] {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      collectDistFiles(rootDir, fullPath, acc);
      continue;
    }
    if (!entry.isFile()) {
      continue;
    }
    const relPosix = path.relative(rootDir, fullPath).split(path.sep).join('/');
    if (
      relPosix === 'sw.js' ||
      relPosix.endsWith('.map') ||
      entry.name === '.DS_Store' ||
      entry.name === 'Thumbs.db'
    ) {
      continue;
    }
    acc.push(`/${relPosix}`);
  }
  return acc;
}

function injectOfflinePrecache(): Plugin {
  let outDir = 'dist';
  let isBuild = false;

  return {
    name: 'resq-ai-offline-precache',
    apply: 'build',
    configResolved(config) {
      isBuild = config.command === 'build';
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (!isBuild) {
        return;
      }

      const swPath = path.join(outDir, 'sw.js');
      if (!fs.existsSync(swPath)) {
        throw new Error('Expected dist/sw.js to be copied from public/sw.js during build.');
      }

      const rawSw = fs.readFileSync(swPath, 'utf8');
      if (!rawSw.includes(VERSION_PLACEHOLDER) || !PRECACHE_PLACEHOLDER.test(rawSw)) {
        throw new Error('Service worker template placeholders not found in dist/sw.js.');
      }

      const builtFiles = collectDistFiles(outDir, outDir);
      const precacheUrls = Array.from(new Set(['/', '/index.html', ...builtFiles])).sort();

      const hasher = crypto.createHash('sha256');
      hasher.update(rawSw);
      for (const urlPath of precacheUrls) {
        if (urlPath === '/') {
          continue;
        }
        const diskPath = path.join(outDir, urlPath.slice(1));
        if (fs.existsSync(diskPath)) {
          hasher.update(urlPath);
          hasher.update(fs.readFileSync(diskPath));
        }
      }

      const cacheVersion = `v1-${hasher.digest('hex').slice(0, 12)}`;
      const updatedSw = rawSw
        .replace(VERSION_PLACEHOLDER, JSON.stringify(cacheVersion))
        .replace(PRECACHE_PLACEHOLDER, JSON.stringify(precacheUrls, null, 2));

      fs.writeFileSync(swPath, updatedSw, 'utf8');
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), injectOfflinePrecache()],
});
