// 3D view: builds parts on demand, colours, ghosting, cutaway, explode, labels and picking.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { S } from './shapes.js';

export const PALETTE = ['#4f86b5', '#d08b45', '#5fa577', '#c9b045', '#b0647f', '#4fa8a0', '#cf6a5c', '#7f83c4', '#9aa84c', '#d99a94', '#6fa9c4', '#a87fb0', '#d8bf7c', '#58906a'];
const REAL = {
  alu: ['#c3c7ca', .42, .75], steel: ['#8f959b', .32, .9], iron: ['#5d6064', .62, .6], dark: ['#33363a', .5, .5], plastic: ['#222427', .7, 0], rubber: ['#1b1c1e', .92, 0],
  copper: ['#b87443', .35, .9], brass: ['#c2a14d', .35, .85], heat: ['#7d6f63', .5, .8], glass: ['#bcd3dd', .1, .1], red: ['#a3211c', .5, .1], white: ['#e4e4df', .6, 0], paper: ['#d8c79c', .9, 0],
  green: ['#2f6b4a', .6, .1], carbon: ['#2b2d31', .35, .35], friction: ['#4a433c', .95, .1], gold: ['#b8963c', .4, .6], blue: ['#3b5f8f', .6, .1], yellow: ['#c9a227', .6, 0],
};
const ACCENT = new T.Color('#d4521a');

const ghostMat = new T.ShaderMaterial({
  transparent: true, depthWrite: false, side: T.DoubleSide,
  uniforms: { c: { value: new T.Color('#2c3a45') }, k: { value: 1 } },
  vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform vec3 c;uniform float k;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c,(.012+.3*pow(f,3.))*k);}',
});
const shellGhost = ghostMat.clone(); shellGhost.uniforms = { c: { value: new T.Color('#2c3a45') }, k: { value: 1.25 } };

export class Viewer {
  constructor(el, { onPick, onHover, sim }) {
    this.el = el; this.sim = sim; this.onPick = onPick; this.onHover = onHover;
    const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.localClippingEnabled = true; r.toneMapping = T.NeutralToneMapping; r.autoClear = false;
    el.prepend(r.domElement);
    this.scene = new T.Scene();
    this.scene.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; this.scene.environmentIntensity = .42;
    const key = new T.DirectionalLight('#fff', 1.9); key.position.set(3, 6, 4); this.scene.add(key, new T.HemisphereLight('#fff', '#7d868d', .35));
    this.cam = new T.PerspectiveCamera(32, 1, .02, 60); this.cam.position.set(3.4, 2.2, 4.4);
    this.ctl = new OrbitControls(this.cam, r.domElement); this.ctl.enableDamping = true; this.ctl.dampingFactor = .12; this.ctl.minDistance = .08; this.ctl.maxDistance = 14; this.ctl.zoomToCursor = true;
    this.ctl.addEventListener('start', () => this.fly = null);
    this.models = new Map(); this.view = { ids: [], mode: 'parts', sel: null, hi: null, explode: 0, cut: '', depth: .5, cutAll: false, xray: false, real: false, color: () => 0 };
    this.plane = new T.Plane(); this.box = new T.Box3(); this.labels = [];
    this.svg = el.querySelector('svg'); this.tags = el.querySelector('.tags');
    this.flowG = new T.Group(); this.scene.add(this.flowG); this.flows = [];
    this.ray = new T.Raycaster(); let down;
    const d = r.domElement;
    d.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
    d.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5 && e.button === 0) this.onPick(this.pick(e)); down = null; });
    d.addEventListener('pointermove', e => { this.move = e.buttons ? null : e; }); d.addEventListener('pointerleave', () => { this.move = null; this.onHover(null); });
    new ResizeObserver(() => this.resize()).observe(el); this.resize();
    this.last = performance.now(); r.setAnimationLoop(t => this.frame(t));
  }
  resize() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.r.setSize(w, h); this.w = w; this.h = h; }

  // ---- models: one per engine/gearbox combination, built part by part when first shown
  model(key, parts) {
    let m = this.models.get(key);
    if (!m) { m = { key, root: new T.Group(), e: new Map(parts.map(p => [p.id, { p }])) }; m.root.visible = false; this.scene.add(m.root); this.models.set(key, m); }
    return m;
  }
  use(key, parts) {
    for (const m of this.models.values()) m.root.visible = false;
    this.m = this.model(key, parts); this.m.root.visible = true; this.b = null;
    // Keep memory in check: hold at most three variants.
    for (const [k, m] of this.models) { if (this.models.size <= 3) break; if (m !== this.m) { m.root.traverse(o => { o.geometry?.dispose(); if (o.material !== ghostMat) o.material?.dispose?.(); }); this.scene.remove(m.root); this.models.delete(k); } }
  }
  build(m, id) {
    const e = m.e.get(id); if (!e || e.g) return e;
    let ns; const p = e.p;
    try { ns = [p.build()].flat(9).filter(Boolean).map(n => n instanceof S ? { s: n } : n); } catch (err) { console.error('Part failed:', id, err); ns = []; }
    e.g = new T.Group(); e.nodes = []; e.box = new T.Box3();
    e.mat = new T.MeshStandardMaterial({ side: T.DoubleSide });
    e.mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#if NUM_CLIPPING_PLANES > 0\nif(!gl_FrontFacing) outgoingLight = diffuseColor.rgb * .62 + emissive * .4;\n#endif\n#include <opaque_fragment>'); };
    const o = p.o || [0, 0, 0];
    for (const n of ns) {
      const outer = new T.Group(), inner = new T.Group(), g = n.s.geometry(), q = n.p || [0, 0, 0];
      const mesh = new T.Mesh(g, e.mat); mesh.userData.id = id;
      outer.position.set(q[0] + o[0], q[1] + o[1], q[2] + o[2]).multiplyScalar(.001); if (n.rz) outer.rotation.z = n.rz * Math.PI / 180;
      inner.add(mesh); outer.add(inner); e.g.add(outer);
      if (n.a) n.a(inner, this.sim.st);
      e.nodes.push({ outer, inner, mesh, a: n.a, base: outer.position.clone(), x: new T.Vector3(...(n.x || p.x || [0, 0, 0])).multiplyScalar(.001) });
    }
    m.root.add(e.g); e.g.updateMatrixWorld(true);
    for (const n of e.nodes) { n.box = new T.Box3().setFromObject(n.mesh); e.box.union(n.box); }
    return e;
  }
  /** Builds missing parts in slices so the page stays responsive. */
  async show(ids, onProgress) {
    const run = this.run = (this.run || 0) + 1, ms = [this.m, this.b].filter(Boolean); let t = performance.now(), i = 0;
    for (const m of ms) for (const id of m.ids || ids) { this.build(m, id); i++; if (performance.now() - t > 24) { onProgress?.(i / (ids.length * ms.length)); await new Promise(f => setTimeout(f)); if (run !== this.run) return false; t = performance.now(); } }
    this.view.ids = ids; return true;
  }
  // ---- look
  paint() {
    const v = this.view, clip = [];
    this.ids = new Set(v.ids); ghostMat.uniforms.k.value = v.sel ? .42 : 1;
    const all = this.box.makeEmpty();
    for (const id of v.ids) { const e = this.m.e.get(id); if (e?.box) all.union(e.box); }
    if (v.cut && !all.isEmpty()) {
      const { min, max } = all, d = v.depth, k = { l: [-1, 0, 0, max.x, min.x], r: [1, 0, 0, min.x, max.x], f: [0, 0, -1, max.z, min.z], b: [0, 0, 1, min.z, max.z], t: [0, -1, 0, max.y, min.y] }[v.cut];
      const at = k[3] + (k[4] - k[3]) * d; this.plane.normal.set(k[0], k[1], k[2]); this.plane.constant = -(k[0] + k[1] + k[2]) * at; clip.push(this.plane);
    }
    for (const m of [this.m, this.b]) if (m) for (const [id, e] of m.e) {
      if (!e.g) continue;
      const on = m.ids ? m.ids.has(id) : this.ids.has(id); e.g.visible = on; if (!on) continue;
      const hi = v.hi ? v.hi.get(id) : null, sel = v.sel === id;
      const ghost = (v.sel && !sel && !v.keep) || (v.hi && !hi) || (v.xray && e.p.h && !sel && !hi);
      e.ghost = !!ghost;
      const c = v.real ? REAL[e.p.c] || REAL.alu : null, mt = e.mat;
      mt.color.set(c ? c[0] : v.color(e.p)); mt.roughness = c ? c[1] : .58; mt.metalness = c ? c[2] : .08;
      mt.emissive.copy(ACCENT); mt.emissiveIntensity = sel ? .32 : hi ? hi : 0; if (hi && hi > 0) mt.color.lerp(ACCENT, .55);
      const cp = clip.length && !sel && (v.cutAll || e.p.h) ? clip : null;
      if (!!mt.clippingPlanes !== !!cp) mt.needsUpdate = true; mt.clippingPlanes = cp; e.clip = cp;
      for (const n of e.nodes) {
        n.mesh.material = ghost ? ghostMat : mt; n.mesh.renderOrder = ghost ? 2 : 0;
        if (sel && !n.edges) { n.edges = new T.LineSegments(new T.EdgesGeometry(n.mesh.geometry, 32), new T.LineBasicMaterial({ color: '#7c2a06', transparent: true, opacity: .55 })); n.inner.add(n.edges); }
        if (n.edges) n.edges.visible = sel;
      }
    }
    this.place();
  }
  place() {
    for (const m of [this.m, this.b]) if (m) for (const e of m.e.values()) if (e.g?.visible) for (const n of e.nodes) n.outer.position.copy(n.base).addScaledVector(n.x, this.view.explode);
  }
  boundsOf(ids) {
    const b = new T.Box3(), t = new T.Box3(), v = new T.Vector3();
    for (const id of ids) { const e = this.m.e.get(id); if (e?.nodes) for (const n of e.nodes) b.union(t.copy(n.box).translate(v.copy(n.x).multiplyScalar(this.view.explode))); }
    return b;
  }
  /** 1 = the part sits on the car's left, -1 = on the right, 0 = middle or both sides. */
  sideOf(id) { const b = this.boundsOf([id]); if (b.isEmpty()) return 0; const c = (b.min.x + b.max.x) / 2; return Math.abs(c) < .06 ? 0 : Math.sign(c); }
  /** Fly the camera so the parts fill the view. dir keeps the current direction when left out. */
  frameTo(ids, { dir, pad = 1, box, quick, min = .2 } = {}) {
    const b = box || this.boundsOf(ids); if (b.isEmpty()) return;
    const asp = (this.b ? .5 : 1) * this.w / this.h, ty = Math.tan(this.cam.fov * Math.PI / 360) * .8, tx = Math.tan(this.cam.fov * Math.PI / 360) * asp * .94;
    const d = dir ? new T.Vector3(...dir).normalize() : this.cam.position.clone().sub(this.ctl.target).normalize();
    // Nearest distance at which all eight corners of the box are inside the picture.
    const right = new T.Vector3(0, 1, 0).cross(d).normalize(), up = d.clone().cross(right), s = { center: b.getCenter(new T.Vector3()) }, q = new T.Vector3(); let dist = min;
    for (let i = 0; i < 8; i++) { q.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(s.center); dist = Math.max(dist, q.dot(d) + Math.max(Math.abs(q.dot(right)) / tx, Math.abs(q.dot(up)) / ty) * pad); }
    const to = { p: s.center.clone().addScaledVector(d, dist), t: s.center.clone(), k: 0, p0: this.cam.position.clone(), t0: this.ctl.target.clone() };
    if (quick || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.cam.position.copy(to.p); this.ctl.target.copy(to.t); this.fly = null; } else this.fly = to;
  }
  // ---- body shell
  async shell(url) {
    if (this.shellUrl === url) return; this.shellUrl = url; if (this.body) this.scene.remove(this.body);
    const g = await new GLTFLoader().loadAsync(url); if (this.shellUrl !== url) return;
    this.body = g.scene; this.scene.add(this.body); this.body.traverse(o => { if (o.isMesh) { o.userData.m = o.material; o.userData.g = [o.geometry, this.without(o.geometry, this.shellSkip)]; } }); this.setShell(this.shellMode || 'off');
  }
  /** Copy of a geometry without the triangles inside a box [[min], [max]] in metres. Used for body details that are also parts. */
  without(g, box) {
    if (!box || !g.index) return g; const p = g.attributes.position, b = new T.Box3(new T.Vector3(...box[0]), new T.Vector3(...box[1])), v = new T.Vector3(), i = g.index.array, keep = [];
    for (let k = 0; k < i.length; k += 3) if (![0, 1, 2].every(n => b.containsPoint(v.fromBufferAttribute(p, i[k + n])))) keep.push(i[k], i[k + 1], i[k + 2]);
    if (keep.length === i.length) return g; const c = g.clone(); c.setIndex(keep); return c;
  }
  /** off | ghost | paint | clear (painted glassy, parts visible) */
  setShell(mode, paint) {
    this.shellMode = mode; if (paint) this.paintColor = paint; if (!this.body) return;
    this.body.visible = mode !== 'off';
    this.body.scale.x = this.flipShell && mode !== 'paint' ? -1 : 1;   // the shell is modelled for one driver's side only
    this.body.traverse(o => {
      if (!o.isMesh) return; const m = o.userData.m; o.geometry = o.userData.g[mode === 'paint' ? 0 : 1];
      const wheel = /Wheel/.test(o.name + o.parent?.name);
      if (mode === 'ghost' || mode === 'clear') { o.material = shellGhost; o.renderOrder = 3; o.visible = !wheel; return; }
      o.visible = true; o.renderOrder = 0; o.material = m;
      const L = { PAINT: [this.paintColor || '#b4481b', .28, .35], RIM: ['#83878b', .3, .9], DISC: ['#77797c', .4, .9], REDLIGHT: ['#8d1010', .2, 0], LIGHT: ['#d5dde2', .1, .2], GLASS: ['#0d1013', .05, .2], BLACK: ['#0f1011', .5, 0], TYRE: ['#141415', .9, 0], EXHAUST: ['#9a9a9a', .3, .9], INTERIOR: ['#17181a', .85, 0], MIRROR: ['#cfd6da', .05, 1], PLATE: ['#e8e8e2', .5, 0] }[m.name];
      if (L) { m.color.set(L[0]); m.roughness = L[1]; m.metalness = L[2]; }
    });
  }
  // ---- fluids: beads that travel along paths
  setFlows(list) {
    for (const f of this.flows) f.mesh.geometry.dispose(); this.flowG.clear(); this.flows = [];
    for (const f of list) for (const path of f.paths) {
      const c = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p).multiplyScalar(.001)), false, 'catmullrom', .35), len = c.getLength(), n = Math.max(3, Math.round(len / .045));
      const mesh = new T.InstancedMesh(new T.SphereGeometry(f.r || .0065, 8, 6), new T.MeshBasicMaterial({ color: f.color, depthTest: false, transparent: true, opacity: .92 }), n);
      mesh.renderOrder = 5; mesh.frustumCulled = false; this.flowG.add(mesh); this.flows.push({ c, n, mesh, len, t: 0, v: f.v || .35 });
    }
  }
  // ---- labels: [{text, id|ids, point, click}]
  setLabels(list) {
    this.tags.replaceChildren(); this.svg.replaceChildren(); this.labels = list.map(l => {
      const b = document.createElement('button'); b.className = 'tag' + (l.on ? ' on' : ''); b.textContent = l.text; b.onclick = () => l.click?.(); this.tags.append(b);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'), dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 3); if (l.on) { line.classList.add('on'); dot.classList.add('on'); }
      this.svg.append(line, dot); return { ...l, b, line, dot, w: b.offsetWidth, h: b.offsetHeight };
    });
  }
  drawLabels() {
    if (!this.labels.length) return;
    const top = this.el.querySelector('.tools-top')?.offsetHeight + 22 || 14, bot = this.h - (this.el.querySelector('.tools')?.offsetHeight || 0) - 24, v = new T.Vector3(), side = [[], []];
    const anchors = this.labels.map(l => {
      const c = this.boundsOf(l.ids || [l.id]); if (c.isEmpty()) return null;
      const e = l.id && this.m.e.get(l.id); c.getCenter(v);
      if (e?.nodes.length > 1 || (l.ids && l.ids.length)) { const n = (e || this.m.e.get(l.at || l.ids[0]))?.nodes?.[0]; if (n) n.box.getCenter(v).addScaledVector(n.x, this.view.explode); }
      v.project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h, v.z < 1];
    });
    const xs = anchors.filter(Boolean).map(a => a[0]).sort((a, b) => a - b), mid = this.labels.length === 1 ? 0 : xs[xs.length >> 1] || this.w / 2;
    this.labels.forEach((l, i) => { const a = anchors[i], ok = a && a[2]; l.b.hidden = !ok; l.line.style.display = l.dot.style.display = ok ? '' : 'none'; if (ok) { l.a = a; side[a[0] < mid ? 0 : 1].push(l); } });
    side.forEach((L, s) => {
      L.sort((a, b) => a.a[1] - b.a[1]); let y = top; const H = 27;
      const max = Math.floor((bot - top) / H); L.slice(max).forEach(l => { l.b.hidden = true; l.line.style.display = l.dot.style.display = 'none'; }); L = L.slice(0, max);
      L.forEach((l, i) => { l.y = Math.max(y, Math.min(l.a[1], bot - (L.length - i) * H)); y = l.y + H; });
      for (const l of L) { const x = s ? this.w - l.w - 14 : 14, xe = s ? x : x + l.w; l.b.style.transform = `translate(${x}px,${l.y - l.h / 2}px)`; l.line.setAttribute('points', `${xe},${l.y} ${xe + (s ? -14 : 14)},${l.y} ${l.a[0]},${l.a[1]}`); l.dot.setAttribute('cx', l.a[0]); l.dot.setAttribute('cy', l.a[1]); }
    });
  }
  pick(e) {
    if (!this.m || this.b) return null; const r = this.r.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.cam);
    const solid = [], ghost = [];
    for (const id of this.ids || []) { const x = this.m.e.get(id); if (x?.g?.visible) for (const n of x.nodes) (x.ghost ? ghost : solid).push(n.mesh); }
    const f = L => this.ray.intersectObjects(L, false).find(h => { const c = this.m.e.get(h.object.userData.id).clip; return !c || c[0].distanceToPoint(h.point) > 0; })?.object.userData.id;
    return f(solid) || (this.view.sel ? null : f(ghost)) || null;
  }
  frame(now) {
    const dt = Math.min(.05, (now - this.last) / 1000); this.last = now; if (document.hidden) return;
    if (this.sim.tick(dt) || this.dirty) { this.dirty = false; for (const m of [this.m, this.b]) if (m) for (const e of m.e.values()) if (e.g?.visible) for (const n of e.nodes) n.a?.(n.inner, this.sim.st); }
    const o = new T.Object3D();
    for (const f of this.flows) { f.t = (f.t + dt * f.v / f.len) % 1; for (let i = 0; i < f.n; i++) { f.c.getPointAt((i / f.n + f.t) % 1, o.position); o.updateMatrix(); f.mesh.setMatrixAt(i, o.matrix); } f.mesh.instanceMatrix.needsUpdate = true; }
    if (this.fly) { const f = this.fly; f.k = Math.min(1, f.k + dt * 1.7); const k = 1 - Math.pow(1 - f.k, 3); this.cam.position.lerpVectors(f.p0, f.p, k); this.ctl.target.lerpVectors(f.t0, f.t, k); if (f.k >= 1) this.fly = null; }
    this.ctl.update();
    if (this.move && now - (this.lastHover || 0) > 90) { this.lastHover = now; this.onHover(this.pick(this.move), this.move); this.move = null; }
    const R = this.r; R.setScissorTest(false); R.setViewport(0, 0, this.w, this.h); R.clear();
    if (this.b) {
      const half = this.w / 2; this.cam.aspect = half / this.h; this.cam.updateProjectionMatrix(); R.setScissorTest(true);
      for (const [i, m] of [this.m, this.b].entries()) { this.m.root.visible = !i; this.b.root.visible = !!i; R.setViewport(i * half, 0, half, this.h); R.setScissor(i * half, 0, half, this.h); R.render(this.scene, this.cam); }
      this.m.root.visible = true;
    } else { this.cam.aspect = this.w / this.h; this.cam.updateProjectionMatrix(); R.render(this.scene, this.cam); this.drawLabels(); }
  }
}
