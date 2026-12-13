// Deterministic screenshot scenes (?shot=cover|journal|shop|win&seed=N).
// Each stages a real game state and lets the normal renderer paint it.
import { SPECIES } from './species.js';

export function stageShot(g, name) {
  g.startFestival();
  g.frozen = true;               // staged scene: animate, but do not advance the fight/clock
  g.message = '';
  g.messageT = 0;
  if (name === 'cover') {
    // Mid-fight against a leaping Ember Dragonfish at golden hour:
    // bent rod, taut line, tension meter, quota HUD — the whole game in one frame.
    g.weatherId = 'golden';
    g.clock = g.day.seconds * 0.32;
    g.coins = 486;
    g.dayEarned = 168;
    g.catches = 9;
    g.gear = { rod: 1, lure: 1, line: 1 };
    const dragon = SPECIES.find((s) => s.id === 'dragon');
    g.hooked = { species: dragon, kg: 8.42, value: 612 };
    g.bobber = { x: 905, y: 436, zone: 2 };
    g.phase = 'fight';
    g.fishDist = 55;
    g.tension = 74;
    g.surge = 0.62;              // fish mid-leap
    g.surgeWarn = 2;
    g.reelHeld = true;
    g.journal = { minnow: { count: 3, bestKg: 0.38 }, trout: { count: 2, bestKg: 1.61 } };
    g.say('⚠ IT SURGES — RELEASE!', 99);
    g.splash(905, 430, 26, '#ffffff');
    g.ripple(905, 442, 120);
  } else if (name === 'journal') {
    g.weatherId = 'sunny';
    g.clock = g.day.seconds * 0.55;
    g.coins = 742;
    g.dayEarned = 176;
    g.catches = 17;
    g.totalEarned = 1180;
    for (const id of ['minnow', 'perch', 'frogfish', 'trout', 'catfish', 'koi', 'pike', 'eel']) {
      const s = SPECIES.find((f) => f.id === id);
      g.journal[id] = { count: 1 + (id.length % 4), bestKg: s.weight[1] * 0.82 };
    }
    g.overlay = 'journal';
    g.phase = 'aim';
  } else if (name === 'shop') {
    g.weatherId = 'cloudy';
    g.dayIndex = 1;
    g.resetDay();
    g.weatherId = 'rain';
    g.clock = g.day.seconds * 0.6;
    g.coins = 618;
    g.dayEarned = 287;
    g.catches = 14;
    g.gear = { rod: 1, lure: 1, line: 0 };
    g.overlay = 'shop';
    g.phase = 'aim';
  } else if (name === 'win') {
    g.weatherId = 'golden';
    g.dayIndex = 2;
    g.resetDay();
    g.weatherId = 'golden';
    g.clock = 12;
    g.coins = 2210;
    g.dayEarned = 1486;
    g.totalEarned = 3120;
    g.catches = 41;
    g.gear = { rod: 2, lure: 2, line: 2 };
    g.bestCatch = { name: 'Ember Dragonfish', kg: 9.87, value: 688 };
    for (const s of SPECIES.slice(0, 10)) {
      g.journal[s.id] = { count: 3, bestKg: s.weight[1] * 0.9 };
    }
    g.phase = 'champion';
    g.burst(360, 300, 30, '#ffb703');
    g.burst(900, 240, 30, '#ff5d8f');
  }
  return g;
}
