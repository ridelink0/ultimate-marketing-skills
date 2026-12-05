// CREDITS.md, generated from the data so nothing UMS learns from goes
// uncredited: every source the references cite (data/sources.json), every
// real example in the reference corpus (data/corpus.json), and every pack and
// MCP server UMS hands work to (data/integrations.json). Same idea as
// Ultimate Frontend Skills' `webdesign.mjs credits`.
//
//   ums credits            write CREDITS.md
//   ums credits --check    fail if CREDITS.md is stale or a reference cites
//                          a link that is not in data/sources.json
//   ums refs [words] [--format f] [--type t] [--platform p]
//                          query the corpus: real examples to look at first

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = join(ROOT, 'skills', 'ultimate-marketing-skills');
const DATA = join(SKILL, 'data');
const OUT = join(ROOT, 'CREDITS.md');

export const KINDS = ['verified', 'measured', 'reported', 'practice'];
export const FORMATS = ['video', 'post', 'carousel', 'photo', 'email', 'launch', 'store', 'ad', 'community'];

const TOPIC_TITLES = {
  video: 'Video',
  platforms: 'Platforms and feeds',
  photo: 'Photos and images',
  email: 'Email',
  copy: 'Copy and voice',
  launch: 'Launches and communities',
  ads: 'Ads and creative research',
  search: 'Search and AI answers',
  compliance: 'Law, disclosure and AI labels',
  measure: 'Measurement',
  sales: 'Sales',
  claude: 'Claude, MCP and agents',
};
const FORMAT_TITLES = {
  video: 'Videos',
  post: 'Posts and threads',
  carousel: 'Carousels and slideshows',
  photo: 'Photos',
  email: 'Emails',
  launch: 'Launches',
  store: 'Store pages',
  ad: 'Ads',
  community: 'Communities',
};

const read = (name) => JSON.parse(readFileSync(join(DATA, name), 'utf8'));

export function loadAll() {
  return {
    sources: read('sources.json').sources,
    corpus: read('corpus.json').entries,
    integrations: read('integrations.json'),
  };
}

// Every problem with the data, as strings. Empty means clean.
export function validate({ sources, corpus }) {
  const errs = [];
  const seen = new Set();
  for (const s of sources) {
    if (!s.id || seen.has(s.id)) errs.push(`source id missing or duplicate: ${s.id}`);
    seen.add(s.id);
    if (!/^https:\/\//.test(s.url || '')) errs.push(`source ${s.id}: url must be https`);
    if (!s.title || !s.publisher) errs.push(`source ${s.id}: title and publisher required`);
    if (!KINDS.includes(s.kind)) errs.push(`source ${s.id}: kind must be one of ${KINDS.join(', ')}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.checked || '')) errs.push(`source ${s.id}: checked must be YYYY-MM-DD`);
    if (!Array.isArray(s.topics) || !s.topics.length || s.topics.some((t) => !TOPIC_TITLES[t])) errs.push(`source ${s.id}: topics must be from ${Object.keys(TOPIC_TITLES).join(', ')}`);
  }
  const cseen = new Set();
  for (const e of corpus) {
    if (!e.id || cseen.has(e.id)) errs.push(`corpus id missing or duplicate: ${e.id}`);
    cseen.add(e.id);
    if (!/^https:\/\//.test(e.url || '')) errs.push(`corpus ${e.id}: url must be https`);
    if (!e.name || !e.maker || !e.move) errs.push(`corpus ${e.id}: name, maker and move required`);
    if (!FORMATS.includes(e.format)) errs.push(`corpus ${e.id}: format must be one of ${FORMATS.join(', ')}`);
    if (e.move && e.move.length > 240) errs.push(`corpus ${e.id}: move is one line, 240 characters at most`);
  }
  return errs;
}

// Links in the references that are neither a source, a corpus entry nor an
// integration: each one is a citation with no credit.
export function uncredited({ sources, corpus, integrations }) {
  const known = new Set([
    ...sources.map((s) => norm(s.url)),
    ...corpus.map((e) => norm(e.url)),
    ...integrations.packs.map((p) => norm(p.repo)),
    ...integrations.mcp.map((m) => norm(m.url)),
    ...integrations.mcpTooling.map((m) => norm(m.docs || m.url || '')),
  ]);
  const out = [];
  const dir = join(SKILL, 'references');
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    const text = readFileSync(join(dir, f), 'utf8');
    for (const m of text.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)) {
      // https://... is a syntax placeholder in examples, not a source.
      if (/^https:\/\/\.\.\./.test(m[1])) continue;
      if (!known.has(norm(m[1]))) out.push(`${f}: ${m[1]}`);
    }
  }
  return out;
}

function norm(u) {
  return String(u).replace(/[#?].*$/, '').replace(/\/+$/, '').toLowerCase();
}

export function render({ sources, corpus, integrations }) {
  const L = [];
  L.push('# Credits', '');
  L.push(
    'Ultimate Marketing Skills learns from other people\'s work, and this file says',
    'whose. It names every source the references cite, every real campaign, video,',
    'post and email in the reference corpus, and every pack and MCP server UMS hands',
    'work to. The corpus stores each example\'s name, maker, link, platform, year and',
    'a one-line description of the move worth taking from it: no video, image,',
    'audio or copy from any of them. An entry is removed on request from its owner;',
    'open an issue naming the link. The plugin\'s MIT licence covers the plugin\'s',
    'own files only and grants nothing over any work named here.',
    '',
    'Generated by `ums credits` from `data/sources.json`, `data/corpus.json` and',
    '`data/integrations.json`; do not edit by hand. The tests fail when a reference',
    'cites a link that is not credited here.',
    '',
  );

  L.push(`## Packs and plugins (${integrations.packs.length})`, '');
  for (const p of integrations.packs) {
    L.push(`- [${p.name}](${p.repo}) - ${p.license} - ${p.domain}`);
  }
  L.push('');

  L.push(`## MCP servers (${integrations.mcp.length})`, '');
  for (const m of integrations.mcp) {
    L.push(`- [${m.name}](${m.url}) - ${m.official ? 'official' : 'community'} - ${m.use}`);
  }
  L.push('');

  L.push(`## Sources (${sources.length})`, '');
  L.push('Evidence labels: verified (read on the platform\'s or regulator\'s own page),', 'measured (a dataset with a stated sample), reported (a team\'s own claim),', 'practice (advice without data).', '');
  for (const [topic, title] of Object.entries(TOPIC_TITLES)) {
    const list = sources.filter((s) => s.topics[0] === topic).sort(byTitle);
    if (!list.length) continue;
    L.push(`### ${title} (${list.length})`, '');
    for (const s of list) L.push(`- [${s.title}](${s.url}) - ${s.publisher}, ${s.kind}, checked ${s.checked}`);
    L.push('');
  }

  L.push(`## Reference corpus (${corpus.length})`, '');
  for (const [format, title] of Object.entries(FORMAT_TITLES)) {
    const list = corpus.filter((e) => e.format === format).sort((a, b) => a.name.localeCompare(b.name));
    if (!list.length) continue;
    L.push(`### ${title} (${list.length})`, '');
    for (const e of list) {
      const meta = [e.maker, e.platform, e.year].filter(Boolean).join(', ');
      L.push(`- [${e.name}](${e.url}) - ${meta} - ${e.move}`);
    }
    L.push('');
  }
  return L.join('\n').replace(/\n+$/, '\n');
}

function byTitle(a, b) {
  return a.title.localeCompare(b.title);
}

export function write() {
  const all = loadAll();
  const errs = validate(all);
  if (errs.length) throw new Error(`data has problems:\n  ${errs.join('\n  ')}`);
  writeFileSync(OUT, render(all));
  return { path: OUT, sources: all.sources.length, corpus: all.corpus.length, packs: all.integrations.packs.length };
}

export function check() {
  const all = loadAll();
  const problems = [...validate(all), ...uncredited(all).map((u) => `uncredited link in ${u}`)];
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== render(all)) problems.push('CREDITS.md is stale: run ums credits');
  return problems;
}

// The corpus, filtered. Words match name, maker, move, tags and kind.
export function refs({ words = [], format, type, platform, limit = 12 } = {}) {
  const { corpus } = loadAll();
  const q = words.map((w) => String(w).toLowerCase()).filter(Boolean);
  const hits = corpus.filter((e) => {
    if (format && e.format !== format) return false;
    if (type && !(e.types || []).includes(type)) return false;
    if (platform && String(e.platform || '').toLowerCase() !== String(platform).toLowerCase()) return false;
    const hay = [e.name, e.maker, e.move, e.platform, ...(e.tags || []), ...(e.types || [])].join(' ').toLowerCase();
    return q.every((w) => hay.includes(w));
  });
  return hits.slice(0, limit);
}

export function formatRefs(list) {
  if (!list.length) return 'no corpus entries match; widen the words or drop a filter';
  return list
    .map((e) => `${e.name} - ${[e.maker, e.platform, e.year].filter(Boolean).join(', ')}\n  ${e.url}\n  move: ${e.move}${e.evidence ? `\n  seen: ${e.evidence}` : ''}`)
    .join('\n\n');
}
