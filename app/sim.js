// Motion shared by every car: crank → gearbox → prop shaft → wheels, plus steering, suspension and brake pedal.
export class Sim {
  constructor() {
    this.st = { crank: 0.6, counter: 0, out: 0, wheel: 0, steer: 0, bounce: 0, pedal: 0, adv: 0, gear: '1', t: 0 };
    this.run = false; this.rpm = 24; this.auto = null; this.ratios = { 1: 3.8 }; this.final = 3.5; this.goal = { adv: 0 };
  }
  setCar(ratios, final) { this.ratios = ratios; this.final = final; }
  tick(dt) {
    const s = this.st; let moved = false;
    if (Math.abs(s.adv - this.goal.adv) > .001) { s.adv += (this.goal.adv - s.adv) * Math.min(1, dt * 6); moved = true; }
    if (!this.run) return moved;
    s.t += dt; const d = this.rpm / 60 * 2 * Math.PI * dt, r = this.ratios[s.gear];
    s.crank += d; s.counter += d / 1.35; if (r) { s.out += d / r; s.wheel += d / r / this.final; }
    if (this.auto) s[this.auto] = this.auto === 'pedal' ? .5 - .5 * Math.cos(s.t * 1.8) : Math.sin(s.t * 1.3);
    return true;
  }
}
