const fs = require('fs');
const path = require('path');
const { repoRoot } = require('../lib/dir');
const { writeMap } = require('../lib/map');

const kb = Number(process.env.AUTO_CONTEXT_MAX_KB) || 8;
const root = repoRoot();
const dir = path.join(root, 'auto-context');
const lines = [
  'auto-context: keep tool output small.',
  '- Ask for less at the source: git diff --stat before a full diff, rg -l before rg -C, gh --json <fields> --jq, Read with offset and limit.',
  `- Bash output over ${kb} KB is cut to its first and last 50 lines. The full text is saved to the path shown: search that file with rg, do not rerun the command.`,
];

if (fs.existsSync(path.join(dir, 'map.md'))) {
  try {
    writeMap(root);
  } catch {}
  lines.push(
    '- Symbol map: auto-context/map.md lists each function and class with its line. rg it for a name, then Read only that range.'
  );
}
if (fs.existsSync(path.join(dir, 'next.md'))) {
  lines.push('- A handoff from an earlier session is in auto-context/. Run /handoff resume if the user wants to continue it.');
}

console.log(lines.join('\n'));
