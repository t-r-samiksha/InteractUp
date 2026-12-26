// One shared "voice" that every visual on the site listens to.
// It rises when you speak into the mic, and also when you move the pointer, so the site is alive without permission.
const N = 64
class Voice {
  level = 0
  hist = new Float32Array(N)
  live = false
  private ctx?: AudioContext
  private an?: AnalyserNode
  private stream?: MediaStream
  private buf = new Uint8Array(512)
  private push = 0
  private acc = 0
  private subs = new Set<() => void>()
  sub = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f) } }
  private emit() { this.subs.forEach(f => f()) }
  poke(v: number) { if (!this.live) this.push = Math.min(1, Math.max(this.push, v)) }
  async start() {
    if (this.live) return true
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      this.ctx = new AudioContext()
      await this.ctx.resume()
      this.an = this.ctx.createAnalyser(); this.an.fftSize = 512; this.an.smoothingTimeConstant = 0.5
      this.ctx.createMediaStreamSource(this.stream).connect(this.an)
      this.live = true; this.emit(); return true
    } catch { this.stop(); return false }
  }
  stop() {
    this.stream?.getTracks().forEach(t => t.stop()); this.ctx?.close().catch(() => {})
    this.stream = this.ctx = this.an = undefined; this.live = false; this.emit()
  }
  tick(dt: number) {
    let target = this.push
    this.push *= Math.pow(0.02, dt)
    if (this.an) {
      this.an.getByteTimeDomainData(this.buf)
      let s = 0; for (const b of this.buf) s += ((b - 128) / 128) ** 2
      target = Math.min(1, Math.max(0, Math.sqrt(s / this.buf.length) - 0.008) * 6.5)
    }
    this.level += (target - this.level) * (1 - Math.pow(target > this.level ? 1e-7 : 0.004, dt))
    this.acc += dt
    while (this.acc > 1 / 45) { this.acc -= 1 / 45; this.hist.copyWithin(1, 0); this.hist[0] = this.level }
  }
}
export const voice = new Voice()
export const H_LEN = N
