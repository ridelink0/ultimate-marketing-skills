import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { sfxRequest, sfx, readCues, mixArgs, mix } from '../scripts/audio.mjs';
import { have, probe } from '../scripts/video.mjs';

test('sfx request body follows the ElevenLabs limits', () => {
  const b = sfxRequest({ prompt: '  soft whoosh ', seconds: 1.2, influence: 0.6 });
  assert.equal(b.text, 'soft whoosh');
  assert.equal(b.duration_seconds, 1.2);
  assert.equal(b.prompt_influence, 0.6);
  assert.equal(b.loop, undefined);
  assert.equal(sfxRequest({ prompt: 'x' }).duration_seconds, undefined);
  assert.equal(sfxRequest({ prompt: 'x', loop: true }).loop, true);
  assert.throws(() => sfxRequest({ prompt: '' }), /needs a prompt/);
  assert.throws(() => sfxRequest({ prompt: 'x', seconds: 0.2 }), /0.5 and 30/);
  assert.throws(() => sfxRequest({ prompt: 'x', seconds: 31 }), /0.5 and 30/);
  assert.throws(() => sfxRequest({ prompt: 'x', influence: 2 }), /between 0 and 1/);
});

test('sfx without a key fails before any network call and points to the setup doc', async () => {
  await assert.rejects(sfx({ prompt: 'click', out: join(tmpdir(), 'never.mp3'), key: '' }), /ELEVENLABS_API_KEY is not set.*docs\/elevenlabs\.md/);
});

test('cue sheet paths resolve next to the sheet and bad cues are refused', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ums-cues-'));
  writeFileSync(join(dir, 'a.mp3'), 'x');
  writeFileSync(join(dir, 'cues.json'), JSON.stringify({ cues: [{ at: 1.5, file: 'a.mp3', gain: -3 }] }));
  const s = readCues(join(dir, 'cues.json'));
  assert.equal(s.cues[0].file, join(dir, 'a.mp3'));
  assert.equal(s.cues[0].gain, -3);
  assert.equal(s.bed, null);
  writeFileSync(join(dir, 'bad.json'), JSON.stringify({ cues: [{ at: -1, file: 'a.mp3' }] }));
  assert.throws(() => readCues(join(dir, 'bad.json')), /at/);
  writeFileSync(join(dir, 'missing.json'), JSON.stringify({ cues: [{ at: 1, file: 'nope.mp3' }] }));
  assert.throws(() => readCues(join(dir, 'missing.json')), /not found/);
  writeFileSync(join(dir, 'empty.json'), JSON.stringify({}));
  assert.throws(() => readCues(join(dir, 'empty.json')), /no cues/);
});

test('mix graph delays each cue, loops and fades the bed, and pads to the video length', () => {
  const args = mixArgs({ cues: [{ at: 2.07, file: 'i.mp3', gain: -2 }], bed: { file: 'b.mp3', gain: -18, fadeIn: 0.5, fadeOut: 1 } }, 20, 'o.wav');
  const graph = args[args.indexOf('-filter_complex') + 1];
  assert.match(graph, /adelay=2070\|2070/);
  assert.match(graph, /volume=-2dB/);
  assert.match(graph, /afade=t=out:st=19:d=1/);
  assert.match(graph, /amix=inputs=2:normalize=0/);
  assert.match(graph, /atrim=0:20\[a\]$/);
  assert.ok(args.includes('-stream_loop'));
  assert.throws(() => mixArgs({ cues: [{ at: 25, file: 'i.mp3', gain: 0 }], bed: null }, 20, 'o.wav'), /past the video's end/);
});

test('mix puts sound on a silent clip at the loudness target in yuv420p', { skip: !have('ffmpeg') }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'ums-mix-'));
  const video = join(dir, 'v.mp4');
  const tone = join(dir, 't.wav');
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=320x568:d=4:r=30', '-pix_fmt', 'yuvj420p', video]);
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=1.5', tone]);
  writeFileSync(join(dir, 'cues.json'), JSON.stringify({ cues: [{ at: 0.5, file: 't.wav' }, { at: 2, file: 't.wav', gain: -6 }] }));
  const out = join(dir, 'o.mp4');
  const r = mix({ video, cueFile: join(dir, 'cues.json'), out });
  assert.ok(existsSync(out));
  const info = probe(out);
  assert.equal(info.pixfmt, 'yuv420p');
  assert.equal(info.acodec, 'aac');
  assert.ok(Math.abs(info.duration - 4) < 0.2, `duration ${info.duration}`);
  assert.ok(r.lufs > -17 && r.lufs < -12, `lufs ${r.lufs}`);
});
