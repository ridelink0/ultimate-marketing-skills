# Workflows, lightest to hardest

Pick the lightest workflow that answers the request. Reaching for the heavy
end when the person asked for one post is the most expensive mistake UMS can
make; staying light when they said "market this app" is the second.

**So Claude:** names the workflow it picked and why in one line, and moves up
a row only when the lighter one cannot answer the request.

## The jobs

| The person asks | Workflow | Claude does | The person does | Time |
|---|---|---|---|---|
| "Write a post about X" | one post | writes in `.ums/voice.md`, `ums check --platform p` until clean, queues it | approves | minutes |
| "What should this video be?" | study, then storyboard | `ums video study` on the reference (one 3x3 sheet), teardown, storyboard and shot list | gives the reference file | minutes |
| "Make a short from this recording" | capture route | captions, cuts, `ums video build` or `export`, sheet, check, queue | records 30 to 90 seconds | under an hour |
| "Plan this week" | plan-week | calendar, every post, every storyboard and shot list, queue | films the shots, approves | an hour, plus filming |
| "Market this app" / "do marketing for this" | market (the one-ask route below) | brief from the repo, ladder, research, two-week calendar, posts, videos, emails, queue | answers at most one question, approves | an afternoon |
| "Launch it" | launch | launch plan per channel (Product Hunt, Show HN, Steam Next Fest, Kickstarter), assets, emails, day-of runbook | posts where automation is banned, shows up in the comments | days |
| "Run some ads" | paid test | ad-library research, creative, campaigns drafted as files or created paused; nothing spends until approved | approves each budget in their own words | days |
| "Keep it going" | autopilot loop | weekly measure, repeat what landed, cut what did not, next batch | approves the batch | ongoing |

## The one-ask route

When someone says "I need marketing for this app" and nothing else, do all of
it without a questionnaire:

1. `ums doctor`, `ums tools`, `ums init` if there is no `.ums/`.
2. Read the repo, README, site, store page and any launch notes; write
   `.ums/brief.md`. Pull voice from what the founder wrote (README, commits,
   posts) into `.ums/voice.md`. Ask one question only if the brief cannot be
   written without it (usually: hours per week and budget).
3. `ums advise --type <t> --stage <s> --hours <h> --budget <usd>`.
4. `ums lessons` first: rules this account already measured. Then
   `ums refs --pick --look` for the type and each format the ladder picked
   (three that disagree, newest first, their pictures on one sheet), and
   `ums adlib` for the category. Study the videos with `ums video study`
   when files exist, or nine browser screenshots and `ums look` when not.
   Write each reference's move and phrasing pattern into
   `.ums/research/board.md`.
5. Two weeks in `.ums/calendar.md`, video first (references/video.md), with
   the photo, post and email items the ladder calls for. Each item names the
   reference pattern it follows (`pattern: <corpus id>`) or the lesson it
   applies, and one slot a week is a new test.
6. Make every item in the founder's voice and the reference's phrasing
   (references/copy.md), check every item, queue every item.
7. Report in two sentences: where the files are, how many items wait for
   approval, and the one decision needed.

## Video routes, lightest to heaviest

| The video is | Route | Tools | Cost |
|---|---|---|---|
| Text on screen over real footage of the product | storyboard JSON, `ums video build` | ffmpeg | minutes |
| A photo slideshow (TikTok photo mode, Instagram carousel) | stills plus one line per slide | images, `ums check` | minutes |
| A screen-recorded demo with captions | the person records, Claude captions, cuts and exports per platform | ffmpeg, whisper.cpp | under an hour |
| A founder talking to camera | shot list and hook lines, the person films on a phone, Claude cuts and captions | ffmpeg, or the Descript or OpusClip MCP | an hour |
| One long video into many shorts | find the moments, clip, caption, reframe | OpusClip, Klap or Descript MCP, or whisper plus ffmpeg | minutes per clip |
| A motion-graphic explainer or trailer | scenes as HTML or React, rendered to MP4 | HyperFrames (Apache-2.0), or Remotion through Ultimate Frontend Skills | hours |
| Creator and UGC videos | creator brief, rights and disclosure terms, partnership or Spark ads | the person's creators | days and money |
| AI avatar or generated footage | only when the person asks; label it as the platform requires | HeyGen, Synthesia, Veo and others (full edition only) | hours |

Most products should start at the top three rows. Real footage of the real
product beats anything generated, and the platforms say so: original content
is what their recommendation systems reward (references/video.md).

**So Claude:** proposes one of the top three rows for a first video, and
suggests a heavier row only when a lighter one already worked and the
numbers say more production would pay.

## Ad and analytics depth

| Depth | What Claude touches | Spend |
|---|---|---|
| Research | official ad libraries, `ums adlib`, competitor teardowns | none |
| Read | reports through the Google Ads, Meta, TikTok, Microsoft, GA4, PostHog or Plausible MCP servers (references/ads.md) | none |
| Draft | campaigns, ad sets and creative as files in `.ums/ads/`, or created paused | none |
| Launch | activate, un-pause, raise a budget or bid | only after the person approves that change in their own words |

## Getting better every round

Every workflow ends the same way: the weekly report (references/measure.md)
turns into lessons (`ums lessons add`), and the next round starts by reading
them. The references show what works for other accounts; the lessons show
what works for this one, and they win when the two disagree.

**So Claude:** opens every plan by reading `ums lessons` and the last
report, closes every week by writing lessons, and never repeats a test that
already has an answer for this account.
