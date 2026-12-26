import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/standard.css'
import './styles.css'
import { boot } from './lib/motion'
import App from './App'

boot()
Promise.race([document.fonts.load('600 40px "Archivo Variable"'), new Promise(r => setTimeout(r, 1500))]).finally(() => createRoot(document.getElementById('root')!).render(<App />))
