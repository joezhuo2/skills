import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const [url, job, size = '1440x900', scale = '1', engine = 'chromium'] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
if (!url || !job || !width || !height || !['chromium', 'firefox', 'webkit'].includes(engine)) {
  console.error('node browse.mjs <url> <script.js or picture.png> [1440x900] [scale] [chromium|firefox|webkit]');
  process.exit(1);
}

const cache = path.join(process.platform === 'win32' ? path.join(process.env.LOCALAPPDATA, 'npm-cache') : path.join(os.homedir(), '.npm'), '_npx');
const cached = fs.existsSync(cache) ? fs.readdirSync(cache).map((d) => path.join(cache, d)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs) : [];
let cli;
const playwright = [process.cwd(), ...cached].flatMap((dir) => ['playwright', 'playwright-core'].map((name) => {
  try {
    const load = createRequire(path.join(dir, 'x.js')), found = load(name);
    cli ??= path.join(path.dirname(load.resolve(`${name}/package.json`)), 'cli.js');
    return found;
  } catch { return null; }
})).find(Boolean);
if (!playwright) {
  console.error('Playwright not found. Run once: npx -y playwright install chromium firefox webkit');
  process.exit(1);
}

const args = ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])];
const launch = () => engine === 'chromium' ? playwright.chromium.launch({ channel: 'chrome', args }).catch(() => playwright.chromium.launch({ args })) : playwright[engine].launch();
let browser;
try {
  browser = await launch();
  const phone = width < 500 || height < 500;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: +scale, hasTouch: phone, ...(engine === 'firefox' ? {} : { isMobile: phone }) });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await page.goto(url);
  await page.waitForTimeout(2500);
  if (/\.(png|jpe?g)$/i.test(job)) await page.screenshot({ path: job });
  else console.log(JSON.stringify(await (0, eval)(`(${fs.readFileSync(job, 'utf8').trim().replace(/;$/, '')})`)(page), null, 1));
} catch (e) {
  console.error(e.message.includes("Executable doesn't exist") ? `${engine} is not installed. Run once: node "${cli}" install ${engine}` : e.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
}
