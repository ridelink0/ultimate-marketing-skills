import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { plan, render, music, MOODS, SR } from '../scripts/music.mjs';
import { underVoiceGraph, readCues } from '../scripts/audio.mjs';

const writeJson = (file, obj) => writeFileSync(file, JSON.stringify(obj));

test('plan: every mood gives notes inside the track, none after the ring-out point', () => {
  for (const mood of Object.keys(MOODS)) {
    const p = plan({ mood, seconds: 30, turn: 17, seed: 3 });
    assert.ok(p.events.length > 100, `${mood} has too few notes`);
    const tail = Math.min(2.5, p.bar);
    for (const e of p.events) assert.ok(e.t >= 0 && e.t <= 30 - tail + 1e-9, `${mood} note at ${e.t}`);
  }
});

test('plan: same seed, same notes; another seed, another tune', () => {
  const a = plan({ mood: 'curious', seconds: 20, seed: 5 });
  const b = plan({ mood: 'curious', seconds: 20, seed: 5 });
  const c = plan({ mood: 'curious', seconds: 20, seed: 6 });
  assert.deepEqual(a.events, b.events);
  assert.notDeepEqual(a.events, c.events);
});

test('plan: a breath before the turn (no lead or drums in the beat before it), lead an octave up after', () => {
  const p = plan({ mood: 'playful', seconds: 30, turn: 15, seed: 2 });
  const quiet = p.events.filter((e) => e.t >= 15 - p.beat && e.t < 15 && ['marimba', 'kick', 'clap', 'hat'].includes(e.inst));
  assert.equal(quiet.length, 0);
  const lead = (lo, hi) => p.events.filter((e) => e.inst === 'marimba' && e.t >= lo && e.t < hi).map((e) => e.midi);
  const avg = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
  assert.ok(avg(lead(15, 26)) > avg(lead(2, 14)) + 6);
});

test('plan: rejects bad input', () => {
  assert.throws(() => plan({ mood: 'sad-trombone' }), /unknown mood/);
  assert.throws(() => plan({ seconds: 2 }), /seconds/);
  assert.throws(() => plan({ seconds: 30, turn: 40 }), /turn/);
  assert.throws(() => plan({ key: 'H' }), /unknown key/);
});

test('render: right length, no clipping, small DC offset', () => {
  const p = plan({ mood: 'warm', seconds: 8, seed: 1 });
  const { L, R } = render(p, 1);
  assert.equal(L.length, Math.ceil(8 * SR));
  let peak = 0, dc = 0;
  for (let i = 0; i < L.length; i++) { peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); dc += L[i]; }
  assert.ok(peak <= 0.9 && peak > 0.5, `peak ${peak}`);
  assert.ok(Math.abs(dc / L.length) < 0.01);
});

test('music: writes a WAV and a provenance file that says it is original', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ums-music-'));
  try {
    const out = join(dir, 'bed.wav');
    const r = music({ mood: 'tense', seconds: 6, out, seed: 4 });
    const head = readFileSync(out).subarray(0, 12).toString('latin1');
    assert.equal(head.slice(0, 4), 'RIFF');
    assert.equal(head.slice(8, 12), 'WAVE');
    assert.ok(existsSync(join(dir, 'bed.json')));
    assert.match(r.licence, /no samples, no model/);
    assert.throws(() => music({ seconds: 6, out: join(dir, 'x.mp3') }), /\.wav/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('mix: the under-voice graph ducks the music with the voice as sidechain', () => {
  const g = underVoiceGraph(-7.5, true);
  assert.match(g, /\[1:a\]aresample=48000,volume=-7.5dB\[m\]/);
  assert.match(g, /asplit=2\[v\]\[sc\]/);
  assert.match(g, /\[m\]\[sc\]sidechaincompress/);
  assert.doesNotMatch(underVoiceGraph(-3, false), /sidechaincompress/);
});

test('cue sheet: "under" is read and checked', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ums-cues-'));
  try {
    const bed = join(dir, 'bed.wav');
    music({ mood: 'curious', seconds: 5, out: bed });
    const sheet = join(dir, 'cues.json');
    writeJson(sheet, { bed: { file: 'bed.wav', under: 12 } });
    const r = readCues(sheet);
    assert.equal(r.bed.under, 12);
    assert.equal(r.bed.duck, true);
    writeJson(sheet, { bed: { file: 'bed.wav', under: 99 } });
    assert.throws(() => readCues(sheet), /under/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

