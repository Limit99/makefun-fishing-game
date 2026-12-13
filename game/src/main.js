// Sunfall Reel — boot, input and the render loop.
import { Game, W, H } from './state.js';
import { SoundBank } from './audio.js';
import { drawScene } from './render.js';
import { drawHud, drawTitle, drawCaught, drawShop, drawJournal, drawDayEnd, drawPaused } from './screens.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const debugEl = document.getElementById('debug-state');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261213);
const game = new Game(seed);
game.sound = new SoundBank();
const shot = params.get('shot');
if (shot) stageShot(game, shot);

let lastPhase = '';
function announce() {
  if (game.phase === lastPhase) return;
  lastPhase = game.phase;
  const lines = {
    title: 'Sunfall Reel. Press space to start fishing.',
    aim: 'Hold space to charge your cast.',
    wait: 'Waiting for a bite.',
    bite: 'A fish is biting! Press now!',
    fight: 'Hooked! Hold to reel, release when it surges.',
    caught: game.caughtCard ? `Caught a ${game.caughtCard.species.name}!` : 'Caught!',
    daywin: 'Day quota beaten!',
    daylose: 'The sun set before the quota.',
    champion: 'Festival champion!',
  };
  if (lines[game.phase]) statusEl.textContent = lines[game.phase];
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  game.update(dt);
  drawScene(ctx, game);
  if (game.phase === 'title') {
    drawTitle(ctx, game);
  } else {
    drawHud(ctx, game);
    if (game.phase === 'caught') drawCaught(ctx, game);
    if (['daywin', 'daylose', 'champion'].includes(game.phase)) drawDayEnd(ctx, game);
  }
  if (game.overlay === 'shop') drawShop(ctx, game);
  if (game.overlay === 'journal') drawJournal(ctx, game);
  if (game.paused) drawPaused(ctx, game);
  announce();
  debugEl.textContent = JSON.stringify(game.debugState());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- input: keyboard + mouse/touch share pressDown/pressUp ----
let spaceHeld = false;
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    e.preventDefault();
    if (!spaceHeld) { spaceHeld = true; game.sound.ensure(); game.pressDown(); }
  } else if (key === 'b') {
    game.overlay = game.overlay === 'shop' ? null : 'shop';
  } else if (key === 'j') {
    game.overlay = game.overlay === 'journal' ? null : 'journal';
  } else if (key === 'escape') {
    game.overlay = null;
  } else if (key === 'p') {
    game.paused = !game.paused;
  } else if (key === 'm') {
    game.sound.muted = !game.sound.muted;
    game.say(game.sound.muted ? '🔇 Sound off' : '🔊 Sound on', 1.6);
  } else if (key === 'r' && game.phase !== 'title') {
    game.startFestival();
  } else if (game.overlay === 'shop' && ['1', '2', '3'].includes(key)) {
    game.buy(['rod', 'lure', 'line'][Number(key) - 1]);
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    spaceHeld = false;
    game.pressUp();
  }
});
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  game.sound.ensure();
  if (game.overlay) {
    // shop rows are clickable: upper/middle/lower third of the panel buys rod/lure/line
    if (game.overlay === 'shop') {
      const rect = canvas.getBoundingClientRect();
      const y = (e.clientY - rect.top) / rect.height * H;
      const x = (e.clientX - rect.left) / rect.width * W;
      if (x > 240 && x < 1040) {
        if (y > 232 && y < 332) game.buy('rod');
        else if (y > 350 && y < 450) game.buy('lure');
        else if (y > 468 && y < 568) game.buy('line');
      }
    }
    return;
  }
  game.pressDown();
});
window.addEventListener('pointerup', () => game.pressUp());
