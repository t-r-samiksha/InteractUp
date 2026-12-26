import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { talk } from '../lib/mika'
import { calm } from '../lib/motion'

export type Mood = 'idle' | 'hear' | 'think' | 'talk' | 'wave' | 'point'
const R = 0.7
type Arm = { up: THREE.Group; low: THREE.Group; side: number }
// upper z, upper x, elbow z, elbow x for the left and right arm
const pose: Record<Mood, [number[], number[]]> = {
  idle: [[0.42, 0, 0.25, 0], [0.42, 0, 0.25, 0]], hear: [[0.42, 0, 0.3, 0], [2.0, 0.1, 1.55, 0]], think: [[0.5, -0.5, 1.2, -0.5], [1.25, -0.75, 1.75, -0.3]],
  talk: [[0.75, -0.55, 0.65, -0.5], [0.75, -0.55, 0.65, -0.5]], wave: [[0.42, 0, 0.25, 0], [2.35, 0, 0.35, 0]], point: [[1.62, -0.2, -0.05, 0], [0.45, 0, 0.3, 0]],
}

/** Mika: the microphone from the front page, with a face. */
export class Mika3D {
  mood: Mood = 'wave'
  private r: THREE.WebGLRenderer; private s = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(30, 1, 0.1, 40)
  private all = new THREE.Group(); private head = new THREE.Group(); private body = new THREE.Group()
  private eyes: { g: THREE.Group; p: THREE.Group; brow: THREE.Mesh; side: number }[] = []; private mouth!: THREE.Mesh; private tongue!: THREE.Mesh; private smile!: THREE.Mesh; private arms: Arm[] = []; private shade!: THREE.Mesh
  private t = 0; private px = 0; private py = 0; private lx = 0; private ly = 0; private blink = 2; private ro: ResizeObserver
  constructor(private c: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true })
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2)); this.r.toneMapping = THREE.ACESFilmicToneMapping
    const pm = new THREE.PMREMGenerator(this.r); this.s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; this.s.environmentIntensity = 0.6; pm.dispose()
    this.build()
    this.ro = new ResizeObserver(this.size); this.ro.observe(c); this.size()
    addEventListener('pointermove', this.move, { passive: true })
  }
  private size = () => { const w = this.c.clientWidth || 300, h = this.c.clientHeight || 300; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
  private move = (e: PointerEvent) => { const b = this.c.getBoundingClientRect(); this.px = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / 480)); this.py = Math.max(-1, Math.min(1, (e.clientY - b.top - b.height / 2) / 420)) }

  private build() {
    const M = (color: number, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
    const coral = M(0xff3a22, 0.32, 0.2), steel = M(0xffe3e0, 0.22, 1), wine = M(0x2b0616, 0.45), white = M(0xffffff, 0.3), pink = M(0xff8fa6, 0.6), dark = M(0x1d030d, 0.8)
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d')!
    g.fillStyle = '#6d3a48'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 10
    for (let i = -64; i < 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke() }
    const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(30, 15); tx.anisotropy = 8; tx.colorSpace = THREE.SRGBColorSpace
    const grille = new THREE.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: 1.2, metalness: 0.7, roughness: 0.4, color: 0xffe6e1 })
    const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, p?: THREE.Object3D) => { const o = new THREE.Mesh(geo, m); p?.add(o); return o }

    // head
    mesh(new THREE.SphereGeometry(R, 64, 48), grille, this.head)
    const on = (yaw: number, pitch: number, out = 1) => { const h = new THREE.Group(); h.rotation.order = 'YXZ'; h.rotation.set(-pitch, yaw, 0); const k = new THREE.Group(); k.position.z = R * out; h.add(k); this.head.add(h); return k }
    for (const side of [-1, 1]) {
      const g = on(side * 0.36, 0.17, 0.985), p = new THREE.Group()
      const w = mesh(new THREE.SphereGeometry(0.175, 32, 24), white, g); w.scale.set(1, 1.2, 0.4)
      const iris = mesh(new THREE.SphereGeometry(0.094, 24, 18), wine, p); iris.scale.set(1, 1.14, 0.36)
      const glint = mesh(new THREE.SphereGeometry(0.028, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }), p); glint.position.set(0.03, 0.042, 0.034)
      p.position.z = 0.062; g.add(p)
      const b = on(side * 0.36, 0.17, 1.03), brow = mesh(new THREE.CapsuleGeometry(0.026, 0.15, 6, 12), wine, b); brow.rotation.z = Math.PI / 2; brow.position.y = 0.285
      this.eyes.push({ g, p, brow, side })
      const cheek = mesh(new THREE.SphereGeometry(0.085, 20, 14), pink, on(side * 0.66, -0.2, 0.985)); cheek.scale.set(1, 0.65, 0.18)
    }
    const m = on(0, -0.36, 0.985)
    this.mouth = mesh(new THREE.SphereGeometry(0.17, 32, 24), dark, m); this.tongue = mesh(new THREE.SphereGeometry(0.1, 20, 14), coral, m); this.tongue.position.z = 0.03
    this.smile = mesh(new THREE.TorusGeometry(0.13, 0.024, 10, 28, Math.PI * 0.8), wine, m); this.smile.rotation.z = Math.PI * 1.1; this.smile.position.set(0, 0.075, 0.012)
    this.head.position.y = 1.62

    // body: a short, chunky handle
    const prof = [[0, -0.3], [0.2, -0.3], [0.25, -0.24], [0.27, 0.05], [0.33, 0.5], [0.42, 0.78], [0.5, 0.94], [0, 0.94]].map(([x, y]) => new THREE.Vector2(x, y))
    mesh(new THREE.LatheGeometry(prof, 56), coral, this.body)
    const col = mesh(new THREE.TorusGeometry(0.5, 0.055, 16, 64), steel, this.body); col.rotation.x = Math.PI / 2; col.position.y = 0.96
    const sw = mesh(new THREE.CapsuleGeometry(0.045, 0.11, 6, 14), steel, this.body); sw.position.set(0, 0.36, 0.3); sw.rotation.x = 0.14
    for (const side of [-1, 1]) {
      const up = new THREE.Group(), low = new THREE.Group()
      up.position.set(side * 0.38, 0.66, 0.05)
      const a = mesh(new THREE.CapsuleGeometry(0.058, 0.26, 8, 16), coral, up); a.position.y = -0.15
      low.position.y = -0.31; up.add(low)
      const f = mesh(new THREE.CapsuleGeometry(0.052, 0.2, 8, 16), coral, low); f.position.y = -0.12
      const hand = mesh(new THREE.SphereGeometry(0.108, 24, 18), white, low); hand.position.y = -0.3; hand.scale.set(0.95, 1.1, 0.75)
      const thumb = mesh(new THREE.CapsuleGeometry(0.034, 0.06, 6, 10), white, low); thumb.position.set(-side * 0.09, -0.25, 0.03); thumb.rotation.z = -side * 0.8
      this.body.add(up); this.arms.push({ up, low, side })
    }
    this.shade = mesh(new THREE.CircleGeometry(0.55, 48), new THREE.MeshBasicMaterial({ color: 0x2b0616, transparent: true, opacity: 0.2 }), this.s); this.shade.rotation.x = -Math.PI / 2; this.shade.position.y = -0.5; this.shade.scale.y = 0.5
    this.all.add(this.body, this.head)
    const key = new THREE.DirectionalLight(0xfff4d8, 2.6); key.position.set(-2, 4, 5)
    const rim = new THREE.DirectionalLight(0xff8aa0, 2.4); rim.position.set(4, 3, -3)
    this.s.add(this.all, key, rim); this.cam.position.set(0, 1.12, 6.1); this.cam.lookAt(0, 0.94, 0)
  }

  frame(dt: number) {
    this.t += dt; const t = this.t, k = 1 - Math.pow(0.002, dt), o = Math.min(1, talk.mouth), md = this.mood, live = calm ? 0 : 1
    const tx = md === 'think' ? 0.45 : md === 'point' ? -0.7 : this.px, ty = md === 'think' ? -0.7 : md === 'point' ? -0.1 : this.py
    this.lx += (tx - this.lx) * k; this.ly += (ty - this.ly) * k
    const hop = live * (Math.sin(t * 2.1) * 0.028 + o * 0.03)
    this.all.position.y = hop; this.shade.scale.x = 1 - hop * 2
    this.all.rotation.y += ((live * this.lx * 0.32) - this.all.rotation.y) * k
    const tilt = md === 'hear' ? -0.17 : md === 'think' ? 0.12 : live * Math.sin(t * (md === 'talk' ? 2.6 : 0.9)) * (md === 'talk' ? 0.055 : 0.03)
    const h = this.head.rotation; h.z += (tilt - h.z) * k; h.y += (this.lx * 0.34 - h.y) * k; h.x += (this.ly * 0.22 - o * 0.09 + (md === 'hear' ? 0.08 : 0) - h.x) * k
    this.body.rotation.z += (-tilt * 0.4 - this.body.rotation.z) * k
    // eyes
    this.blink -= dt; if (this.blink < -0.15) this.blink = 1.8 + Math.random() * 3.2
    const lid = this.blink < 0 ? Math.max(0.06, Math.abs(this.blink + 0.075) / 0.075) : 1, wide = md === 'hear' ? 1.1 : 1
    for (const e of this.eyes) {
      e.g.scale.y = lid * wide; e.p.position.x = this.lx * 0.062; e.p.position.y = -this.ly * 0.075
      const lift = md === 'hear' ? 0.05 : md === 'think' && e.side > 0 ? 0.075 : o * 0.03
      e.brow.position.y += (0.285 + lift - e.brow.position.y) * k; e.brow.rotation.z += (Math.PI / 2 - e.side * (md === 'think' ? -0.2 : 0.14) - e.brow.rotation.z) * k
    }
    // mouth: a smile at rest, a shape when speaking
    const speaking = o > 0.05; this.mouth.visible = this.tongue.visible = speaking; this.smile.visible = !speaking
    this.mouth.scale.set(0.95 - o * 0.22, 0.12 + o * 0.86, 0.22); this.tongue.scale.set(0.9, 0.12 + o * 0.42, 0.2); this.tongue.position.y = -0.03 - o * 0.075
    // arms
    this.arms.forEach((a, i) => {
      const [uz, ux, ez, ex] = pose[md][i], beat = md === 'talk' ? live * Math.sin(t * 3.1 + i * 1.9) * 0.2 : 0, wv = md === 'wave' && i === 1 ? live * Math.sin(t * 9) * 0.38 : 0
      const j = 1 - Math.pow(0.004, dt)
      a.up.rotation.z += (a.side * (uz + beat) - a.up.rotation.z) * j; a.up.rotation.x += (ux - a.up.rotation.x) * j
      a.low.rotation.z += (a.side * (ez + wv + beat * 0.6) - a.low.rotation.z) * j; a.low.rotation.x += (ex - a.low.rotation.x) * j
    })
    this.r.render(this.s, this.cam)
  }
  dispose() {
    removeEventListener('pointermove', this.move); this.ro.disconnect()
    this.s.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); const x = m.material as THREE.MeshStandardMaterial; x.map?.dispose(); x.dispose() } })
    this.s.environment?.dispose(); this.r.dispose()
  }
}
