# Getting the pictures

For every page that shows a product. "Pictures" in [site.md](site.md) says how they are used; this file says where they come from. A short request does not mention pictures, and the page still needs excellent ones.

## Where they come from

First collect what exists: the project's folders, its README, its website, its store page. Use a picture only if it shows the current product and is sharp enough for its place. Then fill the gaps:

| The product is | Take |
|---|---|
| A website or web app | New captures in a browser at scale 3 with [browse.mjs](browse.mjs), with demo data |
| A desktop app | Its own demo mode or capture tool first. On Windows else [window.ps1](window.ps1), on macOS `screencapture -l <window id>`, on Linux the desktop's own window capture |
| A phone app | The simulator or emulator, at the pixels of a real device |
| A command line tool or a library | Real output of a real run, set as text on the page; a recording of the terminal where the run itself is worth watching |
| A thing, food, a place, a person | The user's own photos, or the maker's if the user is the maker. Around it, licensed photos and videos of the material, the place or the use, never of another brand's product |
| Something that does not exist yet, or has no photo | Make every picture yourself: 3D, renders, drawing, code. The page does not call a render a photo |
| A service, or an idea | What it produces, or a drawing of how it works |

- **A picture of an app is the real app.** Never draw a fake one and pass it off as a screenshot, and never retouch what it shows. Cropping, a frame and light around it are fine.
- **If the real thing cannot be captured**, say what it does with a drawing that is clearly a drawing, or in words, and name the missing picture in the report with the exact view and size.
- **A person without a photo gets none.** Do not make one up, and do not show someone else as them.

## Before the first capture

- Fill in the sheet, then write one list of every view, state and recording the page needs, eight at most, and take them in one go.
- Use a copy of the app with its own settings, never the window the user has open. Never close, restart, click or photograph a program you did not start. If it can only run once and is running, build on with the rest and try again later.
- Write a small, believable demo project or account: real-looking names of things, sensible numbers, something in progress. Empty lists, "test 1" and lorem ipsum make a good app look unfinished.

## Nothing private

Pictures are published. Open every one at full size and look for:

- names, faces, e-mail addresses, accounts, keys and messages of real people. Demo people are made up
- the user's folder in a path, a title bar, a status bar or a terminal prompt
- other projects, open tabs, bookmarks, notifications and recent files

One hit means a new capture, not a blur. Where demo data could be taken for real results (prices, earnings, health, performance), the page says in one small line that it is demo data.

## Sharp enough

| | At least | Save as |
|---|---|---|
| Still of a whole window | 3840 px wide | webp, lossless or quality 90 and up |
| Part of a window | 2 picture pixels per CSS pixel at its largest moment | the same |
| Recording that fills the width | 2880 px wide | mp4, H.264, `-crf 16` to `18`, `-pix_fmt yuv420p`, `-movflags +faststart` |
| Photo that fills the window | 2880 px wide | webp or avif, quality 85 and up |

- Zoom the app in for captures: at 3840 px without zoom the text is tiny. Never enlarge a small picture to reach a number.
- Give phones a smaller file with `srcset` or a second `<source>`, load what is below the first window only when it is near, and set width and height so nothing jumps.
- Recordings move at a steady speed. If the capture is too slow for that, slow the action down, record, and speed the film up with ffmpeg, or take one still per step and let the page time them. Watch the result once from start to end.
- Every recording is muted, has a still for the time before it plays and for reduced motion, and can be paused.

## The scripts

Copy nothing into the page folder. `serve.mjs` and `browse.mjs` need node, and `browse.mjs` finds the Playwright that is already on the computer.

- `node <this skill's folder>/serve.mjs <page folder> [port]` serves a folder and prints its address. Stop it when you are done.
- `node <this skill's folder>/browse.mjs <url> <picture.png> 1440x900 3` saves a 4320x2700 picture. With a script file in place of the picture it runs that file, one function `async (page) => {...}`: click to the view first, then `page.screenshot({ path })`. The check scripts have the same form. The last argument chooses `chromium`, `firefox` or `webkit`.
- **A recording of a website** is made of stills: in the script file, move the action on by one small step, save `page.screenshot({ path: 'f0001.png' })`, and repeat, at 1440x900 and scale 2. Then `ffmpeg -framerate 30 -i f%04d.png -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart film.mp4`. Thirty steps are one second, and every frame is sharp.
- `powershell -NoProfile -ExecutionPolicy Bypass -File <this skill's folder>/window.ps1 -App <path to exe> -Out <folder> -Shots "8000:list,12000:detail" -Data <empty folder>` starts an own copy of a Windows app off screen, takes each picture that many ms after the start, and closes it again. `-Arguments` is passed to the app, `-W` and `-H` set the window, `-Record "8000:6000"` films 6 s from second 8 and needs ffmpeg. `-Data` gives the app an empty user folder, so it shows no settings or names of the user; most apps respect it, so look. It stops if the app is already running, and prints the size it really got: some apps refuse a window larger than the screen.
