<h1 align="center">video-machine</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/video-machine"><img src="https://img.shields.io/npm/v/video-machine?logo=npm&color=orange" alt="npm version"></a>
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey" alt="platform: Windows | macOS | Linux">
  <a href="https://code.claude.com/docs/en/plugins"><img src="https://img.shields.io/badge/Claude%20Code-plugin-D97757?logo=claude&logoColor=white" alt="Claude Code plugin"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node-22%2B-5FA04E?logo=nodedotjs&logoColor=white" alt="Node 22+"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/joezhuo2/skills?color=green" alt="license"></a>
</p>

<p align="center">
  <a href="#install">Install</a> •
  <a href="#what-it-does">What it does</a> •
  <a href="#usage">Usage</a> •
  <a href="#files">Files</a> •
  <a href="#demo-videos">Demo videos</a> •
  <a href="#development">Development</a> •
  <a href="#license">License</a>
</p>

> video-machine is a Claude Code skill that turns an app, tool or repo into a
> finished vertical video for Instagram Reels. Claude records the real product
> with demo data, writes the hook, adds voice, captions and music, and checks
> the result.

## Install

Run this in a terminal, then restart Claude Code:

```bash
npx video-machine
```

Or run these inside Claude Code:

```
/plugin marketplace add joezhuo2/skills
/plugin install video-machine@joezhuo2
```

You also need [ffmpeg](https://ffmpeg.org) 8 or newer, Node 22 and Python 3.10 or
newer. Claude installs the rest in a work folder:
[HyperFrames](https://github.com/heygen-com/hyperframes) to render and
[Kokoro](https://github.com/thewh1teagle/kokoro-onnx) for the voice. Both run on
your computer and are free.

## What it does

| Part | What happens |
|------|--------------|
| Hook | Writes five from patterns that worked in real reels, and keeps the one a stranger would stop for. |
| Recording | Runs the real app with invented data, off the screen where possible, in a tall window at 60 fps. |
| Voice and captions | Speaks the script on your computer and shows each word when it is said. |
| Music and effects | Makes a new track in one of four moods, with the drop on the biggest cut. |
| Picture | Moves the camera to what matters, and draws keys, labels, counters and the end card. |
| Checks | Looks for still or black parts, an empty first frame, wrong size and wrong loudness. |

> [!NOTE]
> Claude cannot hear. It measures the voice and the music, so listen once before
> you post.

> [!TIP]
> Recording a window is automatic on Windows. On macOS and Linux Claude uses the
> recorder of the system, which is not tested yet.

## Usage

```
make a reel for the product in this repo
```

| Word | You get |
|------|---------|
| `test` | 25 to 60 s, known apps and yours doing the same job against the clock |
| `reach` | 10 to 16 s with voice and captions, for as many people as possible |
| `developer` | 14 to 22 s with a drier, faster voice, for people who star, clone and use it |

Without a word you get both. Claude also writes the caption for the post, and
posts nothing by itself.

## Files

All in [`skills/video-machine`](skills/video-machine):

| File | What it is |
|------|------------|
| `SKILL.md` | The way of working and the `reel.json` format |
| `styles.md` | Hook patterns, the two styles, what failed |
| `capture.md` | Demo data, driving the app, recording |
| `reel.mjs` | Renders, mixes and checks a video |
| `voice.py`, `music.py` | Voice with word times, and music |
| `web.mjs` | Records a web page or web app, frame by frame |
| `record.ps1` | Records one window on Windows |

The hook patterns come from [`study/reels.md`](study/reels.md), a log of the
reels that were studied. Newer ones go into your own list, which can be the
Studied tab of The Signal in [Luna](https://github.com/joezhuo2/luna).

## Demo videos

Finished videos are in
[video-machine-demos](https://github.com/joezhuo2/video-machine-demos), one
folder per project.

## Development

Drop reference videos into `inspiration/`. Git ignores that folder, so other
people's videos never get published.

Try local changes without installing, and run the test:

```bash
claude --plugin-dir .
node test.mjs
```

## License

[MIT](LICENSE)
