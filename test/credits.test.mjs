import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { loadAll, validate, uncredited, render, check, refs, KINDS, FORMATS } from '../scripts/credits.mjs';
import { findVideoWatch, slugFor, teardownTemplate, HOOK_AT } from '../scripts/watch.mjs';
import { have } from '../scripts/video.mjs';

const all = loadAll();

test('sources and corpus pass validation', () => {
  assert.deepEqual(validate(all), []);
  assert.ok(all.sources.length >= 100, `only ${all.sources.length} sources`);
  assert.ok(all.corpus.length >= 60, `only ${all.corpus.length} corpus entries`);
});

test('every evidence label and corpus format is used as defined', () => {
  for (const s of all.sources) assert.ok(KINDS.includes(s.kind), s.id);
  for (const e of all.corpus) assert.ok(FORMATS.includes(e.format), e.id);
  assert.ok(all.corpus.some((e) => e.format === 'video'), 'the corpus has videos');
  assert.ok(all.corpus.some((e) => e.format === 'email'), 'the corpus has emails');
});

test('validate catches a bad source and a bad corpus entry', () => {
  const errs = validate({
    sources: [{ id: 'x', url: 'http://a', title: 't', publisher: 'p', kind: 'rumour', checked: 'today', topics: ['nope'] }],
    corpus: [{ id: 'y', url: 'https://a', name: 'n', maker: 'm', move: 'x'.repeat(300), format: 'tweet' }],
  });
  assert.ok(errs.some((e) => /url must be https/.test(e)));
  assert.ok(errs.some((e) => /kind must be/.test(e)));
  assert.ok(errs.some((e) => /checked must be/.test(e)));
  assert.ok(errs.some((e) => /topics must be/.test(e)));
  assert.ok(errs.some((e) => /format must be/.test(e)));
  assert.ok(errs.some((e) => /240 characters/.test(e)));
});

test('every link in the references is credited', () => {
  assert.deepEqual(uncredited(all), []);
});

test('CREDITS.md is generated from the data and current', () => {
  assert.deepEqual(check(), []);
  const text = readFileSync(new URL('../CREDITS.md', import.meta.url), 'utf8');
  for (const p of all.integrations.packs) assert.ok(text.includes(p.repo), `pack ${p.id} credited`);
  for (const e of all.corpus) assert.ok(text.includes(e.url), `corpus ${e.id} credited`);
  for (const s of all.sources) assert.ok(text.includes(s.url), `source ${s.id} credited`);
  assert.equal(render(all), text);
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(text), 'no emoji');
});

test('refs filters the corpus by words, format and type', () => {
  const v = refs({ format: 'video', limit: 500 });
  assert.ok(v.length && v.every((e) => e.format === 'video'));
  const g = refs({ type: 'game', limit: 500 });
  assert.ok(g.every((e) => (e.types || []).includes('game')));
  assert.deepEqual(refs({ words: ['zzzz-no-such-thing'] }), []);
});

test('ums credits --check and ums refs run from the CLI', () => {
  const cli = new URL('../scripts/ums.mjs', import.meta.url);
  const c = spawnSync(process.execPath, [cli.pathname.replace(/^\/([A-Za-z]:)/, '$1'), 'credits', '--check'], { encoding: 'utf8' });
  assert.equal(c.status, 0, c.stdout + c.stderr);
  const r = spawnSync(process.execPath, [cli.pathname.replace(/^\/([A-Za-z]:)/, '$1'), 'refs', '--format', 'video', '--json'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(JSON.parse(r.stdout).length > 0);
});

test('video study finds the newest video-watch and names teardowns safely', () => {
  const home = mkdtempSync(join(tmpdir(), 'ums-vw-'));
  assert.equal(findVideoWatch({ home, env: {} }), null);
  for (const v of ['1.2.0', '1.10.0', '1.9.3']) {
    const d = join(home, '.claude', 'plugins', 'cache', 'm', 'video-watch', v, 'scripts');
    mkdirSync(d, { recursive: true });
    writeFileSync(join(d, 'watch.mjs'), '');
  }
  assert.match(findVideoWatch({ home, env: {} }), /1\.10\.0/);
  assert.equal(slugFor('C:/x/My Launch Video (final).MP4'), 'my-launch-video-final');
  assert.deepEqual(HOOK_AT, [0, 0.5, 1, 1.5, 2, 3]);
  const t = teardownTemplate({ file: 'a.mp4', info: { duration: 12, width: 1080, height: 1920 }, engine: 'x', sheets: ['s.jpg'], hookFrames: [] });
  assert.match(t, /The first three seconds/);
  assert.match(t, /The one move worth taking/);
  assert.match(t, /Credit:/);
});

const ff = have('ffmpeg') && have('ffprobe');

test('video study makes one 3x3 sheet and a teardown from a real file', { skip: !ff && 'ffmpeg not installed' }, async () => {
  const { study } = await import('../scripts/watch.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'ums-study-'));
  const clip = join(dir, 'clip.mp4');
  const r0 = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=duration=6:size=360x640:rate=30', '-pix_fmt', 'yuv420p', '-y', clip]);
  assert.equal(r0.status, 0);
  const r = study(clip, { out: join(dir, 'out'), engine: 'ums', hook: true });
  assert.equal(r.sheets.length, 1);
  assert.ok(existsSync(r.sheets[0]));
  assert.ok(existsSync(r.teardown));
  assert.equal(r.hookFrames.length, 6);
  assert.match(readFileSync(r.teardown, 'utf8'), /nine frames/);
});
