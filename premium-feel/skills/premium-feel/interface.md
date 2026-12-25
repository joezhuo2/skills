# Interface made from the place

The usual failure: a rich scene, and on top of it a 1 px line with dots for a timeline and a rounded card with two pills for a question. The interface has to look like it was built in the same workshop as the thread.

## Material sheet

Write these four before styling any control, then use only these:

| Slot | Example for a record player | Example for a greenhouse |
|---|---|---|
| **Body:** what bars, tracks and handles are made of | Brushed aluminium, black felt | Painted steel, wet glass |
| **Mark:** how it is labelled and divided | Fine engraved grooves, a red index line | Stamped zinc plant tags |
| **Fill:** what "done" or "on" looks like | Groove that catches the light | Water level with a moving surface |
| **Action:** the physical move that operates it | Lowering an arm, turning a dial | Opening a vent, turning a tap |

## Timelines, sliders, progress, charts

Every one ships with all seven parts. Draw them in canvas or SVG with the material sheet; a single stroke is a sketch.

1. **Bed:** a channel with depth, 6 to 40 px tall, lit from the scene's light side
2. **Past:** the fill material, with texture and its own light
3. **Future:** the same material before it is used: unlit, raw, empty. Not only a dashed line
4. **Scale:** ticks in three lengths, labels on the long ones, spacing that follows the true values
5. **Stages:** the bed itself changes between stages (width, grain, color), with the name inside or right under it
6. **Head:** an object from the subject, at least 16 px, that lights or presses the bed around it
7. **Reading:** the exact value travels with the head and rolls

And three responses: hover shows a ghost head with the value there; dragging lifts the head and spreads the scale near the pointer; arrow keys move it one step with a visible focus. What it controls runs after the head and settles (`glideSlider()`); nothing jumps when the track is clicked.

**A divider that compares two pictures** is a slider too, and usually the one left unfinished:

- **It reaches both ends.** At 0 and at 100% one picture covers everything, with no strip or corner of the other. A slanted or curved edge needs extra travel for that: move it until its last corner has left the frame. The handle itself stays inside the frame and can be grabbed again.
- **The handle has states.** Hover: it grows or lights up and the edge brightens. Press: it tightens and the cursor changes to `grabbing`. Focus: a ring, and arrow keys, Home and End work.
- It can be dragged from anywhere on the picture, and a click sends it there.
- **Try it:** drag to both ends and past them, and take a screenshot at each end, at rest, on hover and while pressed. All five differ.

One instrument on the page is the **main** one and gets 80 to 200 px of height. The others are smaller relatives of it, made of the same parts.

Different scenes and views may show the same data in a different form. Pick the form from the subject: a dial, a level, a map track, a stack, a strip of samples, a ring. A curve along the bottom edge is the default everybody reaches for, so use it only when the shape of the curve is itself the news.

**Crop test:** screenshot the instrument alone. Someone who has not seen the page should be able to guess the product's world from it.

## Questions, confirmations, pop-ups

A centered dark card with a question, a grey paragraph and two equal pills is the generated look. Build it like this:

1. **It opens out of the control that asked.** The bar or button itself grows to hold the question, in its own material. The rest of the page stays where it is.
2. **The place reacts.** The camera moves to what will be affected, or its light drops. That does the dimming; there is no flat black sheet.
3. **The result is drawn, not explained.** Show the outcome on the main instrument: the new path, the new time, the part that will be lost. Before and after are both visible.
4. **Words:** one line, 12 words at most, with the one number that matters large.
5. **The choices are not twins.** Going back is quiet and sits where the finger already is. The serious one is the physical **Action** from the sheet: hold, pull, slide, turn. It fills with the material and runs back if released early.
6. **Afterwards** the same spot shows what happened and offers undo while undo is possible.

It is still a dialog for keyboards and screen readers: `role="alertdialog"`, a label, focus moves in, Escape goes back, focus returns to the control. A held action also works by holding Enter or Space.

On a phone it grows up from the bottom bar and keeps the affected thing visible above it.

The same rules cover the rest: menus grow from their button, messages appear at the thing they are about, tooltips use the **Mark** style, errors sit on the part that failed, sheets carry the body material on their edge.

## Buttons

A flat colored rectangle next to an underlined link is what a page looks like before anyone designed it. Start from [controls.css](controls.css).

- **Depth in five parts:** a fill with a slight change from top to bottom, a bright inner top edge, a 1 px outer ring in a darker tone of the fill, a tight dark shadow, a wide soft shadow in a dark neutral tone. Each one is hardly visible alone.
- **The label is set, not dropped in:** 15 px, weight 600, in a 48 px button; 14 px in a 40 px one. An icon of 16 px with 1.75 px lines sits before it. Text at 17 px weight 400 inside a button looks like body text with a box around it.
- **The main button says one useful thing more** in small dimmed type after a hairline, if there is a true one: the platform, the size, the version, the price.
- **The second action is a button too,** same height and radius, in ink at 7% with an inner line. Underlined links belong inside paragraphs and in the footer.
- **Its color belongs to the page:** the accent of the product or a strong tone of the scene. A color that appears nowhere else looks like a part of another site.
- **One detail from the material sheet** on the main button only: the edge catches light from the scene's side, the fill moves like the subject, the pressed state behaves like the material. This is what makes it the button of this product.
- **Change the character with the product.** Machined (radius 6 to 8, strong top edge, dark ring), soft (radius 12 to 16, wide soft shadow), paper or flat (no gradient, 1.5 px ink border, moves 2 px when pressed), light (dark body, thin bright rim, no glow around it). Do not ship the base unchanged.
- Hover, press, focus and disabled all look different, and press is quicker than hover.
- **After the click the button turns into its answer** and back, as in Small motions in [motion.md](motion.md). Press alone is not an answer. Links to a place on the page answer by travelling.

## Hover

A button that only gets a little lighter feels dead. A good hover answers three questions: this is the thing, this is what it does, I noticed where you are.

- **The body answers:** the button rises a pixel or two and its shadow grows, its edge or key travel gets ready to be pressed, the fill shifts as a whole. **No spot of light, glow or gradient that follows the pointer** over buttons, cards or borders: it is on every generated page and says nothing about this one.
- **One movement that shows the action:** the arrow of a download drops and comes back, a play triangle moves forward, a copy icon separates into two, a theme icon turns. It plays once.
- **The material answers:** from the sheet. Metal catches a line of light, paper lifts at a corner, glass bends what is behind it, a rope tightens, a light gets brighter and lights its neighbours.
- **In a group one mark travels.** In navs, tabs, menus and lists the same highlight slides from item to item with the pointer and goes back to the current one after (`slideMark(list, mark, { hover: true })`). Separate boxes that fade in and out look cheap beside it.
- **Rows:** the fill sits behind the row with room around the text, the hairlines above and below it fade, and the action of the row (arrow, size, copy) comes in at the right end. Use `.rows` in controls.css.
- **Charts and bars:** the pointed one keeps its color, the others go to 45%, its exact value appears at its end and the scale line runs to it. Neighbours do not change size.
- **Cards with a picture:** the picture answers inside its frame, the frame stays. It plays, opens, bends or shows its other state; a zoom to 1.03 is the least it can do.
- In within 120 to 180 ms, out within 250 to 350 ms. Nothing changes the layout, nothing jumps by more than 2 px, text does not get blurry.
- Keyboard focus gets the same picture plus the ring. Under `(hover: none)` the press state carries all of it.

**Nobody has to search for the result of a click.** A press that exchanges a picture for one that looks almost the same feels broken, however correct it is. The changed place is large enough to read when the button is pressed (come closer or enlarge it), the change visibly goes from the button to the place where it lands, and what is new stands out for a moment. The place is inside the window at every size, not cut off at its edge. Compare the screenshots before and after for one second each: what changed?

**A highlight stays in its own column.** The marked, hovered or selected row of a list ends inside the space that belongs to the list, with at least 16 px to the picture or panel beside it, also when it grows or slides. Look at the first, the longest and the last row at every width: nothing runs over an image, and nothing lies under one.

**What the page says people can do, they can do.** "Leave a note", "drag it", "ask anything" is an invitation: the whole action works here, with their own words and to its end: type, send, see the answer or the note in its place, undo it. If only a part of it can work on this page, the line describes the product instead of inviting ("notes on every line"), and nothing looks like a field or a button that is none.

**What looks clickable is clickable.** People try what looks like a control, a card, a tab, a row, a key, an object that stands out, also when it is only in a picture of the product. Go through every section as a stranger and write down what you would press first, second and third. Each of them answers with what the product would really do there, usually by changing to the next real picture or recording. What cannot answer does not ask for it: it is cropped away, stands back, or is clearly part of a film that is playing.

**What people start gets an end.** If the page asks for a choice, a guess, a try or a drag, it says what came of it: when the movement stops, the result stands there large, in a few words or one number, in the place people are looking at (right or wrong, won or lost, how much, how fast, what it became). It comes from what really happened, not a sentence that fits every choice. Then the next step is offered in the same place: the other choice, another round, on to the next part. A movement that just stops, with the answer in small print inside a picture, leaves people waiting.

**Buttons that do different things look different when they do them.** If every one of them sends the same effect through the picture, it says "something happened", not what. The motion is the action itself: a filter lets the rest fall away, a stronger setting swells, a delete crumples, a comparison pushes the two apart. The page's material may carry all of them, but with the text covered people can still tell which one was pressed.

**Point at what you mean.** Where a list, a step or a recording stands beside a picture, people have to find by themselves what the words are about. Connect them: when a line is hovered, chosen or played, the place in the picture answers, and where it makes sense the other way round too. A box drawn around it is the first idea and the dullest. Look for one from this page: a lens in the signature's shape travels there and enlarges it, light falls on it and the rest goes dark, the part lifts out of the picture, everything else loses its color, the camera leans in. It travels from place to place, it does not blink on and off, and what it shows stays readable.

It lands **exactly** on the control or the result that the words name. For an action that is the button people press or what it just changed, not the panel it happens to be in. The picture is taken at that moment: before the click if the button is shown, after it if the result is. Step through every line at each window size and look at what is lit. One that points beside the thing is worse than none.

**Fills need room.** Anything that gets a background on hover, focus, press or selection already needs the padding for it at rest: 12 to 16 px at the sides, 8 px or more above and below. To keep its text on the page's edge, let the box stick out by the same amount (negative margin), and end the hairlines at the text. Text that starts exactly at the edge of its fill is the most common mistake in lists.

## Nav

Loose words spread over the top of the page are a list of links. A nav is one object with a place for the brand, the sections and the action. Choose the kind that suits the page:

| Kind | Good for |
|---|---|
| **Dock:** a compact bar, centered, floating, with all three parts inside | Scenes and pages where the content runs under it |
| **Edge:** full width on the page margin, brand left, links in the true middle, action right, a ground of its own and a hairline once the page has moved | Sites with many sections, products with a flat style |
| **Chapter:** the name of the current section with a line that fills as you read; it opens into the full list | Stories, one long scroll |

- The current section is marked, and the mark slides to the next one while scrolling. The mark is measured from the item it lies behind, never a fixed or guessed width: use `slideMark(list, mark)` from [controls.js](controls.js), which measures again when a font loads or the window changes. The word sits in its middle with the same space left and right. The same goes for tabs, segmented switches and selected rows.
- Brand: the symbol at 22 to 26 px and the name in the display face, optically on one line with the links.
- Links 14 to 15 px, weight 500, ink at 70%, full ink when current or hovered. 3 to 5 of them.
- Outer radius = inner radius + the space between. The action inside a 52 px bar is 40 px high with 6 px around it.
- On a light page the bar is lighter than the ground, on a dark one a little brighter: set `--bar`, for example the ground mixed with 45% white. The colors can be set again on any section or on the bar itself.
- It has its own ground so that text never shows through, and takes the tone of the section behind it. **Its words can be read at a glance over everything that passes under it,** at 4.5:1 or more at the worst moment, not only over the calm sections. If glass lets too much of a picture through, it gets more ground. Scroll through the whole page once and look at nothing but the bar.
- **One main button and one product name on screen at a time.** While the hero, a section or the ending shows the main button, the one in the nav is gone or a quiet link. The footer does not repeat the name while the nav shows it. Which of the two stays is a choice: a hero with a strong picture may leave the button to the bar and keep its corner free.
- **Links beside the main button** (a shop finder, the source code, a community) can be icon buttons in the bar when the icon is widely known, each with a name for screen readers and its own small answer to hover and click. They need not stand as words in the hero or the ending.
- **What is selected says so.** If one part of a group is raised, colored or larger, people can tell at once why, and what it changed. A group that has no selection has no part that stands out.
- A click on a link travels to its section, and the mark goes with it. It never teleports.
- On a phone: brand and action, and one menu button if there are more than 3 sections.

**Centering.** Check at 2x zoom, by eye and by number:

- A label is in the exact middle of its button, both ways. With an icon, the pair is centered as one; the icon side gets 2 px less padding. Fonts with uneven ascent need 1 px of correction: compare the space above a capital and below the baseline.
- Text and icon share a middle line, and so do brand, links and action in a bar.
- A centered bar is in the middle of the window without the scrollbar; the links of an edge bar are in the middle of the window, not of the space left over.
- Center a headline with its lead and buttons when they stand alone on a symmetric picture or close the page. Then all of them are centered, and lines are balanced. Beside a picture or above a list, everything is left on one edge. Never a centered headline over left-aligned text.
- A picture, number or list alone in its area is centered in it, or clearly placed at an edge. A little off the middle looks like a mistake.

**Crop test for both:** next to the same part of the best site you know in this field, does it look like it cost as much?

## Libraries

They save time on behaviour (keyboard, focus, gestures, springs) and on shaders, not on looks: take the mechanics, then restyle body, mark, fill and action from the material sheet. Left as shipped, they look like everybody else's site.

- **Start with a wish list, not with this table.** When you reach the Pointer line of the sheet, write down the parts you wish you had for this page or app, as if everything existed: "a headline that is typed by the product", "a list that sorts itself when a filter is chosen", "a slider that bends what it moves". Three to six, each with the section it is for and what it has to do.
- **Then look for each wish:** first in the libraries below, then online, in other component libraries, their showcase pages, shader and effect collections, and the sites and short videos where designers show such parts. A cheaper subagent can search; it returns two or three candidates per wish with name, link, license, needed packages and what it really does. Search for the behaviour ("list reorder animation", "image reveal on drag"), not for "cool component".
- **See it run before you decide.** Take the one that fits the product, take only its mechanics, or build your own if none is good enough. An idea seen in a video or on a site without a license may be rebuilt in your own way; its code and pictures are not copied. In the report, name each wish, what was found and what was used.
- **Use them for the show pieces.** The headline's entrance, the pointer effect of a scene and the glass bar are where a tested part beats a quick one of your own. A page that uses none of them says why.
- Use at most two for controls, and read the site's `/llms.txt` first if it has one. Pointer effects come from wherever the right one is, also from a library that is not listed, if its license allows it.
- Copy the source of the one part you need. Prefer a part that needs no package the project lacks.
- Most need React and Tailwind. In any other project, use the rows marked **any stack** or rebuild the effect by hand.
- An effect from here is never the signature. It carries one that comes from the subject.
- Pick by what the part does for this product. Leave the dithered, glitching, spotlight and gradient-text parts alone: they are on every generated page.

**Which library first.** Rated by hand for the quality of the animations and parts. If two have what you need, take it from the higher group. A lower group has weaker parts mixed in or repeats what a higher one does better, so look at each part there before you take it.

1. React Bits, Transitions.dev
2. Libraries.dev, Paper Shaders, Liquid Glass Design, Bencho, beUI
3. Componentry, 21st, Aceternity UI, Animata, Magic UI, Evil Charts
4. Motion Primitives, BoardUI, affectUI

| Need | Library |
|---|---|
| Hero ground or picture effect: water over a photo, light rays, fluted glass, paper, lens | Paper Shaders, shaders.paper.design (Apache 2.0; React, or its GLSL in **any stack**) |
| Hero headline: masked, unfolding, blurred in, pushed by the pointer | React Bits, reactbits.dev (MIT with Commons Clause): Masked Heading, Fold Text. Componentry, componentry.dev (MIT): Kinetic Text Reveal, Text Repel |
| A scene the pointer stirs: fluid, ink, swirls, a splash on click | React Bits: Splash Cursor (`contained`, `theme="light"` on light pages, own `colors` with `rainbow` off, low `intensity`) |
| One big moment: type made of particles, image ripples, 3D stacks | Componentry |
| One view carried into another | Libraries.dev, libraries.dev (MIT): Distortion Waves |
| Menus, cards, tabs, digits and pages that open, resize and swap | Transitions.dev, transitions.dev (own license, CSS for **any stack**) |
| Glass: how good ones look | Liquid Glass Design, liquidglassdesign.com/ui, a gallery of other designers' work: study it, copy nothing |
| Glass controls | For **any stack**: github.com/archisvaze/liquid-glass (MIT), an SVG filter that bends real HTML in Chromium only, and a WebGL version for all browsers |
| Switches, sliders and controls that change shape | Bencho, bencho.dev (MIT) |
| Dashboards, settings, sign-in, loading states | BoardUI, boardui.com (MIT) |
| Charts | Evil Charts, evilcharts.com (MIT) |
| Chat, agent steps, streamed answers | affectUI, affectui.com (MIT) |
| Animated parts for general use | beUI, beui.dev (MIT; Pro items are paid), then Animata, animata.design, Magic UI, magicui.design, and Motion Primitives, motion-primitives.com (all MIT) |
| Backgrounds, cards and scroll sections no higher group has | Aceternity UI, ui.aceternity.com (own license; Pro items are paid) |
| A part you cannot find elsewhere | 21st, 21st.dev, a marketplace of parts by many authors: check the license of each one |

**Licenses with limits.** React Bits, Transitions.dev and Aceternity UI are free inside a product or website, also a paid one, but their parts may not be sold or passed on as a library. 21st forbids collecting its marketplace automatically: open single parts, do not scrape it. Transitions.dev also wants a paid plan before its parts go into a template or UI kit you give away or sell. For a component library or template, use the MIT rows.

Check the license before copying from any other library. Some have no license at all, and some lock most components behind a payment.
