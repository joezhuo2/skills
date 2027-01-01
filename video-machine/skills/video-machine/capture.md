# Recording the product

## Demo data worth watching

The content on screen decides how the video looks, more than any effect. Before you record, build a small, invented world for the product and fill it completely.

- **One of the things on screen should be beautiful or funny on its own**, and it should move: a picture the program draws, a chart with a good curve, a map, a game, an animal. Make it with the product's own features, so it is also proof.
- Plausible names, numbers and dates that fit together. No lorem ipsum, no "test 1", no foo.
- Enough of it: a list with 3 rows looks dead, one with 12 looks used.
- Colors that go with the product's accent, and one warm color against it.
- The moments you chose in step 1 must work with it, with a visible before and after.
- Never the user's own data. Invent people, companies and projects. Use a fresh profile, folder or account of the app. If the app only runs with real data, stop and ask.

## Set up the window

- **Tall:** 4:5 at 2160x2700 when the app can do it, 9:16 for a phone app or a responsive page. A tray popup or widget keeps its own shape; enlarge it with the app's zoom or the display scale so it is at least 1000 px wide.
- **Large text:** raise the app's zoom until 25 to 40 lines fit in the height. For a chart, board or map, count what a thumb-sized area shows instead: one candle, card or label must be readable. Close side panels that the moment does not need, minimaps, blame notes and tips.
- A wide app that breaks when narrow: record it wide at 3840x2160 and use `camera` to go to the part that matters. Show the whole window for one second at most.
- Dark or light: whichever looks better in the product, and the same in the whole video.
- A taskbar, dock or player bar: show it at the top if the app allows that, since Instagram covers the bottom.
- Hide notifications, update notes, account names, paths with a user name, other windows.

## Drive it

Do not take over the user's mouse, keyboard or open windows, and never close a program you did not start. In this order:

1. **The project's own way:** a demo mode, replay file, test harness, screenshot script, preview build or command line. Search the repo for `demo`, `preview`, `capture`, `replay`, `screenshot` and its docs first.
2. **A website, or an app whose interface is a web page:** `web.mjs`, below. If the page needs a backend, run its own dev build and answer the backend calls with invented data (for Tauri: `window.__TAURI_INTERNALS__.invoke`; for others: `fetch`). Work in a copy, not in the user's repo.
3. **An app with a debugging port** (Electron, WebView2, Tauri): drive it the same way over that port.
4. **A native app with its own drawing tests:** let the project's harness draw the real interface to pictures, 60 for each second, with invented state. It gives the cleanest footage. Do it in a copy, and check first what a click or a build does: it may change real settings or talk to the user's running app.
5. **A command line tool:** run it in a terminal window you started, with a large font and a short prompt.
6. **Nothing else works:** say so and ask the user to let you use the desktop for a minute.

Back up any settings you must change and put them back, also when the recording fails. Better: a separate profile folder.

Do one action at a time with 200 to 400 ms between them, and speed it up later with `speed`. Quicker input than a person can give gets dropped. Leave a second of quiet before and after.

**What cannot be recorded** (a tray icon, a system tooltip, a phone in a hand) may be drawn as a scene, if it does exactly what the product does and the small print says that it is drawn. Never draw the product's own window.

## Record a web page

`web.mjs` stops the page's clock and takes every frame at its own moment, so animation is perfectly smooth on any computer. Write the takes in one file:

```js
export default {
  search: {
    url: 'http://localhost:5173/', w: 600, h: 750, scale: 4, len: 4,
    clip: [24, 50, 552, 690],
    init: 'localStorage.setItem("theme", "dark")',
    before: async ({ page, press, wait }) => { await press('Dashboard'); await wait(500) },
    mouse: [300, 600],
    acts: [[0.1, 'move', 'Search', 0.4], [0.6, 'click'], [0.8, 'key', 'h'], [1.2, 'key', 'Control+k'], [2, 'wheel', 300], [3, 'js', 'go()']],
  },
}
```

```
node S/web.mjs takes.mjs search rec/search.png 1.5     one picture at 1.5 s, to check first
node S/web.mjs takes.mjs search rec/search.mp4         the take, about 10 s of work per second
```

Run it from the work folder where hyperframes is installed. A target is the text, label or title of a control, a CSS selector, or `[x, y]`. Keep the page **500 to 760 px wide at 4:5 with `scale` 3 to 4**: 1080 px makes desktop text tiny. Video elements, workers and data from the network do not follow the stopped clock.

## Record a window

On Windows, a window that you started, even when it is off the screen:

```
powershell -File S/record.ps1 -ProcessId <id> -Out rec/name.mkv -Seconds 9 [-W 2160 -H 2700] [-Hide] [-Cursor]
```

`-Hide` moves the window past the left edge of the screen first, so the user is not disturbed. Many apps still take the keyboard once when they start: warn the user, or start them minimized if the app can do that and restore it off the screen.

If it says that the window sent no pictures though it is open, that app cannot be recorded this way at the moment. Take pictures of the window with `PrintWindow` (flag 2) in a loop instead, about 13 to 20 per second at 1440p: enough for typing and clicks, not for smooth animation. Such a picture can catch the app halfway through drawing, so look at frames next to each other and repeat the last whole one in place of a broken one.

It asks the window to draw all the time and prints how many **different** frames it got. Compare that with what you saw: animation should give 40 or more per second, typing and clicks 5 to 30 in total. **One different frame means that the app is stuck or nothing happened**, so the take is useless. The window must be open and not minimized.

On macOS use `screencapture -v -l <window id>` or ffmpeg with `avfoundation`, on Linux ffmpeg with `x11grab -window_id` or wf-recorder. Record in at least 2160 px width and 60 fps, nearly lossless.

## Check every take

Take a still from the start, the middle and the end and look at each at full size:

- Did the thing happen, and at which second? Write that down; it becomes `from`.
- Is the first still already interesting?
- Sharp text, no half-drawn parts, no error, no tooltip or spinner that says nothing?
- No personal data anywhere, also in titles, paths, status bars and lists?

Do a take again instead of hiding a mistake with an effect. Record 2 to 3 s more than you need. A moment that changes only one thing on screen needs a camera move toward it.

## Time apps against each other

For the test style. What went wrong for us, and what to do:

- **Film every run** in front of a plain full-screen backdrop that changes color at the moment of the start, and read the times from the frames. Count from that color to the first frame where the content is complete.
- **Judge only the content area** (the code, the chart, the file list), not the whole picture. A pop-up that closed late once turned 3.3 s into 13.4 s.
- **Look at one take of each app before you believe any number.** One app showed only its installer, one was hidden behind the backdrop, and one showed an empty tab.
- **Start the app from its own thread.** The call can block for half a second, and the window then waits behind the backdrop.
- **Throw away the first run,** take at least 3 more, and use the median. Show a take that lies close to it.
- **Measure only on a quiet computer:** processor under 15%, nothing compiling, nobody at the mouse. Hide the backdrop while you wait.
- **Keep it equal:** new profiles, the same file and window size, no extensions. Say in the caption what was off, and what the memory figure counts.
- **Never close or film the user's own running copy.** Start yours from another folder or with its own data folder.
- **Installers with terms:** leave them to the user, or leave that app out.
- **Report the test the product loses.** Ours opened a large log slower than a rival, and the reel says so.
