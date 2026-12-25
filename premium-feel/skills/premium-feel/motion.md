# Motion

## Values

| Use | Duration | Curve |
|---|---|---|
| Press, hover, toggle | 120 to 200 ms | `cubic-bezier(.2,.7,.2,1)` |
| Menu, tooltip, dialog in | 250 ms | `cubic-bezier(.22,1,.36,1)` |
| The same, out | 150 ms | same |
| Text and object entrances | 600 to 1100 ms | `cubic-bezier(.22,1,.36,1)` |
| Scene to scene, page to page | 900 to 1400 ms | `cubic-bezier(.77,0,.175,1)` |
| Opening of a page, first frame to rest | about 2000 ms, see [opening.md](opening.md) | several, overlapping |
| Letter stagger | 12 to 30 ms, total under 500 ms | |
| List stagger | 40 to 60 ms, first 8 items only | |

Scroll-linked motion follows the scroll with damping: `x += (target - x) * (1 - Math.exp(-dt * 6))`. On a page that uses `coastScroll()` (see Small motions) the scroll is already soft, so raise that 6 to 10 to 14, or the scene trails behind the hand. The page always goes where the hand sends it and as far: no snapping, no sections that hold the wheel.

## Smoothness is part of the look

Making a page cheaper may change how a frame is drawn, never how it moves. After tuning, scrolling feels the same or smoother than before; if it does not, undo that step and save somewhere else.

- **Everything runs on time, not on frames.** Use the real `dt` (capped at 50 ms) in every damp, spin and drift, so 60 and 120 Hz move alike.
- **One damped scroll value drives the whole stage:** camera, light, thread, instruments, speed blur. Separate dampings drift apart and look like stutter.
- **Continuous paths.** The camera and its target follow one smooth curve through all scenes (`CatmullRomCurve3` or smoothstepped blends that overlap). Speed never jumps to zero at a scene border, and easing is not stacked on top of damping.
- **Full frame rate whenever anything follows the reader.** Saving frames is only for a page nobody is touching, and full rate is back on the first scroll or pointer event.
- **Nothing pops.** Detail, shadows and particles change while hidden or by fading. Shadows update on every frame in which their object moves. Resolution changes only while the page is still; `glass.js` waits for that.
- **Never saved on:** in-between frames, damping, stagger, the length of a transition, the number of things that move in it.

Watch it as well as measure it: take 8 screenshots in a row, 50 ms apart, during one steady scroll. The thread moves about the same distance between each pair.

## What separates rich motion from basic motion

Basic motion: things fade or slide in once when they appear, each alone, and then nothing happens. Hover changes a color. To get past that:

1. **Motion explains.** Every big movement shows something the text claims: faster, smaller, many into one, inside out. If the claim is understood as well from a still picture, choose another movement.
2. **Parts, not blocks.** In a big moment, a thing comes apart where it really has joints: its panels, its layers, its pieces, each with its own start and path. Strips, tiles or letters are right where they suit the subject or the claim; without a reason a picture moves whole.
3. **Cause and follow-through.** One thing moves first and the others answer 40 to 120 ms later: the ground takes the light, neighbours make room, a trailing part lags, overshoots a little and settles.
4. **Two properties that disagree.** Position arrives before scale, the edge opens faster than the content inside it moves. Everything on one curve and one duration looks like a preset.
5. **It can be steered.** The scroll scrubs it forwards and backwards, the pointer bends it, and grabbing it mid-way works. Speed matters: a fast scroll stretches, bends or blurs it, and it relaxes after.
6. **It ends as something.** The last frame of a movement is the layout of the next part, not an empty place where something was.

Plan as many **moments** as the Motion dial says, 1 to 3, that follow all six. Between them the page stays alive in a quieter way ("Between the moments", below). Answers to a click or drag (Small motions, below) are not moments and are not counted: all of them ship. Ten small effects that play by themselves are clutter; three big ones are a page people describe to a friend.

**Storyboard each moment first:** five frames, at 0, 25, 50, 75 and 100%, one line each, saying where every part is and which single line of text is on screen, if any. If two neighbouring frames read the same, something is missing between them.

**A pinned moment**, driven by one damped value:

```html
<section class="moment" style="height:400vh"><div class="hold" style="position:sticky;top:0;height:100svh;overflow:clip">…</div></section>
```

```js
const seg = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
const raw = () => Math.min(1, Math.max(0, (scrollY - top) / (height - innerHeight)));
p += (raw() - p) * (1 - Math.exp(-dt * 8));
parts.forEach((el, i) => {
  const t = seg(p, .15 + i * .03, .45 + i * .03);
  el.style.transform = `translate3d(${x[i] * (1 - t)}px, ${y[i] * (1 - t)}px, 0) scale(${1 + .2 * (1 - t)})`;
});
```

**Shape to shape, the middle must also be a shape.** Lines or particles that fly straight from one form to the next pass through a knot. Let them travel in order along the form (first line first, 2 to 3% of the scroll apart), match each point to the nearest point of the next form, or gather them into one simple form in between: a line, a bundle, a circle. Stop the scroll at 30, 50 and 70% and look: if it is a tangle, it is not finished.

**Between the moments.** Go through the other sections and ask of each what would make it feel less like a printed page: something that answers the hand, a picture that changes with the text, a part that arrives in its own way, a detail that lives. Use it where it fits, and keep it small: subtle is enough, and not everything has to be cinematic. Where nothing fits, a sharp picture and good type stay still, and that is better than an effect put there to have one. Several calm sections in a row are fine when their pictures are good.

**No empty window.** Between two moments, no more than half a window height without a picture or a headline. Check it at every half window of scroll.

Beats overlap by a third, so something is always moving while the reader scrolls. Leave the first and last 8% still. Every beat has its one line of text at a fixed place. Everything inside the pin must fit a 640 px high window, because what does not fit can never be scrolled to. The sticky part needs all parents without `overflow: hidden`.

**A follow-through spring** for parts that lag behind, with `k` 120 to 220 and `c` 14 to 22: `v += ((target - x) * k - v * c) * dt; x += v * dt`.

**On a phone** the same moment runs with fewer parts and a shorter pin, about 200vh. With reduced motion the pin is removed and the frames at 0 and 100% are shown one under the other; a scene behind the page crossfades between its states.

## Things that react to the pointer

Tilting cards, magnetic buttons, grids, particles, lines, maps, photos that shift: whatever it is, it must look as good while it reacts as it does at rest. A still screenshot never shows this fault, so it is the one most often shipped.

- **Continuous in space:** neighbouring parts move by nearly the same amount. The amount fades with a soft bell that starts and ends flat, never a hard radius and never `1 / distance`.
- **Continuous in time:** the target jumps, the thing does not. Everything goes through one critically damped spring, also on entering, leaving, and when the pointer is fast.
- **No flip in the middle:** a direction worked out as `position - pointer` turns around when the pointer passes over the part. Hold the old direction near zero, or let the amount go to zero there.
- **Shape is kept:** corners stay corners, curves stay curves, text stays sharp. Use enough points, tiles or particles for the strongest bend.
- **It rests:** back to exactly the starting position, and no work per frame after that.
- **Touch:** the same reaction follows a press or drag, or is left out. Nothing important depends on hover.
- If the product already has this effect, read its source and copy how it behaves (radius, height, speed, what stays fixed). People who use it notice the difference at once.

**Lines** (cables, threads, waves, graph edges, routes) have to stay one smooth curve in every frame, touched or not. The obvious way, pushing every point straight away from the pointer, breaks them: points on both sides of the pointer get opposite directions, bunch up, and the line shows a corner. A shader that does this per vertex has the same fault.

1. **One direction for the whole line.** Find the point of the resting line closest to the pointer. Its offset from the pointer, normalized, is the direction for all points. Keep the previous direction while the pointer is nearly on the line (under 10% of the radius), so it does not flip.
2. **A soft bell for the amount:** `bulge = height * (1 - u * u) ** 2` with `u = distance / radius`, 0 outside. The radius is at least 4 times the height; a narrow, high bulge is a kink however smooth its formula.
3. **Ends stay put:** multiply by a smoothstep over the first 15 to 20% from every fixed end.
4. **A critically damped spring per point** toward rest + bulge, never the bulge itself, so it follows and settles without wobble.
5. **Lines of one bundle share direction and bulge,** from the middle line of the bundle. If each is bent alone, they cross and fan out.
6. **Enough points, smooth joints:** 48 or more per line, more when bent tighter, drawn as a ribbon whose normals are averaged between neighbouring segments, or through a spline.

```js
const near = rest.reduce((a, b) => dist(b, mouse) < dist(a, mouse) ? b : a), d = dist(near, mouse);
if (d > radius * .1 || !side) side = { x: (near.x - mouse.x) / (d || 1), y: (near.y - mouse.y) / (d || 1) };
rest.forEach((r, i) => {
  const u = Math.min(1, dist(r, mouse) / radius), h = Math.min(1, i / (rest.length - 1) / .18);
  const b = height * (1 - u * u) ** 2 * h * h * (3 - 2 * h) * strength;
  spring(points[i], r.x + side.x * b, r.y + side.y * b, dt);
});
```

Do it on the CPU or give the shader `side` per line. **Check at 2x zoom** with the pointer beside the line, exactly on it, at its root and at its tip, and while moving fast across several: no corner, no bunching, no change of thickness.

## Small motions: nothing snaps

The big moments make people look, the small motions make them believe it. **Whatever a person causes, they see it happen:** between before and after there are frames, and they show where the new thing came from. One link that teleports makes the whole page feel cheap.

| They do this | What usually ships | What ships here | Code in controls.js and controls.css |
|---|---|---|---|
| Turn the wheel and let go | The page stops dead with the wheel | It coasts: it runs on a little and settles, about half a second to the eye. A turn the other way takes over at once, keys and the scrollbar stay direct, touch keeps the phone's own coasting | `coastScroll()`, once per site. Not in an app, where lists answer directly |
| Click a link to a place on the page | The page is suddenly somewhere else | The page travels there, slow at both ends, 0.5 to 1.4 s by distance. Wheel, touch or a key takes over at once. It lands on a finished picture, not in the middle of a moment | `travelLinks()`; `data-land="0.6"` on a pinned section lands 60% into it |
| Open or close a fold | The content is just there | The height opens, the text follows a little later, the arrow turns with it. Closing is the same way back. Clicking midway turns it around | `foldDetails()` for `<details>`; `.fold` for a panel with its own button |
| Click a button that does something | Nothing, or the label is swapped | The button becomes its answer: the label leaves, the shape draws in around a sign of progress, a check draws itself, then it returns. The space it takes on the page stays the same | `act(button, work)` with one `<span data-face="rest">`, `busy`, `done`, `fail` each |
| Click a download or outside link | Nothing until the next page appears | The same, without delaying the link: the arrow drops into its tray and the label says what is happening | `act(link)`, never `preventDefault` |
| Click the signature | Nothing, it only follows the pointer. Or the page scrolls away | It plays: its own effect from the point that was hit, and the next click goes on from there. The page stays where it is. See "A signature has a body" in [scene.md](scene.md) | Your scene, driven by `follow()` |
| Drag a bar or slider | The picture is stuck to the handle and stops dead | The handle is under the finger, the picture runs after it and settles in 300 to 500 ms. A click on the track sends the handle there, it does not appear there | `glideSlider(input, { handle, result })` |
| Change a tab, view or theme | The picture is replaced, or the whole picture zooms, flashes or bounces | The mark travels, the old picture leaves in the direction of travel or turns into the new one. **Only what changed moves:** frame and unchanged parts stay still to the pixel, and it goes straight from the old state to the new one, without a third in between | `slideMark()` for the mark |
| Open or close a menu, dialog, large picture | It opens nicely and vanishes | It closes into the place it came from, a third faster than it opened | `<dialog class="grow">` with `transform-origin` at the button |
| Add, remove, filter, sort | The list jumps | The others slide to their new places, the new one grows in | |
| Change a number or short text | It flips | Changed digits roll, the box changes width smoothly | |

`follow(apply, { speed })` is the damped value behind the slider, from 0 to 1. Use it for anything else a control moves: a camera, a clip, a light. With a damped scene already running, set its target and leave the settling to the scene.

```html
<button class="btn btn-main" id="copy">
  <span data-face="rest">Copy command</span>
  <span data-face="busy"><svg viewBox="0 0 16 16"><path class="spin" d="M8 2a6 6 0 1 1-6 6"/></svg></span>
  <span data-face="done"><svg viewBox="0 0 16 16"><path class="draw" pathLength="1" d="m3 8 3.5 3.5L13 5"/></svg>Copied</span>
  <span data-face="fail">Not copied</span>
</button>
<script>copy.onclick = () => act(copy, () => navigator.clipboard.writeText(command));</script>
```

**The code is the mechanics, the look is yours.** A ring and a check are what every site has. Take the answer from the product: the ring is its logo closing, the fill runs in like its material, the check is made of its smallest part, the fold opens along the signature's edge, the picture settles with the weight of its subject. Same family everywhere, not a new trick per control.

- The done label is true: "Copied" after it is copied, "Opening GitHub" for a link, never "Downloaded" when nobody can know.
- The action starts at once. The motion covers the wait and never adds to it.
- Everything can be turned around midway and starts from where it is, not from the beginning.
- Neighbours do not move, except when room is really needed, as for a fold.
- In a tool at Motion 0 or 1 the same answers stay, at 150 ms and without travel; shortcuts answer without motion.
- With reduced motion the end state is there at once, with its label and check.

## Scene transforms

**A transition continues what the page is about.** It is made of what is on both sides of it: a part that stays, a picture that opens into the next, an edge that moves on. A material that appears only to change the section (a flood, a cloud, a burst of pieces) belongs to another page. A clean cut or a short move is always a good transition, and better than a clever one that needs an explanation.

**The same thing from another side is not a new scene.** Put the stills of all scenes next to each other. If they show one object in one room and only the camera has moved, something still has to happen to the thing or its world: it changes its state, its form or its use, or becomes the tool that explains the next claim. Whether the color of the page turns with it, or a section gets a form of its own, follows from what that section has to show. None of these is a duty: a page that is strongest in one room stays there and can say why. The same goes for the shapes of the logo: good where they do something, decoration where they are only repeated.

**A good one is remembered:** people describe how one part turned into the next. Choose the one or two places where that says something, most often where the ground goes from dark to light, and let a shape, a material or an object of the first part become something in the second. The others may be a plain cut or share one simple move. **Not on a 3d or scroll page:** there every change of section goes through the main object ("One object, one story" in [scene.md](scene.md)), two or three of them large, the others short. Some ways, if one suits the subject. They are examples of how far a change can go and not a menu: a page put together from this list moves like every other page made from it ("The page has a way of moving that no other page has" in [scene.md](scene.md)):

- **Open from a strip:** the first image grows from a thin line to full screen
- **Pass through:** the camera goes into an opening, lens or gap in the thread and comes out in the next scene
- **Become:** particles or parts of one thing rearrange into the next
- **Cut by shape:** a moving edge from the subject (an iris, a door, a pour, stepped blocks) uncovers the next color world
- **Turn the stage:** ground and objects rotate the next scene into view
- **Flatten:** a 3D thing lands and becomes the flat panel, chart or form you use next
- **Flip the light:** the source goes out or on and the whole palette inverts with it

**A transform arrives somewhere people stay.** Do not open, build or fill something only to close it again on the next bit of scroll. If the state in the middle shows nothing new and nobody stops there, leave it out and go straight from the first thing to the last.

During a transform, text leaves first (about 200 ms), the scene moves, then new text arrives. Raise `glass.lens.z` with camera speed.

## The logo at play

For the page that drew it as its signature, and an idea for one big change of scene on any other, where it suits. The logo is not shown, it is **taken apart and used**: each of its shapes becomes a window, a tile or a hinge, and the product comes in through it.

1. **Take it apart.** Write down the simple shapes in it: a petal, a hexagon, a bar, a ring, the gap between two letters. If the mark is only a word, take one letter or the space inside it. With no logo, take the simplest shape the product itself has.
2. **Let the product in.** From the first screen on, the shapes hold pieces of its real screen, photo or material, all cut from one picture, so that they belong together before they join.
3. **Give each change of scene another move with the same shape.** Choose the ones that say something here:
   - The shapes grow and lose their curves until together they are the whole product, sharp and usable.
   - One shape grows past the edges of the window and is the ground of the next scene.
   - It multiplies into a field of tiles that turn over one after the other, and the picture behind is the other state: dark to light, before to after.
   - The tiles count or compare something true, then fall away until the right number is left.
   - It travels over the product as a lens and enlarges what the text is about.
   - Each tile is a feature and opens to show it.
4. **Close the circle.** At the end the product folds back into the shapes, beside the main button.

- **The product takes over early.** By the second scene people look at the product, and the shape is only how it moves. A scene in which the logo is alone and shows nothing is decoration and goes.
- **At most three or four of these moves on one page,** each once. The sections between use the shape small or not at all.
- **The mark stays right.** At rest it has its true proportions and colors. In between it may bend, split and multiply.
- **Clean in the middle.** Draw the shapes as paths with the same number of points, so that the corners run straight to their places; use `clip-path` or a canvas path over one large picture, not one picture per shape. Parts start 40 to 80 ms apart. At 30, 50 and 70% it is still a shape, with crisp edges.

## Text

- Headlines rise out of a line mask, by letter or word: `overflow: clip` on the line, `translateY(110%)` to 0. Keep the full text for screen readers and hide the split copies with `aria-hidden`.
- Secondary text: 8 px of blur, 12 px of travel and opacity, together.
- **Text moves with its picture.** When a step, a tab or an object changes, its number counts or rolls and its words change in the same movement, from the same side and with the same weight. A picture that transforms beside text that is simply swapped feels half finished.
- A plain fade up on every section reads as a template. Use a mask, or nothing. The same mask on every headline is a template too: hero and moments only.

## Interface feedback

- Press: `scale(.97)`, back out with the same curve
- Enter from `scale(.95)` and opacity 0, never from 0, with `transform-origin` at the thing that opened it
- The same element grows into its detail view; its old copy never disappears
- Tab highlight travels, front edge first, back edge about 60 ms later. With glass, the highlight is a lens
- Icons swap by crossfade with 4 px of blur
- Only the digits that changed roll, in tabular figures
- Success: one pulse and a check that draws itself. Error: one shake, then the message
- Skeletons in the shape of the content, then the content fills them
- Dim everything else when one thing needs attention
- Update the screen at once and sync afterwards. Everything answers within 400 ms
- A theme change spreads out from its switch
- A deleted row folds shut
- The more often something is used, the less it moves. Shortcuts in a tool do not animate

## Always moving, slightly

At rest, 2 or 3 things still move: air drifts, light flickers, the thread sways under a degree. The camera does not follow the pointer. Nothing loops visibly.

## Reduced motion

Under `prefers-reduced-motion: reduce`: scenes crossfade in 200 ms, no camera travel, no speed blur, no drifting. All content is still there.
