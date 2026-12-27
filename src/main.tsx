import { createRoot } from 'react-dom/client'
import './fonts/fonts.css'
import './styles.css'
import { boot } from './lib/motion'
import App from './App'

boot()
// wait briefly for the typeface, but never hold the page back for it
Promise.race([document.fonts.load('600 40px "Archivo Variable"', 'InteractUp'), new Promise(r => setTimeout(r, 500))]).finally(() => createRoot(document.getElementById('root')!).render(<App />))

if (import.meta.env.PROD && !import.meta.env.VITE_HASH && 'serviceWorker' in navigator) addEventListener('load', () => setTimeout(async () => {
  try { await navigator.serviceWorker.register('/sw.js'); const w = await navigator.serviceWorker.ready; w.active?.postMessage(performance.getEntriesByType('resource').map(r => r.name)) } catch {}
}, 5000))
