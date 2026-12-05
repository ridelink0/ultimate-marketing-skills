# Ultimate Marketing Skills

**UMS for Claude.** Say "I need marketing for this app" and Claude does it:
reads the project, picks the approach for its type, hours and budget, studies
real examples, plans two weeks video first, makes the videos, photos, posts
and emails in your voice, checks every one against the platform's own limits,
and queues it all. Then it publishes, or spends, as much as you allow, and not
a post more. Works from Claude Code, Codex, Claude in Chrome, and from Claude
Duet or the Claude app on your phone through Remote Control.

Plugin id `ultimate-marketing-skills`. Sister plugin to
[Ultimate Frontend Skills](https://github.com/ridelink0/ultimate-frontend-skills),
which builds the landing pages, store pages and share cards UMS points people at.

## Install

Claude Code:

```bash
claude plugin marketplace add ridelink0/ultimate-marketing-skills
claude plugin install ultimate-marketing-skills@ultimate-marketing-skills
```

Needs Node 22 or newer. Video needs ffmpeg
(`winget install Gyan.FFmpeg`, `brew install ffmpeg-full` on macOS since the
plain Homebrew build has no libass for on-screen text, or `apt install ffmpeg`).
Then ask Claude to run `/ultimate-marketing-skills:doctor`.

## Try it

Prompts that work on a fresh install:

- "I need marketing for this app." (the whole job; at most one question)
- "Study this competitor's ad and tell me what to steal." with a video file
  (`ums video study`: the video becomes one 3x3 sheet Claude reads)
- "Market my game. It's a cozy farming roguelike, the Steam page is live, I
  have six hours a week and no budget." (`/ultimate-marketing-skills:market`)
- "Make a 20-second TikTok from these three screenshots of my app, with
  captions, and check it for Reels and Shorts too."
  (`/ultimate-marketing-skills:video`)
- "What should I do to get my first 100 users for this SaaS?"
  (`/ultimate-marketing-skills:advise`)

## Lightest to hardest

UMS picks the lightest workflow that answers the request, the way Ultimate
Frontend Skills picks a route
([workflows](skills/ultimate-marketing-skills/references/workflows.md)):

| You ask | What happens | Time |
|---|---|---|
| one post | written in your voice, checked, queued | minutes |
| "what should this video be?" | the reference studied as a 3x3 sheet, a teardown, a storyboard and shot list | minutes |
| a short from a recording | captions, cuts, export per platform, checked | under an hour |
| a week | calendar, every post, every storyboard | an hour, plus filming |
| "market this app" | brief, ladder, research, two weeks, everything made and queued | an afternoon |
| a launch | Product Hunt, Show HN, Steam Next Fest, Kickstarter runbooks and assets | days |
| ads | research, reports, drafts; nothing spends until you approve the change | days |
| autopilot | the weekly loop: measure, repeat what landed, next batch | ongoing |

Video routes run the same way, lightest first: text over real footage
(ffmpeg), photo slideshows, screen-recorded demos with local captions
(whisper.cpp), founder-to-camera cuts, long-to-short clipping (OpusClip,
Descript or Klap MCP, or whisper plus ffmpeg), motion graphics (HyperFrames,
or Remotion through Ultimate Frontend Skills), creator videos. Real footage of
the real product first: the platforms reward original content.

## Watching video

Claude cannot play a video, so UMS turns one into a single picture: a 3x3
contact sheet, nine timestamped frames from start to end, and that sheet is
the reference Claude reads. `ums video study <file>` hands the file to the
[video-watch](https://github.com/ridelink0/video-watch) plugin when it is
installed (sized to fit Claude's vision budget) and uses its own ffmpeg sheet
otherwise, then writes a teardown for Claude to fill in: the first three
seconds, cuts, captions, sound, proof, call to action, and the one move worth
taking. It does the same to its own renders before you see them.

References are pictures too. `ums refs --pick --look` takes three credited
references that disagree, newest first, fetches each one's picture (a YouTube
thumbnail, an email or store screenshot, a page's preview image) for private
study, and tiles them into the same 3x3 sheet with an index of who made each
one. A public video with no file is watched in the browser: nine screenshots,
then `ums look <folder>` makes the sheet.

## How it gets better

Every reference teaches two things: the move worth taking, and how it talks,
meaning the hook wording pattern, the on-screen text and the caption shape. Claude
writes in the founder's voice and in the phrasing the current references for
that format use, and never in a reference's own words. Then the numbers
decide: after each week, every result becomes a lesson in `.ums/lessons.md`
(`ums lessons add`, in five parts: the reference, what we tried, what
happened, why, and the rule for next time), and every plan starts by reading
them back (`ums lessons`). A rule measured on your account outranks any
reference.

## From your phone: Claude Duet and Remote Control

Run `claude remote-control` in the project folder once. Then Claude Duet, the
Claude app or claude.ai/code reaches that session, with UMS, ffmpeg and the
queue on your machine, and you can ask for the work in plain words and approve
items by typing. A message from Duet or another session is treated as a
request, never as an approval. `ums remote` prints the steps;
[duet](skills/ultimate-marketing-skills/references/duet.md) has the detail.

## Ads and analytics

Google and YouTube, Meta, TikTok and Microsoft ads, through their official MCP
servers (Meta and TikTok ship with the plugin); PostHog, Plausible, Mixpanel,
Amplitude and Google Analytics for the numbers. Reading reports and drafting
campaigns are free. A PreToolUse hook refuses any ad-server call that creates,
activates or raises spend, and any vendor tool that publishes, until the
queue holds an approved item for it. [ads](skills/ultimate-marketing-skills/references/ads.md).

## How autonomous is it?

You pick, per project, and can change it any time. The rules are code
(`scripts/policy.mjs`) with tests, not a promise in a prompt.

| Mode | What happens without you | What waits for you |
|---|---|---|
| `advise` | Claude researches and writes the plan | everything else |
| `draft` | Claude writes posts and renders videos on disk | anything leaving your machine |
| `supervised` (default) | everything up to the queue; approved items publish through an API | each item's approval; the publish button on platforms without an API route |
| `autopilot` | you approve a week's batch once; approved posts go out on schedule inside daily caps | replies, DMs, spending, account changes, deletions |

**Fully autonomous** means autopilot plus a schedule: Claude Code's
`/schedule`, a Claude Desktop scheduled task, or plain cron runs
`/ultimate-marketing-skills:autopilot`. It publishes the approved batch,
reads last week's numbers, writes a report, drafts next week and asks you to
approve it. X (text and threads) and Bluesky (text and images) publish
through their official APIs with your own keys.

**No API keys?** `ums browser on <platform>` lets Claude publish each
approved item itself in the browser where you are already signed in (Claude
in Chrome, or Computer Use), for X, Bluesky, TikTok, Instagram, YouTube and
Threads. Never for LinkedIn, Reddit, Hacker News or Product Hunt, whose rules
ban automated posting.

**Partly autonomous** is everything else, and most of the value. TikTok,
Instagram, YouTube, LinkedIn, Reddit, Hacker News and Product Hunt either
require a person at publish time or ban automated posting. There, UMS renders
the file, writes and checks the caption, and Claude in Chrome opens the
composer and fills it in. You press publish.

**Never, in any mode:** fake or bought reviews, sockpuppet accounts, bought
engagement, mass DMs, undisclosed ads, impersonation, unlicensed music.
`ums policy` prints the list and the law behind each line.

Full detail: [autonomy](skills/ultimate-marketing-skills/references/autonomy.md).

## What it teaches

UMS teaches Claude how marketing works now, before it hands Claude any tool:
the feed decides reach, native beats repurposed, short video leads, many
honest attempts beat one perfect campaign, founders and makers beat logos,
distribution is built before launch, owned channels outlast algorithms, AI
is for speed while taste and proof are the edge, and fake proof is illegal.
Each principle is sourced in
[references/new-era.md](skills/ultimate-marketing-skills/references/new-era.md).

## What it does

- **Advises.** `ums advise --type game --hours 6` returns the tactic ladder
  for your project type, stage, hours and budget, each rung labelled
  measured, reported or practice, with its source.
- **Makes video.** A storyboard becomes a captioned 1080x1920 video with
  push-ins on stills, ducked voiceover and music, normalised to -14 LUFS.
  `ums video check` holds it against TikTok, Reels, Shorts, the App Store
  and Steam; `ums video sheet` makes a contact sheet so Claude can look at
  its own render before you do.
- **Writes like you.** Voice comes from things you wrote. `ums tells` catches
  the phrases that make copy read as machine-written; `ums check` adds each
  platform's length, hashtag and link rules and flags missing disclosures.
- **Researches visually.** `ums adlib "<category>"` opens the official ad
  libraries and trend pages; Claude reads them in Chrome and builds a board of
  what is working this month.
- **Queues and publishes.** Every post is a file in `.ums/queue/`, every
  approval and publish a line in `.ums/log.jsonl`.
- **Knows its neighbours.** `ums packs` lists pinned skills (marketingskills,
  Anthropic's marketing plugin, ECC, HyperFrames, Remotion, UFS) and the
  official marketing MCP servers (HubSpot, Buffer, Canva, Ahrefs, Similarweb,
  Klaviyo, Supermetrics, Google Analytics), plus the tools that make MCP
  cheaper and safer. It prints installs; it never runs them.
- **Ships its MCP servers.** HubSpot, Attio, Close, Apollo, Buffer, Canva,
  Figma, Ahrefs, Similarweb, Klaviyo, Resend, MailerLite, Amplitude, Supermetrics, Notion,
  Meta Ads, TikTok Ads, PostHog, Plausible and Mixpanel come
  with the plugin, so Claude always knows they exist. Each stays idle until
  you sign in with `/mcp`. `ums needs <job>` lists, in order, what a job needs
  and what is still missing, so Claude asks for the right thing instead of
  doing less. Prefer no MCP at all? `ums mcp off` keeps Claude off them; it
  works from your exports and only recommends a server, and asks, when one
  would clearly change the result. `ums packs` keeps the tools that make MCP
  cheaper and safer either way.
- **Runs email.** `ums email sequence` drafts welcome, onboarding, launch,
  game-launch and win-back sequences; `ums email check` holds each draft to
  CAN-SPAM, PECR and CASL and the Gmail and Yahoo sender rules; `ums email build`
  turns it into styled email HTML (three themes, logo, hero image, cards,
  image-beside-text sections, dark mode) plus a plain-text part. Klaviyo, Resend and
  MailerLite ship as MCP servers for sending, after you approve each send.
- **Sells, too.** A local pipeline (`ums pipeline`), discovery-call prep,
  one-to-one outreach drafts checked against CAN-SPAM, UK PECR and the Gmail,
  Yahoo and Outlook sender rules, and publisher and creator deal notes. A
  person sends every message.

## Slash commands

| Command | Does |
|---|---|
| `/ultimate-marketing-skills:market` | the whole job, brief to queue |
| `/ultimate-marketing-skills:advise` | the approach for this project |
| `/ultimate-marketing-skills:video` | one short video, built, checked and queued |
| `/ultimate-marketing-skills:visual-research` | what is working in the category now |
| `/ultimate-marketing-skills:autopilot` | the weekly loop |
| `/ultimate-marketing-skills:queue` | list, approve, reject, mark posted |
| `/ultimate-marketing-skills:launch` | launch week, every post ready |
| `/ultimate-marketing-skills:copy-check` | copy audit and platform check |
| `/ultimate-marketing-skills:specs` | platform limits with sources |
| `/ultimate-marketing-skills:doctor` | what this machine can do, and the tool bench |
| `/ultimate-marketing-skills:packs` | integrations and MCP servers |
| `/ultimate-marketing-skills:sell` | pipeline, outreach drafts, call prep |
| `/ultimate-marketing-skills:email` | sequences, newsletters, launch emails |
| `/ultimate-marketing-skills:ads` | ad research, reports and drafts; spend only after approval |

## Using it with Claude

UMS is written for Claude and plays to each Claude surface: Claude Code runs
the scripts and renders; Claude reads its own contact sheets; Claude in Chrome
does ad-library research and fills composers; Claude Code `/schedule` routines
run the weekly loop; Claude artifacts turn `.ums/reports/` into a dashboard
the team can open; Claude's MCP connectors bring in real numbers. See
[which Claude does which job](skills/ultimate-marketing-skills/references/claude-surfaces.md).

## Credits

[CREDITS.md](CREDITS.md) names every source the references cite, every real
video, post, email, launch and store page in the reference corpus, and every
pack and MCP server UMS hands work to, so the work this plugin learns from is
visible. It is generated from the data (`ums credits`) and checked in tests,
so a link cannot enter a reference without entering the credits.

### The corpus, and what it is not

The reference corpus (`skills/ultimate-marketing-skills/data/corpus.json`)
stores, for each real example, its name, maker, link, platform, year, the
project types it fits, what was checked and when, and the one move worth
taking from it and how it talks. `ums refs` queries it by format, type and
words, newest first, so Claude looks at something real before it writes. It
stores no video, image, audio or copy, only links; pictures fetched by
`--look` stay on your machine for study. An entry is removed on request from its owner; open an issue
naming the link. The plugin's MIT licence covers the plugin's own files only.

## Built on the work of

- **[Corey Haines' marketingskills](https://github.com/coreyhaines31/marketingskills)**
  (MIT) - the conversion and growth depth UMS defers to when installed.
- **Anthropic's [marketing and sales plugins](https://github.com/anthropics/knowledge-work-plugins)**
  (Apache-2.0) and **[document skills](https://github.com/anthropics/skills)** -
  campaign planning, account research, decks and reports.
- **[video-watch](https://github.com/ridelink0/video-watch)** (MIT) - the 3x3
  sheet behind `ums video study`; **[claude-video](https://github.com/bradautomates/claude-video)**
  (MIT) for watching public URLs.
- **[HeyGen HyperFrames](https://github.com/heygen-com/hyperframes)** (Apache-2.0)
  and **[Remotion](https://github.com/remotion-dev/remotion)** - the motion routes.
- **[FFmpeg](https://ffmpeg.org)**, **[whisper.cpp](https://github.com/ggml-org/whisper.cpp)**,
  **[faster-whisper](https://github.com/SYSTRAN/faster-whisper)** and
  **[WhisperX](https://github.com/m-bain/whisperX)** - rendering and local captions.
- **[How To Market A Game](https://howtomarketagame.com)**, Buffer, Socialinsider,
  Litmus, Omnisend and the platforms' own creator and developer docs - the
  evidence the doctrine is built from, each cited where it is used.
- **Every maker in the corpus** - the studios, founders, creators and teams
  whose public work is pointed at, never copied.

## The research

Platform limits, tactics and rules come from research run on 25 November
2026, fact-checked in a second, independent pass, and extended on 4 December
2026 with video, photo, email, ads, analytics and Claude Duet research. Every value in
`skills/ultimate-marketing-skills/data/` names its source and whether it was
read on the platform's own page. [How to refresh it](skills/ultimate-marketing-skills/references/research.md).

## Privacy and licence

No telemetry, no server. What leaves your machine, and when, is in
[PRIVACY.md](PRIVACY.md). MIT licensed; see [CREDITS.md](CREDITS.md).
