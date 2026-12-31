// Search that forgives spelling, understands other names and ignores filler words. No page access, so it can be tested in node.
import { KEYWORDS, SYMPTOM_WORDS } from './keywords.js';

const STOP = new Set('a an the of in on at to for from by with and or is are was be it its my your our this that there where wheres what whats which who how when why do does did can could should i me we you about near located location find show see look position change replace replacement replacing remove fix fixing repair install fitting car cars part parts problem problems issue issues need want get nissan 350z 370z z33 z34 fairlady please'.split(' '));
export const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/\ba\/c\b/g, 'ac').replace(/[^a-z0-9]+/g, ' ').trim();
const stem = w => w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
const words = t => norm(t).split(' ').filter(Boolean).map(stem);
/** Spelling distance with swapped neighbours, given up above max. */
function off(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9; let p = [], q = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(q[j] + 1, r[j - 1] + 1, q[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p[j - 2] + 1); } p = q; q = r; }
  return q[b.length];
}
/** 0..1: how well a typed word fits a known word. */
function fit(q, w, typing) {
  if (q === w) return 1; if (/\d/.test(q)) return typing && w.startsWith(q) ? .8 : 0;
  if (w.startsWith(q) && (typing || q.length > 3)) return q.length > 1 ? .8 : .3; if (q.length > 4 && w.length > 4 && w.includes(q)) return .55;
  const max = q.length > 7 ? 2 : q.length > 4 ? 1 : 0; if (max && w.length > 3) { const d = off(q, w, max); if (d <= max) return d === 1 ? .6 : .4; if (typing && w.length > q.length && off(q, w.slice(0, q.length), 1) <= 1) return .4; }
  return 0;
}
/** fields: [[text, weight, isPhraseList?], ...] */
const doc = (ref, fields) => ({ ref, f: fields.map(([t, k, list]) => { const L = list ? String(t).split(',') : [t]; return { k, w: new Set(L.flatMap(words)), ph: L.map(x => words(x).join(' ')).filter(Boolean) }; }) });
function rank(docs, q, { limit = 30, loose } = {}) {
  const typing = !/\s$/.test(q); let all = words(q), Q = all.filter(w => !STOP.has(w)); if (!Q.length) Q = all; if (!Q.length) return [];
  const memo = new Map(), fits = (t, w, last) => { const k = t + ' ' + w + last; if (!memo.has(k)) memo.set(k, fit(t, w, last)); return memo.get(k); };
  const hits = docs.map(d => Q.map((t, i) => { let best = 0; for (const f of d.f) for (const w of f.w) { const s = fits(t, w, typing && i === Q.length - 1); if (s) best = Math.max(best, s * f.k); } return best; }));
  // Words that fit many entries, such as "sensor", say less than rare ones.
  const rare = Q.map((_, i) => 1 + Math.log(docs.length / (1 + hits.filter(h => h[i] > 1).length))), phrase = Q.join(' ');
  const need = loose ? 1 : Math.max(1, Math.ceil(Q.length * .6));
  const out = docs.map((d, n) => {
    const got = hits[n].filter(Boolean).length; if (got < need) return null; let v = hits[n].reduce((s, h, i) => s + h * rare[i], 0) * (got / Q.length) ** 2;
    for (const f of d.f) for (const p of f.ph) { const pure = p.split(' ').filter(w => !STOP.has(w)).join(' '); if (pure === phrase) v += f.k * 6; else if (Q.length > 1 && (' ' + p + ' ').includes(' ' + phrase + ' ')) v += f.k * 3; }
    const nw = [...d.f[0].w]; v += d.f[0].k * 1.5 * nw.filter(w => Q.some((t, i) => fits(t, w, typing && i === Q.length - 1) > .35)).length / nw.length;   // the more of the name is covered, the better
    return { ref: d.ref, v };
  }).filter(Boolean).sort((a, b) => b.v - a.v);
  return out.filter(x => x.v > out[0].v * .12).slice(0, limit);
}
export class Search {
  constructor(parts, symptoms, sections) {
    const S = new Map(sections.map(s => [s.id, s.name]));
    this.parts = parts.map(p => doc(p, [[p.name, 10], [KEYWORDS[p.id] || '', 8, true], [`${p.g}, ${S.get(p.s)}`, 3, true], [p.n || '', 8], [p.does, 1.5], [p.watch, 1]]));
    this.sym = symptoms.map(x => doc(x, [[x[1], 10], [x[2], 7], [SYMPTOM_WORDS[x[1]] || '', 9, true], [x[0], 3], [x[4].map(c => c[1]).join(' '), 1]]));
  }
  find(q) { const parts = rank(this.parts, q), sym = rank(this.sym, q, { limit: 5 }); return { parts: parts.map(x => x.ref), sym: sym.map(x => x.ref), symFirst: (sym[0]?.v || 0) > (parts[0]?.v || 0) }; }
  symptoms(q) { return rank(this.sym, q, { loose: true, limit: 40 }).map(x => x.ref); }
}
