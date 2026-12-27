// Packs the media folder into dist-single/index.html so the site opens from one file, offline.
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
const root = 'public/media', type = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.svg': 'image/svg+xml' }
const map = {}
for (const f of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!f.isFile() || !type[extname(f.name)] || f.name === 'og.jpg') continue
  const p = join(f.parentPath, f.name)
  map[relative(root, p).replaceAll('\\', '/')] = `data:${type[extname(f.name)]};base64,${readFileSync(p, 'base64')}`
}
const out = 'dist-single/index.html', html = readFileSync(out, 'utf8'), icon = `data:image/svg+xml;base64,${readFileSync('public/icon.svg', 'base64')}`
writeFileSync(out, html.replace(/<link rel="preload"[^>]*>\s*/, '').replace('href="/icon.svg"', () => `href="${icon}"`).replace('<head>', () => `<head>\n<script>window.__media=${JSON.stringify(map)}</script>`))
rmSync('dist-single/media', { recursive: true, force: true })
console.log(`${out}: ${Object.keys(map).length} media files packed`)
