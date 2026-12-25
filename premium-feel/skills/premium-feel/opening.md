# Opening and hero

The first three seconds decide whether a page feels expensive. Most pages waste them twice: a loader that has nothing to do with the page, then a hero that only fades in.

**One rule above the others: the opening ends as the hero.** What moved in the opening is still there when it stops, in its final place. Nothing is shown, thrown away and replaced by a page.

## How long

| Page | Opening |
|---|---|
| Landing page, company or product site | About 2 s from the first frame to rest |
| Portfolio, campaign, story, launch | Up to 3 s, when the opening itself tells something |
| Page people come back to daily, docs, shop pages behind the home page | None. Parts of the hero move in, 600 ms at most |
| App, dashboard, tool, checkout, settings | None. The last screen is there at once |

- The headline can be read by 1.6 s, in a 3 s opening by 2 s. The nav and main button work as soon as they can be seen.
- **Any wheel, touch, click or key ends it** within a quarter of a second, and that first scroll already moves the page.
- **Once per visit.** Coming back in the same session plays the same opening five times faster, or not at all.
- After the loading state, slow loading never makes it longer. If the picture or 3D is late, the opening runs on a still of it, and the live version fades in over the same frame.
- With reduced motion the finished hero is there at once.
- The times count from the end of the loading state. No enter button, no percent counter, no sound.
- **The ground color is in the first line of the page:** `<html style="background:#…">`, and in `theme-color`. A white frame before a dark page is the cheapest looking fault there is.

## The loading state

A landing page, campaign, portfolio or story has one by default, before the opening. Leave it out when it does not fit (docs, tools, shops, pages people come back to daily, a page with nothing heavy to load) or when the request says so.

- **It covers real work:** fonts, the hero picture, the 3D scene and its shaders. It ends when these are ready. It stays about 0.6 s at least, so that it does not flash, and is never held longer for show.
- **It is the first frame of the opening.** Same ground, same object or mark in its simplest state, and what it does shows progress: it fills, draws itself, gathers or lights up as things arrive. When everything is ready it goes on into the opening without a cut.
- **It belongs to the product.** No spinner, no bare bar, no percent number, no "Loading". One thing, no sentence to read.
- After 4 s the page opens with a still of the hero, and the live version takes over when it is ready. If something fails to load, the page opens too.
- In the same session it does not come again. With reduced motion it is a still. The words of the page are in the HTML underneath from the start, and without script the page is simply there.
- **Test** with an empty cache, on a slow connection and on a weak graphics card: is something moving within 0.3 s, is there no jump into the opening, does it always end?

## Choose an opening

**A 3d page always has an opening of its own,** loading state included: made from its main object, and impossible to put on another page. Starting on a finished scene that is simply there feels as if something is missing. The table below gives the kind of movement, the product gives the form.

Write down which one fits and why before building it. The first that comes to mind is usually the logo; take it only if the name is what people should remember. It has to suit the drawn signature and opening picture, and its shape, edge or material comes from the subject.

| Opening | What happens | Fits | Falls flat when |
|---|---|---|---|
| **The mark becomes the header** | The logo or name stands large, its letters slide or fill in, then it travels to its place in the nav while the page appears under it | Studios, brands, products with a strong name or letterform | The logo is a plain word in a common font |
| **The frame grows** | A small window of the hero picture sits in the middle or where the product is, holds for a beat, then grows to full screen. The picture inside moves slower than the frame | Photos, video, places, products in use | The picture has nothing to see at small size |
| **A shape uncovers it** | A shape from the product (a door, a lens, blocks, a leaf, a blade) opens over the next picture | Products with a clear outline or mechanism | It is a plain circle for no reason |
| **A line opens** | A thin line draws itself, stands for the horizon, a seam or a slot, then parts into the full picture | Architecture, furniture, screens, precise and calm brands | The line reads as a loading bar and nothing follows from it |
| **The picture arrives in parts** | It unrolls along a curve, turns in as slats, or lands in strips 40 to 60 ms apart | Paper, cloth, print, travel, anything folded, rolled or stacked | The strips are even, straight and have no reason |

**The words arrive too.** An opening in which only the object moves, while headline, text and buttons are simply there, is half an opening. They come in with the object and because of it: pushed up as it lands, uncovered as it passes, wiped in by its light. The headline comes by line or word with a treatment that suits the material (masked, unfolding, focusing), then the small text, then the buttons, 60 to 100 ms apart. Libraries at the end of [interface.md](interface.md) has headline effects.

Beats of a 2 s opening: 0 to 0.3 s ground and first mark, 0.3 to 0.9 s the one thing people watch, 0.9 to 1.6 s it turns into the hero while the headline comes in, 1.6 to 2 s nav and buttons settle. The beats overlap; at no point does everything stand still.

## Build it from the end

Lay out the finished hero first, with no opening at all. Then animate **from** the opening pose **to** that layout, with keyframes that have only a `from`. So the last frame cannot differ from the page, and without script the hero is simply there.

```html
<html lang="en" style="background:#14130f">
<head>
<script>
  try { document.documentElement.dataset.opening = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : sessionStorage.opened ? 'again' : 'first'; } catch { document.documentElement.dataset.opening = 'first'; }
</script>
<style>
  @keyframes open-frame { from { clip-path: inset(36% 40% round 14px) } }
  @keyframes open-inside { from { scale: 1.35 } }
  @keyframes open-line { from { translate: 0 110% } }
  :is([data-opening=first], [data-opening=again]) {
    & .hero-frame { animation: open-frame 1.1s .4s cubic-bezier(.77,0,.175,1) backwards }
    & .hero-frame img { animation: open-inside 1.7s cubic-bezier(.45,0,.2,1) backwards }
    & h1 .line > span { animation: open-line .8s calc(.95s + var(--i) * 80ms) cubic-bezier(.22,1,.36,1) backwards }
  }
</style>
```

```js
const root = document.documentElement;
const opening = () => document.getAnimations().filter((a) => a.animationName?.startsWith('open-'));
const faster = (n) => opening().forEach((a) => a.updatePlaybackRate(n));
if (root.dataset.opening === 'again') faster(5);
for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(type, () => faster(10), { once: true, passive: true });
Promise.allSettled(opening().map((a) => a.finished)).then(() => {
  root.dataset.opening = 'done';
  try { sessionStorage.opened = 1; } catch {}
});
```

- The names of all opening keyframes start with `open-`, so skipping finds them and leaves the rest of the page alone. In GSAP the same is `timeline.timeScale(10)`.
- For the mark that travels, measure the logo in the nav and in the large pose once, and start from that offset and scale. It is one element, never two that swap.
- Large type is scaled down from its big size, not up from the small one, or it is soft while it is big.
- Load the hero picture and the display font first: `fetchpriority="high"` and a `preload`. Everything below waits.
- In a 3D scene the opening is the camera's own move into its first position, driven by the same damped value as the scroll.

## Sparse or rich

Both are premium. Choose one for the page, name the reason in the sheet.

| | **Sparse** | **Rich** |
|---|---|---|
| Choose it when | One picture says it all: a photogenic product, a place, a person, food, clothes, a strong name. **For software** a plain window is not enough, however sharp: its screens carry a hero when something is done with them ("The product is the main actor" in [scene.md](scene.md)) | What it does cannot be photographed: an app, a tool, a process, a system, something invisible or invented. Or the subject has a world of its own |
| It is | One photo, video, object or giant word, and **one** effect | A place with six layers ([scene.md](scene.md)) |
| Where the detail is | Inside the picture: light, texture, grain, a sharp edge. In the type: size, crop, spacing | In things at many depths |
| Check | One idea, seen in a second, still good as a still | Depth everywhere, and still one thing seen first |

A sparse hero is not an empty one:

- The picture fills the window, or the word fills its width, or an object stands so well in its space that the empty part looks placed. A small object in the middle of a gradient is none of these.
- The picture is excellent and sharp at 2x. If the only one there is is weak, build the rich route or lead with type.
- The six layers do not apply to it. Everything about type, spacing, states and speed applies twice, because there is nothing to hide behind.
- Later sections of a sparse page may be richer. It never turns into rows of cards.

## Calm at both ends

The first and the last screen are read in a second, on both routes. **This is about the picture at rest, not about how it gets there.** A calm frame with a weak entrance is only plain: the opening, and the way into the ending, are two of the strongest moments of the page.

- **One thing is seen first, with few words and one main button.** It may be an object, a picture, a video, a working piece of the product or the words themselves. Nothing competes with it: no second picture of the same weight, no text in the scene beside the headline.
- **Read in one place, on both routes.** Besides the menu bar there are at most three pieces of text: the headline, one short line that says what the product is, the button. If the headline already says it, the line goes. They stand together, so the eye makes one stop; a headline cut in two across the window, a line in another corner and a hint at the bottom are five things to read. A card, a badge, a second paragraph, a version or a date floating in a corner is what makes a hero feel crammed: leave it out or give it a section. The object shows by moving that it can be used; if the action starts the page, one cue may join after the opening ("Cues" in [scene.md](scene.md)).
- **The product is in the first screen,** not only its logo or a stand-in for it. Within five seconds a stranger knows what it is and what they would do with it, from picture and headline together. For software that means some of its real interface is seen and recognised, even if only through a shape or in part.
- **People can say what the object is.** Cover the text and ask what is in the picture. "Some glass", "something blue" is a fail: step back until the outline, the edges and the ground it stands on are in view. A close-up of a surface is for the middle of the page, when people have seen the whole.
- **About half of the window is calm:** ground, light, air, nothing with an edge or a letter in it. A picture that fills the window is calm where it is soft.
- A crowd is right only when the crowd is the message, such as thousands of orders in one evening. Even then the middle, or the place of the headline, stays clear.
- **Test:** look for one second, look away. If you remember two things or a pattern, take things out. Then look at it at 390 px wide: buttons and text stand on calm ground there too.

## The ending

It is chosen for this page like the hero is, and not filled into a form. **The logo or the signature floating in the middle, a line under it and a button below is the ending every page gets.** Take it only if two others lose against it. Write down three endings that could stand on no other page, and what people feel or know at that moment that they did not know at the top. Ways to look for one:

- The thing people did or built on the way down is finished, and it is theirs: their choice, their score, their version.
- The product is in use for the first time in full: the whole view, the real room, the evening it was bought for, with nothing beside it.
- The first picture comes back changed: solved, full, empty, quiet, seen from the other side.
- The page turns into the first step of using the product: a field to type in, a key to press, a size to choose.
- The last feature simply does not stop: it grows until it is the ending, and the button belongs to it.
- Words as the picture: they fill the window, are made of the material of the page and do what they say. A plain line on a plain ground is not this.

What it shows may be a scene, a photo, a video, a working piece of the product or type. The composition differs from the hero's and from a centered stack, unless the center is the point. Whatever it is:

- The button is the only thing that downloads or buys.
- **It finishes the story of the page.** What the hero started is solved, complete or in use here: a question is answered, the parts have become one, something people followed has arrived, the product is in the hands or the place it was made for. A logo standing alone, or a new claim that was not made before, is a stop and not an ending.
- **Its best moment plays once by itself** when people arrive, and a click plays it again. If the line says how fast, how light or how quiet something is, that is seen happening while the line is read.
- **It looks as expensive as the best section.** Same material, texture, light and detail at the same size. Put its still beside the strongest one: smoother, flatter or emptier than that one is unfinished.
- **The section before turns into it.** The parts of the last thing build this one, piece by piece and visibly. One fading out over the other is the weakest transition of a page, at the place people remember.
- **The ending has room and one button.** Platforms, versions and notes are behind it or in one quiet line. If its object can answer the hand in a way worth trying, it does; if the only idea is an ordinary one, it rests.
- **Look at the corners and edges of a shaped panel.** What is left over beside a cut or rounded shape is part of the picture: it shows the section before, or a ground that belongs there, never two dark triangles.

## The ground suits the product

The ground is chosen for this product, on both routes: a plain color, a photo, a video, the product's own screen or recording, a drawn or built place, a material, a full field of a strong color. None of them is the default. Write down why it is this one, and what it adds to what the hero says.

- **Pictures and videos** may come from the project, from your own captures, or from a source online whose license allows the use. Save them with the page, keep the license and the source in the report, and never show a stock picture as if it were the product or its customers. They are sharp at the size shown, and a video is muted, short, has a still and can be paused.
- **Plain** black, white or grey is strong when the object has color, detail or movement of its own. The object does something to it: a shadow, a reflection, an edge it stands on.
- **The words and the object stay first.** On a busy ground the headline has a calm part of the picture, or the ground goes darker, softer or stiller there.
- **No colored haze.** Two colored lights from two sides (red and green, blue and orange, purple and teal), a blurred spot of the accent behind the object, a faint tint over the whole window: that is the look of generated pages, also when the colors are the brand's.
- **Test:** take the object away. Could this ground be behind any other generated page? Then choose one that says something about the product, or make it plain.

## The hero does one thing

It has one behaviour that **shows what the headline says**. Without it the hero is a poster; with two it is a demo of effects.

| What it does | Shows |
|---|---|
| A word in the headline is hovered or tapped and the picture changes to it | Range: rooms, places, uses, styles |
| The pointer moves the light, and the shadows follow | Material, time of day, warmth, form |
| The type or picture gives way like water, cloth or sand under the pointer | Softness, flow, touch |
| The picture grows from a small frame to the whole window as the scroll starts, or shrinks into the first section | Closeness, from the whole to a part, a way in |
| The product does its job once, by itself, and can be done again by hand | Speed, precision, ease |
| Particles or parts gather into the product | Many into one, assembly, data |

- **Test:** cover the headline. Does the behaviour still suggest it? Then ask whether it says something true about this product. If it would fit any page at all, choose another one.
- It can be seen without being found: it moves once by itself after the opening, then waits for the hand.
- **On touch** it follows a drag or tap, or drifts slowly by itself. It is planned, not left out by accident.
- It follows "Things that react to the pointer" in [motion.md](motion.md), and rests when nobody touches it.
- Words that react are real buttons or links with a visible focus, and all pictures behind them are loaded before the first hover.
- Parts for several of these are in Libraries at the end of [interface.md](interface.md).

## Check it

Run [open.js](open.js) and look at the sheet of frames it saves. For each frame: is it a picture worth keeping, and can you tell which product it belongs to? Then once by hand: reload, and scroll at once. The page must obey.
