import { spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, extname, join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

export const SCREEN = { width: 0.86, middle: 0.4, away: 2.2, tall: 1.78, eye: 0.33, above: 1.02 }

export function screenBox(aspect = 16 / 9, w = 1080, h = 1920) {
  const px = h / SCREEN.tall
  const wide = SCREEN.width * px
  const high = wide / aspect
  return { x: (w - wide) / 2, y: h / 2 - (SCREEN.middle - SCREEN.eye) * px - high / 2, w: wide, h: high }
}

const LOOKS = {
  night: { wall: '#3a3f55', desk: '#3b2a20', led: '#8a5cff', lamp: '#ffb066', window: 'city', level: 1, light: 1.5 },
  dusk: { wall: '#4b5566', desk: '#2a2522', led: '#4aa8ff', lamp: '#ffc48a', window: 'dusk', level: 1, light: 1.4 },
  day: { wall: '#e9e4db', desk: '#c49a6c', led: '#ffffff', lamp: '#fff2dd', window: 'day', level: 0.25 },
}

const PAGE = (o) => `<!doctype html><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/examples/jsm/":"/three/examples/jsm/","three-mesh-bvh":"/three-mesh-bvh/build/index.module.js","three-gpu-pathtracer":"/three-gpu-pathtracer/build/index.module.js"}}</script>
<body style="margin:0;background:#000"><script type="module">
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { WebGLPathTracer } from 'three-gpu-pathtracer'
const o = ${JSON.stringify(o)}
let s = o.seed * 7919 + 13
const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
const scene = new T.Scene()
scene.background = new T.Color(0x000000)
const mat = (color, rough = 0.6, metal = 0, more = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...more })
const lit = (color, power, map) => new T.MeshStandardMaterial({ color: 0, emissive: map ? 0xffffff : color, emissiveIntensity: power, ...(map ? { emissiveMap: map } : {}) })
const add = (geo, m, x, y, z, turn) => { const a = new T.Mesh(geo, m); a.position.set(x, y, z); if (turn) a.rotation.set(...turn); scene.add(a); return a }
const box = (w, h, d, r = 0.004, n = 2) => new RoundedBoxGeometry(w, h, d, n, r)
const draw = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t }

const wood = draw(2048, 1024, (g, w, h) => {
  g.fillStyle = o.desk; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 900; i++) { g.strokeStyle = rnd() > 0.5 ? 'rgba(0,0,0,' + rnd() * 0.12 + ')' : 'rgba(255,235,210,' + rnd() * 0.05 + ')'; g.lineWidth = 0.6 + rnd() * 2.4; const y = rnd() * h, k = rnd() * 9; g.beginPath(); for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x / 260 + k) * k); g.stroke() }
})
add(new T.BoxGeometry(2.6, 0.04, 1.35), mat('#ffffff', 0.36, 0, { map: wood }), 0, -0.02, 0.1)
add(new T.PlaneGeometry(9, 6), mat(o.wall, 0.95), 0, 1, -0.62)
add(new T.PlaneGeometry(9, 9), mat('#17151a', 0.9), 0, -0.75, 0, [-Math.PI / 2, 0, 0])

const glass = draw(1024, 1024, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h)
  const tones = { city: ['#070b1c', '#101a3a', '#2a2a55'], dusk: ['#182848', '#5a5f96', '#f0956a'], day: ['#9fc8ee', '#cfe4f5', '#f6f3ea'] }[o.window]
  tones.forEach((c, i) => sky.addColorStop(i / 2, c)); g.fillStyle = sky; g.fillRect(0, 0, w, h)
  g.filter = 'blur(3px)'
  if (o.window !== 'day') for (let i = 0; i < 22; i++) { const x = rnd() * w, b = 60 + rnd() * 90, t = h * (0.3 + rnd() * 0.45); g.fillStyle = 'rgba(8,10,22,0.75)'; g.fillRect(x, t, b, h) }
  const hues = ['#ffd08a', '#ffb45c', '#fff1d0', '#8fc0ff', '#ff8f7a', '#c9a6ff']
  if (o.window !== 'day') for (let i = 0; i < 230; i++) { g.globalAlpha = 0.25 + rnd() * 0.65; g.fillStyle = hues[Math.floor(rnd() * hues.length)]; g.beginPath(); g.arc(rnd() * w, h * (0.38 + rnd() * 0.6), 4 + rnd() * 11, 0, 7); g.fill() }
  else for (let i = 0; i < 40; i++) { g.globalAlpha = 0.35; g.fillStyle = i % 2 ? '#8fb58a' : '#a9c79a'; g.beginPath(); g.arc(rnd() * w, h * (0.72 + rnd() * 0.3), 40 + rnd() * 70, 0, 7); g.fill() }
})
const side = o.flip ? -1 : 1
const power = { city: 1.5, dusk: 1.9, day: 1.5 }[o.window]
const wx = side * -0.3
add(new T.PlaneGeometry(0.86, 0.98), lit(0, power, glass), wx, 0.98, -0.612)
const frame = mat(o.window === 'day' ? '#f7f5f0' : '#15161c', 0.5)
for (const [w, h, x, y] of [[0.92, 0.035, 0, 0.5], [0.92, 0.035, 0, -0.5], [0.035, 1.03, -0.445, 0], [0.035, 1.03, 0.445, 0], [0.02, 1, 0, 0]]) add(box(w, h, 0.05), frame, wx + x, 0.98 + y, -0.6)

const W = ${SCREEN.width}, H = W / o.aspect, Y = ${SCREEN.middle}
const shell = mat('#0d0e11', 0.35, 0.3)
add(box(W + 0.022, H + 0.022, 0.028, 0.006, 3), shell, 0, Y, -0.0155)
const shown = o.picture ? await new T.TextureLoader().loadAsync('/picture') : null
if (shown) shown.colorSpace = T.SRGBColorSpace
add(new T.PlaneGeometry(W, H), lit(o.led, 1.35, shown), 0, Y, 0.0006)
add(box(0.06, Y, 0.03, 0.006), mat('#2a2c31', 0.35, 0.8), 0, Y / 2, -0.06)
add(box(0.27, 0.012, 0.19, 0.005), mat('#2a2c31', 0.35, 0.8), 0, 0.007, -0.03)

const pad = mat(o.window === 'day' ? '#8c9098' : '#141519', 0.95)
add(box(0.78, 0.004, 0.3, 0.002), pad, 0.03, 0.002, 0.36)
const board = mat(o.window === 'day' ? '#dcdad5' : '#1c1d22', 0.5, 0.2)
add(box(0.36, 0.02, 0.135, 0.006), board, -0.07, 0.014, 0.35)
const caps = [mat(o.window === 'day' ? '#f7f5f1' : '#2b2d35', 0.55), mat(o.led, 0.55)]
for (let r = 0; r < 5; r++) for (let c = 0, x = -0.24; x < 0.098; c++) {
  const wide = r === 4 && c === 3 ? 0.115 : (c === 0 ? 0.021 + r * 0.004 : 0.021)
  if (x + wide > 0.106) break
  add(box(wide, 0.012, 0.0205, 0.003), caps[(r === 0 && c === 0) || (r === 2 && x + wide > 0.08) ? 1 : 0], x + wide / 2, 0.03, 0.3 + r * 0.0245)
  x += wide + 0.0028
}
const mouse = add(new T.SphereGeometry(0.034, 40, 24), caps[0], 0.24, 0.012, 0.36); mouse.scale.set(0.9, 0.62, 1.6)

const lx = side * 0.49
add(new T.CylinderGeometry(0.05, 0.055, 0.012, 48), mat('#1d1e22', 0.4, 0.6), lx, 0.006, -0.28)
add(new T.CylinderGeometry(0.006, 0.006, 0.42, 20), mat('#b08a55', 0.3, 0.9), lx, 0.21, -0.28)
add(new T.CylinderGeometry(0.055, 0.09, 0.12, 48, 1, true), mat('#f3e3c8', 0.9, 0, { side: T.DoubleSide, emissive: o.lamp, emissiveIntensity: 1.1 * o.level }), lx, 0.45, -0.28)
add(new T.SphereGeometry(0.026, 24, 16), lit(o.lamp, 6 * o.level), lx, 0.44, -0.28)

const px = side * -0.5
add(new T.CylinderGeometry(0.062, 0.046, 0.11, 48), mat('#d9d2c6', 0.8), px, 0.055, -0.2)
const leaf = new T.PlaneGeometry(0.05, 0.3, 4, 14)
const pos = leaf.attributes.position
for (let i = 0; i < pos.count; i++) { const v = (pos.getY(i) + 0.15) / 0.3, u = pos.getX(i) / 0.025; pos.setXYZ(i, u * 0.025 * Math.sin(Math.PI * Math.min(1, v * 0.96 + 0.04)) ** 0.7, v * 0.3 - 0.1 * v * v, 0.17 * v * v + Math.abs(u) * 0.008) }
leaf.computeVertexNormals()
const green = mat('#2f6b3f', 0.5, 0, { side: T.DoubleSide })
for (let i = 0; i < 17; i++) { const a = add(leaf, green, px, 0.1, -0.2, [0, i * 2.4, 0]); const k = 0.7 + rnd() * 0.6; a.scale.set(k, k * (0.8 + rnd() * 0.5), 0.5 + rnd() * 0.8) }

const mx = side * 0.37
const mug = mat(o.led, 0.35)
add(new T.CylinderGeometry(0.036, 0.034, 0.085, 48, 1, true), mat(mug.color, 0.35, 0, { side: T.DoubleSide }), mx, 0.043, 0.17)
add(new T.CircleGeometry(0.034, 40), mat('#1a0d06', 0.15), mx, 0.07, 0.17, [-Math.PI / 2, 0, 0])
add(new T.TorusGeometry(0.022, 0.006, 16, 36), mug, mx + 0.044, 0.045, 0.17)
for (let i = 0; i < 3; i++) add(box(0.2 - i * 0.015, 0.024, 0.14, 0.002), mat(['#6b4a8a', '#c9bfae', '#2d4a66'][i], 0.8), side * -0.36, 0.012 + i * 0.0245, 0.1, [0, 0.1 - i * 0.12, 0])

const area = (color, power, w, h, x, y, z, to) => { const a = new T.RectAreaLight(color, power, w, h); a.position.set(x, y, z); a.lookAt(...to); scene.add(a) }
const lampLight = new T.PointLight(o.lamp, 2.2 * o.level); lampLight.position.set(lx, 0.4, -0.2); scene.add(lampLight)
area(o.led, 9 * o.level, W * 0.9, H * 0.7, 0, Y, -0.04, [0, Y, -1])
area(o.glow || o.led, 3.2, W, H, 0, Y, 0.004, [0, Y, 1])
if (o.window === 'day') { area('#eaf2ff', 5, 1.6, 1.6, side * -2.1, 1.7, 0.9, [0, 0.2, 0]); area('#fff4e4', 1.6, 3, 2, 0, 2.6, 1.6, [0, 0, 0]) }
else area(o.led, 1.1, 2.4, 1.4, side * -1.2, 2, 1.8, [0, 0, 0])
const cam = new T.PerspectiveCamera(2 * Math.atan(${SCREEN.tall / 2 / SCREEN.away}) * 180 / Math.PI, o.w / o.h, 0.05, 30)
cam.position.set(0, ${SCREEN.above}, ${SCREEN.away})
cam.setViewOffset(o.w, o.h, 0, o.h * ${((SCREEN.above - SCREEN.eye) / SCREEN.tall).toFixed(5)}, o.w, o.h); cam.updateMatrixWorld()
const gl = new T.WebGLRenderer({ preserveDrawingBuffer: true })
gl.setPixelRatio(1); gl.setSize(o.w, o.h); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = o.light
document.body.append(gl.domElement)
const pt = new WebGLPathTracer(gl)
pt.bounces = 5; pt.filterGlossyFactor = 0.6; pt.tiles.set(2, 3); pt.renderToCanvas = true; pt.dynamicLowRes = false; pt.renderDelay = 0; pt.fadeDuration = 0; pt.minSamples = 1
pt.setScene(scene, cam)
window.go = async (ms) => { const end = performance.now() + ms; while (performance.now() < end && pt.samples < o.samples) { pt.renderSample(); await new Promise((r) => setTimeout(r)) } return pt.samples }
window.shot = () => gl.domElement.toDataURL('image/png')
window.ready = true
</script>`

async function main() {
  const [out, look = 'night', ...rest] = process.argv.slice(2)
  if (!out || !LOOKS[look]) {
    console.log(`node room.mjs <out.png> <${Object.keys(LOOKS).join(' | ')}> [picture=screen.png led=#hex lamp=#hex wall=#hex desk=#hex seed=1 flip=1 light=1 samples=700]\nRun "npm install three@0.170 three-mesh-bvh@0.7.8 three-gpu-pathtracer@0.0.23" next to hyperframes first.`)
    process.exit(1)
  }
  const given = Object.fromEntries(rest.map((r) => [r.slice(0, r.indexOf('=')), r.slice(r.indexOf('=') + 1)]))
  const o = { light: 1, ...LOOKS[look], seed: 1, samples: 700, w: 1620, h: 2880, aspect: 16 / 9, ...given }
  for (const k of ['seed', 'light', 'samples', 'w', 'h', 'aspect']) o[k] = Number(o[k])
  const need = createRequire(join(resolve('.'), 'x.js'))
  const packs = need.resolve.paths('x').find((d) => existsSync(join(d, 'three-gpu-pathtracer')))
  if (!packs) throw new Error('three-gpu-pathtracer is not installed here. Run "npm install three@0.170 three-mesh-bvh@0.7.8 three-gpu-pathtracer@0.0.23".')
  const drive = need.resolve.paths('x').find((d) => existsSync(join(d, 'puppeteer-core')))
  if (!drive) throw new Error('puppeteer-core was not found. Run this in the folder where hyperframes is installed.')
  const { default: puppeteer } = await import(pathToFileURL(join(drive, 'puppeteer-core/lib/puppeteer/puppeteer-core.js')))
  const types = { '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' }
  const server = createServer((q, r) => {
    const url = q.url.split('?')[0]
    if (url === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end(PAGE(o))
    const file = url === '/picture' && o.picture ? resolve(o.picture) : join(packs, url)
    if (!existsSync(file) || file.includes('..')) return r.writeHead(404).end()
    r.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }).end(readFileSync(file))
  }).listen(0, '127.0.0.1')
  await new Promise((r) => server.once('listening', r))
  const browser = await puppeteer.launch({ executablePath: chrome(), args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb'].slice(process.platform === 'win32' ? 0 : 1), defaultViewport: { width: o.w, height: o.h }, protocolTimeout: 600000 })
  try {
    const page = await browser.newPage()
    page.on('pageerror', (e) => console.log(e.message.slice(0, 400)))
    page.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 400)))
    await page.goto(`http://127.0.0.1:${server.address().port}/`)
    await page.waitForFunction('window.ready', { timeout: 40000 })
    let done = 0
    for (let i = 0; i < 90 && done < o.samples; i++) done = await page.evaluate('go(4000)')
    const grainy = Buffer.from((await page.evaluate('shot()')).split(',')[1], 'base64')
    const clean = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', '-', '-vf', 'median=radius=1,nlmeans=s=5:p=5:r=11', out], { input: grainy })
    if (clean.status !== 0) {
      writeFileSync(out, grainy)
      console.log('NOTE ffmpeg could not clean the picture, so it has some grain.')
    }
    const b = screenBox(o.aspect)
    console.log(`${resolve(out)}\n${Math.round(done)} samples, screen at x ${Math.round(b.x)}, y ${Math.round(b.y)}, ${Math.round(b.w)} by ${Math.round(b.h)}`)
  } finally {
    await browser.close()
    server.close()
  }
}

function chrome() {
  if (process.env.CHROME) return process.env.CHROME
  const root = join(homedir(), '.cache', 'hyperframes', 'chrome')
  const find = (d, deep = 0) => {
    for (const e of existsSync(d) && deep < 5 ? readdirSync(d, { withFileTypes: true }) : []) {
      const p = join(d, e.name)
      if (e.isDirectory()) { const f = find(p, deep + 1); if (f) return f } else if (/^chrome-headless-shell(\.exe)?$/.test(e.name)) return p
    }
  }
  const p = find(root)
  if (!p) throw new Error('No Chrome found. Set CHROME to the path of a Chrome or Chromium.')
  return p
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 'room.mjs')) await main()
