---
name: video-machine
description: Use when making a reel, short, demo video, promo or launch clip for an app, tool, website, library or repo, mainly vertical video for Instagram Reels. Records the real product with demo data, writes the hook and script, makes voice, captions, music and sound effects, renders a finished 1080x1920 MP4 and checks it. Also for a new version of an existing reel, for hooks and scripts only, or for a post caption. Add test, reach or developer to choose the style.
argument-hint: "[test | reach | developer] [product or repo folder] [what to show]"
---

# video-machine

Makes short vertical videos that get a product seen by many people, and starred, cloned and used by the right ones.

**The real product is the picture.** Words, numbers and effects only point at it. A viewer decides in one second, on a phone, often without sound. Every choice below follows from that.

This file is the way of working. Read [styles.md](styles.md) before you write the script and [capture.md](capture.md) before you record.

## 1. Learn the product

Read its README, release notes, measurements and code until you can fill this in. Never invent a line; leave it out.

- **What it is**, in words a stranger uses, without its name.
- **What it replaces or fights**: the famous thing or the daily annoyance everybody already has an opinion on.
- **One number** that is measured, has a source, and is easy to feel. Note its conditions and version.
- **Three moments** where something visible happens in one or two seconds. Rank them by how good they look with no explanation.
- **What it cannot do.** Never claim or hint at it. If viewers will ask, put it in the pinned comment.
- **Look**: background, accent color and font from the product itself, its icon, its real URL.

Two products must not end up with the same video. The hook, the demo content, the colors, the music mood and the order come from this list, not from the last reel.

## 2. Choose the style

| | **Test** | **Reach** | **Developer** |
| --- | --- | --- | --- |
| For | As many people as possible, for a product with famous rivals | As many people as possible | People who star, clone and use it |
| Length | 25 to 60 s, as long as each test brings a new result | 10 to 16 s | 14 to 22 s |
| Sound | Voice, captions, music under it | Voice, captions, music under it | The same, drier and faster: one short line per feature |
| Text | The result as the hook, then a title per test | A hook, then captions | The technical truth as the hook, then captions. A `label` only for what the voice does not say. |
| Ends with | A score table and "Which one are you on?" | The name, then "Comment WORD and I'll send you the link". The same request is on screen as a small chip from about 5 s. | A question and the repo path |

They are different videos, not one compromise. If the user names none, make a test when the product does the same job as something famous, else reach. A product that is fun to look at but hard to explain can use the developer style for everybody: that is the close-up loop in styles.md.

## 3. Write the hook and the script

**The subject decides more than the editing.** On our own account four products kept their watch time within about half a second per product, whatever the length, hook, room or slider; only the first round of the editor did better. So look at what people already watch about the topic first: signed in to Instagram, the Reels tab of any account shows views. Compare reels inside one small account, the hit against the miss. Then write **five** hooks from different patterns in styles.md, then keep the one a person who never heard of the product would stop for. Say in the report which ones you dropped.

- **Second 0 is a poster.** The product is already on screen, already moving, with the hook over it in at most 7 words. No fade in, no logo, no empty background, no "introducing".
- **Most people are gone after 3 to 5 seconds.** So the picture changes by 1.5 s, and the payoff (the number, the before and after, the answer) is there by second 3. Nothing is saved for later.
- If there is a result, it is the hook, already on the first frame: "VLC froze. mpv didn't." Not "let's see who wins".
- By second 5 the viewer knows what it is and why it is unusual, and the request is on screen (`ask`).
- Then two or three moments, 1 to 2 s each, each solving something. Drop the rest; they are the next reel.
- 25 to 40 spoken words in total.
- The name is spoken late, but the chip may show it early.
- The end takes 2 s at most, over the product still moving, and asks for a choice people have an opinion on. Our end cards took 4 to 5 of 13 s, and nobody saw them.
- The last line leads back into the first one, so the loop has no seam.
- Speak like a person: short sentences, no "revolutionary", "seamless", "supercharge", "game changer". Read it aloud. One idea per line.
- Give exact numbers on screen, rounded down when spoken ("over twelve hundred"). Small print gives the versions and conditions.
- Joke about the problem, never about people. Compare with a rival only on something measured, in the way that is fairest to the rival.

## 4. Record

Follow capture.md. In short: the real app, **demo data that is itself worth watching**, a tall window, large text, 60 fps, and a still of every take checked for personal data before it is used. To time apps against each other, read its last section first.

## 5. Put it together

In a work folder outside any repo:

```
npm install hyperframes
python -m venv .venv
.venv/Scripts/python -m pip install kokoro-onnx soundfile numpy scipy pywhispercpp
```

(`.venv/bin/python` on macOS and Linux. ffmpeg must be installed. If the Kokoro voice is missing, `npx hyperframes tts "hello" -o x.wav` downloads it, about 350 MB; tell the user first. Word timing uses the whisper model `base.en`, about 150 MB, downloaded on first use, or the file in `WHISPER_MODEL`.)

Make one folder per video with a `reel.json`:

```json
{
  "id": "name-reach",
  "length": 24.5,
  "theme": { "bg": "#0c1116", "ink": "#ffffff", "accent": "#8fdcf5", "font": "Inter", "mono": "JetBrains Mono" },
  "voice": { "name": "am_michael", "speed": 1.05, "lines": [
    { "at": 0.05, "say": "This is not a spreadsheet." },
    { "say": "It eats twelve hundred rows a second.", "show": "It eats 1,200 rows a second." }
  ] },
  "music": { "mood": "drive", "drop": 4.1, "key": 45, "seed": 1 },
  "top": [{ "at": 0, "len": 1.5, "text": "This is *NOT*\na spreadsheet." }],
  "shots": [
    { "at": 0, "len": 4.1, "src": "../rec/a.mkv", "from": 1, "camera": [[0, 0.5, 0.5, 1], [2.4, 0.7, 0.7, 1.6]] },
    { "at": 4.1, "len": 2, "src": "../rec/b.mkv", "from": 3, "speed": 2, "keys": [{ "at": 0.1, "text": ["Ctrl", "K"] }], "label": "Find anything" },
    { "at": 6.1, "len": 4, "src": "../rec/a.mkv", "end": { "name": "Name", "icon": "icon.png", "line": "One line", "url": "github.com/user/repo" } }
  ],
  "sounds": [{ "at": 4.04, "name": "whoosh-short", "volume": 0.3 }]
}
```

Then, with `S` as this skill's folder:

```
.venv/Scripts/python S/voice.py <folder>     speaks the lines, prints when each starts, ends and how fast it is
.venv/Scripts/python S/music.py <folder>     makes the music, prints where the bars are
node S/reel.mjs <folder> --look              pictures of every shot, 1 to 2 minutes
node S/reel.mjs <folder>                     renders, mixes the sound, checks the result
node S/reel.mjs <folder> --sound             only mixes the sound again
node S/reel.mjs <folder> --cover             makes cover.jpg, and shows how the profile grid crops it
```

Order: voice first, then set `at` and `len` of each shot to the printed times, then the music with its `drop` on the biggest cut, then `--look` until every shot is right, then the full render. A changed voice needs a new full render, since the captions are in the picture.

**Lines:** `say`, `show` (the caption when it is written differently), and per line `at` and `speed`. Aim for 3 to 4 words per second; up to 4.5 is fine when the words are short. Short lines often need a speed of 0.85 to 0.95. Read what whisper heard: a wrong word there may be hard to understand for people too.

**Shots**

| Field | Meaning |
| --- | --- |
| `at`, `len` | Start and length in the video, seconds. Shots must touch, with no gap. |
| `src`, `from`, `speed` | Video or picture, where to start in it, how much faster |
| `crop` | `[x, y, width, height]` from 0 to 1. Cuts away empty or private parts. |
| `camera` | List of `[time in shot, x, y, zoom]`. x and y are the point to look at, 0 to 1. The time is when it arrives; the move starts 0.7 s before. It zooms in slowly by itself and never goes past the edge of the source, so a point near the edge is not centered. |
| `fit` | Shows the whole source instead of filling the tall card. Use it for wide windows that must be seen whole, for less than 2 s. |
| `full` | Fills the whole screen. Only for sources recorded at 9:16. |
| `keys`, `label` | Drawn keys and a short label |
| `race` | Two counters that run at the same speed: `[{label, value, unit}, {…}]`, the rival or the product's own heavier state first. In the first shot they start at 40% of the larger number, so the first frame already shows a winner. `raceNote` holds the small print. |
| `lanes` | The test style: 2 to 4 rows `[{name, icon, value, unit, digits, win, badge, src, from}]`. With `src`, each row plays its own take from the moment of the start (`from`), and its clock stops at `value` seconds. Without `src`, each row is a bar with a number, for memory or price. `rate` plays every row and clock faster by the same factor, `hold` waits before the start. Say the factor in a `note` when it is not 1. Never set `rate` per row: the same speed for all is the point. |
| `table` | The score: `{head: […], rows: [{name, icon, cells: ['*0.3 s*', 'no']}], ask, small}`. Stars mark the best cell of a column. Put a column the product loses in it. `ask` is the closing question. Give `lanes` or `table` a `src` and the footage plays behind it, darkened. |
| `cut` | `true` starts the shot without the small pop. Use it when the footage goes on. |
| `split` | A before/after slider: `{ "src": "before.png", "from": 0, "x": [[0, 0.2], [1, 0.8], [2.4, 0.5]] }`. The other picture is on the left of the handle, `x` is where the handle is (0 left, 1 right) at each second. Needs no `camera`. |
| `close` | In a reel with a room: show this shot as the large card in front of the room, not on the monitor |
| `note` | Small print over the lower part of the card (move it with `.note{top:…px}` in `css` when it covers the interface): conditions, "Simulated", "Not advice" |
| `end` | Name, icon, one line, and either `url` or `comment` (the word to comment), over the running product |
| `html`, `js` | Your own scene inside the card. `js` gets `tl` (a paused GSAP timeline), `at`, `len`, `root`. Use only transforms and opacity, no timers and no random. |

**Early request:** `"ask": { "at": 5, "word": "NAME" }` shows "Comment NAME for the link" at the lower left until the end card. `after` changes the last words.

**Cover:** `"cover": { "text": "Two short\nlines", "shot": 0, "at": 0.2 }` picks the shot and the second in it; `size` and `css` adjust it.

**A room:** `room.mjs` renders a desk with a monitor, window, lamp and plant, new for every reel. It needs a graphics card and about 2 minutes.

```
npm install three@0.170.0 three-mesh-bvh@0.7.8 three-gpu-pathtracer@0.0.23
node room.mjs room.png night picture=still.png seed=3 flip=1 led=#ff9a3c samples=280
```

The looks are `night`, `dusk` and `day`; `picture` is a still of your recording, so its light falls on the desk. Try `w=540 h=960 samples=80` first. Then `"room": { "src": "room.png", "camera": [[0, 0.5, 0.5, 1], [4, 0.5, 0.45, 1.6]] }`: every shot plays on the monitor, and `camera` moves through the whole room (seconds of the video, x, y, zoom). The screen is x 76 to 1004, y 624 to 1146, so record in 16:9, at least 1920 wide. Zoom 1.5 to 2 for close views, aimed so that the button or number you talk about is inside the frame. `end` and `ask` find their own place on the desk, and captions stop while the end card shows. With `day`, use a light `bg` and a dark `ink` in the theme, and give `.note` a dark background.

Also: `top` puts a line above the card (`*word*` gets the accent color) and hides captions while it shows. `css` at the top level restyles anything. `song` uses the user's own track instead of made music. `fontFile` in `theme` loads the product's own font; the name alone is enough for common Google fonts. `look` lists the seconds for `--look`; give several for a long shot with camera moves. `musicVolume` is 0.42 under a voice. `music` also takes `bpm` and `breaks`, a list of seconds where the beat stops for a moment.

**Voices:** am_michael (calm, friendly), am_puck (lively), af_heart (warm), bm_george (British). **Moods:** `drive` (house, fast tools), `phonk` (dark, loud, games and speed), `lofi` (calm, notes, planners, reading), `pulse` (minimal, under a lot of talking). Choose for the product and change `key` and `seed` for every video.

**Sounds:** click-soft, click, key-press, typing, pop, whoosh, whoosh-short, whoosh-cinematic, riser, impact-bass-1, impact-bass-2, chime, ping, sparkle, notification, error, glitch-1 to 3. One per event at most, quiet, a hair before the cut.

## 6. Make it better before you show it

Look at the pictures from `--look`, `build/first.jpg` and `build/sheet.jpg` at phone size, and at a few full-size frames. Fix everything you can answer no to:

1. Would a stranger stop on the first frame alone?
2. Is the product on screen, large, in every shot? Can you read what matters at 25% size?
3. Does something happen in every 1.5 s? Is each shot already at its interesting part when it starts, and does it end on the result?
4. Without sound, is the story still clear? Without picture, is it?
5. Does every caption line up with what is said, and does no caption end on a lone small word?
6. The card is x 24, y 440, 1032 by 1290 px, so its lowest 130 px lie under Instagram's text. Nothing important there, in the top 170 px, the lowest 320 px, or the right 130 px below the middle.
7. Is every claim in the README or a measurement, with conditions in small print?
8. Money, health or law: is the data invented, is that said on screen, and is nothing advice or a promise? Do the app's own hints name real companies?
9. No personal data: names, paths with a user name, mail, tokens, chats, other windows, notifications.
10. Is it different from the last reel in hook, content, color and music?
11. Watch the seam: last frame, then first frame.

`reel.mjs` prints a line starting with `FIX` for a wrong size, stillness, black frames, an empty first frame, gaps between shots, old captions, or bad loudness. None may be left. A line with `NOTE` is a warning about pace: fix it or say why not.

You cannot hear. Say that voice and music were measured, not heard, and ask the user to listen once.

## Study more reels

Only when the user asks for it, or when no pattern in [styles.md](styles.md) fits the product.

- If the user's notes have a `reels` folder with a `_guide.md`, such as `career/reels/`, read the guide first and follow it. Put new rules, results and studied reels there in the same turn.
- The user's list is `_studied.md` in that folder, or in the posts folder in older setups: the Studied tab of The Signal in the Luna app. Ask where it is if you cannot find it, and make no second list. Read it before you write hooks too, since it holds what worked and what to try next.
- Skip every reel whose ID is in it, and reels older than 30 days, because their trend may be over.
- Add each studied reel above the first `## ` heading: `## https://www.instagram.com/reel/ID/`, then one line each for `- from:`, `- numbers:`, `- studied: YYYY-MM-DD`, `- lasts:` (always, or trend when it depends on the moment), `- about:`, `- works:`, `- use:` and `- next:`. Never invent a number.

## 7. Hand over

Give the user the file, and for each video:

- **A cover** from `--cover`. The profile grid shows only the middle, about x 135 to 945 and y 420 to 1500, so look at `build/cover-grid.jpg`: every word must be whole there, and readable at that size. At most 6 words.
- **A caption with substance.** The first line is the hook or the request, since only that shows before "more". Then 2 to 5 short lines with the results, the names of the apps, the conditions and "Send this to the friend who…", then 3 to 5 exact hashtags. Instagram and its search learn from it what the reel is about. All the hits in the study had such a caption; "comment X and I'll send it over" alone says nothing.
- **A pinned comment** with the honest limit, asked as a question people will argue about.
- **Alt text** in one sentence.

Do not post, push or upload without a clear yes.

If the video asks for a comment, tell the user plainly that **every commenter must get the link in a message**, by hand or with an automatic reply tool that they set up themselves, and give them the text of that message with the link. If they do not want that, end on `url` or "Send this to…" instead.

Tell the user what helps after posting: put the repo link in the bio, answer the first comments, and add a trending track at very low volume in Instagram.

- **The file name next to its caption,** so that the right caption goes with the right video. We once posted one reel twice, the first time with the caption of another.

**Then learn from it.** After a day, look at views, average watch time, shares, saves, comments and new followers of each reel. Meta Business Suite, Insights, Content shows watch time for all reels in one table; the curve of where people leave is only in the phone app. Watch time says whether the subject and the first seconds work, comments and saves whether the offer does. Change one thing at a time, and do not conclude anything from fewer than about four reels. If two rounds of better editing do not move the watch time, change the subject.

Read the comments for the next video. "You asked for X" with the comment on screen is a hook, and a test that viewers chose brings them back.

The "AI content" label of Instagram is right for a made voice or a rendered room, and did not stop others: a labelled reel of an account with 4,000 followers got 73,000 views. Leave it on.
