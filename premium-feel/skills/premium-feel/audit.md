# Audit

A deep review of an existing page or app. **Report only.** Do not edit any file until the user says which findings to fix; "audit and fix" counts as saying so.

An audit measures first and judges second. "Spacing feels off" is not a finding. "Card padding is 20 on the left and 24 on the right, `Card.tsx:41`" is.

## 1. Know what it should be

Do step 0 of SKILL.md for this product: the sentence and the five dials. Judge against those and against the product's own design doc and tokens. A dense tool is not faulted for lacking a scene, and a deliberate choice written down in the project is not a finding.

## 2. Measure

Run these on the running page. For a native app follow "Checking an app outside the browser" in [app-use.md](app-use.md), and read the same values from the theme and layout code.

1. **[audit.js](audit.js)**, for every view, with the view open. It lists every type style, spacing off the scale, corner radius, control height, text color and left edge in use, and flags uneven padding, almost equal gaps, small hit areas, long lines, single last words and missing focus. Then it hovers every kind of control and row and measures again. It covers the visible DOM of the current view only, not what is drawn in a canvas.
2. **[feel.js](feel.js)**: clicks links, folds, sliders, buttons and pop-ups and lists what changes in one step.
3. **[check.js](check.js)** with `STATES` filled in: overlaps, cut-off text, contrast.
4. **[open.js](open.js)**: the opening and the first screen.
5. **[speed.js](speed.js)**: frame times.
6. **Screenshots** at 1440x900, 1280x640, 768x1024 and 390x844, at rest at every scroll position, with every menu and pop-up open, and at 2x zoom of each kind of component.

The scripts give candidates. Open each one in a screenshot or in the code before it becomes a finding.

## 3. Go through every row

Every row gets a result, also when nothing is wrong. "Not checked" with the reason is a valid result; leaving a row out is not.

| Area | Look for |
|---|---|
| **Opening and hero** | Time to rest, white flash, hard cut, skip, second visit (open.js); does the opening become the hero; does the hero do one thing that shows its headline, also on touch ([opening.md](opening.md)) |
| **Page head** | Own title, description and preview picture on every page (Finish in details.md) |
| **Spacing** | One scale; same gap for the same relation everywhere; space between groups at least twice the space inside |
| **Padding** | Also in hover, focus, pressed and selected states: text never touches the edge of its fill.  Equal on both sides; same in all cards, rows and buttons of one kind; text centered in its button, highlight and badge, both ways |
| **Calm** | Blocks per window, what is seen first, repeated facts, controls nobody needs (Calm in details.md) |
| **Alignment** | One page margin; no edges 1 to 5 px apart; at most 3 left edges in one block of text; icons centered on their text; what is meant to be centered really is, in the window and in its area; numbers right-aligned; baselines shared across a row |
| **Type** | Number of styles (over 8 is too many); weights; line height; tracking per size; line length; last lines; display cut used at large sizes; real quotes and minus signs; quote marks hang outside the edge |
| **Fonts** | Fits the product; loads without a jump; no faked bold or italic; tabular numbers where values change |
| **Color** | Neutrals from one hue; accent reserved for action and live state; contrast; nothing told by color alone; both themes |
| **Surfaces** | Corner family; inner corner follows outer; border strength; shadow direction; panels inside panels |
| **Controls** | Depth, label setting and a second action that is not a bare link (Buttons in interface.md); nav is one object with a current mark; one height per row; hit area; one main action per screen |
| **Hover** | Every control, row, card and bar: does it answer to the pointer, show what it does, keep its padding, leave the layout still (Hover in interface.md) |
| **States** | Rest, hover, pressed, focus, disabled, loading, empty, error, done, and selected. Try each, do not read the CSS and assume |
| **Small motions** | Links travel, folds open and close, buttons turn into their answer, pictures settle after a slider, pop-ups close the way they opened (Small motions in motion.md) |
| **Icons** | One set, one line thickness, one size per context |
| **Typing** | Caret and typed text have room on all sides: empty, full, focused, too long; placeholder and text in one place; nothing lies over the text; no cut tails or accents (Forms in details.md) |
| **Images** | Sharp at 2x; not stretched; one crop and treatment |
| **Words** | Button labels say what happens; same thing has the same name everywhere; errors say what to do; no filler |
| **Pointer effects** | At 2x zoom with the pointer held on, beside and moving across: lines stay smooth, nothing jumps, bunches or changes thickness |
| **Motion** | Does it explain something or only decorate; are there 2 or 3 real moments; duration and curve per kind; can be interrupted; reduced motion respected; nothing that waits for an animation |
| **Fit** | Short windows, 390 px, 200% zoom, longest name, zero items, a thousand items |
| **Keyboard and screen reader** | Tab order, visible focus, Esc closes, names on icon buttons, heading order |
| **Speed** | Frame time, layout shift, weight of the page |
| **Character** | The swap test: which parts could belong to any product? |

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
