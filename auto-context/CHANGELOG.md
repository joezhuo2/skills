# Changelog

All notable changes to this project are documented in this file. The format is
based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this
project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.1] - 2026-12-22

### Changed

- Moved to [joezhuo2/skills](https://github.com/joezhuo2/skills). The installer now installs `auto-context@joezhuo2`; remove an older copy first with `claude plugin uninstall auto-context@auto-context`.

## [0.1.0] - 2026-11-21

### Added

- Bash and PowerShell output over 8 KB is cut to its first and last 50 lines.
  The full output is saved under `auto-context/out/` and the path is shown in
  the cut.
- A short set of rules is added at session start: ask for less at the source,
  and search saved output instead of rerunning a command.
- `/repo-map` writes `auto-context/map.md`, one line per function, class and
  type. It is refreshed at each session start once it exists.
- `/handoff` writes the goal, decisions, files and next steps to
  `auto-context/`. `/handoff resume` reads them back in a fresh session.
- `npx @crystalflux/auto-context` installs the plugin.

[Unreleased]: https://github.com/joezhuo2/auto-context/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/joezhuo2/auto-context/releases/tag/v0.1.0
