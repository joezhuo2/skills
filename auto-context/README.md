<h1 align="center">auto-context</h1>

<p align="center">
  <a href="https://github.com/joezhuo2/auto-context/releases/latest"><img src="https://img.shields.io/github/v/release/joezhuo2/auto-context?logo=github&color=orange" alt="release"></a>
  <a href="https://www.npmjs.com/package/@crystalflux/auto-context"><img src="https://img.shields.io/npm/v/%40crystalflux%2Fauto-context?logo=npm&color=blue" alt="npm"></a>
  <a href="https://github.com/joezhuo2/auto-context/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/joezhuo2/auto-context/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white" alt="CI"></a>
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey" alt="platform: Windows | macOS | Linux">
  <img src="https://img.shields.io/badge/Claude%20Code-plugin-D97757" alt="Claude Code plugin">
  <img src="https://img.shields.io/badge/node-20%2B-5FA04E?logo=nodedotjs&logoColor=white" alt="Node 20+">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/joezhuo2/auto-context?color=green" alt="license"></a>
</p>

<p align="center">
  <a href="#install">Install</a> •
  <a href="#features">Features</a> •
  <a href="#commands">Commands</a> •
  <a href="#settings">Settings</a> •
  <a href="#files">Files</a> •
  <a href="#development">Development</a> •
  <a href="#contributing">Contributing</a> •
  <a href="#license">License</a>
</p>

> auto-context is a Claude Code plugin that keeps tool output out of the
> context window. It cuts large command output down to its head and tail and
> saves the rest to a file. It builds a one-line-per-symbol map of your repo,
> so Claude opens a line range instead of a whole file. It also writes a
> handoff, so you can clear a long session and continue in a fresh one.

## Install

```bash
npx @crystalflux/auto-context
```

This runs the two Claude Code commands below for you. You can also run them
yourself inside Claude Code:

```
/plugin marketplace add joezhuo2/auto-context
/plugin install auto-context@auto-context
```

Restart Claude Code afterwards. auto-context needs Node 20 or later and a
Claude Code version whose `PostToolUse` hooks support `updatedToolOutput`
(checked on 2.1.330).

## Features

### Output cap

When a Bash or PowerShell command prints more than 8 KB, Claude gets the first
50 lines and the last 50 lines. Between them is a note with the line count,
the size, and the path of a file that holds the full output:

```
[auto-context: 3000 lines, 26 KB, cut to the head and tail. Full output:
C:\repo\auto-context\out\toolu_01AbC-stdout.txt Search it with rg or Read it
with offset and limit. Do not rerun the command.]
```

- `stdout` and `stderr` are cut separately. Each gets its own file.
- If 100 lines are still over the limit (one very long line, minified code),
  the output is cut by size instead: half the limit from the start and half
  from the end.
- Saved output is deleted after 24 hours, the next time something is saved.
- Output under the limit is left alone.

Limits: only Bash and PowerShell output is capped. `Read`, `Grep` and MCP
tools are not touched. If another plugin also rewrites `PostToolUse` output,
Claude Code keeps whichever rewrite finishes last.

### Session rules

At the start of each session auto-context adds three to five lines to the
context, about 100 to 150 tokens:

- Ask for less at the source: `git diff --stat` before a full diff, `rg -l`
  before `rg -C`, `gh --json <fields> --jq`, and `Read` with `offset` and
  `limit`.
- How the output cap works, and to search the saved file instead of running
  the command again.
- Where the symbol map is, if the repo has one.
- That a handoff exists, if the repo has one.

### Repo map

`/repo-map` writes `auto-context/map.md`. Each source file is listed with its
functions, classes and types, one per line, with the line number:

```
src/store.ts
  12: export class Store
  18: get(key: string): string
  31: private async save(): Promise<void>
src/util.py
  3: class Parser:
  4: async def parse(self, text):
```

Claude searches the map for a name and then reads only that line range. Once
a repo has a map, it is rebuilt at the start of every session. Line numbers
drift while files are edited, so run `/repo-map` again if they look wrong.

- Files come from `git ls-files`, so anything in `.gitignore` is skipped. So
  are `node_modules`, `dist`, `build`, `target`, `vendor`, minified files and
  files over 512 KB.
- Languages: JavaScript, TypeScript, Svelte, Vue, Python, Rust, Go, Java,
  Kotlin, C#, Swift, Ruby, PHP, Scala, Lua, Dart, C and C++.

Limits: the map is built with regular expressions, not a parser. C and C++
functions and Dart functions are not listed, only their types. Java and C#
methods are listed only when they start with a modifier such as `public`. A
few lines that are not declarations can slip in.

### Handoff

`/handoff` has Claude write four files into `auto-context/`, at most 40 lines
each:

| File | Holds |
| --- | --- |
| `goals.md` | What you want and what done looks like |
| `decisions.md` | Each decision and its reason, including rejected approaches |
| `files.md` | Each file created or changed, and why |
| `next.md` | The step in progress, its exact state, and the remaining steps |

Then run `/clear` and `/handoff resume`. Claude reads the four files, tells
you the goal and the current step, and continues. Claude Code plugins cannot
run `/clear` or `/compact`, so you run those yourself.

Use this instead of forking a long session. A fork starts with the whole
history of the session it came from. A handoff starts with four short files.

## Commands

| Command | Does |
| --- | --- |
| `/repo-map` | Builds or refreshes `auto-context/map.md` |
| `/handoff` | Writes the four handoff files |
| `/handoff resume` | Reads the handoff files and continues the work |
| `npx @crystalflux/auto-context` | Installs the plugin |
| `npx @crystalflux/auto-context map [dir]` | Builds the map from a terminal |

## Settings

| Variable | Default | Does |
| --- | --- | --- |
| `AUTO_CONTEXT_MAX_KB` | `8` | Output size, in KB, above which output is cut |

Set it in your shell, or under `env` in `~/.claude/settings.json`.

## Files

Everything is written to `auto-context/` at the root of the repo you are
working in. Outside a git repo, the project directory is used.

| Path | Holds |
| --- | --- |
| `auto-context/map.md` | The symbol map |
| `auto-context/goals.md`, `decisions.md`, `files.md`, `next.md` | The handoff |
| `auto-context/out/` | Full output of commands that were cut |
| `auto-context/.gitignore` | A single `*`, so git ignores the whole directory |

Nothing is sent anywhere. To remove auto-context from a repo, delete the
`auto-context/` directory.

## Development

### Build

There is no build step and no dependencies. To try a checkout without
installing it:

```bash
claude --plugin-dir /path/to/auto-context
```

### Releasing

Bump the version in `package.json` and `.claude-plugin/plugin.json`, add a
`CHANGELOG.md` entry, and push to `main`.

When CI passes on `main` and the version in `package.json` has no tag yet, CI
creates the tag and starts the Release workflow. A tag pushed with
`GITHUB_TOKEN` does not start workflows, so CI starts it directly.

`.github/workflows/release.yml` runs the tests, checks that both manifests
match the tag, packs the npm tarball and attaches it to a **draft** release.
A second job downloads the tarball from the draft, installs it, and runs
`auto-context map` with it. If that works, the workflow publishes the release
and marks it latest. If it fails, the draft stays a draft: re-run the failed
jobs from the Actions tab.

npm is published by hand, from the same commit:

```bash
npm publish
```

### Tests

```bash
npm test   # output cap, saved files and cleanup, the hook's JSON, the map for five languages, the CLI, the session-start text
```

### Layout

```
.claude-plugin/     plugin.json and marketplace.json
bin/cli.js          install (default), map, init
commands/           handoff.md, repo-map.md
hooks/
  hooks.json        SessionStart and PostToolUse (Bash, PowerShell)
  truncate.js       cuts large output and saves the full text
  session-start.js  prints the rules, refreshes the map
lib/
  dir.js            repo root and the auto-context/ directory
  map.js            file list and symbol patterns
test.js             all tests
.github/workflows/  ci.yml (tests on push and PR, tags new versions), release.yml (draft, check, publish)
```

## Contributing

Issues and pull requests are welcome. For a bug in the map, include the line
of code that was missed or wrongly listed, and its language.

## License

MIT.
