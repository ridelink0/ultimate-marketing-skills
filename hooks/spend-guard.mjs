#!/usr/bin/env node
/* ultimate-marketing-skills PreToolUse hook: the ad-spend and publish guard.
   The official ad MCP servers (Meta, TikTok, Google Ads, Microsoft) can
   create campaigns, activate them and raise budgets. UMS's rule zero says no
   money moves without the person's approval of that spend, so a write call to
   an ad server is refused unless the workspace queue holds an approved
   paid_spend item that has not been carried out yet. Reads, reports and
   pausing pass through. Silent for every other tool. Never fails the call on
   its own error: an unreadable input is let through to the normal
   permission prompt. Vendor publish tools (Buffer, OpusClip, Descript and
   the like) get the same treatment against an approved, unposted queue item. */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const AD_SERVER = /(^|[-_])(meta|facebook|fb|instagram|google[-_]?ads|gads|tiktok|microsoft[-_]?ads|bing[-_]?ads|linkedin[-_]?ads|pinterest|reddit[-_]?ads|snap(chat)?|apple[-_]?ads|search[-_]?ads|ads)([-_]|$)/i;
const READ = /^(get|list|search|read|fetch|describe|report|query|insights?|preview|estimate|validate|lookup|find|show|count|check)([-_]|[A-Z]|$)/i;
const SPEND = /(create|update|edit|modify|delete|remove|mutate|set|activate|enable|unpause|resume|publish|launch|budget|bid|duplicate|copy|apply|confirm|execute|submit|schedule|extend|target|status)/i;
const SAFE = /^(pause|disable|archive)([-_]|[A-Z]|$)/i;
export const PUBLISH_SERVER = /(^|[-_])(buffer|opusclip|opus|descript|creatomate|shotstack|postiz|hootsuite|later|klap|vizard)([-_]|$)/i;
const PUBLISH = /(publish|post|schedule|share|send|upload_to|social)/i;

export function isSpendCall(toolName) {
  if (!toolName || !toolName.startsWith('mcp__')) return false;
  const parts = toolName.split('__');
  const server = parts[1] || '';
  const tool = parts.slice(2).join('__');
  if (!AD_SERVER.test(server)) return false;
  if (READ.test(tool) || SAFE.test(tool)) return false;
  return SPEND.test(tool);
}

export function isPublishCall(toolName) {
  if (!toolName || !toolName.startsWith('mcp__')) return false;
  const parts = toolName.split('__');
  const tool = parts.slice(2).join('__');
  if (!PUBLISH_SERVER.test(parts[1] || '')) return false;
  if (READ.test(tool)) return false;
  return PUBLISH.test(tool);
}

export function approvedSpend(cwd, action = 'paid_spend') {
  const dir = join(cwd, '.ums', 'queue');
  if (!existsSync(dir)) return [];
  const out = [];
  for (const f of readdirSync(dir)) {
    if (!/^[0-9]{8}-[0-9a-f]{6}\.json$/.test(f)) continue;
    try {
      const it = JSON.parse(readFileSync(join(dir, f), 'utf8'));
      if ((action === 'any' ? it.action !== 'paid_spend' : it.action === action) && it.status === 'approved') out.push(it);
    } catch {}
  }
  return out;
}

export function decide({ tool_name, cwd }) {
  if (isPublishCall(tool_name)) {
    if (approvedSpend(cwd || process.cwd(), 'any').length) return null;
    return {
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason:
          `UMS publish guard: ${tool_name} can publish or schedule posts. Queue the post first (ums queue add), ` +
          'get the approval of the person (ums queue approve <id> --from-chat "<their words>"), then call the tool and mark the item done.',
      },
    };
  }
  if (!isSpendCall(tool_name)) return null;
  if (approvedSpend(cwd || process.cwd()).length) return null;
  return {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason:
        `UMS spend guard: ${tool_name} can create, activate or change paid ads. ` +
        'Queue the exact change first (ums queue add --action paid_spend --amount <usd> --text "<what changes>"), ' +
        'show it to the person, record their approval with ums queue approve <id> --from-chat "<their words>", ' +
        'then call the tool and mark the item done. Reads, reports and pausing are not blocked.',
    },
  };
}

if (process.argv[1] && process.argv[1].endsWith('spend-guard.mjs')) {
  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (d) => { raw += d; if (raw.length > 1048576) process.exit(0); });
  process.stdin.on('end', () => {
    try {
      const r = decide(JSON.parse(raw));
      if (r) process.stdout.write(JSON.stringify(r));
    } catch {}
  });
  process.stdin.on('error', () => process.exit(0));
}
