---
description: Save this session's goal, decisions, files and next steps to auto-context/ so a fresh session can continue. "resume" reads them back.
argument-hint: "[resume]"
allowed-tools: Bash(node:*), Read, Write
---

!`node "${CLAUDE_PLUGIN_ROOT}/bin/cli.js" init`

Argument: $ARGUMENTS

If the argument is `resume`: Read the handoff files listed above from that directory. Tell the user the goal and the current step in two sentences, then continue from `next.md`. Trust the files over your assumptions, and check that a file or function they name still exists before you rely on it.

Otherwise write these four files into that directory, replacing what is there:

- `goals.md`: what the user wants, in their words, and what done looks like.
- `decisions.md`: each decision made and its reason, including approaches that were tried and rejected.
- `files.md`: each file created or changed, with one line on what changed and why. Add files that were read and matter for the next step.
- `next.md`: the step in progress, its exact state (what passes, what fails, with the error text), then the remaining steps in order.

Rules for the files: facts only, no narrative, at most 40 lines each. Write what a new session cannot find in the code or in git. Use exact paths, commands and names.

When the files are written, tell the user to run `/clear` and then `/handoff resume`.
