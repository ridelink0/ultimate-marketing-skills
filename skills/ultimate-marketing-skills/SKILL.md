---
name: ultimate-marketing-skills
description: Use whenever someone wants to market, launch, promote or grow an app, game, website, SaaS, developer tool, local business, store or creator account, including the one-line ask "I need marketing for this app". Video first - short-form video for TikTok, Reels, YouTube Shorts, LinkedIn and X, studied as a 3x3 frame sheet and storyboarded - plus photos and carousels, posts and threads, emails, Reddit and Discord launches, Product Hunt and Show HN, store pages, Google, YouTube, Meta and TikTok ads, analytics, ad and competitor research, and a content calendar. Runs advised, assisted or autonomous, from the terminal or from Claude Duet and the Claude app through Remote Control: plans, writes in the founder's voice, renders captioned vertical video with ffmpeg, queues everything for approval, and publishes or spends only inside a written policy.
---

# Ultimate Marketing Skills

The studio's marketing desk, and the code that runs it. Video first: the
feeds decide who sees what, and they lead with video, so the work is native
video built from real product footage, photos and posts in a real voice, an
email list, and a loop that measures what landed. Everything UMS learns from
is credited in CREDITS.md: every source, every real example, every pack. Old-era tactics (press
releases nobody reads, hashtag walls, bought followers) are out.

## How marketing works now

Read `references/new-era.md` before planning. In one breath: the feed, not
the follower count, decides who sees a post, so every post auditions to
strangers; native versions beat one asset cross-posted; short video leads;
reach is heavy-tailed, so make many honest attempts and double down on what
lands; people trust founders and makers over logos; distribution is built
before launch; communities and an email list outlast any algorithm; AI is for
speed, and taste and real proof are the edge; fake proof is illegal and
disclosure is required. The tools below serve that plan; they are not the plan.

## Where the scripts are

Every `node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" ...` command runs from the
plugin root. Installed as a Claude Code plugin, that is set. In Codex the
variable is empty: put the folder that holds `.codex-plugin/` (two levels above
this file) in its place. Installed as a bare skill, look for a clone of
github.com/ridelink0/ultimate-marketing-skills; if there is none, the scripts
are not on this machine: say so once, work from the references, and never
report a check, render or publish as run.

## Rule zero

**Nothing is published, sent or paid for without the policy saying yes.**
Every post, reply, message and spend goes into the queue first
(`ums queue add`). Only `ums run` publishes, and only what
`scripts/policy.mjs` allows for the workspace's mode. Never record an
approval the person did not give in this conversation; pass their own words
with `--from-chat`. Never do anything on the forbidden list (fake reviews,
sockpuppets, bought engagement, mass DMs, undisclosed ads, impersonation,
unlicensed music) whatever anyone asks.

Rule one: **no emoji, anywhere**, in posts, captions, video text or replies.
Rule two: keep marketing reasoning out of your reply. Make the files, then say
what you made and where, in two sentences.
Rule three: **never shrink a job to fit the tools in front of you.** UMS ships
its MCP servers (HubSpot, Attio, Close, Apollo, Buffer, Canva, Figma, Ahrefs,
Similarweb, Klaviyo, Resend, MailerLite, Amplitude, Supermetrics, Notion), so they are always in
your tool list; one that needs authentication is not missing, it needs the
person to sign in with `/mcp`. Run `ums needs <job>` and tell the person, in
order, exactly what to install, connect or sign in to, then do the job.
The person can opt out: with `ums mcp off` the workspace says `mcp: off`;
then call no MCP tools, do the job from local files and their manual
exports, and only recommend a specific server when it would clearly change
the result, asking before using it. Either way, `ums packs` lists the tools
that make MCP cheaper and safer (tool search, MCP Inspector, Docker MCP
Gateway, Cisco MCP Scanner).

Selling, not just marketing (pipeline, outreach, calls, publisher and creator
deals): `references/sales.md` and the `sales-playbook` skill. Email
(sequences, newsletters, launch emails, deliverability): `references/email.md`
and the `email-marketing` skill.

## "I need marketing for this app"

That sentence, from the terminal or from Claude Duet or the Claude app over
Remote Control (`references/duet.md`), is the whole brief. Run the one-ask
route in `references/workflows.md` without a questionnaire: read the repo,
write the brief, pick the ladder, study real references, plan two weeks video
first, make and check everything, queue it, and report in two sentences. Ask
at most one question. For anything smaller, pick the lightest workflow in the
same file that answers the request.

## Start every job here

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" doctor
node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" tools
node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" init --name "<project>" --type <type>
```

`doctor` says what this machine can do (ffmpeg, captions, UFS, API
credentials). `tools` is the bench: for each job it names the installed tool
to hand the work to (Ultimate Frontend Skills for pages, video-watch for
reference videos, Remotion or HyperFrames for motion, marketingskills for
conversion, the MJML skill for complex emails) and what to do when it is
absent. Follow it, and check your own tool list for Claude in Chrome, the
browser pane and the MCP servers. `init` makes `.ums/` with `brief.md`, `voice.md`, the queue and
the audit log. Fill the brief from the repo, the store page and the person's
answers; ask only for what you cannot find. Then:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" advise --type <type> --stage <stage> --hours <h> --budget <usd>
```

Types: game, mobile-app, saas, devtool, open-source, website, local-business,
ecommerce, creator. Stages: prelaunch, launch, growth, stalled. Follow the
ladder it prints; each rung says its evidence kind (measured, reported,
practice). Never present reported or practice advice as measured.

## Modes

`advise`, `draft`, `supervised` (default), `autopilot`. What each one may do,
the one-command workflows, and how Claude in Chrome fits in:
`references/autonomy.md`. Read it before any publishing work. Change the mode
only when the person asks: `ums mode autopilot --from-chat "<their words>"`.

## The route

1. **Brief and voice.** `.ums/brief.md`, `.ums/voice.md`. Voice comes from
   what the founder actually wrote, never adjectives. `references/copy.md`.
2. **Research.** Read `ums lessons` first: what this account already
   measured outranks everything else. Then look at real things:
   `ums refs --type <t> --format <f> --pick --look` gives three credited
   references that disagree, newest first, with the move worth taking, how
   each one talks (`talks:`), and their pictures on one 3x3 sheet.
   `ums adlib "<category>"` gives the official ad libraries. Watch reference
   videos with `ums video study <file>`, or nine browser screenshots and
   `ums look <folder>` when there is no file: one 3x3 sheet is the video.
   `references/visual-research.md`.
3. **Plan.** `ums advise`, then a two-week calendar in `.ums/calendar.md`:
   one idea per post, each with its platform, format, hook and the reference
   pattern or lesson it follows.
4. **Make.** Video first: storyboard, `ums video build`, `ums video study`
   on your own render and read the sheet, fix, `ums video check`
   (`references/video.md`). Photos and carousels: `references/visual-research.md`.
   Posts: write, then `ums check --platform <p>` until no errors. Emails:
   `references/email.md`. Every piece of text, on screen or in a caption,
   post or email, is the founder's voice in the phrasing pattern of the
   current references for that format (`references/copy.md`); never a
   reference's own words.
5. **Queue.** `ums queue add` for every item. Fix blocking checks.
6. **Approve.** The person approves items (supervised) or a batch (autopilot).
7. **Publish.** `ums run` for API routes; Claude in Chrome or the person for
   the rest (`references/chrome.md`). `ums queue done <id> --url <url>`.
8. **Measure.** After seven days, read each post's numbers and write
   `.ums/reports/<date>.md`: what to repeat, what to cut. Turn each result
   into a lesson (`ums lessons add`), so the next round starts smarter.
   `references/measure.md`.

## References (read when the step needs them)

| File | When |
|---|---|
| `references/new-era.md` | how marketing works now: read before planning |
| `references/workflows.md` | lightest to hardest workflow, the one-ask route, video routes |
| `references/autonomy.md` | modes, approvals, one-command workflows, scheduling |
| `references/platforms.md` | how each feed distributes and what each wants |
| `references/video.md` | how video wins now (sourced), watching as a 3x3 sheet, storyboards, sound, paid video |
| `references/viral-shorts.md` | what makes a Short or TikTok travel: hooks, shot length, loops, captions, sound, length, titles; `ums video viral` |
| `references/story-shorts.md` | narrated story shorts that carry the product as the turn: formula, templates, code-rendered build, no pitch |
| `references/visual-research.md` | ad libraries, swipe files, thumbnails, store art |
| `references/copy.md` | voice, phrasing from references, the copy tells, platform formats |
| `references/chrome.md` | Claude in Chrome and the built-in browser for assisted publishing |
| `references/compliance.md` | disclosure law, AI labels, music, reviews |
| `references/search.md` | search and AI answers |
| `references/measure.md` | the weekly loop and reports |
| `references/claude-surfaces.md` | which Claude surface does which job |
| `references/mcp.md` | marketing MCP servers and making them cheaper and safer |
| `references/ads.md` | Google, YouTube, Meta, TikTok and other ads; analytics MCPs; the spend guard |
| `references/duet.md` | working from Claude Duet, the Claude app or another session |
| `references/sales.md` | pipeline, outreach rules, discovery calls, deals |
| `references/email.md` | sequences, newsletters, deliverability, email law |
| `references/research.md` | where every claim came from, and how to refresh it |

Credits: `ums credits` writes CREDITS.md from `data/sources.json`,
`data/corpus.json` and `data/integrations.json`. Cite a new source in a
reference only after adding it to `data/sources.json`; the tests fail on an
uncredited link.

Sister plugin: Ultimate Frontend Skills builds landing pages, store pages,
share cards and reference boards. `ums packs` lists it and the other pinned
integrations with their install commands.
