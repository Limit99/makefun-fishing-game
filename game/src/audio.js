// Tiny WebAudio synth: no audio files, everything is oscillators and noise.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      const p = this.ctx.resume();
      if (p && p.catch) p.catch(() => {});
    }
    return this.ctx;
  }
  tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  noise(dur, gain = 0.08, freq = 900, delay = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t0);
  }
  cast() { this.noise(0.35, 0.06, 1600); this.tone(520, 0.3, 'sine', 0.04, 980); }
  splash(big = false) { this.noise(big ? 0.5 : 0.28, big ? 0.16 : 0.09, big ? 500 : 800); }
  nibble() { this.tone(880, 0.07, 'triangle', 0.05); }
  bite() { this.tone(1320, 0.12, 'square', 0.06); this.tone(1760, 0.16, 'square', 0.06, null, 0.09); }
  hook() { this.tone(300, 0.18, 'sawtooth', 0.07, 720); this.splash(true); }
  reelTick() { this.tone(1900, 0.03, 'square', 0.025); }
  strain() { this.tone(140, 0.2, 'sawtooth', 0.05, 110); }
  snap() { this.noise(0.12, 0.14, 2600); this.tone(900, 0.25, 'sawtooth', 0.07, 180); }
  escape() { this.tone(600, 0.4, 'triangle', 0.08, 220); this.splash(true); }
  coin() { this.tone(1568, 0.09, 'square', 0.05); this.tone(2093, 0.18, 'square', 0.05, null, 0.07); }
  buy() { this.coin(); this.tone(1046, 0.2, 'triangle', 0.08, null, 0.12); }
  denied() { this.tone(220, 0.18, 'square', 0.06, 180); }
  catchJingle(rarity = 1) {
    const base = [523, 659, 784, 1046, 1318];
    const notes = rarity >= 4 ? [...base, 1568, 2093] : base.slice(0, 3 + Math.min(2, rarity));
    notes.forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.1, null, i * 0.09));
  }
  fanfare() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      this.tone(f, 0.34, 'triangle', 0.11, null, i * 0.14));
  }
  lose() { [392, 349, 311, 262].forEach((f, i) => this.tone(f, 0.35, 'triangle', 0.09, null, i * 0.18)); }
}
