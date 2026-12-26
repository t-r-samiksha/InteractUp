import * as THREE from 'three'
import { calm } from '../lib/motion'
import { C, Crowd, Scene3, box, ease, mat, rnd, sign } from './kit'

export const TOP = 20
const H = 3.1, N = 7
/** The elevator pitch. The lift climbs only while you are talking. */
export default class Lift extends Scene3 {
  mode: 'idle' | 'ride' | 'top' = 'idle'
  /** 0 to 1 up the building */ p = 0; talking = false; onFloor: (f: number) => void = () => {}
  private y = 0; private quiet = 0; private speed = 0; private floors: { g: THREE.Group; n: number; plate: THREE.Mesh; wall: THREE.MeshStandardMaterial }[] = []; private plates: THREE.Texture[] = []; private crowd: Crowd; private cab = new THREE.Group(); private glow = new THREE.PointLight(0xffe2b0, 9, 6, 1.4); private back = 9; private f = 0; private sky: THREE.Mesh; private bits!: THREE.InstancedMesh; private bt = 99; private panel!: THREE.MeshStandardMaterial
  constructor(c: HTMLCanvasElement) {
    super(c); this.s.environmentIntensity = 0.45; const key = new THREE.DirectionalLight(0xffedd2, 1.9); key.position.set(3, 5, 9); this.s.add(key, new THREE.HemisphereLight(0xffd6dc, 0x2b0616, 0.7))
    const wine = mat(C.wine2, 0.7), cream = mat(0xffeede, 0.7), cols = [0xb42e55, 0xff8a5c, C.pink, 0x8a2148, C.lemon, C.coral]
    for (let i = 0; i <= TOP; i++) { const m = sign(String(i || 'G'), 0.7, 0.7, i === TOP ? '#ff4b33' : '#f3ee6b', '#2b0616'); this.plates.push((m.material as THREE.MeshBasicMaterial).map!); m.geometry.dispose() }
    for (let i = 0; i < N; i++) {
      const g = new THREE.Group(), wall = mat(cols[i % 6], 0.85); this.s.add(g)
      for (const e of [-1, 1]) { box(4.4, 0.16, 2.2, cream, e * 3.55, -0.08, -0.3, g); const q = new THREE.Mesh(new THREE.BoxGeometry(4.4, H - 0.16, 0.1), wall); q.position.set(e * 3.55, H / 2 - 0.02, -1.35); g.add(q); box(0.16, H, 2.3, wine, e * 1.32, H / 2, -0.3, g) }
      box(1.15, 0.95, 0.06, mat(0xffe9b8, 0.3), -4.1, 1.7, -1.28, g); box(0.06, 0.95, 0.08, wine, -4.1, 1.7, -1.26, g); box(1.2, 0.09, 0.55, mat(0xffffff, 0.6), 3.7, 0.85, -0.6, g); box(0.1, 0.85, 0.4, wine, 3.7, 0.42, -0.6, g); box(0.42, 0.3, 0.04, wine, 3.55, 1.07, -0.6, g)
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshBasicMaterial({ map: this.plates[0], toneMapped: false })); plate.position.set(2.05, 2.25, -1.27); g.add(plate); this.floors.push({ g, n: -1, plate, wall })
    }
    this.sky = new THREE.Mesh(new THREE.CircleGeometry(2.3, 60), new THREE.MeshBasicMaterial({ color: 0xffc04a, toneMapped: false })); this.sky.position.set(0, -20, -6); this.s.add(this.sky)
    // the cabin
    this.s.add(this.cab); const gold = mat(0xffcf70, 0.35, 0.5), dark = mat(0x7a1a3c, 0.6); box(2.3, 0.1, 1.9, gold, 0, 0, 0, this.cab); box(2.3, 0.12, 1.9, gold, 0, 2.62, 0, this.cab); box(2.2, 2.55, 0.06, dark, 0, 1.3, -0.92, this.cab); for (const e of [-1, 1]) { box(0.07, 2.6, 0.07, gold, e * 1.1, 1.3, 0.9, this.cab); box(0.06, 0.05, 1.7, gold, e * 1.08, 0.95, 0, this.cab) } box(1.9, 0.05, 0.05, gold, 0, 0.95, -0.85, this.cab)
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 14, 10), dark); cb.position.set(0, 9.6, 0); this.cab.add(cb); this.panel = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe2b0, emissiveIntensity: 1.6 }); box(1.3, 0.04, 0.8, this.panel, 0, 2.54, 0, this.cab); this.glow.position.set(0, 2.2, 0.5); this.cab.add(this.glow)
    this.crowd = new Crowd(this.s, N + 2 + 4); const P = this.crowd.p; Object.assign(P[0], { s: 1.5, x: -0.52, z: 0.15, ry: 0.75, showT: 1, careT: 1 }); Object.assign(P[1], { s: 1.5, x: 0.55, z: 0.05, ry: -0.75, showT: 1, careT: 0.5 }); this.crowd.dress(0, C.coral); this.crowd.dress(1, 0xffffff)
    this.bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.1, 0.14), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), 220); const cc = new THREE.Color(); for (let i = 0; i < 220; i++) this.bits.setColorAt(i, cc.set([C.coral, C.pink, C.lemon, C.white][i % 4])); this.bits.frustumCulled = false; this.bits.visible = false; this.s.add(this.bits)
  }
  ride() { this.mode = 'ride'; this.p = 0; this.quiet = 0; this.f = 0 }
  end(top: boolean) { this.mode = top ? 'top' : 'idle'; if (top && !calm) { this.bt = 0; this.bits.visible = true } if (!top) this.p = 0 }
  layout() { this.cam.fov = 30; this.back = this.fit(this.W < 520 ? 5.4 : 6.8, 5.6) }
  step(dt: number) {
    const ride = this.mode === 'ride', t = this.t; if (ride) { this.quiet = this.talking ? 0 : this.quiet + dt }
    const go = ride && this.quiet < 1.1; this.speed += ((go ? 1 : 0) - this.speed) * ease(dt, go ? 3 : 5); if (ride) this.p = Math.min(1, this.p + (this.speed * dt) / 36)
    this.y += (this.p * TOP * H - this.y) * ease(dt, ride ? 9 : 2.4); const base = Math.floor(this.y / H) - 2, fl = Math.min(TOP, Math.floor(this.p * TOP + 0.02)); if (fl !== this.f) { this.f = fl; this.onFloor(fl) }
    const stall = ride && !go, jit = stall && !calm ? Math.sin(t * 40) * 0.012 : 0, lit = stall ? (Math.sin(t * 23) * Math.sin(t * 7) > 0 ? 0.35 : 0.9) : 1
    this.floors.forEach((q, i) => { const n = base + ((((i - base) % N) + N) % N); q.g.position.y = n * H - this.y; q.g.visible = n >= 0 && n <= TOP; if (n !== q.n && q.g.visible) { q.n = n; (q.plate.material as THREE.MeshBasicMaterial).map = this.plates[n] } const c = this.crowd.p[i + 2]; c.showT = q.g.visible && n < TOP ? 1 : 0; c.show = c.showT; Object.assign(c, { s: 1.35, x: rnd(n + 3) > 0.5 ? 2.6 : -2.7, z: -0.35, y: q.g.position.y, ry: rnd(n) - 0.5 }); c.yawT = 0; c.phoneT = rnd(n + 9) > 0.7 ? 1 : 0; c.careT = 0.8 })
    const [me, inv] = this.crowd.p; this.cab.position.set(jit, 0, 0); me.y = inv.y = 0.05; me.leanT = go ? Math.sin(t * 5) * 0.05 : 0; me.pitchT = go ? Math.sin(t * 7) * 0.06 : 0; inv.phoneT = stall ? 1 : 0; inv.careT = this.mode === 'top' ? 1 : ride ? (go ? 0.4 + this.p * 0.6 : 0.05) : 0.5; inv.pitchT = go && this.p > 0.15 ? Math.max(0, Math.sin(t * 2.4)) * 0.16 : 0; inv.leanT = go ? this.p * 0.1 : -0.05
    const top = this.mode === 'top'; me.clapT = inv.clapT = top ? 1 : 0; me.hop = top && !calm ? Math.abs(Math.sin(t * 5)) * 0.16 : 0; this.crowd.p.slice(N + 2).forEach((c, i) => { c.showT = this.y > (TOP - 2.5) * H ? 1 : 0; Object.assign(c, { s: 1.4, x: [-3.1, -2.1, 2.2, 3.2][i], z: 0.1, y: TOP * H - this.y, ry: [0.9, 0.7, -0.7, -0.9][i] }); c.clapT = top ? 1 : 0; c.careT = 1; c.hop = top && !calm ? Math.abs(Math.sin(t * 5.5 + i)) * 0.2 : 0 })
    this.crowd.update(t, dt); this.glow.intensity = 9 * lit; this.panel.emissiveIntensity = 1.6 * lit; this.sky.position.y = TOP * H - this.y + 3.4
    if (this.bits.visible) { this.bt += dt; const o = new THREE.Object3D(); for (let i = 0; i < 220; i++) { o.position.set((rnd(i) - 0.5) * 9, 5.6 + rnd(i + 7) * 3 - this.bt * (1.1 + rnd(i + 3)), rnd(i + 5) * 2.4 - 0.3); o.rotation.set(this.bt * 4 + i, this.bt * 3, i); o.updateMatrix(); this.bits.setMatrixAt(i, o.matrix) } this.bits.instanceMatrix.needsUpdate = true; if (this.bt > 7) this.bits.visible = false }
    this.cam.position.set(this.mx * 0.9, 1.6 - this.my * 0.3, this.back); this.cam.lookAt(0, 1.45, 0)
  }
}
