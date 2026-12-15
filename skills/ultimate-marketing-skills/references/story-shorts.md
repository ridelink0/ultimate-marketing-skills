# Story shorts: narrated, code-rendered, no pitch

The highest-view faceless shorts in late 2026 are narrated story-fact shorts: one narrator tells a small story with a turn, over flat cartoon characters on textured 3D sets, with word-synced captions. Ricks Clips put 15 of its 60 latest Shorts over 10M views this way (`ricks-clips-perfect-railroads`, `ricks-clips-ancient-jar`). The method behind the look is public: Claude writes the script and the code that renders every frame (`mrquad-claude-cartoon-shorts`). For a product, the story carries the product as the turn, never as a pitch.

Evidence kind: reported and watched (view counts from yt-dlp metadata; shorts watched as contact sheets; transcripts read). What makes any one short break out is not measured; the channel's own Shorts range from under 0.4M to 36M.

## The formula (from the top 8 Ricks Clips Shorts)

| Rule | Value |
|---|---|
| Length | 39 to 65 s |
| Narration | one narrator, about 3.3 to 3.8 words a second (220 to 250 words in 60 s) |
| Open | the odd act on screen in the first 2 s; no title card |
| Setup | the first sentence names the act and the stake, done by 3 to 6 s |
| Turn | near 55% of the runtime |
| Reveal | the hinge "You see," then one plain explanation |
| Ending | the explanation or a callback (5 of 8), or a cut on the impact (3 of 8) |
| Shots | 2.5 to 3 s each, cut on the narrator's words, camera always moving |
| Captions | 1 to 3 words, word-synced, heavy sans, white with a thick black outline, lower middle |
| Sound | a low music bed under the voice; hits on impacts; no meme sound effects |

Story templates that recur (abstract, safe to reuse): mocked method is right; warning ignored, disaster on schedule; legal loophole; friendly perk is a trap; quiet effort, public reveal; the helper is the schemer; insider trick explained; the crowd chases, the tool seller wins; ingenuity rescues; irony epilogue.

## Writing the story: watched, not swiped

From a first batch that the founder rejected as reading like ads, and from the story clips inside two reference tutorials (`markaiguy-stickman-shorts`, `randomai-opus-2d-animation`). Evidence kind: observed in reference and practice; nothing here is a measured lift.

- Open on the act or the result, with a name and a number: "Fen asked Claude to fix one typo, and it cost him an hour." Not a question to the viewer ("Do you read your usage banner?"): that is ad copy, and it reads as one.
- One odd or mocked act, then escalate it three times, each step shorter than the last ("Five eleven. Red." "Five forty. Red. Red.").
- Use one- and two-word sentences as beats.
- Turn on a plain word ("Then", "Turns out"), or one "You see," followed by a single plain line. Never a lecture about the product.
- The product appears in the world at the turn (a mascot on a screen, a sticker) and is not explained. The story must still make sense with it removed.
- End on a deadpan line that undercuts the moral ("Reuben still says she got lucky." "The cat never woke up."). Never end on the lesson.
- Every line says what its shot shows. If the narration says the screen went red, the screen is red in that shot.
- Specific props and numbers (412 files, 3:12 AM, buoy seven) do the work that adjectives cannot.
- 85 to 105 words, about 30 to 38 s.
- Across a batch, vary the plot as well as the setting: not every story is "careless person runs out, careful person wins".

## Putting a product in without killing the story

- The product is the turn, shown as an object in the world (a mascot on a screen, a sticker, a habit a character has), not explained.
- The conflict is the audience's real pain (for a developer tool: the usage limit mid-task, the bill, the wait).
- When the product's value is a number (tokens, minutes, money), show it. Founder feedback on a batch where the product stayed implicit: viewers could not tell what it does. Name the product at the turn, then one plain comparison line a beginner understands ("Same task. Almost three times fewer tokens.") over an on-screen before-and-after card with the measured numbers and their source in small type.
- Only measured numbers, exactly as published, with their conditions on the card or in the description. In speech, round toward the safe side (2.77x is "almost three times", never "three times" or "3x").
- The product cannot undo what already happened in the story: if a character has already hit a limit, they turn the tool on after the reset, not to bring usage back.
- Each short uses a different template and a different setting, so a feed of them does not look templated (YouTube's inauthentic-content policy targets mass-produced repeats).
- Never copy a channel's characters, names, art style or titles. Take the structure, make your own world.

## Building them, code-rendered (GitHub edition only)

1. Script: 12 lines, one shot per line, hinge line starting "You see,". Write in plain words a narrator can say.
2. Voice: an Apache-2.0 local TTS such as Kokoro (`kokoro-onnx`) for commercial use without an account, or ElevenLabs on a paid plan (`docs/elevenlabs.md`). Trim silence per line so cuts land on the voice.
3. Picture: Remotion with React Three Fiber: one set per story, flat pixel or cartoon people as camera-facing cards, a camera move per shot (orbit, push, glide), real shadows, textured surfaces.
4. Captions: chunk the word times into 1 to 3 word cards; break after punctuation.
5. Music: `ums audio music --mood <playful|curious|tense|warm> --seconds <length> --turn <turn line start> --out bed.wav` writes an original track (synthesised from code, free for commercial use) that breathes for one beat before the turn and lifts after it. Put it under the voice with a cue sheet `{ "bed": { "file": "bed.wav", "under": 12 } }` and `ums audio mix <video> --cues cues.json --keep-audio --out final.mp4`: the music sits 12 LU under the voice and ducks while it speaks; the mix lands at -14 LUFS.
6. Check: render, `ums video study` or a 3x3 sheet of every short, look for faces hidden by props, screens seen from behind, text cut off; `ums video check` for each platform.

## Posting

Title like the format: a "why" or a small mystery in under 60 characters ("Why She Only Pasted One Function"). Description: one line saying it is a short story, then the disclosure that you built the product, then 3 hashtags. See `references/platforms.md` for slots and limits.
