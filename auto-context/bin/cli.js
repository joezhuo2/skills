#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { repoRoot, ensureDir } = require('../lib/dir');
const { writeMap } = require('../lib/map');

const HANDOFF = ['goals.md', 'decisions.md', 'files.md', 'next.md'];
const [cmd = 'install', arg] = process.argv.slice(2);

if (cmd === 'install') {
  for (const step of [
    'claude plugin marketplace add joezhuo2/auto-context',
    'claude plugin install auto-context@auto-context',
  ]) {
    console.log(`> ${step}`);
    try {
      execSync(step, { stdio: 'inherit' });
    } catch {
      console.error(`Failed: ${step}. Is the Claude Code CLI installed and on PATH?`);
      process.exit(1);
    }
  }
  console.log('auto-context is installed. Restart Claude Code, then run /repo-map in a repo.');
} else if (cmd === 'map') {
  const map = writeMap(repoRoot(arg ? path.resolve(arg) : undefined));
  console.log(`${map.file}: ${map.symbols} symbols in ${map.files} files, ${map.kb} KB`);
} else if (cmd === 'init') {
  const dir = ensureDir(repoRoot());
  const have = HANDOFF.filter((name) => fs.existsSync(path.join(dir, name)));
  console.log(`Handoff directory: ${dir}`);
  console.log(have.length ? `Existing handoff files: ${have.join(', ')}` : 'No handoff files yet.');
} else {
  console.error('Usage: auto-context [install | map [dir] | init]');
  process.exit(1);
}
