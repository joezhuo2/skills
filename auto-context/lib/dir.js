const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function repoRoot(cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd()) {
  try {
    return execSync('git rev-parse --show-toplevel', { cwd, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return cwd;
  }
}

function ensureDir(root, sub = '') {
  const base = path.join(root, 'auto-context');
  const dir = path.join(base, sub);
  fs.mkdirSync(dir, { recursive: true });
  const ignore = path.join(base, '.gitignore');
  if (!fs.existsSync(ignore)) fs.writeFileSync(ignore, '*\n');
  return dir;
}

module.exports = { repoRoot, ensureDir };
