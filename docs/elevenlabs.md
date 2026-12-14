# ElevenLabs setup for UMS sound

UMS makes sound effects for short videos with the ElevenLabs API (`ums audio sfx`) and puts them on a video at cue times (`ums audio mix`). Most short-form product videos use timed sound effects (whooshes on camera moves, clicks on text, an impact on the reveal) rather than a music track, so sound effects are the default here. Music is optional.

Facts below were checked on 2026-12-14 against elevenlabs.io (pricing, help center, API docs). Prices and terms change: re-check the pricing page before paying.

## 1. Pick a plan that allows commercial use

| Plan | Price (listed) | Credits a month | Commercial licence |
|---|---|---|---|
| Free | $0 | 10,000 | **No.** Sounds made on Free stay non-commercial even after you upgrade, per the ElevenLabs help center |
| Starter | about $6 | 30,000 | Yes |
| Creator and up | more | more | Yes |

Marketing videos for a product are commercial use. **Generate every sound you will publish while on a paid plan.** Do not publish sounds made on Free.

Cost of sound effects: about 200 credits per generation with automatic length, or 40 credits per second when you set the length. Starter's 30,000 credits buy roughly 150 generations, which is enough for about a month of daily videos with 4 to 6 sounds each.

Music (optional): Eleven Music (`POST /v1/music`, model `music_v2_5`) is for paid plans only. The pricing page lists Starter, Creator and Pro as "for individual use". Ask ElevenLabs in writing before using music for a company. ElevenLabs gives no Content ID clearance warranty for music.

## 2. Make an API key (you do this; never paste the key into a chat)

1. Sign in at https://elevenlabs.io and open https://elevenlabs.io/app/developers/api-keys.
2. Create a key named `ums-sfx`.
3. Restrict it to **Sound Effects** only (add Text to Speech later only if you want voiceover).
4. Set a monthly credit quota on the key, for example 25,000, so a runaway script cannot spend the plan.
5. Copy the key. ElevenLabs may show it only once.

## 3. Give the key to UMS

Windows (PowerShell). Type this yourself; it stores the key for your user only:

```powershell
setx ELEVENLABS_API_KEY "paste-your-key-here"
```

Then open a new terminal (and restart Claude Code) so the variable is loaded. macOS and Linux: add `export ELEVENLABS_API_KEY=...` to your shell profile.

Check it works (this makes one short sound, about 40 credits):

```powershell
node scripts/ums.mjs audio sfx "single soft UI click, dry, no reverb" --seconds 1 --out test-click.mp3
```

You should get `saved test-click.mp3`. A `401` means a wrong key or a key without the Sound Effects permission.

## 4. Use it

Make the sounds a video needs. Short, dry prompts work best: name the sound, its texture and length, and say "no music".

```powershell
node scripts/ums.mjs audio sfx "fast airy whoosh left to right, clean, no music" --seconds 0.8 --out sfx/whoosh.mp3
node scripts/ums.mjs audio sfx "deep cinematic impact with short sub boom, tight tail, no music" --seconds 1.5 --out sfx/impact.mp3
node scripts/ums.mjs audio sfx "rising synth tension riser, 2 seconds, ends abruptly, no music" --seconds 2 --out sfx/riser.mp3
node scripts/ums.mjs audio sfx "soft digital pop for text appearing, very short, dry" --seconds 0.5 --out sfx/pop.mp3
```

Each sound gets a `.json` beside it recording the prompt, model and date. Keep those: they show the sound was made on a paid plan.

Write a cue sheet (`cues.json`, paths relative to the sheet):

```json
{
  "cues": [
    { "at": 0.0, "file": "sfx/riser.mp3", "gain": -4 },
    { "at": 2.07, "file": "sfx/impact.mp3", "gain": 0 },
    { "at": 3.0, "file": "sfx/whoosh.mp3", "gain": -3 }
  ],
  "bed": { "file": "sfx/bed.mp3", "gain": -18, "fadeIn": 0.5, "fadeOut": 1 }
}
```

`bed` is optional (a quiet loop or music under everything; it is looped and faded to the video's length).

Mix onto the silent render and check:

```powershell
node scripts/ums.mjs audio mix out/video-silent.mp4 --cues cues.json --out out/video.mp4
node scripts/ums.mjs video check out/video.mp4 --platform shorts
```

`audio mix` measures the mix, sets the gain to reach -14 LUFS, limits peaks, and re-encodes the picture as yuv420p (some players show black on the yuvj420p that Remotion writes).

## 5. Optional: ElevenLabs in Claude as a connector

The hosted ElevenLabs MCP server signs in with OAuth (no key in a file):

- Claude Code: `claude mcp add --transport http elevenlabs https://api.elevenlabs.io/v1/mcp`, then `/mcp` to sign in.
- Claude app: Settings > Connectors > Add custom connector, URL `https://api.elevenlabs.io/v1/mcp`.

The older local server (`uvx elevenlabs-mcp`) was archived on 2026-08-20; do not install it. The connector uses the same account and plan, so the commercial-licence rule above applies to sounds made through it too.

## Troubleshooting

| Message | Fix |
|---|---|
| `ELEVENLABS_API_KEY is not set` | Step 3, then open a new terminal |
| `ElevenLabs returned 401` | Wrong or revoked key, or the key lacks the Sound Effects permission |
| `ElevenLabs returned 402` or quota errors | Out of credits, or the key's own quota is used up |
| `cue at 25s is past the video's end` | A cue time is later than the video; fix `at` |
| Sound too quiet or too loud in one spot | Change that cue's `gain` (dB); the whole mix is still brought to -14 LUFS |
