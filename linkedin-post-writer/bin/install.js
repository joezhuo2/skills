#!/usr/bin/env node
const { execSync } = require('child_process');

for (const cmd of [
  'claude plugin marketplace add joezhuo2/skills',
  'claude plugin install linkedin-post-writer@joezhuo2',
]) {
  console.log(`> ${cmd}`);
  try {
    execSync(cmd, { stdio: 'inherit' });
  } catch {
    console.error(`Failed: ${cmd}. Is the Claude Code CLI installed and on PATH?`);
    process.exit(1);
  }
}
console.log('linkedin-post-writer is installed. Restart Claude Code, then ask Claude to write a LinkedIn post.');
