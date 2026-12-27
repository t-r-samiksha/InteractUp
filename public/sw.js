// Keeps opened pages on the device, so repeat visits are quick and a dropped connection does not empty the screen.
const PAGE = 'page-1', FILES = 'files-1', MAX = 160
self.addEventListener('install', e => e.waitUntil(caches.open(PAGE).then(c => c.add('/')).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== PAGE && n !== FILES).map(n => caches.delete(n)))).then(() => self.clients.claim())))
const keep = async (req, res) => { if (res.status !== 200) return; const c = await caches.open(FILES); await c.put(req, res); const k = await c.keys(); for (const old of k.slice(0, Math.max(0, k.length - MAX))) await c.delete(old) }
const ours = u => u.origin === location.origin && /^\/(assets|media)\//.test(u.pathname) && !u.pathname.endsWith('.mp4')
// files the first visit already downloaded, before this worker was running
self.addEventListener('message', e => { if (Array.isArray(e.data)) e.waitUntil(Promise.all(e.data.filter(u => ours(new URL(u))).map(async u => { if (!(await caches.match(u))) await fetch(u).then(r => keep(u, r)).catch(() => {}) }))) })
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url)
  if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range')) return
  if (q.mode === 'navigate') {
    // newest page first, the saved one if the network takes more than four seconds
    const net = fetch(q).then(r => { if (r.ok && r.headers.get('content-type')?.includes('html')) { const c = r.clone(); e.waitUntil(caches.open(PAGE).then(p => p.put('/', c))) } return r })
    e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]).catch(async () => (await caches.match('/')) ?? net))
    return
  }
  if (!ours(u)) return
  e.respondWith(caches.match(q).then(hit => {
    const net = () => fetch(q).then(r => { e.waitUntil(keep(q, r.clone())); return r })
    if (hit && u.pathname.startsWith('/media/')) e.waitUntil(net().catch(() => {})) // same name can hold a newer picture
    return hit ?? net()
  }))
})
