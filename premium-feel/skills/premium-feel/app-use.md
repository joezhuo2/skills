# Apps in use

**Only for apps:** software people open to do something, native or in a browser. Never for a landing page, site, portfolio, story or campaign; nothing here is built or checked for those. [app.md](app.md) says how an app looks. This file says how it holds up on the hundredth use.

A page is premium if people remember it once. An app is premium if nothing in it annoys them after a month. Take what fits: a timer has no long lists, a dashboard may have no text field. Name what you left out and why.

## It answers at once

- A key press shows its letter in the next frame or two, never later than 50 ms, also while something else is loading. A click shows a reaction within 100 ms, the result may follow.
- Work over 1 s shows progress on the thing that is working, and can be cancelled. The rest of the app stays usable.
- The window appears with its last content in place, not empty and then filled. Nothing jumps when late parts arrive.
- Try it at the real maximum: the biggest file, the longest list, all tabs open. Then again after hours of use: memory, frame time and typing should be as at the start.
- Idle means idle. A window nobody touches draws nothing and uses almost no processor time.

## Content that keeps coming

Logs, terminals, chats, feeds, streamed answers.

- It follows the end only while the reader is at the end. Scrolling up stops it at once, new lines do not move what is being read, and one small control leads back.
- Text that grows never makes finished lines jump, and a selection survives new lines.
- A burst of thousands of lines stays scrollable and can be stopped.

## Work is never lost

- Close, crash, restart, update, power cut: what was typed is there again, also drafts and unsaved files. Undo reaches back past a save.
- What is unsaved can be seen. A question on closing names the thing and offers Save, Don't save, Cancel.
- What cannot be undone is asked first, everything else is done at once and offers undo.
- When a server, network or helper process goes away: the app says which one, keeps working without it, tries again by itself, and offers a way to restart it. No endless spinner.
- The same thing changed somewhere else: show both, never overwrite silently.

## It belongs to the system

- Sharp at 100, 125, 150 and 200% scaling, and when dragged to a screen with another scaling. Hairlines stay 1 device pixel.
- Snapping, maximizing, minimum size, full screen, and the window's own buttons work as in other apps. It opens where it was, and on a screen that still exists.
- **It never takes focus by itself.** Notifications come only for things the user waits for, once, and lead to the thing. Nothing shows twice in window, tray and notification.
- Light, dark and high contrast follow the system if the user wants that. Files, links, clipboard and drag and drop work in both directions.

## Typing

Wherever people type: fields, search, rename in place, chat boxes, editors, terminals.

- **The caret and the text have room on all four sides,** empty, full, focused and in error: at least 8 px to the left and right edge of the field, 4 px in a small one, and equal above and below. Check the caret in the first position, after the last letter, and in a text longer than the field: it never touches or leaves the edge.
- The placeholder stands exactly where the typed text will stand. The first letter moves nothing.
- Text and caret never run under an icon, a clear button, a counter, a send button or a scroll bar.
- Letters with tails and accents (g, y, Å) are whole. The caret is as tall as the text, centered on it, 1 to 2 px wide, and visible on every ground, on a selection too.
- A box that grows keeps its padding on every line, grows from the bottom up if it sits at the bottom, then scrolls inside. The last line never sticks to the edge.
- **Editors and terminals:** 8 px or more between line numbers and the first column; the caret in column 0 is not cut off by the edge. While moving, 2 to 3 lines stay visible above and below the caret and a few columns beside it. The last line can be scrolled up from the bottom. Selection, current line, search hits and error marks do not hide the caret or cut letters.
- Rename in place: the text stays exactly where it was when the field opens.
- Other keyboard layouts, dead keys, input methods for Chinese, Japanese and Korean (the unfinished word shows at the caret), emoji, right to left text, and pasting 10,000 lines.
- Shortcuts do not take keys that type a letter on another layout (AltGr is Ctrl+Alt), and one key does not do two things in one place.

## Whole tasks

Single screens can all be fine and the work still tiresome. Write down the three jobs people do most, from the product's own docs. Do each one from start to end, once with the mouse and once with the keyboard, and count: steps, waits, times the hand changes between mouse and keyboard, times you had to look for something, times focus was lost. Focus is always where the next key press should go, also after a dialog closes or an item is deleted. Remove the worst step first.

## Checking an app outside the browser

The scripts of this skill read web pages. For an app in a browser or web view, run them, and do the rest by hand. For a native one:

1. **Find its own tools first:** test mode, demo mode, input replay, screenshot harness, logs, benchmarks. They are in the development docs. Use demo data, a copy of the settings and an instance of your own; never the window the user has open.
2. **Sizes, names and overlaps** from the accessibility tree (UI Automation on Windows, Accessibility Inspector on macOS, AT-SPI on Linux): rectangle, role and name of every control. Compare edges, heights, gaps and overlaps as audit.js does. A control that is missing there is invisible to screen readers too: that is a finding.
3. **Padding and caret** from screenshots at 200% scaling: crop each field at 4x zoom, empty, full, too full and focused, and count pixels between text, caret and edge.
4. **Motion** from a recording at 60 frames a second or more, with how much each frame differs from the one before: `ffmpeg -loglevel error -i clip.mkv -vf "format=gray,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-" -f null -`. One high value alone is a snap, zeros in the middle of a movement are a stutter. If a harness captures fewer frames, slow the animation down in the app, or say that stutter was not checked.
5. If a model that can watch video is at hand, give it the clip with a list of what to look for, slowed down four times or more, because many look at only a frame or so per second. What it reports is a candidate until you have seen it in the frames.
6. **Response time** from the app's own log or a trace: time of the key event to time of the frame that shows it. Without one, say it was not measured; do not judge it by eye.

What could not be checked is listed as not checked, with the reason.
