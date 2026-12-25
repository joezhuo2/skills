<h1 align="center">premium-feel</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/premium-feel"><img src="https://img.shields.io/npm/v/premium-feel?logo=npm&color=orange" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/premium-feel"><img src="https://img.shields.io/npm/dt/premium-feel?logo=npm&color=blue" alt="npm downloads"></a>
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey" alt="platform: Windows | macOS | Linux">
  <a href="https://code.claude.com/docs/en/plugins"><img src="https://img.shields.io/badge/Claude%20Code-plugin-D97757?logo=claude&logoColor=white" alt="Claude Code plugin"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node-18%2B-5FA04E?logo=nodedotjs&logoColor=white" alt="Node 18+"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/joezhuo2/skills?color=green" alt="license"></a>
</p>

<p align="center">
  <a href="#install">Install</a> •
  <a href="#what-it-does">What it does</a> •
  <a href="#usage">Usage</a> •
  <a href="#files">Files</a> •
  <a href="#development">Development</a> •
  <a href="#license">License</a>
</p>

> premium-feel is a Claude Code skill for interfaces that should look and move
> like someone cared. Claude picks a direction that only fits your product,
> builds it, then checks its own work in a browser.

## Install

Pick one. All of them install the same plugin.

- **npx:** nothing stays installed besides the plugin.

  ```bash
  npx premium-feel
  ```

- **npm, global:** installs the `premium-feel` command, which you then run once.

  ```bash
  npm i -g premium-feel
  ```

  ```bash
  premium-feel
  ```

- **Claude Code plugin marketplace:** run these inside Claude Code.

  ```
  /plugin marketplace add joezhuo2/skills
  /plugin install premium-feel@joezhuo2
  ```

Restart Claude Code afterwards. The checks need a browser tool, such as the
[Playwright MCP server](https://github.com/microsoft/playwright-mcp).

## What it does

| Part | What happens |
|------|--------------|
| Product first | The strongest effects happen to your product itself, and every section shows one thing it does. |
| Direction | Draws one of six options for each of six choices: signature, opening, story, ground, type and interface. Builds of the same product get different draws. |
| Scene and motion | One idea taken from the product runs through the page and answers a click, and every big movement shows something the text claims. |
| Small motions | Nothing snaps: the page coasts after you let go of the wheel, links travel, folds open, buttons turn into their answer. |
| Pictures | Uses your real screenshots and recordings, captures missing ones where it can, and names the ones that are too soft. |
| Apps | Dashboards and tools follow their own, calmer rules. |
| Checks | Scripts look for overlaps, weak contrast, uneven padding, missing hover, snapping and slow frames. |

> [!TIP]
> Give it sharp pictures. A window shown across a 1440 px page needs a 2880 px
> screenshot, and so does a recording that fills the width.

## Usage

Ask for what you want, and Claude picks the skill up by itself:

```
build me a website for the product in this repo
```

One line is enough. Claude finds the facts, links and pictures itself, asks you
only if a key point such as the main feature is unclear, and makes
the page work on phones, tablets and wide screens without being told. Add a word
to choose the kind of page; without one, Claude picks what suits the product:

| Word | You get |
|------|---------|
| `3d` | The product leads the page as a real object, in 3D wherever that works better than 2D. |
| `scroll` | A page whose product moves through its sections as you scroll. |
| `static` | A calm page that lives from type, pictures and layout. |

```
build me a 3d landing page for the product in this repo
```

Or call it directly. Add `audit` to review an existing design instead of
building one:

```
/premium-feel:premium-feel audit the settings page
```

Pages use 3D where it shows more than a picture could. Say so if you want none:

```
make a landing page for the product in this repo, no 3D
```

## Files

Everything the skill reads is in `skills/premium-feel/`.

| Path | Purpose |
|------|---------|
| `SKILL.md` | The procedure Claude follows. |
| `opening.md` | How a page opens, and what its hero does. |
| `pictures.md` | Where pictures come from, how sharp they are, and what must not be in them. |
| `site.md`, `scene.md`, `motion.md` | Sites, 3D scenes and movement. |
| `interface.md`, `details.md`, `app.md` | Controls, type, color, speed and app screens. |
| `app-use.md` | Apps only: response, live content, lost work, typing, and how to check a native app. |
| `audit.md` | How to review an existing design. |
| `controls.css`, `controls.js`, `glass.js` | Code to start from: buttons, nav, small motions, 3D glass. |
| `draw.mjs` | Draws the six directions. |
| `serve.mjs`, `browse.mjs`, `window.ps1` | Serve a page, open it in Chrome, Firefox or WebKit, and take sharp captures of websites and Windows apps. |
| `check.js`, `audit.js`, `feel.js`, `open.js`, `speed.js` | The browser checks. |

## Demo sites

The pages built while making the skill are in [premium-feel-demos](https://github.com/joezhuo2/premium-feel-demos).

## Development

```bash
npm test
```

## License

[MIT](LICENSE)
