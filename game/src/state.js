// Sunfall Reel — festival state machine.
// Phases: title -> aim -> charge -> castfly -> wait -> bite -> fight -> caught -> aim ...
// Overlay: shop / journal (pauses the clock). Day end: daywin / daylose / champion.
import { SPECIES, WEATHERS, RODS, LURES, LINES, FESTIVAL_DAYS } from './species.js';
import { makeRng, randRange, pickWeighted, clamp } from './random.js';

export const W = 1280;
export const H = 720;
export const WATER_Y = 430;          // surface line
export const DOCK_X = 235;           // angler stands here
export const ROD_TIP = { x: 330, y: 300 };

export class Game {
  constructor(seed = 20261213) {
    this.rng = makeRng(seed);
    this.sound = null;               // wired by main.js
    this.phase = 'title';
    this.overlay = null;             // 'shop' | 'journal' | null
    this.paused = false;
    this.time = 0;                   // animation clock (s)
    this.dayIndex = 0;
    this.coins = 40;
    this.dayEarned = 0;
    this.totalEarned = 0;
    this.catches = 0;
    this.bestCatch = null;
    this.journal = {};               // speciesId -> {count, bestKg}
    this.gear = { rod: 0, lure: 0, line: 0 };
    this.message = '';
    this.messageT = 0;
    this.resetDay();
    this.resetCast();
    this.shadows = [];
    this.particles = [];
    this.ripples = [];
    this.floaters = [];
    this.spawnAmbientShadows();
  }

  get day() { return FESTIVAL_DAYS[this.dayIndex]; }
  get rod() { return RODS[this.gear.rod]; }
  get lure() { return LURES[this.gear.lure]; }
  get line() { return LINES[this.gear.line]; }
  get weather() { return WEATHERS.find((w) => w.id === this.weatherId) || WEATHERS[0]; }
  get quotaLeft() { return Math.max(0, this.day.quota - this.dayEarned); }
  get dayFrac() { return clamp(1 - this.clock / this.day.seconds, 0, 1); }

  resetDay() {
    const d = this.day;
    this.clock = d.seconds;
    this.dayEarned = 0;
    this.weatherId = d.weather[0];
    this.weatherT = 42;
    this.weatherStep = 0;
  }

  resetCast() {
    this.power = 0;
    this.powerDir = 1;
    this.bobber = null;              // {x, y, vx, vy, zone}
    this.biteTimer = 0;
    this.nibbleT = 0;
    this.hooked = null;              // {species, kg, value}
    this.fishDist = 0;               // 0 = landed, 100 = escaped
    this.tension = 0;
    this.surge = 0;                  // seconds of surge left
    this.surgeWarn = 0;
    this.snapRisk = 0;
    this.reelHeld = false;
    this.caughtCard = null;
    this.fightT = 0;
  }

  startFestival() {
    this.dayIndex = 0;
    this.coins = 40;
    this.totalEarned = 0;
    this.catches = 0;
    this.bestCatch = null;
    this.journal = {};
    this.gear = { rod: 0, lure: 0, line: 0 };
    this.resetDay();
    this.resetCast();
    this.phase = 'aim';
    this.say(`Day 1 — ${this.day.title}: earn ${this.day.quota} coins before sunset!`);
  }

  say(text, seconds = 3.2) {
    this.message = text;
    this.messageT = seconds;
  }

  spawnAmbientShadows() {
    this.shadows = [];
    for (let i = 0; i < 7; i++) {
      this.shadows.push({
        x: randRange(this.rng, 420, 1220),
        y: randRange(this.rng, WATER_Y + 46, H - 60),
        vx: randRange(this.rng, -14, 14) || 9,
        size: randRange(this.rng, 26, 64),
        phase: randRange(this.rng, 0, 6.28),
      });
    }
  }

  zoneForX(x) {
    if (x < 640) return 0;
    if (x < 950) return 1;
    return 2;
  }

  // ---- input actions (called by main.js) ----
  pressDown() {
    if (this.overlay || this.paused) return;
    if (this.phase === 'title') { this.startFestival(); return; }
    if (this.phase === 'aim') { this.phase = 'charge'; this.power = 0; this.powerDir = 1; return; }
    if (this.phase === 'bite') { this.hookFish(); return; }
    if (this.phase === 'fight') { this.reelHeld = true; return; }
    if (this.phase === 'caught') { this.phase = 'aim'; this.caughtCard = null; this.resetCast(); return; }
    if (this.phase === 'daywin') { this.nextDay(); return; }
    if (this.phase === 'daylose' || this.phase === 'champion') { this.startFestival(); return; }
  }

  pressUp() {
    if (this.phase === 'charge') this.releaseCast();
    if (this.phase === 'fight') this.reelHeld = false;
  }

  releaseCast() {
    const p = this.power / 100;
    const targetX = 430 + p * 790;                       // 430..1220
    const flight = 0.85;
    this.bobber = {
      x: ROD_TIP.x, y: ROD_TIP.y,
      vx: (targetX - ROD_TIP.x) / flight,
      vy: -330,
      t: 0, flight, targetX,
      zone: this.zoneForX(targetX),
    };
    this.phase = 'castfly';
    this.sound?.cast();
  }

  landBobber() {
    const b = this.bobber;
    b.y = WATER_Y + 6;
    this.phase = 'wait';
    const w = this.weather;
    const base = randRange(this.rng, 2.2, 5.2);
    this.biteTimer = base / (w.bite * this.lure.bite);
    this.nibbleT = randRange(this.rng, 0.7, 1.4);
    this.splash(b.x, WATER_Y, 16, '#cfefff');
    this.ripple(b.x, WATER_Y + 8, 60);
    this.sound?.splash(false);
    const zoneNames = ['the shallows', 'mid-water', 'the deep'];
    this.say(`Cast into ${zoneNames[b.zone]} — watch the bobber…`, 2.0);
  }

  rollSpecies(zone) {
    const w = this.weather;
    const pool = SPECIES.filter((s) => Math.abs(s.zone - zone) <= 1);
    const species = pickWeighted(this.rng, pool, (s) => {
      let weight = Math.pow(0.42, s.rarity - 1) * 100;
      if (s.zone !== zone) weight *= 0.22;
      if (s.rarity >= 3) weight *= w.rare * this.lure.rare;
      if (s.id === 'eel' && w.id === 'rain') weight *= 4;
      if (s.id === 'moon' && w.id !== 'golden') weight *= 0.08;
      if (s.id === 'dragon' && w.id === 'sunny') weight *= 0.5;
      return weight;
    });
    const kg = randRange(this.rng, species.weight[0], species.weight[1]);
    const value = Math.max(2, Math.round(species.price * (0.55 + kg / species.weight[1])));
    return { species, kg, value };
  }

  startBite() {
    this.phase = 'bite';
    this.biteWindow = 0.95;
    this.hooked = this.rollSpecies(this.bobber.zone);
    this.splash(this.bobber.x, WATER_Y, 22, '#ffffff');
    this.ripple(this.bobber.x, WATER_Y + 8, 90);
    this.sound?.bite();
  }

  hookFish() {
    this.phase = 'fight';
    this.fightT = 0;
    const s = this.hooked.species;
    this.fishDist = 62 + s.stamina * 9;
    this.tension = 18;
    this.surge = 0;
    this.surgeWarn = randRange(this.rng, 1.2, 2.4);
    this.snapRisk = 0;
    this.reelHeld = false;
    this.splash(this.bobber.x, WATER_Y, 34, '#ffe9a8');
    this.sound?.hook();
    this.say(`Hooked! Hold to reel — release when it surges!`, 2.4);
  }

  landFish() {
    const { species, kg, value } = this.hooked;
    this.coins += value;
    this.dayEarned += value;
    this.totalEarned += value;
    this.catches += 1;
    const entry = this.journal[species.id] || { count: 0, bestKg: 0 };
    entry.count += 1;
    entry.bestKg = Math.max(entry.bestKg, kg);
    this.journal[species.id] = entry;
    if (!this.bestCatch || value > this.bestCatch.value) {
      this.bestCatch = { name: species.name, kg, value };
    }
    this.caughtCard = { species, kg, value, isNew: entry.count === 1 };
    this.phase = 'caught';
    this.reelHeld = false;
    this.burst(360, 330, 42, species.fin);
    this.floater(360, 250, `+${value} coins`, '#ffd94d', 34);
    this.sound?.catchJingle(species.rarity);
    this.sound?.coin();
  }

  loseFish(reason) {
    this.phase = 'aim';
    this.reelHeld = false;
    this.say(reason, 3.0);
    this.resetCast();
  }

  nextDay() {
    if (this.dayIndex >= FESTIVAL_DAYS.length - 1) {
      this.phase = 'champion';
      this.sound?.fanfare();
      return;
    }
    this.dayIndex += 1;
    this.resetDay();
    this.resetCast();
    this.phase = 'aim';
    this.say(`Day ${this.day.day} — ${this.day.title}: earn ${this.day.quota} coins!`);
  }

  endDay() {
    if (this.dayEarned >= this.day.quota) {
      if (this.dayIndex >= FESTIVAL_DAYS.length - 1) {
        this.phase = 'champion';
        this.sound?.fanfare();
      } else {
        this.phase = 'daywin';
        this.sound?.fanfare();
      }
    } else {
      this.phase = 'daylose';
      this.sound?.lose();
    }
    this.reelHeld = false;
  }

  buy(kind) {
    const catalogs = { rod: RODS, lure: LURES, line: LINES };
    const next = catalogs[kind][this.gear[kind] + 1];
    if (!next) { this.sound?.denied(); return false; }
    if (this.coins < next.price) { this.sound?.denied(); this.say(`Need ${next.price} coins for the ${next.name}.`, 2); return false; }
    this.coins -= next.price;
    this.gear[kind] += 1;
    this.sound?.buy();
    this.say(`${next.name} equipped!`, 2.2);
    return true;
  }

  // ---- effects ----
  splash(x, y, n, color) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x, y, vx: randRange(this.rng, -90, 90), vy: randRange(this.rng, -210, -40),
        g: 620, life: randRange(this.rng, 0.35, 0.8), r: randRange(this.rng, 2, 5), color,
      });
    }
  }
  burst(x, y, n, color) {
    for (let i = 0; i < n; i++) {
      const a = randRange(this.rng, 0, 6.283);
      const sp = randRange(this.rng, 60, 300);
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
        g: 340, life: randRange(this.rng, 0.5, 1.1), r: randRange(this.rng, 2.5, 6),
        color: i % 3 === 0 ? '#ffd94d' : color,
      });
    }
  }
  ripple(x, y, maxR) { this.ripples.push({ x, y, r: 6, maxR, life: 1 }); }
  floater(x, y, text, color, size = 26) {
    this.floaters.push({ x, y, text, color, size, life: 1.6 });
  }

  // ---- per-frame update ----
  update(dt) {
    this.time += dt;
    if (this.messageT > 0) this.messageT -= dt;
    for (const p of this.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const r of this.ripples) { r.r += 55 * dt; r.life -= dt * 0.8; }
    this.ripples = this.ripples.filter((r) => r.life > 0 && r.r < r.maxR);
    for (const f of this.floaters) { f.y -= 42 * dt; f.life -= dt; }
    this.floaters = this.floaters.filter((f) => f.life > 0);
    for (const s of this.shadows) {
      s.x += s.vx * dt;
      s.phase += dt * 2.2;
      if (s.x < 400) s.vx = Math.abs(s.vx);
      if (s.x > 1240) s.vx = -Math.abs(s.vx);
    }
    if (this.paused || this.overlay || this.frozen) return;
    if (!['aim', 'charge', 'castfly', 'wait', 'bite', 'fight', 'caught'].includes(this.phase)) return;

    // festival clock + weather rotation
    this.clock -= dt;
    if (this.clock <= 0) { this.clock = 0; this.endDay(); return; }
    this.weatherT -= dt;
    if (this.weatherT <= 0) {
      this.weatherStep += 1;
      this.weatherId = this.day.weather[this.weatherStep % this.day.weather.length];
      this.weatherT = 42;
      this.say(`Weather turns: ${this.weather.icon} ${this.weather.name} — ${this.weather.note}`, 3);
    }

    if (this.phase === 'charge') {
      this.power += this.powerDir * dt * 95;
      if (this.power >= 100) { this.power = 100; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    } else if (this.phase === 'castfly') {
      const b = this.bobber;
      b.t += dt;
      b.x += b.vx * dt;
      b.vy += 760 * dt;
      b.y += b.vy * dt;
      if (b.y >= WATER_Y + 4 && b.vy > 0) this.landBobber();
    } else if (this.phase === 'wait') {
      this.biteTimer -= dt;
      this.nibbleT -= dt;
      if (this.nibbleT <= 0 && this.biteTimer > 0.6) {
        this.nibbleT = randRange(this.rng, 0.8, 1.8);
        this.ripple(this.bobber.x, WATER_Y + 8, 44);
        this.sound?.nibble();
      }
      if (this.biteTimer <= 0) this.startBite();
    } else if (this.phase === 'bite') {
      this.biteWindow -= dt;
      if (this.biteWindow <= 0) {
        this.sound?.escape();
        this.loseFish('Too slow — it spat the hook and vanished.');
      }
    } else if (this.phase === 'fight') {
      this.updateFight(dt);
    }
  }

  updateFight(dt) {
    const s = this.hooked.species;
    this.fightT += dt;
    // surge cycle: warn (fish flashes / line hums), then surge
    if (this.surge > 0) {
      this.surge -= dt;
      this.fishDist += dt * 7.5 * s.fight;
      if (this.reelHeld) this.tension += dt * 34 * s.fight;
    } else {
      this.surgeWarn -= dt;
      if (this.surgeWarn <= 0) {
        this.surge = randRange(this.rng, 0.7, 1.25);
        this.surgeWarn = randRange(this.rng, 1.5, 2.8) / Math.max(0.7, s.fight * 0.75);
        this.splash(this.fishX(), WATER_Y, 14, '#ffffff');
        this.sound?.strain();
      }
    }
    if (this.reelHeld) {
      const pull = 13.5 * this.rod.reel;
      this.fishDist -= dt * pull;
      this.tension += dt * (this.surge > 0 ? 10 : 15);
      if (Math.random() < dt * 14) this.sound?.reelTick();
    } else {
      this.tension -= dt * 42;
      this.fishDist += dt * 2.1 * s.fight;
    }
    this.tension = clamp(this.tension, 0, this.rod.tensionCap + 40);
    // snap risk builds only in the red zone
    if (this.tension > this.rod.tensionCap) {
      this.snapRisk += dt / this.line.snap;
      if (this.snapRisk > 0.55) {
        this.sound?.snap();
        this.loseFish(`SNAP! The ${s.name} broke your ${this.line.name}. Ease off in the red!`);
        return;
      }
    } else {
      this.snapRisk = Math.max(0, this.snapRisk - dt * 1.4);
    }
    if (this.fishDist >= 104) {
      this.sound?.escape();
      this.loseFish(`The ${s.name} ran to deep water and shook free.`);
      return;
    }
    if (this.fishDist <= 0) this.landFish();
  }

  fishX() {
    // fight position: dock (340) .. far water (1180)
    return 340 + clamp(this.fishDist, 0, 104) / 104 * 840;
  }

  debugState() {
    return {
      phase: this.phase,
      overlay: this.overlay,
      paused: this.paused,
      day: this.day.day,
      coins: this.coins,
      dayEarned: this.dayEarned,
      quota: this.day.quota,
      clock: Math.round(this.clock),
      catches: this.catches,
      weather: this.weatherId,
      power: Math.round(this.power),
      bobberZone: this.bobber ? this.bobber.zone : null,
      hooked: this.hooked ? this.hooked.species.id : null,
      fishDist: Math.round(this.fishDist),
      tension: Math.round(this.tension),
      gear: { ...this.gear },
      journalCount: Object.keys(this.journal).length,
    };
  }
}
