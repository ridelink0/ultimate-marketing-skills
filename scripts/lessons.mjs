// The lessons file: how a reference turns into a better next post.
//
// Every time Claude takes a move from a reference, ships its own version and
// reads the numbers, it records one lesson in .ums/lessons.md in five parts:
// the reference, what we tried, what happened, why we think so, and the rule
// for next time. Before planning, Claude reads the rules back (ums lessons)
// and lets them outrank general advice, because they were measured on this
// account. Same shape as the field tests in Ultimate Frontend Skills.

import { existsSync, mkdirSync, readFileSync, appendFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const PARTS = ['ref', 'tried', 'result', 'why', 'rule'];

const HEADER = `# Lessons

One entry per thing we tried. Written after the numbers are in, never before.
Five parts: the reference it came from, what we tried, what happened (numbers
against this account's usual), why we think so (mark guesses as guesses), and
the rule for next time. Claude reads the rules before every plan
(\`ums lessons\`); a rule measured here outranks general advice.
`;

export function lessonsFile(root) {
  return join(root, 'lessons.md');
}

export function addLesson(root, fields, { date = new Date().toISOString().slice(0, 10) } = {}) {
  const missing = PARTS.filter((p) => p !== 'why' && !String(fields[p] || '').trim());
  if (missing.length) throw new Error(`a lesson needs --${missing.join(', --')}; --why is optional but say "guess" when it is one`);
  for (const p of PARTS) if (/\n/.test(String(fields[p] || ''))) throw new Error(`--${p} must be one line`);
  mkdirSync(root, { recursive: true });
  const file = lessonsFile(root);
  if (!existsSync(file)) writeFileSync(file, HEADER);
  const entry = [
    '',
    `## ${date}: ${fields.tried.trim().slice(0, 80)}`,
    '',
    `- Reference: ${fields.ref.trim()}`,
    `- Tried: ${fields.tried.trim()}`,
    `- Result: ${fields.result.trim()}`,
    `- Why: ${String(fields.why || 'not known yet').trim()}`,
    `- Rule: ${fields.rule.trim()}`,
    '',
  ].join('\n');
  appendFileSync(file, entry);
  return { file, date };
}

export function readLessons(root) {
  const file = lessonsFile(root);
  if (!existsSync(file)) return { file, count: 0, rules: [] };
  const text = readFileSync(file, 'utf8');
  const blocks = text.split(/\n## /).slice(1);
  const rules = blocks.map((b) => {
    const date = b.slice(0, 10);
    const rule = (b.match(/^- Rule: (.+)$/m) || [])[1];
    const ref = (b.match(/^- Reference: (.+)$/m) || [])[1];
    return rule ? { date, rule, ref } : null;
  }).filter(Boolean);
  return { file, count: blocks.length, rules };
}

export function formatLessons(r) {
  if (!r.count) {
    return `no lessons yet (${r.file}).\nAfter a post's numbers are in: ums lessons add --ref <corpus id or url> --tried "<what we did>" --result "<numbers vs usual>" --why "<reason, or guess>" --rule "<what we do next time>"`;
  }
  return [`${r.rules.length} rules from ${r.count} lessons, newest last. Apply them before general advice:`, ...r.rules.map((x) => `- ${x.rule} (${x.date}; from ${x.ref})`)].join('\n');
}
