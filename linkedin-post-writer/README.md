<h1 align="center">linkedin-post-writer</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/linkedin-post-writer"><img src="https://img.shields.io/npm/v/linkedin-post-writer?logo=npm&color=orange" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/linkedin-post-writer"><img src="https://img.shields.io/npm/dt/linkedin-post-writer?logo=npm&color=blue" alt="npm downloads"></a>
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey" alt="platform: Windows, macOS, Linux">
  <a href="https://code.claude.com/docs/en/plugins"><img src="https://img.shields.io/badge/Claude%20Code-plugin-D97757?logo=claude&logoColor=white" alt="Claude Code plugin"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/joezhuo2/skills?color=green" alt="license"></a>
</p>

<p align="center">
  <a href="#install">Install</a> •
  <a href="#features">Features</a> •
  <a href="#usage">Usage</a> •
  <a href="#make-it-yours">Make it yours</a> •
  <a href="#development">Development</a> •
  <a href="#license">License</a>
</p>

> linkedin-post-writer is a Claude Code skill that drafts, rewrites and reviews
> LinkedIn posts. It looks for an interesting idea before it touches the
> wording, writes three different hooks, and checks that every section gives
> the reader a reason to open the next one.

> [!IMPORTANT]
> The voice rules and hook examples are Joe's. The structure works for anyone,
> but [swap in your own voice](#make-it-yours) before you post with it.

## Install

Pick one. All of them install the same plugin.

- **npx:** nothing stays installed besides the plugin.

  ```bash
  npx linkedin-post-writer
  ```

- **npm, global:** installs the `linkedin-post-writer` command, which you then
  run once.

  ```bash
  npm i -g linkedin-post-writer
  ```

  ```bash
  linkedin-post-writer
  ```

- **Claude Code plugin marketplace:** run these inside Claude Code.

  ```
  /plugin marketplace add joezhuo2/skills
  /plugin install linkedin-post-writer@joezhuo2
  ```

Restart Claude Code afterwards.

## Features

- **Idea first.** A hook has to pass five checks, such as "why should I care?",
  before its wording is polished.
- **One goal per post.** A story for reactions and comments, or a reference for
  saves and reposts, picked before the writing starts.
- **One line hooks.** You get the draft with the strongest hook in place, plus
  two others in different shapes. The hook is meant to be all people see before
  the "...".
- **A strong second line.** The first line after the click raises the stakes
  instead of explaining a term.
- **Flow check.** Each section answers the question the last one raised, then
  raises the next.
- **Worth saving or sharing.** Every post gives readers something to reuse or a
  reason to send it to someone, and never asks for it.
- **An image that works alone.** Each draft comes with one still image idea
  that makes the point without the text, and any link goes in the first comment.
- **No template feel.** It varies the second line, the list and the ending from
  one post to the next.
- **Made for phones.** No block runs past four lines on a narrow screen.
- **True to what happened.** It asks for missing facts, marks guesses as
  guesses, and never inflates a number.

## Usage

Ask in plain words and the skill loads by itself:

```
Write a LinkedIn post about how I cut my editor's startup time
```

```
Review this hook: "I built a faster text editor."
```

Or call it directly:

```
/linkedin-post-writer:linkedin-post-writer
```

> [!TIP]
> Read the draft out loud before posting, and fix any line you trip over.

## Make it yours

Fork the repo and edit
[`SKILL.md`](skills/linkedin-post-writer/SKILL.md):

| Section | What to change |
| --- | --- |
| Front matter and text | Replace "Joe" with your name |
| Hooks | Replace the rated examples with hooks you liked and disliked |
| Voice | Replace the rules with how you write |

## Development

Try local changes without installing, and run the test:

```bash
claude --plugin-dir .
npm test
```

## License

[MIT](LICENSE)
