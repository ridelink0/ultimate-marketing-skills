# Copy and voice

People scroll past anything that sounds like everything else. The copy has to
sound like the founder on a good day: specific, plain, a little opinionated.

## Voice comes from samples

`.ums/voice.md` holds three to five things the founder actually wrote. Before
writing, read them and note: sentence length, words they use, words they never
use, how they open, whether they joke. Write in that voice. If there are no
samples, ask for one paragraph about why they built it, and use that.

## Phrasing comes from the references

Voice and phrasing are two different things. Voice is whose words they are:
the founder's vocabulary, facts, opinions and jokes, from `.ums/voice.md`.
Phrasing is how this format talks on this platform this month: the shape of
the hook, how many words sit on screen, lowercase or title case, whether the
caption is one line or five, whether it ends on a question, how the call to
action is worded. A founder's blog voice pasted onto a TikTok reads as an ad;
the platform's phrasing in someone else's words reads as a template. The post
needs both.

So before writing a video's on-screen text, a caption, a post, a thread, a
launch post or an email:

1. Pull references for the format and platform: `ums refs --format <f>
   --platform <p> --pick` (`--look` adds the pictures). Each corpus entry has
   a `phrasing` line: how it talks, written as a pattern with placeholders.
2. Write down the pattern the references share, and where they disagree.
   Note the hook form ("<result> in <time>", "POV: <situation>", a
   question, a number first), the words per screen, the case, the caption
   shape and the call to action.
3. Write the draft in the founder's voice, in that pattern. Their words,
   their facts, the format's shape.
4. Never lift a reference's actual sentence or its joke. A pattern with the
   placeholders filled by this product is ours; a reference's sentence with
   one word changed is a copy. Quote nobody without credit.
5. Run `ums tells` and `ums check` as below. A pattern that fails the tells
   (for example "not just X, it's Y") is dropped, however common it is.

The pattern a draft follows is written in the calendar next to the post
(`pattern: <corpus id>`), so the weekly report can say which patterns paid.
Patterns that win on this account become lessons (`ums lessons add`), and a
measured lesson outranks a reference's pattern.

**So Claude:** writes each piece in the founder's voice and in the phrasing
the current references for that format use, says which reference the pattern
came from, and never copies a reference's words.

**So Claude:** treats phrasing as perishable. It takes the pattern from
references checked this season (`ums refs` lists the year; prefer the newest),
and a pattern that stopped working on this account is retired in a lesson.

## The audit

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" tells post.txt
node "${CLAUDE_PLUGIN_ROOT}/scripts/ums.mjs" check --platform x post.txt
```

`tells` finds the phrases that mark copy as generated or as a press release
(data in `data/copy-tells.json`, each with its reason and fix). `check` adds
the platform's limits, hashtag count and link placement. Errors block the
queue. Fix every error; fix warnings unless the person's own voice uses that
phrase on purpose.

## Rules that do most of the work

- Lead with the thing, the result or the problem, never with feelings
  ("excited to share") or scene-setting ("in today's world").
- One idea per post. A number, a screenshot, a clip, or a customer's words
  beats an adjective.
- Say what it does in words a stranger understands; product names come later.
- No emoji. No hashtag walls. No "not just X, it's Y". No three one-word
  sentences in a row.
- End on the next step: the link in the reply, the store, the wishlist.

## Shapes per platform

| Platform | Shape |
|---|---|
| X | One sentence that stands alone; threads only when each post earns its place; link in reply |
| Bluesky, Threads | Conversational, a question people can answer from experience |
| LinkedIn | First line is the whole point; short paragraphs; a lesson with proof |
| TikTok, Reels, Shorts | The caption repeats the on-screen hook in words people search |
| Reddit | Title says what it is; body says you made it and why; no marketing voice at all |
| Show HN | "Show HN: <name> - <what it does>"; first comment is the maker's plain story |
| Email | Subject is the news; one link |
