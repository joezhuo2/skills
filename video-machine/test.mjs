import assert from 'node:assert'
import { readFileSync } from 'node:fs'
import { coverSpec, frame, groups, moves, pace, place, seams, slide, laps, late } from './skills/video-machine/reel.mjs'
import { screenBox } from './skills/video-machine/room.mjs'

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const pkg = JSON.parse(read('package.json'))
assert.equal(JSON.parse(read('.claude-plugin/plugin.json')).version, pkg.version, 'plugin.json version matches package.json')
assert.equal(read('CHANGELOG.md').match(/^## \[(\d.+?)\]/m)[1], pkg.version, 'latest changelog release matches package.json')

const speech = (text, step = 0.3) => text.split(' ').map((w, i, all) => ({ w, s: i * step, e: (i + 1) * step, end: i === all.length - 1 }))
const text = (words) => groups(words).map((g) => g.words.map((w) => w.w).join(' '))

assert.deepEqual(text(speech('This is not VS Code.')), ['This is not', 'VS Code.'])
assert.deepEqual(text(speech('One two, three four.')), ['One two,', 'three four.'])
for (const line of ['With one folder open, it takes over 1,200 megabytes of memory.', 'Extraordinarily complicated sentences nevertheless fit.', 'Go.']) {
  const got = groups(speech(line))
  assert.equal(got.flatMap((g) => g.words).length, line.split(' ').length)
  assert.ok(got.every((g) => g.words.length === 1 || g.words.map((w) => w.w).join(' ').length <= 18))
  assert.ok(got.every((g, i) => g.to > g.from && (!got[i + 1] || g.to <= got[i + 1].from + 0.001)))
}

for (const aspect of [0.56, 0.8, 1.78, 2.4]) {
  const card = frame({}, aspect)
  assert.ok(card.x >= 0 && card.y >= 0 && card.x + card.w <= 1080 && card.y + card.h <= 1920)
  const base = Math.max(card.w, card.h * aspect)
  const all = [place(card, aspect, [0, 0, 0, 1]), place(card, aspect, [0, 1, 1, 2]), ...moves(card, aspect, [[0, 0.1, 0.9, 1], [1, 0.9, 0.1, 1.8]], 3).map((m) => m.set || m.to)]
  for (const p of all) {
    assert.ok(p.x <= 0 && p.y <= 0, 'no gap on the left or the top')
    assert.ok(p.x + base * p.scale >= card.w - 0.1 && p.y + (base / aspect) * p.scale >= card.h - 0.1, 'no gap on the right or the bottom')
  }
}
const path = moves({ w: 100, h: 100 }, 1, [[0, 0.5, 0.5, 1], [2, 0.5, 0.5, 2]], 4)
assert.ok(path.slice(1).every((m, i) => i === 0 || m.at >= path[i].at + path[i].len - 0.001), 'moves do not overlap')

const cut = (...shots) => seams({ length: 5, shots: shots.map(([at, len]) => ({ at, len })) }).length
assert.equal(cut([0, 2.1], [2.1, 2.9]), 0)
assert.equal(cut([2.1, 2.9], [0, 2.1]), 0)
assert.equal(cut([0, 2], [2.5, 2.5]), 1)
assert.equal(cut([0, 3], [2, 2]), 2)

const slow = { length: 24, shots: [{ at: 0, len: 5 }, { at: 5, len: 19, end: { comment: 'X' } }] }
assert.equal(pace(slow).length, 3)
assert.deepEqual(pace({ length: 12, ask: { at: 5 }, shots: [{ at: 0, len: 5, camera: [[0, 0, 0, 1], [1.2, 0, 0, 2]] }, { at: 5, len: 7, end: { comment: 'X' } }] }), [])
const cover = coverSpec({ ...slow, cover: { shot: 1, text: 'Hi' }, voice: {}, ask: { at: 5 } })
assert.ok(cover.shots.length === 1 && cover.shots[0].at === 0 && !cover.shots[0].end && !cover.voice && !cover.ask)
assert.throws(() => coverSpec(slow))

const screen = screenBox()
assert.ok(screen.x > 0 && screen.x + screen.w < 1080 && Math.abs(screen.w / screen.h - 16 / 9) < 0.01)
assert.deepEqual(frame({}, 0.8, {}), screen)
assert.deepEqual(frame({ close: true }, 1.78, {}), frame({}, 1.78))
for (const [i, m] of slide({ w: 900 }, [[0, 0.3], [2, 0.9]]).entries()) {
  assert.equal(m.half + m.back, 0, 'the second picture stays still')
  assert.equal(m.half + 900, m.edge, 'the handle sits on the seam')
  assert.deepEqual([m.at, m.len], i ? [0, 2] : [0, 0])
}
assert.ok(!pace({ length: 9, shots: [{ at: 0, len: 9, split: { x: [[0, 0.3], [1.5, 0.9]] } }] }).some((n) => n.includes('first changes')))
const roomCover = coverSpec({ length: 9, room: { src: 'r.png', camera: [[0, 0.5, 0.45, 1.1], [3, 0.5, 0.5, 1]] }, top: [{ text: 'Hi' }], shots: [{ at: 0, len: 9 }] })
assert.deepEqual(roomCover.room, { src: 'r.png', camera: [[0, 0.5, 0.45, 1.1]] })
const test = { at: 0, len: 4, rate: 2, lanes: [{ name: 'a', src: 'a.mp4', value: 3 }, { name: 'b', src: 'b.mp4', value: 6 }] }
assert.deepEqual(laps(test), [1.85, 3.35])
assert.equal(late({ shots: [test] }).length, 0)
assert.equal(late({ shots: [{ ...test, rate: 1 }] }).length, 1)
assert.deepEqual(laps({ at: 0, len: 4, hold: 0, lanes: [{ value: 100 }, { value: 400 }] }), [0.5, 2])
console.log('ok')
