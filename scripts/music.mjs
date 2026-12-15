// Original background music, synthesised from code: no samples, no model, no
// third-party audio. Every note is generated here from a seed, so the result is
// the user's own work and safe for commercial use on any platform (no Content ID
// match is possible against a library). Built for a bed under narration: a
// steady groove, a clear lift at the story's turn, a ring-out at the end.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export const SR = 44100;

const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
};

// Each mood: tempo, scale, chord progression (scale degrees, one chord a bar),
// the lead and rhythm instruments, and the scale used after the turn.
export const MOODS = {
  playful: { bpm: 104, scale: 'major', prog: [0, 4, 5, 3], lead: 'marimba', arp: 'pluck', drums: 'light', after: 'major', root: 60 },
  curious: { bpm: 96, scale: 'dorian', prog: [0, 3, 0, 6], lead: 'bell', arp: 'pluck', drums: 'shaker', after: 'major', root: 57 },
  tense: { bpm: 86, scale: 'minor', prog: [0, 5, 2, 6], lead: 'bell', arp: 'pulse', drums: 'tick', after: 'major', root: 55 },
  warm: { bpm: 88, scale: 'major', prog: [0, 2, 3, 4], lead: 'epiano', arp: 'epiano', drums: 'soft', after: 'major', root: 58 },
};

export const NOTE_NAMES = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };

// mulberry32: small, fast, seeded.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// The note plan: pure data, no audio. Tested on its own.
// Returns { bpm, beat, bar, bars, events: [{ t, dur, midi, vel, inst, pan }] }.
export function plan({ mood = 'curious', seconds = 30, bpm, seed = 1, turn = null, key = null } = {}) {
  const m = MOODS[mood];
  if (!m) throw new Error(`unknown mood "${mood}"; use ${Object.keys(MOODS).join(', ')}`);
  const S = Number(seconds);
  if (!(S >= 4 && S <= 600)) throw new Error('seconds must be between 4 and 600');
  const tempo = Number(bpm || m.bpm);
  if (!(tempo >= 50 && tempo <= 180)) throw new Error('bpm must be between 50 and 180');
  let root = m.root;
  if (key != null) {
    const k = NOTE_NAMES[String(key)];
    if (k == null) throw new Error(`unknown key "${key}"`);
    root = 48 + k + (48 + k < 54 ? 12 : 0);
  }
  const turnAt = turn == null ? null : Number(turn);
  if (turnAt != null && !(turnAt > 0 && turnAt < S)) throw new Error('turn must be inside the track');
  const r = rng(seed);
  const beat = 60 / tempo;
  const bar = beat * 4;
  const tail = Math.min(2.5, bar);
  const last = S - tail; // no new notes after this; the reverb rings out
  const bars = Math.ceil(last / bar);
  const events = [];
  const add = (e) => { if (e.t < last && e.t >= 0) events.push(e); };

  // A two-bar motif in scale steps, repeated as A A' A B so the ear hears a tune.
  const motif = (len) => {
    const out = [];
    let step = 2 + Math.floor(r() * 3);
    for (let i = 0; i < len; i++) {
      const strong = i % 4 === 0;
      if (!strong && r() < 0.42) { out.push(null); continue; }
      step += Math.round((r() - 0.5) * 3);
      step = Math.max(0, Math.min(9, step));
      out.push(step);
    }
    return out;
  };
  const A = motif(16);
  const B = motif(16);
  const vary = (arr) => arr.map((s) => (s == null || r() < 0.8 ? s : Math.max(0, Math.min(9, s + (r() < 0.5 ? -1 : 1)))));
  const A2 = vary(A);

  const quietUntil = turnAt != null ? turnAt - beat : null; // a breath before the turn
  for (let b = 0; b < bars; b++) {
    const t0 = b * bar;
    const afterTurn = turnAt != null && t0 >= turnAt - 1e-6;
    const scale = SCALES[afterTurn ? m.after : m.scale];
    const degree = m.prog[b % m.prog.length];
    const chordAt = (i) => {
      const d = degree + i;
      return root + scale[d % 7] + 12 * Math.floor(d / 7);
    };
    const chord = [chordAt(0), chordAt(2), chordAt(4)];
    const intro = b === 0;
    const energy = intro ? 0.4 : afterTurn ? 1 : 0.75;

    // Bass: root on 1, fifth or octave pickups.
    if (!intro) {
      add({ t: t0, dur: beat * 1.6, midi: chord[0] - 24, vel: 0.9, inst: 'bass', pan: 0 });
      add({ t: t0 + beat * 2, dur: beat * 0.9, midi: chord[0] - 24, vel: 0.7, inst: 'bass', pan: 0 });
      add({ t: t0 + beat * 3, dur: beat * 0.9, midi: (r() < 0.5 ? chord[2] : chord[0] + 12) - 24, vel: 0.65, inst: 'bass', pan: 0 });
    }
    // Pad: the chord, quiet, the whole bar.
    for (const n of chord) add({ t: t0, dur: bar, midi: n - 12, vel: 0.22 * (intro ? 1.3 : 1), inst: 'pad', pan: 0 });
    // Arp: chord tones in eighths, up an octave.
    const pattern = [0, 1, 2, 1, 0, 2, 1, 2];
    for (let i = 0; i < 8; i++) {
      add({ t: t0 + i * beat / 2, dur: beat * 0.9, midi: chord[pattern[i]] + 12, vel: (i % 2 ? 0.45 : 0.6) * energy, inst: m.arp, pan: i % 2 ? 0.35 : -0.35 });
    }
    // Lead: the motif, from bar 2, an octave up after the turn.
    if (b >= 1) {
      const phrase = [A, A2, A, B][Math.floor((b - 1) / 2) % 4];
      const half = (b - 1) % 2;
      const lift = afterTurn ? 12 : 0;
      for (let i = 0; i < 8; i++) {
        const s = phrase[half * 8 + i];
        if (s == null) continue;
        const t = t0 + i * beat / 2;
        if (quietUntil != null && t >= quietUntil && t < turnAt) continue;
        const pent = [0, 1, 2, 4, 5]; // pentatonic subset of the scale steps
        const d = degree + pent[s % 5] + 7 * Math.floor(s / 5);
        const midi = root + 12 + scale[d % 7] + 12 * Math.floor(d / 7) + lift;
        add({ t, dur: beat * (r() < 0.3 ? 1 : 0.5), midi, vel: 0.55 + r() * 0.2, inst: m.lead, pan: 0.15 });
      }
    }
    // Drums.
    if (!intro) {
      for (let i = 0; i < 8; i++) {
        const t = t0 + i * beat / 2;
        if (quietUntil != null && t >= quietUntil && t < turnAt) continue;
        const onBeat = i % 2 === 0;
        if (m.drums === 'tick') {
          add({ t, dur: 0.05, midi: 0, vel: onBeat ? 0.5 : 0.3, inst: 'hat', pan: 0.2 });
          if (afterTurn && (i === 0 || i === 4)) add({ t, dur: 0.4, midi: 0, vel: 0.8, inst: 'kick', pan: 0 });
          continue;
        }
        if (i === 0 || i === 4 || (m.drums !== 'soft' && i === 5 && r() < 0.4)) add({ t, dur: 0.4, midi: 0, vel: m.drums === 'soft' ? 0.7 : 0.9, inst: 'kick', pan: 0 });
        if (i === 2 || i === 6) add({ t, dur: 0.2, midi: 0, vel: 0.7, inst: m.drums === 'shaker' ? 'snap' : 'clap', pan: 0 });
        if (m.drums === 'shaker') add({ t, dur: 0.08, midi: 0, vel: onBeat ? 0.35 : 0.5, inst: 'shaker', pan: -0.25 });
        else add({ t, dur: 0.05, midi: 0, vel: onBeat ? 0.3 : 0.45, inst: 'hat', pan: 0.25 });
      }
    }
  }
  // The final chord rings over the tail.
  const fs = SCALES[turnAt != null ? m.after : m.scale];
  for (const i of [0, 2, 4]) events.push({ t: last, dur: tail, midi: root + fs[i % 7] - (i ? 0 : 12), vel: 0.5, inst: m.lead === 'epiano' ? 'epiano' : 'bell', pan: 0 });
  events.push({ t: last, dur: tail, midi: root - 24, vel: 0.8, inst: 'bass', pan: 0 });
  return { mood, bpm: tempo, beat, bar, bars, seconds: S, root, turn: turnAt, events };
}

// ---- synthesis ----

function noise(r) { return r() * 2 - 1; }

function voice(e, r) {
  const f = hz(e.midi);
  const len = Math.max(1, Math.round((e.dur + (e.inst === 'pad' ? 0.6 : 0.8)) * SR));
  const out = new Float32Array(len);
  const v = e.vel;
  const tw = 2 * Math.PI;
  switch (e.inst) {
    case 'marimba':
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        out[i] = v * Math.exp(-t * 7) * (Math.sin(tw * f * t + 1.1 * Math.exp(-t * 35) * Math.sin(tw * 4 * f * t)) + 0.12 * Math.exp(-t * 25) * Math.sin(tw * 3.93 * f * t));
      }
      break;
    case 'bell':
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        out[i] = 0.7 * v * Math.exp(-t * 2.6) * Math.sin(tw * f * t + 1.6 * Math.exp(-t * 4) * Math.sin(tw * 3.5 * f * t));
      }
      break;
    case 'epiano':
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.004) * Math.exp(-t * 2.2);
        out[i] = 0.8 * v * env * Math.sin(tw * f * t + 0.9 * Math.exp(-t * 3) * Math.sin(tw * f * t)) * (1 + 0.08 * Math.sin(tw * 5 * t));
      }
      break;
    case 'pluck': {
      // Karplus-Strong.
      const n = Math.max(2, Math.round(SR / f));
      const buf = new Float32Array(n);
      for (let i = 0; i < n; i++) buf[i] = noise(r);
      let idx = 0;
      for (let i = 0; i < len; i++) {
        const a = buf[idx];
        const b = buf[(idx + 1) % n];
        const y = 0.996 * 0.5 * (a + b);
        buf[idx] = y;
        out[i] = 0.75 * v * a;
        idx = (idx + 1) % n;
      }
      break;
    }
    case 'pulse':
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.005) * Math.exp(-t * 9);
        out[i] = 0.6 * v * env * (Math.sin(tw * f * t) + 0.3 * Math.sin(tw * 2 * f * t) + 0.15 * Math.sin(tw * 3 * f * t));
      }
      break;
    case 'pad': {
      let lp = 0;
      const a = 1 - Math.exp(-tw * 1400 / SR);
      const end = e.dur;
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.35) * (t > end ? Math.exp(-(t - end) * 6) : 1);
        let s = 0;
        for (const det of [0.997, 1, 1.004]) for (let k = 1; k <= 6; k++) s += Math.sin(tw * k * f * det * t) / k;
        lp += a * (s / 3 - lp);
        out[i] = 0.35 * v * env * lp;
      }
      break;
    }
    case 'bass':
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.006) * (t > e.dur ? Math.exp(-(t - e.dur) * 30) : Math.exp(-t * 1.2));
        out[i] = v * env * (Math.sin(tw * f * t) + 0.25 * Math.sin(tw * 2 * f * t));
      }
      break;
    case 'kick': {
      let ph = 0;
      for (let i = 0; i < Math.min(len, SR * 0.5); i++) {
        const t = i / SR;
        ph += tw * (44 + 90 * Math.exp(-t * 28)) / SR;
        out[i] = v * Math.exp(-t * 8) * Math.sin(ph) + (t < 0.004 ? 0.3 * v * noise(r) : 0);
      }
      break;
    }
    case 'clap':
    case 'snap': {
      let lp1 = 0, lp2 = 0;
      const a1 = 1 - Math.exp(-tw * 3500 / SR);
      const a2 = 1 - Math.exp(-tw * 900 / SR);
      const dec = e.inst === 'snap' ? 45 : 22;
      for (let i = 0; i < Math.min(len, SR * 0.3); i++) {
        const t = i / SR;
        const x = noise(r);
        lp1 += a1 * (x - lp1);
        lp2 += a2 * (x - lp2);
        const burst = e.inst === 'clap' && t < 0.03 ? 0.6 + 0.4 * Math.sin(tw * 100 * t) : 1;
        out[i] = 0.55 * v * Math.exp(-t * dec) * (lp1 - lp2) * burst * 2;
      }
      break;
    }
    case 'hat':
    case 'shaker': {
      let lp = 0;
      const a = 1 - Math.exp(-tw * 6000 / SR);
      for (let i = 0; i < Math.min(len, SR * 0.15); i++) {
        const t = i / SR;
        const x = noise(r);
        lp += a * (x - lp);
        const env = e.inst === 'shaker' ? Math.min(1, t / 0.02) * Math.exp(-t * 35) : Math.exp(-t * 70);
        out[i] = 0.35 * v * env * (x - lp);
      }
      break;
    }
    default:
      throw new Error(`unknown instrument ${e.inst}`);
  }
  return out;
}

const SEND = { marimba: 0.25, bell: 0.4, epiano: 0.3, pluck: 0.3, pulse: 0.15, pad: 0.5, bass: 0, kick: 0, clap: 0.2, snap: 0.15, hat: 0.05, shaker: 0.1 };
// Levels keep the low end modest: under a voice, a heavy bass and kick read as mud.
const LEVEL = { marimba: 0.55, bell: 0.45, epiano: 0.5, pluck: 0.35, pulse: 0.4, pad: 0.45, bass: 0.36, kick: 0.5, clap: 0.35, snap: 0.3, hat: 0.25, shaker: 0.25 };

// A small Schroeder reverb: four combs, two allpasses.
function reverb(input, seconds = 1.6) {
  const out = new Float32Array(input.length);
  const combs = [1557, 1617, 1491, 1422].map((d) => ({ d, buf: new Float32Array(d), i: 0, g: Math.pow(0.001, d / SR / seconds), lp: 0 }));
  const aps = [225, 556].map((d) => ({ d, buf: new Float32Array(d), i: 0 }));
  for (let n = 0; n < input.length; n++) {
    const x = input[n];
    let s = 0;
    for (const c of combs) {
      const y = c.buf[c.i];
      c.lp = 0.7 * y + 0.3 * c.lp;
      c.buf[c.i] = x + c.lp * c.g;
      c.i = (c.i + 1) % c.d;
      s += y;
    }
    s *= 0.25;
    for (const a of aps) {
      const y = a.buf[a.i];
      const v = s + y * 0.5;
      a.buf[a.i] = v;
      a.i = (a.i + 1) % a.d;
      s = y - v * 0.5;
    }
    out[n] = s;
  }
  return out;
}

// Render a plan to stereo Float32 arrays.
export function render(p, seed = 1) {
  const r = rng(seed * 7919 + 17);
  const n = Math.ceil(p.seconds * SR);
  const L = new Float32Array(n), R = new Float32Array(n), send = new Float32Array(n);
  for (const e of p.events) {
    const v = voice(e, r);
    const start = Math.round(e.t * SR);
    const lvl = LEVEL[e.inst];
    const gl = lvl * Math.cos((e.pan + 1) * Math.PI / 4) * Math.SQRT2;
    const gr = lvl * Math.sin((e.pan + 1) * Math.PI / 4) * Math.SQRT2;
    const sd = SEND[e.inst] * lvl;
    for (let i = 0; i < v.length && start + i < n; i++) {
      L[start + i] += v[i] * gl;
      R[start + i] += v[i] * gr;
      send[start + i] += v[i] * sd;
    }
  }
  const wetL = reverb(send, 1.8);
  const late = new Float32Array(n); // the right channel's send, 7 samples later, for width
  late.set(send.subarray(0, n - 7), 7);
  const wetR = reverb(late, 1.9);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    L[i] = Math.tanh(L[i] + 0.6 * wetL[i]);
    R[i] = Math.tanh(R[i] + 0.6 * wetR[i]);
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  const g = peak > 0 ? 0.89 / peak : 1;
  const fadeIn = Math.round(0.02 * SR), fadeOut = Math.round(0.4 * SR);
  for (let i = 0; i < n; i++) {
    let k = g;
    if (i < fadeIn) k *= i / fadeIn;
    if (i > n - fadeOut) k *= (n - i) / fadeOut;
    L[i] *= k;
    R[i] *= k;
  }
  return { L, R };
}

export function wav({ L, R }) {
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4);
  }
  return buf;
}

// Make a track and write it (WAV plus a provenance JSON next to it).
export function music({ mood = 'curious', seconds = 30, bpm, seed = 1, turn = null, key = null, out } = {}) {
  if (!out) throw new Error('audio music needs --out <file.wav>');
  if (!/\.wav$/i.test(out)) throw new Error('--out must be a .wav file');
  const p = plan({ mood, seconds, bpm, seed, turn, key });
  const audio = render(p, seed);
  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(out, wav(audio));
  const meta = {
    tool: 'ums audio music', mood: p.mood, bpm: p.bpm, seconds: p.seconds, seed: Number(seed), turn: p.turn, rootMidi: p.root, notes: p.events.length,
    licence: 'Original work synthesised by code in this repository: no samples, no model, no third-party audio. Free to use commercially.',
    made: new Date().toISOString(),
  };
  writeFileSync(out.replace(/\.wav$/i, '.json'), JSON.stringify(meta, null, 2) + '\n');
  return { out, ...meta };
}
