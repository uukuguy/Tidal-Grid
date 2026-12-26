import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Episode } from '../engine/episode'
import { CreateSchema, courses, generate } from '../engine/scenario'
import { recordShift, playShift } from '../engine/portable'
import { startOnWatch, hasWatch, watchHour } from '../engine/watchHours'
import { evaluate } from '../engine/evaluation'
import { observedEvent, skies } from '../web/src/watchScenes'
import hours from '../data/watch-hours.json'

const challenges = courses.filter((c) => c.challenge)
const now = '2026-12-26T01:02:03.000Z'
test('each field call and emergency has its own setting with a valid mission time', () => {
  const ids = challenges.map((c) => c.id).sort()
  assert.equal(ids.length, 18)
  assert.deepEqual(Object.keys(skies).sort(), ids)
  assert.deepEqual(Object.keys(hours).sort(), ids)
  assert.equal(new Set(Object.values(skies).map((s) => s.effect)).size, 18)
  for (const id of ids) {
    assert.ok(hasWatch(id))
    assert.match(watchHour(id), /^([01]\d|2[0-3]):[0-5]\d$/)
    assert.doesNotMatch(skies[id].name[1], /\p{Script=Han}/u)
  }
})
test('adding a clock changes neither physical inputs nor first events, and only new personal starts opt in', () => {
  for (const c of challenges) {
    const options = CreateSchema.parse({ model: c.model, course: c.id, seed: 1234 })
    const original = generate(options)
    const next = generate(startOnWatch(options))
    assert.equal(original.clockStart, undefined)
    assert.equal(next.opts.clock, 'watch-1')
    assert.ok(hasWatch(c.id))
    assert.equal(next.clockStart?.slice(11, 16), hours[c.id])
    for (const key of [
      'initial',
      'events',
      'rules',
      'training',
      'weather',
      'areaWeather',
      'curve',
      'rubric',
      'streams',
    ] as const)
      assert.deepEqual(next[key], original[key], c.id + ' ' + key)
    const exam = { ...options, mode: 'exam' as const }
    assert.equal(startOnWatch(exam).clock, undefined)
    assert.throws(() => generate({ ...exam, clock: 'watch-1' }))
  }
  const plain = CreateSchema.parse({ model: 'union', course: 'intertie' })
  assert.equal(startOnWatch(plain).clock, undefined)
  assert.throws(() => generate({ ...plain, clock: 'watch-1' }))
})
test('midnight crosses during the shift without shifting old saves, report, branch or imported tape', () => {
  const base = CreateSchema.parse({ model: 'metro', course: 'alert-metro', tier: 'guided', seed: 1 })
  const old = Episode.reset(base),
    next = Episode.reset(startOnWatch(base))
  for (const e of [old, next]) {
    assert.equal(observedEvent(e.observe()), undefined)
    e.advance(145)
    const stamp = e.observe().stamp
    const t = new Date(Date.parse(stamp) + 8 * 3600000 + 145000)
    assert.equal(t.toISOString().slice(11, 19), e === old ? '19:32:25' : '00:00:25')
    const json = JSON.parse(JSON.stringify(recordShift(e.archive(), now)))
    const loaded = playShift(json)
    assert.equal(loaded.observe().stamp, stamp)
    assert.equal(e.restore(e.s.v).observe().stamp, stamp)
    assert.deepEqual(loaded.history(), e.history())
  }
  // Solver wall time depends on host load, not on simulated chronology.
  const { elapsed: beforeMs, ...before } = old.observe().summary
  const { elapsed: afterMs, ...after } = next.observe().summary
  assert.ok(beforeMs >= 0 && afterMs >= 0)
  assert.deepEqual(before, after)
  assert.deepEqual(evaluate(next).scores, evaluate(old).scores)
  assert.equal(evaluate(next).clockStart, next.observe().stamp)
  assert.equal(evaluate(old).clockStart, undefined)
})
test('a signal only uses already displayed events and disappears from earlier frames', () => {
  const e = Episode.reset(
    startOnWatch(CreateSchema.parse({ model: 'flex', course: 'dispatch-flex', seed: 0 }))
  )
  const later = e.scenario.events.find((x) => x.at > 120 && x.target !== 'SYSTEM')!
  e.advance(30)
  const opening = e.observe()
  const a = observedEvent(opening)
  assert.equal(a?.kind, 'alarm')
  assert.notEqual(a?.target, later.target)
  const first = e.s.v
  e.advance(later.at - e.s.t)
  const b = observedEvent(e.observe())
  assert.equal(b?.at, later.at)
  assert.equal(b?.target, later.target)
  assert.deepEqual(observedEvent(e.observe(first)), a)
  assert.equal(observedEvent({ ...e.observe(), measuredAt: 0 }), undefined)
})
