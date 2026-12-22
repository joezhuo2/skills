const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { ensureDir } = require('./dir');

const EXT = /\.(jsx?|mjs|cjs|tsx?|svelte|vue|py|rs|go|java|kt|cs|swift|rb|php|c|h|cpp|hpp|scala|lua|dart)$/i;
const JS = /\.(jsx?|mjs|cjs|tsx?|svelte|vue)$/i;
const SKIP = /(^|\/)(node_modules|\.git|dist|build|target|vendor|auto-context)\/|\.min\./;
const MODS =
  'export|default|declare|public|private|protected|internal|static|final|abstract|async|override|virtual|open|suspend|unsafe|local|synchronized|pub(?:\\([^)]*\\))?';
const DECL = new RegExp(
  `^\\s*(?:(?:${MODS})\\s+)*(?:(?:class|interface|struct|enum|trait|object|type|namespace|module|function\\*?|fun|func|def|fn)\\s+[\\w$(]|impl\\b)`
);
const METHOD = new RegExp(`^\\s*(?:(?:${MODS})\\s+)+(?:[\\w<>\\[\\],.?]+\\s+)*[\\w$]+\\s*\\(`);
const ARROW =
  /^\s*(?:export\s+)?(?:const|let|var)\s+[\w$]+\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\([^)]*\)|[\w$]+)\s*(?::[^=]+)?=>/;
const JS_METHOD = /^\s+(?:(?:async|static|get|set)\s+)*\*?[\w$#]+\s*\([^)]*\)\s*(?::\s*[^{]+)?\{\s*$/;
const KEYWORD = /^\s*(?:if|for|while|switch|catch|function|return|else|do|try|with)\b/;

function listFiles(root) {
  try {
    return execSync('git ls-files -z --cached --others --exclude-standard', {
      cwd: root,
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .split('\0')
      .filter(Boolean);
  } catch {
    return fs.readdirSync(root, { recursive: true }).map((file) => String(file).replace(/\\/g, '/'));
  }
}

function isSymbol(line, js) {
  if (line.length > 400) return false;
  if (DECL.test(line) || METHOD.test(line)) return true;
  return js && (ARROW.test(line) || (JS_METHOD.test(line) && !KEYWORD.test(line)));
}

function buildMap(root) {
  const out = ['# Symbol map. Each file is followed by its symbols as `line: signature`.'];
  let files = 0;
  let symbols = 0;
  for (const rel of listFiles(root).sort()) {
    if (!EXT.test(rel) || SKIP.test(rel)) continue;
    let text;
    try {
      const full = path.join(root, rel);
      if (fs.statSync(full).size > 512 * 1024) continue;
      text = fs.readFileSync(full, 'utf8');
    } catch {
      continue;
    }
    const js = JS.test(rel);
    const hits = [];
    text.split('\n').forEach((line, i) => {
      if (isSymbol(line, js)) hits.push(`  ${i + 1}: ${line.trim().replace(/\s*\{?\s*$/, '').slice(0, 140)}`);
    });
    if (!hits.length) continue;
    files++;
    symbols += hits.length;
    out.push(rel, ...hits);
  }
  return { text: out.join('\n') + '\n', files, symbols };
}

function writeMap(root) {
  const { text, files, symbols } = buildMap(root);
  const file = path.join(ensureDir(root), 'map.md');
  fs.writeFileSync(file, text);
  return { file, files, symbols, kb: Math.ceil(Buffer.byteLength(text) / 1024) };
}

module.exports = { buildMap, writeMap };
