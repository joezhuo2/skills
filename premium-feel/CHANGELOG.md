# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.2.2] - 2026-12-25

### Changed

- Bold pages stay beautiful, not only unusual: the product is the largest and clearest thing in most scenes, with room around it, and the big idea rests between its moments.
- Headlines keep the natural shape of their letters. A headline that is itself the picture belongs in the hero only.
- Outlines are decided page by page instead of a set style, so they are no longer hard black lines by default.
- The audit also asks whether a page is beautiful or only odd.

## [0.2.1] - 2026-12-25

### Added

- One in six pages plays with the product's logo: its shapes hold pieces of the product, open into it, turn over or multiply to change the scene, and close again at the end. Other pages can use it for one big change of scene.
- Pages may have one quiet background tone under their sounds, on the same switch.

### Changed

- Pages show every main feature worth showing, also 3D and scroll pages. The features decide how long a page is, and the main promise still leads.
- Sounds fit the product: something precise and fast gets short, dry clicks, not pops and booms.

### Fixed

- Text inside a 3D scene is as sharp as the text on the page.

## [0.2.0] - 2026-12-25

### Added

- One-line requests are enough: "build me a website for <product>". The skill finds out what the product is, what it promises and where its pictures come from.
- Three kinds of page to ask for: `3d`, `scroll` and `static`. Without one, the skill picks the kind that fits.
- Every page leads with the product's main promise. The skill asks you when that, or another key point, is unclear.
- One object carries the page as one story, and every page gets its own way of moving instead of the same scroll and cursor effects.
- Rules for pictures (`pictures.md`): sharp on large and high-density screens, real captures of the product, and nothing private in them.
- `serve.mjs` serves a page on your computer, `browse.mjs` opens it in Chrome, Firefox or WebKit and takes pictures, and `window.ps1` captures Windows apps.
- Rules for apps (`app-use.md`): response, live content, lost work and typing.
- `empty.js` finds windows with nothing in them while you scroll.
- `check.js` covers ten window sizes, up to 2560x1440.
- Demo sites, in their own repository: [premium-feel-demos](https://github.com/joezhuo2/premium-feel-demos).

### Changed

- 3D is a choice, not a quota. A page can mix 3D and flat sections, and flat pages are as welcome.
- The product itself is the main actor: effects happen to its own screens and parts.
- Middle sections and endings stay alive, and effects have to earn their place.
- Buttons, features and numbers each find their own form instead of a plain list.
- Pages carry less small text, and sounds are loud enough to hear.
- The design libraries are ranked, and three weak ones are gone.

### Fixed

- Clicking an object no longer scrolls the page.
- The audit no longer asks for effects on pages that need none.

## [0.1.2] - 2026-12-22

### Added

- Pages are built around a real 3D object: at least 12 solid parts in the hero, and 3D in at least half of the sections.
- If your prompt or project rules out 3D, there is none, not even an imitation. What your prompt asks for beats every rule of the skill.
- The object answers a click, tap or key, not only the pointer.
- Sliders that compare two pictures reach both ends and have hover, press and focus states.
- Rules for long jobs, so new screenshots do not use up the memory the page needs.

### Changed

- Far less small text on pages: a section is a headline and a picture. How something was measured is a link.
- The last section no longer repeats what the page behind its button says.
- A hero holds a headline, one button and one quiet link, and its ground is never one flat color.

## [0.1.1] - 2026-12-22

### Added

- Rules for how a page opens: about 2 seconds, five openings to choose from, and the last frame is the hero. It can be skipped and plays only once per visit.
- A sparse route for heroes with one picture or word and one effect, beside the rich scene.
- The hero does one thing that shows what its headline says, with a touch version.
- `open.js`, a browser check for white flashes, empty stretches, hard cuts, late headlines and openings that run too long.
- `audit.js` also finds text blocks with more than 3 left edges, quote marks that do not hang, and a missing page title, description or preview picture.
- Nine more component, shader, transition and chart libraries, sorted by need, with their license limits.

## [0.1.0] - 2026-12-22

First release.

### Added

- The `premium-feel` skill for landing pages, sites, apps, dashboards and components, with an audit mode for existing designs.
- A random draw of six design directions, so parallel builds of one product come out different.
- Ready-made controls: scrolling that coasts and settles, links that travel, folds, sliders and buttons that never snap.
- Browser checks for layout, contrast, padding, hover, small motions and frame time.
