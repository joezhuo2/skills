---
description: Build or refresh auto-context/map.md, a one-line-per-symbol index of this repo
allowed-tools: Bash(node:*)
---

!`node "${CLAUDE_PLUGIN_ROOT}/bin/cli.js" map`

The symbol map is written. Do not read the whole file. To find code, rg the map for a name, then Read only the line range around the match. Line numbers drift after edits in this session, so rerun /repo-map if they look wrong. Report the line above to the user in one sentence.
