import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

const FPS = 60

function clock() {
  const real = { every: window.setInterval.bind(window), now: performance.now.bind(performance) }
  const RealDate = Date
  const base = RealDate.now() - real.now()
  let frozen = false
  let now = real.now()
  let id = 1
  let jobs = []
  let frames = []
  const add = (f, ms, every, args) => {
    jobs.push({ id: ++id, f, at: now + Math.max(0, +ms || 0), every, args })
    return id
  }
  window.setTimeout = (f, ms, ...args) => add(f, ms, 0, args)
  window.setInterval = (f, ms, ...args) => add(f, ms, Math.max(1, +ms || 1), args)
  window.clearTimeout = window.clearInterval = (n) => { jobs = jobs.filter((j) => j.id !== n) }
  window.requestAnimationFrame = (f) => { frames.push({ id: ++id, f }); return id }
  window.cancelAnimationFrame = (n) => { frames = frames.filter((x) => x.id !== n) }
  performance.now = () => now
  window.Date = class extends RealDate {
    constructor(...a) { a.length ? super(...a) : super(base + now) }
    static now() { return base + now }
  }
  const go = (until) => {
    now = until
    for (let n = 0; n < 5000; n++) {
      const job = jobs.filter((j) => j.at <= now).sort((a, b) => a.at - b.at)[0]
      if (!job) break
      if (job.every) job.at += job.every
      else jobs = jobs.filter((j) => j !== job)
      try { typeof job.f === 'function' && job.f(...job.args) } catch (e) { console.error(e) }
    }
    const due = frames
    frames = []
    for (const x of due) try { x.f(now) } catch (e) { console.error(e) }
  }
  real.every(() => frozen || go(real.now()), 8)
  const held = new Set()
  const hold = () => {
    for (const a of document.getAnimations()) if (!held.has(a)) {
      if (a.playState === 'running') { a.pause(); held.add(a) }
    }
  }
  window.__freeze = () => { frozen = true; hold() }
  window.__step = (ms) => {
    go(now + ms)
    hold()
    for (const a of held) {
      if (a.playState !== 'paused') { held.delete(a); continue }
      const end = a.effect?.getComputedTiming().endTime ?? 0
      const t = (Number(a.currentTime) || 0) + ms
      if (t >= end) { held.delete(a); a.finish() } else a.currentTime = t
    }
    return new Promise((done) => {
      const c = new MessageChannel()
      c.port1.onmessage = done
      c.port2.postMessage(0)
    })
  }
  window.__cursor = (x, y, down) => {
    let c = document.getElementById('__cursor')
    if (!c) {
      c = document.createElement('div')
      c.id = '__cursor'
      c.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:26px;height:26px;transform-origin:4px 3px'
      c.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" style="filter:drop-shadow(0 2px 3px #000a)"><path d="M4 2l15 12-7 1 4 7-3 1.5-4-7-5 5z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/></svg>'
      document.body.append(c)
    }
    c.style.transform = `translate(${x - 4}px,${y - 3}px) scale(${down ? 0.82 : 1})`
  }
}

function chrome() {
  if (process.env.CHROME) return process.env.CHROME
  const root = join(homedir(), '.cache', 'hyperframes', 'chrome')
  const found = existsSync(root) && readdirSync(root, { recursive: true }).find((f) => /[\\/]chrome-headless-shell(\.exe)?$/.test(f))
  if (!found) throw new Error('No browser found. Run "npx hyperframes browser ensure" or set CHROME to a Chrome program.')
  return join(root, found)
}

async function record(take, out, still) {
  const need = createRequire(join(process.cwd(), 'x.js'))
  const { default: puppeteer } = await import(pathToFileURL(need.resolve('puppeteer-core')).href)
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const { w = 600, h = 750, scale = 4, len = 4 } = take
  const browser = await puppeteer.launch({ executablePath: chrome(), args: ['--force-color-profile=srgb', '--hide-scrollbars'], defaultViewport: { width: w, height: h, deviceScaleFactor: scale } })
  try {
    const page = await browser.newPage()
    page.on('pageerror', (e) => console.log(`page error: ${e.message.slice(0, 200)}`))
    await page.evaluateOnNewDocument(clock)
    if (take.init) await page.evaluateOnNewDocument(take.init)
    await page.goto(take.url)
    await wait(take.settle ?? 2000)
    const find = async (what) => {
      if (Array.isArray(what)) return what
      const spot = await page.evaluate((t) => {
        const named = (x) => x.offsetParent && (x.textContent.trim() === t || x.getAttribute('aria-label') === t || x.title === t)
        let e = [...document.querySelectorAll('button,a,label,select,input,textarea,[role]')].find(named)
        if (!e) try { e = document.querySelector(t) } catch {}
        if (!e) return null
        const r = e.getBoundingClientRect()
        return [r.x + r.width / 2, r.y + r.height / 2]
      }, what)
      if (!spot) throw new Error(`Nothing on the page is called "${what}"`)
      return spot
    }
    const press = async (what) => { await page.mouse.click(...(await find(what))); await wait(400) }
    if (take.before) await take.before({ page, wait, find, press })
    const everywhere = async (f, a) => { for (const x of page.frames()) await x.evaluate(f, a).catch((e) => { if (x === page.mainFrame()) throw e }) }
    await everywhere(() => window.__freeze?.())
    const cdp = page._client()
    const picture = async () => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 97, optimizeForSpeed: true })).data, 'base64')
    const [x, y, cw, ch] = (take.clip || [0, 0, w, h]).map((v) => 2 * Math.floor((v * scale) / 2))
    const cut = `crop=${cw}:${ch}:${x}:${y}`
    const film = still !== null ? null : spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-vf', cut, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] })
    const acts = [...(take.acts || [])].sort((a, b) => a[0] - b[0])
    let mouse = take.mouse || null
    let slide = null
    let down = 0
    const total = Math.round(len * FPS)
    for (let i = 0; i < total; i++) {
      const now = i / FPS
      while (acts.length && acts[0][0] <= now) {
        const [, kind, a, b] = acts.shift()
        if (kind === 'move') slide = { from: mouse || [w / 2, h], to: await find(a), at: now, len: b || 0.5 }
        else if (kind === 'click') { await page.mouse.down(); await page.mouse.up(); down = now + 0.12 }
        else if (kind === 'key') {
          const keys = a.length > 1 ? a.split('+') : [a]
          for (const k of keys.slice(0, -1)) await page.keyboard.down(k)
          await page.keyboard.press(keys.at(-1))
          for (const k of keys.slice(0, -1).reverse()) await page.keyboard.up(k)
        } else if (kind === 'wheel') await page.mouse.wheel({ deltaY: a })
        else if (kind === 'js') await page.evaluate(a)
        else throw new Error(`"${kind}" is not an action. Use move, click, key, wheel or js.`)
      }
      if (slide) {
        const u = Math.min(1, (now - slide.at) / slide.len)
        const e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2
        mouse = slide.from.map((v, k) => v + (slide.to[k] - v) * e)
        await page.mouse.move(...mouse)
        if (u >= 1) slide = null
      }
      if (mouse) await page.evaluate((px, py, d) => window.__cursor(px, py, d), mouse[0], mouse[1], now < down)
      await everywhere((ms) => window.__step?.(ms), 1000 / FPS)
      if (still !== null && i !== Math.min(total - 1, Math.round(still * FPS))) continue
      const shot = await picture()
      if (still !== null) {
        const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'mjpeg', '-i', '-', '-vf', cut, '-frames:v', '1', out], { input: shot })
        if (r.status !== 0) throw new Error(String(r.stderr))
        break
      }
      if (!film.stdin.write(shot)) await new Promise((r) => film.stdin.once('drain', r))
    }
    if (film) {
      film.stdin.end()
      const code = await new Promise((r) => film.on('close', r))
      if (code) throw new Error('ffmpeg could not write the video')
    }
    console.log(still !== null ? `${out}: the picture at ${still} s` : `${out}: ${cw}x${ch}, ${total} frames, ${len} s`)
  } finally {
    await browser.close()
  }
}

const [file, name, out, still] = process.argv.slice(2)
if (!out) {
  console.log('node web.mjs <takes.mjs> <take name> <out.mp4>\nnode web.mjs <takes.mjs> <take name> <out.png> <second>')
  process.exit(1)
}
try {
  const { default: takes } = await import(pathToFileURL(resolve(file)).href)
  if (!takes[name]) throw new Error(`No take "${name}". There are: ${Object.keys(takes).join(', ')}`)
  await record(takes[name], out, still === undefined ? null : Number(still) || 0)
} catch (e) {
  console.error(e.message)
  process.exit(1)
}
