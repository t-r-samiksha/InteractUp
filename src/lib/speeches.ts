/** Every finished speech, kept on this device only. The first one always stays. s = score, w = words a minute, f = filler words. */
export type Log = { d: string; s: number; w: number | null; f?: number }
export const readLog = (): Log[] => { try { const x = JSON.parse(localStorage.getItem('iu-voice') ?? '[]'); return Array.isArray(x) ? x.filter(l => l && typeof l.d === 'string' && typeof l.s === 'number') : [] } catch { return [] } }
export const addLog = (l: Log) => { const a = [...readLog(), l], k = a.length > 30 ? [a[0], ...a.slice(-29)] : a; try { localStorage.setItem('iu-voice', JSON.stringify(k)) } catch {} return k }
