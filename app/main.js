// Interface: sections, part list, lesson, quiz, symptoms, my car, inspection and engine comparison.
import { Viewer, PALETTE } from './viewer.js';
import { Sim } from './sim.js';
import { Search } from './search.js';

// url = the published site of a car that this copy does not include. data-cars on <html> lists the cars that it does.
const CARS = { z33: { name: 'Nissan 350Z', url: 'https://shockproductions.github.io/350z-sanctuary/', load: () => import('../cars/z33/car.js') }, z34: { name: 'Nissan 370Z' } };
const HERE = document.documentElement.dataset.cars?.split(' '); for (const [k, v] of Object.entries(CARS)) if (HERE && !HERE.includes(k)) delete v.load;
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('carx.' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('carx.' + k, JSON.stringify(v)); } catch { /* private mode: nothing is kept */ } } };
const sim = new Sim(), viewer = new Viewer($('#view'), { sim, onPick: pickPart, onHover: hover });

let car, opts, data, byId, index, seq = 0;
const s = { mode: 'browse', sec: 'car', part: null, group: null, q: '', explode: 0, cut: '', depth: .5, cutAll: false, xray: false, labels: true, covers: true, body: true, real: false, flows: {}, sym: null, insp: null, quiz: null, cmp: null, item: null, shellView: 'paint', diff: true };
const K = k => car.id + '.' + k, known = () => store.get(K('known'), {}), sec = () => car.sections.find(x => x.id === s.sec), secParts = id => data.parts.filter(p => p.s === id);
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const inspect = () => s.mode === 'inspect' || (s.mode === 'mycar');

async function start() {
  const [id, o, view, part] = location.hash.slice(1).split('/');
  const c = CARS[id]?.load ? id : Object.keys(CARS).find(k => CARS[k].load); car = (await CARS[c].load()).default;
  opts = { ...car.defaults, ...store.get(K('opts'), {}) };
  if (o) o.split('-').forEach((v, i) => { const k = car.options[i]; if (k?.values.some(x => x[0] === v)) opts[k.key] = v; });
  fixOpts(); $('#car').innerHTML = Object.entries(CARS).map(([k, v]) => `<option value="${k}" ${k === car.id ? 'selected' : ''} ${v.load || v.url ? '' : 'disabled'}>${v.name}${v.load || v.url ? '' : ' (coming soon)'}</option>`).join('');
  viewer.shell(car.shell).catch(() => console.warn('Body shell could not be loaded')); loadData();
  if (['symptoms', 'mycar', 'inspect', 'compare'].includes(view)) s.mode = view; else if (car.sections.some(x => x.id === view)) { s.sec = view; if (byId.get(part)?.s === view) { s.part = part; s.group = byId.get(part).g; s.fade = true; } }
  await go({ fly: true, quick: true });
}
function fixOpts() { for (const o of car.options) if (!car.allowed(opts, o.key, opts[o.key])) opts[o.key] = o.values.find(v => car.allowed(opts, o.key, v[0]))[0]; }
const key = o => car.id + ':' + Object.values(o).join('-');
function loadData() { data = car.build(opts); index = null; byId = new Map(data.parts.map(p => [p.id, p])); sim.setCar(data.ratios, data.final); if (!(sim.st.gear in data.ratios)) sim.st.gear = '1'; viewer.use(key(opts), data.parts); }
function hash() { const v = ['browse', 'lesson', 'quiz'].includes(s.mode) ? s.sec + (s.part ? '/' + s.part : '') : s.mode; history.replaceState(null, '', `#${car.id}/${car.options.map(o => opts[o.key]).join('-')}/${v}`); }

/** Which parts are on screen in the current mode. */
function visible() {
  if (s.mode === 'compare') return data.parts.filter(p => p.s === 'engine').map(p => p.id);
  if (s.mode === 'symptoms' && s.sym) { const S = new Set(s.sym[4].map(x => byId.get(x[0])?.s)); return data.parts.filter(p => S.has(p.s)).map(p => p.id); }
  if (inspect()) { if (s.shellView === 'paint' && !s.part) return []; if (s.part) return secParts(byId.get(s.part).s).map(p => p.id); return data.parts.map(p => p.id); }
  return (s.sec === 'car' ? data.parts : secParts(s.sec)).filter(p => s.covers || s.mode !== 'browse' || p.id === s.part || !car.covers?.includes(p.id)).map(p => p.id);
}
async function go({ fly = false, dir, quick = false } = {}) {
  const my = ++seq; document.title = `${s.part ? byId.get(s.part).name + ' · ' : ''}${car.name} Sanctuary`; hash(); ui();
  if (s.mode === 'compare') { const o = { ...opts, engine: s.cmp }; const d = s.cmpData = car.build(o); viewer.use(key(opts), data.parts); viewer.b = viewer.model(key(o), d.parts); viewer.b.root.visible = true; viewer.m.ids = new Set(secIds(data)); viewer.b.ids = new Set(secIds(d)); }
  else { if (viewer.b) { viewer.b.root.visible = false; delete viewer.b.ids; viewer.b = null; } delete viewer.m.ids; }
  const ids = visible(), load = $('#load'), t = setTimeout(() => { if (my === seq) load.hidden = false; }, 120); load.firstElementChild.textContent = 'Building ' + (s.sec === 'car' || s.mode !== 'browse' ? 'the car' : sec().name.toLowerCase());
  const done = await viewer.show(ids, p => load.lastElementChild.style.setProperty('--p', p * 100 + '%')); clearTimeout(t); if (my === seq) load.hidden = true; if (!done || my !== seq) return;
  look(); viewer.dirty = true;
  if (fly) { let d = dir || (inspect() || s.sec === 'car' ? car.view : sec()?.dir); const px = s.part ? viewer.sideOf(s.part) : 0; if (px && d) d = [px * Math.abs(d[0]), d[1], d[2]];   // look from the side the part is on
    inspect() && !s.part ? viewer.frameTo([], { dir: car.view, box: shellBox(), quick }) : viewer.frameTo(s.part ? near(s.part) : s.mode === 'symptoms' && s.sym ? s.sym[4].map(x => x[0]) : ids, { dir: d, quick, pad: s.part ? 2 : 1.04, min: 1 }); }
}
const secIds = d => d.parts.filter(p => p.s === 'engine').map(p => p.id);
const near = id => [id];
function shellBox() { const B = viewer.box.constructor, b = new B(); b.min.set(-.9, 0, -2.15); b.max.set(.9, 1.3, 2.1); return b; }

function look() {
  const v = viewer.view, whole = s.sec === 'car' || s.mode === 'symptoms' || inspect(), secs = new Map(car.sections.map(x => [x.id, x.color]));
  const wholeView = (s.mode === 'browse' && s.sec === 'car') || inspect() || (s.mode === 'symptoms' && !s.sym);
  const idx = new Map(); for (const c of car.sections) secParts(c.id).forEach((p, i) => idx.set(p.id, i)); if (s.cmpData) secIds(s.cmpData).forEach((id, i) => { if (!idx.has(id)) idx.set(id, i + 3); });
  Object.assign(v, { sel: s.mode === 'compare' ? null : s.part, hi: null, keep: s.mode === 'browse' && !s.fade, explode: wholeView ? 0 : s.explode, cut: wholeView ? '' : s.cut, depth: s.depth, cutAll: s.cutAll, xray: s.xray && !wholeView, real: s.real, color: p => wholeView && !s.real ? secs.get(p.s) : PALETTE[idx.get(p.id) % PALETTE.length] });
  if (s.mode === 'lesson' || s.mode === 'quiz') v.keep = false;
  if (s.mode === 'symptoms' && s.sym && !s.part) v.hi = new Map(s.sym[4].filter(x => byId.has(x[0])).map((x, i) => [x[0], [.45, .25, .12, .06][i] || .05]));
  if (s.mode === 'compare' && s.diff) { const A = new Set(secIds(data)), Bs = new Set(secIds(s.cmpData)); const only = [...A].filter(x => !Bs.has(x)).concat([...Bs].filter(x => !A.has(x)), changed()); v.hi = new Map([...A, ...Bs].map(id => [id, only.includes(id) ? .3 : -1])); for (const id of [...A, ...Bs]) if (!only.includes(id)) v.hi.set(id, null); }
  viewer.paint();
  viewer.shellSkip = car.shellSkip; viewer.flipShell = !!car.shellDrive && opts.drive !== car.shellDrive;
  viewer.setShell(inspect() ? (s.part ? 'off' : s.shellView === 'paint' ? 'paint' : 'clear') : s.sec === 'car' || s.mode === 'symptoms' && !s.sym || (s.mode !== 'compare' && s.body && bodyFits() && !s.part && !s.explode) ? 'ghost' : 'off', store.get(K('car'), {}).paint || car.paints[0][1]);
  sim.auto = ({ steer: 'steer', bounce: 'bounce', pedal: 'pedal' })[s.mode === 'compare' ? '' : sec()?.ctl] || null;
  const eng = s.sec === 'engine' && ['browse', 'lesson'].includes(s.mode); viewer.setFlows(eng ? Object.entries(data.flows).filter(([k]) => s.flows[k]).map(x => x[1]) : []);
  labels();
}
const bodyFits = () => !['engine', 'gearbox', 'driveline'].includes(s.sec);
function changed() { const n = new Set(['liners', 'rods', 'block', 'plenum', 'throttle', 'airbox', 'airfilter', 'intakepipe', 'maf', 'knock']); const hr = [opts.engine, s.cmp].includes('hr'), de = [opts.engine, s.cmp].includes('de'); return [...(hr ? n : []), ...(de ? ['exsprockets', 'frontcover'] : [])]; }
function labels() {
  let L = [];
  if (inspect() && s.shellView === 'paint' && !s.part || s.mode === 'compare') L = [];
  else if (s.mode === 'quiz') L = [];
  else if (s.mode === 'symptoms' && s.sym && !s.part) L = s.sym[4].filter(x => byId.has(x[0])).map((x, i) => ({ text: `${i + 1}. ${byId.get(x[0]).name}`, id: x[0], on: !i, click: () => select(x[0]) }));
  else if (s.part) L = [{ text: byId.get(s.part).name, id: s.part, on: true }];
  else if (s.labels) {
    if (s.sec === 'car' || inspect() || s.mode === 'symptoms') L = car.sections.map(c => ({ text: c.name, ids: [{ engine: 'plenum', gearbox: opts.box === 'mt' ? 'case' : 'atcase', driveline: 'diffcase', suspension: 'ftyres', steering: 'swheel', brakes: 'booster', fuelex: 'tank', electronics: 'battery', climate: 'hvacbox' }[c.id]], click: () => open(c.id) }));
    else if (s.group) L = secParts(s.sec).filter(p => p.g === s.group).map(p => ({ text: p.name, id: p.id, click: () => select(p.id) }));
    else L = [...new Set(secParts(s.sec).map(p => p.g))].map(g => ({ text: g, ids: [anchor(g)], click: () => { s.group = g; ui(); labels(); } }));
  }
  viewer.setLabels(L);
}
/** The part a group label points at: the biggest visible one. */
function anchor(g) { let best, m = -1; for (const p of secParts(s.sec)) if (p.g === g) { const b = viewer.m.e.get(p.id)?.nodes?.[0]?.box, d = b ? b.min.distanceTo(b.max) * (p.h ? .4 : 1) : 0; if (d > m) { m = d; best = p.id; } } return best; }
function open(id) { s.sec = id; s.part = null; s.group = null; s.q = ''; s.explode = 0; s.cut = ''; if (!['browse', 'lesson', 'quiz'].includes(s.mode)) s.mode = 'browse'; const c = sec(); s.depth = c?.depth ?? .5; if (s.mode !== 'browse' && id === 'car') s.mode = 'browse'; if (s.mode === 'lesson') s.part = secParts(id)[0].id; if (s.mode === 'quiz') newQuiz(); go({ fly: true }); }
function select(id, { fly = true } = {}) {
  const p = byId.get(id); if (!p) return; const same = p.s === s.sec; s.part = id; s.fade = fly;   // picked from a list: show it through everything else
  if (['browse', 'lesson'].includes(s.mode)) { s.sec = p.s; s.group = p.g; if (!same) { s.explode = 0; s.cut = ''; s.depth = sec().depth; } const k = known(); if (!k[id]) store.set(K('known'), { ...k, [id]: 1 }); }
  go({ fly, dir: same ? undefined : sec()?.dir }).then(() => document.querySelector('.item[aria-current=true]')?.scrollIntoView({ block: 'nearest' }));
}
function pickPart(id) {
  if (s.mode === 'quiz' || s.mode === 'compare') return;
  if (s.mode === 'browse' && s.sec === 'car') return id ? open(byId.get(id).s) : 0;
  if (!id) { if (s.part && s.mode !== 'lesson') { s.part = null; go(); } return; }
  select(id, { fly: false });
}
function hover(id, e) { const t = $('#tip'); $('#view canvas').style.cursor = id ? 'pointer' : ''; if (!id || s.mode === 'quiz') return t.hidden = true; const r = $('#view').getBoundingClientRect(), p = byId.get(id); t.textContent = s.sec === 'car' && s.mode === 'browse' ? car.sections.find(c => c.id === p.s).name : p.name; t.hidden = false; t.style.left = Math.min(e.clientX - r.left + 14, r.width - t.offsetWidth - 6) + 'px'; t.style.top = e.clientY - r.top + 16 + 'px'; }

// ------------------------------------------------------------------ quiz
function newQuiz() { const L = secParts(s.sec === 'car' ? (s.sec = 'engine') : s.sec), pick = [...L].sort(() => Math.random() - .5).slice(0, 10); s.quiz = { list: pick.map(p => { const same = L.filter(x => x !== p && x.g === p.g), other = L.filter(x => x !== p && x.g !== p.g); const w = [...same.sort(() => Math.random() - .5), ...other.sort(() => Math.random() - .5)].slice(0, 3); return { p, a: [p, ...w].sort(() => Math.random() - .5) }; }), i: 0, ok: 0, wrong: [], done: null }; s.part = pick[0].id; s.explode = 0; s.cut = ''; }

// ------------------------------------------------------------------ panels
const head = t => `<div class="panel-head">${t}<button class="link" data-a="close">Close</button></div>`;
const item = (p, extra = '') => `<button class="item" data-a="part" data-v="${p.id}" aria-current="${s.part === p.id}"><span class="dot" style="background:${PALETTE[secParts(p.s).indexOf(p) % PALETTE.length]}"></span><b>${esc(p.name)}</b><small>${extra}</small></button>`;
function search(q) { index ||= new Search(data.parts, syms(), car.sections); return index.find(q); }
const syms = () => car.symptoms.filter(x => !x[3] || x[3](opts));
const groups = (L, g, f) => [...new Set(L.map(g))].map(k => f(k, L.filter(x => g(x) === k))).join('');

function ui() {
  $('#opts').innerHTML = car.options.map(o => `<label>${o.label}<select data-a="opt" data-v="${o.key}">${o.values.map(([v, t]) => `<option value="${v}" ${opts[o.key] === v ? 'selected' : ''} ${car.allowed(opts, o.key, v) ? '' : 'disabled'}>${t}</option>`).join('')}</select></label>`).join('');
  $('#tools').innerHTML = [['symptoms', 'Symptoms'], ['mycar', 'My car'], ['inspect', 'Inspection'], ['compare', 'Compare engines']].map(([k, t]) => `<button data-a="mode" data-v="${k}" aria-pressed="${s.mode === k}">${t}</button>`).join('');
  $('#sections').innerHTML = [{ id: 'car', name: 'Whole car' }, ...car.sections].map(c => `<button data-a="sec" data-v="${c.id}" aria-current="${s.sec === c.id && ['browse', 'lesson', 'quiz'].includes(s.mode)}">${c.name}</button>`).join('');
  left(); right(); bars();
}
function left() {
  const L = $('#left'), keep = L.scrollTop; let h = '';
  if (['browse', 'lesson', 'quiz'].includes(s.mode)) {
    h = `<div class="tabs" role="tablist">${[['browse', 'Browse'], ['lesson', 'Lesson'], ['quiz', 'Quiz']].map(([k, t]) => `<button role="tab" data-a="mode" data-v="${k}" aria-selected="${s.mode === k}">${t}</button>`).join('')}</div>`;
    if (s.mode !== 'quiz') h += `<div class="search"><label for="q">Search the whole car</label><input id="q" type="search" value="${esc(s.q)}" placeholder="e.g. oil change, coil pack, P0340" autocomplete="off"></div>`;
    h += '<div id="list"></div>';
  } else if (s.mode === 'symptoms') h = head('Symptoms') + `<div class="search"><label for="q">Describe what is happening</label><input id="q" type="search" value="${esc(s.q)}" placeholder="e.g. shakes when braking" autocomplete="off"></div><div id="list"></div>`;
  else if (s.mode === 'mycar') { const c = store.get(K('car'), {}); h = head('My car') + `<button class="item" data-a="item" data-v="" aria-current="${!s.item}"><b>Car details</b></button><div class="group" style="cursor:default">Service items<span></span></div>` + car.service.map(x => { const d = due(x, c); return `<button class="item" data-a="item" data-v="${x[0]}" aria-current="${s.item === x[0]}"><b>${x[1]}</b><small class="${d.cls}">${d.text}</small></button>`; }).join(''); }
  else if (s.mode === 'inspect') { const c = curInsp(); h = head('Inspection') + groups(car.inspection.map((x, i) => [...x, i]), x => x[0], (g, X) => `<div class="group" style="cursor:default">${g}<span>${X.filter(x => c.r[x[4]]?.v).length} of ${X.length}</span></div>` + X.map(x => { const v = c.r[x[4]]?.v; return `<button class="item" data-a="insp" data-v="${x[4]}" aria-current="${s.insp === x[4]}"><b>${esc(x[1])}</b><small class="${v === 'bad' ? 'due' : v === 'ok' ? 'fine' : ''}">${{ ok: 'OK', bad: 'Problem', skip: 'Skipped' }[v] || ''}</small></button>`; }).join('')); }
  else if (s.mode === 'compare') { const A = new Set(secIds(data)), d = car.build({ ...opts, engine: s.cmp }), B = new Set(secIds(d)), nm = new Map([...d.parts, ...data.parts].map(p => [p.id, p.name])); const li = X => X.map(id => `<div class="item"><b>${esc(nm.get(id))}</b></div>`).join(''); s.cmpData = d; h = head('Compare engines') + [[`Only ${car.engineName(opts.engine)}`, [...A].filter(x => !B.has(x))], [`Only ${car.engineName(s.cmp)}`, [...B].filter(x => !A.has(x))], ['In both, but different', changed()]].map(([t, X]) => `<div class="group" style="cursor:default">${t}<span>${X.length}</span></div>${li(X)}`).join('') + `<div class="group" style="cursor:default">In both engines<span>${[...A].filter(x => B.has(x)).length}</span></div>`; }
  L.innerHTML = h; list(); L.scrollTop = keep;
}
function list() {
  const E = $('#list'); if (!E) return; let h = '';
  if (s.mode === 'symptoms') { const L = s.q.trim() ? (search(''), index.symptoms(s.q)) : syms(); h = groups(L, x => x[0], (g, X) => `<div class="group" style="cursor:default">${g}<span>${X.length}</span></div>` + X.map(x => `<button class="item" data-a="sym" data-v="${car.symptoms.indexOf(x)}" aria-current="${s.sym === x}"><b>${esc(x[1])}</b></button>`).join('')) || '<div class="pad"><p>Nothing matches. Try one plain word, such as “knock” or “smoke”.</p></div>'; }
  else if (s.q.trim() && s.mode !== 'quiz') { const r = search(s.q), P = (r.parts.length ? `<div class="group" style="cursor:default">Parts<span>${r.parts.length}</span></div>` + r.parts.map(p => item(p, car.sections.find(c => c.id === p.s).name)).join('') : ''), Y = (r.sym.length ? `<div class="group" style="cursor:default">Symptoms<span>${r.sym.length}</span></div>` + r.sym.map(x => `<button class="item" data-a="sym" data-v="${car.symptoms.indexOf(x)}"><b>${esc(x[1])}</b></button>`).join('') : ''); h = (r.symFirst ? Y + P : P + Y) || '<div class="pad"><p>Nothing found. Try one plain word for the part, a symptom such as “rattle”, or a fault code such as P0340.</p></div>'; }
  else if (s.sec === 'car') h = '<div class="pad"><p>Click a coloured system on the model, or choose a section above.</p><p>Drag to rotate, use the wheel to zoom and the right button to pan. On a phone, use one and two fingers.</p><p>Your progress is saved in this browser.</p></div>';
  else { const k = known(); h = groups(secParts(s.sec), p => p.g, (g, X) => `<button class="group" data-a="group" data-v="${esc(g)}" aria-expanded="${s.group === g}">${g}<span>${X.length}</span></button>` + (s.group === g && s.mode !== 'quiz' ? X.map(p => item(p, k[p.id] === 2 ? 'known' : k[p.id] ? 'seen' : '')).join('') : '')); }
  E.innerHTML = h;
}
const kv = L => `<dl>${L.filter(x => x[1]).map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;
const card = (p, top = '', bottom = '') => `${top}<h1>${esc(p.name)}</h1>${kv([['Section', car.sections.find(c => c.id === p.s).name], ['Nissan code', p.n], ['Quantity', p.q]])}<h2>What it does</h2><p>${esc(p.does)}</p><h2>What to watch for</h2><p>${esc(p.watch)}</p>${bottom}`;
const prog = (a, b) => `<div class="bar"><i style="width:${b ? a / b * 100 : 0}%"></i></div>`;
function right() {
  const R = $('#right'), k = known(); let h = '';
  if (s.mode === 'symptoms') {
    if (!s.sym) h = `<h1>What is wrong with the car?</h1><p>Type a symptom or choose one from the list. The suspect parts light up on the model, most likely first, each with a way to check it.</p><p class="note">These are hints from common faults, not a diagnosis. Read the stored fault codes first.</p>`;
    else h = `<h1>${esc(s.sym[1])}</h1><p class="note">Most likely first.</p>` + s.sym[4].filter(x => byId.has(x[0])).map(([id, why, how], i) => `<div class="sus"><button class="link" data-a="part" data-v="${id}">${i + 1}. ${esc(byId.get(id).name)}</button><p>${esc(why)}</p><p><b>Check:</b> ${esc(how)}</p></div>`).join('') + (s.part ? `<div class="row"><button class="btn" data-a="unpart">Show all suspects</button><button class="btn" data-a="topart">Open part card</button></div>` : '');
  } else if (s.mode === 'compare') {
    const a = car.specs(opts.engine), b = car.specs(s.cmp), E = car.options[0];
    h = `<h1>Side by side</h1><label class="field">Compare ${car.engineName(opts.engine)} with<select data-a="cmp">${E.values.filter(v => v[0] !== opts.engine).map(v => `<option value="${v[0]}" ${v[0] === s.cmp ? 'selected' : ''}>${v[1]}</option>`).join('')}</select></label><br><table><thead><tr><th></th><th>${car.engineName(opts.engine)}</th><th>${car.engineName(s.cmp)}</th></tr></thead><tbody>${a.map(([t, v], i) => `<tr class="${v === b[i][1] ? '' : 'diff'}"><th>${t}</th><td>${v}</td><td>${b[i][1]}</td></tr>`).join('')}</tbody></table><p class="note">${car.specNote}</p>`;
  } else if (s.mode === 'mycar') h = myCar();
  else if (s.mode === 'inspect') h = inspPanel();
  else if (s.mode === 'quiz' && s.quiz) {
    const q = s.quiz, c = q.list[q.i];
    if (!c) h = `<h1>${q.ok} of ${q.list.length} right</h1>${q.wrong.length ? `<p>Look at these again:</p>${q.wrong.map(p => `<button class="big" data-a="learn" data-v="${p.id}">${esc(p.name)}<span>open</span></button>`).join('')}` : '<p>All correct. These parts now count as known.</p>'}<div class="row"><button class="btn main" data-a="requiz">New quiz</button></div>`;
    else h = `<p class="note">${sec().name}, question ${q.i + 1} of ${q.list.length}. Right so far: ${q.ok}</p>${prog(q.i, q.list.length)}<h1>What is the highlighted part called?</h1>${c.a.map(p => `<button class="btn ans ${q.done ? p === c.p ? 'good' : p.id === q.done ? 'bad' : '' : ''}" data-a="ans" data-v="${p.id}" ${q.done ? 'disabled style="opacity:1"' : ''}>${esc(p.name)}</button>`).join('')}${q.done ? `<h2>${q.done === c.p.id ? 'Right' : 'It is the ' + esc(c.p.name.toLowerCase())}</h2><p>${esc(c.p.does)}</p><div class="row"><button class="btn main" data-a="next">${q.i + 1 < q.list.length ? 'Next question' : 'See the result'}</button></div>` : '<button class="btn" data-a="ans" data-v="?">I don’t know</button>'}`;
  } else if (s.mode === 'lesson' && s.part) { const L = secParts(s.sec), i = L.findIndex(p => p.id === s.part); h = card(L[i], `<p class="note">Step ${i + 1} of ${L.length}: ${L[i].g}</p>${prog(i + 1, L.length)}`, `<div class="row"><button class="btn" data-a="step" data-v="-1" ${i ? '' : 'disabled'}>Previous</button><button class="btn main" data-a="step" data-v="1">${i + 1 < L.length ? 'Next' : 'Take the quiz'}</button></div>`); }
  else if (s.part) { const S = syms().filter(x => x[4].some(y => y[0] === s.part)); h = card(byId.get(s.part), '', (S.length ? `<h2>Suspect in</h2>${S.map(x => `<button class="big" data-a="sym" data-v="${car.symptoms.indexOf(x)}">${esc(x[1])}</button>`).join('')}` : '') + `<div class="row"><button class="btn" data-a="zoom">Zoom to part</button><button class="btn" data-a="fade" aria-pressed="${!!s.fade}">Fade the rest</button><button class="btn" data-a="know">${k[s.part] === 2 ? 'Mark as not known' : 'I know this part'}</button></div>`); }
  else {
    const L = s.sec === 'car' ? data.parts : secParts(s.sec), n = L.filter(p => k[p.id] === 2).length, o = car.options[0].values.find(v => v[0] === opts.engine)[1];
    h = (s.sec === 'car' ? `<h1>The ${car.name}, part by part</h1><p>${o}, ${car.options[1].values.find(v => v[0] === opts.box)[1].toLowerCase()}. Change engine, gearbox, brakes and driver’s side at the top.</p>` : `<h1>${sec().name}</h1><p>${L.length} parts in ${new Set(L.map(p => p.g)).size} groups. Open a group on the left or click the model.</p>`) + `<p class="note">You know ${n} of ${L.length} parts</p>${prog(n, L.length)}` + (s.sec === 'car' ? car.sections.map(c => `<button class="big" data-a="sec" data-v="${c.id}"><span class="dot" style="background:${c.color}"></span>${c.name}<span>${secParts(c.id).length}</span></button>`).join('') : `<div class="row"><button class="btn main" data-a="mode" data-v="lesson">Start the lesson</button><button class="btn" data-a="mode" data-v="quiz">Take the quiz</button></div>`) + (s.sec === 'engine' ? `<h2>${car.engineName(opts.engine)}</h2>${kv(car.specs(opts.engine))}<p class="note">${car.specNote}</p>` : '') + `<p class="note" style="margin-top:18px">Shapes and positions are simplified for learning. Do not measure from this model.</p>` + (s.sec === 'car' ? `<p class="note">${car.credit}</p><p class="note">An unofficial fan project. It is not connected with or approved by ${car.make}. Names belong to their owners. Work on your car at your own risk and follow the service manual.</p>` : '');
  }
  R.innerHTML = h; R.scrollTop = 0;
}
// ------------------------------------------------------------------ my car
function due(x, c) { const log = (c.log || []).filter(l => l.item === x[0]).sort((a, b) => a.date < b.date ? 1 : -1)[0], [km, mo] = c.every?.[x[0]] || [x[2], x[3]]; if (!log) return { text: 'no entry', cls: '', km, mo }; const d = new Date(log.date); d.setMonth(d.getMonth() + +mo); const left = km && c.km && log.km ? +log.km + +km - c.km : null, days = Math.round((d - Date.now()) / 864e5); if ((left !== null && left <= 0) || (mo && days <= 0)) return { text: 'due', cls: 'due', km, mo, log }; return { text: left !== null && left < 5000 ? `in ${left.toLocaleString()} km` : days < 60 ? `in ${days} days` : 'fine', cls: 'fine', km, mo, log, left, days }; }
function myCar() {
  const c = store.get(K('car'), {}), x = car.service.find(y => y[0] === s.item), log = (c.log || []).map((l, i) => ({ ...l, i })).filter(l => !x || l.item === x[0]).sort((a, b) => a.date < b.date ? 1 : -1);
  const hist = `<h2>History</h2>${log.length ? `<ul class="hist">${log.map(l => `<li><span>${l.date}${l.km ? ', ' + (+l.km).toLocaleString() + ' km' : ''}<br>${esc(car.service.find(y => y[0] === l.item)?.[1] || '')}${l.note ? (l.item ? ': ' : '') + esc(l.note) : ''}</span><button class="link" data-a="dellog" data-v="${l.i}" aria-label="Delete this entry">Delete</button></li>`).join('')}</ul>` : '<p class="note">Nothing here yet.</p>'}`;
  const add = `<h2>Add an entry</h2><form data-f="log"><div class="two"><label>Date<input type="date" name="date" value="${today()}" required></label><label>Kilometres<input type="number" name="km" min="0" value="${c.km || ''}"></label></div>${x ? `<input type="hidden" name="item" value="${x[0]}">` : `<label>Service item<select name="item"><option value="">Other work</option>${car.service.map(y => `<option value="${y[0]}">${y[1]}</option>`).join('')}</select></label>`}<label>What was done<input name="note" ${x ? '' : 'placeholder="e.g. new clutch"'}></label><div class="row"><button class="btn main">Save entry</button></div></form>`;
  if (x) { const d = due(x, c); return `<h1>${x[1]}</h1><p>${d.log ? `Last done ${d.log.date}${d.log.km ? ' at ' + (+d.log.km).toLocaleString() + ' km' : ''}. Now: ${d.text}.` : 'No entry yet. Add the last time it was done to get a reminder here.'}</p><form data-f="every"><div class="two">${x[2] ? `<label>Every, km<input type="number" name="km" min="0" step="1000" value="${d.km}"></label>` : ''}<label>Every, months<input type="number" name="mo" min="1" value="${d.mo}"></label></div><div class="row"><button class="btn">Save interval</button>${x[4] && byId.has(x[4]) ? `<button type="button" class="btn" data-a="showpart" data-v="${x[4]}">Show the part</button>` : ''}</div></form>${add}${hist}<p class="note">${car.serviceNote}</p>`; }
  return `<h1>My ${car.name}</h1><h2>Paint</h2><div class="paints">${car.paints.map(([n, v]) => `<button style="background:${v}" title="${n}" aria-label="${n}" data-a="paint" data-v="${v}" aria-pressed="${(c.paint || car.paints[0][1]) === v}"></button>`).join('')}</div><form data-f="car"><label>Kilometres today<input type="number" name="km" min="0" value="${c.km || ''}"></label><label>Notes<textarea name="notes" rows="3">${esc(c.notes || '')}</textarea></label><div class="row"><button class="btn main">Save</button></div></form>${add}${hist}<p class="note">Everything stays in this browser. Clearing site data deletes it.</p>`;
}
// ------------------------------------------------------------------ inspection
function allInsp() { let L = store.get(K('insp'), []); if (!L.length) { L = [{ name: `${car.name} 1`, date: today(), r: {} }]; store.set(K('insp'), L); } return L; }
const curInsp = () => { const L = allInsp(); return L[Math.min(store.get(K('inspi'), 0), L.length - 1)]; };
const saveInsp = f => { const L = allInsp(), i = Math.min(store.get(K('inspi'), 0), L.length - 1); f(L[i]); store.set(K('insp'), L); };
function inspPanel() {
  const L = allInsp(), c = curInsp(), T = car.inspection, n = Object.values(c.r).filter(x => x.v).length;
  if (s.insp !== null) { const x = T[s.insp], r = c.r[s.insp] || {}; return `<p class="note">${esc(c.name)}: ${n} of ${T.length} checked</p>${prog(n, T.length)}<h1>${esc(x[1])}</h1><p>${esc(x[2])}</p><div class="row">${[['ok', 'OK'], ['bad', 'Problem'], ['skip', 'Skip']].map(([v, t]) => `<button class="btn" data-a="verdict" data-v="${v}" aria-pressed="${r.v === v}">${t}</button>`).join('')}</div><label class="field">Note<textarea rows="2" id="inote">${esc(r.note || '')}</textarea></label><div class="row"><button class="btn" data-a="insp" data-v="${s.insp - 1}" ${s.insp ? '' : 'disabled'}>Previous</button><button class="btn main" data-a="${s.insp + 1 < T.length ? 'insp' : 'inspend'}" data-v="${s.insp + 1}">${s.insp + 1 < T.length ? 'Next' : 'Finish'}</button></div>`; }
  const bad = T.map((x, i) => [x, c.r[i], i]).filter(x => x[1]?.v === 'bad');
  return `<h1>Before you buy</h1><p>${T.length} checks for a ${car.name}. Go through them next to the car, on a phone if you like.</p>${L.length > 1 ? `<label class="field">Which car<select data-a="which">${L.map((x, i) => `<option value="${i}" ${x === c || x.name === c.name && x.date === c.date ? 'selected' : ''}>${esc(x.name)}, ${x.date}</option>`).join('')}</select></label>` : ''}<label class="field">Name or advert number<input id="iname" value="${esc(c.name)}"></label><p class="note" style="margin-top:12px">Checked ${n} of ${T.length}</p>${prog(n, T.length)}<div class="row" style="margin-top:0"><button class="btn main" data-a="insp" data-v="${Math.max(0, T.findIndex((_, i) => !c.r[i]?.v))}">${n ? 'Continue' : 'Start'}</button><button class="btn" data-a="newinsp">New car</button></div>${bad.length ? `<h2>Problems found: ${bad.length}</h2>${bad.map(([x, r, i]) => `<button class="big" data-a="insp" data-v="${i}">${esc(x[1])}<span>${esc(r.note || '')}</span></button>`).join('')}` : ''}`;
}
// ------------------------------------------------------------------ toolbars
function bars() {
  const T = $('#top'), B = $('#bar'), c = sec()?.ctl, normal = ['browse', 'lesson', 'quiz'].includes(s.mode) && s.sec !== 'car', on = sim.run; let t = '', b = '';
  $('#names').innerHTML = s.mode === 'compare' ? `<span>${car.engineName(opts.engine)}</span><span>${car.engineName(s.cmp)}</span>` : '';
  if (normal && c) {
    if (['engine', 'gearbox', 'spin', 'rpm'].includes(c)) t += `<label class="box">Engine speed<input type="range" id="rpm" min="4" max="120" value="${sim.rpm}"><span id="rpmv">${sim.rpm} rpm</span></label>`;
    if (c === 'gearbox' || c === 'spin') t += `<div class="box">Gear ${Object.keys(data.ratios).sort((a, b) => '123456NR'.indexOf(a) - '123456NR'.indexOf(b)).map(g => `<button class="btn" data-a="gear" data-v="${g}" aria-pressed="${sim.st.gear === g}">${g}</button>`).join('')}</div>`;
    if (c === 'gearbox') { const r = data.ratios[sim.st.gear]; t += `<div class="box"><small>${r ? `${Math.abs(r).toFixed(3)} : 1. The output turns ${Math.abs(r) > 1.001 ? 'slower than' : Math.abs(r) < .999 ? 'faster than' : 'as fast as'} the engine${r < 0 ? ' and backwards' : ''}.` : 'Neutral. No gear is locked to the output.'}</small></div>`; }
    const sl = { bounce: ['Wheel travel', -1], steer: ['Steering', -1], pedal: ['Brake pedal', 0] }[c]; if (sl) t += `<label class="box">${sl[0]}<input type="range" id="slide" data-k="${c}" min="${sl[1]}" max="1" step=".01" value="${sim.st[c]}"></label>`;
    if (c === 'engine') { const v = car.vtc(opts), e = sim.goal.adv; t += `<div class="box">Valve timing <button class="btn" data-a="vtc" data-v="0" aria-pressed="${!e}">${v[0]}</button><button class="btn" data-a="vtc" data-v="1" aria-pressed="${!!e}">${v[1]}</button><small>${v[2][e ? 1 : 0]}</small></div>`; if (s.mode !== 'quiz') t += Object.entries(data.flows).map(([k, f]) => `<button class="btn" data-a="flow" data-v="${k}" aria-pressed="${!!s.flows[k]}"><span class="sw" style="background:${f.color}"></span>${k}</button>`).join(''); }
  }
  const btn = (a, x, label) => `<button class="btn" data-a="${a}" aria-pressed="${!!x}">${label}</button>`;
  const covers = () => s.mode === 'browse' && car.covers?.some(id => s.sec === 'car' || byId.get(id)?.s === s.sec) ? btn('covers', s.covers, 'Covers') : '';
  const lookFrom = () => `<label class="box">Look from<select data-a="from"><option value="">…</option>${(s.sec === 'car' && car.bay ? [['bay', 'front bumper, bonnet open']] : []).concat([['f', 'the front'], ['l', 'the car’s left side'], ['r', 'the car’s right side'], ['b', 'the rear'], ['t', 'above'], ['u', 'below']]).map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>`;
  if (normal) b = lookFrom() + `<label class="box">Explode<input type="range" id="explode" min="0" max="1" step=".01" value="${s.explode}"></label><div class="box">Cutaway<select data-a="cut" aria-label="Cutaway direction">${[['', 'none'], ['l', 'from the left'], ['r', 'from the right'], ['f', 'from the front'], ['b', 'from the rear'], ['t', 'from above']].map(([v, n]) => `<option value="${v}" ${s.cut === v ? 'selected' : ''}>${n}</option>`).join('')}</select><input type="range" id="depth" aria-label="Cutaway depth" min="0.02" max=".98" step=".01" value="${s.depth}" ${s.cut ? '' : 'disabled'}></div>` + `<button class="btn" data-a="run" aria-pressed="${on}">${on ? 'Stop' : 'Run'}</button>` + btn('xray', s.xray, 'See through housings') + btn('cutall', s.cutAll, 'Cut everything') + covers() + (bodyFits() ? btn('body', s.body, 'Body outline') : '') + btn('labels', s.labels, 'Labels') + btn('real', s.real, 'Natural colours');
  else if (s.mode === 'compare') b = btn('diff', s.diff, 'Highlight differences') + btn('run', on, on ? 'Stop' : 'Run both') + `<label class="box">Explode<input type="range" id="explode" min="0" max="1" step=".01" value="${s.explode}"></label>`;
  else if (inspect()) b = btn('shell', s.shellView !== 'paint' || s.part, 'See through');
  else b = lookFrom() + btn('run', on, on ? 'Stop' : 'Run') + covers() + btn('labels', s.labels, 'Labels') + btn('real', s.real, 'Natural colours');
  b += '<button class="btn" data-a="full">Full view</button>'; T.innerHTML = t; B.innerHTML = b;
}
// ------------------------------------------------------------------ events
const act = {
  sec: open, group: v => { s.group = s.group === v ? null : v; s.part = null; if (s.mode === 'lesson') { s.part = secParts(s.sec).find(p => p.g === v).id; s.group = v; } go(); },
  mode(v) {
    if (v === s.mode && !['browse', 'lesson', 'quiz'].includes(v)) v = 'browse';
    s.mode = v; s.q = ''; s.sym = null; s.insp = null; s.part = v === 'browse' ? s.part : null; s.explode = 0; s.cut = ''; s.shellView = 'paint';
    if (v === 'lesson') { if (s.sec === 'car') s.sec = 'engine'; s.part = secParts(s.sec)[0].id; s.group = byId.get(s.part).g; }
    if (v === 'quiz') newQuiz(); if (v === 'compare') s.cmp = car.options[0].values.find(x => x[0] !== opts.engine && (x[0] === 'hr' || opts.engine === 'hr'))[0]; if (v === 'mycar') s.item = null;
    go({ fly: true, dir: v === 'compare' ? car.sections[0].dir : undefined });
  },
  close: () => { s.mode = 'browse'; s.part = null; s.sym = null; go({ fly: true }); },
  part: v => { if (s.q && !['symptoms'].includes(s.mode)) s.q = ''; select(v); }, unpart: () => { s.part = null; go({ fly: true }); }, topart: () => { const p = s.part; s.mode = 'browse'; s.sym = null; s.sec = ''; select(p); }, showpart: v => { s.mode = 'browse'; s.sec = ''; select(v); },
  learn: v => { s.mode = 'browse'; select(v); }, sym: v => { s.mode = 'symptoms'; s.q = ''; s.part = null; s.sym = car.symptoms[v]; s.explode = 0; s.cut = ''; go({ fly: true }); },
  step: v => { const L = secParts(s.sec), i = L.findIndex(p => p.id === s.part) + +v; L[i] ? select(L[i].id) : act.mode('quiz'); },
  zoom: () => viewer.frameTo([s.part], { pad: 1.4 }), fade: () => { s.fade = !s.fade; right(); look(); }, know: () => { const k = known(); store.set(K('known'), { ...k, [s.part]: k[s.part] === 2 ? 1 : 2 }); right(); list(); },
  ans: v => { const q = s.quiz, c = q.list[q.i]; if (q.done) return; q.done = v; if (v === c.p.id) { q.ok++; store.set(K('known'), { ...known(), [v]: 2 }); } else q.wrong.push(c.p); right(); $('#right .main')?.focus(); },
  next: () => { const q = s.quiz; q.i++; q.done = null; s.part = q.list[q.i]?.p.id || null; go({ fly: true }); }, requiz: () => { newQuiz(); go({ fly: true }); },
  gear: v => { sim.st.gear = v; sim.run = true; bars(); }, vtc: v => { sim.goal.adv = +v; bars(); }, flow: v => { s.flows[v] = !s.flows[v]; if (s.flows[v]) s.xray = true; bars(); look(); },
  run: () => { sim.run = !sim.run; bars(); }, xray: () => { s.xray = !s.xray; bars(); look(); }, cutall: () => { s.cutAll = !s.cutAll; if (s.cutAll && !s.cut) { s.cut = sec().cut; } bars(); look(); }, labels: () => { s.labels = !s.labels; bars(); labels(); }, real: () => { s.real = !s.real; bars(); look(); }, diff: () => { s.diff = !s.diff; bars(); look(); },
  covers: () => { s.covers = !s.covers; go(); },
  body: () => { s.body = !s.body; bars(); look(); },
  shell: () => { s.shellView = s.shellView === 'paint' ? 'clear' : 'paint'; s.part = null; go(); },
  full: () => inspect() && !s.part ? viewer.frameTo([], { box: shellBox(), dir: car.view }) : viewer.frameTo(visible(), { dir: s.sec === 'car' || !sec() ? car.view : sec().dir }),
  item: v => { s.item = v || null; const p = car.service.find(x => x[0] === v)?.[4]; s.part = byId.has(p) ? p : null; go({ fly: true }); }, paint: v => { store.set(K('car'), { ...store.get(K('car'), {}), paint: v }); s.shellView = 'paint'; s.part = null; go(); },
  dellog: v => { if (!confirm('Delete this entry?')) return; const c = store.get(K('car'), {}); c.log.splice(+v, 1); store.set(K('car'), c); left(); right(); },
  insp: v => { s.insp = +v; const p = car.inspection[s.insp][3]; s.part = byId.has(p) ? p : null; s.shellView = 'paint'; go({ fly: true }); }, inspend: () => { s.insp = null; s.part = null; go({ fly: true }); },
  verdict: v => { saveInsp(c => { const r = c.r[s.insp] ||= {}; r.v = r.v === v ? null : v; }); left(); const y = $('#inote')?.value; right(); if (y !== undefined) $('#inote').value = y; },
  newinsp: () => { const L = allInsp(); L.push({ name: `${car.name} ${L.length + 1}`, date: today(), r: {} }); store.set(K('insp'), L); store.set(K('inspi'), L.length - 1); left(); right(); $('#iname').select(); },
};
addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) act[b.dataset.a]?.(b.dataset.v); });
addEventListener('change', e => {
  const t = e.target, a = t.dataset.a;
  if (t.id === 'car') { const c = CARS[t.value]; if (c.load) { location.hash = t.value; location.reload(); } else location.href = c.url; }
  if (a === 'opt') { opts[t.dataset.v] = t.value; fixOpts(); store.set(K('opts'), opts); const sx = s.sym && [s.sym[0], s.sym[1]]; loadData(); if (!byId.has(s.part)) s.part = s.mode === 'lesson' ? secParts(s.sec)[0].id : null; if (sx) s.sym = syms().find(x => x[1] === sx[1]) || null; if (s.mode === 'quiz') newQuiz(); if (s.cmp === opts.engine) s.cmp = car.options[0].values.find(v => v[0] !== opts.engine)[0]; go(); }
  if (a === 'cut') { s.cut = t.value; if (s.cut) s.depth = s.cut === sec().cut ? sec().depth : .4; bars(); look(); }
  if (a === 'from' && t.value) { const v = t.value; t.value = ''; if (v === 'bay') viewer.frameTo(car.bay.filter(id => byId.has(id)), { dir: [0, 1, .3] }); else viewer.frameTo(s.part && !s.fade ? [s.part] : visible(), { dir: { f: [0, .12, 1], l: [1, .12, 0], r: [-1, .12, 0], b: [0, .12, -1], t: [0, 1, .02], u: [0, -1, .02] }[v] }); }
  if (a === 'cmp') { s.cmp = t.value; go(); }
  if (a === 'which') { store.set(K('inspi'), +t.value); left(); right(); }
  if (t.id === 'iname') { saveInsp(c => c.name = t.value || 'Car'); } if (t.id === 'inote') saveInsp(c => (c.r[s.insp] ||= {}).note = t.value);
});
addEventListener('input', e => {
  const t = e.target, v = +t.value;
  if (t.id === 'q') { s.q = t.value; list(); }
  if (t.id === 'explode') { const flip = !s.explode !== !v; s.explode = viewer.view.explode = v; viewer.place(); if (flip) look(); }
  if (t.id === 'depth') { s.depth = viewer.view.depth = v; viewer.paint(); }
  if (t.id === 'rpm') { sim.rpm = v; $('#rpmv').textContent = v + ' rpm'; if (!sim.run) { sim.run = true; const b = $('[data-a=run]'); b.textContent = 'Stop'; b.setAttribute('aria-pressed', true); } }
  if (t.id === 'slide') { if (sim.run) { sim.run = false; const b = $('[data-a=run]'); b.textContent = 'Run'; b.setAttribute('aria-pressed', false); } sim.st[t.dataset.k] = v; viewer.dirty = true; }
});
addEventListener('submit', e => {
  const f = e.target.dataset.f; if (!f) return; e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), c = store.get(K('car'), {});
  if (f === 'car') Object.assign(c, { km: +d.km || null, notes: d.notes }); if (f === 'every') (c.every ||= {})[s.item] = [+d.km || 0, +d.mo];
  if (f === 'log') { if (!d.item && !d.note.trim()) { e.target.note.setCustomValidity('Say what was done.'); e.target.reportValidity(); e.target.note.oninput = () => e.target.note.setCustomValidity(''); return; } (c.log ||= []).push({ date: d.date, km: +d.km || null, item: d.item, note: d.note.trim() }); if (+d.km > (c.km || 0)) c.km = +d.km; }
  store.set(K('car'), c); left(); right();
});
addEventListener('keydown', e => { if (e.target.id === 'q' && e.key === 'Enter') document.querySelector('#left .item')?.click(); if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (s.mode === 'lesson' && e.key === 'ArrowRight') act.step(1); if (s.mode === 'lesson' && e.key === 'ArrowLeft' && s.part !== secParts(s.sec)[0].id) act.step(-1); if (e.key === 'Escape' && s.part && s.mode === 'browse') { s.part = null; go(); } });

window.explorer = { viewer, sim, s, act, get data() { return data; } };   // for tests and debugging
start();
