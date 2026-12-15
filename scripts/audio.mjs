// Sound for short videos: ElevenLabs sound effects, and a mixer that places
// them on a video at cue times and brings the result to the loudness target.
// Setup (account, plan, API key): docs/elevenlabs.md.

import { spawnSync } from 'node:child_process';
import { writeFileSync, readFileSync, existsSync, mkdirSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { probe, loudness } from './video.mjs';

const FFMPEG = process.env.UMS_FFMPEG || 'ffmpeg';
const API = 'https://api.elevenlabs.io/v1/sound-generation';
// v2 is the API default but is deprecated from 2027-03-01 (ElevenLabs docs, checked 2026-12-14).
export const SFX_MODEL = process.env.UMS_SFX_MODEL || 'eleven_text_to_sound_v3';
const SETUP = 'See docs/elevenlabs.md in the UMS folder for setup.';

// The request body for one sound effect. Pure, so it can be tested offline.
export function sfxRequest({ prompt, seconds, influence = 0.5, loop = false, model = SFX_MODEL } = {}) {
  const text = String(prompt || '').trim();
  if (!text) throw new Error('audio sfx needs a prompt, e.g. "soft whoosh, airy, no reverb tail"');
  const body = { text, model_id: model, prompt_influence: Number(influence) };
  if (!(body.prompt_influence >= 0 && body.prompt_influence <= 1)) throw new Error('--influence must be between 0 and 1');
  if (seconds !== undefined && seconds !== null && seconds !== '') {
    const s = Number(seconds);
    if (!(s >= 0.5 && s <= 30)) throw new Error('--seconds must be between 0.5 and 30 (ElevenLabs limit)');
    body.duration_seconds = s;
  }
  if (loop) body.loop = true;
  return body;
}

// Generate one sound effect with the ElevenLabs API and save it as MP3, with a
// sidecar JSON recording where it came from (for licence records).
export async function sfx({ prompt, out, seconds, influence, loop, model, key = process.env.ELEVENLABS_API_KEY } = {}) {
  if (!out) throw new Error('audio sfx needs --out <file.mp3>');
  const body = sfxRequest({ prompt, seconds, influence, loop, model });
  if (!key) throw new Error(`ELEVENLABS_API_KEY is not set. ${SETUP}`);
  const res = await fetch(`${API}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 400);
    const hint = res.status === 401 ? ` The key is wrong, revoked, or lacks the Sound Effects permission. ${SETUP}` : '';
    throw new Error(`ElevenLabs returned ${res.status}: ${detail}${hint}`);
  }
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length < 1000) throw new Error(`ElevenLabs returned only ${bytes.length} bytes; not saved`);
  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(out, bytes);
  const meta = { source: 'ElevenLabs sound effects API', model: body.model_id, prompt: body.text, seconds: body.duration_seconds ?? 'auto', influence: body.prompt_influence, loop: Boolean(body.loop), created: new Date().toISOString(), licence: 'commercial use depends on the ElevenLabs plan at the time of generation; see docs/elevenlabs.md' };
  writeFileSync(`${out}.json`, JSON.stringify(meta, null, 2));
  return { out, bytes: bytes.length, ...meta };
}

// Read and check a cue sheet:
// { "bed": { "file": "bed.mp3", "gain": -16, "fadeIn": 0.5, "fadeOut": 1, "under": 12, "duck": true },
//   "cues": [ { "at": 2.07, "file": "impact.mp3", "gain": 0 } ] }
// File paths are relative to the cue sheet. "under" (with --keep-audio) sets the
// music that many LU below the video's own voice instead of using "gain", and
// "duck" (default true when "under" is set) lowers it further while the voice
// speaks. Research: music 12 to 18 dB under narration, ducked (reports/Short
// form stories that get watched.md, rule 38).
export function readCues(file) {
  const doc = JSON.parse(readFileSync(file, 'utf8'));
  const base = dirname(resolve(file));
  const abs = (p) => resolve(base, String(p));
  const cues = (doc.cues || []).map((c, i) => {
    const at = Number(c.at);
    if (!(at >= 0)) throw new Error(`cue ${i + 1}: "at" must be seconds >= 0`);
    if (!c.file) throw new Error(`cue ${i + 1}: "file" is missing`);
    return { at, file: abs(c.file), gain: Number(c.gain || 0) };
  });
  const bed = doc.bed && doc.bed.file ? { file: abs(doc.bed.file), gain: Number(doc.bed.gain ?? -16), fadeIn: Number(doc.bed.fadeIn ?? 0.5), fadeOut: Number(doc.bed.fadeOut ?? 1) } : null;
  if (bed && doc.bed.under != null) {
    bed.under = Number(doc.bed.under);
    if (!(bed.under >= 0 && bed.under <= 40)) throw new Error('bed "under" must be 0 to 40 (LU below the voice)');
    bed.duck = doc.bed.duck !== false;
  }
  if (!cues.length && !bed) throw new Error('cue sheet has no cues and no bed');
  for (const f of [...cues.map((c) => c.file), ...(bed ? [bed.file] : [])]) if (!existsSync(f)) throw new Error(`sound file not found: ${f}`);
  return { cues, bed };
}

// The ffmpeg arguments that mix the cues (and bed) into one WAV of the video's
// length. Pure apart from the paths, so it can be tested offline.
export function mixArgs({ cues, bed }, duration, wavOut) {
  const inputs = [];
  const chains = [];
  const labels = [];
  const fmt = 'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';
  cues.forEach((c, i) => {
    if (c.at >= duration) throw new Error(`cue at ${c.at}s is past the video's end (${duration.toFixed(2)}s)`);
    inputs.push('-i', c.file);
    const ms = Math.round(c.at * 1000);
    chains.push(`[${i}:a]${fmt},volume=${c.gain}dB,adelay=${ms}|${ms}[c${i}]`);
    labels.push(`[c${i}]`);
  });
  if (bed) {
    const i = cues.length;
    inputs.push('-stream_loop', '-1', '-i', bed.file);
    const out = Math.max(0, duration - bed.fadeOut);
    chains.push(`[${i}:a]${fmt},atrim=0:${duration},volume=${bed.gain}dB,afade=t=in:d=${bed.fadeIn},afade=t=out:st=${out}:d=${bed.fadeOut}[bed]`);
    labels.push('[bed]');
  }
  const graph = `${chains.join(';')};${labels.join('')}amix=inputs=${labels.length}:normalize=0:dropout_transition=0,apad,atrim=0:${duration}[a]`;
  return ['-v', 'error', '-y', ...inputs, '-filter_complex', graph, '-map', '[a]', '-ar', '48000', wavOut];
}

function ff(args) {
  const r = spawnSync(FFMPEG, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  if (r.error) throw new Error(`ffmpeg could not start: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`ffmpeg failed (exit ${r.status}):\n${String(r.stderr).trim().split('\n').slice(-6).join('\n')}`);
}

// Put the cue sheet's sound on a video: mix, measure, set the gain to reach the
// loudness target, limit peaks, and re-encode the picture as yuv420p (tv range)
// so every player shows it. The video's own audio is replaced unless keepAudio.
export function mix({ video, cueFile, out, target = -14, keepAudio = false }) {
  if (!video || !cueFile || !out) throw new Error('audio mix needs <video> --cues <cues.json> --out <file.mp4>');
  const info = probe(video);
  if (!info.duration) throw new Error(`could not read the length of ${video}`);
  const sheet = readCues(cueFile);
  const dir = mkdtempSync(join(tmpdir(), 'ums-audio-'));
  try {
    const wav = join(dir, 'mix.wav');
    ff(mixArgs(sheet, info.duration, wav));
    const m = loudness(wav);
    if (!m) throw new Error('could not measure the mix loudness');
    const own = keepAudio && info.acodec;
    if (sheet.bed && sheet.bed.under != null) {
      if (!own) throw new Error('bed "under" sets the music relative to the voice, so it needs --keep-audio and a video with sound');
      return mixUnderVoice({ video, out, target, dir, wav, cueLufs: m.lufs, bed: sheet.bed, cues: sheet.cues.length });
    }
    const gain = Math.round((target - m.lufs) * 100) / 100;
    const graph = own
      ? `[0:v]scale=out_range=tv,format=yuv420p[v];[1:a]volume=${gain}dB[s];[0:a]aresample=48000[o];[o][s]amix=inputs=2:normalize=0,alimiter=limit=0.84:level=false[a]`
      : `[0:v]scale=out_range=tv,format=yuv420p[v];[1:a]volume=${gain}dB,alimiter=limit=0.84:level=false[a]`;
    mkdirSync(dirname(resolve(out)), { recursive: true });
    ff(['-v', 'error', '-y', '-i', video, '-i', wav, '-filter_complex', graph, '-map', '[v]', '-map', '[a]', '-color_range', 'tv', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out]);
    const after = loudness(out);
    return { out, cues: sheet.cues.length, bed: Boolean(sheet.bed), mixLufs: m.lufs, gain, lufs: after ? after.lufs : null, truePeak: after ? after.truePeak : null };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// The filter graph that puts the music `musicGain` dB up (or down) and ducks it
// under the voice. Input 0 is the video (its audio is the voice), input 1 the
// music mix. The duck is gentle (about 2 to 4 dB while the voice speaks): a
// harder duck measured 19 LU under the voice with "under": 12, which is
// inaudible on a phone. Pure, so it can be tested offline.
export function underVoiceGraph(musicGain, duck = true) {
  const m = `[1:a]aresample=48000,volume=${musicGain}dB`;
  if (!duck) return `${m}[m];[0:a]aresample=48000[v];[v][m]amix=inputs=2:normalize=0[a]`;
  return `${m}[m];[0:a]aresample=48000,asplit=2[v][sc];[m][sc]sidechaincompress=threshold=0.1:ratio=2:attack=30:release=300:level_sc=1[d];[v][d]amix=inputs=2:normalize=0[a]`;
}

function mixUnderVoice({ video, out, target, dir, wav, cueLufs, bed, cues }) {
  const voice = loudness(video);
  if (!voice || !Number.isFinite(voice.lufs)) throw new Error(`could not measure the voice loudness of ${video}`);
  const musicGain = Math.round((voice.lufs - bed.under - cueLufs) * 100) / 100;
  const mixed = join(dir, 'voice-and-music.wav');
  ff(['-v', 'error', '-y', '-i', video, '-i', wav, '-filter_complex', underVoiceGraph(musicGain, bed.duck), '-map', '[a]', '-ar', '48000', mixed]);
  const m = loudness(mixed);
  if (!m) throw new Error('could not measure the voice and music mix');
  const gain = Math.round((target - m.lufs) * 100) / 100;
  mkdirSync(dirname(resolve(out)), { recursive: true });
  ff(['-v', 'error', '-y', '-i', video, '-i', mixed, '-filter_complex', `[0:v]scale=out_range=tv,format=yuv420p[v];[1:a]volume=${gain}dB,alimiter=limit=0.84:level=false[a]`,
    '-map', '[v]', '-map', '[a]', '-color_range', 'tv', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out]);
  const after = loudness(out);
  return { out, cues, bed: true, voiceLufs: voice.lufs, musicLufs: Math.round((cueLufs + musicGain) * 100) / 100, under: bed.under, duck: bed.duck, mixLufs: m.lufs, gain, lufs: after ? after.lufs : null, truePeak: after ? after.truePeak : null };
}
