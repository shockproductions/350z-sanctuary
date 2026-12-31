// Geometry toolkit shared by every car. All sizes in millimetres, angles in degrees.
// Axes: +x = car's left, +y = up, +z = front. Shapes are closed solids, so cutaways look filled.
import * as T from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const RAD = Math.PI / 180;
const m4 = new T.Matrix4();

export class S {
  constructor(p, n) { this.p = p; this.n = n; }
  static from(g, crease) {
    if (crease) g = toCreasedNormals(g, crease);
    if (g.index) g = g.toNonIndexed();
    return new S(new Float32Array(g.attributes.position.array), new Float32Array(g.attributes.normal.array));
  }
  c() { return new S(this.p.slice(), this.n.slice()); }
  apply(m) {
    const p = this.p, n = this.n, v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < p.length; i += 3) {
      v.fromArray(p, i).applyMatrix4(m).toArray(p, i);
      v.fromArray(n, i).applyMatrix3(nm).normalize().toArray(n, i);
    }
    return this;
  }
  at(x = 0, y = 0, z = 0) { for (let i = 0; i < this.p.length; i += 3) { this.p[i] += x; this.p[i + 1] += y; this.p[i + 2] += z; } return this; }
  rx(a) { return this.apply(m4.makeRotationX(a * RAD)); }
  ry(a) { return this.apply(m4.makeRotationY(a * RAD)); }
  rz(a) { return this.apply(m4.makeRotationZ(a * RAD)); }
  sc(x, y = x, z = x) { return this.apply(m4.makeScale(x, y, z)); }
  /** x→z, y→x, z→y: turns a shape drawn in (length, width) and extruded upwards into car axes. */
  cyc() { for (const a of [this.p, this.n]) for (let i = 0; i < a.length; i += 3) { const [x, y, z] = [a[i], a[i + 1], a[i + 2]]; a[i] = y; a[i + 1] = z; a[i + 2] = x; } return this; }
  /** Mirror left/right. */
  mx() {
    for (const a of [this.p, this.n]) for (let i = 0; i < a.length; i += 9) {
      a[i] *= -1; a[i + 3] *= -1; a[i + 6] *= -1;
      for (let k = 0; k < 3; k++) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; }
    }
    return this;
  }
  geometry() {
    const g = new T.BufferGeometry(), k = this.p.map(v => v / 1000);
    g.setAttribute('position', new T.BufferAttribute(k, 3)); g.setAttribute('normal', new T.BufferAttribute(this.n, 3));
    return g;
  }
}

export function join(...list) {
  list = list.flat(9).filter(Boolean);
  let n = 0; for (const s of list) n += s.p.length;
  const p = new Float32Array(n), q = new Float32Array(n); let o = 0;
  for (const s of list) { p.set(s.p, o); q.set(s.n, o); o += s.p.length; }
  return new S(p, q);
}
export const pair = s => join(s, s.c().mx());
/** The same part on both sides, as two pieces that move apart when exploded. x is for the left side. */
export const LR = (s, x) => [{ s, x }, { s: s.c().mx(), x: x && [-x[0], x[1], x[2]] }];

const turn = (s, ax) => ax === 'x' ? s.ry(90) : ax === 'y' ? s.rx(-90) : s;

export function box(w, h, d, r = Math.min(w, h, d) * .12) {
  r = Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01);
  if (r < .4) return S.from(new T.BoxGeometry(w, h, d));
  const a = w / 2 - r, b = h / 2 - r, s = new T.Shape();
  s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  return S.from(new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -d / 2 + r), .9);
}
/** Solid of revolution round z from a closed profile of [radius, z]. */
export function lathe(pts, seg = 40, ax = 'z') {
  let area = 0; pts.forEach(([a, b], i) => { const [c, d] = pts[(i + 1) % pts.length]; area += a * d - c * b; });
  const q = (area > 0 ? pts : [...pts].reverse()).map(([r, z]) => new T.Vector2(Math.max(r, .001), z)); q.push(q[0].clone());
  return turn(S.from(new T.LatheGeometry(q, seg).rotateX(Math.PI / 2), .7), ax);
}
export const cyl = (r, l, ax = 'z', r2 = r, seg = 32) => lathe([[0, -l / 2], [r, -l / 2], [r2, l / 2], [0, l / 2]], seg, ax);
export const tube = (ro, ri, l, ax = 'z', seg = 40) => lathe([[ri, -l / 2], [ro, -l / 2], [ro, l / 2], [ri, l / 2]], seg, ax);
export const ring = (R, r, ax = 'z') => turn(S.from(new T.TorusGeometry(R, r, 10, 40)), ax);
export const sph = (r, sy = 1) => S.from(new T.SphereGeometry(r, 24, 16)).sc(1, sy, 1);

/** Extrude an outline [[x,y]...] along z, centred. holes: list of [x,y,r] or outlines. */
export function ext(pts, d, holes = [], bevel = 0) {
  const s = new T.Shape(pts.map(p => new T.Vector2(...p)));
  for (const h of holes) {
    const k = new T.Path();
    if (typeof h[0] === 'number') k.absarc(h[0], h[1], h[2], 0, Math.PI * 2, true); else k.setFromPoints(h.map(p => new T.Vector2(...p)));
    s.holes.push(k);
  }
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 18 });
  return S.from(g.translate(0, 0, -d / 2 + bevel), .6);
}
export const rect = (w, h, x = 0, y = 0) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
export const arc = (x, y, r, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * RAD; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });

/** Pipe through points. hollow = wall thickness. ripple = bellows depth. */
export function pipe(pts, r, { hollow = 0, ripple = 0, tension = .5, straight = false } = {}) {
  const v = pts.map(p => new T.Vector3(...p));
  let curve;
  if (straight || v.length === 2) { curve = new T.CurvePath(); for (let i = 1; i < v.length; i++) curve.add(new T.LineCurve3(v[i - 1], v[i])); }
  else curve = new T.CatmullRomCurve3(v, false, 'catmullrom', tension);
  const len = curve.getLength(), n = Math.min(260, Math.max(2, ripple ? Math.ceil(len / 5) : v.length === 2 ? 2 : Math.ceil(len / Math.max(9, r * .7)))), seg = r > 14 ? 22 : r > 5 ? 12 : 8;
  const mk = (rad, inside) => {
    const g = new T.TubeGeometry(curve, n, rad, seg);
    if (ripple) {
      const a = g.attributes.position, c = new T.Vector3(), q = new T.Vector3();
      for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, c); const k = i % 2 ? 1 : 1 - ripple / rad; for (let j = 0; j <= seg; j++) { const o = i * (seg + 1) + j; q.fromBufferAttribute(a, o).sub(c).multiplyScalar(k).add(c); a.setXYZ(o, q.x, q.y, q.z); } }
      g.computeVertexNormals();
    }
    const s = S.from(g);
    if (inside) for (let i = 0; i < s.p.length; i += 9) for (let k = 0; k < 3; k++) { for (const a of [s.p, s.n]) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; } }
    if (inside) for (let i = 0; i < s.n.length; i++) s.n[i] *= -1;
    return s;
  };
  const cap = u => {
    const c = curve.getPointAt(u), t = curve.getTangentAt(u).multiplyScalar(u ? 1 : -1);
    const g = hollow ? new T.RingGeometry(r - hollow, r, seg) : new T.CircleGeometry(r, seg);
    return S.from(g).apply(new T.Matrix4().compose(c, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), t), new T.Vector3(1, 1, 1)));
  };
  return join(mk(r), hollow && mk(r - hollow, true), cap(0), cap(1));
}
/** Straight bar between two points. */
export const rod = (a, b, r) => pipe([a, b], r);

export function spring(r, wire, turns, len) {
  class H extends T.Curve { getPoint(t, o = new T.Vector3()) { const a = t * turns * 2 * Math.PI, e = Math.min(1, Math.max(0, (t * turns - .7) / (turns - 1.4))); return o.set(r * Math.cos(a), wire + (len - 2 * wire) * e, r * Math.sin(a)); } }
  return S.from(new T.TubeGeometry(new H(), Math.round(turns * 22), wire, 8));
}
/** Toothed wheel round z. */
export function gear(r, w, n, { bore = 0, tooth = Math.min(7, r * .14), holes = [] } = {}) {
  const p = [];
  for (let i = 0; i < n; i++) for (const [f, k] of [[0, -tooth], [.28, -tooth], [.42, 0], [.72, 0], [.86, -tooth]]) { const a = (i + f) / n * 2 * Math.PI; p.push([(r + tooth / 2 + k) * Math.cos(a), (r + tooth / 2 + k) * Math.sin(a)]); }
  return ext(p, w, [...(bore ? [[0, 0, bore]] : []), ...holes]);
}
/** Pulley with V grooves, round z. */
export function pulley(r, w, bore = 0, ribs = 5) {
  const p = [[bore, -w / 2], [r * .6, -w / 2], [r * .6, -w / 2 + 3], [r, -w / 2]];
  for (let i = 0; i < ribs; i++) { const z = -w / 2 + 3 + (w - 6) * i / ribs, s = (w - 6) / ribs; p.push([r, z], [r - 4, z + s / 2], [r, z + s]); }
  p.push([r, w / 2], [r * .75, w / 2], [r * .75, -w / 4 + 2], [r * .3, -w / 4 + 2], [r * .3, w / 2], [bore, w / 2]);
  return lathe(p, 44);
}
export const bolt = (r, l, ax = 'y') => turn(join(cyl(r, l, 'z', r, 10).at(0, 0, -l / 2), cyl(r * 1.75, r * 1.2, 'z', r * 1.75, 6).at(0, 0, r * .6)), ax);

function hull(pts) {
  pts = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = q => { const h = []; for (const p of q) { while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) h.pop(); else break; } h.push(p); } h.pop(); return h; };
  return [...half(pts), ...half(pts.reverse())];
}
export const wrap = (circles, t = 0) => hull(circles.flatMap(([x, y, r]) => arc(x, y, r + t, 0, 354, 59)));
/** Belt or chain round circles [x,y,r], width w, thickness t. */
export const belt = (circles, w, t) => ext(wrap(circles, t), w, [wrap(circles)]);
/** Point and angle at distance d along a closed path. */
export function along(path) {
  const L = path.map((p, i) => Math.hypot(path[(i + 1) % path.length][0] - p[0], path[(i + 1) % path.length][1] - p[1])), total = L.reduce((a, b) => a + b);
  const f = d => { d = ((d % total) + total) % total; let i = 0; while (d > L[i]) d -= L[i++]; const a = path[i], b = path[(i + 1) % path.length], k = d / L[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  f.total = total; return f;
}
/** Open box: walls and a lid, open at the bottom. */
export function tray(w, h, d, t = 4) {
  const a = w / 2, b = h / 2;
  return join(ext([[-a, -b], [-a, b], [a, b], [a, -b], [a - t, -b], [a - t, b - t], [-a + t, b - t], [-a + t, -b]], d),
    box(w - 2 * t, h - t, t, 0).at(0, -t / 2, d / 2 - t / 2), box(w - 2 * t, h - t, t, 0).at(0, -t / 2, -d / 2 + t / 2));
}
/** Finned heat exchanger core, facing z. */
export function core(w, h, d, rows = 16) {
  const s = [box(w, h, d * .35, 0)];
  for (let i = 0; i < rows; i++) s.push(box(w, h / rows * .45, d, 0).at(0, -h / 2 + h / rows * (i + .5), 0));
  return join(s);
}
/** Control unit: a case with a flange and a plug. */
export const ecu = (w, h, d) => join(box(w, h, d, 4), box(w + 24, 4, d * .6, 1).at(0, -h / 2 + 2, 0), box(w * .5, h * .6, 16, 2).at(0, 0, d / 2 + 7));
/** Repeat round z. */
export const around = (n, f, a0 = 0) => join(Array.from({ length: n }, (_, i) => f(i).rz(a0 + i * 360 / n)));

/** Closed belt or chain path round wheels [x, y, r, side], anticlockwise. side -1 = the back of the belt runs on that wheel. */
export function route(wheels) {
  const n = wheels.length, leg = wheels.map(([x, y, r, s = 1], i) => { const [X, Y, R, Q = 1] = wheels[(i + 1) % n]; return Math.atan2(Y - y, X - x) + Math.asin(Math.max(-1, Math.min(1, (r * s - R * Q) / Math.hypot(X - x, Y - y)))); });
  return wheels.flatMap(([x, y, r, s = 1], i) => {
    const flip = s > 0 ? 0 : Math.PI, a = leg[(i + n - 1) % n] - Math.PI / 2 + flip; let d = (leg[i] - leg[(i + n - 1) % n]) % (2 * Math.PI);
    if (s > 0 && d < -1e-6) d += 2 * Math.PI; if (s < 0 && d > 1e-6) d -= 2 * Math.PI;
    const k = Math.max(2, Math.ceil(Math.abs(d) / .12)); return Array.from({ length: k + 1 }, (_, j) => [x + r * Math.cos(a + d * j / k), y + r * Math.sin(a + d * j / k)]);
  });
}
/** Band of width w and thickness t along a closed path, on its outer side. */
export function band(path, w, t) {
  const p = path.filter((q, i) => Math.hypot(q[0] - path[(i + 1) % path.length][0], q[1] - path[(i + 1) % path.length][1]) > .3), n = p.length;
  const out = d => p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + (b[1] - a[1]) / l * d, q[1] - (b[0] - a[0]) / l * d]; });
  return ext(out(t / 2), w, [out(-t / 2)]);
}
