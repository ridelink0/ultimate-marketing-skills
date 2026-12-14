// `ums video viral <file>`: checks the rules of references/viral-shorts.md that
// can be measured on the file itself. Each finding names its rule and its
// evidence kind; practice rules warn, they never block.
import { spawnSync } from 'node:child_process';
import { probe, loudness } from './video.mjs';

const FFMPEG = process.env.UMS_FFMPEG || 'ffmpeg';
const ff = (args) => spawnSync(FFMPEG, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true });

// Mean luma (0-255) of the frame at `t` seconds.
export function lumaAt(file, t) {
  const r = ff(['-hide_banner', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-']);
  const m = String(r.stderr).match(/YAVG=([\d.]+)/);
  return m ? Number(m[1]) : null;
}

// Times (s) of hard cuts, by ffmpeg scene-change score.
// 0.1 catches cuts between shots of the same dark set (0.25 missed 13 of 18 in a test);
// raise it with --scene for footage with fast motion that reads as false cuts.
export function cutTimes(file, threshold = 0.1) {
  const r = ff(['-hide_banner', '-i', file, '-vf', `select='gt(scene,${threshold})',showinfo`, '-an', '-f', 'null', '-']);
  return [...String(r.stderr).matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1]));
}

// Structural similarity (0-1) of the first and last frames: a loop that replays
// seamlessly ends where it starts.
export function loopSimilarity(file, duration) {
  const r = ff(['-hide_banner', '-ss', '0.05', '-i', file, '-ss', String(Math.max(0, duration - 0.12)), '-i', file,
    '-filter_complex', '[0:v]trim=end_frame=1,scale=270:480,format=gray[a];[1:v]trim=end_frame=1,scale=270:480,format=gray[b];[a][b]ssim', '-f', 'null', '-']);
  const m = String(r.stderr).match(/All:([\d.]+)/);
  return m ? Number(m[1]) : null;
}

// Pure: turn measurements into findings. Kept separate so it can be tested.
export function judge({ duration, cuts, startLuma, loop, lufs, truePeak, hasAudio }) {
  const f = [];
  const add = (level, rule, kind, message) => f.push({ level, rule, kind, message });
  if (duration > 180) add('error', 'length', 'official', `${duration.toFixed(1)}s is over the 3-minute Shorts limit`);
  else if (duration > 60) add('warn', 'length', 'measured', `${duration.toFixed(1)}s; story shorts that break out sit at 39-65 s, and 15-35 s had the highest TikTok engagement (n=8.0M)`);
  else add('ok', 'length', 'measured', `${duration.toFixed(1)}s`);
  if (startLuma !== null && startLuma < 16) add('warn', 'R1 hook at 0.0 s', 'practice', `the first frame is near black (luma ${startLuma.toFixed(0)}): no fade-in, logo or black open before the hook`);
  else add('ok', 'R1 hook at 0.0 s', 'practice', 'opens on picture, not black');
  const bounds = [0, ...cuts, duration];
  let worstEarly = 0;
  let worstLate = 0;
  for (let i = 0; i < bounds.length - 1; i += 1) {
    const len = bounds[i + 1] - bounds[i];
    if (bounds[i] < 15) worstEarly = Math.max(worstEarly, len); else worstLate = Math.max(worstLate, len);
  }
  const per10 = (cuts.length / duration) * 10;
  if (worstEarly > 3.05) add('warn', 'R9 shot length', 'practice', `longest shot in the first 15 s is ${worstEarly.toFixed(1)}s (rule: 3.0 s)`);
  else add('ok', 'R9 shot length', 'practice', `longest shot in the first 15 s is ${worstEarly.toFixed(1)}s`);
  if (worstLate > 4.05) add('warn', 'R9 shot length', 'practice', `longest shot after 15 s is ${worstLate.toFixed(1)}s (rule: 4.0 s)`);
  else if (duration > 15) add('ok', 'R9 shot length', 'practice', `longest shot after 15 s is ${worstLate.toFixed(1)}s`);
  add('info', 'R8 visual events', 'practice', `${cuts.length} hard cuts, ${per10.toFixed(1)} per 10 s (camera moves are not counted)`);
  if (loop !== null) add(loop >= 0.55 ? 'ok' : 'info', 'R13 loop', 'practice', `first and last frames are ${(loop * 100).toFixed(0)}% similar${loop >= 0.55 ? '' : '; a matching last frame makes the replay seamless'}`);
  if (!hasAudio) add('warn', 'R18-19 sound', 'practice', 'no audio track');
  else if (lufs !== null) {
    if (lufs < -19 || lufs > -12) add('warn', 'R19 loudness', 'practice', `${lufs.toFixed(1)} LUFS; aim for about -16 (-14 for Shorts is unverified)`);
    else add('ok', 'R19 loudness', 'practice', `${lufs.toFixed(1)} LUFS`);
    if (truePeak !== null && truePeak > -1) add('warn', 'R19 true peak', 'practice', `true peak ${truePeak.toFixed(1)} dBTP; keep below -1`);
  }
  return f;
}

export function viral(file, { scene = 0.1 } = {}) {
  const info = probe(file);
  const l = info.acodec ? loudness(file) : null;
  const findings = judge({
    duration: info.duration,
    cuts: cutTimes(file, scene),
    startLuma: lumaAt(file, 0.05),
    loop: loopSimilarity(file, info.duration),
    lufs: l ? l.lufs : null,
    truePeak: l ? l.truePeak : null,
    hasAudio: Boolean(info.acodec),
  });
  return { file, info, findings, warnings: findings.filter((x) => x.level === 'warn').length, errors: findings.filter((x) => x.level === 'error').length };
}

export const NOT_MEASURABLE = [
  'R3-R5 opening line: a problem or curiosity gap, 11-15 words, with "you" (read the script)',
  'R6 the opening question answered in the last 5 s',
  'R10 the turn at 55-70% of runtime',
  'R14 no call to action on screen in the last 3 s',
  'R16-R17 captions: spoken word highlighted, 2 lines max',
  'R23-R24 title: 4-6 words, opens with How, Why or What if',
];
