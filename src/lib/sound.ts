// Two small sounds made in the browser, so there is nothing to download: a bell and a room clapping.
let ctx: AudioContext | undefined
const get = () => { try { ctx ??= new AudioContext(); void ctx.resume(); return ctx } catch { return undefined } }
export function bell() {
  const c = get(); if (!c) return
  for (const [f, g] of [[880, 0.16], [2212, 0.07], [3320, 0.03]]) { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = f; a.gain.setValueAtTime(g, c.currentTime); a.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.3); o.connect(a).connect(c.destination); o.start(); o.stop(c.currentTime + 1.4) }
}
export function applause(people: number, joy: number) {
  const c = get(); if (!c) return
  const secs = 2.4 + joy * 1.8, R = c.sampleRate, b = c.createBuffer(2, Math.floor(secs * R), R), each = Math.min(46, 4 + people * 0.4)
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch)
    for (let p = 0; p < each; p++) { const gap = 0.17 + Math.random() * 0.12, amp = 0.25 + Math.random() * 0.75; for (let t = Math.random() * 0.45; t < secs - 0.05; t += gap * (0.9 + Math.random() * 0.2)) { const at = Math.floor(t * R), n = Math.floor(0.018 * R), env = Math.min(1, t * 3) * Math.min(1, (secs - t) / 1.3); for (let i = 0; i < n && at + i < d.length; i++) d[at + i] += (Math.random() * 2 - 1) * Math.exp(-i / (R * 0.0035)) * amp * env } }
  }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.6; g.gain.value = 0.4 / Math.sqrt(each); s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start()
}
