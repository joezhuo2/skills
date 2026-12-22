const fs = require('fs');
const path = require('path');
const { repoRoot, ensureDir } = require('../lib/dir');

const DAY = 24 * 60 * 60 * 1000;
const LINES = 50;

function shorten(text, limit) {
  if (Buffer.byteLength(text) <= limit) return null;
  const all = text.split('\n');
  let head = all.slice(0, LINES).join('\n');
  let tail = all.slice(-LINES).join('\n');
  if (all.length <= LINES * 2 || head.length + tail.length > limit) {
    head = text.slice(0, limit / 2);
    tail = text.slice(-limit / 2);
  }
  return { head, tail, lines: all.length };
}

function prune(dir) {
  for (const name of fs.readdirSync(dir)) {
    const file = path.join(dir, name);
    if (Date.now() - fs.statSync(file).mtimeMs > DAY) fs.rmSync(file, { force: true });
  }
}

function truncate(input, limit = (Number(process.env.AUTO_CONTEXT_MAX_KB) || 8) * 1024) {
  const res = input.tool_response;
  if (!res || typeof res !== 'object') return null;
  const out = { ...res };
  let changed = false;
  for (const key of ['stdout', 'stderr']) {
    if (typeof res[key] !== 'string') continue;
    const cut = shorten(res[key], limit);
    if (!cut) continue;
    const dir = ensureDir(repoRoot(process.env.CLAUDE_PROJECT_DIR || input.cwd), 'out');
    prune(dir);
    const file = path.join(dir, `${input.tool_use_id || Date.now()}-${key}.txt`);
    fs.writeFileSync(file, res[key]);
    const kb = Math.ceil(Buffer.byteLength(res[key]) / 1024);
    out[key] =
      `${cut.head}\n\n[auto-context: ${cut.lines} lines, ${kb} KB, cut to the head and tail. ` +
      `Full output: ${file} Search it with rg or Read it with offset and limit. Do not rerun the command.]\n\n${cut.tail}`;
    changed = true;
  }
  return changed ? out : null;
}

if (require.main === module) {
  let raw = '';
  process.stdin
    .on('data', (chunk) => (raw += chunk))
    .on('end', () => {
      try {
        const out = truncate(JSON.parse(raw));
        if (out) {
          console.log(
            JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', updatedToolOutput: out } })
          );
        }
      } catch {}
    });
}

module.exports = { truncate, shorten };
