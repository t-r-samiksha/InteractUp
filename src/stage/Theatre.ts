import * as THREE from 'three'
import { calm } from '../lib/motion'
import { map } from '../data/rooms'
import { C, Crowd, Scene3, box, ease, mat, miniMic, sign } from './kit'

const D = 2.7
/** A theatre with its front wall taken off. Every room is a page. */
export default class Theatre extends Scene3 {
  on_ = 2; into = -1
  onPlace: (r: { x: number; y: number; w: number; h: number }[]) => void = () => {}
  private crowd: Crowd; private lamps: THREE.PointLight[] = []; private back = 20; private lift = new THREE.Group(); private zoom = 0; private rise = calm ? 1 : 0; private world = new THREE.Group(); private walker = 0; private beam: THREE.Mesh; private set: { r: number; f: (p: Crowd['p'][number], t: number) => void }[] = []; private last = ''
  constructor(c: HTMLCanvasElement) {
    super(c, true); this.s.environmentIntensity = 0.42; this.sun(4, 10, 13, 1.7, 10); const w = this.world; this.s.add(w)
    const wine = mat(C.wine, 0.6), cream = mat(0xfff1e6, 0.75), wood = mat(0xf0b98e, 0.65), coral = mat(C.coral, 0.6), lemon = mat(C.lemon, 0.65), pink = mat(C.pink, 0.7), white = mat(0xffffff, 0.6), green = mat(0x3f7d54, 0.8)
    const cyl = (r1: number, r2: number, h: number, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D = w) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 26), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
    map.forEach(r => { const cx = r.x + r.w / 2, m = mat(r.wall, 0.85); box(r.w, r.h, 0.12, m, cx, r.y + r.h / 2, -D / 2 - 0.05, w); box(r.w, 0.1, D, r.id === 'stage' ? wood : cream, cx, r.y + 0.03, 0, w); const l = new THREE.PointLight(0xffdcb0, 5, 6.5, 1.5); l.position.set(cx, r.y + r.h - 0.45, 0.5); w.add(l); this.lamps.push(l) })
    // the shell: slabs, walls, roof and steps
    const L = -6.5, R = 8.45, mid = (L + R) / 2; box(R - L + 0.5, 0.3, D + 0.5, wine, mid, -0.17, 0, w); box(R - L + 0.5, 0.25, D + 0.35, wine, mid, 6.18, 0, w)
    for (const x of [L, -2.4, 2.4, 6.4, R]) box(0.2, 6.2, D + 0.15, wine, x, 3, 0, w); for (const x of [-4.4, 4.4]) box(4, 0.2, D + 0.1, wine, x, 3, 0, w)
    const tri = new THREE.Shape(); tri.moveTo(-3.1, 0); tri.lineTo(3.1, 0); tri.lineTo(0, 1.55); const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: D * 0.7, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }), coral); ped.position.set(0, 6.3, -D * 0.35); ped.castShadow = true; w.add(ped)
    const sg = sign('InteractUp', 2.6, 0.55, '#ff4b33', '#2b0616', 160); sg.position.set(0, 6.72, D * 0.35 + 0.08); w.add(sg); for (let i = 0; i < 3; i++) box(4.6 - i * 0.3, 0.12, 0.35, cream, 0, -0.28 - i * 0.0 - (2 - i) * -0.0 - i * 0.12, D / 2 + 0.4 + i * 0.3, w)
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a }), 40), o = new THREE.Object3D(); for (let i = 0; i < 40; i++) { o.position.set(L + 0.1 + (i / 39) * (R - L - 0.2), 6.18, D / 2 + 0.2); o.updateMatrix(); bulbs.setMatrixAt(i, o.matrix) } w.add(bulbs)
    // stage: curtains, mic and a spotlight
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) cyl(0.17, 0.2, 5.8, i % 2 ? coral : mat(0xb8291c, 0.75), e * (2.12 - i * 0.2), 2.95, -0.75 + (i % 2) * 0.12)
    box(4.5, 0.6, 0.25, coral, 0, 5.6, -0.6, w); box(4.4, 0.55, 1.15, wood, 0, 0.32, -0.55, w); const mic = miniMic(); mic.position.set(0.36, 0.6, -0.25); w.add(mic)
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.85, 4.7, 40, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { o: { value: 0.35 } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o; varying vec2 u; void main(){ gl_FragColor=vec4(1.,.86,.62,o*pow(u.y,.8)); }' })); this.beam.position.set(0, 2.95, -0.4); w.add(this.beam)
    // circle room
    const cr = cyl(1.25, 1.25, 0.04, mat(0xb42e55, 0.9), -4.4, 3.27, 0.05); cr.castShadow = false
    // shop
    for (const x of [-5.7, -4.65]) { box(0.95, 1.7, 0.35, wood, x, 0.9, -1.05, w); for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) cyl(0.075, 0.075, 0.24, [coral, lemon, white, pink][(j + k) % 4], x - 0.33 + j * 0.22, 0.42 + k * 0.52, -0.82) } box(1.25, 0.62, 0.45, lemon, -3.35, 0.38, 0.3, w); box(0.3, 0.22, 0.06, wine, -3.6, 0.82, 0.3, w)
    // campus
    const bd = sign('Go left!', 1.5, 0.75, '#2b0616', '#f3ee6b'); bd.position.set(4.4, 5.05, -1.27); w.add(bd); for (const [x, z] of [[3.3, 0.45], [5.6, -0.4]]) { box(0.6, 0.05, 0.42, white, x, 3.75, z, w); box(0.06, 0.45, 0.36, wine, x, 3.5, z, w) } cyl(0.17, 0.13, 0.26, coral, 4.5, 3.35, 0.75); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), green); l.scale.set(0.7, 1.4, 0.7); l.position.set(4.5 + Math.cos(i * 1.3) * 0.1, 3.68 + (i % 2) * 0.12, 0.75 + Math.sin(i * 1.3) * 0.1); w.add(l) }
    // museum
    for (const [i, x] of [3.1, 4.35, 5.6].entries()) { box(0.86, 1.12, 0.07, white, x, 1.55, -1.24, w); box(0.72, 0.98, 0.075, [coral, lemon, pink][i], x, 1.55, -1.23, w); box(0.34, 0.34, 0.08, wine, x, 1.62, -1.225, w) }
    // lift
    w.add(this.lift); box(1.5, 0.08, 1.7, lemon, 7.4, 0, 0.1, this.lift); box(1.5, 0.08, 1.7, lemon, 7.4, 1.75, 0.1, this.lift); box(1.5, 1.7, 0.06, mat(0xffd9a0, 0.4), 7.4, 0.88, -0.72, this.lift); cyl(0.02, 0.02, 6, white, 7.4, 3.05, -0.2)
    // people, each with a small job
    this.crowd = new Crowd(w, 31, true); this.crowd.blindfold(20, w); let n = 0; const add = (r: number, x: number, y: number, z: number, ry: number, s: number, f: (p: Crowd['p'][number], t: number) => void = () => {}, shirt?: number) => { Object.assign(this.crowd.p[n], { x, y, z, ry, s, showT: 1, wait: 0.2 + n * 0.02, careT: 1 }); if (shirt) this.crowd.dress(n, shirt); this.set.push({ r, f }); n++ }
    const nod = (p: Crowd['p'][number], t: number) => { p.pitchT = Math.max(0, Math.sin(t * 2.2 + p.seed * 30)) * 0.15 }
    add(2, 0, 0.6, -0.35, 0, 1.15, (p, t) => { p.leanT = Math.sin(t * 1.8) * 0.08; p.yawT = Math.sin(t * 0.8) * 0.5 }, C.lemon)
    for (let i = 0; i < 9; i++) add(2, -1.7 + (i % 5) * 0.85 + (i > 4 ? 0.42 : 0), 0.08, 0.62 + (i > 4 ? 0.55 : 0), Math.PI, 0.78, (p, t) => { p.clapT = this.on_ === 2 || t % 11 < 2.5 ? 1 : 0; p.hop = this.on_ === 2 && !calm ? Math.abs(Math.sin(t * 5 + i)) * 0.07 : 0 })
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + 0.45; add(0, -4.4 + Math.sin(a) * 1.15, 3.25, 0.05 + Math.cos(a) * 0.72, a + Math.PI, 0.82, (p, t) => { p.yawT = Math.sin(t * 0.6 + i) * 0.5; nod(p, t); p.hop = this.on_ === 0 && !calm ? Math.abs(Math.sin(t * 4 + i)) * 0.1 : 0 }) } // 10-16
    add(1, -3.3, 0.08, -0.15, 0.1, 0.98, p => { p.phoneT = this.on_ === 1 ? 0 : 1 }, C.pink); add(1, -3.5, 0.08, 0.95, Math.PI - 0.2, 0.98, p => { p.careT = this.on_ === 1 ? 1 : 0.1 }); add(1, -5.1, 0.08, 0.15, 2.6, 0.98, nod) // 17-19
    add(3, 3.4, 3.23, 0, 1.57, 0.98, (p, t) => { const k = calm ? 0.4 : (Math.sin(t * 0.55) + 1) / 2, was = p.x; p.x = 3.6 + k * 1.5; if (Math.abs(p.x - was) > 0.0005) p.ry = p.x > was ? 1.57 : -1.57; p.hop = calm ? 0 : Math.abs(Math.sin(t * 6)) * 0.05 }, C.coral) // 20, blindfolded
    add(3, 5.75, 3.23, 0.55, -1.2, 0.95, (p, t) => { p.clapT = this.on_ === 3 ? 1 : 0; nod(p, t) }); add(3, 2.95, 3.23, -0.55, 0.9, 0.95, nod)
    add(4, 3.1, 0.08, -0.35, Math.PI, 0.98, (p, t) => { p.yawT = Math.sin(t * 0.5) * 0.3 }); add(4, 4.5, 0.08, -0.25, 2.8, 0.98, nod); add(4, 5.5, 0.08, 0.45, -2.6, 0.98, (p, t) => { p.yawT = Math.sin(t * 0.4) * 0.6 })
    add(5, 7.1, 0, 0.2, 0.7, 0.95, (p, t) => { p.leanT = Math.sin(t * 3) * 0.05; p.y = this.lift.position.y + 0.04 }, C.coral); add(5, 7.7, 0, 0.1, -0.7, 0.95, (p, t) => { p.y = this.lift.position.y + 0.04; nod(p, t) }, 0xffffff)
    // two late arrivals on the steps
    add(-1, -1.0, -0.62, 2.2, 2.9, 0.95, (p, t) => { p.yawT = Math.sin(t * 0.5) * 0.4 }); add(-1, -0.4, -0.62, 2.35, -2.9, 0.95, nod); add(-1, 1.2, -0.62, 2.3, 3.0, 0.95, p => { p.phoneT = 1 })
  }
  layout() { this.cam.fov = 24; this.back = this.fit(this.W < 700 ? 16.3 : 16.8, this.W < 700 ? 8.6 : 9.7) }
  step(dt: number) {
    const t = this.t, w = this.on_, r = this.into >= 0 ? map[this.into] : null
    this.rise = Math.min(1, this.rise + dt / 0.9); const e = 1 - Math.pow(1 - this.rise, 4); this.world.position.y = (e - 1) * 3; this.world.scale.setScalar(0.9 + e * 0.1)
    this.lamps.forEach((l, i) => { l.intensity += ((i === w ? 17 : 3.2) - l.intensity) * ease(dt, 6) })
    ;(this.beam.material as THREE.ShaderMaterial).uniforms.o.value = w === 2 ? 0.55 : 0.25
    const y = w === 5 ? 4 : calm ? 1 : (Math.sin(t * 0.45) + 1) * 2; this.lift.position.y += (y + 0.08 - this.lift.position.y) * ease(dt, 1.8)
    this.set.forEach((q, i) => q.f(this.crowd.p[i], t)); this.crowd.update(t, dt)
    this.zoom += ((r ? 1 : 0) - this.zoom) * ease(dt, 3.6); const z = this.zoom, a = map[w], cx = 0.95, cy = 3.15, f = r ?? a, fx = f.x + f.w / 2, fy = f.y + f.h / 2, k = r ? z : 0.045
    this.cam.position.set(cx + (fx - cx) * k + this.mx * 2.1 * (1 - z), cy + 0.5 + (fy - cy) * k - this.my * 0.9 * (1 - z), this.back * (1 - z * 0.72)); this.cam.lookAt(cx + (fx - cx) * k, cy + (fy - cy) * k, 0); this.cam.updateMatrixWorld()
    if (this.rise >= 1 && !r) { const box2 = map.map(m => { const p = this.screen(m.x, m.y + m.h, D / 2), q = this.screen(m.x + m.w, m.y, D / 2); return { x: p.x, y: p.y, w: q.x - p.x, h: q.y - p.y } }), key = box2.map(b => `${b.x | 0},${b.y | 0}`).join(); if (key !== this.last) { this.last = key; this.onPlace(box2) } }
  }
}
