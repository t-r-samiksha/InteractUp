import * as THREE from 'three'
import { calm } from '../lib/motion'
import { voice } from '../lib/voice'
import { C, Crowd, Scene3, ease, rnd } from './kit'

export type Room = 4 | 12 | 120
export type Act = 'idle' | 'hush' | 'live' | 'done'
const ALL = 120

/** The view from the stage. The audience follows your voice: they lean in, drift off, tilt their heads at an "um", and clap. */
export default class Hall extends Scene3 {
  room: Room = 12; act: Act = 'idle'
  /** how much of the room is with you, 0 to 1 */ focus = 0.55
  private quiet = 0; private held = 0; private heldT = 0; private crowd: Crowd; private house = 1; private lights: THREE.Light[] = []; private beams: THREE.Mesh[] = []; private bulbs!: THREE.InstancedMesh; private dist = 8; private distT = 8; private look = new THREE.Vector3(0, 1, -3)
  private bits!: THREE.Points; private bitT = 9; private bitV!: Float32Array; private cheer = 0; private seats: { x: number; y: number; z: number; ry: number }[][] = []
  constructor(c: HTMLCanvasElement) {
    super(c); this.s.fog = new THREE.Fog(0x2b0616, 9, 27); this.s.environmentIntensity = 0.35
    this.crowd = new Crowd(this.s, ALL)
    const key = new THREE.DirectionalLight(0xffe7c8, 2.6), warm = new THREE.DirectionalLight(0xff5f6e, 2.2), top = new THREE.HemisphereLight(0xffc2cf, 0x2b0616, 0.9)
    key.position.set(1, 5, 8); warm.position.set(-7, 4, -6); this.s.add(key, warm, top); this.lights = [key, warm, top]
    // raked floor steps
    const step = new THREE.MeshStandardMaterial({ color: 0x4a0f2b, roughness: 0.9 })
    for (let r = 0; r < 9; r++) { const m = new THREE.Mesh(new THREE.RingGeometry(3.2 + r * 1.12, 4.32 + r * 1.12, 80, 1, Math.PI * 0.08, Math.PI * 0.84), step); m.rotation.x = -Math.PI / 2; m.position.set(0, r * 0.3 - 0.01, 3.4); this.s.add(m); const f = new THREE.Mesh(new THREE.CylinderGeometry(3.2 + r * 1.12, 3.2 + r * 1.12, 0.3, 80, 1, true, Math.PI * 0.58, Math.PI * 0.84), new THREE.MeshStandardMaterial({ color: 0x7a1a3c, roughness: 0.9, side: THREE.DoubleSide })); f.position.set(0, r * 0.3 - 0.15, 3.4); this.s.add(f) }
    // rows of warm bulbs on the back wall
    this.bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd98a, fog: false }), 96); const o = new THREE.Object3D()
    for (let i = 0; i < 96; i++) { const row = i % 3, a = (Math.floor(i / 3) / 31 - 0.5) * 2.3; o.position.set(Math.sin(a) * 15, 4.6 + row * 1.15 + Math.cos(a) * 0.9, 3.4 - Math.cos(a) * 15); o.scale.setScalar(1 - row * 0.2); o.updateMatrix(); this.bulbs.setMatrixAt(i, o.matrix) }
    this.s.add(this.bulbs)
    // two stage lights pointing back at the room
    for (const side of [-1, 1]) {
      const g = new THREE.CylinderGeometry(0.1, 2.3, 13, 40, 1, true); g.translate(0, -6.5, 0)
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { o: { value: 0.12 } }, vertexShader: 'varying vec2 u; varying float f; void main(){u=uv; f=abs(normalize(normalMatrix*normal).z); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o; varying vec2 u; varying float f; void main(){ gl_FragColor=vec4(1.,.78,.6,o*pow(u.y,1.4)*f*f); }' }))
      m.position.set(side * 7, 7.6, 4); m.rotation.set(0.75, 0, side * -0.42, 'YXZ'); this.s.add(m); this.beams.push(m)
    }
    // paper for the standing ovation
    const n = 420, pos = new Float32Array(n * 3).fill(-50), col = new Float32Array(n * 3), cc = new THREE.Color(); this.bitV = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { cc.set([C.coral, C.pink, C.lemon, C.white][i % 4]); col.set([cc.r, cc.g, cc.b], i * 3) }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.BufferAttribute(col, 3))
    this.bits = new THREE.Points(bg, new THREE.PointsMaterial({ size: 0.11, vertexColors: true, fog: false })); this.bits.frustumCulled = false; this.bits.visible = false; this.s.add(this.bits)
    this.place(); this.enter(12, true)
  }
  private place() {
    const face = (x: number, z: number) => Math.atan2(-x, 7.5 - z), rows = (list: number[], r0: number, gap: number, wide: number) => list.flatMap((n, r) => Array.from({ length: n }, (_, i) => { const a = (n === 1 ? 0 : i / (n - 1) - 0.5) * wide + (r % 2 ? wide / n / 2.4 : 0), R = r0 + r * gap, x = Math.sin(a) * R, z = 3.4 - Math.cos(a) * R; return { x, y: r * 0.3, z, ry: face(x, z) } }))
    this.seats = [rows([4], 3.75, 1, 0.92), rows([5, 7], 3.75, 1.12, 1.3), rows([9, 11, 13, 15, 16, 18, 19, 19], 3.75, 1.12, 1.75)]
  }
  enter(room: Room, now = false) {
    this.room = room; const s = this.seats[room === 4 ? 0 : room === 12 ? 1 : 2]
    this.crowd.p.forEach((p, i) => { const q = s[i]; if (!q) { p.showT = 0; p.wait = 0; return } const was = p.showT; Object.assign(p, was && !now ? {} : q); if (was && !now) this.slide.push({ p, q }); p.showT = 1; if (!was) { p.show = 0; p.wait = now ? 0.3 + i * 0.05 : 0.15 + rnd(i) * 0.9 } })
    this.distT = room === 4 ? 6.7 : room === 12 ? 7.4 : 8.6
  }
  private slide: { p: Crowd['p'][number]; q: { x: number; y: number; z: number; ry: number } }[] = []
  begin() { this.act = 'live'; this.focus = 0.6; this.quiet = this.held = this.heldT = 0 }
  /** Someone noticed the filler word. */
  um() { this.crowd.p.forEach((p, i) => { if (p.showT && rnd(i + this.t) < 0.3) { p.rollT = rnd(i) > 0.5 ? 0.32 : -0.32; setTimeout(() => (p.rollT = 0), 900 + rnd(i) * 500) } }); this.focus -= 0.05 }
  gasp() { this.crowd.p.forEach((p, i) => { p.hop = 0.12 + rnd(i) * 0.12 }); this.focus = Math.min(1, this.focus + 0.1) }
  get kept() { return this.heldT ? Math.round((this.held / this.heldT) * 100) : 0 }
  finish(joy: number) {
    this.act = 'done'; this.cheer = joy; if (joy < 0.6 || calm) return
    const a = this.bits.geometry.attributes.position as THREE.BufferAttribute, v = this.bitV
    for (let i = 0; i < a.count; i++) { a.setXYZ(i, (rnd(i) - 0.5) * 11, 5.5 + rnd(i + 9) * 4.5, -4 + rnd(i + 5) * 7); v.set([(rnd(i + 2) - 0.5) * 0.7, -1.1 - rnd(i + 3) * 0.9, rnd(i + 4) * 6], i * 3) }
    this.bitT = 0; this.bits.visible = true
  }
  layout() { this.cam.fov = this.W > this.H ? 36 : 52 }
  step(dt: number) {
    const live = this.act === 'live', k = ease(dt, 3), t = this.t, sway = calm ? 0 : 1
    if (live) {
      if (voice.level > 0.07) { this.quiet = 0; this.focus += dt * 0.16 } else { this.quiet += dt; if (this.quiet > 1.4) this.focus -= dt * 0.17 }
      this.focus = Math.min(1, Math.max(0.05, this.focus))
    } else if (this.act !== 'done') this.focus += ((this.act === 'hush' ? 0.75 : 0.5) - this.focus) * k
    let with_ = 0, all = 0
    this.crowd.p.forEach((p, i) => {
      if (!p.showT) return
      const f = p.seed * 50; all++; p.hop += (0 - p.hop) * ease(dt, 8)
      if (this.act === 'idle') { // before the talk: chatting, looking around, noticing you
        const turn = Math.sin(t * 0.35 + f), near = Math.sin(t * 0.21 + f * 2) > 0.1
        p.careT = 0.7; p.phoneT = rnd(i + 40) > 0.86 ? 1 : 0; p.clapT = 0; p.leanT = 0; p.yawT = near ? this.mx * 0.45 : turn * 0.95 * sway; p.pitchT = near ? this.my * 0.12 : 0
      } else if (this.act === 'done') { const c = 0.25 + this.cheer * 0.9; p.clapT = p.seed < c ? 1 : 0; p.careT = 1; p.phoneT = 0; p.yawT = p.pitchT = 0; p.leanT = 0; if (this.cheer > 0.75 && !calm) p.hop = Math.max(p.hop, Math.abs(Math.sin(t * 5.5 + f)) * 0.2) }
      else {
        const th = 0.08 + p.seed * 0.72, into = this.focus > th; if (into) with_++
        p.careT = into ? 0.55 + this.focus * 0.45 : 0.1; p.phoneT = live && this.focus < th - 0.12 ? 1 : 0; p.clapT = 0
        p.leanT = into ? 0.05 + this.focus * 0.12 : -0.07; p.yawT = into ? 0 : Math.sin(t * 0.5 + f) * 0.8 * sway
        p.pitchT = into && live ? Math.max(0, Math.sin(t * 2.6 + f)) * 0.14 * this.focus * sway : 0
      }
    })
    if (live && all) { this.held += (with_ / all) * dt; this.heldT += dt }
    this.slide = this.slide.filter(({ p, q }) => { const j = ease(dt, 4); p.x += (q.x - p.x) * j; p.y += (q.y - p.y) * j; p.z += (q.z - p.z) * j; p.ry += (q.ry - p.ry) * j; return Math.abs(q.x - p.x) + Math.abs(q.z - p.z) > 0.004 })
    this.crowd.update(t, dt)
    this.house += ((this.act === 'live' ? 0.62 : this.act === 'hush' ? 0.5 : 1) - this.house) * k
    this.lights[0].intensity = 2.6 * this.house + (live ? voice.level * 1.6 : 0); this.lights[1].intensity = 2.2 + (1 - this.house) * 3; this.lights[2].intensity = 0.9 * this.house
    this.beams.forEach((b, i) => { b.rotation.z = (i ? -0.42 : 0.42) + Math.sin(t * 0.3 + i * 2) * 0.07 * sway; (b.material as THREE.ShaderMaterial).uniforms.o.value = 0.1 + (1 - this.house) * 0.2 + voice.level * 0.12 })
    ;(this.bulbs.material as THREE.MeshBasicMaterial).color.setRGB(1, 0.8, 0.5).multiplyScalar(0.35 + this.house * 0.55 + voice.level * 0.5)
    if (this.bits.visible) { this.bitT += dt; const a = this.bits.geometry.attributes.position as THREE.BufferAttribute, v = this.bitV; for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) + (v[i * 3] + Math.sin(this.bitT * 3 + v[i * 3 + 2]) * 0.5) * dt, a.getY(i) + v[i * 3 + 1] * dt, a.getZ(i)); a.needsUpdate = true; if (this.bitT > 9) this.bits.visible = false }
    const tall = this.W < this.H; this.dist += (this.distT * (tall ? 1.12 : 1) - (live ? 0.45 : 0) - this.dist) * ease(dt, 2.2)
    this.cam.position.set(this.mx * 0.5, 2.55 - this.my * 0.16, this.dist); this.look.set(this.mx * 0.15, tall ? 0.55 : 0.98, -2); this.cam.lookAt(this.look)
  }
}
