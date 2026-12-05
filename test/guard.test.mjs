import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { isSpendCall, isPublishCall, decide } from '../hooks/spend-guard.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('spend calls are told apart from reads and pausing', () => {
  for (const t of ['mcp__meta-ads__create_campaign', 'mcp__tiktok-ads__update_budget', 'mcp__google-ads__mutate', 'mcp__claude_ai_Meta_Ads__ads_create', 'mcp__meta-ads__set_status']) {
    assert.equal(isSpendCall(t), true, t);
  }
  for (const t of ['mcp__meta-ads__get_insights', 'mcp__meta-ads__pause_ad', 'mcp__tiktok-ads__list_campaigns', 'mcp__hubspot__create_contact', 'Bash', 'mcp__posthog__create_insight']) {
    assert.equal(isSpendCall(t), false, t);
  }
  assert.equal(isPublishCall('mcp__buffer__create_post'), true);
  assert.equal(isPublishCall('mcp__opusclip__schedule_clip'), true);
  assert.equal(isPublishCall('mcp__buffer__list_posts'), false);
  assert.equal(isPublishCall('mcp__canva__create_design'), false);
});

function ws(items) {
  const dir = mkdtempSync(join(tmpdir(), 'ums-guard-'));
  const q = join(dir, '.ums', 'queue');
  mkdirSync(q, { recursive: true });
  items.forEach((it, i) => writeFileSync(join(q, `20261204-00000${i}.json`), JSON.stringify(it)));
  return dir;
}

test('a spend is refused without an approved paid_spend item and allowed with one', () => {
  const none = ws([{ action: 'paid_spend', status: 'pending', amount: 50 }, { action: 'publish_post', status: 'approved' }]);
  const d = decide({ tool_name: 'mcp__meta-ads__create_campaign', cwd: none });
  assert.equal(d.hookSpecificOutput.permissionDecision, 'deny');
  assert.match(d.hookSpecificOutput.permissionDecisionReason, /paid_spend/);
  const ok = ws([{ action: 'paid_spend', status: 'approved', amount: 50 }]);
  assert.equal(decide({ tool_name: 'mcp__meta-ads__create_campaign', cwd: ok }), null);
  assert.equal(decide({ tool_name: 'mcp__meta-ads__get_insights', cwd: none }), null);
});

test('a vendor publish is refused without an approved post and allowed with one', () => {
  const none = ws([{ action: 'paid_spend', status: 'approved', amount: 10 }]);
  assert.equal(decide({ tool_name: 'mcp__buffer__create_post', cwd: none }).hookSpecificOutput.permissionDecision, 'deny');
  const ok = ws([{ action: 'publish_post', status: 'approved' }]);
  assert.equal(decide({ tool_name: 'mcp__buffer__create_post', cwd: ok }), null);
});

test('the hook runs as a script, is registered for MCP tools, and fails open on bad input', () => {
  const script = join(ROOT, 'hooks', 'spend-guard.mjs');
  const deny = spawnSync(process.execPath, [script], { input: JSON.stringify({ tool_name: 'mcp__tiktok-ads__create_campaign', cwd: tmpdir() }), encoding: 'utf8' });
  assert.equal(deny.status, 0);
  assert.equal(JSON.parse(deny.stdout).hookSpecificOutput.permissionDecision, 'deny');
  const junk = spawnSync(process.execPath, [script], { input: 'not json', encoding: 'utf8' });
  assert.equal(junk.status, 0);
  assert.equal(junk.stdout, '');
  const hooks = JSON.parse(readFileSync(join(ROOT, 'hooks', 'hooks.json'), 'utf8')).hooks;
  assert.equal(hooks.PreToolUse[0].matcher, 'mcp__.*');
  assert.match(hooks.PreToolUse[0].hooks[0].command, /spend-guard\.mjs/);
});
