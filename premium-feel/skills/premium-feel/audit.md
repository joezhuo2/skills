# Audit

A deep review of an existing page or app. **Report only.** Do not edit any file until the user says which findings to fix; "audit and fix" counts as saying so.

An audit measures first and judges second. "Spacing feels off" is not a finding. "Card padding is 20 on the left and 24 on the right, `Card.tsx:41`" is.

## 1. Know what it should be

Do step 0 of SKILL.md for this product: the sentence and the five dials. Judge against those and against the product's own design doc and tokens. A dense tool is not faulted for lacking a scene, and a deliberate choice written down in the project is not a finding.

**Collect what the user has already said** about this design: in this conversation, in notes, issues and earlier audits. Every point is checked first and gets its own line in the report, also when it is fixed. If a subagent does the audit, give it that list word for word. "Keep its character" protects the idea, not the faults.

## 2. Measure

Run these on the running page. For a native app follow "Checking an app outside the browser" in [app-use.md](app-use.md), and read the same values from the theme and layout code.

1. **[audit.js](audit.js)**, for every view, with the view open. It lists every type style, spacing off the scale, corner radius, control height, text color and left edge in use, and flags uneven padding, almost equal gaps, small hit areas, long lines, single last words and missing focus. Then it hovers every kind of control and row and measures again. It covers the visible DOM of the current view only, not what is drawn in a canvas.
2. **[feel.js](feel.js)**: clicks links, folds, sliders, buttons and pop-ups and lists what changes in one step.
3. **[check.js](check.js)** with `STATES` filled in: overlaps, cut-off text, contrast.
4. **[open.js](open.js)**: the opening and the first screen.
5. **[speed.js](speed.js)**: frame times.
6. **Screenshots** at 1440x900, 1280x640, 768x1024 and 390x844, at rest at every scroll position, in the middle of every movement, with every menu and pop-up open, and at 2x zoom of each kind of component.

The scripts cannot see inside a canvas. Look yourself, on a phone size too, for 3D parts that pass in front of text while it is read, and for buttons that answer only in the scene.

Compare every picture and recording with its shown size: pixels per CSS pixel (2 or more), and frames per second that really differ (24 or more). Pictures on a canvas, in a 3D scene or stepped through by the scroll are compared at their closest zoom.

The scripts give candidates. Open each one in a screenshot or in the code before it becomes a finding.

## 3. Go through every row

Every row gets a result, also when nothing is wrong. "Not checked" with the reason is a valid result; leaving a row out is not.

| Area | Look for |
|---|---|
| **Opening and hero** | Loading state: is there one where it fits, does it show real progress with something of the product, does it run into the opening without a cut and always end; time to rest, white flash, hard cut, skip, second visit (open.js); does the opening become the hero; does the hero do one thing that shows its headline, also on touch; count the pieces of text outside the menu bar, at most three, in one place; its ground suits the product, leaves the text readable, and has no colored haze ([opening.md](opening.md)) |
| **Product first, pages only** | Is the product in the first screen; after five seconds, what is it and what would you do with it? For each big effect: does it happen to the product or to something else? Does each section show one thing it does, and does the effect help to understand it? Do material and place fit its look? The swap test ("The product is the main actor" in [scene.md](scene.md)) |
| **Main idea, pages only** | Comes from the product itself, or is it an object of the whole field? Says something true about this one? ("Where the idea comes from" in [scene.md](scene.md)) |
| **3D, pages only** | For each section: what does 3D show there that a picture could not? No count, and a section without it is not a finding. Objects shown from a folder and from a server, none black ([scene.md](scene.md)) |
| **Effects that earn their place** | List every effect, treatment and transition. Switch each off: is the page clearer or as good without it? Then recommend taking it out. Does it belong to this product, is a picture cut or distorted for no reason? Never recommend an effect only because a section has none |
| **Something to touch, pages only** | Where there is an effect: what does the pointer do, does the camera follow it without a reason, what does a click do, is it worth doing twice? No object scrolls the page or repeats a button ("Something to touch, where it belongs" in [scene.md](scene.md)) |
| **Calm at both ends, pages only** | First and last screen: one thing seen first, few words, one main button; is the ending chosen for this page, or a floating logo with a line and a button ("The ending" in opening.md); people can say what the object is with the text covered; about half of the window calm; the one second test, also at 390 px; a strong way in for object **and** words, and a strong arrival at the ending: does it finish what the hero started, play its best moment by itself, look as expensive as the best section, and grow out of the section before ([opening.md](opening.md)) |
| **One world, pages only** | Stills of all sections side by side without their words: one film, or a new page every time? Which one is the weakest beside the first screen, and does the page get cheaper on the way down? Any screen with only text? Does any transform build something only to close it at once? Is the middle more than framed pictures on an empty ground ("One world to the end" in scene.md) |
| **Name first, pages only** | Does everything the page introduces arrive with its name and picture before a claim or a figure about it? On a page about a person: what do you know about them that is not a project? |
| **Twice on one screen** | Main button, product name, picture; more than two glass elements; a floating bar over a picture that is not glass, or "glass" that does not bend what is behind it (Glass in SKILL.md); an object that does what the button beside it does; a part that stands out for no visible reason |
| **Small print, pages only** | List every line under 16 px that is not on a control: notes on the pictures, notices, licenses, hints, versions. Each needs a reason why this visitor must read it here; if not, it goes, or moves behind one link ("Few words on a page" in details.md) |
| **Few words, pages only** | List every headline and every small text that is not on a control, with its section. Read the list as a whole: is each line clear on its own, would anyone miss it, is one section explained and the next not, is any small text in a moving moment ([details.md](details.md)) |
| **Page head** | Own title, description and preview picture on every page (Finish in details.md) |
| **Spacing** | One scale; same gap for the same relation everywhere; space between groups at least twice the space inside |
| **Padding** | Also in hover, focus, pressed and selected states: text never touches the edge of its fill.  Equal on both sides; same in all cards, rows and buttons of one kind; text centered in its button, highlight and badge, both ways |
| **Calm** | Blocks per window, what is seen first, repeated facts, controls nobody needs (Calm in details.md) |
| **Alignment** | One page margin; no edges 1 to 5 px apart; at most 3 left edges in one block of text; icons centered on their text; what is meant to be centered really is, in the window and in its area; numbers right-aligned; baselines shared across a row |
| **Type** | Number of styles (over 8 is too many); weights; line height; tracking per size; line length; last lines; display cut used at large sizes; real quotes and minus signs; quote marks hang outside the edge |
| **Fonts** | Fits the product; loads without a jump; no faked bold or italic; tabular numbers where values change |
| **Color** | A ground with a reason (plain, photo, video, screen, full color); no colored light in the air, no glow on things that do not shine (list every bloom and colored shadow, switch them off, compare); accent reserved for action and live state; contrast; nothing told by color alone; both themes |
| **Surfaces** | No stripes, bands or shimmer in textures, at 1x and 2x and while moving; light and shadow agree with each other; corner family; inner corner follows outer; border strength, with no near-black outlines around shapes, panels or pictures, drawn ones included; shadow direction; panels inside panels; a returning object keeps its quality or is clearly meant to be plainer (scene.md); ground colors and texture belong to the product; nothing left over at the corners of shaped panels (opening.md) |
| **Controls** | Depth, label setting and a second action that is not a bare link (Buttons in interface.md); nav is one object with a current mark, and its words are readable over every section; one height per row; hit area; one main action per screen |
| **Hover** | Every control, row, card and bar: does it answer to the pointer, show what it does, keep its padding, leave the layout still (Hover in interface.md); no light spot that follows the pointer |
| **States** | Rest, hover, pressed, focus, disabled, loading, empty, error, done, and selected. Try each, do not read the CSS and assume |
| **Small motions** | Links travel, folds open and close, buttons turn into their answer, pictures settle after a slider, pop-ups close the way they opened (Small motions in motion.md) |
| **Icons** | One set, one line thickness, one size per context |
| **Typing** | Caret and typed text have room on all sides: empty, full, focused, too long; placeholder and text in one place; nothing lies over the text; no cut tails or accents (Forms in details.md) |
| **Images** | Sharp at 2x at its largest zoom; not stretched; one crop and treatment; no view used twice; shows what the text beside it says; recordings run smoothly; is anything that happens over time shown only as stills; does every entry of a list or board have the same kind of proof; words beside a picture point at the place they mean ("Point at what you mean" in interface.md); try every highlight: is the control or result that the words name lit, exactly, and does the picture show that moment |
| **Words** | Button labels say what happens; same thing has the same name everywhere; errors say what to do; no filler |
| **Dividers and sliders** | Dragged past both ends: nothing of the other side left over; hover, press and focus differ (interface.md) |
| **Beautiful, not only odd** | In most scenes: is the product the largest and clearest thing, is there room around it, do the letters have their natural shape, and does the one big idea rest between its moments? ("Unusual is not premium" in SKILL.md) |
| **Whole product** | List the main features from the maker's own material, then scroll once: which can a stranger name afterwards? A missing main one is a finding, and so is a scene nobody would miss ("How long the page is" in site.md) |
| **One story, 3d and scroll pages** | Does the main object lead through every section, does each change of section go through it, does the page have a way of moving of its own that comes from the brand, does each section use it differently, and does the page open in a way no other page could ("One object, one story" in scene.md)? |
| **Pointer effects** | At 2x zoom with the pointer held on, beside and moving across: lines stay smooth, nothing jumps, bunches or changes thickness. On pages also, where a section has an effect: what changes in the picture? A camera that follows or parts that shift do not count, and one effect as the only answer of the whole page is a finding; the same behaviour on parts of the same kind is right ("Something to touch, where it belongs" in scene.md) |
| **Looks clickable** | In every section, what would a stranger press first, second and third, inside pictures of the product too? Press them: does each one answer ("What looks clickable is clickable" in interface.md) |
| **Has an end** | Make every choice and try everything the page offers or says people can do, to the end, typing and sending included ("What the page says people can do" in interface.md), wait until it stops: does it say large what came of it, truly for that choice, and offer the next step ("What people start gets an end" in interface.md) |
| **Findable** | Everything that can be pressed or dragged in a scene shows it without a hint from you, and nothing important is hidden behind it ("It answers a click" in scene.md) |
| **Results** | Press every button and compare before and after for one second each: is the change found without searching, is it fully in the window, and does each button of a group have a motion that shows its own action? ("Nobody has to search" and the part after it in interface.md) |
| **Motion** | Are there 2 or 3 real moments, and do they show something; is there effect for its own sake where people expect a result; duration and curve per kind; can be interrupted; reduced motion respected; nothing that waits for an animation; on pages also: which sections feel printed, and is there something that would fit; does each big change of ground or scene turn one part into the next; does text change together with its picture ("Between the moments", Scene transforms and Text in motion.md) |
| **Fit** | Short windows, 390 px, 200% zoom, longest name, zero items, a thousand items |
| **Keyboard and screen reader** | Tab order, visible focus, Esc closes, names on icon buttons, heading order |
| **Speed** | Frame time, layout shift, weight of the page |
| **Character** | The swap test: which parts could stand on a page about anything? |

**For apps only,** these rows as well, from [app-use.md](app-use.md). Leave them out for pages, also from the list of rows not checked.

| Area | Look for |
|---|---|
| **Response** | Key press to letter, click to reaction, start, biggest file, after hours of use, idle use |
| **Live content** | Follows only at the end, reading position and selection kept, bursts, stop |
| **Work safety** | Close, crash and restart, undo, unsaved marks, a lost server or helper, changes from elsewhere |
| **System** | 100 to 200% scaling, second screen, snapping, never takes focus, notifications, clipboard and drag and drop |
| **Editors and terminals** | Room around the caret at every edge, scroll margin, selection and marks, layouts and input methods, shortcut clashes |
| **Whole tasks** | The three most common jobs by mouse and by keyboard: steps, waits, lost focus |

## 4. Report

1. One paragraph: the sentence from step 0, how close the product is to it, and the one change that would help most.
2. Findings, most visible first:

| # | Where | What is wrong, measured | Fix, exact value | Weight |
|---|---|---|---|---|

   **Weight:** *broken* (cannot be read or used), *visible* (a user would notice), *polish* (a designer would notice). One cause seen in 12 places is one finding with 12 places.
3. What is already good and must not be touched, 3 lines at most.
4. The rows with no findings and the rows not checked, one line each.

Then ask which findings to fix.
