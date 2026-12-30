const assert = require('assert');
const fs = require('fs');
const path = require('path');

const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
const pkg = JSON.parse(read('package.json'));
const plugin = JSON.parse(read('.claude-plugin/plugin.json'));
const market = JSON.parse(read('../.claude-plugin/marketplace.json'));

assert.strictEqual(plugin.version, pkg.version, 'plugin.json version matches package.json');
assert.strictEqual(read('CHANGELOG.md').match(/^## \[(.+?)\]/m)[1], pkg.version, 'latest changelog entry matches package.json');
assert.ok(market.plugins.some((p) => p.name === plugin.name), 'marketplace lists the plugin');
assert.match(read('bin/install.js'), new RegExp(`${plugin.name}@${market.name}`), 'installer installs the marketplace plugin');

const front = read('skills/linkedin-post-writer/SKILL.md').match(/^---\r?\n([\s\S]*?)\r?\n---/)[1];
assert.match(front, /^name: "linkedin-post-writer"$/m, 'skill has a name');
assert.ok(front.match(/^description: "(Use when .{40,})"$/m)[1].length <= 1024, 'description fits the limit for skills');

for (const f of [...pkg.files, pkg.bin[pkg.name]]) assert.ok(fs.existsSync(path.join(__dirname, f)), `${f} exists`);
console.log('ok');
