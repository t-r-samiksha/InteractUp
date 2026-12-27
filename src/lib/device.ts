// What this phone or laptop can comfortably do. The rest of the site asks here before it loads or draws anything heavy.
type Conn = { saveData?: boolean; effectiveType?: string }
const nav = navigator as Navigator & { connection?: Conn; deviceMemory?: number }

/** A slow or metered connection: skip clips and background downloads. */
export const saver = () => { const c = nav.connection; return !navigator.onLine || !!c?.saveData || /2g|3g/.test(c?.effectiveType ?? '') }

const touch = matchMedia('(pointer: coarse)').matches, mem = nav.deviceMemory ?? 8
let slow = mem <= 2 || (nav.hardwareConcurrency ?? 8) <= 2 || (touch && mem <= 4)
try { slow ||= sessionStorage.getItem('iu-slow') === '1' } catch {}
/** A device that needs simpler 3D: no shadows or reflections, fewer pixels, about 30 pictures a second. */
export const weak = () => slow

/** Real reflections take over a second to prepare on a phone, so only computers get them. */
export const shiny = () => !slow && !touch

/** Watches real frame times and switches to the simpler 3D if the page cannot keep up. */
let sum = 0, n = 0
export function pace(ms: number) {
  if (slow || document.hidden || ms > 400) return
  sum += ms; if (++n < 100) return
  if (sum / n > 27) { slow = true; try { sessionStorage.setItem('iu-slow', '1') } catch {} }
  sum = n = 0
}
/** Waits for a quiet moment, so building a scene does not interrupt a scroll. */
export const quiet = (most = 900) => new Promise<void>(r => { 'requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: most }) : setTimeout(r, 120) })
