// Writes the words of every page into its own HTML file, so they can be read before any script arrives,
// and gives the service worker the list of files that make the whole site work offline.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

// the few browser things the pages look at while they are first drawn
const store = { getItem: () => null, setItem() {} }, set = (k, value) => Object.defineProperty(globalThis, k, { value, configurable: true, writable: true })
set('matchMedia', () => ({ matches: false })); set('localStorage', store); set('sessionStorage', store); set('navigator', { onLine: true, hardwareConcurrency: 8 }); set('location', { pathname: '/', search: '', hash: '', origin: '' })

const s = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', mode: 'production', optimizeDeps: { noDiscovery: true }, ssr: { noExternal: ['gsap', 'lenis'] } })
const { draw, titles, about } = await s.ssrLoadModule('/src/static.tsx')
const base = readFileSync('dist/index.html', 'utf8'), empty = /<div id="root">[\s\S]*?<\/div><\/div>/
if (!empty.test(base)) throw new Error('index.html has no empty root')
// styles travel inside the page, so the first picture needs one trip to the server. Scripts wait their turn behind the font and the picture.
const sheet = base.match(/<link rel="stylesheet"[^>]*href="(\/assets\/index-[^"]+\.css)">/), css = readFileSync('dist' + sheet[1], 'utf8')
const page0 = base.replace(sheet[0], () => `<style>${css}#root[data-page] .band:nth-of-type(n+2),#root[data-page] .next,#root[data-page] .foot,#root[data-page] .story~*{content-visibility:auto;contain-intrinsic-size:auto 50rem}</style>`).replace('<script type="module"', '<script type="module" fetchpriority="low"')
const files = readdirSync('dist/assets'), chunk = n => files.find(f => new RegExp(`^${n}-[\\w-]+\\.js$`).test(f))
const names = { speak: 'Speak', floor: 'Floor', circles: 'Circles', colleges: 'Colleges', companies: 'Companies', about: 'About' }, scenes = new Set(readdirSync('src/stage').map(f => f.replace('.ts', '')))
const pageChunk = {}
// The real address, needed for link previews and search engines. Vercel provides it. Set SITE_URL for any other host.
const host = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || '', site = host.replace(/\/+$/, '')
const attr = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;'), meta = (h, k, v) => { const re = new RegExp(`(<meta (?:name|property)="${k}" content=")[^"]*`); if (!re.test(h)) throw new Error('no ' + k); return h.replace(re, (_, a) => a + attr(v)) }
// Floor is both a page and a scene, so tell them apart by what is inside
for (const [p, n] of Object.entries(names)) pageChunk[p] = files.filter(f => f.startsWith(`${n}-`) && f.endsWith('.js')).find(f => !scenes.has(n) || /openfloor/.test(readFileSync(`dist/assets/${f}`, 'utf8'))) ?? chunk(n)
for (const p of ['home', ...Object.keys(names)]) {
  location.pathname = p === 'home' ? '/' : `/${p}`
  const body = await draw(p), more = pageChunk[p] ? `<link rel="modulepreload" fetchpriority="low" href="/assets/${pageChunk[p]}">` : ''
  const url = `${site}/${p === 'home' ? '' : p}`, link = site ? `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">` : ''
  const head = [['description', about[p]], ['og:title', titles[p]], ['og:description', about[p]], ['og:image', `${site}/media/og.jpg`]].reduce((h, [k, v]) => meta(h, k, v), page0)
  const html = head.replace(empty, () => `<div id="root" data-page="${p}">${body}</div><div class="boot open" aria-hidden="true"><i></i><i></i><b>InteractUp</b></div>`).replace(/<title>[^<]*/, () => `<title>${titles[p]}`).replace('</head>', () => `${link}${more}</head>`)
  writeFileSync(p === 'home' ? 'dist/index.html' : `dist/${p}.html`, html)
}
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`)
if (site) writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...Object.keys(names)].map(p => `<url><loc>${site}/${p}</loc></url>`).join('')}</urlset>\n`)
await s.close()
const main = base.match(/assets\/index-[\w-]+\.(?:js|css)/g), small = readdirSync('dist/assets').filter(f => /^(partners|sound)-/.test(f)).map(f => `assets/${f}`), font = files.find(f => /^archivo-(?!more).*woff2$/.test(f))
const list = [...new Set([...main, ...Object.values(pageChunk).map(f => `assets/${f}`), ...small, `assets/${font}`])].map(f => `/${f}`), pages = ['/', ...Object.keys(names).map(p => `/${p}`)]
const id = createHash('sha256').update(JSON.stringify(list) + readFileSync('dist/index.html')).digest('hex').slice(0, 10)
writeFileSync('dist/sw.js', readFileSync('dist/sw.js', 'utf8').replace("ID = 'dev'", `ID = '${id}'`).replace('PAGES = []', `PAGES = ${JSON.stringify(pages)}`).replace('LIST = []', `LIST = ${JSON.stringify(list)}`))
console.log(`${pages.length} pages written as text, ${list.length} files kept for offline`)
