// TYA Finance — Service Worker v5
// Rural-ready: pre-caches all app shell assets + offline bundle on install
// Cache-first for static assets, network-first for API, SPA fallback
// Offline API fallback: returns 503 JSON when backend unreachable
// X-TYA-Source: cache header injected on all cached responses

const CACHE = 'tya-v5'

const PRECACHE = [
  '/', '/index.html', '/manifest.json', '/icon-192.png', '/icon-512.png',
  '/favicon.svg', '/fonts/share-tech-mono.woff2', '/fonts/vt323.woff2',
]

// Add offline bundle to precache with graceful failure
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE))
      .then(() => {
        // Try to cache offline bundle — continue install even if it fails (R1.7)
        return caches.open(CACHE).then(c =>
          fetch('/offline-bundle.json')
            .then(res => { if (res.ok) c.put('/offline-bundle.json', res) })
            .catch(err => console.warn('[sw] offline-bundle fetch failed:', err.message))
        )
      })
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

/** Clone a response and inject X-TYA-Source: cache header */
function withCacheHeader(response) {
  const headers = new Headers(response.headers)
  headers.set('X-TYA-Source', 'cache')
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return

  const url = new URL(e.request.url)

  // Backend API calls — return 503 JSON when offline (R1.4)
  if (url.port === '4000' || url.port === '8001') {
    e.respondWith(
      fetch(e.request).catch(() =>
        new Response(JSON.stringify({ offline: true }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    )
    return
  }

  // Skip external domains
  if (url.origin !== self.location.origin) return

  // SPA navigation — serve cached index.html
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const clone = res.clone()
          caches.open(CACHE).then(c => c.put(e.request, clone))
          return res
        })
        .catch(() =>
          caches.match('/index.html').then(cached =>
            cached ? withCacheHeader(cached) : cached
          )
        )
    )
    return
  }

  // Hashed JS/CSS assets — cache-first with X-TYA-Source header
  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(
      caches.match(e.request).then(cached => {
        if (cached) return withCacheHeader(cached)
        return fetch(e.request).then(res => {
          if (res && res.status === 200) {
            caches.open(CACHE).then(c => c.put(e.request, res.clone()))
          }
          return res
        })
      })
    )
    return
  }

  // Everything else (including offline-bundle.json) — stale-while-revalidate with header
  e.respondWith(
    caches.match(e.request).then(cached => {
      const fetchPromise = fetch(e.request).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          caches.open(CACHE).then(c => c.put(e.request, res.clone()))
        }
        return res
      }).catch(() => cached ? withCacheHeader(cached) : null)
      return cached ? withCacheHeader(cached) : fetchPromise
    })
  )
})
