# Apps people work in

Only for tools that stay open for hours and hold many items: issues, messages, files, mail, customers, settings, admin. **Never for a landing page, story, portfolio or campaign page.** Those have a stage; an app has a frame.

Premium in most of these means calm, exact, instant: the interface disappears and the work stays. The dials from step 0 of SKILL.md come first. This file is written for Presence 0 or 1; where it bans a stage, display type or slow motion, an app with Presence 3 keeps them in its stage and follows this file in its panels. Where sizes here differ from details.md, use the ones here. How the app behaves in use (response, live content, lost work, typing) is in [app-use.md](app-use.md); read it too. The studied references are the Linear, Slack, Discord, Stripe, Vercel and Mercury apps: take their structure, not their colors, icons or names.

## What changes from the rest of this skill

| Elsewhere | In an app |
|---|---|
| A place in 3D behind everything | No stage and no intro in the views people work in. **Scroll scenes where they fit the app:** a yearly review, a story, a lesson, a trip, a product page inside a shop, first run, "what is new", or an app that is itself about looking and exploring. They follow [motion.md](motion.md), can be left at any time and never stand between people and a task. The material sheet gives the greys their tint, the accent, the corner family and the main control |
| Display type 88 px and up | Text 13 to 15, titles 20 to 24, nothing larger |
| Few words, much space | Many items, tight rows, space between groups |
| Things transform | Things respond: 80 to 150 ms, and no entrance animation on content seen every day |
| Six layers of detail | Detail in alignment, states and keyboard use |

At Presence 0 or 1 a scene appears where nobody is in the middle of work: sign-in, first run, empty states, and the scroll scenes named above. At Budget 3 it must not cost a visible part of start, memory or frame time.

## Pick the frame by the content

| Content | Frame | Seen in |
|---|---|---|
| Items with a state that people open one by one | Sidebar, list, detail | Linear |
| Several work areas, each with its own list | Icon rail of areas, sidebar for the chosen area, content, side panel that opens on the right | Slack |
| Records and figures: payments, accounts, deployments | Sidebar, one centered page (at most about 1000 px), right column for what needs attention | Stripe, Mercury, Vercel |
| Separate spaces with live people | Rail of spaces, channels, stream, people; your own status and call controls pinned at the bottom left | Discord |
| One thing to watch (a machine, a trip) | Not this file: Dashboard in SKILL.md. Borrow only the row, state and keyboard rules | |

Use the fewest columns that work. A rail is justified by 3 or more areas or spaces.

## Frame and content

- The frame (rail, sidebar, top bar) is one continuous L-shaped surface, the dimmest on screen. The content is a panel set into it: a little brighter, 1 px hairline, 8 to 12 px corner where it meets the frame.
- Sizes: rail 56 to 72, sidebar 220 to 280 (draggable, collapses with a key), list 320 to 420, right panel 320 to 400, reading column at most 760.
- Two bars, always in the same order. **Location bar:** where I am, and actions on this item. **View bar:** tabs, filter, sort, display. Actions sit at the right end, in the same place on every screen.
- The things used most sit at the top of the sidebar next to the workspace name: search and create. Create at the bottom gets overlooked.
- Navigation goes quiet once you have arrived: inactive items at about 60% ink, the current one at 100% on a soft neutral fill. The accent is saved for unread, live and the one main action.
- Structure is felt, not seen. Try space first, then a change of surface, then a hairline. Never two of them for the same edge.

## Rows

- Height 28 to 32 in navigation, 36 to 44 in lists, 52 to 60 with two lines. Text 13 or 14.
- Everything hangs on a few vertical lines: icon column, text column, right column. A section label starts on the icon line, children start on the parent's text line, counts and times end on the right line. Draw the lines over a screenshot to check.
- Two-line row: what it is, then why you are seeing it ("Nan mentioned you"), quieter.
- Unread is brighter text and a small mark at the left edge. Read is dimmer. Color alone never carries it.
- Status is a small shape that fills up as work advances, in the same column on every screen.
- Hover shows row actions in the right column, in the space the time used. Nothing moves.
- Messages by one person in a row share one avatar and name. Time appears once, and on hover for the rest.
- The writing box is pinned under the content, as wide as the content, and grows upward.

## Figures, records and overviews

- An overview answers "how is it going" and "what do I have to do". Figures first, then the list of open items. Leave out everything else.
- Figures stand in a row on the page ground, label over value, without a box around each one. One chart at most gets a panel, and it runs to the panel's edges.
- Cents and units are smaller or raised; the whole number carries the weight. Money lines up on the right with `tabular-nums`. IDs and hashes are monospace.
- The 3 to 5 things people come to do are a row of buttons under the title: one solid, the rest soft.
- Status is a tag with a word in it, in one of four tints. A list on an overview shows 5 or 6 rows and ends with "View all".
- Time axes label the first and last date only, unless people read exact days off them.
- Private figures can be hidden with one click.
- One switcher at the top changes the account or project and keeps you on the same page.

## Speed and keyboard

- Every click changes the screen in the same frame. Save in the background; on failure put it back and say so on that item.
- `Ctrl K` or `Cmd K` opens a command menu that can do everything the buttons do. Arrow keys or `J` and `K` move, `Enter` opens, `Esc` goes back one step, `/` searches. Tooltips show the shortcut.
- Right-click works on every item and offers the same actions as its menu. Small settings (a volume, a toggle) work inside the menu.
- Back returns to the same scroll position, selection and open panels. Panel sizes are remembered.
- Lists over 200 items are virtualized. No blur, glass or shadow on anything that scrolls.
- Glass, if used at all, goes on one floating control: a call bar, a player, a selection bar.

## Settings people expect

Light and dark, and three densities (compact, default, spacious) that change row height and gaps, not text size. Build themes from three values, base, accent and contrast, in `oklch`, so every surface step is even in both. A little warmth in the greys; too much turns muddy.

## Small windows

Under 1200 the right panel floats over the content. Under 900 the sidebar becomes a drawer. Under 700 list and detail are separate screens that push, with a floating bottom bar of 3 to 5 areas within thumb reach. The writing box stays above the keyboard.

## Look at it

Instead of the questions in step 7 of SKILL.md:

1. Blur your eyes at a screenshot. Is the content the brightest and clearest part, and the frame the quietest?
2. Do icons, labels, counts and times fall on the same few vertical lines all the way down?
3. Remove each divider. If nothing gets harder to read, leave it out.
4. Fill it with 200 items, a 60-character name, 0 items, one failed save. Does it hold?
5. Put the mouse away. Can you open, change and close an item?
6. Is anything there to impress and not to be used? Take it out. A stage that shows live state counts as used.

Then run step 8. In `STATES`, include a selected item, an open menu, the command menu, an empty list and every density.
