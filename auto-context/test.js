const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

delete process.env.CLAUDE_PROJECT_DIR;
delete process.env.AUTO_CONTEXT_MAX_KB;

const { shorten, truncate } = require('./hooks/truncate');
const { buildMap, writeMap } = require('./lib/map');
const { repoRoot } = require('./lib/dir');

const made = fs.mkdtempSync(path.join(os.tmpdir(), 'auto-context-'));
execFileSync('git', ['init', '-q', made]);
const tmp = path.normalize(repoRoot(made));
const write = (rel, text) => {
  fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
  fs.writeFileSync(path.join(tmp, rel), text);
};

assert.strictEqual(shorten('short', 8192), null);

const many = Array.from({ length: 1000 }, (_, i) => `line ${i}`).join('\n');
const cut = shorten(many, 4096);
assert.strictEqual(cut.lines, 1000);
assert.strictEqual(cut.head.split('\n').length, 50);
assert.ok(cut.head.startsWith('line 0\n'));
assert.ok(cut.tail.endsWith('line 999'));

const wide = shorten('x'.repeat(100000), 4096);
assert.strictEqual(wide.head.length + wide.tail.length, 4096);

const input = {
  cwd: tmp,
  tool_use_id: 'toolu_test',
  tool_response: { stdout: many, stderr: '', interrupted: false, isImage: false },
};
assert.strictEqual(truncate({ ...input, tool_response: { stdout: 'ok', stderr: '' } }), null);
assert.strictEqual(truncate({ cwd: tmp, tool_response: 'plain string' }), null);

const out = truncate(input, 4096);
const saved = path.join(tmp, 'auto-context', 'out', 'toolu_test-stdout.txt');
assert.strictEqual(fs.readFileSync(saved, 'utf8'), many);
assert.ok(out.stdout.includes(saved));
assert.ok(out.stdout.length < 4096);
assert.strictEqual(out.stderr, '');
assert.strictEqual(out.interrupted, false);
assert.strictEqual(fs.readFileSync(path.join(tmp, 'auto-context', '.gitignore'), 'utf8'), '*\n');

const old = path.join(tmp, 'auto-context', 'out', 'old.txt');
fs.writeFileSync(old, 'x');
fs.utimesSync(old, new Date(0), new Date(0));
truncate({ ...input, tool_use_id: 'toolu_two' }, 4096);
assert.ok(!fs.existsSync(old));
assert.ok(fs.existsSync(saved));

const hook = execFileSync('node', [path.join(__dirname, 'hooks', 'truncate.js')], {
  input: JSON.stringify({ ...input, tool_response: { ...input.tool_response, stdout: 'y\n'.repeat(20000) } }),
}).toString();
const parsed = JSON.parse(hook).hookSpecificOutput;
assert.strictEqual(parsed.hookEventName, 'PostToolUse');
assert.ok(parsed.updatedToolOutput.stdout.includes('[auto-context: 20001 lines, 40 KB'));
assert.strictEqual(
  execFileSync('node', [path.join(__dirname, 'hooks', 'truncate.js')], { input: JSON.stringify(input).slice(0, 50) }).toString(),
  ''
);

write(
  'src/app.ts',
  [
    'import x from "y";',
    'export async function load(id: string): Promise<User> {',
    '  if (id) {',
    '    return fetch(id);',
    '  }',
    '}',
    'export const add = (a: number, b: number) => a + b;',
    'export class Store {',
    '  private items: string[] = [];',
    '  get(key: string): string {',
    '    for (const item of this.items) {',
    '    }',
    '  }',
    '  private async save(): Promise<void> {',
    '  }',
    '}',
    'interface User { id: string }',
    'describe("x", () => {',
    '});',
  ].join('\n')
);
write('src/util.py', 'import os\n\nclass Parser:\n    async def parse(self, text):\n        return text\n\ndef main():\n    pass\n');
write('src/lib.rs', 'pub(crate) async fn run(x: u32) -> u32 {\n    x\n}\nimpl<T> Store<T> {\n    fn get(&self) {}\n}\nstruct Point;\n');
write('src/main.go', 'package main\n\nfunc (s *Server) Start(port int) error {\n\treturn nil\n}\ntype Server struct {}\n');
write('src/App.java', 'public class App {\n    public static void main(String[] args) {\n        run();\n    }\n}\n');
write('node_modules/dep/index.js', 'function hidden() {}\n');
write('dist/app.min.js', 'function minified() {}\n');
write('notes.md', 'function notCode() {}\n');

const map = buildMap(tmp);
const has = (line) => assert.ok(map.text.includes(line), `missing: ${line}\n${map.text}`);
const lacks = (text) => assert.ok(!map.text.includes(text), `unexpected: ${text}\n${map.text}`);

has('src/app.ts\n  2: export async function load(id: string): Promise<User>\n');
has('  7: export const add = (a: number, b: number) => a + b;');
has('  8: export class Store');
has('  10: get(key: string): string');
has('  14: private async save(): Promise<void>');
has('  17: interface User { id: string }');
has('src/util.py\n  3: class Parser:\n  4: async def parse(self, text):\n  7: def main():');
has('src/lib.rs\n  1: pub(crate) async fn run(x: u32) -> u32\n  4: impl<T> Store<T>\n  5: fn get(&self) {}\n  7: struct Point;');
has('src/main.go\n  3: func (s *Server) Start(port int) error\n  6: type Server struct {}');
has('src/App.java\n  1: public class App\n  2: public static void main(String[] args)');
lacks('if (id)');
lacks('for (const');
lacks('describe');
lacks('private items');
lacks('hidden');
lacks('minified');
lacks('notCode');
lacks('toolu_test');
assert.strictEqual(map.files, 5);

const written = writeMap(tmp);
assert.strictEqual(fs.readFileSync(written.file, 'utf8'), map.text);
assert.strictEqual(written.symbols, map.symbols);

const cli = path.join(__dirname, 'bin', 'cli.js');
assert.match(execFileSync('node', [cli, 'map', tmp]).toString(), /map\.md: \d+ symbols in 5 files, 1 KB/);
assert.match(execFileSync('node', [cli, 'init'], { cwd: tmp }).toString(), /No handoff files yet/);
write('auto-context/next.md', 'next');
assert.match(execFileSync('node', [cli, 'init'], { cwd: tmp }).toString(), /Existing handoff files: next\.md/);

const start = execFileSync('node', [path.join(__dirname, 'hooks', 'session-start.js')], { cwd: tmp }).toString();
assert.ok(start.includes('over 8 KB'));
assert.ok(start.includes('auto-context/map.md'));
assert.ok(start.includes('/handoff resume'));
assert.ok(start.length < 900);

fs.rmSync(tmp, { recursive: true, force: true });
console.log('ok');
