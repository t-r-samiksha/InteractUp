import { createRoot } from 'react-dom/client'
import './fonts/fonts.css'
import './styles.css'
import { boot, painted } from './lib/motion'
import { read } from './lib/router'
import App, { known, warm } from './App'

boot()
const root = document.getElementById('root')!, page = known(read())
// the words are already on screen: take over quietly once this page's file is here
painted.on = root.dataset.page === page
const font = Promise.race([document.fonts.load('600 40px "Archivo Variable"', 'InteractUp'), new Promise(r => setTimeout(r, 500))])
const start = () => { delete root.dataset.page; createRoot(root).render(<App />); if (!painted.on) document.querySelector('.boot.open')?.remove() }
if (painted.on) warm(page).catch(() => {}).finally(start)
else font.finally(start)

if (import.meta.env.PROD && !import.meta.env.VITE_HASH && 'serviceWorker' in navigator) addEventListener('load', () => setTimeout(async () => {
  try { await navigator.serviceWorker.register('/sw.js'); const w = await navigator.serviceWorker.ready; w.active?.postMessage(performance.getEntriesByType('resource').map(r => r.name)) } catch {}
}, 2500))
