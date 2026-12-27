// Keeps the whole site's text on the device after the first visit, so repeat visits are quick and a dropped connection does not empty the screen.
// scripts/prerender.mjs fills in the three values below when the site is built.
const ID = 'dev', PAGES = [], LIST = []
const PAGE = 'page-' + ID, FILES = 'files-1', MAX = 160
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(PAGE); await c.add('/')
  // about 100 KB: the other pages as text, plus the code that makes them work. Skipped when the visitor asks to save data.
  if (!self.navigator.connection?.saveData) {
    await Promise.all(PAGES.slice(1).map(p => c.add(p).catch(() => {})))
    const f = await caches.open(FILES); await Promise.all(LIST.map(async u => { if (!(await f.match(u))) await f.add(u).catch(() => {}) }))
  }
  await self.skipWaiting()
})()))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== PAGE && n !== FILES).map(n => caches.delete(n)))).then(() => self.clients.claim())))
const keep = async (req, res) => { if (res.status !== 200) return; const c = await caches.open(FILES); await c.put(req, res); const k = await c.keys(); for (const old of k.slice(0, Math.max(0, k.length - MAX))) await c.delete(old) }
const ours = u => u.origin === location.origin && /^\/(assets|media)\//.test(u.pathname) && !u.pathname.endsWith('.mp4')
// files the first visit already downloaded, before this worker was running
self.addEventListener('message', e => { if (Array.isArray(e.data)) e.waitUntil(Promise.all(e.data.filter(u => ours(new URL(u))).map(async u => { if (!(await caches.match(u))) await fetch(u).then(r => keep(u, r)).catch(() => {}) }))) })
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url)
  if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range')) return
  if (q.mode === 'navigate') {
    const at = u.pathname.replace(/\/$/, '') || '/', known = PAGES.includes(at)
    // newest page first, the saved one if the network takes more than two seconds
    const net = fetch(q).then(r => { if (known && r.ok && !r.redirected && r.headers.get('content-type')?.includes('html')) { const c = r.clone(); e.waitUntil(caches.open(PAGE).then(p => p.put(at, c))) } return r })
    e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 2000))]).catch(async () => (await caches.match(at)) ?? (navigator.onLine ? net.catch(() => caches.match('/')) : caches.match('/'))))
    return
  }
  if (!ours(u)) return
  e.respondWith(caches.match(q).then(hit => {
    const net = () => fetch(q).then(r => { e.waitUntil(keep(q, r.clone())); return r })
    if (hit && u.pathname.startsWith('/media/')) e.waitUntil(net().catch(() => {})) // same name can hold a newer picture
    return hit ?? net()
  }))
})
