# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.1] - 2026-12-22

### Changed

- Moved to [joezhuo2/skills](https://github.com/joezhuo2/skills). The installer now installs `interrogate@joezhuo2`; remove an older copy first with `claude plugin uninstall interrogate@interrogate`.

## [0.1.0] - 2026-11-11

### Added

- Three modes that set when Claude asks before implementing: `lite` (ambiguity, missing info, destructive actions, conflicts), `full` (adds multiple choices, scope, new dependencies and a spec confirmation) and `ultra` (adds goals, UX/API details, edge cases and mid-task re-confirmation for any non-small task).
- `/interrogate [lite|full|ultra|off]` sets the mode for every session; no argument shows the current one. Default is `lite`.
- Claude asks after a light look, before reading widely, and puts all questions and the spec confirmation in one message.
- npx / npm installer, self-test, and a benchmark with a simulated user whose preference differs from the first guess, counting corrections and lost data.
