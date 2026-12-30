/**
 * Music and sound, all worked out as it plays (no audio files). A song is a few parts written as notes (`d4:2` = D for two
 * eighths, `.` = rest, `d4+a4:4` = both), each played on one of a handful of made-up instruments
 * (`voice`). `*0.6` in a part sets how loud its notes are from there on. A part shorter than the song repeats.
 */
import type { Sound } from './sfx.ts';
import { SONGS, type Inst, type Song } from './songs.ts';

let ctx: AudioContext | null = null;
let music: GainNode;
let sound: GainNode;
let hall: ConvolverNode;
/** where every sound effect goes in: straight on, and a little of it through a small room */
let fx: GainNode;
let noise: AudioBuffer;
const vol = { music: 0.6, sound: 0.7 };
/** everything is turned off: the sound rests altogether */
const mute = () => vol.music <= 0 && vol.sound <= 0;

function echo(c: AudioContext, secs: number, fade: number, wet: number, to: AudioNode): ConvolverNode {
  const n = Math.floor(c.sampleRate * secs);
  const ir = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) {
    const d = ir.getChannelData(k);
    // the echo gets duller as it dies away
    for (let i = 0, y = 0; i < n; i++) {
      y += (Math.random() * 2 - 1 - y) * (0.75 - 0.6 * (i / n));
      d[i] = y * (1 - i / n) ** fade * Math.min(1, i / 400);
    }
  }
  const v = c.createConvolver();
  v.buffer = ir;
  const g = c.createGain();
  g.gain.value = wet;
  v.connect(g).connect(to);
  return v;
}
function up(): AudioContext | null {
  if (ctx) return ctx;
  try {
    // a little more in hand than the least there is, so that a busy moment doesn't tear the music
    ctx = new AudioContext({ latencyHint: 0.05 });
  } catch {
    return null;
  }
  const out = ctx.createDynamicsCompressor();
  out.threshold.value = -14;
  out.ratio.value = 4;
  out.connect(ctx.destination);
  music = ctx.createGain();
  sound = ctx.createGain();
  music.gain.value = vol.music * 0.55;
  sound.gain.value = vol.sound * 0.8;
  music.connect(out);
  sound.connect(out);
  // the music plays in a stone hall, the sounds in a small room
  hall = echo(ctx, 2.3, 3, 0.5, music);
  fx = ctx.createGain();
  fx.gain.value = 1.5;
  fx.connect(sound);
  fx.connect(echo(ctx, 0.7, 4, 0.22, sound));
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}
/** Whether the clock of the sound still moves: a phone can take the speaker away (a call, another app, a headset) and not give it back. */
let clock = -1;
let stuck = 0;
function watch() {
  if (!ctx || document.hidden || mute()) return void (stuck = 0);
  if (ctx.state !== 'running') return void ((stuck = 0), void ctx.resume().catch(() => {}));
  stuck = ctx.currentTime === clock ? stuck + 1 : 0;
  clock = ctx.currentTime;
  if (stuck < 3) return;
  // begin again with a new one, and go on with the song
  stuck = 0;
  const old = ctx;
  if (playing) {
    clearInterval(playing.timer);
    left.set(playing.name, playing.at());
    playing = null;
  }
  ctx = null;
  wave = null;
  plucks.clear();
  void old.close().catch(() => {});
  unlock();
}
if (typeof window !== 'undefined' && typeof document !== 'undefined') window.setInterval(watch, 1000);
/** Browsers only allow sound after a click or a key. */
export function unlock() {
  if (mute()) return;
  const c = up();
  if (c && c.state !== 'running' && !document.hidden) void c.resume().catch(() => {});
  if (want && !playing) start(want);
}
for (const n of ['pointerdown', 'keydown']) if (typeof window !== 'undefined') window.addEventListener(n, unlock, { capture: true });
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend().catch(() => {});
    else if (!mute()) void ctx.resume().catch(() => {});
  });
export function volumes(m: number, s: number) {
  vol.music = m;
  vol.sound = s;
  if (!ctx) return;
  music.gain.setTargetAtTime(m * 0.55, ctx.currentTime, 0.05);
  sound.gain.setTargetAtTime(s * 0.8, ctx.currentTime, 0.05);
  // music nobody hears isn't played at all, and goes on from the same place later
  if (m <= 0) hush(true);
  if (mute()) return void ctx.suspend().catch(() => {});
  if (ctx.state !== 'running' && !document.hidden) void ctx.resume().catch(() => {});
  if (m > 0 && want && !playing) start(want);
}

// ------------------------------------------------------------------ instruments

const SEMI: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function hz(n: string): number {
  const m = /^([a-g])([#b]?)(\d)$/.exec(n);
  if (!m) throw new Error(`bad note ${n}`);
  const k = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  return 440 * 2 ** ((k - 69) / 12);
}
function env(c: AudioContext, t: number, a: number, peak: number, d: number, s: number, end: number, r: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setTargetAtTime(peak * s, t + a, d);
  g.gain.setTargetAtTime(0.0001, end, r);
  return g;
}
/** Worked out once for every 128 samples instead of for each: nobody hears it, and it saves a good part of the work. */
function slow(p: AudioParam) {
  try {
    p.automationRate = 'k-rate';
  } catch {
    /* as it is */
  }
}
function osc(c: AudioContext, type: OscillatorType, f: number, t: number, end: number, det = 0) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.value = f;
  o.detune.value = det;
  slow(o.frequency);
  o.start(t);
  o.stop(end);
  return o;
}
/**
 * Takes a sound's last link out once it is over. Without this its filters are worked out again and again until the browser happens to clean up,
 * which can take minutes: the load grows all the time, and on a phone the music stutters and then stops.
 */
function until(src: AudioScheduledSourceNode, last: AudioNode) {
  src.addEventListener('ended', () => last.disconnect(), { once: true });
}
/** A plucked string, worked out once for every third key and then played faster or slower for the keys between (Karplus and Strong's way). */
const plucks = new Map<string, { buf: AudioBuffer; f: number }>();
function plucked(c: AudioContext, soft: boolean, f: number) {
  const key = Math.round((12 * Math.log2(f / 440)) / 3) * 3;
  const id = `${soft}${key}`;
  let p = plucks.get(id);
  if (!p) {
    const rate = c.sampleRate;
    const n = Math.round(rate / (440 * 2 ** (key / 12)) - 0.5);
    const real = rate / (n + 0.5);
    const len = Math.floor(rate * (soft ? 2.6 : 1.9));
    const buf = c.createBuffer(1, len, rate);
    const d = buf.getChannelData(0);
    // the pluck: a burst of noise, duller for the harp, thinned out by where the finger is
    const burst = new Float32Array(n);
    for (let i = 0, y = 0; i < n; i++) burst[i] = y += (Math.random() * 2 - 1 - y) * (soft ? 0.28 : 0.6);
    const mean = burst.reduce((a, b) => a + b, 0) / n;
    const at = Math.max(1, Math.floor(n * (soft ? 0.4 : 0.17)));
    for (let i = 0; i < n; i++) d[i] = burst[i] - (i >= at ? burst[i - at] : mean);
    const keep = 0.001 ** (1 / (real * (soft ? 3.4 : 2)));
    let top = 0;
    for (let i = n; i < len; i++) d[i] = keep * 0.5 * (d[i - n] + (i > n ? d[i - n - 1] : 0));
    for (let i = 0; i < len; i++) top = Math.max(top, Math.abs(d[i]));
    const tail = rate * 0.1;
    for (let i = 0; i < len; i++) d[i] *= Math.min(1, (len - i) / tail) / top;
    plucks.set(id, (p = { buf, f: real }));
  }
  const b = c.createBufferSource();
  b.buffer = p.buf;
  b.playbackRate.value = f / p.f;
  return b;
}
/** How each instrument stands in the hall: left or right, and how much of it echoes. */
const PLACE: Record<Inst, [pan: number, wet: number]> = {
  lute: [-0.25, 0.3],
  harp: [0.35, 0.55],
  strings: [0.05, 0.6],
  viol: [-0.3, 0.55],
  choir: [0, 0.8],
  flute: [0.2, 0.55],
  horn: [0.15, 0.6],
  bass: [0, 0.1],
  bell: [0.4, 0.8],
  drum: [0, 0.28],
  trumpet: [-0.12, 0.5],
  reed: [0.22, 0.4],
};
/** One part's way in: its body (what colors every note alike), then its place in the hall. */
function seat(c: AudioContext, inst: Inst, vol: number, dry: GainNode, wet: GainNode): GainNode {
  const way = c.createGain();
  const out = c.createGain();
  out.gain.value = vol;
  const filter = (type: BiquadFilterType, f: number, q: number, db = 0) => {
    const b = c.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    b.gain.value = db;
    return b;
  };
  if (inst === 'choir')
    // a sung "ah"
    for (const [f, q, v] of [
      [640, 5, 1],
      [1080, 8, 0.7],
      [2600, 9, 0.22],
      [260, 1, 0.35],
    ]) {
      const g = c.createGain();
      g.gain.value = v;
      way
        .connect(filter('bandpass', f, q))
        .connect(g)
        .connect(out);
    }
  else if (inst === 'viol')
    way
      .connect(filter('peaking', 480, 1.4, 5))
      .connect(filter('peaking', 1150, 1.6, -4))
      .connect(filter('lowpass', 4200, 0.5))
      .connect(out);
  else way.connect(out);
  const pan = c.createStereoPanner();
  pan.pan.value = PLACE[inst][0];
  out.connect(pan).connect(dry);
  const w = c.createGain();
  w.gain.value = PLACE[inst][1];
  out.connect(w).connect(wet);
  return way;
}
/** A slow shake of the pitch that comes in once the note stands. */
function shake(c: AudioContext, on: OscillatorNode[], f: number, t: number, end: number, rate: number, depth: number) {
  const lfo = osc(c, 'sine', rate, t, end);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.setValueAtTime(0, t + 0.15);
  g.gain.linearRampToValueAtTime(f * depth, t + 0.6);
  lfo.connect(g);
  for (const o of on) g.connect(o.frequency);
}
let wave: PeriodicWave | null = null;
function pulse(c: AudioContext) {
  if (wave) return wave;
  const n = 24,
    im = new Float32Array(n),
    re = new Float32Array(n);
  for (let i = 1; i < n; i++) im[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * 0.25);
  return (wave = c.createPeriodicWave(re, im));
}
function voice(c: AudioContext, inst: Inst, f: number, t: number, len: number, v: number, to: GainNode) {
  const low = c.createBiquadFilter();
  low.type = 'lowpass';
  slow(low.frequency);
  switch (inst) {
    case 'lute':
    case 'harp': {
      const soft = inst === 'harp';
      const b = plucked(c, soft, f);
      const end = t + len + (soft ? 1.4 : 0.5);
      const g = c.createGain();
      g.gain.setValueAtTime((soft ? 0.42 : 0.4) * v, t);
      g.gain.setTargetAtTime(0.0001, t + len + (soft ? 0.5 : 0.08), soft ? 0.25 : 0.12);
      // struck softly, a string is duller too
      low.frequency.value = (soft ? 2600 : 3800) * (0.4 + 0.8 * v);
      b.connect(low).connect(g).connect(to);
      b.start(t);
      b.stop(end);
      until(b, g);
      return;
    }
    case 'strings': {
      const end = t + len + 0.9;
      low.frequency.value = Math.min(3600, 700 + f * 2.2);
      const g = env(c, t, Math.min(0.24, len * 0.35), 0.11 * v, 0.6, 0.85, t + len, 0.2);
      const on = [-9, 1, 8].map((d) => osc(c, 'sawtooth', f, t, end, d));
      for (const o of on) o.connect(low);
      low.connect(g).connect(to);
      until(on[0], g);
      return;
    }
    case 'viol': {
      const end = t + len + 0.5;
      // the bow bites, then the tone opens
      low.frequency.setValueAtTime(f * 2.5 + 300, t);
      low.frequency.linearRampToValueAtTime(f * 5 + 900, t + 0.12);
      low.frequency.setTargetAtTime(f * 3.4 + 600, t + 0.12, 0.4);
      const g = env(c, t, Math.min(0.09, len * 0.3), 0.17 * v, 0.5, 0.85, t + len * 0.96, 0.09);
      const on = [osc(c, 'sawtooth', f, t, end), osc(c, 'sawtooth', f, t, end, 5)];
      if (len > 0.35) shake(c, on, f, t, end, 5.6, 0.007);
      for (const o of on) o.connect(low);
      low.connect(g).connect(to);
      until(on[0], g);
      return;
    }
    case 'choir': {
      const end = t + len + 1.3;
      const g = env(c, t, Math.min(0.4, len * 0.4), 0.3 * v, 0.8, 0.9, t + len, 0.28);
      const on = [-13, -3, 11].map((d) => osc(c, 'sawtooth', f, t, end, d));
      shake(c, on, f, t, end, 4.6, 0.004);
      for (const o of on) o.connect(g);
      g.connect(to);
      until(on[0], g);
      return;
    }
    case 'flute': {
      const end = t + len + 0.35;
      const g = env(c, t, 0.05, 0.24 * v, 0.3, 0.8, t + len * 0.94, 0.07);
      const o = osc(c, 'triangle', f, t, end);
      if (len > 0.3) shake(c, [o], f, t, end, 5.1, 0.006);
      o.connect(g);
      // breath: more of it as the note begins
      const b = c.createBufferSource();
      b.buffer = noise;
      b.loop = true;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f * 2;
      bp.Q.value = 3;
      const bg = c.createGain();
      bg.gain.setValueAtTime(0.22, t);
      bg.gain.setTargetAtTime(0.06, t + 0.03, 0.05);
      b.connect(bp).connect(bg).connect(g);
      b.start(t, Math.random() * 0.8);
      b.stop(end);
      g.connect(to);
      until(b, g);
      return;
    }
    case 'horn': {
      const end = t + len + 0.6;
      low.frequency.setValueAtTime(f * 1.4, t);
      low.frequency.linearRampToValueAtTime(f * (2.6 + 1.8 * v), t + 0.09);
      low.frequency.setTargetAtTime(f * 2.6, t + 0.1, 0.3);
      const g = env(c, t, 0.045, 0.2 * v, 0.35, 0.75, t + len * 0.94, 0.1);
      for (const d of [-5, 5]) osc(c, 'sawtooth', f, t, end, d).connect(low);
      const o = osc(c, 'sine', f, t, end);
      o.connect(low);
      low.connect(g).connect(to);
      until(o, g);
      return;
    }
    case 'trumpet': {
      const end = t + len + 0.4;
      low.frequency.setValueAtTime(f * 2, t);
      low.frequency.linearRampToValueAtTime(f * (4.2 + 2.4 * v), t + 0.05);
      low.frequency.setTargetAtTime(f * 3.6, t + 0.06, 0.2);
      const g = env(c, t, 0.022, 0.24 * v, 0.25, 0.72, t + len * 0.9, 0.07);
      const on = [osc(c, 'sawtooth', f, t, end, -4), osc(c, 'sawtooth', f, t, end, 4)];
      if (len > 0.5) shake(c, on, f, t, end, 5.4, 0.005);
      for (const o of on) o.connect(low);
      low.connect(g).connect(to);
      until(on[0], g);
      return;
    }
    // a narrow, hollow tone, a greeting from small machines with two buttons
    case 'reed': {
      const end = t + len + 0.3;
      const o = c.createOscillator();
      o.setPeriodicWave(pulse(c));
      slow(o.frequency);
      o.frequency.value = f;
      o.start(t);
      o.stop(end);
      if (len > 0.3) shake(c, [o], f, t, end, 5.8, 0.006);
      low.frequency.value = 3400;
      const g = env(c, t, 0.012, 0.36 * v, 0.2, 0.7, t + len * 0.9, 0.05);
      o.connect(low).connect(g).connect(to);
      until(o, g);
      return;
    }
    case 'bass': {
      const end = t + len + 0.3;
      low.frequency.setValueAtTime(900, t);
      low.frequency.setTargetAtTime(420, t, 0.08);
      const g = env(c, t, 0.012, 0.21 * v, 0.35, 0.5, t + len * 0.9, 0.07);
      const o = osc(c, 'triangle', f, t, end);
      o.connect(low);
      osc(c, 'sawtooth', f, t, end, 4).connect(low);
      low.connect(g).connect(to);
      until(o, g);
      return;
    }
    case 'bell': {
      // a church bell: a hum an octave down, a minor third in it, and the high ones dying first
      for (const [k, q, d] of [
        [0.5, 0.35, 1.5],
        [1, 1, 1.1],
        [1.19, 0.4, 0.8],
        [1.5, 0.25, 0.6],
        [2, 0.5, 0.5],
        [2.74, 0.25, 0.3],
        [4.1, 0.14, 0.15],
      ]) {
        const g = c.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.13 * v * q, t + 0.004);
        g.gain.setTargetAtTime(0, t + 0.004, d);
        const o = osc(c, 'sine', f * k, t, t + d * 5);
        o.connect(g).connect(to);
        until(o, g);
      }
      return;
    }
    case 'drum':
      return;
  }
}
function drum(c: AudioContext, k: string, t: number, v: number, to: AudioNode) {
  const skin = (f: number, peak: number, len: number) => {
    const g = c.createGain();
    const o = osc(c, 'sine', f, t, t + len + 0.02);
    o.frequency.setValueAtTime(f * 1.5, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.09);
    g.gain.setValueAtTime(peak * v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(to);
    until(o, g);
  };
  const rattle = (type: BiquadFilterType, f: number, peak: number, len: number) => {
    const g = c.createGain();
    const b = c.createBufferSource();
    b.buffer = noise;
    b.loop = true;
    const p = c.createBiquadFilter();
    p.type = type;
    p.frequency.value = f;
    p.Q.value = 0.8;
    g.gain.setValueAtTime(peak * v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    b.connect(p).connect(g).connect(to);
    b.start(t, Math.random() * 0.8);
    b.stop(t + len);
    until(b, g);
  };
  // k and t: a big skin drum and a smaller one, each with the knock of the stick; s: a field drum; h: a shaker; c: a cymbal
  if (k === 'k') (skin(72, 0.75, 0.5), rattle('lowpass', 900, 0.22, 0.04));
  else if (k === 't') (skin(125, 0.5, 0.3), rattle('bandpass', 1100, 0.14, 0.03));
  else if (k === 's') (skin(190, 0.2, 0.1), rattle('bandpass', 2100, 0.34, 0.17));
  else if (k === 'c') rattle('highpass', 5200, 0.15, 1.6);
  else rattle('highpass', 7000, 0.09, 0.06);
}

// ------------------------------------------------------------------ playing songs

interface Note {
  at: number;
  len: number;
  what: string[];
  /** how loud, 1 = as the part is */
  v: number;
}
export function parse(s: string): { notes: Note[]; len: number } {
  let at = 0;
  let v = 1;
  const notes: Note[] = [];
  for (const w of s.split(/[\s|]+/).filter(Boolean)) {
    if (w[0] === '*') {
      v = Number(w.slice(1));
      if (!(v > 0)) throw new Error(`bad loudness ${w}`);
      continue;
    }
    const [n, l] = w.split(':');
    const len = Number(l ?? 1);
    if (!(len > 0)) throw new Error(`bad length ${w}`);
    if (n !== '.') notes.push({ at, len, what: n.split('+'), v });
    at += len;
  }
  return { notes, len: at };
}
let want: string | null = null;
let playing: { name: string; gains: GainNode[]; timer: number; at: () => number } | null = null;
/** where a song was left, in steps: the music of a side's turn goes on instead of starting over each time */
const left = new Map<string, number>();
let waiting = false;

function start(name: string) {
  const c = ctx;
  const song: Song | undefined = SONGS[name];
  if (vol.music <= 0) return;
  if (!c || !song || c.state !== 'running') {
    if (c && song && !waiting) {
      waiting = true;
      setTimeout(() => ((waiting = false), want && !playing && start(want)), 250);
    }
    return;
  }
  const gains = [music, hall].map((to) => {
    const g = c.createGain();
    g.gain.value = song.vol ?? 1;
    g.connect(to);
    return g;
  });
  const parts = song.parts.map((p) => ({ ...p, ...parse(p.notes), seat: seat(c, p.inst, p.vol ?? 1, gains[0], gains[1]) }));
  const total = Math.max(...parts.map((p) => p.len));
  const step = 60 / song.bpm / 2;
  const bar0 = c.currentTime + 0.08;
  // each part repeats to fill the length of the longest one
  const from = song.once ? 0 : (left.get(name) ?? 0) % total;
  const queue = parts.map((p) => {
    const k = p.notes.findIndex((n) => n.at >= from % p.len);
    return Math.max(0, k);
  });
  const turn = parts.map((p) => Math.floor(from / p.len) + (p.notes.length && !p.notes.some((n) => n.at >= from % p.len) ? 1 : 0));
  const pump = () => {
    if (!ctx || ctx.state !== 'running') return;
    const ahead = c.currentTime + 1.2; // far enough that a scene being built doesn't leave a hole
    parts.forEach((p, k) => {
      for (;;) {
        if (!p.notes.length) return;
        const n = p.notes[queue[k]];
        const t = bar0 + (turn[k] * p.len + n.at - from) * step;
        if (t > ahead) return;
        if (song.once && turn[k] * p.len + n.at >= total) return;
        if (t > c.currentTime - 0.05) {
          // nobody plays quite evenly
          const at = Math.max(c.currentTime, t + Math.random() * (p.inst === 'drum' ? 0.004 : 0.012));
          const v = n.v * (0.92 + Math.random() * 0.16);
          for (const w of n.what) {
            if (p.inst === 'drum') drum(c, w, at, v, p.seat);
            else voice(c, p.inst, hz(w), at, n.len * step, v / Math.sqrt(n.what.length), p.seat);
          }
        }
        queue[k]++;
        if (queue[k] >= p.notes.length) ((queue[k] = 0), turn[k]++);
      }
    });
  };
  pump();
  playing = { name, gains, timer: window.setInterval(pump, 120), at: () => Math.max(0, Math.floor((from + (c.currentTime - bar0) / step) / 8) * 8) };
}
export function playMusic(name: string | null) {
  if (want === name) return;
  want = name;
  hush();
  if (name && ctx) setTimeout(() => want === name && !playing && start(name), 380);
}
/** the song that plays fades out */
function hush(stay = false) {
  if (playing && ctx) {
    const p = playing;
    clearInterval(p.timer);
    left.set(p.name, stay || SONGS[p.name]?.keep ? p.at() : 0);
    for (const g of p.gains) g.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    setTimeout(() => p.gains.forEach((g) => g.disconnect()), 1600);
    playing = null;
  }
}
export const nowPlaying = () => want;

// ------------------------------------------------------------------ sounds

function tone(type: OscillatorType, f0: number, f1: number, len: number, v: number, at = 0) {
  const c = ctx!;
  const t = c.currentTime + at;
  const o = osc(c, type, f0, t, t + len);
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(0.012, len * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g).connect(fx);
  until(o, g);
}
function hiss(kind: BiquadFilterType, f0: number, f1: number, len: number, v: number, at = 0, q = 0.9) {
  const c = ctx!;
  const t = c.currentTime + at;
  const b = c.createBufferSource();
  b.buffer = noise;
  b.loop = true;
  const p = c.createBiquadFilter();
  p.type = kind;
  p.Q.value = q;
  p.frequency.setValueAtTime(f0, t);
  p.frequency.exponentialRampToValueAtTime(f1, t + len);
  const g = c.createGain();
  // a narrow band lets little of the noise through: make up for it, so that `v` is about as loud whatever the band
  if (kind === 'bandpass') v *= Math.sqrt((c.sampleRate * q) / (3.2 * Math.sqrt(f0 * f1)));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(0.02, len * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  b.connect(p).connect(g).connect(fx);
  b.start(t, Math.random() * 0.5);
  b.stop(t + len);
  until(b, g);
}
const chord = (fs: number[], gap = 0.07, len = 0.5, v = 0.13) =>
  fs.forEach((f, i) => (tone('triangle', f, f, len, v, i * gap), tone('sine', f * 2, f * 2, len * 0.6, v * 0.3, i * gap)));
/** Struck metal: tones that don't belong together, the high ones gone first. */
const clang = (f: number, len: number, v: number, at = 0) =>
  [
    [1, 1],
    [1.51, 0.6],
    [2.32, 0.5],
    [3.37, 0.3],
    [4.73, 0.2],
  ].forEach(([k, q]) => tone('sine', f * k, f * k * 0.995, len / Math.sqrt(k), v * q, at));
/** A plucked string of its own, for the menus. */
const pluck = (f: number, v: number, at = 0) => {
  const t = ctx!.currentTime + at;
  const b = plucked(ctx!, false, f);
  const g = ctx!.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.setTargetAtTime(0, t + 0.12, 0.09);
  b.connect(g).connect(fx);
  b.start(t);
  b.stop(t + 0.8);
  until(b, g);
};
/** A little higher or lower each time, so that a sound heard often doesn't tire. */
const near = (f: number, by = 0.06) => f * (1 + (Math.random() * 2 - 1) * by);

const SFX: Record<Sound, () => unknown> = {
  tap: () => (hiss('bandpass', near(2400), 1800, 0.02, 0.07, 0, 2), tone('triangle', 880, 820, 0.045, 0.1)),
  pick: () => (pluck(587, 0.2), pluck(880, 0.2, 0.055)),
  back: () => (pluck(587, 0.16), pluck(440, 0.17, 0.055)),
  // many feet, all of them at the same time
  march: () => {
    for (let k = 0; k < 4; k++) (hiss('lowpass', near(420, 0.1), 160, 0.12, 0.2, k * 0.3, 0.8), tone('sine', near(74, 0.05), 44, 0.12, 0.2, k * 0.3));
  },
  // five quick notes on a small pipe, with a little breath in them
  pipe: () =>
    [784, 988, 1175, 988, 1318].forEach((f, k) => {
      tone('triangle', f * 1.02, f, k === 4 ? 0.34 : 0.12, 0.13, k * 0.11);
      hiss('bandpass', f * 2, f * 2, 0.05, 0.05, k * 0.11, 4);
    }),
  // a throat full of gravel, and one bark at the end of it
  growl: () => {
    tone('sawtooth', 92, 74, 0.26, 0.12);
    hiss('bandpass', 320, 240, 0.24, 0.12, 0, 3);
    tone('sawtooth', 330, 150, 0.1, 0.16, 0.27);
    hiss('bandpass', 900, 420, 0.09, 0.2, 0.27, 2);
  },
  // twice, the second time in case somebody didn't understand the first
  honk: () => {
    for (const at of [0, 0.24]) {
      tone('sawtooth', 430, 610, 0.07, 0.1, at);
      tone('square', 610, 395, 0.14, 0.1, at + 0.06);
      hiss('bandpass', 1300, 800, 0.16, 0.07, at + 0.03, 4);
    }
  },
  warn: () => (tone('triangle', 156, 140, 0.09, 0.2), tone('triangle', 147, 131, 0.13, 0.2, 0.09)),
  // a church bell from not far away: a hum an octave down, a minor third in it, and the high ones dying first
  bell: () => {
    for (const at of [0, 1.5]) {
      for (const [k, q, d] of [
        [0.5, 0.35, 4],
        [1, 1, 3.2],
        [1.19, 0.4, 2.2],
        [1.5, 0.25, 1.7],
        [2, 0.5, 1.4],
        [2.74, 0.25, 0.8],
        [4.1, 0.14, 0.4],
      ])
        tone('sine', 294 * k!, 294 * k!, d!, 0.16 * q!, at);
      hiss('bandpass', 2400, 1200, 0.04, 0.12, at, 2);
    }
  },
  open: () => (hiss('bandpass', near(1100), 3600, 0.16, 0.15, 0, 1.2), hiss('bandpass', 3000, 1300, 0.1, 0.08, 0.13, 1.2)),
  step: () => (hiss('bandpass', near(520, 0.25), 260, 0.06, 0.14), tone('sine', near(95, 0.1), 60, 0.05, 0.09)),
  hoof: () => {
    for (const k of [0, 0.07]) (hiss('bandpass', near(700, 0.2), 320, 0.05, 0.16, k, 1.6), tone('sine', near(130, 0.1), 70, 0.05, 0.13, k));
  },
  swing: () => (hiss('bandpass', near(800), 2900, 0.11, 0.22, 0, 1.8), hiss('bandpass', 2900, 1200, 0.08, 0.1, 0.09, 1.8)),
  hit: () => (hiss('lowpass', near(3800), 260, 0.15, 0.8), tone('sine', near(180), 52, 0.18, 0.5), clang(near(1150, 0.1), 0.16, 0.045)),
  crit: () => (hiss('lowpass', 5200, 180, 0.32, 1), tone('sine', 150, 34, 0.42, 0.8), clang(980, 0.5, 0.1), hiss('bandpass', 2600, 700, 0.3, 0.16, 0.05)),
  miss: () => hiss('bandpass', near(2000), 650, 0.18, 0.14, 0, 2.4),
  block: () => (clang(near(1250, 0.05), 0.42, 0.13), clang(near(2050, 0.05), 0.22, 0.06, 0.012), hiss('highpass', 5200, 3200, 0.04, 0.12)),
  fall: () => (
    tone('triangle', 294, 73, 0.5, 0.18),
    tone('sine', 88, 36, 0.3, 0.45, 0.3),
    hiss('lowpass', 900, 130, 0.32, 0.28, 0.3),
    clang(840, 0.3, 0.025, 0.34)
  ),
  fire: () => {
    hiss('lowpass', 400, 2600, 0.18, 0.36);
    hiss('lowpass', 2300, 160, 0.65, 0.36, 0.12);
    tone('sine', 110, 45, 0.4, 0.3, 0.08);
    for (let i = 0; i < 6; i++) hiss('highpass', 3000, 2500, 0.02, 0.12, 0.2 + Math.random() * 0.4);
  },
  bolt: () => {
    for (let i = 0; i < 4; i++) hiss('highpass', near(4600, 0.3), 1200, 0.05, 0.42, i * 0.035);
    hiss('lowpass', 1700, 60, 0.95, 0.55, 0.1);
    tone('sine', 82, 30, 0.6, 0.4, 0.1);
  },
  ice: () => {
    for (const [i, f] of [2093, 2637, 3136, 3951, 3322].entries()) tone('sine', near(f, 0.02), f * 0.98, 0.3, 0.06, i * 0.04);
    hiss('highpass', 5200, 3800, 0.2, 0.12, 0.06);
    hiss('bandpass', 2600, 1100, 0.09, 0.2, 0.2, 1.5);
  },
  light: () => (chord([880, 1109, 1319, 1760], 0.045, 0.6, 0.075), hiss('highpass', 6000, 8000, 0.5, 0.025, 0.05)),
  dark: () => (
    tone('sawtooth', 147, 58, 0.65, 0.1),
    tone('sine', 156, 55, 0.75, 0.28),
    tone('sine', 208, 73, 0.75, 0.16),
    hiss('bandpass', 260, 900, 0.55, 0.12, 0, 4)
  ),
  heal: () => chord([587, 740, 880, 1175, 1480], 0.065, 0.5, 0.075),
  loose: () => (tone('triangle', near(210), 96, 0.14, 0.24), hiss('highpass', 3400, 1100, 0.05, 0.2), hiss('bandpass', 1500, 3000, 0.2, 0.14, 0.03, 2.2)),
  arrow: () => (hiss('bandpass', near(1500), 420, 0.07, 0.36, 0, 1.6), tone('sine', near(240), 95, 0.08, 0.26)),
  level: () => (chord([587, 740, 880, 1175], 0.09, 0.45, 0.11), [1175, 1480, 1760].forEach((f) => tone('triangle', f, f, 0.9, 0.06, 0.38))),
  exp: () => tone('triangle', near(1318, 0.01), 1318, 0.04, 0.05),
  gold: () => (clang(1760, 0.16, 0.06), clang(2349, 0.34, 0.06, 0.07)),
  chest: () => (hiss('bandpass', 700, 300, 0.16, 0.3, 0, 3), tone('sine', 120, 70, 0.16, 0.3), chord([587, 740, 880, 1175], 0.07, 0.4, 0.08)),
  door: () => (hiss('bandpass', 500, 210, 0.42, 0.3, 0, 5), tone('sine', 100, 44, 0.24, 0.5, 0.36), hiss('lowpass', 900, 120, 0.2, 0.36, 0.36)),
  // a voice without words: short, soft, never the same twice
  talk: () => tone('triangle', near(330, 0.12), near(300, 0.12), 0.034, 0.045),
  join: () => {
    for (const [f, at, len] of [
      [147, 0, 0.22],
      [220, 0.15, 0.5],
    ])
      (tone('triangle', f, f, len, 0.24, at), tone('sawtooth', f, f, len, 0.045, at));
  },
  wash: () => {
    hiss('lowpass', 300, 1500, 0.5, 0.3);
    hiss('bandpass', 900, 380, 0.9, 0.22, 0.35);
    hiss('highpass', 2600, 4200, 0.5, 0.06, 0.55);
  },
  burn: () => {
    hiss('lowpass', 400, 2600, 0.18, 0.36);
    hiss('lowpass', 2300, 160, 0.65, 0.36, 0.12);
    tone('sine', 110, 45, 0.4, 0.3, 0.08);
    for (let i = 0; i < 6; i++) hiss('highpass', 3000, 2500, 0.02, 0.12, 0.2 + Math.random() * 0.4);
  },
  wing: () => (hiss('bandpass', near(260), 620, 0.13, 0.3, 0, 1.4), hiss('bandpass', 560, 200, 0.13, 0.2, 0.11, 1.4)),
  leap: () => (hiss('bandpass', 420, 1900, 0.24, 0.2, 0, 1.5), tone('sine', 150, 300, 0.12, 0.09)),
  land: () => (tone('sine', near(92), 34, 0.32, 0.62), hiss('lowpass', 800, 110, 0.24, 0.38), hiss('bandpass', 1800, 700, 0.3, 0.05, 0.05)),
  flash: () => (tone('sine', 1760, 3520, 0.16, 0.08), tone('triangle', 2637, 2637, 0.3, 0.05, 0.05), hiss('highpass', 7000, 9000, 0.25, 0.06)),
  charge: () => (tone('sine', 147, 440, 0.75, 0.15), tone('triangle', 220, 663, 0.75, 0.06), hiss('bandpass', 300, 1800, 0.75, 0.12, 0, 3)),
  turn: () => (
    tone('triangle', 147, 147, 0.5, 0.2),
    tone('triangle', 220, 220, 0.6, 0.14, 0.1),
    hiss('lowpass', 420, 90, 0.4, 0.4),
    clang(587, 0.7, 0.03, 0.1)
  ),
};
export function sfx(name: Sound) {
  if (!ctx || ctx.state !== 'running' || vol.sound <= 0) return;
  SFX[name]?.();
}
/** a song worked out at once instead of played, to measure and compare (tools/hear.ts) */
export async function render(name: string, secs: number, only?: number): Promise<AudioBuffer> {
  const song = SONGS[name]!,
    c = new OfflineAudioContext(2, Math.round(secs * 22050), 22050) as unknown as AudioContext,
    had = noise;
  noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  plucks.clear();
  wave = null;
  const out = c.createGain();
  out.gain.value = song.vol ?? 1;
  out.connect(c.destination);
  const wet = c.createGain();
  wet.gain.value = song.vol ?? 1;
  wet.connect(echo(c, 2.3, 3, 0.5, c.destination));
  const step = 60 / song.bpm / 2,
    parts = song.parts.map((p) => ({ ...p, ...parse(p.notes) }));
  parts.forEach((p, k) => {
    if (only !== undefined && only !== k) return;
    const s = seat(c, p.inst, p.vol ?? 1, out, wet);
    for (let turn = 0; turn * p.len * step < secs && (!song.once || !turn); turn++)
      for (const n of p.notes) {
        const t = (turn * p.len + n.at) * step + 0.02;
        if (t > secs) break;
        for (const w of n.what)
          if (p.inst === 'drum') drum(c, w, t, n.v, s);
          else voice(c, p.inst, hz(w), t, n.len * step, n.v / Math.sqrt(n.what.length), s);
      }
  });
  const b = await (c as unknown as OfflineAudioContext).startRendering();
  noise = had;
  plucks.clear();
  wave = null;
  return b;
}
