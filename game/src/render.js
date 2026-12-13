// Canvas painting for Lake Sunfall: sky, water, dock, angler, fish, effects.
import { W, H, WATER_Y, DOCK_X, ROD_TIP } from './state.js';
import { clamp, lerp } from './random.js';

const SKIES = {
  sunny:  { top: '#3fa7e8', mid: '#8fd4ff', low: '#fff3c4', sun: '#fff7ae', water: '#1b7fae', deep: '#0d4d73' },
  cloudy: { top: '#5b7a99', mid: '#9db8cc', low: '#e8eef2', sun: '#f4f6f8', water: '#2a6d8f', deep: '#16425e' },
  rain:   { top: '#33475e', mid: '#5d7d99', low: '#a8bfcc', sun: '#d7e3ea', water: '#1d5a7a', deep: '#0e3850' },
  golden: { top: '#5a3d99', mid: '#e85d75', low: '#ffb35c', sun: '#ffe29a', water: '#14608c', deep: '#0a3a5c' },
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawScene(ctx, g) {
  const sky = SKIES[g.weatherId] || SKIES.sunny;
  const sunset = g.dayFrac; // 0 morning .. 1 sunset
  // sky
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(0.62, sky.mid);
  grad.addColorStop(1, sky.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y + 2);
  // sun, sinking through the day
  const sunX = lerp(980, 760, sunset);
  const sunY = lerp(96, WATER_Y - 66, sunset * sunset);
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,236,170,0.85)');
  glow.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, 6.283); ctx.fill();
  drawClouds(ctx, g, sky);
  drawMountains(ctx, g);
  drawWater(ctx, g, sky, sunX);
  drawShadows(ctx, g);
  drawDockAndAngler(ctx, g);
  drawLineAndBobber(ctx, g);
  drawFightFish(ctx, g);
  drawEffects(ctx, g);
  if (g.weatherId === 'rain') drawRain(ctx, g);
}

function drawClouds(ctx, g, sky) {
  ctx.fillStyle = g.weatherId === 'rain' ? 'rgba(70,90,110,0.85)' : 'rgba(255,255,255,0.88)';
  const clouds = [[180, 84, 1], [520, 58, 0.75], [860, 120, 1.15], [1140, 66, 0.85], [380, 150, 0.6]];
  for (const [cx, cy, s] of clouds) {
    const x = ((cx + g.time * 7 * s) % (W + 260)) - 130;
    ctx.beginPath();
    ctx.ellipse(x, cy, 74 * s, 24 * s, 0, 0, 6.283);
    ctx.ellipse(x - 44 * s, cy + 8 * s, 48 * s, 18 * s, 0, 0, 6.283);
    ctx.ellipse(x + 48 * s, cy + 8 * s, 52 * s, 19 * s, 0, 0, 6.283);
    ctx.fill();
  }
  // birds
  ctx.strokeStyle = 'rgba(30,45,70,0.75)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 263 + g.time * 26) % (W + 120)) - 60;
    const by = 92 + i * 26 + Math.sin(g.time * 2 + i) * 6;
    const flap = Math.sin(g.time * 9 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
}

function drawMountains(ctx, g) {
  const layers = [
    { color: 'rgba(90,110,170,0.55)', base: WATER_Y, peaks: [[0, 300], [170, 190], [330, 285], [520, 165], [700, 290], [900, 180], [1090, 275], [1280, 205]] },
    { color: 'rgba(46,94,110,0.8)', base: WATER_Y, peaks: [[0, 360], [220, 255], [430, 350], [640, 240], [860, 355], [1060, 265], [1280, 340]] },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, layer.base);
    for (const [x, y] of layer.peaks) ctx.lineTo(x, y);
    ctx.lineTo(W, layer.base);
    ctx.closePath();
    ctx.fill();
  }
  // pine shore on the right
  ctx.fillStyle = '#17573c';
  for (let i = 0; i < 9; i++) {
    const x = 1085 + i * 23;
    const hgt = 54 + ((i * 37) % 34);
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - hgt);
    ctx.lineTo(x - 13, WATER_Y);
    ctx.lineTo(x + 13, WATER_Y);
    ctx.closePath();
    ctx.fill();
  }
  // festival bunting from dock post to a shore pole
  const cols = ['#ff5d8f', '#ffd94d', '#4dc3ff', '#7ed957', '#ff8a3d'];
  ctx.strokeStyle = 'rgba(60,40,20,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 300);
  ctx.quadraticCurveTo(300, 368, 505, 322);
  ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    const x = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 300 + t * t * 505;
    const y = (1 - t) * (1 - t) * 300 + 2 * (1 - t) * t * 368 + t * t * 322;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.lineTo(x, y + 20 + Math.sin(g.time * 3 + i) * 2);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWater(ctx, g, sky, sunX) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, sky.water);
  grad.addColorStop(1, sky.deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  ctx.fillStyle = 'rgba(255,225,150,0.35)';
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 14 + i * 10.5;
    const wob = Math.sin(g.time * 2.4 + i * 1.9) * (10 + i * 1.6);
    const wdt = 26 + i * 5.2;
    roundRect(ctx, sunX - wdt / 2 + wob, y, wdt, 4.5, 2.5);
    ctx.fill();
  }
  // wave strokes
  ctx.strokeStyle = 'rgba(210,240,255,0.4)';
  ctx.lineWidth = 2.2;
  for (let row = 0; row < 6; row++) {
    const y = WATER_Y + 34 + row * 44;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.018 + g.time * 1.7 + row * 1.3) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // zone markers
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SHALLOWS', 520, H - 16);
  ctx.fillText('MID-WATER', 795, H - 16);
  ctx.fillText('THE DEEP', 1090, H - 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.setLineDash([6, 8]);
  for (const x of [640, 950]) {
    ctx.beginPath(); ctx.moveTo(x, WATER_Y + 8); ctx.lineTo(x, H - 34); ctx.stroke();
  }
  ctx.setLineDash([]);
  // lily pads
  for (const [x, y, r] of [[470, 560, 30], [545, 612, 22], [880, 645, 26], [1150, 585, 20]]) {
    ctx.fillStyle = '#2e9e5b';
    ctx.beginPath(); ctx.ellipse(x, y + Math.sin(g.time + x) * 2, r, r * 0.36, 0, 0.4, 5.9); ctx.fill();
    ctx.fillStyle = '#ff9ecb';
    ctx.beginPath(); ctx.arc(x + r * 0.3, y - 5, 6, 0, 6.283); ctx.fill();
  }
}

function drawShadows(ctx, g) {
  for (const s of g.shadows) {
    const dir = s.vx >= 0 ? 1 : -1;
    const wig = Math.sin(s.phase) * 0.16;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.scale(dir, 1);
    ctx.rotate(wig * 0.4);
    ctx.fillStyle = 'rgba(8,38,58,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 0, s.size, s.size * 0.34, 0, 0, 6.283);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s.size * 0.9, 0);
    ctx.lineTo(-s.size * 1.45, -s.size * 0.42 + Math.sin(s.phase * 2) * 4);
    ctx.lineTo(-s.size * 1.45, s.size * 0.42 - Math.sin(s.phase * 2) * 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawDockAndAngler(ctx, g) {
  // dock planks
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, WATER_Y + 26, 330, 18);
  ctx.fillStyle = '#a06a3c';
  for (let x = 6; x < 326; x += 42) ctx.fillRect(x, WATER_Y + 26, 36, 18);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(38, WATER_Y + 40, 16, 120);
  ctx.fillRect(282, WATER_Y + 40, 16, 120);
  ctx.fillRect(88, 296, 12, WATER_Y - 296 + 30); // bunting post
  // tackle box + bucket
  ctx.fillStyle = '#e63946';
  roundRect(ctx, 96, WATER_Y - 4, 62, 32, 6); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(96, WATER_Y + 8, 62, 6);
  ctx.fillStyle = '#457b9d';
  ctx.beginPath();
  ctx.moveTo(168, WATER_Y - 2); ctx.lineTo(202, WATER_Y - 2);
  ctx.lineTo(196, WATER_Y + 28); ctx.lineTo(174, WATER_Y + 28);
  ctx.closePath(); ctx.fill();

  const fighting = g.phase === 'fight';
  const lean = fighting ? clamp(g.tension / 130, 0, 1) * 14 : Math.sin(g.time * 1.6) * 2;
  const ax = DOCK_X + lean;
  const feetY = WATER_Y + 26;
  // legs + boots
  ctx.strokeStyle = '#264653';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax - 4, feetY - 58); ctx.lineTo(ax - 16, feetY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 6, feetY - 58); ctx.lineTo(ax + 20, feetY - 4); ctx.stroke();
  // body (festival jacket)
  ctx.strokeStyle = '#f4a261';
  ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(ax, feetY - 118); ctx.lineTo(ax + 2, feetY - 56); ctx.stroke();
  // head + straw hat
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(ax + 3, feetY - 140, 19, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(ax + 3, feetY - 154, 34, 9, -0.08, 0, 6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 3, feetY - 160, 19, 12, 0, 3.14, 6.283); ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(ax - 16, feetY - 158, 38, 6);
  // arms to rod grip
  const grip = { x: ax + 44, y: feetY - 104 };
  ctx.strokeStyle = '#e76f51';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax + 4, feetY - 112); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 2, feetY - 100); ctx.lineTo(grip.x - 14, grip.y + 16); ctx.stroke();

  // rod: bends with tension / charge
  let bend = 6;
  if (g.phase === 'charge') bend = -g.power * 0.35;
  if (fighting) bend = 18 + clamp(g.tension / g.rod.tensionCap, 0, 1.3) * 62;
  if (g.phase === 'wait' || g.phase === 'bite') bend = 16;
  const tip = { x: ROD_TIP.x + (fighting ? bend * 0.35 : 0), y: ROD_TIP.y + bend };
  g._rodTip = tip;
  ctx.strokeStyle = g.gear.rod >= 2 ? '#5a189a' : '#7f4f24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 22);
  ctx.quadraticCurveTo(grip.x + 70, grip.y - 62 - bend * 0.3, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 12, 11, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#264653';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 12, 5, 0, 6.283); ctx.fill();
}

function drawLineAndBobber(ctx, g) {
  const tip = g._rodTip || ROD_TIP;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.8;
  if (g.phase === 'castfly' && g.bobber) {
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(g.bobber.x, g.bobber.y); ctx.stroke();
    drawBobber(ctx, g.bobber.x, g.bobber.y);
  } else if ((g.phase === 'wait' || g.phase === 'bite') && g.bobber) {
    const dip = g.phase === 'bite' ? 12 + Math.sin(g.time * 30) * 4 : Math.sin(g.time * 2.6) * 3;
    const by = WATER_Y + 4 + dip;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + g.bobber.x) / 2, Math.min(tip.y, by) + 46, g.bobber.x, by);
    ctx.stroke();
    drawBobber(ctx, g.bobber.x, by);
    if (g.phase === 'bite') {
      ctx.fillStyle = '#ff2333';
      ctx.font = '900 64px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      const bounce = Math.abs(Math.sin(g.time * 10)) * 12;
      ctx.strokeText('!', g.bobber.x, WATER_Y - 58 - bounce);
      ctx.fillText('!', g.bobber.x, WATER_Y - 58 - bounce);
    }
  } else if (g.phase === 'fight' && g.hooked) {
    const fx = g.fishX();
    const fy = WATER_Y + 26 + Math.sin(g.time * 6) * 10;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fx) / 2, Math.min(tip.y, fy) + 30, fx, fy);
    ctx.stroke();
  }
}

function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(x, y, 9, 3.14, 6.283); ctx.fill();
  ctx.strokeStyle = '#264653';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x, y - 20); ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(x, y - 22, 4, 0, 6.283); ctx.fill();
}

// A big readable fish, drawn facing left (toward the dock) or right.
export function drawFish(ctx, species, x, y, size, facing = -1, wiggle = 0, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.rotate(Math.sin(wiggle) * 0.09);
  const L = size;           // half-length
  const Hh = size * 0.42;   // half-height
  // tail
  ctx.fillStyle = species.fin;
  const tailSwing = Math.sin(wiggle * 2.2) * size * 0.14;
  ctx.beginPath();
  ctx.moveTo(-L * 0.82, 0);
  ctx.lineTo(-L * 1.42, -Hh * 1.05 + tailSwing);
  ctx.lineTo(-L * 1.28, tailSwing * 0.4);
  ctx.lineTo(-L * 1.42, Hh * 1.05 + tailSwing);
  ctx.closePath(); ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-L * 0.25, -Hh * 0.82);
  ctx.quadraticCurveTo(L * 0.1, -Hh * 1.55, L * 0.42, -Hh * 0.78);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -Hh, 0, Hh);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-L, 0);
  ctx.quadraticCurveTo(-L * 0.35, -Hh * 1.18, L * 0.45, -Hh * 0.92);
  ctx.quadraticCurveTo(L * 1.02, -Hh * 0.4, L, 0);
  ctx.quadraticCurveTo(L * 1.02, Hh * 0.4, L * 0.45, Hh * 0.92);
  ctx.quadraticCurveTo(-L * 0.35, Hh * 1.18, -L, 0);
  ctx.fill();
  // patterns
  ctx.save();
  ctx.clip();
  if (species.pattern === 'bands' || species.pattern === 'stripe') {
    ctx.fillStyle = species.fin;
    for (let i = 0; i < 4; i++) ctx.fillRect(-L * 0.55 + i * L * 0.34, -Hh * 1.2, L * 0.15, Hh * 2.4);
  } else if (species.pattern === 'spots' || species.pattern === 'koi') {
    ctx.fillStyle = species.fin;
    const spots = [[-0.5, -0.3, 0.24], [-0.05, 0.25, 0.3], [0.38, -0.35, 0.22], [0.05, -0.55, 0.18]];
    for (const [sx, sy, sr] of spots) {
      ctx.beginPath(); ctx.arc(sx * L, sy * Hh, sr * L, 0, 6.283); ctx.fill();
    }
  } else if (species.pattern === 'rainbow') {
    const cols = ['#ff5d8f', '#ffb35c', '#ffd94d', '#7ed957'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(-L, -Hh + i * Hh * 0.42, L * 2, Hh * 0.3);
    });
  } else if (species.pattern === 'zigzag' || species.pattern === 'dragon') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = size * 0.09;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const px = -L * 0.8 + i * L * 0.27;
      const py = (i % 2 === 0 ? -1 : 1) * Hh * 0.45;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (species.pattern === 'armor') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.6 + i * L * 0.3, 0, Hh * 0.95, -1.2, 1.2);
      ctx.stroke();
    }
  } else if (species.pattern === 'moon') {
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(-L * 0.15, -Hh * 0.2, Hh * 0.52, 0, 6.283); ctx.fill();
    ctx.fillStyle = species.body;
    ctx.beginPath(); ctx.arc(L * 0.02, -Hh * 0.34, Hh * 0.46, 0, 6.283); ctx.fill();
  }
  ctx.restore();
  // pectoral fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.28, Hh * 0.3);
  ctx.quadraticCurveTo(L * 0.02, Hh * 1.05, -L * 0.22, Hh * 0.55);
  ctx.closePath(); ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(20,40,60,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(L * 0.55, 0, Hh * 0.72, -1.15, 1.15); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.72, -Hh * 0.28, size * 0.11, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#14243a';
  ctx.beginPath(); ctx.arc(L * 0.75, -Hh * 0.28, size * 0.058, 0, 6.283); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,60,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(L * 0.9, Hh * 0.16, size * 0.1, 0.4, 2.4); ctx.stroke();
  if (species.pattern === 'whiskers') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = 3.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.92, Hh * 0.2 * s);
      ctx.quadraticCurveTo(L * 1.25, Hh * 0.55 * s, L * 1.38, Hh * 0.2 * s);
      ctx.stroke();
    }
  }
  if (species.pattern === 'spear') {
    ctx.fillStyle = species.fin;
    ctx.beginPath();
    ctx.moveTo(L * 0.95, -Hh * 0.1);
    ctx.lineTo(L * 1.65, -Hh * 0.22);
    ctx.lineTo(L * 0.95, Hh * 0.12);
    ctx.closePath(); ctx.fill();
  }
  if (species.pattern === 'teeth' || species.pattern === 'dragon') {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const tx = L * (0.68 + i * 0.09);
      ctx.beginPath();
      ctx.moveTo(tx, Hh * 0.3);
      ctx.lineTo(tx + size * 0.035, Hh * 0.52);
      ctx.lineTo(tx + size * 0.07, Hh * 0.3);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawFightFish(ctx, g) {
  if (g.phase !== 'fight' || !g.hooked) return;
  const s = g.hooked.species;
  const fx = g.fishX();
  const leap = g.surge > 0 ? Math.sin(clamp(1 - g.surge / 1.1, 0, 1) * 3.14) : 0;
  const fy = WATER_Y + 30 - leap * 105 + Math.sin(g.time * 6) * 7;
  const size = 58 + s.rarity * 13 + g.hooked.kg * 2.2;
  if (leap < 0.25) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(fx, WATER_Y + 12, size * 1.25, 13, 0, 0, 6.283); ctx.fill();
  }
  drawFish(ctx, s, fx, fy, size, -1, g.time * (g.surge > 0 ? 11 : 6));
  if (g.surgeWarn < 0.45 && g.surge <= 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#7a2d00';
    ctx.lineWidth = 5;
    ctx.strokeText('SURGE!', fx, fy - size - 26);
    ctx.fillText('SURGE!', fx, fy - size - 26);
  }
}

function drawEffects(ctx, g) {
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(230,248,255,${0.65 * r.life})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, 6.283); ctx.stroke();
  }
  for (const p of g.particles) {
    ctx.globalAlpha = clamp(p.life * 1.6, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of g.floaters) {
    ctx.globalAlpha = clamp(f.life, 0, 1);
    ctx.font = `900 ${f.size}px system-ui, sans-serif`;
    ctx.strokeStyle = '#5a3400';
    ctx.lineWidth = 6;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawRain(ctx, g) {
  ctx.strokeStyle = 'rgba(200,228,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = ((i * 149 + g.time * 340) % (W + 80)) - 40;
    const y = ((i * 97 + g.time * 620) % H);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 22);
  }
  ctx.stroke();
}
