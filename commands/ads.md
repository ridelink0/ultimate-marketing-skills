---
description: Research, read and draft paid ads on Google, YouTube, Meta, TikTok and others; nothing spends until the person approves that change
argument-hint: "<what to promote, budget, platforms> [--research-only]"
---

Use the `ultimate-marketing-skills` skill for everything below and follow its rule zero:
nothing is published, sent or paid for unless `scripts/policy.mjs` allows it. No emoji.

The text typed with this command is the request (Claude Code appends it below as
ARGUMENTS; in Codex it is the rest of the message).

`${CLAUDE_PLUGIN_ROOT}` is this plugin's folder. Codex leaves it empty: put the folder
that holds `.codex-plugin/` in its place in every command.

Read references/ads.md first. Then:

1. `node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" needs ads` and tell the person, in order, what to sign in to.
2. Research: `node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" adlib "<category>"`; open the libraries; study the
   longest-running competitor ads; `video study` any file the person may use.
3. Read what already ran: reports from the connected ad and analytics MCP servers, read-only.
4. Draft: creative (references/video.md, paid video), targeting and budget as files in `.ums/ads/`.
   Boost what worked organically first; creator posts run as Spark or partnership ads, disclosed.
5. Queue every money-moving change as its own item:
   `node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" queue add --action paid_spend --amount <usd> --platform <p> --text "<exact change>"`.
   The spend guard refuses ad-server writes until such an item is approved.
6. Show the queue. Record each approval only with the person's own words (`--from-chat`), make the
   call, then `queue done <id>`. Report in two sentences: what is drafted, what waits for approval.
