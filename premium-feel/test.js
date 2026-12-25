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
assert.ok(front.match(/^description: (.*)$/m)[1].length <= 1024, 'description fits the limit for skills');

for (const f of [...pkg.files, pkg.bin[pkg.name]]) assert.ok(fs.existsSync(path.join(__dirname, f)), `${f} exists`);

const dir = path.join(__dirname, 'skills/premium-feel');
const files = fs.readdirSync(dir);
for (const f of files.filter((f) => f.endsWith('.md'))) {
  assert.doesNotMatch(fs.readFileSync(path.join(dir, f), 'utf8'), /\b(halo|tickr|nova|llmie|tarnholt|vs code)\b/i, `${f} stays about any product`);
  for (const [, link] of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/\]\(([\w.-]+\.(?:md|js|mjs|css|ps1))\)/g)) assert.ok(files.includes(link), `${f} links to ${link}`);
}
for (const f of ['feel.js', 'audit.js', 'check.js', 'open.js', 'empty.js', 'speed.js']) new Function(`return (${fs.readFileSync(path.join(dir, f), 'utf8').trim().replace(/;$/, '')})`);
new Function(fs.readFileSync(path.join(dir, 'controls.js'), 'utf8').replace(/^export /gm, ''));

const draws = fs.mkdtempSync(path.join(require('os').tmpdir(), 'premium-feel-test-'));
const draw = (...args) => require('child_process').execFileSync(process.execPath, [path.join(dir, 'draw.mjs'), 'test', ...args], { env: { ...process.env, TEMP: draws, TMP: draws, TMPDIR: draws }, encoding: 'utf8' });
assert.match(draw(), /^[1-6]( [1-6]){5}\n$/, 'draw prints six numbers');
draw('used', 'price: a stack of coins');
assert.match(draw(), /^[1-6]( [1-6]){5}\nAlready used[^\n]*\nprice: a stack of coins\n$/, 'draw lists what other versions used');
fs.rmSync(draws, { recursive: true });

for (const f of ['serve.mjs', 'browse.mjs']) require('child_process').execFileSync(process.execPath, ['--check', path.join(dir, f)]);
const server = require('child_process').spawn(process.execPath, [path.join(dir, 'serve.mjs'), dir]);
server.stdout.once('data', async (url) => {
  try {
    const get = (file, headers) => fetch(new URL(file, String(url).trim()), { headers });
    const part = await get('SKILL.md', { Range: 'bytes=0-2' });
    assert.deepStrictEqual([part.status, await part.text()], [206, '---'], 'serve.mjs answers ranges, which video needs');
    assert.strictEqual((await get('nothing.html')).status, 404, 'serve.mjs reports a missing file');
    assert.strictEqual((await get('..%2f..%2fpackage.json')).status, 403, 'serve.mjs stays inside its folder');
    console.log('ok');
  } finally {
    server.kill();
  }
});
