import * as THREE from 'three'
import { calm } from '../lib/motion'
import { checks } from '../data/shop'
import { C, Crowd, Scene3, box, ease, mat, rnd } from './kit'

/** Mystery shopper: a small shop with five things wrong in it. */
export default class Shop extends Scene3 {
  found = new Set<string>(); live = false
  onPlace: (p: { id: string; x: number; y: number }[]) => void = () => {}
  private crowd: Crowd; private back = 14; private lamp!: { g: THREE.Group; m: THREE.MeshStandardMaterial; l: THREE.PointLight }; private world = new THREE.Group(); private zoom = 0; private low = 1.5; private focus = new THREE.Vector3(); private want = new THREE.Vector3(); private near = 0; private grow = calm ? 1 : 0; private things: THREE.Object3D[] = []; private clock!: THREE.Object3D
  constructor(c: HTMLCanvasElement) {
    super(c, true); this.s.add(this.world); this.s.environmentIntensity = 0.55; this.sun(5, 9, 6, 2.3, 7.5)
    const w = this.world, M = { floor: mat(0xffeee6, 0.8), wall: mat(0x8a2148, 0.9), wall2: mat(0x701a3b, 0.9), wine: mat(C.wine, 0.6), wood: mat(0xffc9a3, 0.7), coral: mat(C.coral, 0.55), lemon: mat(C.lemon, 0.6), pink: mat(C.pink, 0.65), white: mat(0xffffff, 0.6), steel: mat(0xd9c6cb, 0.35, 0.6), green: mat(0x3f7d54, 0.8), card: mat(0xd99a6c, 0.85) }
    const keep = (o: THREE.Object3D) => { this.things.push(o); return o }, cyl = (r1: number, r2: number, h: number, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D = w) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 26), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }, ball = (r: number, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o }
    box(8.5, 0.35, 6.7, M.wine, 0, -0.2, 0, w); box(8.2, 0.06, 6.4, M.floor, 0, 0, 0, w); box(8.5, 3, 0.16, M.wall, 0, 1.4, -3.27, w); box(0.16, 3, 6.7, M.wall2, -4.17, 1.4, 0, w)
    // floor lines
    for (let i = -3; i <= 3; i++) box(0.015, 0.062, 6.4, M.pink, i * 1.15, 0.002, 0, w).castShadow = false
    // three shelves with products
    const goods: { x: number; y: number; z: number; h: number; c: number; r: number }[] = [], cols = [C.coral, C.lemon, C.pink, 0xffffff, 0xb42e55]
    for (const [i, x] of [-2.5, 0, 2.3].entries()) {
      const g = new THREE.Group(); g.position.set(x, 0, -2.75); w.add(g); keep(g)
      box(2, 1.95, 0.06, M.wine, 0, 1, -0.3, g); box(0.07, 1.95, 0.6, M.wood, -1, 1, 0, g); box(0.07, 1.95, 0.6, M.wood, 1, 1, 0, g); for (let k = 0; k < 4; k++) box(2, 0.06, 0.6, M.wood, 0, 0.18 + k * 0.58, 0, g)
      if (i === 1) { const b = cyl(0.09, 0.09, 0.3, M.coral, 0.3, 0.88, 0.05, g); b.rotation.z = Math.PI / 2 } else for (let k = 0; k < 3; k++) for (let j = 0; j < 8; j++) goods.push({ x: x - 0.84 + j * 0.24, y: 0.21 + k * 0.58, z: -2.7, h: 0.26 + rnd(j + k * 9 + i) * 0.13, c: cols[(k + i + Math.floor(j / 3)) % 5], r: 0 })
    }
    const items = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 14), mat(0xffffff, 0.55), goods.length), o = new THREE.Object3D(), cc = new THREE.Color(); items.castShadow = true
    goods.forEach((q, i) => { o.position.set(q.x, q.y + q.h / 2, q.z); o.scale.set(1, q.h, 1); o.updateMatrix(); items.setMatrixAt(i, o.matrix); items.setColorAt(i, cc.set(q.c)) }); w.add(items)
    // counter and till
    const ct = new THREE.Group(); ct.position.set(2.25, 0, 0.95); w.add(ct); keep(ct); box(2.1, 0.72, 0.62, M.coral, 0, 0.36, 0, ct); box(2.25, 0.07, 0.76, M.white, 0, 0.75, 0, ct); box(0.42, 0.3, 0.08, M.wine, -0.62, 0.98, 0, ct).rotation.x = 0.25; box(0.36, 0.08, 0.3, M.steel, -0.62, 0.82, 0.02, ct); for (let i = 0; i < 3; i++) box(0.24, 0.24, 0.2, [M.lemon, M.pink, M.white][i], 0.2 + i * 0.29, 0.9, 0.05, ct)
    // spill and the bottle that caused it
    const wet = new THREE.MeshStandardMaterial({ color: 0xff9a2e, roughness: 0.04, transparent: true, opacity: 0.82 })
    for (const [x, z, r] of [[-0.75, 1.75, 0.5], [-0.3, 1.95, 0.3], [-1.1, 1.5, 0.26], [-0.4, 1.45, 0.2]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 34), wet); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.036 + r * 0.004, z); m.scale.y = 0.72; m.receiveShadow = true; w.add(m) }
    const bt = cyl(0.09, 0.09, 0.32, M.coral, -0.15, 0.12, 1.5); bt.rotation.set(0, 0.6, Math.PI / 2)
    // lamps
    for (const [i, x] of [-2.1, -0.1, 1.9].entries()) {
      const g = new THREE.Group(); g.position.set(i === 2 ? 2.3 : x, i === 2 ? 3.05 : 3.4, i === 2 ? 1 : -0.9); w.add(g); cyl(0.012, 0.012, 0.75, M.wine, 0, -0.35, 0, g); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.32, 32, 1, true), new THREE.MeshStandardMaterial({ color: C.lemon, side: THREE.DoubleSide, roughness: 0.5 })); sh.position.y = -0.72; sh.castShadow = true; g.add(sh)
      const m = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd070, emissiveIntensity: 2.2 }); const b = ball(0.12, m, 0, -0.84, 0, g); b.castShadow = false
      const l = new THREE.PointLight(0xffc070, 4, 4.5); l.position.y = -1; g.add(l); if (i === 2) { this.lamp = { g, m, l }; sh.rotation.z = 0.3; b.position.x = 0.09 }
    }
    // the exit and the boxes in front of it
    box(0.06, 2, 1.1, M.wine, -4.06, 1, 1.1, w); ball(0.05, M.steel, -4, 1, 1.45, w)
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const g2 = cv.getContext('2d')!; g2.fillStyle = '#f3ee6b'; g2.fillRect(0, 0, 256, 96); g2.fillStyle = '#2b0616'; g2.font = '800 70px "Archivo Variable",sans-serif'; g2.textAlign = 'center'; g2.fillText('EXIT', 128, 73); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace
    const ex = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.32), new THREE.MeshBasicMaterial({ map: tx })); ex.rotation.y = Math.PI / 2; ex.position.set(-4.07, 2.32, 1.1); w.add(ex)
    const bx = new THREE.Group(); bx.position.set(-3.5, 0, 1.1); w.add(bx); keep(bx); box(0.75, 0.62, 0.7, M.card, 0, 0.34, 0.22, bx); box(0.6, 0.55, 0.55, M.card, 0.04, 0.31, -0.5, bx).rotation.y = 0.2; box(0.55, 0.46, 0.5, M.card, -0.02, 0.89, 0.12, bx).rotation.y = -0.25; box(0.12, 0.63, 0.71, M.pink, 0, 0.345, 0.22, bx)
    // things that are fine
    const pl = new THREE.Group(); pl.position.set(3.45, 0, -2.4); w.add(pl); keep(pl); cyl(0.27, 0.2, 0.42, M.white, 0, 0.24, 0, pl); for (let i = 0; i < 9; i++) { const l = ball(0.18, M.green, Math.cos(i * 2.4) * 0.22, 0.65 + (i % 4) * 0.16, Math.sin(i * 2.4) * 0.22, pl); l.scale.set(0.6, 1.6, 0.6); l.rotation.set(Math.sin(i) * 0.5, 0, Math.cos(i * 2.4) * -0.5) }
    const fr = new THREE.Group(); fr.position.set(-2.1, 0, -0.55); w.add(fr); keep(fr); box(1.5, 0.5, 0.8, M.wood, 0, 0.28, 0, fr); for (let i = 0; i < 28; i++) ball(0.105, i % 7 < 3 ? M.coral : i % 7 < 5 ? M.lemon : M.green, -0.6 + (i % 7) * 0.2, 0.6 + (Math.floor(i / 7) % 2) * 0.05, -0.27 + Math.floor(i / 7) * 0.18, fr); box(0.4, 0.22, 0.03, M.white, 0, 0.42, 0.42, fr)
    const bk = new THREE.Group(); bk.position.set(3.3, 0, 2.5); w.add(bk); keep(bk); for (let i = 0; i < 4; i++) { box(0.72, 0.1, 0.5, i % 2 ? M.pink : M.coral, 0, 0.12 + i * 0.13, 0, bk) } const hd = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 8, 28, Math.PI), M.wine); hd.position.y = 0.55; bk.add(hd)
    const ck = cyl(0.33, 0.33, 0.06, M.white, -4.05, 2.3, -1.4); ck.rotation.z = Math.PI / 2; this.clock = new THREE.Group(); this.clock.position.set(-4.0, 2.3, -1.4); w.add(this.clock); box(0.02, 0.24, 0.03, M.wine, 0, 0.1, 0, this.clock)
    // people: cashier on a phone, waiting customer, a helper with a customer
    this.crowd = new Crowd(w, 5, true); const P = this.crowd.p, set = (i: number, x: number, z: number, ry: number, shirt: number) => { Object.assign(P[i], { x, z, ry, y: 0.03, s: 1.05, showT: 1, wait: 0.7 + i * 0.12, careT: 0.7 }); this.crowd.dress(i, shirt) }
    set(0, 2.25, 0.2, 0.25, C.lemon); set(1, 1.95, 2.0, Math.PI, 0xffffff); set(2, -2.45, 2.35, 1.35, C.lemon); set(3, -1.6, 2.5, -1.5, C.pink); set(4, 1.05, 2.3, 2.7, 0xff8a5c); P[1].careT = 0.12; P[4].careT = 0.15; P[2].careT = P[3].careT = 1
  }
  reset() { this.found.clear(); this.near = 0; this.live = true }
  spot(id: string) { this.found.add(id); const c = checks.find(x => x.id === id)!; this.want.set(...c.at); this.near = 1.1 }
  layout() { this.cam.fov = 24; this.back = this.fit(this.W < 600 ? 10.9 : 12.6, this.W < 600 ? 9.8 : 8.8) }
  step(dt: number) {
    const P = this.crowd.p, t = this.t, sway = calm ? 0 : 1, F = this.found
    this.grow = Math.min(1, this.grow + dt / 1.5); this.things.forEach((o, i) => { const g = Math.min(1, Math.max(0, this.grow * 2 - i * 0.11)), e = 1 + 2.2 * Math.pow(g - 1, 3) + 1.2 * Math.pow(g - 1, 2); o.scale.setScalar(Math.max(0.001, e)) })
    // each thing you catch gets put right, in front of you
    P[0].phoneT = F.has('phone') ? 0 : 1; P[0].careT = F.has('phone') ? 1 : 0.35; P[1].careT = P[4].careT = F.has('phone') ? 1 : 0.12
    P[1].yawT = F.has('phone') ? 0 : Math.sin(t * 0.8) * 0.7 * sway; P[4].rollT = F.has('phone') ? 0 : Math.sin(t * 0.6) * 0.15 * sway; P[2].pitchT = Math.max(0, Math.sin(t * 2.2)) * 0.14 * sway; P[3].pitchT = Math.max(0, Math.sin(t * 2 + 2)) * 0.12 * sway
    this.crowd.update(t, dt)
    const bad = Math.sin(t * 31) * Math.sin(t * 7.3) > 0.25 ? 1 : 0.06, l = F.has('lamp') ? 1 : calm ? 0.05 : bad; this.lamp.m.emissiveIntensity = 2.2 * l; this.lamp.l.intensity = 4 * l; this.lamp.g.rotation.z = F.has('lamp') ? 0 : Math.sin(t * 1.4) * 0.09 * sway
    this.clock.rotation.x = -t * 0.4 * sway
    this.near = Math.max(0, this.near - dt); this.zoom += ((this.near > 0 ? 1 : 0) - this.zoom) * ease(dt, 3.4); this.focus.lerp(this.want, ease(dt, 4))
    const an = Math.PI * 0.235 + this.mx * 0.13, up = 0.52 - this.my * 0.05, r = this.back * (1 - this.zoom * 0.13), z = this.zoom * 0.28
    this.cam.position.set(Math.sin(an) * Math.cos(up) * r, 0.9 + Math.sin(up) * r, Math.cos(an) * Math.cos(up) * r).addScaledVector(this.focus, z); this.low += ((this.live ? 0 : 1.5) - this.low) * ease(dt, 3); this.cam.lookAt(this.focus.x * z, 0.95 - this.low + (this.focus.y - 0.95) * z, this.focus.z * z); this.cam.updateMatrixWorld()
    if (this.live) this.onPlace(checks.map(c => ({ id: c.id, ...this.screen(...c.at) })))
  }
}
