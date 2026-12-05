// `ums video study <file>`: watch a video before writing about it. The video
// becomes one picture: a 3x3 contact sheet, nine timestamped frames from start
// to end, and that sheet is the reference Claude reads. video-watch makes it
// when installed (sized for Claude's vision budget); UMS's own ffmpeg sheet
// otherwise. --hook adds single frames from the first three seconds. A
// teardown file is written for Claude to fill in from what it actually saw. It reads local files only: a public post is watched in
// the browser, or saved with the platform's own download button by someone who
// has the right to.

import { existsSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, basename, extname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { frames, sheet, probe } from './video.mjs';

export const HOOK_AT = [0, 0.5, 1, 1.5, 2, 3];

function versionKey(v) {
  return v.split('.').map((n) => String(Number(n) || 0).padStart(6, '0')).join('.');
}

// The newest installed video-watch watch.mjs, or null.
export function findVideoWatch({ home = homedir(), env = process.env } = {}) {
  if (env.UMS_VIDEO_WATCH && existsSync(env.UMS_VIDEO_WATCH)) return env.UMS_VIDEO_WATCH;
  const cache = join(home, '.claude', 'plugins', 'cache');
  if (!existsSync(cache)) return null;
  const hits = [];
  for (const market of readdirSync(cache)) {
    const plugin = join(cache, market, 'video-watch');
    if (!existsSync(plugin)) continue;
    for (const ver of readdirSync(plugin)) {
      const script = join(plugin, ver, 'scripts', 'watch.mjs');
      if (existsSync(script)) hits.push({ ver, script });
    }
  }
  hits.sort((a, b) => versionKey(b.ver).localeCompare(versionKey(a.ver)));
  return hits[0]?.script || null;
}

export function slugFor(file) {
  return basename(file, extname(file)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'video';
}

export function defaultOut(file, cwd = process.cwd()) {
  const base = existsSync(join(cwd, '.ums')) ? join(cwd, '.ums', 'research', 'teardowns') : join(cwd, 'ums-teardowns');
  return join(base, slugFor(file));
}

export function teardownTemplate({ file, info, engine, sheets, hookFrames }) {
  const dur = info ? `${info.duration.toFixed(1)}s, ${info.width}x${info.height}` : 'unknown';
  return `# Teardown: ${basename(file)}

Source file: ${resolve(file)}
Length and size: ${dur}
Watched with: ${engine}
Credit: <who made it, and the link to the original post>

The sheet is the video: nine frames, start to end, read left to right and top
to bottom. Read it first; open a hook frame or a single frame only when the
sheet cannot answer. Write only what you saw; mark anything inferred as inferred.

Sheets:
${sheets.map((s) => `- ${s}`).join('\n') || '- none'}

Hook frames (0 to 3 s):
${hookFrames.map((f) => `- ${f}`).join('\n') || '- none'}

## The first three seconds

- First frame:
- Text on screen in the first second:
- What changes by 1.5 s:
- Why a stranger keeps watching (or would not):

## Structure

- Format (talking head, screen recording, demo, slideshow, UGC, devlog, other):
- Cuts: roughly one every __ s
- Captions: burned in / platform / none; size and position:
- Sound: voice / music / original audio / silent-safe:
- Proof shown (real product, numbers, faces, reviews):
- Call to action and when it lands:

## How it talks

- Hook words, as a pattern with <placeholders> (quote at most a few words):
- On-screen text: words per screen, case, position, how long each stays:
- Caption: length, first line, question or not, call to action wording:
- Spoken lines (if any): sentence length, who speaks, first words:

## The one move worth taking

-

## What not to copy

-

## Our version

- The move, made with our product and our proof (one line):
- Our hook and on-screen text: the founder's words in the pattern above:
- Which post in the calendar gets it:
- What we expect, and the number that will tell us (engaged views, viewed
  versus swiped, sends, clicks, installs, wishlists):

## After it ships

Fill this in when the numbers are in, then record it:
ums lessons add --ref "<credit above>" --tried "<our version>" --result "<numbers vs usual>" --why "<reason, or guess>" --rule "<what we do next time>"

- Result:
- Keep or change:
`;
}

export function study(file, { out, n = 9, grid = '3x3', hook = false, engine: force } = {}) {
  if (!existsSync(file)) throw new Error(`not found: ${file}. Save the video locally first (your own render, a creator delivery, an ad export, or the platform's download button).`);
  const dir = out || defaultOut(file);
  mkdirSync(dir, { recursive: true });
  const info = probe(file);
  const script = force === 'ums' ? null : findVideoWatch();
  let engine = 'ums ffmpeg sheet';
  let sheets = [];
  let manifest = null;
  if (script) {
    const fdir = join(dir, 'frames');
    const r = spawnSync(process.execPath, [script, file, '--mode', 'scene', '--n', String(n), '--sheet', grid, '--label', '--out', fdir, '--force', '--json'], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
    if (r.status === 0) {
      try {
        manifest = JSON.parse(r.stdout);
        sheets = (manifest.sheets || []).map((s) => s.file || s.path || s);
        engine = `video-watch (${script})`;
      } catch {
        manifest = null;
      }
    }
  }
  if (!manifest) {
    const [cols, rows] = grid.split('x').map(Number);
    const s = sheet(file, join(dir, 'sheet.png'), { cols, rows });
    sheets = [s.out];
  }
  const hookAt = HOOK_AT.filter((t) => t < (info.duration || 0));
  const hookFrames = hook ? frames(file, join(dir, 'hook'), { at: hookAt.length ? hookAt : [0] }) : [];
  const teardown = join(dir, 'teardown.md');
  if (!existsSync(teardown)) writeFileSync(teardown, teardownTemplate({ file, info, engine, sheets, hookFrames }));
  return { dir, engine, sheets, hookFrames, teardown, frames: manifest?.frames?.length || 0 };
}
