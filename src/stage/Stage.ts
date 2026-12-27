import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { voice, H_LEN } from '../lib/voice'
import { dots } from '../data/india'
import { shiny, weak } from '../lib/device'
import { plain, shaders } from './kit'

const vert = /* glsl */ `
attribute vec3 a1, a2, a3, a4; attribute vec4 aR; attribute float aS;
uniform float uP, uT, uL, uPx, uPy, uH[${H_LEN}];
varying vec3 vC; varying float vA;
float hist(float d){ float f = clamp(d, 0., ${H_LEN - 2}.); int i = int(f); return mix(uH[i], uH[i+1], fract(f)); }
float phase(float k){ float t = clamp((uP - k) * 1.6 - aR.x * .6, 0., 1.); return t*t*(3.-2.*t); }
void main(){
  float t0 = phase(0.), t1 = phase(1.), t2 = phase(2.), t3 = phase(3.);
  float w0 = 1.-t0, w1 = t0*(1.-t1), w2 = t1*(1.-t2), w3 = t2*(1.-t3), w4 = t3;

  // the floor: your voice travels outwards from the mic
  vec3 p0 = position; float d = aR.w;
  float h0 = hist(d * 7.);
  p0.y += h0 * 1.15 * exp(-d*.22) + sin(d*3.2 - uT*1.5) * .045;

  // nerves
  vec3 p1 = a1 + vec3(sin(uT*2.1 + aR.y*40.), cos(uT*2.7 + aR.z*40.), sin(uT*1.9 + aR.x*40.)) * (.07 + uL*.55);

  // the first words, as a live waveform
  vec3 p2 = a2; float u = abs(a2.x) / 4.6;
  float idle = .16 + .3*abs(sin(a2.x*1.7 + uT*1.3)*sin(a2.x*.63 - uT*.8));
  p2.y = 1.75 + a2.y * (idle*(1.-u*.5) + hist(u*42.)*1.7);

  // the circle: someone is always talking
  vec3 p3 = a3; float who = mod(floor(uT*.7), 12.); float me = step(abs(aS - 100. - who), .5);
  p3.y += sin(uT*1.4 + aS*1.7)*.018 + me*(.07 + uL*.25);

  // the country
  vec3 p4 = a4; float r = distance(a4.xy, vec2(uPx, uPy));
  float ring = exp(-pow((fract(uT*.22)*4.2 - r)*3.4, 2.));
  p4.z += ring*.28 + hist(r*11.)*.75;

  vec3 p = mix(mix(mix(mix(p0,p1,t0),p2,t1),p3,t2),p4,t3);
  float sw = t0*(1.-t0) + t1*(1.-t1) + t2*(1.-t2) + t3*(1.-t3);
  p += vec3(sin(aR.y*30.+uT), cos(aR.z*30.-uT*.7), sin(aR.x*30.+uT*.6)) * sw * 1.7;

  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  float s = w0*(.85 + h0*2.4) + w1*(.7+aR.y*1.3) + w2*1.1 + w3*(.95+me*.35) + w4*(1.05+ring*.9);
  gl_PointSize = s * uSize / -mv.z;

  vec3 pink = vec3(1.,.725,.788), coral = vec3(1.,.294,.2), lemon = vec3(.953,.933,.42), white = vec3(1.);
  vC = w0*mix(vec3(.86,.29,.33), mix(coral, lemon, smoothstep(.25,.9,h0)), clamp(.18 + h0*2.4,0.,1.))
     + w1*mix(coral, pink, aR.y) + w2*mix(coral, lemon, clamp(abs(a2.y)*.9,0.,1.)) + w3*mix(pink, lemon, me) + w4*mix(coral, white, clamp(ring*1.3,0.,1.));
  vA = mix(smoothstep(11., 3., d), 1., t0);
}`.replace('uniform float uP', 'uniform float uSize; uniform float uP')
const frag = /* glsl */ `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor = vec4(vC, vA*smoothstep(.5,.4,d)); }`

const MAP = { w: 3.75, m: 2.05, wy: 1.5, my: 3 }
const CITY: [string, number, number][] = [['Delhi NCR', 0.31, 0.28], ['Mumbai', 0.163, 0.594], ['Pune', 0.205, 0.625], ['Bengaluru', 0.324, 0.795], ['Kolkata', 0.691, 0.478]]

export class Stage {
  target = 0; on = true
  private p = 0; private t = 0; private r: THREE.WebGLRenderer; private s = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(38, 1, 0.1, 60)
  private pts!: THREE.Points; private mat: THREE.ShaderMaterial; private mic = new THREE.Group(); private head = new THREE.Group(); private cone!: THREE.Mesh
  private px = 0; private py = 0; private mx = 0; private my = 0; private wide = true; private n: number; private v = new THREE.Vector3()
  constructor(private c: HTMLCanvasElement) {
    const small = innerWidth < 760, light = weak()
    this.n = light ? 4500 : small ? 7000 : 13000
    this.r = new THREE.WebGLRenderer({ canvas: c, antialias: !small, alpha: true, powerPreference: 'high-performance' })
    this.r.setPixelRatio(Math.min(devicePixelRatio, light ? 1.2 : small ? 1.6 : 1.75))
    this.r.toneMapping = THREE.ACESFilmicToneMapping
    if (shiny()) { const pm = new THREE.PMREMGenerator(this.r); this.s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose() }
    this.mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, uniforms: { uP: { value: 0 }, uT: { value: 0 }, uL: { value: 0 }, uPx: { value: 0 }, uPy: { value: 0 }, uSize: { value: 30 }, uH: { value: voice.hist } } })
    this.buildMic(); if (!this.s.environment) plain(this.s); this.resize()
    addEventListener('resize', this.resize); addEventListener('pointermove', this.move, { passive: true })
  }
  private move = (e: PointerEvent) => { this.px = (e.clientX / innerWidth) * 2 - 1; this.py = (e.clientY / innerHeight) * 2 - 1 }

  private buildMic() {
    const coral = new THREE.MeshStandardMaterial({ color: 0xff3a22, roughness: 0.32, metalness: 0.25 })
    const steel = new THREE.MeshStandardMaterial({ color: 0xffe3e0, roughness: 0.22, metalness: 1 })
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a0813, roughness: 0.5, metalness: 0.6 })
    // woven grille, drawn once
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d')!
    g.fillStyle = '#3a1520'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 9
    for (let i = -64; i < 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke() }
    const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(26, 13); tx.anisotropy = 8; tx.colorSpace = THREE.SRGBColorSpace
    const grille = new THREE.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: 1.5, metalness: 0.85, roughness: 0.34, color: 0xffd9d2 })
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 64, 40), grille); ball.scale.y = 1.08; ball.position.y = 0.94
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.418, 0.035, 14, 72), steel); band.rotation.x = Math.PI / 2; band.position.y = 0.92
    const prof = [[0, -0.95], [0.13, -0.95], [0.15, -0.9], [0.165, -0.5], [0.2, 0.2], [0.25, 0.45], [0.31, 0.58], [0.33, 0.66], [0, 0.66]].map(([x, y]) => new THREE.Vector2(x, y))
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), coral)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.325, 0.07, 56), steel); collar.position.y = 0.63
    const sw = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.1, 6, 14), steel); sw.position.set(0, 0.14, 0.2)
    this.head.add(ball, band, body, collar, sw)
    this.head.rotation.set(0.34, 0, 0.42); this.head.position.y = 1.95
    const clip = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.2, 0.3, 32, 1, true), dark); clip.position.y = -0.18; this.head.add(clip)
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 1.85, 18), steel); pole.position.y = 0.93
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.06, 56), dark); foot.position.y = 0.03
    this.mic.add(this.head, pole, foot)
    const key = new THREE.DirectionalLight(0xfff2c9, 3.4); key.position.set(-2, 6, 5)
    const rim = new THREE.DirectionalLight(0xff6a8a, 5); rim.position.set(5, 3, -4)
    this.s.add(this.mic, key, rim); this.s.environmentIntensity = 0.55
    this.cone = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1.75, 6.4, 64, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { o: { value: 0.2 } }, vertexShader: `varying vec2 u; varying float f; void main(){u=uv; vec3 n=normalize(normalMatrix*normal); f=abs(n.z); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform float o; varying vec2 u; varying float f; void main(){ gl_FragColor=vec4(vec3(1.,.86,.72), o*pow(f,1.6)*smoothstep(0.,.75,u.y)); }` }))
    this.cone.position.y = 3.2; this.s.add(this.cone)
  }

  private build() {
    const n = this.n, w = this.wide, R = (a = 1) => (Math.random() - 0.5) * 2 * a
    const mic = w ? 2.05 : 0.82, ox = w ? 1.75 : 0, oy = w ? 0 : 0.75, sc = w ? 0.9 : 0.62
    const A = Array.from({ length: 5 }, () => new Float32Array(n * 3)), Q = new Float32Array(n * 4)
    const rings = 74
    // points on each ring grow with the radius so the floor stays even
    const per: number[] = []; let tot = 0; for (let i = 0; i < rings; i++) { per.push(i + 3); tot += i + 3 }
    let ring = 0, inRing = 0, cnt = Math.round((per[0] / tot) * n)
    const cols = w ? 150 : 96
    for (let i = 0; i < n; i++) {
      if (inRing >= cnt && ring < rings - 1) { ring++; inRing = 0; cnt = Math.max(1, Math.round((per[ring] / tot) * n)) }
      const rad = 0.5 + ring * 0.135, an = (inRing++ / cnt) * Math.PI * 2 + ring * 0.37
      A[0].set([mic + Math.cos(an) * rad, 0, Math.sin(an) * rad], i * 3)
      const seat = i % 12, sa = (seat / 12) * Math.PI * 2
      Q.set([Math.random(), Math.random(), Math.random(), 0], i * 4)
      const b = Math.pow(Math.random(), 0.6)
      // a storm with a calm middle, so the headline stays readable
      const th = Math.random() * 6.283, far = 0.74 + b * 0.75
      A[1].set([Math.cos(th) * far * (w ? 4.1 : 1.75), 1.7 + Math.sin(th) * far * (w ? 2.05 : 2.7), R(1.1)], i * 3)
      const col = i % cols, x = (col / (cols - 1) - 0.5) * 2 * (w ? 4.7 : 2)
      A[2].set([x, R(), (Math.random() - 0.5) * 0.12], i * 3)
      // twelve seated people, each a head and shoulders
      const isHead = Math.random() < 0.34, u = Math.acos(R()), vv = Math.random() * 6.283
      let hx = Math.sin(u) * Math.cos(vv), hy = Math.cos(u), hz = Math.sin(u) * Math.sin(vv)
      if (isHead) { hx *= 0.17; hy = hy * 0.2 + 0.98; hz *= 0.17 } else { hy = Math.abs(hy) * 0.66 + 0.06; hx *= 0.34; hz *= 0.24 }
      const ca = Math.cos(sa), si = Math.sin(sa), RR = 1.95
      const rx = hx * -si + hz * ca, rz = hx * ca + hz * si
      A[3].set([ox * 1.02 + (ca * RR + rx) * sc, 0.35 + oy + hy * sc * 1.15 + (w ? 0.2 : 0.5), (si * RR + rz) * sc], i * 3)
      const [dx, dy] = dots[i % dots.length], ms = w ? MAP.w : MAP.m
      A[4].set([ox + (dx - 0.5) * ms * 0.88, (w ? MAP.wy : MAP.my) - (dy - 0.5) * ms, -Math.floor(i / dots.length) * 0.014], i * 3)
      Q[i * 4 + 3] = 0
    }
    // aR.w is the distance to the mic on the floor; aS is the seat number in the circle
    const seatAttr = new Float32Array(n); for (let i = 0; i < n; i++) { seatAttr[i] = 100 + (i % 12); Q[i * 4 + 3] = Math.hypot(A[0][i * 3] - mic, A[0][i * 3 + 2]) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(A[0], 3))
    A.slice(1).forEach((a, k) => g.setAttribute('a' + (k + 1), new THREE.BufferAttribute(a, 3)))
    g.setAttribute('aR', new THREE.BufferAttribute(Q, 4)); g.setAttribute('aS', new THREE.BufferAttribute(seatAttr, 1))
    if (this.pts) { this.pts.geometry.dispose(); this.pts.geometry = g } else { this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; this.s.add(this.pts) }
    this.mic.position.x = this.cone.position.x = mic
    this.mat.uniforms.uPx.value = ox + (0.31 - 0.5) * (w ? MAP.w : MAP.m) * 0.88; this.mat.uniforms.uPy.value = (w ? MAP.wy : MAP.my) + 0.22 * (w ? MAP.w : MAP.m)
  }
  private resize = () => {
    const W = this.c.clientWidth || innerWidth, H = this.c.clientHeight || innerHeight, w = W / H > 0.95 && W > 760
    this.r.setSize(W, H, false); this.cam.aspect = W / H; this.cam.fov = w ? 38 : 46; this.cam.updateProjectionMatrix()
    this.mat.uniforms.uSize.value = H * this.r.getPixelRatio() * (w ? 0.036 : 0.031)
    if (w !== this.wide || !this.pts) { this.wide = w; this.build() }
  }
  private alive = true
  prepare() { return shaders(this.r, this.s, this.cam, () => this.alive) }
  /** Screen positions of the five cities, so real HTML labels can sit on the map. */
  cities() {
    const w = this.wide, ox = w ? 1.75 : 0, cy = w ? MAP.wy : MAP.my, ms = w ? MAP.w : MAP.m
    return CITY.map(([name, x, y]) => { this.v.set(ox + (x - 0.5) * ms * 0.88, cy - (y - 0.5) * ms, 0.05).project(this.cam); return { name, x: (this.v.x * 0.5 + 0.5) * this.c.clientWidth, y: (-this.v.y * 0.5 + 0.5) * this.c.clientHeight } })
  }
  frame(dt: number) {
    if (!this.on) return
    this.t += dt; const k = 1 - Math.pow(0.0015, dt)
    this.p += (this.target - this.p) * k
    this.mx += (this.px - this.mx) * k * 0.6; this.my += (this.py - this.my) * k * 0.6
    const u = this.mat.uniforms; u.uP.value = this.p; u.uT.value = this.t; u.uL.value = voice.level
    const away = Math.min(1, Math.max(0, this.p * 1.25)), e = away * away * (3 - 2 * away)
    this.mic.visible = this.cone.visible = e < 0.999
    this.mic.position.y = -e * 4.4; this.mic.rotation.y = this.mx * 0.5 + Math.sin(this.t * 0.4) * 0.06 + e * 1.6
    this.head.rotation.x = 0.34 + this.my * 0.16; this.head.rotation.z = 0.42 - this.mx * 0.14
    this.mic.scale.setScalar((this.wide ? 1.12 : 0.62) + voice.level * 0.05)
    ;(this.cone.material as THREE.ShaderMaterial).uniforms.o.value = (0.17 + voice.level * 0.2) * (1 - e)
    const ringy = Math.max(0, 1 - Math.abs(this.p - 3) * 1.4)
    this.cam.position.set(this.mx * 0.35, (this.wide ? 1.75 : 2.05) - this.my * 0.18 + ringy * 1.55, 7.3)
    const low = this.wide ? 0 : (1 - Math.min(1, this.p)) * 1.35
    this.cam.lookAt(this.mx * 0.1, (this.wide ? 1.62 : 1.75) - ringy * 0.45 - low, 0)
    this.r.render(this.s, this.cam)
  }
  dispose() { this.alive = false; removeEventListener('resize', this.resize); removeEventListener('pointermove', this.move); this.pts.geometry.dispose(); this.mat.dispose(); this.r.dispose() }
}
