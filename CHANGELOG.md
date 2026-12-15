# Changelog

## 1.4.0 - 2026-12-14

Background music, and stories that read as stories.

- `ums audio music --mood <playful|curious|tense|warm> --seconds <s> --out <wav>`
  writes original background music synthesised from code (no samples, no
  model), so it is free to use commercially and cannot match a Content ID
  library. `--turn <s>` gives one beat of breath before the story's turn and
  lifts the lead an octave after it. A provenance `.json` sits beside it.
- `ums audio mix`: a cue sheet bed with `"under": <LU>` and `--keep-audio` puts
  the music that far under the video's own voice and ducks it while the voice
  speaks (sidechain), then brings the whole mix to the target.
- `references/story-shorts.md`: a "Writing the story" section (open on the
  act with a name and a number, escalate three times, plain turn word, product
  unexplained at the turn, deadpan last line, narration matches the shot).
- Corpus: two reference tutorials with embedded story clips; 187 entries.
- `references/story-shorts.md`: when the value is a number, name the product at
  the turn and show one before-and-after card with the measured numbers and
  their source; round down in speech; the product never undoes a limit already hit.

## 1.3.0 - 2026-12-14

Sound with ElevenLabs.

- `ums audio sfx "<prompt>" --out <mp3>` makes one sound effect with the
  ElevenLabs API (model `eleven_text_to_sound_v3`, key from
  `ELEVENLABS_API_KEY`) and writes a provenance `.json` beside it.
- `ums audio mix <video> --cues <cues.json> --out <mp4>` places sounds at cue
  times (optional looped, faded bed), brings the mix to -14 LUFS, limits peaks
  and re-encodes the picture as yuv420p.
- `references/viral-shorts.md` and `ums video viral <file>`: the sourced viral-shorts
  checklist (hook, shot length, loop, captions, sound, length, title patterns from
  4,939 Shorts titles), and a check of the rules a file can show (black open,
  longest shot, cuts per 10 s, loop match, loudness).
- `references/story-shorts.md`: narrated story shorts that carry the product as
  the turn (formula from the top Ricks Clips Shorts, ten story templates, the
  code-rendered build, posting); three watched corpus entries
  (`ricks-clips-perfect-railroads`, `ricks-clips-ancient-jar`,
  `mrquad-claude-cartoon-shorts`).
- `docs/elevenlabs.md`: plan choice (Free has no commercial licence, and sounds
  made on Free stay non-commercial after upgrading), API key with a Sound
  Effects-only permission and a credit quota, connector setup, troubleshooting.

## 1.2.0 - 2026-12-05

References that teach, and a loop that learns.

- Phrasing: every corpus entry records how it talks (hook wording pattern,
  on-screen text, caption shape, call to action). Claude writes in the
  founder's voice and in the phrasing of the current references for that
  format, never in a reference's words (references/copy.md).
- Reference pictures: `ums refs --look` fetches each reference's picture
  (YouTube thumbnails, email and store screenshots, page preview images)
  through a public-address-only, size-capped fetch and tiles them into one
  3x3 sheet with a credited index; `ums look <folder>` does the same for
  browser screenshots of a public video.
- `ums refs --pick`: three references that disagree (no shared maker or lead
  move), newest first.
- Lessons: `ums lessons add` records what was tried, from which reference,
  the result against the account's usual, why, and the rule for next time;
  `ums lessons` reads the rules back before every plan.
- Every new reference ends in what Claude does differently (So Claude lines)
  and how it improves from the results; teardowns gain "How it talks", "Our
  version" and "After it ships".
- The corpus adds newer social-first examples, mostly from the second half of
  2026, including Instagram, LinkedIn, carousels and photos.

## 1.1.0 - 2026-12-04

Video first, with credits.

- `ums video study <file>`: one 3x3 contact sheet of nine timestamped frames
  is the reference Claude reads for a video (video-watch when installed, the
  built-in ffmpeg engine otherwise), plus a teardown template and optional
  hook frames.
- `ums refs` and `ums credits`: 693 sources and a 90-entry corpus of real
  videos, posts, emails, launches, store pages and ads, each with what it
  does and how it was checked; CREDITS.md is generated and a test fails on
  any uncredited link in the references.
- New references: workflows (every job from lightest to hardest and the
  one-ask route), ads (Meta, TikTok, Google and YouTube, Microsoft; GA4,
  PostHog, Plausible, Mixpanel), duet (Remote Control and working with
  another Claude). Video, photo, email and measurement references rewritten
  with sources.
- Spend and publish guard: a PreToolUse hook refuses ad-server writes
  without an approved `paid_spend` item, and vendor publish calls without an
  approved queue item.
- Bundled MCP servers: Meta Ads, TikTok Ads, PostHog, Plausible, Mixpanel.
- `/ultimate-marketing-skills:ads` command; `ums remote`.

## 1.0.0 - 2026-11-25

First release.

- Four autonomy modes (advise, draft, supervised, autopilot) with a tested
  policy: per-item and batch approvals recorded with the person's own words,
  daily caps, and a forbidden list no mode can override.
- Approval queue and audit log in `.ums/`; `ums run` publishes approved, due
  X text posts and threads and Bluesky posts through official APIs.
- ffmpeg video engine: storyboard to captioned vertical video with push-ins,
  ducked voiceover, -14 LUFS loudness, per-platform export and checks,
  contact sheets, frame grabs and safe-area guides.
- Platform limits as data, each with its source page and verified flag.
- Advisor with tactic ladders for nine project types, each rung labelled
  measured, reported or practice.
- Copy audit for AI-sounding phrases, plus platform checks for length,
  hashtags, links and missing disclosures.
- Official ad-library links, pinned integrations and MCP servers, doctor.
- Sales: a local pipeline (ums pipeline), outreach rules (CAN-SPAM, UK PECR, Gmail, Yahoo
  and Outlook sender requirements, LinkedIn automation ban), sales copy tells, a
  founder-led sales rung for SaaS and developer tools, the sales-playbook skill.
- Email: ums email sequence (welcome, onboarding, launch, game-launch, winback), ums email
  check (subject, preheader, unsubscribe, postal address, alt text, links, size, tells) and
  ums email build (600 px email HTML plus plain text); the email-marketing skill.
- Email builder version 2: themes (clean, editorial, night), logo header, hero image,
  cards, image-beside-text sections that stack on phones, dividers, dark-mode colours,
  Outlook width fix; checks for hero and section alt text and unhosted images.
- Browser publishing: ums browser on <platform> lets Claude publish an approved item itself in
  the signed-in browser (Claude in Chrome or Computer Use) instead of API keys; item approval
  only, never batches, never LinkedIn, Reddit, Hacker News or Product Hunt.
- Codex: a SessionStart hook tells the model where the plugin is installed, because Codex
  leaves CLAUDE_PLUGIN_ROOT empty (as in Ultimate Frontend Skills); in both plugins.
- macOS: Homebrew's plain ffmpeg has no libass. video build now says so and names ffmpeg-full
  when a storyboard has text, skips the text filter when it has none, and doctor reports libass.
- Vendor plugins: Canva, Figma, Supermetrics, Amplitude, Resend, Notion and Apollo pinned
  as packs with install lines; ums tools detects them and routes jobs to them; Meta and
  TikTok ads servers listed (ads only, spend approved by a person); mcp.md says which
  platform servers can post and which cannot.
- references/new-era.md: how marketing works now, ten sourced principles and what to drop
  from the old playbook; every skill plans by it.
- ums tools, the bench (as in Ultimate Frontend Skills): detects installed plugins, skills
  and programs and tells Claude which tool to hand each job to, and what to do without it.
- Ultimate Email Skills: the email module as its own plugin (plugins/ultimate-email-skills,
  generated by tools/email-plugin.mjs), listed in the marketplace.
- Six more pinned helpers: marketingskills-style suites (ai-marketing-claude,
  openclaudia-skills, marketing-os), MJML and email-design skills, Postiz.
- docs/helpers.md: tools that help UMS (pinned packs and MCP servers) and why.
- Fifteen official MCP servers ship with the plugin (HubSpot, Attio, Close, Apollo,
  Buffer, Canva, Figma, Ahrefs, Similarweb, Klaviyo, Resend, MailerLite, Amplitude,
  Supermetrics, Notion);
  ums needs lists what each job needs, in setup order; ums mcp off keeps Claude off
  MCP entirely (it may still recommend one server, and asks first).
- Field-tested in draft mode on RideLink (docs/field-tests/ridelink.md).
- Thirteen slash commands, seven skills; a directory edition with markdown and JSON only.
