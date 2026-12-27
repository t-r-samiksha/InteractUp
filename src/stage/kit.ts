import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { calm } from '../lib/motion'
import { shiny, weak } from '../lib/device'

export const C = { wine: 0x2b0616, wine2: 0x5a1534, coral: 0xff4b33, pink: 0xffa3b8, lemon: 0xf3e84a, white: 0xffffff }
export const mat = (color: number, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }
export const ease = (dt: number, speed = 6) => (calm ? 1 : 1 - Math.exp(-speed * dt))

/** Simple sky light in place of reflections, for devices that cannot afford them. */
export const plain = (s: THREE.Scene) => { s.add(new THREE.HemisphereLight(0xffffff, 0xd9a9a4, s.environmentIntensity * 2.7)); s.traverse(o => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.isMeshStandardMaterial) m.metalness = Math.min(m.metalness, 0.15) }) }

/** Compiles in the background and resolves when the graphics card is ready. */
export async function shaders(r: THREE.WebGLRenderer, s: THREE.Scene, cam: THREE.Camera, alive: () => boolean) {
  const ms = r.compile(s, cam), end = performance.now() + 4000
  const ready = () => [...ms].every(m => { const g = (r.properties.get(m) as { currentProgram?: { isReady(): boolean } }).currentProgram; return !g || g.isReady() })
  do await new Promise(f => setTimeout(f, 30)); while (alive() && performance.now() < end && !ready())
}

/** Everything the small scenes share: renderer, light, resize, clean-up, and a quality step-down when a device struggles. */
export abstract class Scene3 {
  t = 0; on = true; W = 1; H = 1
  s = new THREE.Scene(); cam = new THREE.PerspectiveCamera(32, 1, 0.1, 80); r: THREE.WebGLRenderer
  protected px = 0; protected py = 0; protected mx = 0; protected my = 0
  private ro: ResizeObserver; private slow = 0; private seen = 0; private ratio: number
  constructor(protected c: HTMLCanvasElement, shadows = false) {
    const small = innerWidth < 760, light = weak()
    this.r = new THREE.WebGLRenderer({ canvas: c, antialias: !light || devicePixelRatio < 1.5, alpha: true, powerPreference: 'high-performance' })
    this.ratio = Math.min(devicePixelRatio, light ? 1.2 : small ? 1.75 : 1.8); this.r.setPixelRatio(this.ratio)
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.shadowMap.enabled = shadows && !light; this.r.shadowMap.type = THREE.PCFShadowMap
    if (shiny()) { const pm = new THREE.PMREMGenerator(this.r); this.s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose() }
    this.ro = new ResizeObserver(() => this.size())
    addEventListener('pointermove', this.move, { passive: true })
  }
  start() { this.size(); this.ro.observe(this.c) }
  /** Builds the shaders in the background, so the first drawn frame does not freeze the page. */
  async prepare() {
    if (!this.s.environment) plain(this.s)
    this.step(0.001); await shaders(this.r, this.s, this.cam, () => this.alive_)
  }
  private alive_ = true
  abstract layout(): void
  abstract step(dt: number): void
  private move = (e: PointerEvent) => { this.px = (e.clientX / innerWidth) * 2 - 1; this.py = (e.clientY / innerHeight) * 2 - 1 }
  private size() { this.W = this.c.clientWidth || 300; this.H = this.c.clientHeight || 300; this.r.setSize(this.W, this.H, false); this.cam.aspect = this.W / this.H; this.layout(); this.cam.updateProjectionMatrix() }
  /** How far back the camera must be for this many units to fit across and up. */
  fit(across: number, up: number) { const v = Math.tan((this.cam.fov * Math.PI) / 360); return Math.max(across / 2 / (v * this.cam.aspect), up / 2 / v) }
  sun(x: number, y: number, z: number, power: number, span: number, color = 0xfff3dc) {
    const l = new THREE.DirectionalLight(color, power); l.position.set(x, y, z); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; l.shadow.radius = 4
    Object.assign(l.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: 40 }); this.s.add(l, l.target); return l
  }
  private v = new THREE.Vector3()
  /** Where a 3D point sits on the page, so real buttons can be placed over it. */
  screen(x: number, y: number, z: number) { this.v.set(x, y, z).project(this.cam); return { x: (this.v.x * 0.5 + 0.5) * this.W, y: (-this.v.y * 0.5 + 0.5) * this.H } }
  frame(dt: number) {
    if (!this.on) return
    this.t += dt; const k = ease(dt, 3)
    if (!calm) { this.mx += (this.px - this.mx) * k; this.my += (this.py - this.my) * k }
    // about a second of slow frames: draw fewer pixels rather than drop frames
    this.seen++; if (this.seen > 30) { this.slow += dt > 0.024 ? 1 : -0.5; if (this.slow < 0) this.slow = 0; if (this.slow > 45 && this.ratio > 0.8) { this.ratio *= 0.8; this.r.setPixelRatio(this.ratio); this.size(); this.slow = 0; this.seen = 0 } }
    this.step(dt); this.r.render(this.s, this.cam)
  }
  dispose() {
    this.alive_ = false; this.ro.disconnect(); removeEventListener('pointermove', this.move)
    this.s.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose() }); if (o instanceof THREE.InstancedMesh) o.dispose() })
    this.s.environment?.dispose(); this.r.dispose(); this.r.forceContextLoss()
  }
}

export type Person = {
  x: number; y: number; z: number; ry: number; s: number; seed: number
  /** 0 hidden, 1 present */ show: number; showT: number; wait: number
  /** 0 bored, 1 with you */ care: number; careT: number; phone: number; phoneT: number; clap: number; clapT: number
  yaw: number; yawT: number; pitch: number; pitchT: number; roll: number; rollT: number; lean: number; leanT: number; hop: number; blind?: boolean
}
const skins = [0x8d5a3b, 0xb67a52, 0xc98f66, 0x6f4430, 0xe0ac84, 0xa56b45], hairs = [0x1a0f0f, 0x2a1712, 0x120b10, 0x3c2018, 0x231018]
const shirts = [C.coral, C.pink, C.lemon, 0xffffff, 0xb42e55, 0xff8a5c, 0xffd0a8, 0x8a2148]
const geo = (g: THREE.BufferGeometry, f: (g: THREE.BufferGeometry) => void) => { f(g); return g }

/** Little people built from seven instanced parts, so a full hall costs about ten draw calls. */
export class Crowd {
  p: Person[] = []
  private parts: Record<string, THREE.InstancedMesh> = {}
  private A = new THREE.Matrix4(); private B = new THREE.Matrix4(); private D = new THREE.Matrix4(); private o = new THREE.Object3D(); private e = new THREE.Object3D()
  private band?: THREE.Mesh
  constructor(parent: THREE.Object3D, readonly n: number, shadows = false) {
    const add = (k: string, g: THREE.BufferGeometry, m: THREE.Material, count = n) => { const i = new THREE.InstancedMesh(g, m, count); i.frustumCulled = false; i.castShadow = shadows; i.receiveShadow = shadows; this.parts[k] = i; parent.add(i) }
    const prof = [[0, 0], [0.19, 0], [0.235, 0.05], [0.25, 0.28], [0.238, 0.52], [0.2, 0.7], [0.12, 0.81], [0, 0.84]].map(([x, y]) => new THREE.Vector2(x, y))
    add('body', geo(new THREE.LatheGeometry(prof, 26), g => g.scale(1, 1, 0.82)), mat(0xffffff, 0.72))
    add('head', new THREE.SphereGeometry(0.19, 28, 20), mat(0xffffff, 0.62))
    add('hair', geo(new THREE.SphereGeometry(0.203, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), g => { g.rotateX(-0.5); g.translate(0, 0.008, -0.012) }), mat(0xffffff, 0.85))
    add('extra', new THREE.SphereGeometry(0.1, 18, 14), mat(0xffffff, 0.85))
    add('eye', new THREE.SphereGeometry(0.0235, 12, 10), mat(0x1d0710, 0.25), n * 2)
    add('mouth', geo(new THREE.TorusGeometry(0.05, 0.0105, 6, 16, Math.PI), g => g.rotateZ(Math.PI)), mat(0x3b0b17, 0.5))
    add('hand', new THREE.SphereGeometry(0.062, 14, 12), mat(0xffffff, 0.62), n * 2)
    add('phone', new THREE.BoxGeometry(0.12, 0.19, 0.016), new THREE.MeshStandardMaterial({ color: 0x20040f, emissive: 0xbfe0ff, emissiveIntensity: 0.9, roughness: 0.3 }))
    const c = new THREE.Color()
    for (let i = 0; i < n; i++) {
      const s = rnd(i + 1); this.p.push({ x: 0, y: 0, z: 0, ry: 0, s: 1, seed: s, show: 0, showT: 0, wait: 0, care: 0.5, careT: 0.5, phone: 0, phoneT: 0, clap: 0, clapT: 0, yaw: 0, yawT: 0, pitch: 0, pitchT: 0, roll: 0, rollT: 0, lean: 0, leanT: 0, hop: 0 })
      this.dress(i, shirts[Math.floor(rnd(i * 3 + 5) * shirts.length)], c)
    }
  }
  dress(i: number, shirt: number, c = new THREE.Color()) {
    const P = this.parts, skin = skins[Math.floor(rnd(i * 7 + 2) * skins.length)], hair = hairs[Math.floor(rnd(i * 5 + 9) * hairs.length)]
    P.body.setColorAt(i, c.set(shirt)); P.head.setColorAt(i, c.set(skin)); P.hair.setColorAt(i, c.set(hair)); P.extra.setColorAt(i, c.set(hair)); P.hand.setColorAt(i * 2, c.set(skin)); P.hand.setColorAt(i * 2 + 1, c.set(skin))
    for (const k of ['body', 'head', 'hair', 'extra', 'hand']) P[k].instanceColor!.needsUpdate = true
  }
  blindfold(i: number, parent: THREE.Object3D) { this.p[i].blind = true; this.band = new THREE.Mesh(geo(new THREE.TorusGeometry(0.19, 0.042, 12, 40), g => { g.rotateX(Math.PI / 2); g.scale(1.02, 0.95, 1.02) }), mat(C.wine, 0.6)); this.band.matrixAutoUpdate = false; parent.add(this.band) }
  update(t: number, dt: number) {
    const P = this.parts, { A, B, D, o, e } = this, sway = calm ? 0 : 1, k = ease(dt, 5), q = ease(dt, 7)
    const put = (m: THREE.InstancedMesh, i: number, base: THREE.Matrix4, x: number, y: number, z: number, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0) => { e.position.set(x, y, z); e.rotation.set(rx, ry, 0); e.scale.set(sx, sy, sz); e.updateMatrix(); D.multiplyMatrices(base, e.matrix); m.setMatrixAt(i, D) }
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i], f = p.seed * 40
      if (p.wait > 0 && !calm) p.wait -= dt; else p.show += (p.showT - p.show) * q
      if (!p.showT && p.show < 0.004) { if (p.show === 0) continue; p.show = 0 } // already hidden, nothing to move
      p.care += (p.careT - p.care) * k; p.phone += (p.phoneT - p.phone) * k; p.clap += (p.clapT - p.clap) * q; p.yaw += (p.yawT - p.yaw) * k; p.pitch += (p.pitchT - p.pitch) * k; p.roll += (p.rollT - p.roll) * k; p.lean += (p.leanT - p.lean) * k
      const v = p.show < 0.004 ? 0 : p.show, pop = v * (1 + Math.sin(Math.min(1, v) * Math.PI) * 0.18), br = Math.sin(t * 1.7 + f) * 0.012 * sway
      o.position.set(p.x, p.y + p.hop, p.z); o.rotation.set(p.lean, p.ry, Math.sin(t * 0.9 + f) * 0.018 * sway, 'YXZ'); o.scale.setScalar(p.s * pop); o.updateMatrix(); A.copy(o.matrix)
      put(P.body, i, A, 0, 0, 0, 1 - br, 1 + br, 1 - br)
      e.position.set(0, 1.0 + br, 0.015); e.rotation.set(p.pitch + p.phone * 0.42, p.yaw * (1 - p.phone * 0.7), p.roll, 'YXZ'); e.scale.setScalar(1); e.updateMatrix(); B.multiplyMatrices(A, e.matrix); e.rotation.order = 'XYZ'
      P.head.setMatrixAt(i, B); P.hair.setMatrixAt(i, B)
      const st = Math.floor(p.seed * 97) % 4 // bun, long, none, puffs
      st === 0 ? put(P.extra, i, B, 0, 0.2, -0.07, 0.9) : st === 1 ? put(P.extra, i, B, 0, -0.09, -0.13, 1.75, 2.1, 0.85) : st === 2 ? put(P.extra, i, B, 0, 0, 0, 0.001) : put(P.extra, i, B, 0, 0.1, -0.13, 1.5, 1.1, 1)
      const bl = calm ? 1 : (t * 0.23 + p.seed * 7) % 1 > 0.975 ? 0.1 : 1, open = p.blind ? 0.001 : 1
      put(P.eye, i * 2, B, -0.067, 0.012, 0.178, open, bl * open * 1.25, open * 0.6); put(P.eye, i * 2 + 1, B, 0.067, 0.012, 0.178, open, bl * open * 1.25, open * 0.6)
      put(P.mouth, i, B, 0, -0.052 - (1 - p.care) * 0.01, 0.174, 0.75 + p.care * 0.35, Math.max(0.08, p.care * 1.25 - 0.15), 1, 0.25)
      const beat = Math.abs(Math.sin(t * (9 + p.seed * 4) + f)), w = p.clap, h = p.phone
      const hx = (0.235 - h * 0.17) * (1 - w) + (0.035 + beat * 0.13) * w, hy = 0.32 + h * 0.32 + w * (0.42 + p.seed * 0.12), hz = 0.16 + h * 0.16 + w * 0.13
      put(P.hand, i * 2, A, -hx, hy, hz); put(P.hand, i * 2 + 1, A, hx, hy, hz); put(P.phone, i, A, 0, 0.7, 0.35, h < 0.05 ? 0.001 : h, undefined, undefined, -0.7)
      if (p.blind && this.band) { this.band.matrix.copy(B); this.band.matrix.multiply(e.matrix.makeTranslation(0, 0.018, 0)) }
    }
    for (const key in P) P[key].instanceMatrix.needsUpdate = true
  }
}

/** A small stage microphone, used as the finish line. */
export function miniMic() {
  const g = new THREE.Group(), coral = mat(0xff3a22, 0.32, 0.2), steel = mat(0xffe3e0, 0.25, 1), dark = mat(C.wine, 0.5, 0.3)
  const add = (x: THREE.BufferGeometry, m: THREE.Material, y: number, p: THREE.Object3D = g) => { const o = new THREE.Mesh(x, m); o.position.y = y; o.castShadow = true; p.add(o); return o }
  add(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 32), dark, 0.02); add(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 12), steel, 0.44)
  const h = new THREE.Group(); h.position.y = 1; h.rotation.set(0.3, 0, 0.35); g.add(h)
  add(new THREE.CylinderGeometry(0.12, 0.065, 0.42, 28), coral, -0.08, h); add(new THREE.SphereGeometry(0.155, 28, 20), steel, 0.2, h); add(new THREE.TorusGeometry(0.155, 0.016, 10, 36), dark, 0.19, h).rotation.x = Math.PI / 2
  return g
}
export function box(w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
/** A flat sign drawn with the site's own typeface. */
export function sign(text: string, w: number, h: number, bg: string, fg: string, px = 128) {
  const cv = document.createElement('canvas'); cv.width = Math.round((w / h) * px); cv.height = px; const g = cv.getContext('2d')!
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, px); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = text.split('\n'); let s = (px * 0.66) / lines.length
  g.font = `800 ${s}px "Archivo Variable",sans-serif`; const wide = Math.max(...lines.map(l => g.measureText(l).width)); if (wide > cv.width * 0.88) { s *= (cv.width * 0.88) / wide; g.font = `800 ${s}px "Archivo Variable",sans-serif` }
  lines.forEach((l, i) => g.fillText(l, cv.width / 2, px / 2 + (i - (lines.length - 1) / 2) * s * 1.08 + s * 0.05))
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }))
}

/** Your own two hands, held in front of the camera. */
export function myHands(cam: THREE.Camera) {
  const skin = mat(0xb67a52, 0.6), cuff = mat(C.coral, 0.7), white = mat(0xffffff, 0.6)
  return [-1, 1].map(e => {
    const h = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 22, 18), skin), thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.04, 6, 12), skin), arm = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.07, 0.3, 24), cuff), rim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.009, 10, 28), white)
    arm.position.y = -0.185; rim.position.y = -0.04; rim.rotation.x = Math.PI / 2; ball.scale.set(0.9, 1.1, 0.85); thumb.position.set(-e * 0.04, 0.026, 0.022); thumb.rotation.z = e * 0.7
    h.add(ball, thumb, arm, rim); h.userData.e = e; cam.add(h); return h
  })
}
