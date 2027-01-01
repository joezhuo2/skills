<h1 align="center">skills</h1>

<p align="center">
  <a href="https://github.com/joezhuo2/skills/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/joezhuo2/skills/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white" alt="CI"></a>
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey" alt="platform: Windows, macOS, Linux">
  <a href="https://code.claude.com/docs/en/plugins"><img src="https://img.shields.io/badge/Claude%20Code-plugins-D97757?logo=claude&logoColor=white" alt="Claude Code plugins"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/joezhuo2/skills?color=green" alt="license"></a>
</p>

<p align="center">
  <a href="#skills">Skills</a> •
  <a href="#install">Install</a> •
  <a href="#license">License</a>
</p>

> Ten Claude Code plugins in one repo. They make Claude talk less, ask first,
> hand off work, design better pages, check its own UI, save context, ship
> releases, apply for jobs, write LinkedIn posts and make reels. Install only
> the ones you want.

## Skills I'm using

Each name links to that skill's own README, with its features, commands and
settings. There are other skills that I use, but are built in into my app [nova](https://github.com/joezhuo2/nova)

| Skill | What it does | npm |
| --- | --- | --- |
| [ship-release](ship-release/README.md) | Ships a release the same way every time | [`ship-release-skill`](https://www.npmjs.com/package/ship-release-skill) |
| [auto-context](auto-context/README.md) | Keeps tool output out of the context window | [`@crystalflux/auto-context`](https://www.npmjs.com/package/@crystalflux/auto-context) |
| [ai-job-application](ai-job-application/README.md) | Finds postings, scores your fit and tailors your resume | [`ai-job-application`](https://www.npmjs.com/package/ai-job-application) |
| [premium-feel](premium-feel/README.md) | Designs pages and apps that feel premium | [`premium-feel`](https://www.npmjs.com/package/premium-feel) |
| [linkedin-post-writer](linkedin-post-writer/README.md) | Drafts and reviews LinkedIn posts | [`linkedin-post-writer`](https://www.npmjs.com/package/linkedin-post-writer) |
| [video-machine](video-machine/README.md) | Records your app and makes a finished reel | [`video-machine`](https://www.npmjs.com/package/video-machine) |

## Other cool skills

| Skill | What it does | npm |
| --- | --- | --- |
| [stop-yap](stop-yap/README.md) | Stops Claude from over-explaining | [`stop-yap`](https://www.npmjs.com/package/stop-yap) |
| [interrogate](interrogate/README.md) | Makes Claude ask before it builds | [`interrogate-skill`](https://www.npmjs.com/package/interrogate-skill) |
| [delegate-skills](delegate-skills/README.md) | Hands tasks to Codex, Kiro, Gemini, Qwen Code, Copilot or Claude subagents | [`delegate-skills`](https://www.npmjs.com/package/delegate-skills) |
| [visual-pass](visual-pass/README.md) | Makes Claude check the UI it just changed | [`visual-pass`](https://www.npmjs.com/package/visual-pass) |

> [!NOTE]
> delegate-skills runs its external workers on Windows only.

## Install

Add the marketplace once, inside Claude Code:

```
/plugin marketplace add joezhuo2/skills
```

Then install any skill by name and restart Claude Code:

```
/plugin install stop-yap@joezhuo2
```

Most skills also install from a terminal with `npx` and the npm name above.
Each README has the exact command.

## License

[MIT](LICENSE)
