// Lets the tools load the site's modules in node (22+), and lists the cars in this copy of the site.
import { register } from 'node:module'; import { readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return{url:'${root}vendor/three.module.js',shortCircuit:true,format:'module'};if(s.startsWith('three/addons/'))return{url:'${root}vendor/addons/'+s.slice(13),shortCircuit:true,format:'module'};return n(s,c)}export async function load(u,c,n){return n(u,u.startsWith('${root}')?{...c,format:'module'}:c)}`));
export const { S } = await import('../app/shapes.js');
export const load = async id => (await import(`../cars/${id}/car.js`)).default;
const only = process.argv.slice(2);   // optional: car ids and engine keys, e.g. "z33 hr", to run parts of a check side by side
export const ids = readdirSync(new URL('../cars/', import.meta.url)), pick = ids.filter(id => only.includes(id)), eng = only.filter(x => !ids.includes(x));
export const cars = () => Promise.all((pick.length ? pick : ids).map(load));
/** Every allowed engine and gearbox, with the first brakes + right-hand drive and the last brakes + left-hand drive. */
export function variants(car) {
  const v = k => car.options.find(o => o.key === k).values.map(x => x[0]), out = [];
  for (const engine of v('engine').filter(e => !eng.length || eng.includes(e))) { const B = v('brakes').filter(b => car.allowed({ engine }, 'brakes', b)); for (const box of v('box')) for (const [brakes, drive] of [[B[0], 'rhd'], [B.at(-1), 'lhd']]) { const o = { engine, box, brakes, drive }; if (Object.keys(o).every(k => car.allowed(o, k, o[k]))) out.push(o); } }
  return out;
}
