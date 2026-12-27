<h1 align="center">video-machine</h1>

<p align="center">
  <img src="https://img.shields.io/badge/status-in%20progress-yellow" alt="status: in progress">
  <a href="https://code.claude.com/docs/en/plugins"><img src="https://img.shields.io/badge/Claude%20Code-plugin-D97757?logo=claude&logoColor=white" alt="Claude Code plugin"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/joezhuo2/skills?color=green" alt="license"></a>
</p>

<p align="center">
  <a href="#install">Install</a> •
  <a href="#what-it-does">What it does</a> •
  <a href="#demo-videos">Demo videos</a> •
  <a href="#development">Development</a> •
  <a href="#license">License</a>
</p>

> video-machine is a Claude Code skill for making reels and short videos,
> mainly demos of apps and projects.

> [!IMPORTANT]
> The skill itself is not written yet, so there is nothing to install today.

## Install

From the first release, run these inside Claude Code, then restart it:

```
/plugin marketplace add joezhuo2/skills
/plugin install video-machine@joezhuo2
```

## What it does

Turns a project into a short demo video. The full feature list comes with the
first release.

## Demo videos

Finished videos are in
[video-machine-demos](https://github.com/joezhuo2/video-machine-demos), one
folder per project.

## Development

Drop reference videos into `inspiration/`. Git ignores that folder, so other
people's videos never get published.

Try local changes without installing:

```bash
claude --plugin-dir .
```

## License

[MIT](LICENSE)
