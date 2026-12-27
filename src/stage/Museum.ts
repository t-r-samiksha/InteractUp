import * as THREE from 'three'
import { doors, halls, LONG, pieces } from '../data/museum'
import { media } from '../data/links'
import { calm } from '../lib/motion'
import { saver, weak } from '../lib/device'
import { C, Crowd, Scene3, box, ease, mat, miniMic, rnd, sign } from './kit'

const W = 2.9, TALL = 4.3, bend = (s: number) => Math.sin(s * 0.115) * 1.9
const at = (s: number, off = 0) => { const x = bend(s), d = Math.cos(s * 0.115) * 1.9 * 0.115, n = Math.hypot(1, d), tx = d / n, tz = -1 / n; return { x: x - tz * off, z: -s + tx * off, tx, tz, rx: -tz, rz: tx } }

/** A walk through past nights, seen through your own eyes. Scrolling moves your feet, dragging turns your head. */
export default class Museum extends Scene3 {
  /** where you want to stand, 0 at the door and 1 at the last frame */ goal = 0
  near = -1; onNear: (i: number) => void = () => {}
  private s0 = 0; private yaw = 0; private look = 0; private lookT = 0; private bob = 0; private pace = 0
  private posters: THREE.Mesh[] = []; private hands: THREE.Group[] = []; private crowd: Crowd; private spots: { x: number; z: number; ry: number }[] = []; private vids: Record<number, HTMLVideoElement> = {}; private ray = new THREE.Raycaster(); private queue: number[] = []; private mic = miniMic(); private dead = false; private stands: THREE.Group[] = []
  constructor(c: HTMLCanvasElement) {
    super(c); this.s.fog = new THREE.Fog(0x2b0616, 7, 25); this.s.background = new THREE.Color(0x2b0616); this.s.environmentIntensity = 0.5
    this.s.add(new THREE.HemisphereLight(0xffe3d6, 0x5a1534, 1.7)); const sun = new THREE.DirectionalLight(0xffe9cc, 1.5); sun.position.set(3, 8, 4); this.s.add(sun)
    // floor, carpet and ceiling follow the bend; each hall has its own wall colour
    const strip = (a: number, b: number, p: (s: number) => [number, number, number, number, number, number], m: THREE.Material) => { const v: number[] = [], ix: number[] = [], n = Math.ceil((b - a) / 0.6); for (let i = 0; i <= n; i++) { v.push(...p(a + ((b - a) * i) / n)); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); this.s.add(o); return o }
    const two = (color: number, r = 0.85) => new THREE.MeshStandardMaterial({ color, roughness: r, side: THREE.DoubleSide }), end = LONG + 4.4
    const flat = (w: number, y: number) => (s: number): [number, number, number, number, number, number] => { const l = at(s, -w), r = at(s, w); return [l.x, y, l.z, r.x, y, r.z] }
    strip(-7, end, flat(W, 0), two(0xf0c9a4, 0.4)); strip(-7, end, flat(0.95, 0.012), two(C.coral, 0.95)); strip(-7, end, flat(W, TALL), two(0x3a0a20))
    for (const e of [-1.02, 1.02]) strip(-7, end, s => { const a = at(s, e - 0.04), b = at(s, e + 0.04); return [a.x, 0.014, a.z, b.x, 0.014, b.z] }, two(C.lemon, 0.8))
    halls.forEach((h, k) => {
      const a = k ? doors[k] : -7, b = doors[k + 1] ?? end
      for (const sd of [-1, 1]) { strip(a, b, s => { const q = at(s, sd * W); return [q.x, 0, q.z, q.x, TALL, q.z] }, two(h.wall)); strip(a, b, s => { const q = at(s, sd * (W - 0.03)); return [q.x, 0, q.z, q.x, 0.2, q.z] }, two(0xfff1ea)) }
      // archway with the hall's name
      const q = at(doors[k]), g = new THREE.Group(); g.position.set(q.x, 0, q.z); g.rotation.y = Math.atan2(-q.tx, -q.tz); this.s.add(g)
      const m = mat([C.pink, C.lemon, 0xffffff, C.coral][k], 0.7); box(0.55, TALL, 0.4, m, -W + 0.1, TALL / 2, 0, g); box(0.55, TALL, 0.4, m, W - 0.1, TALL / 2, 0, g); box(W * 2, 0.95, 0.4, m, 0, TALL - 0.45, 0, g)
      const t = sign(h.t, 3.6, 0.6, '#' + m.color.getHexString(), '#2b0616'); t.position.set(0, TALL - 0.47, 0.21); g.add(t)
    })
    // framed pieces, turned a little towards whoever is walking
    const glow = new THREE.CanvasTexture((() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d')!, r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(255,235,190,.85)'); r.addColorStop(1, 'rgba(255,235,190,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return cv })())
    const gm = new THREE.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, fog: false }), fr = mat(0xfff6ee, 0.4), dk = mat(C.wine, 0.45), steel = mat(0xe9d3cf, 0.3, 0.8)
    pieces.forEach((p, i) => {
      const q = at(p.s, p.side * (W - 0.62)), th = 0.6, fx = -q.rx * p.side * Math.cos(th) - q.tx * Math.sin(th), fz = -q.rz * p.side * Math.cos(th) - q.tz * Math.sin(th), g = new THREE.Group(); g.position.set(q.x, 1.72, q.z); g.rotation.y = Math.atan2(fx, fz); this.s.add(g); this.stands.push(g)
      const reel = !!p.shot.video, h = reel ? 2.3 : 2.05, pl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x5a1534, toneMapped: false })); pl.scale.set(h * (reel ? 0.5625 : 0.72), h, 1); pl.position.z = 0.07; pl.userData = { i, h }; g.add(pl); this.posters.push(pl)
      const f = box(1, 1, 0.1, reel ? dk : fr, 0, 0, 0, g); f.scale.set(pl.scale.x + 0.17, h + 0.17, 1); pl.userData.frame = f
      box(0.05, 1.0, 0.05, steel, 0, -h / 2 - 0.35, -0.08, g); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.05, 28), dk); base.position.set(0, -1.69, -0.08); g.add(base)
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.2, 16), steel); lamp.position.set(0, h / 2 + 0.36, 0.42); lamp.rotation.x = 0.7; g.add(lamp); box(0.02, 0.02, 0.5, steel, 0, h / 2 + 0.36, 0.17, g)
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.8), gm); gl.position.z = -0.09; g.add(gl); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), gm); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -1.695, 0.8); g.add(fl)
      // a rope on every other piece
      if (i % 2 === 0) for (const e of [-0.95, 0.95]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 12), steel); post.position.set(e, -1.36, 0.95); g.add(post); const k = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), steel); k.position.set(e, -0.99, 0.95); g.add(k); if (e < 0) { const c2 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.95, -1.03, 0.95), new THREE.Vector3(0, -1.38, 0.95), new THREE.Vector3(0.95, -1.03, 0.95)); g.add(new THREE.Mesh(new THREE.TubeGeometry(c2, 18, 0.028, 8), mat(0xb42e55, 0.8))) } }
      this.queue.push(i)
    })
    // nothing here moves, so its place is worked out once
    this.stands.forEach(g => g.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false }))
    // other visitors, standing past each piece so they never block it
    const who = pieces.filter((_, i) => i % 3 !== 1); this.crowd = new Crowd(this.s, who.length + 4)
    this.crowd.p.forEach((p, i) => {
      if (i < who.length) { const w = who[i], q = at(w.s + 1.35, w.side * (W - 1.0)), f = at(w.s, w.side * (W - 0.6)); Object.assign(p, { x: q.x, z: q.z, ry: Math.atan2(f.x - q.x, f.z - q.z), s: 1.42 }) }
      else { const k = i - who.length, q = at(LONG + 3 - (k % 2) * 0.5, [-2.2, -1.65, 1.65, 2.2][k]), f = at(LONG); Object.assign(p, { x: q.x, z: q.z, ry: Math.atan2(f.x - q.x, f.z - q.z), s: 1.42 }) }
      p.showT = 1; p.careT = 0.9; this.spots.push({ x: p.x, z: p.z, ry: p.ry })
    })
    // the last frame is empty
    const q = at(LONG + 4.2), g = new THREE.Group(); g.position.set(q.x, 0, q.z); g.rotation.y = Math.atan2(-q.tx, -q.tz); this.s.add(g)
    box(W * 2.2, TALL, 0.2, mat(C.lemon, 0.8), 0, TALL / 2, -0.12, g); box(2.9, 2.3, 0.12, fr, 0, 2.25, 0.05, g); const yours = sign('Your night\ngoes here', 2.7, 2.1, '#2b0616', '#f3ee6b', 512); yours.position.set(0, 2.25, 0.12); g.add(yours)
    this.mic.scale.setScalar(1.25); const mq = at(LONG + 3.1); this.mic.position.set(mq.x, 0, mq.z); this.s.add(this.mic)
    // your own hands, one of them holding the ticket
    this.s.add(this.cam); const skin = mat(0xb67a52, 0.6), cuff = mat(C.coral, 0.7), white = mat(0xffffff, 0.6)
    for (const e of [-1, 1]) { const h = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 22, 18), skin), thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.04, 6, 12), skin), arm = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.07, 0.3, 24), cuff), rim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.009, 10, 28), white); arm.position.y = -0.185; rim.position.y = -0.04; rim.rotation.x = Math.PI / 2; ball.scale.set(0.9, 1.1, 0.85); thumb.position.set(-e * 0.04, 0.026, 0.022); thumb.rotation.z = e * 0.7; h.add(ball, thumb, arm, rim); if (e > 0) { const t = sign('ADMIT ONE', 0.2, 0.094, '#f3ee6b', '#2b0616'); t.position.set(-0.035, 0.075, 0.012); t.rotation.set(-0.25, 0.12, 0.1); h.add(t) } h.userData.e = e; this.cam.add(h); this.hands.push(h) }
    this.load()
  }
  /** Pictures load one at a time and go to the graphics card early, so nothing stutters mid-walk. */
  private async load() {
    const L = new THREE.TextureLoader()
    // unpack each picture away from the main thread, and smaller on simple devices
    const get = async (u: string) => { try { const b = await (await fetch(u)).blob(), t = new THREE.Texture(await createImageBitmap(b, { imageOrientation: 'flipY', ...(weak() ? { resizeWidth: 384, resizeQuality: 'medium' as const } : {}) })); t.flipY = false; t.needsUpdate = true; return t } catch { return L.loadAsync(u) } }
    while (this.queue.length && !this.dead) {
      // nearest first, and only a few steps ahead, so a slow connection is not asked for all of them
      const here = this.goal * LONG, far = (i: number) => { const d = pieces[i].s - here; return d < -2 ? 8 - d : d }; this.queue.sort((a, b) => far(a) - far(b)); if (far(this.queue[0]) > (saver() ? 9 : 22)) { await new Promise(r => setTimeout(r, 250)); continue }
      const i = this.queue.shift()!, p = pieces[i]
      try { const t = await get(media(`gallery/${p.shot.f}.${p.shot.video ? 'jpg' : 'webp'}`)); if (this.dead) { t.dispose(); return } t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.r.initTexture(t); const o = this.posters[i], im = t.image as { width: number; height: number }, a = im.width / im.height, h = a > 1 ? 2.1 / a : o.userData.h, m = o.material as THREE.MeshBasicMaterial; o.scale.set(h * a, h, 1); (o.userData.frame as THREE.Mesh).scale.set(h * a + 0.17, h + 0.17, 1); for (const x of [o, o.userData.frame as THREE.Mesh]) x.updateMatrix(); this.stands[i].updateMatrixWorld(true); m.map = t; m.color.set(0xffffff); m.needsUpdate = true } catch {}
      await new Promise(r => setTimeout(r, 30))
    }
  }
  turn(d: number) { this.lookT = Math.max(-1.3, Math.min(1.3, this.lookT + d)) }
  pick(x: number, y: number) { this.ray.setFromCamera(new THREE.Vector2((x / this.W) * 2 - 1, -(y / this.H) * 2 + 1), this.cam); const h = this.ray.intersectObjects(this.posters)[0]; return h && h.distance < 11 ? (h.object.userData.i as number) : -1 }
  private reel(i: number) { // the clip in front of you plays, silently
    if (calm || saver()) return
    for (const k in this.vids) if (+k !== i) this.vids[k].pause()
    if (i < 0 || !pieces[i].shot.video) return
    let v = this.vids[i]; if (!v) { v = this.vids[i] = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = media(`gallery/${pieces[i].shot.f}.mp4`); v.addEventListener('playing', () => { if (this.dead) return; const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; const m = this.posters[i].material as THREE.MeshBasicMaterial; m.map?.dispose(); m.map = t; m.needsUpdate = true }, { once: true }) }
    v.play().catch(() => {})
  }
  layout() { this.cam.fov = this.W > this.H ? 52 : 68 }
  step(dt: number) {
    this.stands.forEach((g, i) => { const d = pieces[i].s - this.s0; g.visible = d > -2.5 && d < 25 })
    const was = this.s0; this.s0 += (this.goal * LONG - this.s0) * ease(dt, 4.5); const v = Math.abs(this.s0 - was) / Math.max(dt, 0.001), s = this.s0
    this.pace += (Math.min(1, v / 3) - this.pace) * ease(dt, 6); this.bob += Math.min(v, 5) * dt * 2.5
    let k = -1, d = 2.2; pieces.forEach((p, i) => { const e = Math.abs(p.s - s - 1.75); if (e < d) { d = e; k = i } }); if (k !== this.near) { this.near = k; this.reel(k); this.onNear(k) }
    const q = at(s), a = at(s + 2.4); let want = Math.atan2(-(a.x - q.x), -(a.z - q.z)), pull = 0
    pieces.forEach(p => { const w = Math.exp(-Math.pow((p.s - s - 1.9) / 1.05, 2)); pull -= p.side * w * 0.3 }); want += pull
    this.yaw += (want - this.yaw) * ease(dt, 3.2); this.look += (this.lookT - this.look) * ease(dt, 8); if (this.pace > 0.25) this.lookT *= Math.exp(-dt * 1.6)
    const up = calm ? 0 : Math.abs(Math.sin(this.bob)) * 0.055 * this.pace, sway = calm ? 0 : Math.cos(this.bob) * 0.03 * this.pace
    this.cam.position.set(q.x + q.rx * sway, 1.68 + up, q.z + q.rz * sway); this.cam.rotation.set(-this.my * 0.07 + 0.01, this.yaw + this.look - this.mx * 0.12, sway * 0.25, 'YXZ')
    const wide = this.W > this.H, breathe = calm ? 0 : Math.sin(this.t * 1.5) * 0.006
    this.hands.forEach(h => { const e = h.userData.e as number, st = calm ? 0 : Math.sin(this.bob + (e > 0 ? Math.PI : 0)) * this.pace; h.position.set(e * (wide ? 0.46 : 0.235), -0.29 + breathe + st * 0.03 - this.look * e * 0.02, -0.86 - st * 0.07); h.rotation.set(-0.35 + st * 0.18, e * 0.2, e * 0.32) })
    this.crowd.p.forEach((p, i) => {
      const h = this.spots[i], dx = this.cam.position.x - p.x, dz = this.cam.position.z - p.z, far = Math.hypot(dx, dz), last = i >= this.crowd.n - 4
      let r = Math.atan2(dx, dz) - p.ry; r = Math.atan2(Math.sin(r), Math.cos(r)); const see = far < 3.6 && !last && far > 0.7
      p.yawT = see ? Math.max(-1.25, Math.min(1.25, r)) : last ? 0 : Math.sin(this.t * 0.4 + i) * 0.25 * (calm ? 0 : 1); p.pitchT = see ? 0 : -0.1; p.careT = see || last ? 1 : 0.75
      p.phoneT = !see && !last && rnd(i + 3) > 0.75 ? 1 : 0; p.clapT = last && this.goal > 0.93 ? 1 : 0; p.hop = last && this.goal > 0.93 && !calm ? Math.abs(Math.sin(this.t * 5 + i)) * 0.14 : 0; p.showT = far < (weak() ? 15 : 24) ? 1 : 0; p.ry = h.ry
    })
    this.crowd.update(this.t, dt); this.mic.rotation.y = calm ? 0 : this.t * 0.6
  }
  dispose() { this.dead = true; for (const k in this.vids) { this.vids[k].pause(); this.vids[k].removeAttribute('src'); this.vids[k].load() } super.dispose() }
}
