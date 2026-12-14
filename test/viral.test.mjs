import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { judge, viral } from '../scripts/viral.mjs';
import { have } from '../scripts/video.mjs';

test('viral judge flags long shots, black opens, quiet mixes; never errors on practice rules', () => {
  const f = judge({ duration: 40, cuts: [5, 9, 12, 20, 30], startLuma: 4, loop: 0.2, lufs: -24, truePeak: -0.5, hasAudio: true });
  const by = (rule) => f.filter((x) => x.rule === rule);
  assert.ok(f.some((x) => x.rule.startsWith('R1') && x.level === 'warn'));
  assert.match(by('R9 shot length')[0].message, /8\.0s/); // the 12-20 s shot starts inside the first 15 s
  assert.equal(by('R9 shot length')[0].level, 'warn');
  assert.ok(f.some((x) => x.rule === 'R19 loudness' && x.level === 'warn'));
  assert.ok(f.some((x) => x.rule === 'R19 true peak'));
  assert.equal(f.filter((x) => x.level === 'error').length, 0);
});

test('viral judge passes a tight, looped, well-mixed short and errors only past 3 minutes', () => {
  const cuts = Array.from({ length: 13 }, (_, i) => (i + 1) * 2.8);
  const ok = judge({ duration: 38, cuts, startLuma: 80, loop: 0.8, lufs: -16, truePeak: -2, hasAudio: true });
  assert.equal(ok.filter((x) => x.level === 'warn' || x.level === 'error').length, 0);
  assert.ok(judge({ duration: 200, cuts: [], startLuma: 80, loop: null, lufs: null, truePeak: null, hasAudio: false }).some((x) => x.level === 'error'));
});

test('viral measures a real file: cuts, black open and loop', { skip: !have('ffmpeg') }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'ums-viral-'));
  const out = join(dir, 'v.mp4');
  // black 1 s, red 2 s, black 1 s: two cuts, a black open, and a matching last frame
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=320x568:d=1:r=30', '-f', 'lavfi', '-i', 'color=c=red:s=320x568:d=2:r=30', '-f', 'lavfi', '-i', 'color=c=black:s=320x568:d=1:r=30',
    '-filter_complex', '[0][1][2]concat=n=3:v=1:a=0', '-pix_fmt', 'yuv420p', out]);
  const r = viral(out);
  assert.ok(Math.abs(r.info.duration - 4) < 0.2);
  assert.ok(r.findings.some((x) => x.rule.startsWith('R1') && x.level === 'warn'));
  assert.ok(r.findings.some((x) => x.rule === 'R13 loop' && x.level === 'ok'));
  assert.match(r.findings.find((x) => x.rule === 'R8 visual events').message, /^2 hard cuts/);
});
