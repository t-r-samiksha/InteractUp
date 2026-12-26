import * as THREE from 'three'
import { calm } from '../lib/motion'
import { C, Crowd, Scene3, ease, mat, rnd } from './kit'

/** Twelve stools. People arrive as you answer, and the one facing you stays free. */
export default class Circle extends Scene3 {
  full = 0
  private crowd: Crowd; private stools: THREE.Mesh[] = []; private back = 9; private turn = calm ? 0 : -1.4; private glow: THREE.Mesh
  constructor(c: HTMLCanvasElement) {
    super(c, true); this.s.environmentIntensity = 0.6; this.sun(-4, 9, 4, 2.4, 5)
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, 0.08, 90), mat(C.wine, 0.8)); rug.position.y = -0.04; rug.receiveShadow = true; this.s.add(rug)
    for (const [r, col] of [[2.95, 0xb42e55], [1.35, C.coral]] as const) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 100), mat(col, 0.7)); o.rotation.x = Math.PI / 2; o.position.y = 0.01; this.s.add(o) }
    this.crowd = new Crowd(this.s, 11, true); this.crowd.p.forEach((p, i) => { const a = this.ang(i + 1); Object.assign(p, { x: Math.sin(a) * 2.35, z: Math.cos(a) * 2.35, y: 0.3, ry: a + Math.PI, s: 0.98, careT: 1 }) })
    for (let i = 0; i < 12; i++) { const a = this.ang(i), m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.3, 30), mat(i ? 0xff8fa6 : C.lemon, 0.65)); m.position.set(Math.sin(a) * 2.35, 0.15, Math.cos(a) * 2.35); m.castShadow = m.receiveShadow = true; this.s.add(m); this.stools.push(m) }
    this.glow = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.46, 2.6, 40, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { o: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o; varying vec2 u; void main(){ gl_FragColor=vec4(1.,.95,.4,o*pow(1.-u.y,1.5)); }' })); this.glow.position.set(0, 1.4, 2.35); this.s.add(this.glow)
  }
  private ang(i: number) { return (i / 12) * Math.PI * 2 }
  layout() { this.cam.fov = 28; this.back = this.fit(6.9, 5) }
  step(dt: number) {
    const n = [0, 4, 8, 11][this.full], t = this.t, sway = calm ? 0 : 1, who = Math.floor(t * 0.55) % 11, done = this.full === 3
    this.crowd.p.forEach((p, i) => {
      const seat = (i * 7) % 11, inn = seat < n; if (inn !== !!p.showT) { p.showT = inn ? 1 : 0; p.wait = inn ? (seat % 4) * 0.12 + rnd(i) * 0.1 : 0 }
      if (done) { p.yawT = Math.sin(-p.ry) * 0; const a = Math.atan2(-p.x, 2.35 - p.z + 0.6) - p.ry; p.yawT = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(a), Math.cos(a)))); p.clapT = calm ? 0 : t % 9 < 3 ? 1 : 0; p.hop = calm ? 0 : p.clap * Math.abs(Math.sin(t * 5 + i)) * 0.07 }
      else { const o = this.crowd.p[who], a = Math.atan2(o.x - p.x, o.z - p.z) - p.ry; p.yawT = i === who || !o.showT ? this.mx * 0.4 : Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(a), Math.cos(a)))); p.clapT = 0; p.hop = 0; p.pitchT = i === who ? Math.sin(t * 7) * 0.05 * sway : 0 }
    })
    this.crowd.update(t, dt); const g = (this.glow.material as THREE.ShaderMaterial).uniforms.o; g.value += ((done ? 0.75 : 0.25) - g.value) * ease(dt, 3); this.stools[0].position.y = 0.15 + (done && !calm ? Math.abs(Math.sin(t * 2.4)) * 0.09 : 0)
    this.turn += (0 - this.turn) * ease(dt, 1.6); const a = this.turn + this.mx * 0.22, up = 0.62 - this.my * 0.06, r = this.back
    this.cam.position.set(Math.sin(a) * Math.cos(up) * r, Math.sin(up) * r, Math.cos(a) * Math.cos(up) * r); this.cam.lookAt(0, 0.45, 0)
  }
}
