import * as THREE from 'three'
import { guests } from '../data/floor'
import { calm } from '../lib/motion'
import { talk } from '../lib/mika'
import { C, Crowd, Scene3, box, ease, mat, miniMic, myHands, rnd, sign } from './kit'

const X = 7, BACK = -8, DOOR = 7.2, TALL = 4.6, EYE = 1.62, N = guests.length
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
type Tag = { x: number; y: number; show: boolean }

/** A hall you walk through with your own eyes. The people in it turn, walk and answer. */
export default class Floor extends Scene3 {
  /** forward and turn, -1 to 1, from the keyboard */ keys = { f: 0, t: 0 }
  mode: 'door' | 'roam' | 'chat' | 'floor' = 'door'; speaker = -1
  onTags: (t: Tag[]) => void = () => {}; onNear: (i: number) => void = () => {}; onArrive: () => void = () => {}
  private pos = { x: 0, z: 11.5 }; private yaw = 0; private look = 0; private pitch = 0; private bob = 0; private pace = 0
  private goal: { x: number; z: number } | null = null; private eye: { x: number; z: number } | null = null; private with = -1; private near = -1
  private crowd: Crowd; private g = guests.map(q => ({ x: q.at[0] as number, z: q.at[1] as number, tx: q.at[0] as number, tz: q.at[1] as number, face: 0, v: 0 }))
  private hands: THREE.Group[]; private act = { k: '' as '' | 'wave' | 'clap', t: 9 }; private lamps: THREE.PointLight[] = []; private mats: THREE.MeshStandardMaterial[] = []; private screen2!: THREE.Mesh; private blobs: THREE.Mesh[] = []; private ray = new THREE.Raycaster(); private roamAt = 9; private v2 = new THREE.Vector3(); private side = 0; private slide = { x: 0, y: 0, set: false }; private over: THREE.Mesh
  constructor(c: HTMLCanvasElement) {
    super(c); const s = this.s; s.background = new THREE.Color(0x2b0616); s.fog = new THREE.Fog(0x2b0616, 12, 30); s.environmentIntensity = 0.42
    s.add(new THREE.HemisphereLight(0xffe3d6, 0x5a1534, 1.5)); const key = new THREE.DirectionalLight(0xffe9cc, 1.5); key.position.set(3, 8, 6); s.add(key)
    const wine = mat(C.wine2, 0.75), wood = mat(0xf0c9a4, 0.5), cream = mat(0xfff1e6, 0.7), coral = mat(C.coral, 0.7), lemon = mat(C.lemon, 0.7), pink = mat(C.pink, 0.75), dark = mat(C.wine, 0.6), gold = mat(0xffcf70, 0.4, 0.4), leaf = mat(0x3f7d54, 0.8), still = new THREE.Group(); s.add(still)
    const cyl = (a: number, b: number, h: number, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 24), m); o.position.set(x, y, z); still.add(o); return o }
    const D = DOOR - BACK, mid = (DOOR + BACK) / 2
    box(X * 2, 0.1, D, wood, 0, -0.05, mid, still); box(X * 2, 0.1, D, mat(0x3a0a20, 0.9), 0, TALL + 0.05, mid, still)
    for (const e of [-1, 1]) { box(0.15, TALL, D, mat(e < 0 ? 0xb42e55 : 0xff8a5c, 0.85), e * X, TALL / 2, mid, still); box(0.18, 0.22, D, cream, e * (X - 0.02), 0.11, mid, still); for (let k = 0; k < 4; k++) { box(0.24, TALL, 0.5, wine, e * (X - 0.1), TALL / 2, BACK + 2 + k * 3.8, still); if (k < 3) { box(0.06, 1.5, 2, [lemon, pink, cream][(k + (e > 0 ? 1 : 0)) % 3], e * (X - 0.12), 2.35, BACK + 3.9 + k * 3.8, still); box(0.08, 0.7, 0.7, [coral, wine, pink][k], e * (X - 0.14), 2.35, BACK + 3.9 + k * 3.8, still) } } }
    // the way in
    for (const e of [-1, 1]) { box(X - 1.5, TALL, 0.2, dark, e * (X + 1.5) / 2, TALL / 2, DOOR, still); box(0.16, 3.1, 0.34, gold, e * 1.5, 1.55, DOOR, still) } box(3, TALL - 3.1, 0.2, dark, 0, TALL - (TALL - 3.1) / 2, DOOR, still); box(3.2, 0.16, 0.34, gold, 0, 3.1, DOOR, still); box(3, 0.08, 6, coral, 0, -0.03, DOOR + 2.9, still)
    const over = sign('The Open Floor', 3.3, 0.66, '#f3ee6b', '#2b0616', 160); over.position.set(0, 3.62, DOOR + 0.12); s.add(over); this.over = over
    // the stage and its screen
    box(X * 2, TALL, 0.2, mat(0x7a1a3c, 0.9), 0, TALL / 2, BACK, still); box(8, 0.45, 2.1, mat(0xe0a678, 0.6), 0, 0.22, BACK + 1.1, still); for (const e of [-1, 1]) for (let k = 0; k < 4; k++) cyl(0.2, 0.24, TALL, k % 2 ? coral : mat(0xb8291c, 0.75), e * (6.6 - k * 0.38), TALL / 2, BACK + 0.45 + (k % 2) * 0.14)
    box(6.3, 2.35, 0.1, gold, 0, 2.55, BACK + 0.2, still); this.screen2 = sign('Say hello\nto someone', 6, 2.05, '#2b0616', '#f3ee6b', 420); this.screen2.position.set(0, 2.55, BACK + 0.27); s.add(this.screen2); const mic = miniMic(); mic.position.set(2.9, 0.45, BACK + 1.5); mic.scale.setScalar(1.2); s.add(mic)
    // two sides to stand on
    for (const [e, t, col] of [[-1, 'Agree', C.coral], [1, 'Disagree', C.lemon]] as const) { const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, emissive: col, emissiveIntensity: 0 }); this.mats.push(m); box(4.3, 0.02, 5.2, m, e * 2.5, 0.012, -2.2, still); const w = sign(t, 3, 0.75, e < 0 ? '#ff4b33' : '#f3e84a', '#2b0616', 160); w.rotation.x = -Math.PI / 2; w.position.set(e * 2.5, 0.03, -0.1); s.add(w) }
    // a corner to stand and talk in
    for (const [x, z] of [[-5.4, 4.2], [5.5, 1.1]]) { cyl(0.45, 0.45, 0.06, cream, x, 1.05, z); cyl(0.05, 0.05, 1.05, gold, x, 0.52, z); cyl(0.3, 0.32, 0.04, gold, x, 0.02, z); cyl(0.07, 0.055, 0.14, coral, x - 0.15, 1.15, z + 0.1); cyl(0.07, 0.055, 0.14, lemon, x + 0.16, 1.15, z - 0.08) }
    for (const [x, z] of [[-6.3, 6.4], [6.3, 6.4], [6.2, -5.2], [-6.2, -5.2]]) { cyl(0.32, 0.24, 0.55, pink, x, 0.28, z); for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), leaf); l.scale.set(0.6, 1.9, 0.6); l.position.set(x + Math.cos(k * 1.05) * 0.2, 0.98 + (k % 2) * 0.2, z + Math.sin(k * 1.05) * 0.2); l.rotation.z = -Math.cos(k * 1.05) * 0.45; still.add(l) } }
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a }), 66), o = new THREE.Object3D(); for (let i = 0; i < 66; i++) { const row = Math.floor(i / 22), u = (i % 22) / 21; o.position.set((u - 0.5) * X * 2, TALL - 0.35 - Math.sin(u * Math.PI * 3) ** 2 * 0.45, BACK + 3.5 + row * 3.8); o.updateMatrix(); bulbs.setMatrixAt(i, o.matrix) } s.add(bulbs)
    for (const [x, z, col] of [[-3, -2, 0xffc9a0], [3, -2, 0xffe6a0], [0, 4, 0xffd0c0]] as const) { const l = new THREE.PointLight(col, 9, 9, 1.4); l.position.set(x, 3.7, z); s.add(l); this.lamps.push(l) }
    still.traverse(q => { q.updateMatrix(); q.matrixAutoUpdate = false })
    const shade = new THREE.CanvasTexture((() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d')!, r = g.createRadialGradient(32, 32, 3, 32, 32, 32); r.addColorStop(0, 'rgba(43,6,22,.5)'); r.addColorStop(1, 'rgba(43,6,22,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return cv })())
    this.crowd = new Crowd(s, N); guests.forEach((q, i) => { Object.assign(this.crowd.p[i], { x: q.at[0], z: q.at[1], s: 1.42, showT: 1, careT: 0.8, ry: rnd(i) * 6 }); this.crowd.dress(i, q.shirt); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; b.position.y = 0.04 + i * 0.001; s.add(b); this.blobs.push(b) })
    s.add(this.cam); this.hands = myHands(this.cam)
  }
  /** Writes on the big screen. */
  write(t: string) { const m = this.screen2.material as THREE.MeshBasicMaterial, old = m.map, n = sign(t, 6, 2.05, '#2b0616', '#f3ee6b', 420), nm = n.material as THREE.MeshBasicMaterial; m.map = nm.map; m.needsUpdate = true; old?.dispose(); n.geometry.dispose(); nm.dispose() }
  enter() { this.mode = 'roam'; this.goal = { x: 0, z: 4.4 }; this.eye = { x: 0, z: BACK } }
  /** Walk up to someone and stand at talking distance. */
  meet(i: number) { const q = this.g[i]; q.tx = q.x; q.tz = q.z; let dx = this.pos.x - q.x, dz = this.pos.z - q.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; this.mode = 'chat'; this.with = this.speaker = i; this.look = 0; this.goal = { x: Math.max(-X + 0.8, Math.min(X - 0.8, q.x + dx * 1.75)), z: q.z + dz * 1.75 }; this.eye = q }
  /** Everyone takes a side. `sides` is true for agree. */
  sides(mine: boolean, sides: boolean[]) { this.mode = 'floor'; this.with = -1; this.look = 0; this.side = mine ? -1 : 1; this.goal = { x: this.side * 0.75, z: 3.3 }; this.eye = { x: 0, z: -3 }; sides.forEach((s, i) => this.cross(i, s)) }
  /** Everyone stands in a half circle, with you in the gap. */
  huddle() { this.mode = 'floor'; this.with = this.speaker = -1; this.look = 0; this.side = 0; this.goal = { x: 0, z: 2.7 }; this.eye = { x: 0, z: -3 }; this.g.forEach((q, i) => { const a = [-1.12, 0.55, 1.12, -0.55, 0][i]; q.tx = Math.sin(a) * 2.5; q.tz = 1.1 - Math.cos(a) * 2.7 }) }
  /** Skips the walk in, for when the scene arrives after the visitor did. */
  arrive() { this.pos = { x: 0, z: 4.4 }; this.mode = 'roam' }
  cross(i: number, agree: boolean) { const q = this.g[i]; q.tx = (agree ? -1 : 1) * (1.5 + (i % 3) * 1.05); q.tz = -0.9 - Math.floor(i / 2) * 1.15 }
  heed(i: number) { this.speaker = i; if (this.mode === 'floor') this.eye = i < 0 ? { x: 0, z: -3 } : this.g[i] }
  leave() { if (this.mode === 'floor') guests.forEach((q, i) => { this.g[i].tx = q.at[0]; this.g[i].tz = q.at[1] }); this.mode = 'roam'; this.with = this.speaker = -1; this.eye = null; this.side = 0; if (this.goal) this.goal = null }
  gesture(k: 'wave' | 'clap') { this.act = { k, t: 0 } }
  turn(d: number) { if (this.mode === 'roam') { this.eye = null; this.yaw += d } else this.look = Math.max(-0.9, Math.min(0.9, this.look + d)) }
  /** What did they tap: a person, or a place to walk to. */
  tap(x: number, y: number) {
    this.ray.setFromCamera(new THREE.Vector2((x / this.W) * 2 - 1, -(y / this.H) * 2 + 1), this.cam); const r = this.ray.ray; let best = -1, bd = 99
    this.g.forEach((q, i) => { const a = new THREE.Vector3(q.x, 0.2, q.z), b = new THREE.Vector3(q.x, 1.7, q.z), on = new THREE.Vector3(); const d = r.distanceSqToSegment(a, b, on); if (d < 0.13 && on.distanceTo(r.origin) < bd) { bd = on.distanceTo(r.origin); best = i } })
    if (best >= 0) return best
    if (this.mode === 'roam' && r.direction.y < -0.02) { const k = -r.origin.y / r.direction.y, p = r.origin.clone().addScaledVector(r.direction, Math.min(k, 9)); this.goal = { x: Math.max(-X + 0.7, Math.min(X - 0.7, p.x)), z: Math.max(BACK + 2.9, Math.min(DOOR - 0.6, p.z)) }; this.eye = { ...this.goal } }
    return -1
  }
  layout() { this.cam.fov = this.W > this.H ? 50 : 66; this.over.visible = this.W > this.H; this.slide.set = false }
  step(dt: number) {
    const p = this.pos, t = this.t, k = this.keys, was = { ...p }
    if (this.mode === 'door') { p.z = 11.3 + (calm ? 0 : Math.sin(t * 0.5) * 0.15); this.yaw = -this.mx * 0.08 }
    if (this.mode === 'roam' && (k.f || k.t)) { this.goal = this.eye = null; this.yaw -= k.t * 1.9 * dt; p.x -= Math.sin(this.yaw) * k.f * 2.7 * dt; p.z -= Math.cos(this.yaw) * k.f * 2.7 * dt }
    if (this.goal) { const dx = this.goal.x - p.x, dz = this.goal.z - p.z, d = Math.hypot(dx, dz), v = calm ? d : Math.min(d, Math.min(3.1, d * 2.6 + 0.35) * dt); if (d > 0.04) { p.x += (dx / d) * v; p.z += (dz / d) * v } else { this.goal = null; if (this.mode === 'roam') this.eye = null; this.onArrive() } }
    if (this.mode === 'roam') { this.g.forEach(q => { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1; if (d < 1.1) { p.x = q.x + (dx / d) * 1.1; p.z = q.z + (dz / d) * 1.1; if (this.goal) { this.goal = null; this.eye = null } } }); if (p.z < DOOR) { p.x = Math.max(-X + 0.7, Math.min(X - 0.7, p.x)); p.z = Math.max(BACK + 2.9, Math.min(DOOR - 0.5, p.z)) } }
    if (this.eye) { const dx = this.eye.x - p.x, dz = this.eye.z - p.z; if (Math.hypot(dx, dz) > 0.35) this.yaw += wrap(Math.atan2(-dx, -dz) - this.yaw) * ease(dt, 4) }
    const v = Math.hypot(p.x - was.x, p.z - was.z) / Math.max(dt, 0.001); this.pace += (Math.min(1, v / 2.4) - this.pace) * ease(dt, 7); this.bob += Math.min(v, 4) * dt * 2.7
    this.pitch += ((this.mode === 'chat' ? -0.03 : -0.05) - this.pitch) * ease(dt, 4)
    const up = calm ? 0 : Math.abs(Math.sin(this.bob)) * 0.05 * this.pace, sway = calm ? 0 : Math.cos(this.bob) * 0.025 * this.pace
    this.cam.position.set(p.x, EYE + up, p.z); this.cam.rotation.set(this.pitch - this.my * 0.05, this.yaw + this.look - this.mx * 0.07, sway * 0.2, 'YXZ')
    // small screens lose half their room to the cards, so the view slides to keep faces clear
    const o = this.slide, busy = this.mode === 'chat' || this.mode === 'floor', tx = busy && this.W > this.H && this.H < 480 ? 0.23 : 0, ty = busy && this.W < this.H ? 0.12 : tx ? -0.1 : 0
    if (!o.set || Math.abs(tx - o.x) + Math.abs(ty - o.y) > 0.001) { const e = o.set ? ease(dt, 4) : 1; o.set = true; o.x += (tx - o.x) * e; o.y += (ty - o.y) * e; this.cam.setViewOffset(this.W, this.H, o.x * this.W, o.y * this.H, this.W, this.H) }
    // your hands: walking, waving, clapping
    const a = this.act; a.t += dt; const wide = this.W > this.H, wave = a.k === 'wave' && a.t < 1.5 ? Math.sin(Math.min(1, a.t / 0.3) * 1.57) * Math.min(1, (1.5 - a.t) / 0.3) : 0, clap = a.k === 'clap' && a.t < 1.8 ? Math.min(1, a.t / 0.2, (1.8 - a.t) / 0.3) : 0
    this.hands.forEach(h => { const e = h.userData.e as number, st = calm ? 0 : Math.sin(this.bob + (e > 0 ? Math.PI : 0)) * this.pace, w = e > 0 ? wave : 0, beat = clap * (0.5 + Math.abs(Math.sin(a.t * 11)) * 0.5); h.position.set(e * ((wide ? 0.46 : 0.235) * (1 - clap) + (0.045 + beat * 0.07) * clap) - w * 0.1, -0.33 + st * 0.03 + w * 0.22 + clap * 0.14 + (calm ? 0 : Math.sin(t * 1.5) * 0.005), -0.86 - st * 0.07); h.rotation.set(-0.35 + st * 0.18 + w * 0.3, e * 0.2, e * 0.32 * (1 - clap) + w * Math.sin(a.t * 13) * 0.4) })
    // the others
    if (this.mode === 'roam' && t > this.roamAt && !calm) { this.roamAt = t + 7 + rnd(t) * 6; const i = Math.floor(rnd(t * 3) * N), q = this.g[i], home = guests[i].at; if (i !== this.near) { const far = Math.hypot(q.x - home[0], q.z - home[1]) > 0.6; q.tx = far ? home[0] : home[0] * 0.55 + 0.4; q.tz = far ? home[1] : home[1] + 1.5 } }
    let near = -1, nd = 2.7
    this.g.forEach((q, i) => {
      const c = this.crowd.p[i], dx = q.tx - q.x, dz = q.tz - q.z, d = Math.hypot(dx, dz), go = d > 0.05; q.v += ((go ? 1 : 0) - q.v) * ease(dt, 6)
      if (go) { const s = calm ? d : Math.min(d, 1.9 * q.v * dt + 0.002); q.x += (dx / d) * s; q.z += (dz / d) * s }
      const mx = p.x - q.x, mz = p.z - q.z, me = Math.hypot(mx, mz), sp = this.speaker >= 0 ? this.g[this.speaker] : null, talking = this.speaker === i && talk.on
      const toMe = Math.atan2(mx, mz), want = d > 0.3 ? Math.atan2(dx, dz) : this.with === i || this.mode === 'floor' || me < 3.4 ? toMe : Math.sin(t * 0.13 + i * 2) * 2.4 + i
      c.ry += wrap(want - c.ry) * ease(dt, d > 0.3 ? 7 : 3); c.x = q.x; c.z = q.z; c.hop = calm ? 0 : Math.abs(Math.sin(t * 7 + i)) * 0.06 * q.v
      const at = sp && sp !== q && d <= 0.3 ? Math.atan2(sp.x - q.x, sp.z - q.z) : toMe; c.yawT = me < 6 || sp ? Math.max(-1, Math.min(1, wrap(at - c.ry))) : Math.sin(t * 0.5 + i) * 0.4
      c.pitchT = talking ? Math.sin(t * 6) * 0.05 : 0; c.rollT = this.with === i && !talking ? 0.1 : 0; c.leanT = talking ? 0.05 : 0; c.phoneT = i === 3 && this.mode === 'roam' && me > 4 ? 1 : 0; if (talking) c.care = 0.35 + talk.mouth * 1.1; else c.careT = 0.9
      c.clapT = (clap && me < 6) || (wave && me < 5) ? 1 : 0; this.blobs[i].position.x = q.x; this.blobs[i].position.z = q.z
      if (this.mode === 'roam' && me < nd && Math.abs(wrap(Math.atan2(-(q.x - p.x), -(q.z - p.z)) - this.yaw)) < 0.6) { nd = me; near = i }
    })
    if (near !== this.near) { this.near = near; this.onNear(near) }
    this.mats.forEach((m, i) => { m.emissiveIntensity += ((this.side === (i ? 1 : -1) ? 0.4 : 0) - m.emissiveIntensity) * ease(dt, 4) })
    this.crowd.update(t, dt); this.cam.updateMatrixWorld()
    this.onTags(this.g.map(q => { this.v2.set(q.x, 1.98, q.z).project(this.cam); const on = this.v2.z < 1 && Math.abs(this.v2.x) < 1.1; return { x: (this.v2.x * 0.5 + 0.5) * this.W, y: (-this.v2.y * 0.5 + 0.5) * this.H, show: on && this.mode !== 'door' } }))
  }
}
