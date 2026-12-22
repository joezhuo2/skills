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
  <a href="#moving-from-the-old-repos">Moving</a> •
  <a href="#development">Development</a> •
  <a href="#license">License</a>
</p>

> Eight Claude Code plugins in one repo. They make Claude talk less, ask first,
> hand off work, check its own UI, save context, ship releases, apply for jobs
> and write LinkedIn posts. Install only the ones you want.

## Skills

Each name links to that skill's own README, with its features, commands and
settings.

| Skill | What it does | npm |
| --- | --- | --- |
| [stop-yap](stop-yap/README.md) | Stops Claude from over-explaining | [`stop-yap`](https://www.npmjs.com/package/stop-yap) |
| [interrogate](interrogate/README.md) | Makes Claude ask before it builds | [`interrogate-skill`](https://www.npmjs.com/package/interrogate-skill) |
| [delegate-skills](delegate-skills/README.md) | Hands tasks to Codex, Kiro, Gemini, Qwen Code, Copilot or Claude subagents | [`delegate-skills`](https://www.npmjs.com/package/delegate-skills) |
| [ship-release](ship-release/README.md) | Ships a release the same way every time | [`ship-release-skill`](https://www.npmjs.com/package/ship-release-skill) |
| [visual-pass](visual-pass/README.md) | Makes Claude check the UI it just changed | [`visual-pass`](https://www.npmjs.com/package/visual-pass) |
| [auto-context](auto-context/README.md) | Keeps tool output out of the context window | [`@crystalflux/auto-context`](https://www.npmjs.com/package/@crystalflux/auto-context) |
| [ai-job-application](ai-job-application/README.md) | Finds postings, scores your fit and tailors your resume | [`ai-job-application`](https://www.npmjs.com/package/ai-job-application) |
| [linkedin-post-writer](linkedin-post-writer/README.md) | Drafts and reviews LinkedIn posts | Not on npm |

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

## Moving from the old repos

Each skill used to have its own repo, and those are now archived. An old
install keeps working but gets no updates.

> [!IMPORTANT]
> Remove the old copy before you install the new one. With both, the skill's
> hooks run twice.

```bash
claude plugin uninstall stop-yap@stop-yap
claude plugin marketplace remove stop-yap
claude plugin marketplace add joezhuo2/skills
claude plugin install stop-yap@joezhuo2
```

The old marketplace name is the same as the skill's name.

## Development

Every folder is a separate plugin with its own version, changelog and tests.

```bash
cd stop-yap
npm test
```

To release one, bump `package.json` and `.claude-plugin/plugin.json`, add a
`CHANGELOG.md` entry, commit, then publish from its folder and push a tag named
`<folder>-v<version>`:

```bash
npm publish
git tag stop-yap-v0.1.5
git push origin stop-yap-v0.1.5
```

The tag creates the GitHub release.

## License

[MIT](LICENSE)
