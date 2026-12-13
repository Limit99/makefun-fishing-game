// HUD, title, caught card, shop, journal and day-end screens for Sunfall Reel.
import { W, H, WATER_Y } from './state.js';
import { SPECIES, RARITY_NAMES, RARITY_COLORS, RODS, LURES, LINES, FESTIVAL_DAYS } from './species.js';
import { drawFish, roundRect } from './render.js';
import { clamp } from './random.js';

function panel(ctx, x, y, w, h, fill = 'rgba(13,32,54,0.88)') {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.75)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = '#ffffff', align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function outlined(ctx, str, x, y, size, color, align = 'center') {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.strokeStyle = 'rgba(10,30,55,0.9)';
  ctx.lineWidth = Math.max(4, size / 7);
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, g) {
  // top bar
  panel(ctx, 18, 14, 1244, 64, 'rgba(13,32,54,0.78)');
  outlined(ctx, '🎣 SUNFALL REEL', 38, 58, 30, '#ffd94d', 'left');
  text(ctx, `Day ${g.day.day}/3 · ${g.day.title}`, 330, 42, 19, '#cfefff', 'left');
  text(ctx, `${g.weather.icon} ${g.weather.name}`, 330, 68, 17, '#9fd8f5', 'left');
  // quota progress
  const qx = 560, qw = 300;
  text(ctx, `Quota ${g.dayEarned} / ${g.day.quota} coins`, qx, 40, 18, '#ffffff', 'left');
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundRect(ctx, qx, 48, qw, 16, 8); ctx.fill();
  ctx.fillStyle = g.dayEarned >= g.day.quota ? '#7ed957' : '#ffb703';
  roundRect(ctx, qx, 48, qw * clamp(g.dayEarned / g.day.quota, 0, 1), 16, 8); ctx.fill();
  // sunset clock
  const mins = Math.floor(g.clock / 60);
  const secs = Math.floor(g.clock % 60);
  text(ctx, `🌇 ${mins}:${String(secs).padStart(2, '0')}`, 900, 58, 26, g.clock < 25 ? '#ff6b6b' : '#ffffff', 'left');
  text(ctx, `🪙 ${g.coins}`, 1030, 58, 28, '#ffd94d', 'left');
  text(ctx, `🐟 ${g.catches}`, 1160, 58, 26, '#cfefff', 'left');

  if (g.phase === 'charge') drawPowerMeter(ctx, g);
  if (g.phase === 'fight') drawTensionMeter(ctx, g);
  drawHint(ctx, g);
  if (g.messageT > 0 && g.message) {
    panel(ctx, W / 2 - 430, 92, 860, 46, 'rgba(13,32,54,0.72)');
    text(ctx, g.message, W / 2, 123, 21, '#fff3c4');
  }
}

function drawPowerMeter(ctx, g) {
  const x = 440, y = 640, w = 560, h = 34;
  panel(ctx, x - 16, y - 44, w + 32, 96);
  text(ctx, 'CAST POWER — release to throw!', W / 2, y - 14, 22, '#ffd94d');
  const zones = [['#7ed957', 0.25, 'SHALLOWS'], ['#4dc3ff', 0.65, 'MID'], ['#c77dff', 1, 'DEEP']];
  let zx = x;
  for (const [color, frac, label] of zones) {
    const zw = w * frac - (zx - x);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(zx, y, zw, h);
    ctx.globalAlpha = 1;
    text(ctx, label, zx + zw / 2, y + 23, 15, '#0d2036');
    zx = x + w * frac;
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + (g.power / 100) * w - 4, y - 8, 8, h + 16);
  ctx.strokeStyle = '#0d2036';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function drawTensionMeter(ctx, g) {
  const x = 340, y = 636, w = 600, h = 30;
  const cap = g.rod.tensionCap;
  const frac = clamp(g.tension / (cap + 40), 0, 1);
  const redAt = cap / (cap + 40);
  panel(ctx, x - 16, y - 48, w + 32, 104);
  const label = g.surge > 0 ? '⚠ IT SURGES — RELEASE!' : 'HOLD to reel · release to ease tension';
  text(ctx, label, W / 2, y - 16, 23, g.surge > 0 ? '#ff6b6b' : '#ffd94d');
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x, y, w, h);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7ed957');
  grad.addColorStop(redAt * 0.8, '#ffd94d');
  grad.addColorStop(redAt, '#ff8a3d');
  grad.addColorStop(1, '#ff2333');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w * frac, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w * redAt - 2, y - 6, 4, h + 12);
  text(ctx, 'SNAP!', x + w * ((redAt + 1) / 2), y + 21, 15, '#ffffff');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // distance bar
  const dy = y + h + 10;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x, dy, w, 12);
  ctx.fillStyle = '#4dc3ff';
  ctx.fillRect(x, dy, w * (1 - clamp(g.fishDist / 104, 0, 1)), 12);
  text(ctx, '🎣', x + w * (1 - clamp(g.fishDist / 104, 0, 1)), dy + 12, 16);
}

function drawHint(ctx, g) {
  const hints = {
    aim: 'HOLD SPACE / mouse to charge your cast · B shop · J journal · P pause · M mute',
    charge: 'Release in the zone you want — deeper water, rarer fish!',
    castfly: '…',
    wait: 'Wait for the bite… nibbles are liars. The red ! is real.',
    bite: 'PRESS NOW to hook it!',
    fight: 'Reel it to the dock — never let tension sit in the red.',
    caught: 'Click / SPACE to cast again · B shop · J journal',
  };
  const hint = hints[g.phase];
  if (!hint) return;
  ctx.fillStyle = 'rgba(13,32,54,0.66)';
  roundRect(ctx, W / 2 - 470, H - 42, 940, 34, 10);
  ctx.fill();
  text(ctx, hint, W / 2, H - 19, 18, '#e8f6ff');
}

export function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(10,24,48,0.34)';
  ctx.fillRect(0, 0, W, H);
  outlined(ctx, 'SUNFALL REEL', W / 2, 168, 92, '#ffd94d');
  outlined(ctx, '🎣 Golden Hour Fishing Festival 🎣', W / 2, 222, 34, '#ffffff');
  panel(ctx, W / 2 - 430, 252, 860, 252);
  const lines = [
    'Three festival days. One lake. A quota to beat before sunset.',
    '',
    'HOLD & RELEASE to cast — shallows, mid-water or the deep.',
    'PRESS when the red ! flashes to hook the fish.',
    'HOLD to reel, RELEASE when it surges — mind the tension meter!',
    '',
    'Sell your catch, upgrade rod, lure and line (B),',
    'and fill the journal (J) with all 12 species.',
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 296 + i * 27, 21, i === 0 ? '#fff3c4' : '#e8f6ff'));
  const pulse = 1 + Math.sin(g.time * 4) * 0.04;
  ctx.save();
  ctx.translate(W / 2, 588);
  ctx.scale(pulse, pulse);
  outlined(ctx, '▶ CLICK OR PRESS SPACE TO FISH', 0, 0, 36, '#7ed957');
  ctx.restore();
  text(ctx, 'Day 1 quota: 200 coins · Day 2: 600 · Championship: 1200', W / 2, 642, 20, '#cfefff');
}

export function drawCaught(ctx, g) {
  const card = g.caughtCard;
  if (!card) return;
  const { species, kg, value, isNew } = card;
  panel(ctx, W / 2 - 330, 120, 660, 400, 'rgba(13,32,54,0.92)');
  outlined(ctx, isNew ? '★ NEW SPECIES! ★' : 'CAUGHT!', W / 2, 182, 44, isNew ? '#ffb703' : '#7ed957');
  drawFish(ctx, species, W / 2, 292, 118 + species.rarity * 10, 1, g.time * 5);
  outlined(ctx, species.name, W / 2, 412, 42, '#ffffff');
  text(ctx, `${RARITY_NAMES[species.rarity]} · ${kg.toFixed(2)} kg`, W / 2, 448, 24, RARITY_COLORS[species.rarity]);
  text(ctx, species.blurb, W / 2, 480, 19, '#cfefff');
  outlined(ctx, `+${value} coins`, W / 2, 512, 32, '#ffd94d');
}

export function drawShop(ctx, g) {
  ctx.fillStyle = 'rgba(8,20,40,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 190, 96, 900, 520, 'rgba(13,32,54,0.96)');
  outlined(ctx, '🛒 FESTIVAL TACKLE SHOP', W / 2, 152, 40, '#ffd94d');
  text(ctx, `You have 🪙 ${g.coins} coins · quota left today: ${g.quotaLeft}`, W / 2, 188, 21, '#cfefff');
  const rows = [
    ['1', 'Rod', RODS, g.gear.rod, '🎣'],
    ['2', 'Lure', LURES, g.gear.lure, '🪱'],
    ['3', 'Line', LINES, g.gear.line, '🧵'],
  ];
  rows.forEach(([key, label, catalog, owned, icon], i) => {
    const y = 232 + i * 118;
    const current = catalog[owned];
    const next = catalog[owned + 1];
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, 240, y, 800, 100, 14);
    ctx.fill();
    text(ctx, `${icon} ${label}: ${current.name}`, 268, y + 40, 25, '#ffffff', 'left');
    text(ctx, current.note, 268, y + 72, 18, '#9fd8f5', 'left');
    if (next) {
      const afford = g.coins >= next.price;
      text(ctx, `Press ${key} → ${next.name}`, 1012, y + 40, 23, afford ? '#7ed957' : '#ff9d9d', 'right');
      text(ctx, `🪙 ${next.price} · ${next.note}`, 1012, y + 72, 18, afford ? '#ffd94d' : '#c9a0a0', 'right');
    } else {
      text(ctx, '★ BEST IN SHOW ★', 1012, y + 52, 23, '#ffb703', 'right');
    }
  });
  text(ctx, 'Press 1 / 2 / 3 to buy · B or ESC to close · the sunset clock is paused', W / 2, 592, 19, '#cfefff');
}

export function drawJournal(ctx, g) {
  ctx.fillStyle = 'rgba(8,20,40,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 120, 80, 1040, 560, 'rgba(13,32,54,0.96)');
  const found = Object.keys(g.journal).length;
  outlined(ctx, `📖 LAKE JOURNAL — ${found} / ${SPECIES.length} species`, W / 2, 134, 38, '#ffd94d');
  SPECIES.forEach((s, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 160 + col * 252;
    const y = 168 + row * 146;
    const entry = g.journal[s.id];
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, x, y, 232, 132, 14);
    ctx.fill();
    if (entry) {
      drawFish(ctx, s, x + 116, y + 46, 62, 1, g.time * 4 + i);
      text(ctx, s.name, x + 116, y + 100, 19, '#ffffff');
      text(ctx, `${RARITY_NAMES[s.rarity]} · ×${entry.count} · best ${entry.bestKg.toFixed(2)} kg`, x + 116, y + 124, 15, RARITY_COLORS[s.rarity]);
    } else {
      drawFish(ctx, { ...s, body: '#22384f', fin: '#16283c', belly: '#22384f', pattern: 'none' }, x + 116, y + 46, 62, 1, 0, 0.9);
      text(ctx, '???', x + 116, y + 100, 21, '#7d97ad');
      text(ctx, `${['Shallows', 'Mid-water', 'The Deep'][s.zone]} · ${RARITY_NAMES[s.rarity]}`, x + 116, y + 124, 15, '#5f7d94');
    }
  });
  text(ctx, `Catches: ${g.catches} · earned all festival: 🪙 ${g.totalEarned} · J or ESC to close`, W / 2, 622, 19, '#cfefff');
}

export function drawDayEnd(ctx, g) {
  ctx.fillStyle = 'rgba(8,20,40,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 420, 130, 840, 440, 'rgba(13,32,54,0.94)');
  if (g.phase === 'champion') {
    outlined(ctx, '🏆 FESTIVAL CHAMPION! 🏆', W / 2, 216, 52, '#ffd94d');
    text(ctx, 'Three sunsets, three quotas beaten. The lake bows to you.', W / 2, 262, 23, '#fff3c4');
  } else if (g.phase === 'daywin') {
    outlined(ctx, `🌇 DAY ${g.day.day} QUOTA BEATEN!`, W / 2, 216, 48, '#7ed957');
    text(ctx, `Earned 🪙 ${g.dayEarned} of ${g.day.quota} — the market cheers!`, W / 2, 262, 23, '#fff3c4');
  } else {
    outlined(ctx, '🌑 THE SUN SET ON DAY ' + g.day.day, W / 2, 216, 46, '#ff9d9d');
    text(ctx, `Earned 🪙 ${g.dayEarned} of ${g.day.quota} — short by ${g.day.quota - g.dayEarned} coins.`, W / 2, 262, 23, '#fff3c4');
  }
  const rows = [
    [`🐟 Fish caught`, `${g.catches}`],
    [`📖 Species in journal`, `${Object.keys(g.journal).length} / ${SPECIES.length}`],
    [`🪙 Earned this festival`, `${g.totalEarned}`],
    [`⭐ Best catch`, g.bestCatch ? `${g.bestCatch.name} (${g.bestCatch.kg.toFixed(2)} kg, ${g.bestCatch.value} coins)` : '—'],
    [`🎣 Gear`, `${g.rod.name} · ${g.lure.name} · ${g.line.name}`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, W / 2 - 330, 326 + i * 40, 22, '#9fd8f5', 'left');
    text(ctx, v, W / 2 + 330, 326 + i * 40, 22, '#ffffff', 'right');
  });
  const cta = g.phase === 'daywin'
    ? `▶ CLICK FOR DAY ${g.day.day + 1} — quota ${FESTIVAL_DAYS[g.dayIndex + 1].quota} coins`
    : '▶ CLICK TO FISH THE FESTIVAL AGAIN';
  const pulse = 1 + Math.sin(g.time * 4) * 0.03;
  ctx.save();
  ctx.translate(W / 2, 596);
  ctx.scale(pulse, pulse);
  outlined(ctx, cta, 0, 0, 28, '#7ed957');
  ctx.restore();
}

export function drawPaused(ctx, g) {
  ctx.fillStyle = 'rgba(8,20,40,0.6)';
  ctx.fillRect(0, 0, W, H);
  outlined(ctx, '⏸ PAUSED', W / 2, H / 2 - 10, 56, '#ffd94d');
  text(ctx, 'P to resume · the fish wait for no one (except now)', W / 2, H / 2 + 36, 21, '#cfefff');
}

export { WATER_Y };
