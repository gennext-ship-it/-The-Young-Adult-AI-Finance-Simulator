// TYA Finance — Service Worker v3
// Rural-ready: pre-caches all app shell assets on install
// Cache-first for static assets, network-first for API, SPA fallback

const CACHE = 'tya-v4'

// Static shell — index.html + manifest pre-cached at install time
// JS/CSS assets are cached dynamically on first fetch (content-hashed filenames)
const PRECACHE = ['/', '/index.html', '/manifest.json', '/icon-192.png', '/icon-512.png', '/favicon.svg', '/fonts/share-tech-mono.woff2', '/fonts/vt323.woff2']

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE))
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

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return

  const url = new URL(e.request.url)

  // Skip backend API calls — fail gracefully offline
  if (url.port === '4000' || url.port === '8001') return
  // Skip external domains (fonts, CDN etc)
  if (url.origin !== self.location.origin) return

  // SPA navigation — serve cached index.html
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          // Cache fresh navigation response
          const clone = res.clone()
          caches.open(CACHE).then(c => c.put(e.request, clone))
          return res
        })
        .catch(() => caches.match('/index.html'))
    )
    return
  }

  // Hashed JS/CSS assets — cache-first (they never change once cached)
  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(
      caches.match(e.request).then(cached => {
        if (cached) return cached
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

  // Everything else — stale-while-revalidate
  e.respondWith(
    caches.match(e.request).then(cached => {
      const fetchPromise = fetch(e.request).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          caches.open(CACHE).then(c => c.put(e.request, res.clone()))
        }
        return res
      }).catch(() => cached)
      return cached || fetchPromise
    })
  )
})
