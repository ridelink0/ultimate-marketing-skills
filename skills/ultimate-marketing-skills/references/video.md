# Video

Video is the main event: every feed now leads with it, and the platforms rank
it on what strangers do in the first seconds, not on who follows you. UMS
plans the video, watches references and its own renders as one 3x3 sheet,
builds from a storyboard with ffmpeg, checks it against each platform, and
queues it. The lightest route that answers the request wins
(`references/workflows.md`).

## How video wins now

What the platforms themselves say ranks video:

- **TikTok:** follower count and past hits are not direct ranking factors; the
  For You feed predicts each viewer's response from likes, follows, comments,
  finishing and "not interested"
  ([TikTok Newsroom](https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you/)).
- **Instagram:** watch time, likes per reach and sends per reach are the top
  three Reels signals; sends matter most for reaching non-followers
  ([Social Media Today](https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-2025/738034/)).
  Only reels of three minutes or less are recommended to new audiences
  ([Buffer](https://buffer.com/resources/instagram-reels-length)).
- **YouTube Shorts:** a seed audience first, then wider or narrower on
  "viewed versus swiped away"
  ([TechCrunch](https://techcrunch.com/2023/08/25/youtube-demystifies-the-shorts-algorithm-views-and-answers-other-creator-questions/)).
  A Short over one minute with any active Content ID claim is blocked
  worldwide, so music on a long Short comes from the YouTube Audio Library
  ([YouTube Help](https://support.google.com/youtube/answer/15424877?hl=en)).
  Since 31 March 2025 a Shorts view counts every replay; compare across that
  date with engaged views
  ([TechCrunch](https://techcrunch.com/2025/03/26/youtube-is-changing-how-youtube-shorts-views-are-counted)).
- **LinkedIn:** video up to 15 minutes, a vertical video feed, and about 80
  percent of video ads watched muted
  ([LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/a548372),
  [LinkedIn](https://business.linkedin.com/advertise/resources/marketing-terms/video-ads)).
- **X:** 140 seconds without Premium, a full-screen Video Tab
  ([X Help](https://help.x.com/en/using-x/premium-longer-videos)).

So optimise, in this order: the first-seconds decision, completion and
rewatch, then shares and sends. A fixed weight such as "a send is worth five
likes" is folklore.

**So Claude:** judges every storyboard by the stranger's first two seconds
before anything else, and never argues for a video from follower count or the
account's past hits.

**The hook.** Two to three seconds (ten on LinkedIn). TikTok's own guide says
hook in three seconds and skip the logo intro
([TikTok](https://ads.tiktok.com/business/en-AU/guides/video-advertising-guide));
TikTok-commissioned research put about half of an ad's recall in the first
two seconds
([TikTok for Business](https://ads.tiktok.com/business/vi/blog/mediascience-study-brands-memorable-tiktok)).
The strongest hook in the one large dataset (34,635 clips, vendor data) shows
the finished result or the product in the first two seconds
([OpusClip](https://www.opus.pro/blog/tiktok-hooks-that-go-viral-2026)).
No platform publishes a good hold rate: benchmark each account against its own
median, never a universal threshold.

**Length and cadence** (measured, within-account):

| Platform | Default | Stretch | Source |
|---|---|---|---|
| Instagram Reels | 30 to 60 s (views peak at 45 to 60 s) | 90 to 179 s gave +7.4% reach; 180 s or more lost 49.3% | [Socialinsider](https://www.socialinsider.io/blog/video-engagement-statistics/), [Buffer](https://buffer.com/resources/instagram-reels-length) |
| TikTok | 30 to 90 s | views peak at 120 to 180 s when retention holds | [Socialinsider](https://www.socialinsider.io/blog/video-engagement-statistics/) |
| LinkedIn | 30 to 90 s | 120 to 180 s | [Socialinsider](https://www.socialinsider.io/blog/video-engagement-statistics/) |
| YouTube Shorts | 20 to 60 s | up to 3 min, music only from the Audio Library past 1 min | [YouTube Help](https://support.google.com/youtube/answer/15424877?hl=en) |

Two to five posts a week per platform is the efficient cadence: more posting
lifts the best post, not the typical one
([Buffer, 11.4M TikTok posts](https://buffer.com/resources/how-often-should-you-post-on-tiktok/)).

**Captions and sound.** Burn captions in by default; on TikTok keep sound too,
since viewers were 15 percent more likely to skip an ad without it
([TikTok](https://ads.tiktok.com/business/en-US/blog/creative-effectiveness)).

**Originality is the gate.** Borders, watermarks, speed changes, credits and
new captions do not make a repost original; accounts that mostly repost lose
recommendations, and since 30 April 2026 that covers photos and carousels too
([Instagram](https://creators.instagram.com/original-content-guidelines/),
[TechCrunch](https://techcrunch.com/2026/04/30/instagram-restricts-reach-of-content-aggregators-in-new-crackdown/)).
YouTube calls mass-produced narrated slideshows "inauthentic content"
([TechCrunch](https://techcrunch.com/2025/07/09/youtube-prepares-crackdown-on-mass-produced-and-repetitive-videos-as-concern-over-ai-slop-grows));
TikTok keeps reproduced content out of For You
([TikTok Guidelines](https://www.tiktok.com/community-guidelines/en/integrity-authenticity/)).
Cutting your own long video into Shorts is fine: link the long one, and have
it pay off the Short's promise in its first 5 to 10 seconds
([YouTube Blog](https://blog.youtube/creator-and-artist-stories/youtube-related-videos-traffic-guide/)).
So every platform gets its own clean master, its own on-screen text and its
own caption, and UMS never batches templated narrated slideshows.

**Measure the business, not the views.** For apps and games the results are
installs and wishlists. Have the store page live before pushing (one
3.8M-view post produced nothing because the Steam page was not up), and say
the product name on camera: 48 percent of one game's TikTok-driven wishlist
traffic came through Steam search for the title
([How To Market A Game](https://howtomarketagame.com/2023/09/11/three-inspiring-marketing-success-stories/)).

**So Claude:** checks the store page or landing page is live before any video
is queued, puts the product name on screen and in the voice, and reports
installs, wishlists or sign-ups next to the views.

## Watch before you make

Claude cannot play a video. `ums video study <file>` turns it into one
picture: a 3x3 contact sheet, nine timestamped frames from start to end, read
left to right and top to bottom. That sheet is the video as far as Claude is
concerned. The video-watch plugin makes it when installed (sized to about
1,560 visual tokens, the largest size the standard vision tier takes without
resizing); UMS's own ffmpeg sheet otherwise. `--hook` adds single frames from
the first three seconds. The command writes `teardown.md` beside the sheet:
fill it in from what the sheet shows, mark anything inferred, and credit the
maker and the link.

Study three things before a storyboard: two or three real references for the
format (`ums refs --format video --type <t>`, then the files the person has
or the ad libraries), the person's own best past video if there is one, and
after the build, your own render. A public post with no file is watched in the
browser (references/chrome.md); never download someone else's video unless the
person has the right to it.

**Pictures first.** `ums refs --format video --pick --look` fetches each
reference's thumbnail (YouTube directly, others from the page) into one 3x3
sheet with an index of maker, link, move and phrasing, saved in
`.ums/research/refs/` for private study. Where a platform gives no picture
(TikTok often does not), the index says so: open it in the browser.

**A public video with no file.** Watch it in the browser (Claude in Chrome or
the browser pane): pause, then take nine screenshots at even points from start
to end, plus 0.5, 1, 1.5, 2 and 3 seconds for the hook, saved as
`01.png` to `09.png` in `.ums/research/teardowns/<name>/frames/`. Then
`ums look .ums/research/teardowns/<name>/frames` tiles them into the same 3x3
sheet a file would give. Nothing is downloaded and nothing is reposted.

**How it talks.** The teardown's "How it talks" section records the hook
words as a pattern, the on-screen text (words per screen, case, position),
the caption shape and the call to action. That pattern, not just the
founder's voice, shapes our on-screen text and caption (references/copy.md,
"Phrasing comes from the references").

**So Claude:** takes references with `ums refs --format video --pick`, which
returns three that disagree (no shared maker, no shared lead move), because
three takes on one idea teach the idea and three different answers teach the
decision. From each it writes the move worth taking, how it talks, and one
thing not to copy, then storyboards its own version with the product's own
proof, in the founder's voice and the references' phrasing.

## The loop (never skip a step)

1. **One idea.** A video says one thing. Write it as a sentence first.
2. **Hook.** The payoff, the result or the problem on screen in the first
   two seconds, readable without sound. Most feeds start muted.
3. **Storyboard** `storyboard.json` (schema below). 30 to 60 seconds for a
   first test (the table above); long only works once short works.
4. **Build** `ums video build storyboard.json --out .ums/video/<name>.mp4`
5. **Look** `ums video study <mp4> --hook` and read the 3x3 sheet and the hook
   frames. Check the first frame works as a still, the result shows by two
   seconds, text is inside the safe area, nothing is cut off, captions do not
   cover the subject. Fix and rebuild.
6. **Check** `ums video check <mp4> --platform tiktok` (and reels, shorts).
7. **Export per platform** `ums video export <mp4> --platform reels --out ...`
   only when a platform needs a different size. Never upload a file carrying
   another app's watermark: Instagram demotes it.
8. **Queue** with the caption: `ums queue add --platform tiktok --media <mp4> --file caption.txt`

## Storyboard schema

```json
{
  "platform": "tiktok",
  "fps": 30,
  "background": "#0c0a03",
  "font": "Arial",
  "fontFile": "fonts/Inter-Bold.ttf",
  "voiceover": "vo.wav",
  "music": "bed.mp3",
  "musicVolume": 0.18,
  "captions": "vo.words.json",
  "captionWords": 3,
  "loudness": -14,
  "style": { "color": "#ffffff", "outline": "#000000", "titleSize": 86, "captionSize": 64, "captionLift": 0.22 },
  "scenes": [
    { "duration": 1.8, "text": "Three taps.\nThat is the whole app." },
    { "duration": 3, "image": "shots/scan.png", "caption": "Point it at the receipt", "zoom": true },
    { "duration": 4, "video": "clips/demo.mp4", "start": 12.5 },
    { "duration": 2, "background": "#f2ede4", "text": "Free on iOS", "align": "top" }
  ]
}
```

- `platform` sets the size from `data/platforms.json`; or give `size: "1080x1920"`.
- Paths are relative to the storyboard file.
- `fit: "contain"` on an `image` or `video` scene keeps the whole picture (icons, logos,
  screenshots) and pads with the scene colour; the default fills the frame and crops.
- Scene sources: `video` (with `start` seconds), `image` (slow push-in
  unless `zoom: false`), or a flat `background` colour.
- `text` is the large centred line (`align: "top"` moves it up); `caption`
  is the lower line. Both sit inside the platform's interface margins.
- `captions` takes an `.srt` file or word timings as JSON (faster-whisper
  with word timestamps, or a plain `[{"word","start","end"}]` list), grouped
  `captionWords` at a time.
- Audio: a voiceover is ducked under the music automatically; everything is
  normalised to -14 LUFS integrated and -1 dBTP. No audio at all still gets a
  silent track, because some uploads reject a video without one.
- `fontFile` is copied next to the job; `font` must then be that file's
  family name.

## Formats that work, by project

| Project | Format | First two seconds |
|---|---|---|
| Game | Gameplay clip, devlog moment, before and after | The mechanic happening, not the logo |
| Mobile app | Screen recording of the result, slideshow of three steps | The result screen |
| SaaS / devtool | Terminal or UI demo with one claim | The output, then how |
| Local business | The thing only you do, filmed on a phone | Hands, food, the fix |
| E-commerce | Product in use, unboxing by a real customer (with permission) | The product doing its job |

Slideshows (TikTok photo mode, Instagram carousels) are cheap and still work
for apps: build each slide as a scene with `text`, export stills with
`ums video frames`, or post the video version.

## Capture

- Phone footage: shoot vertical, 1080x1920, 30 fps, in good light. Keep the
  raw file; `ums video export` handles the rest.
- App and website demos: record the screen (Xcode Simulator, Android
  emulator, OBS, or the browser's own recorder), then use the clip as a
  `video` scene.
- Ultimate Frontend Skills, when installed, renders websites and product
  shots and has a Remotion route for motion-heavy pieces.
- Long video to shorts: cut highlights by timestamp (`video` scenes with
  `start`), one idea per short.

## Sound

Business accounts may only use music they have a licence for: TikTok's
Commercial Music Library for TikTok, YouTube's Audio Library, or tracks you
own or license. Trending sounds on TikTok are not cleared for business use.
Original sound (voice, the product's own noise) is always safe.

## Paid video

Paid video now mostly means boosting organic and creator posts: TikTok Spark
Ads run on a creator's authorisation code
([TikTok Ads Help](https://ads.tiktok.com/help/article/spark-ads)), Reels ads
must be under 90 seconds with no copyrighted music
([Meta for Developers](https://developers.facebook.com/documentation/ads-commerce/marketing-api/creative/reels-ads)),
and Google's ABCD framework asks for a face, early branding and sound-off
title cards ([Google Ads Help](https://support.google.com/google-ads/answer/14783551)).
Keep critical text in roughly the middle 60 percent of a 9:16 frame and cut a
4:5 version for LinkedIn ([LinkedIn Help](https://www.linkedin.com/help/lms/answer/85306)).
Every launch, budget or bid goes through references/ads.md.

**So Claude:** proposes paying to boost only a post that already did well
unpaid, and never treats an ad as a way to rescue a video strangers swiped.

## Getting better from every video

A reference only helps if the next video is better for it. The loop:

1. Before the storyboard, read `ums lessons`: the rules this account has
   already measured. They outrank everything above, because they came from
   this audience.
2. Take three references that disagree, study them, and fill in the
   teardown's "Our version": the move, the post it goes in, the number that
   will tell.
3. After the post has had its first week, fill in "After it ships" and record
   it: `ums lessons add --ref <corpus id or link> --tried "..." --result "..."
   --why "..." --rule "..."`. Results are against the account's own median,
   never a universal benchmark.
4. A rule that held twice becomes the default in the next plan; a rule that
   failed twice is dropped and the lesson says so.

**So Claude:** never calls a video good because it looks like a reference.
It calls it good when the first-seconds number and the business number beat
this account's usual, and it writes down why, so the next video starts there.

## Generated video and voices (GitHub edition only)

AI video models (Veo, Kling, Runway, Luma, Wan) and text-to-speech can fill
gaps, at a price per second, and must be labelled where the platform asks:
TikTok's AI-generated label, YouTube's altered or synthetic content setting,
Meta's AI info. EU AI Act Article 50 transparency duties apply from
2 August 2026. Sora 2's API was shut down on 24 September 2026; do not build
on it. Real product footage beats generated footage for trust; use generation
for backgrounds and transitions, never to fake the product or a customer.

Labels: TikTok requires them on realistic AI content and auto-labels C2PA
uploads ([TikTok Support](https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content));
YouTube's altered or synthetic flag "won't limit a video's audience"
([YouTube Help](https://support.google.com/youtube/answer/14328491)); Meta
labels photorealistic video and realistic AI voices
([Meta Help](https://www.meta.com/help/artificial-intelligence/1783222608822690/)).
UMS's own output (screen recordings, product footage, ffmpeg text, motion
graphics) needs no label.
