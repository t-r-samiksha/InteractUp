import * as THREE from 'three'
import { calm } from '../lib/motion'
import { DIR, best, free, rooms, type Move } from '../data/maze'
import { C, Crowd, Scene3, box, ease, mat, miniMic, rnd } from './kit'

export type Ev = { type: 'tick' | 'bump' | 'move' | 'won' | 'lost'; left: number; used: number; bumps: number; best: number }
const SECS = 60

/** Blind Commander: you can see the room, your teammate cannot. */
export default class Command extends Scene3 {
  say: (e: Ev) => void = () => {}
  live = false; used = 0; bumps = 0; left = SECS
  private map = rooms[0]; private n = 0; private min = 0; private room = new THREE.Group(); private crowd: Crowd; private x = 0; private y = 0; private d = 0; private ang = Math.PI / 2
  private q: Move[] = []; private act: { m: Move; t: number; fx: number; fz: number; tx: number; tz: number; fa: number; ta: number; hit: boolean } | null = null; private mic = miniMic(); private spot!: THREE.Mesh; private back = 12; private trail!: THREE.InstancedMesh; private steps = 0; private sec = SECS; private won = 0; private spin = 0; private low = 1.1
  constructor(c: HTMLCanvasElement) {
    super(c, true); this.s.environmentIntensity = 0.62; this.sun(-4, 9, 5, 2.5, 7)
    const w = 7, h = 5, g = new THREE.Group(); this.s.add(g)
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(rounded(w + 0.7, h + 0.7, 0.5), { depth: 0.42, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 14 }), mat(C.wine, 0.55)); slab.rotation.x = Math.PI / 2; slab.position.y = -0.1; slab.receiveShadow = true; g.add(slab)
    const tile = new THREE.InstancedMesh(new THREE.BoxGeometry(0.93, 0.1, 0.93), mat(0xffffff, 0.75), w * h), o = new THREE.Object3D(), cc = new THREE.Color(); tile.receiveShadow = true
    for (let i = 0; i < w * h; i++) { const x = i % w, y = Math.floor(i / w); o.position.set(...this.at(x, y, -0.05)); o.updateMatrix(); tile.setMatrixAt(i, o.matrix); tile.setColorAt(i, cc.set((x + y) % 2 ? 0xffb9c9 : 0xfff4ec)) }
    g.add(tile, this.room, this.mic)
    this.spot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.52, 3.4, 40, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { o: { value: 0.5 } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o; varying vec2 u; void main(){ gl_FragColor=vec4(1.,.35,.25,o*(1.-u.y)*.75); }' })); this.spot.position.set(...this.at(6, 4, 1.7)); g.add(this.spot)
    this.mic.position.set(...this.at(6, 4)); this.mic.scale.setScalar(0.95)
    this.trail = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 0.015, 18), mat(C.coral, 0.6), 80); this.trail.count = 0; g.add(this.trail)
    // the walker, and three friends waiting by the mic
    this.crowd = new Crowd(g, 4, true); this.crowd.blindfold(0, g); this.crowd.dress(0, C.coral)
    this.crowd.p.forEach((p, i) => { p.showT = 1; p.wait = 0.5 + i * 0.14; p.s = i ? 0.82 : 0.92; p.careT = 1; if (i) { const a = [[7.05, 3.3], [7.12, 4.35], [6.15, 5.05]][i - 1]; const [x, , z] = this.at(a[0], a[1]); Object.assign(p, { x, z, y: -0.1, ry: [-1.2, -1.6, 2.6][i - 1] }) } })
    this.crowd.dress(1, C.pink); this.crowd.dress(2, 0xffffff); this.crowd.dress(3, 0xff8a5c)
    this.reset(0)
  }
  private at(x: number, y: number, h = 0): [number, number, number] { return [x - 3, h, y - 2] }
  reset(n = this.n + 1) {
    this.n = n % rooms.length; this.map = rooms[this.n]; this.min = best(this.map)
    this.room.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose() }); this.room.clear()
    const M = { a: mat(C.coral, 0.6), b: mat(0xb42e55, 0.65), c: mat(C.wine2, 0.7), l: mat(C.lemon, 0.6), p: mat(C.pink, 0.7), g: mat(0x3f7d54, 0.8), w: mat(0xffffff, 0.6) }
    this.map.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch !== '#') return
      const g = new THREE.Group(); g.position.set(...this.at(x, y)); this.room.add(g); const k = Math.floor(rnd(x * 5 + y * 11 + n) * 5), add = (geo: THREE.BufferGeometry, m: THREE.Material, px: number, py: number, pz: number) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o }
      if (k === 0) { box(0.62, 0.62, 0.62, M.b, 0, 0.31, 0, g); box(0.42, 0.42, 0.42, M.l, 0.05, 0.83, -0.02, g).rotation.y = 0.5 }
      else if (k === 1) { add(new THREE.CylinderGeometry(0.22, 0.17, 0.32, 24), M.a, 0, 0.16, 0); for (let i = 0; i < 6; i++) { const l = add(new THREE.SphereGeometry(0.17, 14, 10), M.g, Math.cos(i * 1.05) * 0.16, 0.56 + (i % 3) * 0.14, Math.sin(i * 1.05) * 0.16); l.scale.set(0.75, 1.5, 0.75) } }
      else if (k === 2) { add(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 32), M.w, 0, 0.56, 0); add(new THREE.CylinderGeometry(0.05, 0.05, 0.54, 12), M.c, 0, 0.27, 0); add(new THREE.CylinderGeometry(0.22, 0.24, 0.05, 24), M.c, 0, 0.025, 0); add(new THREE.CylinderGeometry(0.06, 0.05, 0.13, 14), M.a, 0.12, 0.66, 0.05) }
      else if (k === 3) { for (let i = 0; i < 3; i++) { box(0.52, 0.06, 0.5, i % 2 ? M.p : M.a, 0, 0.32 + i * 0.13, 0, g); box(0.52, 0.42, 0.06, i % 2 ? M.p : M.a, 0, 0.55 + i * 0.13, -0.24, g) } for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8), M.c, a * 0.22, 0.16, b * 0.21) }
      else { box(0.66, 0.98, 0.46, M.c, 0, 0.49, 0, g); const s = add(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 30), M.w, 0, 0.35, 0.23); s.rotation.x = Math.PI / 2; const u = add(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 24), M.w, 0, 0.73, 0.23); u.rotation.x = Math.PI / 2 }
    }))
    this.x = this.y = this.d = 0; this.ang = Math.PI / 2; this.q = []; this.act = null; this.used = this.bumps = this.steps = this.won = 0; this.trail.count = 0; this.left = this.sec = SECS; this.live = false
    const p = this.crowd.p[0], [px, , pz] = this.at(0, 0); Object.assign(p, { x: px, z: pz, ry: this.ang, hop: 0, clapT: 0, careT: 0.75 }); this.crowd.p.forEach((c, i) => { if (i) { c.clapT = 0; c.hop = 0 } })
  }
  go() { this.live = true }
  tell(m: Move) { if (!this.live || this.q.length > 7) return; this.used++; this.q.push(m) }
  halt() { this.used -= this.q.length; this.q = []; this.emit('move') }
  private emit(type: Ev['type']) { this.say({ type, left: this.sec, used: this.used, bumps: this.bumps, best: this.min }) }
  layout() { this.cam.fov = 30; this.back = this.fit(this.W < 600 ? 9.2 : 10.3, this.W < 600 ? 8 : 7.2) }
  step(dt: number) {
    const p = this.crowd.p[0], t = this.t
    if (this.live) { this.left -= dt; const s = Math.max(0, Math.ceil(this.left)); if (s !== this.sec) { this.sec = s; this.emit('tick') } if (this.left <= 0) { this.live = false; this.q = []; p.careT = 0.2; this.emit('lost') } }
    if (!this.act && this.q.length) {
      const m = this.q.shift()!, turn = m === 'right' ? 1 : m === 'left' ? 3 : 0, nd = (this.d + turn) % 4, nx = this.x + DIR[this.d][0], ny = this.y + DIR[this.d][1], ok = m !== 'go' || free(this.map, nx, ny), [tx, , tz] = this.at(m === 'go' ? nx : this.x, m === 'go' ? ny : this.y)
      this.act = { m, t: 0, fx: p.x, fz: p.z, tx, tz, fa: this.ang, ta: this.ang - (m === 'right' ? 1 : m === 'left' ? -1 : 0) * (Math.PI / 2), hit: !ok }
      if (m === 'go' && ok) { this.x = nx; this.y = ny } this.d = nd
    }
    const a = this.act
    if (a) {
      a.t = Math.min(1, a.t + dt / (a.m === 'go' ? 0.4 : 0.3)); const e = a.t * a.t * (3 - 2 * a.t), out = a.hit ? Math.sin(a.t * Math.PI) * 0.36 : e
      p.x = a.fx + (a.tx - a.fx) * out; p.z = a.fz + (a.tz - a.fz) * out; p.ry = a.fa + (a.ta - a.fa) * e; p.hop = a.m === 'go' ? Math.sin(a.t * Math.PI) * 0.13 : 0; p.leanT = a.hit && a.t > 0.4 ? -0.3 : a.m === 'go' ? 0.12 : 0; p.rollT = a.hit ? 0.3 : 0
      if (a.t >= 1) {
        this.ang = a.ta; this.act = null; p.leanT = p.rollT = 0
        if (a.hit) { this.bumps++; this.left = Math.max(0.01, this.left - 3); this.q = []; this.emit('bump') }
        else {
          if (a.m === 'go' && this.steps < 80) { const o = new THREE.Object3D(); o.position.set(a.fx, 0.008, a.fz); o.updateMatrix(); this.trail.setMatrixAt(this.steps, o.matrix); this.trail.count = ++this.steps; this.trail.instanceMatrix.needsUpdate = true }
          if (this.live && this.map[this.y][this.x] === 'G') { this.live = false; this.q = []; this.won = 0.001; this.emit('won') } else this.emit('move')
        }
      }
    }
    // arms out in the dark
    p.clapT = this.won ? 1 : 0; if (!this.won && !p.clapT) p.pitchT = Math.sin(t * 1.3) * 0.08 * (calm ? 0 : 1)
    if (this.won) { this.won += dt; this.crowd.p.forEach((c, i) => { c.clapT = 1; c.careT = 1; if (!calm) c.hop = Math.abs(Math.sin(t * 6 + i)) * 0.24 }) }
    else this.crowd.p.forEach((c, i) => { if (i) { c.yawT = 0; const dx = p.x - c.x, dz = p.z - c.z; let r = Math.atan2(dx, dz) - c.ry; r = Math.atan2(Math.sin(r), Math.cos(r)); c.ry += r * ease(dt, 3); c.careT = this.live ? 0.9 : 0.8 } })
    this.crowd.update(t, dt)
    this.mic.rotation.y = calm ? 0 : t * 0.7; (this.spot.material as THREE.ShaderMaterial).uniforms.o.value = 0.42 + (calm ? 0 : Math.sin(t * 2.4) * 0.12)
    this.spin += ((this.won ? 0.5 : 0) - this.spin) * ease(dt, 1.6)
    const r = this.back * (this.live ? 0.96 : 1), an = this.mx * 0.2 + this.spin * 0.35, up = 0.92 - this.my * 0.05
    this.cam.position.set(Math.sin(an) * Math.cos(up) * r, Math.sin(up) * r, Math.cos(an) * Math.cos(up) * r); this.low += ((this.live ? 0 : 1.1) - this.low) * ease(dt, 3); this.cam.lookAt(0, 0.1 - this.low, this.low * 0.5)
  }
}
function rounded(w: number, h: number, r: number) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s }
