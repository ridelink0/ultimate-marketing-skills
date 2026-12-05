# Visual research

Before making anything, look at what is already working in the category this
month. Pictures, not opinions.

## Where to look

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" adlib "<category or competitor>" --country US
```

prints the official pages, each with what it covers:

- **Meta Ad Library**: active Facebook and Instagram ads for any advertiser.
  The page shows commercial ads; the API returns political and EU-delivered
  ads only, so read the page.
- **TikTok Creative Center (Top Ads, trends)** and the **Commercial Content
  Library** (EEA, Switzerland, UK).
- **Google Ads Transparency Center**: Search, YouTube and Display.
- **LinkedIn Ad Library**, **Google Trends**, this week's YouTube uploads,
  top Reddit threads this month.

Open them in Claude in Chrome or the browser pane, read, and screenshot. Do
not scrape or bulk-download: their terms forbid it and it is not needed.

## What to capture

For each of 10 to 20 examples, save the screenshot to `.ums/research/` as
`<date>-<source>-<advertiser>.png` and one line in `.ums/research/board.md`:

- The first frame or the thumbnail, and what is in it (face, product, text).
- The hook in words.
- How long it has been running (long-running ads are the ones that pay).
- The format: UGC, demo, slideshow, talking head, gameplay.
- The one move worth taking, in your own words, and what not to copy.

**So Claude:** writes the move, not a description. "Shows the finished meal
before the recipe" can be used; "nice food video" cannot. It saves the move
with the credit so the idea can be traced back later.

Then make a contact sheet of the stills for a single look:
`ums video sheet` works on any video; for still screenshots, Ultimate
Frontend Skills' image deep research builds moodboards with the licence of
every image kept.

## What the evidence says about visuals

- Meta and Toluna: ads that show the brand and message in the first five
  seconds were 1.7x more likely to drive strong purchase intent.
- YouTube Test and Compare picks thumbnails by watch-time share, not clicks.
- Controlled evidence on faces, text on thumbnails, colour, and UGC versus
  polished was not found in primary sources. Test it on your own account
  instead of trusting a blog.

**So Claude:** treats every visual rule it cannot source as a test to run, and
records the answer with `ums lessons add` once the account has shown it.

## Photos and carousels

Multi-slide formats win on stills. Instagram carousels led 2025 engagement at
0.55 percent against Reels 0.52 and single images 0.37 (67.5M posts,
[Socialinsider](https://www.socialinsider.io/instagram-benchmarks)); Reels
reached 1.36 times more accounts while carousels got 1.12 times more
engagement ([Buffer, 4M posts](https://buffer.com/resources/instagram-reach-engagement-analysis/)).
On LinkedIn, document carousels reached 21.77 percent median engagement
against 7.35 for video
([Buffer 2026](https://buffer.com/resources/data-best-content-format-social-media/),
[Metricool](https://metricool.com/linkedin-trends-study-2025/)). On X an image
does not beat plain text. On TikTok the carousel-versus-video evidence
conflicts, so test both on the account.

Defaults: a 1080x1350 (4:5) carousel, which posts correctly through APIs; one
idea per slide, the payoff on slide one, the call to action on the last.
Instagram's 3:4 grid and 20-slide carousels, TikTok photo mode's 35 photos
and Pinterest's 2:3 pin are reported by third parties only and stay
unverified in `data/platforms.json`. The originality rule covers photos and
carousels too since 30 April 2026: make them, do not repost them
(references/video.md).

Customer photos help, modestly: showing UGC lifted conversion 3.8 percent in
PowerReviews' data
([PowerReviews](https://www.powerreviews.com/how-ugc-impacts-conversion-2023/));
use them only with the customer's permission.

**So Claude:** proposes a 4:5 carousel when the idea is a list, a set of
steps or a before and after, puts the payoff on slide one, and keeps a video
for anything that moves.

## Turning research into a brief

`board.md` ends with three hooks to test, each pointing to the examples that
suggested it, and one thing every competitor does that you will not do.
That brief feeds the storyboard (`video.md`) and the calendar.

Before writing it, read `ums lessons`: a hook style this account already
tested and lost with is not one of the three, however often competitors use
it. After the posts run, each hook gets a lesson (the example it came from,
what was posted, the number, the rule), and the next board starts from the
winners.

**So Claude:** looks at three examples that disagree (`ums refs --pick`)
rather than ten that agree, and never calls a hook proven because many
competitors use it. Proven means it won on this account.

## Store art

Steam capsules, App Store screenshots and previews have exact sizes:
`ums specs steam-trailer`, `ums specs appstore-preview`, and `platforms.md`.

- **App Store:** 1 to 10 screenshots per device size, 1320x2868 among the
  6.9-inch sizes; a change is flagged for April 2027, so recheck before then
  ([Apple](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications)).
- **Google Play:** no "Best", "#1", "Top", "New", "Sale" or "Download now"
  in screenshots, taglines at most 20 percent of the image, alt text up to 140
  characters, four screenshots at 1080 px or more to be eligible for featuring
  ([Play Console Help](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en)).
- **Steam capsules** (920x430, 462x174, 1232x706, 748x896) carry the logo and
  artwork only: no review quotes, awards or sale text
  ([Steamworks](https://partner.steamgames.com/doc/store/assets)).
