import { mkdirSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomInt } from 'node:crypto';

const product = (process.argv[2] || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
if (!product) { console.error('usage: node draw.mjs <product name>'); process.exit(1); }
const dir = join(tmpdir(), 'premium-feel-draws', product);
mkdirSync(dir, { recursive: true });

const claim = (column) => {
  for (let round = 0; round < 50; round++) {
    const left = [1, 2, 3, 4, 5, 6];
    while (left.length) {
      const n = left.splice(randomInt(left.length), 1)[0];
      try { mkdirSync(join(dir, `${column}-${n}`)); return n; } catch (e) { if (e.code !== 'EEXIST') throw e; }
    }
    for (let n = 1; n <= 6; n++) try { rmdirSync(join(dir, `${column}-${n}`)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  }
  return randomInt(1, 7);
};

const only = +process.argv[3];
console.log((only ? [only] : [1, 2, 3, 4, 5, 6]).map(claim).join(' '));
