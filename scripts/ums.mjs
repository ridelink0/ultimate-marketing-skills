#!/usr/bin/env node
// Ultimate Marketing Skills command line. Node 22+, built-ins only.
// Run with no arguments for the list of commands.

import { readFileSync, existsSync } from 'node:fs';
import { parseArgs, num, fail } from './lib/args.mjs';

const HELP = `ums - Ultimate Marketing Skills

Workspace and autonomy
  init [dir] --name <n> --type <t> --mode <m>   create .ums/ (brief, voice, queue, log)
  mode <advise|draft|supervised|autopilot>      change the autonomy mode (logged)
  policy                                        print what each mode may do
  queue add --platform <p> --text <t> | --file <f> [--title t] [--media f]... [--thread t]...
            [--at ISO] [--batch name] [--action a] [--ad] [--ai] [--disclosed]
  queue list [--status s] [--batch b]           queue show <id>
  queue approve <id> | --batch <name> [--from-chat "<the person's words>"]
  queue reject <id> [--reason r]                queue done <id> --url <posted url>
  run [--dry-run] [--now ISO]                   publish due, approved, allowed items

Sales
  pipeline add --name <n> [--company c] [--value v] [--next "<action>" --due YYYY-MM-DD]
  pipeline move <id> <lead|contacted|replied|call|trial|proposal|won|lost> [--next a --due d] [--note t]
  pipeline next [--today YYYY-MM-DD]          due follow-ups, then deals with no next step
  pipeline note <id> --text <t>               pipeline list

Copy
  tells <file> | --text <t>                     AI-sounding copy audit
  check --platform <p> <file> | --text <t>      length, hashtags, links, tells
  specs [platform]                              platform limits and their sources

Video (ffmpeg)
  video build <storyboard.json> --out <mp4> [--keep] [--dry-run]
  video export <in> --platform <p> --out <mp4> [--fit cover|contain] [--trim]
  video check <in> --platform <p>               video sheet <in> --out <png> [--cols 4 --rows 3]
  video frames <in> --at 0,1.5,3 --out <dir>    video safezone <platform> --out <png>
  video study <file> [--grid 3x3] [--hook] [--out dir]
                                                the video as one 3x3 sheet (via video-watch) plus a teardown
  video viral <file> [--scene 0.1]              the measurable rules of references/viral-shorts.md: black
                                                open, shot lengths, cuts per 10 s, loop match, loudness

Sound (ElevenLabs; setup in docs/elevenlabs.md)
  audio sfx "<prompt>" --out <mp3> [--seconds 0.5-30] [--influence 0-1] [--loop] [--model m]
                                                one sound effect from the ElevenLabs API (needs ELEVENLABS_API_KEY)
  audio music --mood <playful|curious|tense|warm> --seconds <s> --out <wav> [--turn <s>] [--bpm n] [--key A] [--seed n]
                                                original background music synthesised from code (no samples, no model): free for commercial use
  audio mix <video> --cues <cues.json> --out <mp4> [--target -14] [--keep-audio]
                                                place sounds at cue times, reach the loudness target, yuv420p

Email
  email check <draft.md>                        subject, preheader, unsubscribe, address, links, images, tells
  email build <draft.md> [--out dir]            email HTML (600px, dark-mode safe) plus a plain-text part
  email sequence <type> --out <dir> [--name n]  welcome, onboarding, launch, game-launch, winback drafts

Strategy and research
  advise --type <t> [--stage s] [--hours h] [--budget usd] [--json]
  adlib <query> [--country US]                  official ad-library and trend URLs to open
  doctor                                        what is installed and what it unlocks
  tools                                         the bench: which installed tool to use for each job
  browser [on|off] [platform...]                Claude publishes approved items in the signed-in browser
  mcp [on|off]                                  use MCP servers, or keep Claude off them
  needs [job]                                   what a job needs, in setup order (video, publish-x,
                                                publish-bluesky, publish-assisted, schedule, research,
                                                measure, ads, sales, email, design, plan)
  packs [--only id] [--json]                    pinned third-party skills and MCP servers
  refs [words] [--format f] [--type t] [--platform p] [--pick]
                                                real examples from the credited corpus to look at first;
                                                --pick gives three that disagree (no shared maker or lead move);
                                                --look fetches each one's picture into one 3x3 sheet [--out dir]
  look <folder>                                 tile screenshots (nine frames of a video seen in the browser) into one sheet
  lessons [add --ref r --tried t --result n --why w --rule r]
                                                what this account has learned from references; read before planning
  credits [--check]                             write CREDITS.md from the data, or check it is current
  remote                                        work from Claude Duet or the Claude app through Remote Control

Add --json to most commands for machine-readable output.`;

const args = parseArgs(process.argv.slice(2), { lists: ['media', 'thread', 'flag'] });
const [cmd, sub, ...rest] = args._;
const asJson = Boolean(args.json);
const print = (obj, text) => process.stdout.write((asJson || text === undefined ? JSON.stringify(obj, null, 2) : text) + '\n');

async function main() {
  if (!cmd || cmd === 'help' || args.help) return print(null, HELP);

  if (cmd === 'init') {
    const { init } = await import('./queue.mjs');
    const ws = init(sub || process.cwd(), { mode: args.mode || 'supervised', name: args.name || '', type: args.type || '' });
    return print({ workspace: ws.root }, `UMS workspace ready at ${ws.root}\nNext: fill in ${ws.root}/brief.md and voice.md, then run "ums advise --type ${args.type || '<type>'}".`);
  }

  if (cmd === 'mode') {
    const { workspace, setMode } = await import('./queue.mjs');
    if (!sub) fail('mode needs one of advise, draft, supervised, autopilot');
    const config = setMode(workspace(args.dir), sub, { by: args.by || 'user', quote: args['from-chat'] || '' });
    return print(config, `mode is now ${config.mode}`);
  }

  if (cmd === 'policy') {
    const { describe, MODES, ACTIONS, FORBIDDEN } = await import('./policy.mjs');
    return print({ MODES, ACTIONS, FORBIDDEN }, describe());
  }

  if (cmd === 'queue') return queueCmd();
  if (cmd === 'pipeline') return pipelineCmd();
  if (cmd === 'run') return runCmd();

  if (cmd === 'tells') {
    const { auditText, formatAudit } = await import('./tells.mjs');
    const text = args.text !== undefined ? String(args.text) : sub ? readFileSync(sub, 'utf8') : fail('tells needs a file or --text');
    const r = auditText(text);
    print(r, formatAudit(sub || 'text', r));
    process.exitCode = r.findings.some((f) => f.level === 'error') ? 1 : 0;
    return;
  }

  if (cmd === 'check') {
    if (!args.platform) fail('check needs --platform');
    const { runChecks } = await import('./checks.mjs');
    const text = args.text !== undefined ? String(args.text) : sub ? readFileSync(sub, 'utf8') : fail('check needs a file or --text');
    const r = runChecks({ platform: String(args.platform).toLowerCase(), text, title: args.title || '', media: args.media, action: 'publish_post', disclosureRequired: Boolean(args.ad || args.ai), thread: args.thread });
    const lines = [`${args.platform}: ${r.blocking} blocking, ${r.warnings} warnings`, ...r.list.map((c) => `  ${c.level === 'error' ? 'ERROR' : 'warn '} ${c.code}${c.part ? ` (part ${c.part})` : ''}: ${c.message}`)];
    print(r, lines.join('\n'));
    process.exitCode = r.blocking ? 1 : 0;
    return;
  }

  if (cmd === 'specs') {
    const { loadPlatforms } = await import('./lib/data.mjs');
    const p = loadPlatforms();
    if (sub) {
      const spec = p.platforms[sub];
      if (!spec) fail(`no platform "${sub}"; one of ${Object.keys(p.platforms).join(', ')}`);
      return print(spec);
    }
    const lines = [`Platform limits, checked ${p.checked} (verified = read on the platform's own page)`];
    for (const [id, s] of Object.entries(p.platforms)) {
      const t = s.text?.text;
      const v = s.video;
      lines.push(`  ${id.padEnd(17)} ${t ? `text ${t.max} ${t.unit}${t.verified ? '' : ' (unverified)'}` : ''}${v ? `  video ${v.recommended} ${v.maxSeconds ? `<= ${v.maxSeconds}s` : 'no length limit'}${v.verified ? '' : ' (unverified)'}` : ''}`);
    }
    lines.push(`  loudness target ${p.loudness.targetLufs} LUFS / ${p.loudness.truePeakDbtp} dBTP (working target, not a platform rule)`);
    return print(p, lines.join('\n'));
  }

  if (cmd === 'video') return videoCmd();
  if (cmd === 'audio') return audioCmd();
  if (cmd === 'email') return emailCmd();

  if (cmd === 'advise') {
    const { advise, formatAdvice } = await import('./advise.mjs');
    if (!args.type) fail('advise needs --type (game, mobile-app, saas, devtool, local-business, ecommerce, creator, website, open-source)');
    const r = advise({ type: args.type, stage: args.stage, hours: num(args.hours, 5), budget: num(args.budget, 0) });
    return print(r, formatAdvice(r));
  }

  if (cmd === 'adlib') {
    const { adLibraryLinks } = await import('./adlib.mjs');
    if (!sub) fail('adlib needs a search term');
    const links = adLibraryLinks([sub, ...rest].join(' '), { country: args.country || 'US' });
    return print(links, links.map((l) => `${l.name.padEnd(28)} ${l.url}\n${' '.repeat(29)}${l.note}`).join('\n'));
  }

  if (cmd === 'doctor') {
    const { doctor, formatDoctor } = await import('./doctor.mjs');
    const r = doctor();
    return print(r, formatDoctor(r));
  }

  if (cmd === 'tools') {
    const { bench, formatBench } = await import('./bench.mjs');
    const r = bench();
    return print(r, formatBench(r));
  }

  if (cmd === 'needs') {
    const { needs, formatNeeds } = await import('./needs.mjs');
    let mcpOff = false;
    try {
      const { workspace, readConfig } = await import('./queue.mjs');
      mcpOff = readConfig(workspace(args.dir)).mcp === 'off';
    } catch {}
    const r = needs(sub, { mcpOff });
    print(r, formatNeeds(r));
    process.exitCode = r.every((j) => j.ready) ? 0 : 1;
    return;
  }

  if (cmd === 'browser') {
    const { workspace, readConfig, setBrowserPublish } = await import('./queue.mjs');
    const ws = workspace(args.dir);
    if (sub === 'on') {
      const c = setBrowserPublish(ws, [...new Set([...(readConfig(ws).browserPublish || []), ...rest])], { by: args.by || 'user', quote: args['from-chat'] || '' });
      return print(c, `browser publishing on for: ${c.browserPublish.join(', ') || 'none'}. Claude publishes an item only after the person approves that item, in the browser where they are signed in.`);
    }
    if (sub === 'off') {
      const keep = rest.length ? (readConfig(ws).browserPublish || []).filter((p) => !rest.includes(p)) : [];
      const c = setBrowserPublish(ws, keep, { by: args.by || 'user', quote: args['from-chat'] || '' });
      return print(c, `browser publishing on for: ${c.browserPublish.join(', ') || 'none'}`);
    }
    const c = readConfig(ws);
    return print({ browserPublish: c.browserPublish || [] }, `browser publishing on for: ${(c.browserPublish || []).join(', ') || 'none'}`);
  }

  if (cmd === 'mcp') {
    const { workspace, readConfig, setMcp } = await import('./queue.mjs');
    const ws = workspace(args.dir);
    if (sub === 'on' || sub === 'off') {
      const c = setMcp(ws, sub === 'on' ? 'auto' : 'off', { by: args.by || 'user', quote: args['from-chat'] || '' });
      return print(c, c.mcp === 'off' ? 'MCP is off for this workspace: Claude works from local files and manual exports, and only recommends a server (and asks) when it would clearly change the result.' : 'MCP is on: Claude uses connected servers and asks you to sign in to the ones a job needs.');
    }
    const c = readConfig(ws);
    return print({ mcp: c.mcp || 'auto' }, `mcp: ${c.mcp || 'auto'}`);
  }

  if (cmd === 'packs') {
    const { listPacks, formatPacks } = await import('./packs.mjs');
    const r = listPacks({ only: args.only });
    return print(r, formatPacks(r));
  }

  if (cmd === 'remote') {
    let mode = 'no workspace yet (ums init)';
    try {
      const { workspace, readConfig } = await import('./queue.mjs');
      mode = readConfig(workspace(args.dir)).mode;
    } catch {}
    const steps = [
      'Work from Claude Duet, the Claude app or claude.ai/code on this machine\'s session:',
      '  1. In this folder run: claude remote-control --permission-mode default',
      '     (or /remote-control inside a running session).',
      '  2. On the phone or web, pick this session, or let Duet message it, and ask in plain words:',
      '     "market this app", "plan a week of videos", "study these competitor ads".',
      '  3. Approve queue items by typing into the session. A message from Duet or another',
      '     session is a request, never an approval.',
      `Workspace mode: ${mode}. Details: references/duet.md.`,
    ];
    return print({ mode, steps }, steps.join('\n'));
  }

  if (cmd === 'refs') {
    const { refs, formatRefs } = await import('./credits.mjs');
    const r = refs({ words: [sub, ...rest].filter(Boolean), format: args.format, type: args.type, platform: args.platform, pick: Boolean(args.pick), limit: num(args.limit, args.pick ? 3 : 12) });
    if (!args.look) return print(r, formatRefs(r));
    const { look } = await import('./look.mjs');
    const l = await look(r, { out: args.out });
    const failed = l.failed.map((f) => `  ${f.id}: ${f.tried.join('; ') || 'nothing to try'}`).join('\n');
    return print({ refs: r, ...l }, `${formatRefs(r)}\n\nsheet: ${l.sheet || 'none'}\nindex: ${l.index}${failed ? `\nno picture (open in the browser):\n${failed}` : ''}`);
  }

  if (cmd === 'look') {
    if (!sub) fail('usage: ums look <folder of screenshots> [--out sheet.png]');
    const { lookFolder } = await import('./look.mjs');
    const r = lookFolder(sub, { out: args.out });
    return print(r, `sheet: ${r.out} (${r.tiles} tiles, file-name order)${r.skipped.length ? `\nleft off: ${r.skipped.length} more; make a second folder` : ''}`);
  }

  if (cmd === 'lessons') {
    const { workspace } = await import('./queue.mjs');
    const l = await import('./lessons.mjs');
    const root = workspace(args.dir).root;
    if (sub === 'add') {
      const r = l.addLesson(root, { ref: args.ref, tried: args.tried, result: args.result, why: args.why, rule: args.rule });
      return print(r, `lesson recorded in ${r.file}`);
    }
    const r = l.readLessons(root);
    return print(r, l.formatLessons(r));
  }

  if (cmd === 'credits') {
    const c = await import('./credits.mjs');
    if (args.check) {
      const problems = c.check();
      print({ problems }, problems.length ? `credits problems:\n  ${problems.join('\n  ')}` : 'CREDITS.md is current and every reference link is credited');
      process.exitCode = problems.length ? 1 : 0;
      return;
    }
    const r = c.write();
    return print(r, `wrote ${r.path}: ${r.sources} sources, ${r.corpus} corpus entries, ${r.packs} packs`);
  }

  fail(`unknown command "${cmd}". Run "ums help".`);
}

async function queueCmd() {
  const q = await import('./queue.mjs');
  const ws = q.workspace(args.dir);
  if (sub === 'add') {
    let text = args.text !== undefined ? String(args.text) : '';
    if (args.file) text = readFileSync(args.file, 'utf8').trim();
    const item = q.addItem(ws, {
      platform: args.platform,
      text,
      title: args.title,
      media: args.media,
      thread: args.thread,
      at: args.at,
      batch: args.batch,
      action: args.action,
      amount: args.amount,
      disclosureRequired: Boolean(args.ad || args.ai),
      disclosed: Boolean(args.disclosed),
      flags: args.flag,
    });
    const lines = [`queued ${item.id} (${item.platform}, ${item.route} route): ${item.checks.blocking} blocking, ${item.checks.warnings} warnings`];
    for (const c of item.checks.list) lines.push(`  ${c.level === 'error' ? 'ERROR' : 'warn '} ${c.code}: ${c.message}`);
    print(item, lines.join('\n'));
    process.exitCode = item.checks.blocking ? 1 : 0;
    return;
  }
  if (sub === 'list') {
    const items = q.listItems(ws, { status: args.status, batch: args.batch });
    const lines = items.length ? items.map((i) => `${i.id}  ${i.status.padEnd(8)} ${i.platform.padEnd(10)} ${(i.at || 'unscheduled').padEnd(24)} ${String(i.text || i.title).replace(/\s+/g, ' ').slice(0, 60)}`) : ['queue is empty'];
    return print(items, lines.join('\n'));
  }
  if (sub === 'show') return print(q.getItem(ws, rest[0] || fail('show needs an id')));
  if (sub === 'approve') {
    const done = q.approve(ws, { id: rest[0], batch: args.batch, by: args.by || 'user', quote: args['from-chat'] || '' });
    return print(done, done.length ? `approved ${done.map((d) => d.id).join(', ')}` : 'nothing approved (items with blocking checks, or non-batchable actions, stay pending)');
  }
  if (sub === 'reject') return print(q.reject(ws, rest[0] || fail('reject needs an id'), args.reason || ''), `rejected ${rest[0]}`);
  if (sub === 'done') {
    if (!args.url) fail('done needs --url of the published post');
    return print(q.markPosted(ws, rest[0] || fail('done needs an id'), String(args.url)), `marked ${rest[0]} posted`);
  }
  fail('queue needs add, list, show, approve, reject or done');
}

async function pipelineCmd() {
  const { workspace } = await import('./queue.mjs');
  const p = await import('./pipeline.mjs');
  const ws = workspace(args.dir);
  if (sub === 'add') {
    const d = p.addDeal(ws, { name: args.name, company: args.company || '', value: args.value, source: args.source || '', next: args.next || '', due: args.due || '' });
    return print(d, `added ${d.id} ${d.name} (lead)`);
  }
  if (sub === 'move') {
    const d = p.moveDeal(ws, rest[0] || fail('move needs an id'), rest[1] || fail('move needs a stage'), { next: args.next || '', due: args.due || '', note: args.note || '' });
    return print(d, `${d.id} ${d.name} -> ${d.stage}`);
  }
  if (sub === 'note') return print(p.noteDeal(ws, rest[0] || fail('note needs an id'), args.text || fail('note needs --text')), 'noted');
  if (sub === 'next') {
    const r = p.due(ws, args.today);
    const lines = [...r.dated.map((d) => `${d.next.due}  ${d.id} ${d.name} (${d.stage}): ${d.next.action}`), ...r.stuck.map((d) => `no next step  ${d.id} ${d.name} (${d.stage})`)];
    return print(r, lines.length ? lines.join('\n') : 'nothing due');
  }
  if (sub === 'list' || !sub) {
    const s = p.summary(ws);
    return print(s, s.map((x) => `${x.stage.padEnd(9)} ${String(x.count).padStart(3)}  ${x.value}`).join('\n'));
  }
  fail('pipeline needs add, move, note, next or list');
}

async function emailCmd() {
  const e = await import('./email.mjs');
  const target = rest[0];
  const fmt = (head, findings) => [head, ...findings.map((f) => '  ' + (f.level === 'error' ? 'ERROR' : 'warn ') + ' ' + f.code + ': ' + f.message)].join('\n');
  if (sub === 'check') {
    if (!target) fail('email check needs a draft .md file');
    const r = e.checkDraft(readFileSync(target, 'utf8'));
    print(r, fmt(target + ': ' + (r.ok ? 'OK' : 'FAIL') + ' (' + r.kind + ', ' + r.words + ' words, ' + r.links + ' links, ' + r.images + ' images)', r.findings));
    process.exitCode = r.ok ? 0 : 1;
    return;
  }
  if (sub === 'build') {
    if (!target) fail('email build needs a draft .md file');
    const r = e.buildFile(target, args.out);
    print(r, fmt('built ' + r.html + ' (' + r.bytes + ' bytes) and ' + r.text + ': ' + (r.check.ok ? 'OK' : 'FAIL'), r.check.findings));
    process.exitCode = r.check.ok ? 0 : 1;
    return;
  }
  if (sub === 'sequence') {
    if (!target || !args.out) fail('email sequence needs <welcome|onboarding|launch|game-launch|winback> --out <dir>');
    const r = e.scaffoldSequence(target, args.out, { name: args.name || 'the product' });
    return print(r, r.name + ': ' + r.why + '\n' + r.files.join('\n') + '\nFill every [[write: ...]] line, then ums email check each file.');
  }
  fail('email needs check, build or sequence');
}

async function runCmd() {
  const q = await import('./queue.mjs');
  const { publish } = await import('./post.mjs');
  const ws = q.workspace(args.dir);
  const now = args.now ? new Date(args.now) : new Date();
  if (Number.isNaN(now.getTime())) fail(`--now is not a date: ${args.now}`);
  const report = await q.runDue(ws, { now, dryRun: Boolean(args['dry-run']), publish });
  const lines = report.length ? report.map((r) => `${r.id}  ${r.outcome}${r.needs ? ` (needs ${r.needs}: ${r.reason})` : ''}${r.url ? ` ${r.url}` : ''}${r.error ? ` ${r.error}` : ''}${r.until ? ` until ${r.until}` : ''}${r.outcome === 'browser-ready' ? `: ${r.reason}` : ''}`) : ['nothing approved and due'];
  print(report, lines.join('\n'));
  process.exitCode = report.some((r) => r.outcome === 'failed') ? 1 : 0;
}

async function audioCmd() {
  const a = await import('./audio.mjs');
  if (sub === 'sfx') {
    const r = await a.sfx({ prompt: rest.join(' '), out: args.out, seconds: args.seconds, influence: args.influence ?? 0.5, loop: Boolean(args.loop), model: args.model });
    return print(r, `saved ${r.out} (${r.bytes} bytes, ${r.seconds}s, ${r.model}); provenance in ${r.out}.json`);
  }
  if (sub === 'music') {
    const m = await import('./music.mjs');
    const r = m.music({ mood: args.mood || 'curious', seconds: num(args.seconds, 30), bpm: args.bpm ? num(args.bpm, 0) : undefined, seed: num(args.seed, 1), turn: args.turn != null ? num(args.turn, 0) : null, key: args.key || null, out: args.out });
    return print(r, `saved ${r.out}: ${r.mood}, ${r.bpm} bpm, ${r.seconds}s, ${r.notes} notes${r.turn != null ? `, lift at ${r.turn}s` : ''}. Original, free to use commercially. Put it under a voice with a cue sheet bed {"file", "under": 12} and ums audio mix --keep-audio.`);
  }
  if (sub === 'mix') {
    const r = a.mix({ video: rest[0], cueFile: args.cues, out: args.out, target: num(args.target, -14), keepAudio: Boolean(args['keep-audio']) });
    return print(r, `mixed ${r.cues} cues${r.bed ? ' and a bed' : ''} into ${r.out}: ${r.lufs === null ? 'loudness not measured' : `${r.lufs.toFixed(1)} LUFS, true peak ${r.truePeak.toFixed(1)} dBTP`}. Next: ums video check "${r.out}" --platform shorts`);
  }
  fail('audio needs sfx, music or mix');
}

async function videoCmd() {
  const v = await import('./video.mjs');
  const target = rest[0];
  if (sub === 'build') {
    if (!target || !args.out) fail('video build needs <storyboard.json> --out <file.mp4>');
    const r = v.build(target, args.out, { keep: Boolean(args.keep), dryRun: Boolean(args['dry-run']) });
    if (args['dry-run']) return print(r, r.plan.map((p) => p.join(' ')).join('\n'));
    return print(r, `built ${r.out}: ${r.size}, ${r.duration.toFixed(1)}s, ${r.scenes} scenes, ${r.cues} caption cues. Next: ums video sheet "${r.out}" --out sheet.png, then open the PNG.`);
  }
  if (sub === 'export') {
    if (!target || !args.platform || !args.out) fail('video export needs <in> --platform <p> --out <file>');
    const r = v.exportFor(target, String(args.platform), args.out, { fit: args.fit || 'cover', trim: Boolean(args.trim) });
    return print(r, `exported ${r.out} for ${r.platform} at ${r.size}`);
  }
  if (sub === 'check') {
    if (!target || !args.platform) fail('video check needs <in> --platform <p>');
    if (!existsSync(target)) fail(`not found: ${target}`);
    const r = v.check(target, String(args.platform));
    const i = r.info;
    const lines = [`${target}: ${i.width}x${i.height}, ${i.duration.toFixed(2)}s, ${i.fps} fps, ${i.vcodec}/${i.acodec || 'no audio'}${i.lufs !== undefined ? `, ${i.lufs.toFixed(1)} LUFS` : ''} -> ${r.ok ? 'OK' : 'FAIL'} for ${r.platform}`, ...r.findings.map((f) => `  ${f.level === 'error' ? 'ERROR' : 'warn '} ${f.code}: ${f.message}`)];
    print(r, lines.join('\n'));
    process.exitCode = r.ok ? 0 : 1;
    return;
  }
  if (sub === 'sheet') {
    if (!target || !args.out) fail('video sheet needs <in> --out <png>');
    const r = v.sheet(target, args.out, { cols: num(args.cols, 4), rows: num(args.rows, 3) });
    return print(r, `contact sheet ${r.out}: ${r.tiles} frames, one every ${r.every}`);
  }
  if (sub === 'frames') {
    if (!target || !args.out) fail('video frames needs <in> --at 0,1.5 --out <dir>');
    const at = String(args.at || '0').split(',').map(Number).filter((n) => Number.isFinite(n) && n >= 0);
    const r = v.frames(target, args.out, { at });
    return print(r, r.join('\n'));
  }
  if (sub === 'safezone') {
    if (!target || !args.out) fail('video safezone needs <platform> --out <png>');
    const r = v.safezone(target, args.out);
    return print(r, `${r.out}: red is where ${target} draws its own interface. ${r.note}`);
  }
  if (sub === 'study') {
    if (!target) fail('video study needs <file>');
    const { study } = await import('./watch.mjs');
    const r = study(target, { out: args.out, n: num(args.n, 9), grid: args.grid || '3x3', hook: Boolean(args.hook), engine: args.engine });
    return print(r, `studied with ${r.engine}
sheet (the video in one picture, read this): ${r.sheets.join(', ')}${r.hookFrames.length ? `
hook frames: ${r.hookFrames.length} in ${r.dir}/hook` : ''}
teardown to fill in: ${r.teardown}`);
  }
  if (sub === 'viral') {
    if (!target) fail('video viral needs <file>');
    if (!existsSync(target)) fail(`not found: ${target}`);
    const { viral, NOT_MEASURABLE } = await import('./viral.mjs');
    const r = viral(target, { scene: num(args.scene, 0.1) });
    const mark = { ok: 'ok   ', warn: 'warn ', error: 'ERROR', info: 'info ' };
    const lines = [`${target}: ${r.errors} errors, ${r.warnings} warnings (rules from references/viral-shorts.md)`,
      ...r.findings.map((x) => `  ${mark[x.level]} ${x.rule} [${x.kind}]: ${x.message}`),
      '  not measurable from the file, check by reading:', ...NOT_MEASURABLE.map((n) => `    - ${n}`)];
    print(r, lines.join('\n'));
    process.exitCode = r.errors ? 1 : 0;
    return;
  }
  fail('video needs build, export, check, sheet, frames, safezone, study or viral');
}

main().catch((err) => fail(err.message || String(err)));
