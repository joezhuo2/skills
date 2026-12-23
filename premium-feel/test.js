const assert = require('assert');
const fs = require('fs');
const path = require('path');

const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
const pkg = JSON.parse(read('package.json'));
const plugin = JSON.parse(read('.claude-plugin/plugin.json'));
const market = JSON.parse(read('../.claude-plugin/marketplace.json'));
const skill = read('skills/premium-feel/SKILL.md');

assert.strictEqual(plugin.version, pkg.version, 'plugin.json version matches package.json');
assert.strictEqual(read('CHANGELOG.md').match(/^## \[(.+?)\]/m)[1], pkg.version, 'latest changelog entry matches package.json');
assert.ok(market.plugins.some((p) => p.name === plugin.name), 'marketplace lists the plugin');
assert.match(read('bin/install.js'), new RegExp(`${plugin.name}@${market.name}`), 'installer installs the marketplace plugin');

const front = skill.match(/^---\r?\n([\s\S]*?)\r?\n---/)[1];
assert.match(front, /^name: premium-feel$/m, 'skill has a name');
assert.match(front, /^description: Use when .{40,}$/m, 'skill has a trigger description');

for (const f of [...pkg.files, pkg.bin[pkg.name]]) assert.ok(fs.existsSync(path.join(__dirname, f)), `${f} exists`);

const dir = path.join(__dirname, 'skills/premium-feel');
const files = fs.readdirSync(dir);
for (const f of files.filter((f) => f.endsWith('.md'))) {
  for (const [, link] of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/\]\(([\w.-]+\.(?:md|js|mjs|css))\)/g)) assert.ok(files.includes(link), `${f} links to ${link}`);
}
for (const f of ['feel.js', 'audit.js', 'check.js', 'open.js', 'speed.js']) new Function(`return (${fs.readFileSync(path.join(dir, f), 'utf8').trim().replace(/;$/, '')})`);
new Function(fs.readFileSync(path.join(dir, 'controls.js'), 'utf8').replace(/^export /gm, ''));

console.log('ok');
