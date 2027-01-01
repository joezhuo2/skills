import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, isAbsolute, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { screenBox } from './room.mjs'

const WIDE = 1080
const HIGH = 1920
const CARD = { x: 24, y: 440, w: 1032, h: 1290 }
const MIDDLE = 0.55
const THEME = { bg: '#0d1015', ink: '#ffffff', accent: '#7fd8ff', dim: '#9aa4b2', font: 'Inter', mono: 'JetBrains Mono' }

const n3 = (v) => Math.round(v * 1000) / 1000
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>')
const fit = (text, most, lines = 2, wide = 980) => {
  const longest = Math.max(...text.replace(/\*/g, '').split('\n').map((l) => l.length), 1)
  return Math.round(Math.min(most, wide / (longest * MIDDLE), 236 / Math.max(lines, text.split('\n').length)))
}

export function groups(words) {
  const clauses = [[]]
  for (const [i, w] of words.entries()) {
    clauses.at(-1).push(w)
    const next = words[i + 1]
    if (next && (w.end || /[.,?!:;]$/.test(w.w) || next.s - w.e > 0.5)) clauses.push([])
  }
  const size = (list) => list.map((w) => w.w).join(' ').length
  const parts = clauses.filter((c) => c.length).flatMap((c) => {
    for (let n = Math.max(1, Math.ceil(c.length / 3)); ; n++) {
      const cuts = Array.from({ length: n }, (_, k) => c.slice(Math.round((k * c.length) / n), Math.round(((k + 1) * c.length) / n)))
      if (n >= c.length || cuts.every((x) => size(x) <= 18)) return cuts
    }
  })
  return parts.map((list, i) => {
    const next = parts[i + 1]
    const last = list.at(-1)
    return { words: list, from: list[0].s, to: next && next[0].s - last.e < 0.35 ? next[0].s : n3(last.e + 0.2) }
  })
}

export function place(card, aspect, [, x, y, zoom]) {
  const w = Math.max(card.w, card.h * aspect) * zoom
  const h = w / aspect
  const hold = (v, low) => Math.min(0, Math.max(low, v))
  return { x: n3(hold(card.w / 2 - x * w, card.w - w)), y: n3(hold(card.h / 2 - y * h, card.h - h)), scale: Math.round(zoom * 1e6) / 1e6 }
}

export function moves(card, aspect, camera, len) {
  const out = []
  for (const [i, key] of camera.entries()) {
    const next = camera[i + 1]
    const until = next ? Math.max(key[0], next[0] - 0.7) : len
    const drift = [0, key[1], key[2], key[3] * (1 + 0.014 * (until - key[0]))]
    if (i === 0) out.push({ at: 0, set: place(card, aspect, key) })
    if (until - key[0] > 0.05) out.push({ at: key[0], len: until - key[0], to: place(card, aspect, drift), ease: 'none' })
    if (next) out.push({ at: until, len: next[0] - until, to: place(card, aspect, next), ease: 'power3.inOut' })
  }
  return out
}

export function frame(shot, aspect, room) {
  if (room && !shot.close) return screenBox(room.aspect)
  if (shot.full) return { x: 0, y: 0, w: WIDE, h: HIGH }
  const h = shot.fit ? Math.min(CARD.h, CARD.w / aspect) : CARD.h
  const w = aspect < 0.72 || shot.fit ? Math.min(CARD.w, h * aspect) : CARD.w
  return { x: Math.round((WIDE - w) / 2), y: Math.round(CARD.y + (CARD.h - h) * 0.4), w: Math.round(w), h: Math.round(h) }
}

export function slide(box, keys) {
  const to = (x) => n3((x - 1) * box.w)
  return keys.map(([at, x], i) => {
    const from = i ? keys[i - 1][0] : at
    return { at: from, len: n3(at - from), half: to(x), back: n3(-to(x)), edge: n3(x * box.w) }
  })
}

export function seams(spec) {
  const shots = [...spec.shots].sort((a, b) => a.at - b.at)
  const ends = [...shots.map((s) => s.at), spec.length]
  return shots.flatMap((s, i) => {
    const gap = n3(ends[i + 1] - (s.at + s.len))
    return Math.abs(gap) < 0.02 ? [] : [`FIX  shot ${i + 1} ends ${Math.abs(gap)} s ${gap > 0 ? 'before' : 'after'} ${i + 1 < shots.length ? 'the next one starts' : 'the video ends'}`]
  })
}

export const laps = (shot) => shot.lanes.map((l) => n3((shot.hold ?? 0.35) + l.value / (l.src ? shot.rate || 1 : Math.max(...shot.lanes.map((x) => x.value)) / (shot.len * 0.5))))

export function late(spec) {
  return spec.shots.flatMap((s, i) => (s.lanes ? laps(s).flatMap((t, j) => (t > s.len - 0.3 ? [`FIX  the clock of "${s.lanes[j].name}" in shot ${i + 1} needs ${t} s, the shot has ${s.len} s. Make it longer or raise "rate".`] : [])) : []))
}

export function pace(spec) {
  const out = []
  const cuts = spec.shots.flatMap((s) => [s.at, ...[...(s.camera || []), ...(s.split?.x || [])].filter((c) => c[0] > 0).map((c) => s.at + c[0])]).concat((spec.room?.camera || []).map((c) => c[0])).filter((t) => t > 0)
  const first = Math.min(...cuts, spec.length)
  if (first > 2) out.push(`NOTE the picture first changes at ${n3(first)} s. Many viewers leave before 3 s, so cut or move by 2 s.`)
  if (spec.length > 16 && !spec.shots.some((s) => s.lanes)) out.push(`NOTE ${spec.length} s is long. New accounts keep people for 3 to 5 s on average; 10 to 16 s works better.`)
  const end = spec.shots.find((s) => s.end?.comment)
  if (end && !(spec.ask?.at <= 7)) out.push('NOTE the request to comment only comes at the end, when most viewers are gone. Add "ask" at about 5 s.')
  return out
}

export function coverSpec(spec) {
  const c = spec.cover || {}
  const shot = { ...spec.shots[c.shot || 0], at: 0 }
  for (const k of ['end', 'label', 'keys', 'note']) delete shot[k]
  const text = c.text || spec.top?.[0]?.text
  if (!text) throw new Error('The cover needs "cover": {"text": "…"} or a line in "top".')
  const theme = { ...THEME, ...spec.theme }
  const css = `.text{left:160px;width:760px;top:436px;height:240px}.card{top:706px!important}.card.full{top:0!important}.scrim{background:linear-gradient(${theme.bg}f2 0,${theme.bg}d9 600px,${theme.bg}00 900px)}.race{left:150px;width:780px;bottom:440px}`
  if (spec.room) {
    const zoom = spec.room.camera?.[0] || [0, 0.5, 0.5, 1]
    return {
      id: 'cover', length: shot.len, theme: spec.theme, room: { ...spec.room, camera: [[0, ...zoom.slice(1)]] }, shots: [shot], look: [Math.min(c.at ?? 0.2, shot.len - 0.05)],
      top: [{ at: 0, len: shot.len, text, size: c.size || fit(text, 88, 2, 740) }], css: `${spec.css && !spec.css.endsWith('.css') ? spec.css : ''}.text{left:150px;width:780px;top:424px;height:196px}${c.css || ''}`,
    }
  }
  return {
    id: 'cover', length: shot.len, theme: spec.theme, shots: [shot], look: [Math.min(c.at ?? 0.2, shot.len - 0.05)],
    top: [{ at: 0, len: shot.len, text, size: c.size || fit(text, 128, 2, 740) }], css: `${spec.css && !spec.css.endsWith('.css') ? spec.css : ''}${css}${c.css || ''}`,
  }
}

function run(cmd, args, quiet = true) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: quiet ? 'pipe' : 'inherit' })
  if (r.error || r.status !== 0) throw new Error(`${basename(cmd)} failed: ${(r.stderr || r.error || '').toString().slice(-1500)}`)
  return (r.stdout || '') + (r.stderr || '')
}

function hyperframes(from) {
  for (let d = resolve(from); ; d = dirname(d)) {
    const p = join(d, 'node_modules', 'hyperframes')
    if (existsSync(p)) return p
    if (dirname(d) === d) throw new Error('hyperframes is not installed. Run "npm install hyperframes" in the work folder.')
  }
}

function size(file) {
  const [w, h] = run('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file]).trim().split(',').map(Number)
  return { w, h }
}

const still = (f) => /\.(png|jpe?g|webp)$/i.test(f)

function footage(shot, i, assets, path) {
  const file = path(shot.src)
  const full = size(file)
  const [cx, cy, cw, ch] = shot.crop || [0, 0, 1, 1]
  const even = (v) => Math.floor(v / 2) * 2
  const w = even(full.w * cw)
  const h = even(full.h * ch)
  const crop = `crop=${w}:${h}:${even(full.w * cx)}:${even(full.h * cy)}`
  if (still(file)) {
    run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', crop, '-frames:v', '1', join(assets, `shot${i}.png`)])
    return { name: `assets/shot${i}.png`, aspect: w / h, still: true }
  }
  const speed = shot.speed || 1
  const store = join(assets, '..', '..', 'cache')
  mkdirSync(store, { recursive: true })
  const mark = createHash('sha1').update(JSON.stringify([file, statSync(file).mtimeMs, shot.from, shot.len, speed, shot.crop])).digest('hex')
  const kept = join(store, `${mark}.mp4`)
  const name = `assets/shot${i}.mp4`
  const tint = "scale=w='min(iw,2160)':h=-2:out_color_matrix=bt709:out_range=tv"
  if (!existsSync(kept)) run('ffmpeg', ['-v', 'error', '-y', '-ss', String(shot.from || 0), '-t', String(shot.len * speed + 0.1), '-i', file, '-an', '-vf',
    `${crop},setpts=(PTS-STARTPTS)/${speed},fps=60,${tint},format=yuv420p,tpad=stop_mode=clone:stop_duration=${shot.len}`,
    '-t', String(shot.len), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-g', '30', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', kept])
  copyFileSync(kept, join(assets, `shot${i}.mp4`))
  return { name, aspect: w / h }
}

function build(dir, spec, words) {
  const comp = join(dir, 'build', 'comp')
  const assets = join(comp, 'assets')
  rmSync(comp, { recursive: true, force: true })
  mkdirSync(assets, { recursive: true })
  const path = (p) => (isAbsolute(p) ? p : join(dir, p))
  const theme = { ...THEME, ...spec.theme }
  const html = []
  const js = []
  const css = []
  const act = (kind, sel, at, vars) => js.push(`tl.${kind}(${JSON.stringify(sel)},${JSON.stringify(vars)},${n3(at)});`)
  const clip = (id, at, len, track, body, cls = '') => html.push(`<div id="${id}" class="clip ${cls}" data-start="${n3(at)}" data-duration="${n3(len)}" data-track-index="${track}">${body}</div>`)
  const pop = (sel, at, from = {}) => js.push(`tl.fromTo(${JSON.stringify(sel)},${JSON.stringify({ opacity: 0, scale: 0.82, y: 18, ...from })},{opacity:1,scale:1,y:0,duration:0.22,ease:"back.out(2)"},${n3(at)});`)

  if (theme.fontFile) {
    const name = `font${extname(theme.fontFile)}`
    copyFileSync(path(theme.fontFile), join(assets, name))
    css.push(`@font-face{font-family:"${theme.font}";src:url("assets/${name}");font-weight:100 900}`)
  }

  const set = []
  if (spec.room) {
    const name = `room${extname(spec.room.src)}`
    copyFileSync(path(spec.room.src), join(assets, name))
    set.push(`<img src="assets/${name}">`)
    for (const m of moves({ w: WIDE, h: HIGH }, WIDE / HIGH, spec.room.camera || [[0, 0.5, 0.5, 1]], spec.length)) {
      if (m.set) act('set', '#set', 0, m.set)
      else act('to', '#set', m.at, { ...m.to, duration: n3(m.len), ease: m.ease })
    }
  }

  spec.shots.forEach((shot, i) => {
    const media = shot.src ? footage(shot, i, assets, path) : null
    const box = frame(shot, media ? media.aspect : 0.8, spec.room)
    const onScreen = spec.room && !shot.close
    const flat = (onScreen || shot.split) && !shot.camera
    const old = shot.split ? footage({ ...shot.split, len: shot.len }, `${i}b`, assets, path) : null
    const base = media && Math.max(box.w, box.h * media.aspect)
    const hug = `width:${media ? n3(base) : box.w}px;height:${media ? n3(base / media.aspect) : box.h}px`
    const time = `data-start="${n3(shot.at)}" data-duration="${n3(shot.len)}" data-track-index="1"`
    const picture = (m, id) => (m.still ? `<img src="${m.name}">` : `<video id="${id}" src="${m.name}" muted playsinline ${time} data-media-start="0"></video>`)
    const inner = media && flat ? `<div class="flat">${picture(media, `v${i}`)}</div>` : media
      ? `<div class="cam" id="cam${i}" style="${hug}">${picture(media, `v${i}`)}</div>`
      : ''
    const extra = shot.html ? `<div class="own" id="own${i}">${existsSync(path(shot.html)) ? readFileSync(path(shot.html), 'utf8') : shot.html}</div>` : ''
    const swap = old ? `<div class="half" id="half${i}"><div class="flat" id="back${i}">${picture(old, `o${i}`)}</div></div><div class="edge" id="edge${i}"><i></i></div>` : ''
    const veil = onScreen ? '' : shot.end ? '<div class="veil"></div>' : shot.full ? '<div class="scrim"></div>' : ''
    ;(onScreen ? set : html).push(`<div class="layer" id="shot${i}">${spec.room && shot.close ? '<div class="dim"></div>' : ''}<div class="card${onScreen ? ' screen' : shot.full ? ' full' : ''}" id="card${i}" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px">${inner}${swap}${extra}${veil}</div></div>`)
    if (shot.at > 0) act('set', `#shot${i}`, shot.at, { visibility: 'visible' })
    if (shot.at + shot.len < spec.length - 0.01) act('set', `#shot${i}`, shot.at + shot.len, { visibility: 'hidden' })
    if (old) {
      for (const [k, m] of slide(box, shot.split.x || [[0, 0.5]]).entries()) {
        for (const [part, x] of [['half', m.half], ['back', m.back], ['edge', m.edge]]) act(k ? 'to' : 'set', `#${part}${i}`, shot.at + m.at, k ? { x, duration: m.len, ease: 'power2.inOut' } : { x })
      }
    }
    if (media && !flat) {
      for (const m of moves(box, media.aspect, shot.camera || [[0, 0.5, 0.5, 1]], shot.len)) {
        if (m.set) act('set', `#cam${i}`, shot.at, m.set)
        else act('to', `#cam${i}`, shot.at + m.at, { ...m.to, duration: n3(m.len), ease: m.ease })
      }
    }
    if (i > 0 && !shot.cut && !onScreen) js.push(`tl.fromTo("#card${i}",{scale:0.955,y:26},{scale:1,y:0,duration:0.26,ease:"power3.out"},${n3(shot.at)});`)
    if (shot.js) js.push(`(function(tl,at,len,root){${existsSync(path(shot.js)) ? readFileSync(path(shot.js), 'utf8') : shot.js}})(tl,${n3(shot.at)},${n3(shot.len)},document.getElementById("own${i}"));`)

    ;(shot.keys || []).forEach((k, j) => {
      const id = `keys${i}_${j}`
      const len = k.len || Math.min(1.5, shot.len - k.at)
      clip(id, shot.at + k.at, len, 3, `<div class="keys${shot.label ? ' left' : ''}" id="${id}in">${k.text.map((t) => `<kbd>${esc(t)}</kbd>`).join('')}</div>`)
      pop(`#${id}in`, shot.at + k.at, { y: 30 })
      js.push(`tl.to("#${id}in kbd",{y:9,boxShadow:"0 1px 0 #0008",duration:0.06,yoyo:true,repeat:1},${n3(shot.at + k.at + 0.24)});`)
    })
    if (shot.label) {
      clip(`label${i}`, shot.at, shot.len, 4, `<div class="label" id="label${i}in">${rich(shot.label)}</div>`)
      pop(`#label${i}in`, shot.at + 0.06, { y: 24 })
    }
    if (shot.race) race(shot, i)
    if (shot.lanes) lanes(shot, i)
    if (shot.table) table(shot, i)
    if (shot.note) clip(`note${i}`, shot.at, shot.len, 4, `<div class="note">${rich(shot.note)}</div>`)
    if (shot.end) {
      const e = shot.end
      let icon = ''
      if (e.icon) {
        const name = `icon${extname(e.icon)}`
        copyFileSync(path(e.icon), join(assets, name))
        icon = `<img class="icon" src="assets/${name}">`
      }
      clip(`end${i}`, shot.at, shot.len, 5, `<div class="end" id="end${i}in">${icon}<div class="name">${esc(e.name)}</div><div class="line">${rich(e.line || '')}</div>${e.comment ? `<div class="ask"><span>Comment</span> <b>${esc(e.comment)}</b></div><div class="after">${esc(e.after || "and I'll send you the link")}</div>` : `<div class="url" style="font-size:${Math.min(46, Math.round(800 / (e.url.length * 0.61)))}px">${esc(e.url)}</div>`}</div>`)
      js.push(`tl.fromTo("#end${i}in > *",{opacity:0,y:40},{opacity:1,y:0,duration:0.3,stagger:0.07,ease:"power3.out"},${n3(shot.at)});`)
    }
  })

  function mark(src, id) {
    if (!src) return ''
    const name = `${id}${extname(src)}`
    copyFileSync(path(src), join(assets, name))
    return `<img src="assets/${name}">`
  }

  function lanes(shot, i) {
    const box = frame(shot, 0.8)
    const rate = shot.rate || 1
    const hold = shot.hold ?? 0.35
    const filmed = shot.lanes.some((l) => l.src)
    const gap = 14
    if (shot.src) Object.assign(box, { x: box.x + 24, y: box.y + 24, w: box.w - 48, h: box.h - 48 })
    const high = Math.min(filmed ? 620 : 250, Math.floor((box.h - gap * (shot.lanes.length - 1)) / shot.lanes.length))
    const most = Math.max(...shot.lanes.map((l) => l.value))
    const ends = laps(shot)
    const rows = shot.lanes.map((l, j) => {
      const film = l.src ? footage({ ...l, from: Math.max(0, (l.from || 0) - hold * rate), speed: rate, len: shot.len }, `${i}l${j}`, assets, path) : null
      const time = `data-start="${n3(shot.at)}" data-duration="${n3(shot.len)}" data-track-index="1"`
      const back = film ? `<div class="flat">${film.still ? `<img src="${film.name}">` : `<video id="lv${i}_${j}" src="${film.name}" muted playsinline ${time} data-media-start="0"></video>`}</div>` : `<div class="fill" id="lf${i}_${j}"></div>`
      return `<div class="lane" style="top:${j * (high + gap)}px;height:${high}px">${back}<div class="tag">${mark(l.icon, `lane${i}_${j}`)}${esc(l.name)}</div><div class="clock" id="lc${i}_${j}"><span id="ln${i}_${j}"></span> <i>${esc(l.unit ?? 's')}</i></div>${l.badge ? `<div class="badge" id="lb${i}_${j}">${esc(l.badge)}</div>` : ''}</div>`
    })
    html.push(`<div class="layer" id="lanes${i}" style="${shot.at > 0 ? 'visibility:hidden' : 'visibility:visible'}"><div class="lanes${filmed ? '' : ' plain'}" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px">${rows.join('')}</div></div>`)
    if (shot.at > 0) act('set', `#lanes${i}`, shot.at, { visibility: 'visible' })
    if (shot.at + shot.len < spec.length - 0.01) act('set', `#lanes${i}`, shot.at + shot.len, { visibility: 'hidden' })
    act('set', `#card${i}`, shot.at, shot.src ? { filter: 'brightness(0.45)' } : { visibility: 'hidden' })
    shot.lanes.forEach((l, j) => {
      const digits = l.digits ?? 2
      const show = (v) => v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) + '\u200b'
      const len = ends[j] - hold
      const steps = Math.max(1, Math.round(len * 30))
      act('set', `#ln${i}_${j}`, shot.at, { textContent: show(0) })
      for (let k = 1; k <= steps; k++) act('set', `#ln${i}_${j}`, shot.at + hold + (len * k) / steps, { textContent: show((l.value * k) / steps) })
      if (!filmed) js.push(`tl.fromTo("#lf${i}_${j}",{scaleX:0},{scaleX:${n3(l.value / most)},duration:${n3(len)},ease:"none"},${n3(shot.at + hold)});`)
      act('set', `#lc${i}_${j}`, shot.at + ends[j], { backgroundColor: l.win ? theme.accent : theme.ink, color: theme.bg })
      js.push(`tl.fromTo("#lc${i}_${j}",{scale:1},{scale:1.12,duration:0.1,yoyo:true,repeat:1,transformOrigin:"100% 0%"},${n3(shot.at + ends[j])});`)
      if (l.badge) pop(`#lb${i}_${j}`, shot.at + ends[j] + 0.12, { y: 0 })
    })
  }

  function table(shot, i) {
    const t = shot.table
    const cells = t.head.length
    const rows = t.rows.map((r, j) => `<div class="tr">${`<div class="td who">${mark(r.icon, `row${i}_${j}`)}${esc(r.name)}</div>`}${r.cells.map((c) => `<div class="td${/^\*.*\*$/.test(c) ? ' best' : ''}">${esc(c.replace(/\*/g, ''))}</div>`).join('')}</div>`)
    act('set', `#card${i}`, shot.at, shot.src ? { filter: 'brightness(0.45)' } : { visibility: 'hidden' })
    clip(`table${i}`, shot.at, shot.len, 4, `<div class="table" id="table${i}in" style="--n:${cells}"><div class="tr th"><div></div>${t.head.map((h) => `<div class="td">${esc(h)}</div>`).join('')}</div>${rows.join('')}${t.ask ? `<div class="askrow">${rich(t.ask)}</div>` : ''}${t.small ? `<div class="small">${rich(t.small)}</div>` : ''}</div>`)
    js.push(`tl.fromTo("#table${i}in .tr:not(.th)",{opacity:0,x:-40},{opacity:1,x:0,duration:0.25,stagger:0.08,ease:"power3.out"},${n3(shot.at)});`)
    js.push(`tl.fromTo("#table${i}in .best",{scale:0.8},{scale:1,duration:0.25,stagger:0.12,ease:"back.out(3)"},${n3(shot.at + 0.5)});`)
    js.push(`tl.fromTo("#table${i}in",{scale:1},{scale:1.035,duration:${n3(shot.len)},ease:"none"},${n3(shot.at)});`)
  }

  function race(shot, i) {
    const most = Math.max(...shot.race.map((r) => r.value))
    const start = (r) => (i ? 0 : Math.min(r.value, most * 0.4))
    const whole = shot.len * 0.72
    const rows = shot.race.map((r, j) => `<div class="row ${j ? 'us' : ''}"><div class="who">${esc(r.label)}</div><div class="num"><span id="n${i}_${j}">0</span><i>${esc(r.unit)}</i></div><div class="bar"><div id="b${i}_${j}"></div></div></div>`)
    clip(`race${i}`, shot.at, shot.len, 4, `<div class="race" id="race${i}in">${rows.join('')}${shot.raceNote ? `<div class="small">${rich(shot.raceNote)}</div>` : ''}</div>`)
    if (i > 0) pop(`#race${i}in`, shot.at, { scale: 0.95 })
    shot.race.forEach((r, j) => {
      const from = start(r)
      const len = (whole * (r.value - from)) / (i ? most : most * 0.6)
      const steps = Math.max(1, Math.round(len * 30))
      const show = (v) => v.toLocaleString('en-US', { minimumFractionDigits: r.digits || 0, maximumFractionDigits: r.digits || 0 })
      for (let s = 0; s <= steps; s++) js.push(`tl.set("#n${i}_${j}",{textContent:"${show(from + ((r.value - from) * s) / steps)}"},${n3(shot.at + (len * s) / steps)});`)
      js.push(`tl.fromTo("#b${i}_${j}",{scaleX:${n3(from / most)}},{scaleX:${n3(r.value / most)},duration:${n3(len)},ease:"none"},${n3(shot.at)});`)
      js.push(`tl.fromTo("#n${i}_${j}",{scale:1},{scale:1.14,duration:0.09,yoyo:true,repeat:1,transformOrigin:"100% 60%"},${n3(shot.at + len)});`)
    })
  }

  if (spec.ask) {
    const last = spec.shots.find((s) => s.end)
    clip('ask', spec.ask.at, (last ? last.at : spec.length) - spec.ask.at, 5, `<div class="chip" id="askin"><span>Comment</span> <b>${esc(spec.ask.word)}</b> <span>${esc(spec.ask.after || 'for the link')}</span></div>`)
    pop('#askin', spec.ask.at, { y: 30 })
    css.push('.note{top:1462px}')
  }

  const heads = spec.top || []
  heads.forEach((h, i) => {
    clip(`top${i}`, h.at, h.len, 6, `<div class="text" id="top${i}in" style="font-size:${h.size || fit(h.text, 118)}px"><span>${rich(h.text)}</span></div>`)
    if (h.at > 0) pop(`#top${i}in`, h.at)
  })
  const names = spec.room ? spec.shots.filter((x) => x.end) : []
  const said = groups(words).filter((g) => !names.some((e) => g.from > e.at - 0.2 && g.from < e.at + e.len))
  for (const g of said) for (const e of names) if (g.from < e.at) g.to = Math.min(g.to, e.at)
  for (const g of said) for (const h of heads) if (g.from < h.at - 0.1) g.to = Math.min(g.to, h.at)
  said.filter((g) => !heads.some((h) => g.from < h.at + h.len - 0.05 && g.to > h.at + 0.05)).forEach((g, i) => {
    const text = g.words.map((w) => w.w).join(' ')
    clip(`cap${i}`, g.from, Math.max(0.1, g.to - g.from), 7, `<div class="text" id="cap${i}in" style="font-size:${fit(text, 104, 1)}px"><span>${g.words.map((w, j) => `<em id="w${i}_${j}">${esc(w.w)}</em>`).join(' ')}</span></div>`)
    js.push(`tl.fromTo("#cap${i}in",{scale:0.88,y:12},{scale:1,y:0,duration:0.14,ease:"back.out(2.2)"},${n3(g.from)});`)
    g.words.forEach((w, j) => {
      act('set', `#w${i}_${j}`, w.s, { color: theme.accent })
      if (j < g.words.length - 1) act('set', `#w${i}_${j}`, g.words[j + 1].s, { color: theme.ink })
    })
  })

  const page = `<!doctype html><html lang="en" data-resolution="portrait"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:${theme.bg}}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:${theme.bg};color:${theme.ink};font-family:"${theme.font}",sans-serif}
#glow{position:absolute;left:-300px;top:-420px;width:1680px;height:1500px;background:radial-gradient(closest-side,${theme.accent}3d,${theme.accent}00)}
#floor{position:absolute;left:-300px;top:1100px;width:1680px;height:1300px;background:radial-gradient(closest-side,${theme.accent}26,${theme.accent}00)}
.clip,.layer{position:absolute;inset:0}.layer:not(#shot0){visibility:hidden}
.card{position:absolute;overflow:hidden;border-radius:36px;background:#0006;box-shadow:0 0 0 2px #ffffff24,0 40px 90px #000a}
.card.full{border-radius:0;box-shadow:none}
.cam{position:absolute;left:0;top:0;transform-origin:0 0}.cam>*{position:absolute;inset:0;width:100%;height:100%;display:block}
.flat{position:absolute;inset:0}.flat>*{width:100%;height:100%;object-fit:cover;display:block}.half{position:absolute;inset:0;overflow:hidden}
.edge{position:absolute;left:-2px;top:0;width:4px;height:100%;background:#fff;box-shadow:0 0 18px #0009}.edge i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:#fff;box-shadow:0 4px 16px #0008}
.edge i::before,.edge i::after{content:"";position:absolute;top:16px;border:7px solid #0000}.edge i::before{left:3px;border-right-color:#222}.edge i::after{right:3px;border-left-color:#222}
.card.screen{border-radius:2px;box-shadow:none;background:#000}#set{position:absolute;inset:0;transform-origin:0 0}#set>img{position:absolute;width:100%;height:100%}.dim{position:absolute;inset:0;background:${theme.bg}cc}
.shade{position:absolute;inset:0;background:linear-gradient(${theme.bg}d9 0,${theme.bg}99 420px,${theme.bg}00 660px)}
.own{position:absolute;inset:0}.veil{position:absolute;inset:0;background:${theme.bg}db}
.scrim{position:absolute;inset:0;background:linear-gradient(${theme.bg}e6 0,${theme.bg}99 380px,${theme.bg}00 520px)}
.text{position:absolute;left:36px;width:1008px;top:176px;height:240px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;line-height:1.02;letter-spacing:-0.035em;text-wrap:balance}
.text b,.text em{font-weight:inherit;font-style:normal}.text b{color:${theme.accent}}.text em{display:inline-block}
.keys{position:absolute;left:0;width:1080px;top:1250px;display:flex;justify-content:center;gap:18px}
.keys.left{left:48px;width:auto;top:1226px}
kbd{display:block;min-width:132px;padding:26px 34px;border-radius:26px;text-align:center;font:800 62px "${theme.font}",sans-serif;color:#14171c;background:#fff;box-shadow:0 10px 0 #b9c0cb,0 26px 60px #000c}
.label{position:absolute;left:48px;top:1392px;max-width:884px;padding:20px 32px;border-radius:24px;font-size:58px;font-weight:800;letter-spacing:-0.03em;line-height:1.1;background:${theme.ink};color:${theme.bg};box-shadow:0 20px 60px #000b;transform-origin:0 100%}
.note{position:absolute;left:48px;width:880px;top:1514px;font-size:27px;font-weight:600;line-height:1.35;color:${theme.ink};text-shadow:0 2px 8px #000}
.race{position:absolute;left:48px;width:884px;bottom:400px;padding:36px 40px;border-radius:32px;background:${theme.bg}f2;box-shadow:0 0 0 2px #ffffff24,0 30px 80px #000c}
.row{display:grid;grid-template-columns:1fr auto;align-items:end;row-gap:14px}.row+.row{margin-top:30px}
.who{font-size:50px;font-weight:700;letter-spacing:-0.02em;padding-bottom:12px}.num{font-size:122px;font-weight:800;line-height:1;letter-spacing:-0.045em;font-variant-numeric:tabular-nums}
.num span{display:inline-block}.num i{font-style:normal;font-size:46px;margin-left:12px;letter-spacing:0;color:${theme.dim}}.us .num span{color:${theme.accent}}
.bar{grid-column:1/3;height:20px;border-radius:10px;background:#ffffff1c;overflow:hidden}.bar div{height:20px;border-radius:10px;background:#ff6b57;transform-origin:0 50%}.us .bar div{background:${theme.accent}}
.lanes{position:absolute}.lane{position:absolute;left:0;width:100%;overflow:hidden;border-radius:30px;background:#0009;box-shadow:0 0 0 2px #ffffff24}.lane .flat>*{object-position:0 0}
.tag,.clock,.badge{position:absolute;display:flex;align-items:center;gap:16px;border-radius:20px;font-weight:800;letter-spacing:-0.02em;box-shadow:0 10px 30px #0009}
.tag{left:20px;bottom:20px;padding:12px 26px 12px 14px;font-size:44px;background:${theme.bg}f0}.tag img{width:58px;height:58px;object-fit:contain}
.clock{right:20px;top:20px;padding:10px 26px;font-size:72px;gap:10px;background:${theme.bg}f0;font-variant-numeric:tabular-nums;letter-spacing:-0.035em}.clock i{font-style:normal;font-size:40px}
.badge{right:20px;bottom:20px;padding:12px 24px;font-size:38px;background:${theme.accent};color:${theme.bg}}
.plain .lane{background:#16161ae0}.fill{position:absolute;inset:0;transform-origin:0 50%;background:${theme.accent}59}.plain .tag{top:0;bottom:0;margin:auto 0;height:86px;font-size:52px;background:none;box-shadow:none}.plain .clock{top:0;bottom:0;margin:auto 0;height:110px}
.table{position:absolute;left:40px;width:1000px;top:520px}.tr{display:grid;grid-template-columns:minmax(0,1.5fr) repeat(var(--n),minmax(0,1fr));column-gap:10px;align-items:center;border-radius:26px;padding:0 20px;min-height:150px;margin-bottom:14px;background:#1b1b20e6}.th{background:none;min-height:60px;margin-bottom:6px;color:${theme.dim}}
.td{font-size:44px;font-weight:750;text-align:center;letter-spacing:-0.03em;padding:12px 6px;border-radius:18px;font-variant-numeric:tabular-nums}.th .td{font-size:34px}.td.who{display:flex;align-items:center;gap:16px;text-align:left}.who img{width:64px;height:64px;object-fit:contain}.best{background:${theme.accent};color:${theme.bg}}
.askrow{margin-top:44px;text-align:center;font-size:76px;font-weight:800;letter-spacing:-0.04em;line-height:1.05}.table .small{text-align:center;width:max-content;max-width:100%;margin-left:auto;margin-right:auto;padding:10px 24px;border-radius:16px;background:${theme.bg}d9}.askrow b{color:${theme.accent}}
.small{margin-top:28px;font-size:25px;font-weight:500;line-height:1.35;color:${theme.dim}}
.end{position:absolute;left:48px;width:984px;top:560px;display:flex;flex-direction:column;align-items:center;text-align:center}
.icon{width:250px;height:250px;object-fit:contain}.name{font-size:170px;font-weight:800;letter-spacing:-0.05em;line-height:1.15}
.line{font-size:46px;font-weight:600;line-height:1.3;color:${theme.ink};max-width:860px}.line b{color:${theme.accent};font-weight:inherit}
.url{margin-top:44px;padding:26px 40px;border-radius:26px;font-family:"${theme.mono}",monospace;font-weight:700;background:${theme.accent};color:${theme.bg};white-space:nowrap}
.ask{margin-top:44px;padding:24px 28px 24px 44px;border-radius:32px;font-size:64px;font-weight:800;letter-spacing:-0.03em;background:${theme.ink};color:${theme.bg};display:flex;align-items:center;gap:22px;white-space:nowrap}
.ask b{padding:10px 30px;border-radius:20px;background:${theme.accent};color:${theme.bg}}.after{margin-top:26px;font-size:44px;font-weight:600}
.chip{position:absolute;left:48px;top:1520px;padding:14px 26px;border-radius:24px;font-size:42px;font-weight:750;letter-spacing:-0.02em;background:${theme.ink};color:${theme.bg};display:flex;align-items:center;gap:14px;white-space:nowrap;box-shadow:0 16px 50px #000c;transform-origin:0 100%}
.chip b{padding:6px 20px;border-radius:14px;background:${theme.accent};color:${theme.bg};font-weight:800}
${css.join('\n')}
${spec.room ? `.text{top:300px;height:270px}.end{top:176px}.icon{width:150px;height:150px}.name{font-size:120px}.line{font-size:42px}.ask{position:absolute;margin:0;top:1090px}.after{position:absolute;margin:0;top:1262px;text-shadow:0 2px 12px ${theme.bg}}.keys{top:1196px}.chip{top:1390px;left:0;right:0;margin:auto;width:max-content;font-size:50px;padding:20px 32px}.note{left:60px;width:960px;top:1520px!important;text-align:center}` : ''}
${spec.css ? (existsSync(path(spec.css)) ? readFileSync(path(spec.css), 'utf8') : spec.css) : ''}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="${spec.length}" data-width="1080" data-height="1920">
${spec.room ? `<div id="set">${set.join('\n')}</div><div class="shade"></div>` : '<div id="glow"></div><div id="floor"></div>'}
${html.join('\n')}
</div><script>
window.__timelines=window.__timelines||{};
const tl=gsap.timeline({paused:true});
${spec.room ? '' : `tl.fromTo("#glow",{x:-160},{x:160,duration:${spec.length / 2},ease:"sine.inOut",yoyo:true,repeat:1},0);`}
${js.join('\n')}
window.__timelines["main"]=tl;
</script></body></html>`
  writeFileSync(join(comp, 'index.html'), page)
  writeFileSync(join(comp, 'meta.json'), JSON.stringify({ id: 'main', name: spec.id || 'reel' }))
  return comp
}

function sounds(spec, dir, library) {
  const list = (spec.sounds || []).map((s) => ({ ...s }))
  spec.shots.forEach((s) => (s.keys || []).forEach((k) => list.push({ at: s.at + k.at + 0.24, name: 'key-press', volume: 0.7 })))
  return list.map((s) => {
    const own = isAbsolute(s.name) ? s.name : join(dir, s.name)
    const file = existsSync(own) ? own : join(library, `${s.name}.mp3`)
    if (!existsSync(file)) throw new Error(`No sound "${s.name}". Use a file or one of: ${readdirSync(library).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).join(', ')}`)
    return { file, at: s.at, volume: s.volume ?? 0.5 }
  })
}

function mix(dir, spec, library) {
  const work = join(dir, 'build')
  const ins = []
  const add = (f) => ins.push('-i', f) && ins.length / 2 - 1
  const parts = []
  const names = []
  const voice = existsSync(join(work, 'voice.wav')) && spec.voice ? add(join(work, 'voice.wav')) : null
  const song = spec.song ? (isAbsolute(spec.song) ? spec.song : join(dir, spec.song)) : join(work, 'music.wav')
  if (voice !== null) parts.push(`[${voice}]aresample=48000,aformat=channel_layouts=stereo,volume=1.9,asplit=2[vo][side]`) && names.push('[vo]')
  if (existsSync(song)) {
    const m = add(song)
    const base = `[${m}]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${spec.length},volume=${spec.musicVolume ?? (voice === null ? 0.8 : 0.42)}`
    parts.push(voice === null ? `${base}[mu]` : `${base}[bed];[bed][side]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=260[mu]`)
    names.push('[mu]')
  } else if (voice !== null) parts.push('[side]anullsink')
  for (const [i, s] of sounds(spec, dir, library).entries()) {
    parts.push(`[${add(s.file)}]aresample=48000,aformat=channel_layouts=stereo,volume=${s.volume},adelay=${Math.round(s.at * 1000)}:all=1[s${i}]`)
    names.push(`[s${i}]`)
  }
  if (!names.length) return null
  const raw = join(work, 'mix-raw.wav')
  run('ffmpeg', ['-v', 'error', '-y', ...ins, '-filter_complex', `${parts.join(';')};${names.join('')}amix=inputs=${names.length}:normalize=0:duration=longest,apad,atrim=0:${spec.length}[out]`, '-map', '[out]', '-c:a', 'pcm_f32le', raw])
  const text = run('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'alimiter=limit=0.7:level=false,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'])
  const got = JSON.parse(text.slice(text.lastIndexOf('{'), text.lastIndexOf('}') + 1))
  const out = join(work, 'mix.wav')
  run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `alimiter=limit=0.7:level=false,loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${got.input_i}:measured_TP=${got.input_tp}:measured_LRA=${got.input_lra}:measured_thresh=${got.input_thresh}:offset=${got.target_offset}:linear=true,aresample=48000`, out])
  return out
}

export function check(file, sheet) {
  const say = []
  const bad = (t) => say.push(`FIX  ${t}`)
  const info = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]))
  const v = info.streams.find((s) => s.codec_type === 'video')
  const a = info.streams.find((s) => s.codec_type === 'audio')
  const len = Number(info.format.duration)
  say.push(`${v.width}x${v.height}, ${v.r_frame_rate} fps, ${len.toFixed(1)} s, ${(info.format.size / 1e6).toFixed(1)} MB`)
  if (v.width !== WIDE || v.height !== HIGH) bad('the size must be 1080x1920')
  if (len > 60) bad('longer than 60 s')
  const seen = run('ffmpeg', ['-hide_banner', '-i', file, '-vf', 'crop=1080:1400:0:420,scale=270:-2,freezedetect=n=0.0008:d=1.3,blackdetect=d=0.05', '-an', '-f', 'null', '-'])
  for (const m of seen.matchAll(/freeze_start: ([\d.]+)[\s\S]*?freeze_duration: ([\d.]+)/g)) bad(`nothing moves for ${Number(m[2]).toFixed(1)} s from ${Number(m[1]).toFixed(1)} s`)
  for (const m of seen.matchAll(/black_start:([\d.]+)/g)) bad(`black picture at ${m[1]} s`)
  const first = run('ffmpeg', ['-hide_banner', '-i', file, '-vf', 'select=eq(n\\,0),crop=1080:1400:0:176,edgedetect,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-frames:v', '1', '-f', 'null', '-'])
  const detail = Number((first.match(/YAVG=([\d.]+)/) || [])[1] || 0)
  say.push(`first frame detail ${detail.toFixed(1)}`)
  if (detail < 3) bad('the first frame is nearly empty, it must already show the product and the hook')
  if (!a) bad('no sound')
  else {
    const loud = run('ffmpeg', ['-hide_banner', '-i', file, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'])
    const i = Number(loud.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/)?.[1])
    const p = Number(loud.match(/Peak:\s+(-?[\d.]+) dBFS(?![\s\S]*Peak:)/)?.[1])
    say.push(`loudness ${i} LUFS, peak ${p} dBTP`)
    if (i < -16.5 || i > -12.5) bad('loudness should be near -14 LUFS')
    if (p > -0.8) bad('the peak is too high, it can distort')
  }
  if (sheet) {
    const every = Math.max(0.5, len / 24)
    run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', `fps=1/${every},scale=270:-1,tile=8x3`, '-frames:v', '1', sheet])
    run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-frames:v', '1', sheet.replace('sheet', 'first')])
    say.push(`one picture every ${every.toFixed(2)} s: ${sheet}`)
  }
  return say
}

function main() {
  const [where, mode] = process.argv.slice(2)
  if (!where) {
    console.log('node reel.mjs <folder with reel.json> [--look | --sound | --cover]\nnode reel.mjs <video.mp4>')
    process.exit(1)
  }
  process.env.HYPERFRAMES_NO_TELEMETRY = '1'
  process.env.HYPERFRAMES_EXTRACT_CACHE_DIR ??= 'off'
  if (/\.mp4$/i.test(where)) return console.log(check(resolve(where), resolve(where).replace(/\.mp4$/i, '-sheet.jpg')).join('\n'))
  const dir = resolve(where)
  const spec = JSON.parse(readFileSync(join(dir, 'reel.json'), 'utf8'))
  const work = join(dir, 'build')
  mkdirSync(work, { recursive: true })
  const pack = hyperframes(dir)
  const cli = (args) => run(process.execPath, [join(pack, 'dist', 'cli.js'), ...args])
  if (mode === '--cover') {
    const plan = coverSpec(spec)
    const comp = build(dir, plan, [])
    const said = cli(['snapshot', comp, '--at', plan.look.join(',')])
    const sheet = said.match(/\S[^\n]*contact-sheet[-\d]*\.jpg/)?.[0]
    const one = sheet && readdirSync(dirname(sheet)).find((f) => /^frame-00.*\.png$/.test(f))
    if (!one) throw new Error(`No picture came out: ${said.slice(-400)}`)
    const to = join(dir, 'cover.jpg')
    run('ffmpeg', ['-v', 'error', '-y', '-i', join(dirname(sheet), one), '-q:v', '2', to])
    run('ffmpeg', ['-v', 'error', '-y', '-i', to, '-vf', 'crop=814:1083:133:419,scale=264:-1', join(work, 'cover-grid.jpg')])
    return console.log(`${to}\nin the profile grid: ${join(work, 'cover-grid.jpg')}`)
  }
  const timed = join(work, 'words.json')
  const words = spec.voice && existsSync(timed) ? JSON.parse(readFileSync(timed, 'utf8')) : []
  if (spec.voice && !words.length) throw new Error('The voice is not made yet. Run voice.py first.')
  const library = join(pack, 'dist', 'skills', 'media-use', 'audio', 'assets', 'sfx')
  const silent = join(work, 'silent.mp4')
  const out = join(dir, `${spec.id || 'reel'}.mp4`)
  const notes = [...seams(spec), ...late(spec), ...pace(spec)]
  if (mode === '--sound' && !existsSync(silent)) throw new Error('There is no picture yet. Run it once without --sound.')
  if (mode === '--sound' && words.length && statSync(timed).mtimeMs > statSync(silent).mtimeMs) notes.push('FIX  the voice is newer than the picture, so captions are at the old times. Render again without --sound.')
  if (mode !== '--sound') {
    const comp = build(dir, spec, words)
    if (mode === '--look') {
      const at = spec.look || [0, ...spec.shots.map((s) => s.at + s.len * 0.6)]
      const said = cli(['snapshot', comp, '--at', at.map(n3).join(',')])
      return console.log(`${notes.map((n) => `${n}\n`).join('')}Pictures at ${at.map(n3).join(', ')} s\n${(said.match(/\S[^\n]*contact-sheet[-\d]*\.jpg/g) || []).map((f, i) => {
        const to = join(work, `look${i || ''}.jpg`)
        copyFileSync(f, to)
        return `${to}\nsingle pictures: ${dirname(f)}`
      }).join('\n') || said}`)
    }
    cli(['render', comp, '-o', silent, '-f', '60', '--video-frame-format', 'png', '-q', 'delivery'])
  }
  const sound = mix(dir, spec, library)
  run('ffmpeg', ['-v', 'error', '-y', '-i', silent, ...(sound ? ['-i', sound, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k'] : []), ...(statSync(silent).size > 60e6 ? ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p'] : ['-c:v', 'copy']), '-t', String(spec.length), '-movflags', '+faststart', out])
  console.log([out, ...notes, ...check(out, join(work, 'sheet.jpg'))].join('\n'))
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    main()
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}
