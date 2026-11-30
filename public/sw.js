const CACHE_PREFIX = 'resq-ai-shell-';
const CACHE_VERSION = '__RESQ_AI_CACHE_VERSION__';
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;

const PRECACHE_URLS = /* __RESQ_AI_PRECACHE_URLS_START__ */ [] /* __RESQ_AI_PRECACHE_URLS_END__ */;

const STATIC_EXTENSIONS = [
  '.html',
  '.js',
  '.css',
  '.svg',
  '.png',
  '.ico',
  '.webp',
  '.woff2',
  '.webmanifest',
];

const EXCLUDED_PATH_PREFIXES = [
  '/__/',
  '/api/',
  '/auth/',
  '/.well-known/',
  '/@',
  '/src/',
  '/node_modules/',
];

const OFFLINE_FALLBACK_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#102A35" />
    <title>RESQ AI | Offline</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 1.5rem;
        background: #f4f1eb;
        color: #102a35;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      main {
        max-width: 34rem;
        background: #ffffff;
        border: 1px solid #d5d0c5;
        border-radius: 14px;
        padding: 1.5rem;
      }
      h1 {
        margin: 0 0 0.75rem;
        font-size: 1.375rem;
      }
      p {
        margin: 0 0 1rem;
        line-height: 1.55;
        color: #364b55;
      }
      a {
        display: inline-block;
        padding: 0.75rem 1.25rem;
        border-radius: 10px;
        background: #102a35;
        color: #ffffff;
        text-decoration: none;
        font-weight: 600;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Offline mode unavailable for this page</h1>
      <p>
        No internet connection is available and the requested screen is not stored in this device's cache yet.
        If you need immediate help, contact your local emergency number directly.
      </p>
      <a href="/">Try loading RESQ AI home</a>
    </main>
  </body>
</html>`;

function isExcludedPath(pathname) {
  if (pathname === '/sw.js') {
    return true;
  }
  return EXCLUDED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isCacheableStaticPath(pathname) {
  if (isExcludedPath(pathname)) {
    return false;
  }
  if (pathname === '/' || pathname === '/index.html' || pathname.startsWith('/assets/')) {
    return true;
  }
  return STATIC_EXTENSIONS.some((ext) => pathname.endsWith(ext));
}

function isCacheableResponse(response) {
  if (!response || response.status !== 200 || response.type !== 'basic') {
    return false;
  }
  const cacheControl = (response.headers.get('cache-control') || '').toLowerCase();
  if (cacheControl.includes('no-store') || cacheControl.includes('private')) {
    return false;
  }
  return true;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const uniqueUrls = Array.from(new Set(Array.isArray(PRECACHE_URLS) ? PRECACHE_URLS : []));
      if (uniqueUrls.length > 0) {
        const requests = uniqueUrls.map((url) => new Request(url, { cache: 'reload' }));
        await cache.addAll(requests);
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map((obsoleteName) => caches.delete(obsoleteName)),
      );
      await self.clients.claim();
    })(),
  );
});

async function handleNavigateRequest(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const networkResponse = await fetch(request);
    if (isCacheableResponse(networkResponse)) {
      const url = new URL(request.url);
      if (url.search === '' && (url.pathname === '/' || url.pathname === '/index.html')) {
        await cache.put('/index.html', networkResponse.clone());
      }
    }
    return networkResponse;
  } catch {
    const cachedIndex =
      (await cache.match('/index.html', { ignoreSearch: true, ignoreVary: true })) ||
      (await cache.match('/', { ignoreSearch: true, ignoreVary: true }));

    if (cachedIndex) {
      return cachedIndex;
    }

    return new Response(OFFLINE_FALLBACK_HTML, {
      status: 503,
      statusText: 'Offline',
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }
}

async function handleStaticAssetRequest(request) {
  const url = new URL(request.url);
  if (url.search !== '') {
    return fetch(request);
  }

  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) {
    return cached;
  }

  try {
    const networkResponse = await fetch(request);
    if (isCacheableResponse(networkResponse)) {
      await cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    return new Response('', { status: 503, statusText: 'Offline' });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  if (request.headers.has('authorization')) {
    return;
  }

  const url = new URL(request.url);

  // Never intercept or cache Firebase AI, App Check, reCAPTCHA, fonts, or any external origin.
  if (url.origin !== self.location.origin) {
    return;
  }

  if (isExcludedPath(url.pathname)) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigateRequest(request));
    return;
  }

  if (isCacheableStaticPath(url.pathname)) {
    event.respondWith(handleStaticAssetRequest(request));
  }
});
