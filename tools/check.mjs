// node tools/check.mjs : builds every part of every variant and checks geometry and references. Needs node 22+.
import { S, cars, variants } from './load.mjs'; let bad = 0;
for (const car of await cars()) {
 const say = m => { bad++; console.log('FAIL', car.id, m); };
const st = { crank: 1.1, counter: 1, out: 1, wheel: 1, steer: .5, bounce: .5, pedal: 1, adv: 1, gear: '3', t: 0 };
const all = new Set();
for (const o of variants(car)) {
  const d = car.build(o), ids = new Set(); let tris = 0;
  for (const p of d.parts) {
    if (ids.has(p.id)) say('duplicate id ' + p.id); ids.add(p.id); all.add(p.id);
    if (!car.sections.some(s => s.id === p.s)) say(p.id + ' has no section'); if (!p.does || !p.watch) say(p.id + ' has no text');
    try { const N = [p.build()].flat(9).filter(Boolean).map(n => n instanceof S ? { s: n } : n); if (!N.length) say(p.id + ' is empty');
      for (const n of N) { if (!n.s.p.length || n.s.p.some(v => !Number.isFinite(v))) say(p.id + ' has bad points'); tris += n.s.p.length / 9; if (!n.x && !p.x) say(p.id + ' does not move when exploded'); const T = () => ({ x: 0, y: 0, z: 0, set() {} }); n.a?.({ position: T(), rotation: T(), scale: T() }, st); }
    } catch (e) { say(p.id + ' ' + e.stack.split('\n').slice(0, 2).join(' ')); }
  }
  for (const s of car.symptoms) if (!s[3] || s[3](o)) if (!s[4].some(x => ids.has(x[0]))) say('symptom without parts: ' + s[1]);
  console.log(car.id, ...Object.values(o), d.parts.length, 'parts', Math.round(tris / 1000) + 'k triangles', car.sections.map(s => s.id + ' ' + d.parts.filter(p => p.s === s.id).length).join(', '));
}
for (const id of [...car.symptoms.flatMap(s => s[4].map(x => x[0])), ...car.inspection.map(x => x[3]), ...car.service.map(x => x[4])]) if (id && !all.has(id)) say('unknown part ' + id);
}
console.log(bad ? bad + ' problems' : 'All good'); process.exit(bad ? 1 : 0);
