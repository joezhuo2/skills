import assert from 'node:assert'
import { coverSpec, frame, groups, moves, pace, place, seams } from './skills/video-machine/reel.mjs'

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
console.log('ok')
