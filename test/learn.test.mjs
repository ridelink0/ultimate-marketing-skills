import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { addLesson, readLessons, formatLessons } from '../scripts/lessons.mjs';
import { refs, formatRefs, loadAll } from '../scripts/credits.mjs';
import { imagePlan, metaImage, sniff, youtubeId, look, lookFolder } from '../scripts/look.mjs';
import { have } from '../scripts/video.mjs';
import { teardownTemplate } from '../scripts/watch.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REF = join(ROOT, 'skills', 'ultimate-marketing-skills', 'references');
const ff = have('ffmpeg') && have('ffprobe');

test('lessons: five parts, one line each, rules read back newest last', () => {
  const root = join(mkdtempSync(join(tmpdir(), 'ums-lessons-')), '.ums');
  assert.equal(readLessons(root).count, 0);
  assert.match(formatLessons(readLessons(root)), /no lessons yet/);
  assert.throws(() => addLesson(root, { ref: 'x', tried: 'y', result: 'z' }), /--rule/);
  assert.throws(() => addLesson(root, { ref: 'x', tried: 'y\nz', result: 'z', rule: 'r' }), /one line/);
  addLesson(root, { ref: 'calai-scan-every-ingredient', tried: 'usage tip framing', result: '2.1x median engaged views', why: 'guess: the tip earns the watch', rule: 'frame demos as tips' }, { date: '2026-12-01' });
  addLesson(root, { ref: 'own idea', tried: 'logo intro', result: '0.4x median', rule: 'never open on the logo' }, { date: '2026-12-08' });
  const r = readLessons(root);
  assert.equal(r.count, 2);
  assert.deepEqual(r.rules.map((x) => x.rule), ['frame demos as tips', 'never open on the logo']);
  assert.match(readFileSync(r.file, 'utf8'), /- Why: not known yet/);
  assert.match(formatLessons(r), /2 rules from 2 lessons/);
});

test('refs: newest first, --pick returns references that disagree, output teaches the loop', () => {
  const all = refs({ limit: 1000 });
  for (let i = 1; i < all.length; i++) assert.ok((Number(all[i - 1].year) || 0) >= (Number(all[i].year) || 0), 'sorted newest first');
  const p = refs({ format: 'video', pick: true, limit: 6 });
  assert.ok(p.length >= 3);
  assert.equal(new Set(p.map((e) => e.maker.toLowerCase())).size, p.length, 'no shared maker');
  assert.equal(new Set(p.map((e) => (e.tags || [])[0])).size, p.length, 'no shared lead move');
  const text = formatRefs([{ id: 'a', name: 'A', maker: 'M', url: 'https://example.com', move: 'm', phrasing: 'Hook <result> in 4 words' }]);
  assert.match(text, /talks: Hook <result>/);
  assert.match(text, /ums lessons add/);
  assert.match(text, /founder's voice and that pattern/);
});

test('reference pictures: where to look, safely', () => {
  assert.equal(youtubeId('https://www.youtube.com/watch?v=u4mYGYhyS-A'), 'u4mYGYhyS-A');
  assert.equal(youtubeId('https://youtube.com/shorts/abcDEF12345'), 'abcDEF12345');
  assert.equal(youtubeId('https://youtu.be/abcDEF12345'), 'abcDEF12345');
  assert.equal(youtubeId('https://example.com/watch?v=abc'), null);
  assert.deepEqual(imagePlan({ url: 'https://www.youtube.com/watch?v=u4mYGYhyS-A' }).map((s) => s.url), ['https://i.ytimg.com/vi/u4mYGYhyS-A/hqdefault.jpg']);
  const tt = imagePlan({ url: 'https://www.tiktok.com/@a/video/1' });
  assert.match(tt[0].oembed, /^https:\/\/www\.tiktok\.com\/oembed\?url=/);
  assert.equal(tt[1].page, 'https://www.tiktok.com/@a/video/1');
  const own = imagePlan({ url: 'https://store.steampowered.com/app/1/', image: 'https://cdn.example/x.jpg' });
  assert.equal(own[0].url, 'https://cdn.example/x.jpg');
  assert.equal(imagePlan({ url: 'https://a.example', image: 'http://cdn.example/x.jpg' })[0].how, 'page og:image');
  assert.equal(metaImage('<meta content="/i/og.png" property="og:image">', 'https://site.example/p'), 'https://site.example/i/og.png');
  assert.equal(metaImage('<meta name="twitter:image" content="https://c.example/t.jpg?a=1&amp;b=2">', 'https://x.example'), 'https://c.example/t.jpg?a=1&b=2');
  assert.equal(metaImage('<meta property="og:image" content="http://insecure.example/a.jpg">', 'https://x.example'), null);
  assert.equal(sniff(Buffer.from([0xff, 0xd8, 0xff, 0xe0])), 'jpg');
  assert.equal(sniff(Buffer.from('RIFF0000WEBPVP8 ', 'latin1')), 'webp');
  assert.equal(sniff(Buffer.from('<html>')), null);
});

function png(dir, name, colour) {
  const f = join(dir, name);
  spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', `color=c=${colour}:s=640x800`, '-frames:v', '1', '-y', f]);
  return f;
}

test('look: pictures on one 3x3 sheet with an index that credits and admits gaps', { skip: !ff && 'ffmpeg not installed' }, async () => {
  const src = mkdtempSync(join(tmpdir(), 'ums-look-src-'));
  const pic = readFileSync(png(src, 'a.png', 'red'));
  const out = join(mkdtempSync(join(tmpdir(), 'ums-look-')), 'refs');
  const entries = [
    { id: 'one', name: 'One', maker: 'Maker A', url: 'https://a.example', move: 'result first', phrasing: 'Hook <result> in 3 words' },
    { id: 'two', name: 'Two', maker: 'Maker B', url: 'https://b.example', move: 'before and after' },
  ];
  const fetcher = async (e) => (e.id === 'one' ? { buf: pic, ext: 'png', how: 'test', tried: [] } : { buf: null, tried: ['page og:image: wall'] });
  const r = await look(entries, { out, fetcher });
  assert.ok(existsSync(r.sheet));
  assert.equal(r.failed.length, 1);
  const index = readFileSync(r.index, 'utf8');
  assert.match(index, /One - Maker A \[one\]/);
  assert.match(index, /talks: Hook <result>/);
  assert.match(index, /picture: none fetched; open the link in the browser/);
  assert.match(index, /private study only/);
  const p = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', r.sheet], { encoding: 'utf8' });
  assert.equal(p.stdout.trim(), '1080,1080');
});

test('ums look tiles a folder of browser screenshots in file-name order', { skip: !ff && 'ffmpeg not installed' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'ums-frames-'));
  mkdirSync(dir, { recursive: true });
  png(dir, '02.png', 'blue');
  png(dir, '01.png', 'green');
  const r = lookFolder(dir);
  assert.deepEqual(r.used.map((f) => f.slice(-6)), ['01.png', '02.png']);
  assert.ok(existsSync(r.out));
  const cli = spawnSync(process.execPath, [join(ROOT, 'scripts', 'ums.mjs'), 'look', dir], { encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stderr);
  assert.match(cli.stdout, /sheet: .*sheet\.png \(2 tiles/);
});

test('every new reference teaches: So Claude lines and the lessons loop', () => {
  for (const name of ['video', 'visual-research', 'email', 'measure', 'workflows', 'ads', 'duet', 'copy']) {
    const t = readFileSync(join(REF, `${name}.md`), 'utf8');
    assert.ok(t.split('**So Claude:**').length - 1 >= 2, `${name}.md has at least two So Claude lines`);
    assert.match(t, /lessons/, `${name}.md points at the lessons loop`);
  }
  assert.match(readFileSync(join(REF, 'autonomy.md'), 'utf8'), /\*\*So Claude:\*\* when the guard refuses/);
});

test('phrasing comes from the references, voice from the founder', () => {
  const copy = readFileSync(join(REF, 'copy.md'), 'utf8');
  assert.match(copy, /## Phrasing comes from the references/);
  assert.match(copy, /never copies a reference's words/);
  const tpl = teardownTemplate({ file: 'x.mp4', info: null, engine: 'test', sheets: [], hookFrames: [] });
  assert.match(tpl, /## How it talks/);
  assert.match(tpl, /Our hook and on-screen text/);
  const skill = readFileSync(join(ROOT, 'skills', 'ultimate-marketing-skills', 'SKILL.md'), 'utf8');
  assert.match(skill, /phrasing pattern of the\s+current references/);
});

test('the corpus is current and carries phrasing and pictures', () => {
  const { corpus } = loadAll();
  const recent = corpus.filter((e) => Number(e.year) >= 2026);
  assert.ok(recent.length >= 60, `at least 60 entries from 2026 (have ${recent.length})`);
  assert.ok(corpus.filter((e) => e.phrasing).length >= corpus.length * 0.8, 'phrasing on at least 80 percent');
  for (const f of ['video', 'post', 'carousel', 'email', 'launch', 'store', 'ad']) {
    assert.ok(corpus.some((e) => e.format === f), `format ${f} present`);
  }
  assert.ok(corpus.filter((e) => e.image).length >= 60, 'at least 60 entries carry a picture to look at');
  assert.ok(corpus.some((e) => e.platform === 'Instagram') && corpus.some((e) => e.platform === 'LinkedIn'), 'Instagram and LinkedIn present');
});
