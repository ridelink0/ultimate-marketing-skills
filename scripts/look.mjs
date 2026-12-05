// Reference photos: put the actual picture of each reference in front of
// Claude, not just its link. For a corpus entry it fetches the image to look
// at (the entry's own `image`, a YouTube thumbnail, a TikTok oEmbed
// thumbnail, or the page's og:image), saves it locally for private study,
// and tiles up to nine into one 3x3 sheet with an index of who made each one.
// Nothing is redistributed: the files stay in .ums/research/refs/, and the
// index carries the maker and the link for credit.
//
// Every address is untrusted: https only, public destinations only, checked
// again on every redirect, with the checked address pinned to the socket
// (lib/network.mjs, from image-deep-research). Images are capped at 20 MiB,
// pages and oEmbed answers at 2 MiB, and a file only counts as an image when
// its first bytes say so.

import { mkdirSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { publicFetch, readLimited } from './lib/network.mjs';
import { tileImages } from './video.mjs';

export const IMAGE_MAX = 20 * 1024 * 1024;
export const TEXT_MAX = 2 * 1024 * 1024;
const UA = 'ultimate-marketing-skills reference study';

export function sniff(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length >= 12 && buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  if (buf.length >= 6 && /^GIF8[79]a$/.test(buf.toString('latin1', 0, 6))) return 'gif';
  return null;
}

export function youtubeId(url) {
  let u;
  try { u = new URL(url); } catch { return null; }
  const host = u.hostname.replace(/^www\.|^m\./, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1);
  else if (host === 'youtube.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/) || [])[1];
  return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
}

// Where to look for an entry's picture, in order. Pure: no network.
export function imagePlan(entry) {
  const plan = [];
  if (entry.image && /^https:\/\//.test(entry.image)) plan.push({ how: 'entry image', url: entry.image });
  const yt = youtubeId(entry.url || '');
  if (yt) plan.push({ how: 'YouTube thumbnail', url: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` });
  if (/^https:\/\/(www\.|m\.)?tiktok\.com\//.test(entry.url || '')) plan.push({ how: 'TikTok oEmbed', oembed: `https://www.tiktok.com/oembed?url=${encodeURIComponent(entry.url)}` });
  if (/^https:\/\//.test(entry.url || '') && !yt) plan.push({ how: 'page og:image', page: entry.url });
  return plan;
}

export function metaImage(html, base) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const want of ['og:image:secure_url', 'og:image', 'twitter:image', 'twitter:image:src']) {
    for (const t of tags) {
      const key = (t.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i) || [])[1];
      const content = (t.match(/\bcontent\s*=\s*["']([^"']+)["']/i) || [])[1];
      if (key && content && key.toLowerCase() === want) {
        try {
          const u = new URL(content.replace(/&amp;/g, '&'), base);
          if (u.protocol === 'https:') return u.href;
        } catch {}
      }
    }
  }
  return null;
}

async function getText(url, timeoutMs) {
  if (!/^https:\/\//.test(url)) throw new Error('https only');
  const res = await publicFetch(url, { headers: { 'user-agent': UA, accept: 'text/html,application/json' }, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.url.startsWith('https:')) { await res.body?.cancel(); throw new Error('redirected away from https'); }
  if (res.status !== 200) { await res.body?.cancel(); throw new Error(`HTTP ${res.status}`); }
  return { text: (await readLimited(res, TEXT_MAX)).toString('utf8'), url: res.url };
}

export async function fetchImage(url, timeoutMs = 20000) {
  if (!/^https:\/\//.test(url)) throw new Error('https only');
  const res = await publicFetch(url, { headers: { 'user-agent': UA, accept: 'image/*' }, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.url.startsWith('https:')) { await res.body?.cancel(); throw new Error('redirected away from https'); }
  if (res.status !== 200) { await res.body?.cancel(); throw new Error(`HTTP ${res.status}`); }
  const buf = await readLimited(res, IMAGE_MAX);
  const ext = sniff(buf);
  if (!ext) throw new Error('answer is not a JPEG, PNG, WebP or GIF');
  return { buf, ext, url: res.url };
}

export async function imageFor(entry, { timeoutMs = 20000 } = {}) {
  const tried = [];
  for (const step of imagePlan(entry)) {
    try {
      let url = step.url;
      if (step.oembed) url = JSON.parse((await getText(step.oembed, timeoutMs)).text).thumbnail_url;
      if (step.page) {
        const page = await getText(step.page, timeoutMs);
        url = metaImage(page.text, page.url);
      }
      if (!url) throw new Error(step.oembed ? 'no thumbnail in the answer' : 'no og:image or twitter:image in the page (a wall or a script-only page)');
      const img = await fetchImage(url, timeoutMs);
      return { ...img, how: step.how, tried };
    } catch (e) {
      tried.push(`${step.how}: ${e.message}`);
    }
  }
  return { buf: null, tried };
}

function indexLine(n, e, got) {
  const credit = `${e.name} - ${[e.maker, e.platform, e.year].filter(Boolean).join(', ')} [${e.id}]`;
  const body = [`${n}. ${credit}`, `   ${e.url}`, `   take: ${e.move}`];
  if (e.phrasing) body.push(`   talks: ${e.phrasing}`);
  body.push(got ? `   picture: ${got}` : '   picture: none fetched; open the link in the browser and look there');
  return body.join('\n');
}

// Fetch, save and tile up to nine references. Returns the sheet, the index
// and what failed, so nothing unseen is described as seen.
export async function look(entries, { out, fetcher = imageFor } = {}) {
  const dir = resolve(out || join(process.cwd(), '.ums', 'research', 'refs'));
  mkdirSync(dir, { recursive: true });
  const list = entries.slice(0, 9);
  const files = [];
  const lines = [];
  const failed = [];
  for (const [i, e] of list.entries()) {
    const r = await fetcher(e);
    if (r.buf) {
      const f = join(dir, `${String(i + 1).padStart(2, '0')}-${e.id}.${r.ext}`);
      writeFileSync(f, r.buf);
      files.push(f);
      lines.push(indexLine(files.length, e, `${f} (${r.how})`));
    } else {
      failed.push({ id: e.id, url: e.url, tried: r.tried });
      lines.push(indexLine('-', e, null));
    }
  }
  const sheet = files.length ? tileImages(files, join(dir, 'sheet.png')).out : null;
  const index = join(dir, 'index.md');
  writeFileSync(index, [
    '# Reference sheet',
    '',
    sheet ? `Sheet: ${sheet}. Tiles are numbered left to right, top to bottom, in the order below.` : 'No picture could be fetched; open each link in the browser.',
    'Read the sheet first. For each tile write the one move worth taking, how it talks, and what not to copy.',
    'These files are for private study only: credit the maker, never repost or reuse the image.',
    '',
    ...lines,
    '',
  ].join('\n'));
  return { dir, sheet, index, files, failed };
}

// Tiles a folder of screenshots (for example nine frames of a public video
// captured in the browser) into one 3x3 sheet, in file-name order.
export function lookFolder(folder, { out } = {}) {
  const dir = resolve(folder);
  if (!existsSync(dir)) throw new Error(`not found: ${dir}`);
  const files = readdirSync(dir)
    .filter((n) => /\.(png|jpe?g|webp)$/i.test(n) && !/^sheet/i.test(n))
    .sort()
    .map((n) => join(dir, n));
  if (!files.length) throw new Error(`no png, jpg or webp files in ${dir}`);
  const sheetFile = out || join(dir, 'sheet.png');
  return { ...tileImages(files, sheetFile), used: files.slice(0, 9), skipped: files.slice(9) };
}
