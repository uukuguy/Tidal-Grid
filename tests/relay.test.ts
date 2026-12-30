import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CreateSchema, courses, generate } from '../engine/scenario'
import { Episode } from '../engine/episode'
import { mission } from '../engine/mission'
import { listing } from '../engine/runtime'
import { recordShift, playShift } from '../engine/portable'
import { relayCourse, relayPlan, relayStop, type Relay } from '../engine/relay'
import { watch } from '../engine/watch'
import { tiers } from '../engine/difficulty'

const options = (relay?: Relay) =>
  CreateSchema.parse({ model: 'harbor', course: 'load', tier: 'standard', relay })
const query = (e: Episode) => mission(e)!.relay!
const play = (side?: Relay) => Episode.reset(options(side))
function gain(e: Episode, t: number, mw: number) {
  if (e.s.t < t) e.advance(t - e.s.t)
  const r = e.command({
    id: crypto.randomUUID(),
    version: e.s.v,
    intent: { kind: 'generator', target: 'G2', mw: 268 + mw },
    ticket: '',
    reason: '',
  })
  assert.equal(r.status, 'pending', r.message)
}
function summary(e: Episode) {
  return listing({ ep: e, owner: 'local', saved: 0, reviews: [] })
}
test('Only standalone regional evening peak practice can opt in. The bands stay disjoint, above the original commitment, on every difficulty', () => {
  assert.equal(courses.filter((c) => relayCourse(c.id)).length, 8)
  for (const c of courses.filter((c) => relayCourse(c.id)))
    for (const tier of tiers) {
      const e = Episode.reset(CreateSchema.parse({ model: c.model, course: c.id, relay: 'early', tier }))
      const r = query(e)
      assert.equal(r.hold, { guided: 10, standard: 15, expert: 20 }[tier])
      const [high, low] = r.windows
      assert.ok(high.low > low.high)
      assert.equal(high.high - high.low, { guided: 10, standard: 8, expert: 6 }[tier])
      const d = relayPlan('late', low.low + (low.high - low.low) / 2 - 6, tier)
      assert.equal(d.windows[0].low, low.low)
      assert.equal(d.windows[1].high, high.high)
    }
  const valid = options('early')
  for (const forged of [
    { mode: 'exam' as const },
    { model: 'union' },
    { clock: 'watch-1' as const },
    { intro: 'first-watch-1' as const },
    { course: 'outage', model: 'lab' },
  ])
    assert.throws(() => generate({ ...valid, ...forged }))
  assert.throws(() => generate(valid, { latency: 1 }))
  assert.equal(CreateSchema.safeParse({ ...valid, relay: 'forged' }).success, false)
})
test('A steady single setpoint can clear the normal shift unchanged but cannot cover two different deliveries', () => {
  const idle = play('early')
  idle.advance(300)
  assert.equal(query(idle).count, 0)
  assert.equal(mission(idle)!.stars, 0)
  for (const mw of [32, 45]) {
    const untouched = play()
    const e = play('early')
    for (const a of [untouched, e]) {
      gain(a, 65, mw)
      a.advance(235)
    }
    assert.equal(mission(e)!.stars, 3)
    assert.equal(mission(untouched)!.stars, 3)
    assert.deepEqual(mission(untouched)!.dutyRisk, mission(e)!.dutyRisk)
    assert.ok(!('relay' in mission(untouched)!))
    assert.ok(!('relay' in summary(untouched)))
    assert.equal(query(e).count, 1)
    assert.equal(query(e).earned, false)
    assert.equal(query(e).windows[mw === 32 ? 0 : 1].status, 'missed')
    assert.equal(summary(e).relay?.earned, false)
  }
})
test('Verification is a continuous, measured hold. Pausing cannot farm time. A telemetry gap breaks the streak and leaves a retry in the same window', () => {
  const e = play('early')
  gain(e, 65, 45)
  e.advance(60)
  const v = e.s.v
  assert.equal(query(e).windows[0].held, 5)
  for (let i = 0; i < 3; i++) {
    e.setClock(true, 30)
    e.setClock(false)
  }
  assert.equal(query(e).windows[0].held, 5)
  assert.equal(relayStop(query(e)), 10)
  e.inject({ at: 127, type: 'telemetry', target: 'B2' })
  e.inject({ at: 129, type: 'restoreTelemetry', target: 'B2' })
  e.advance(3)
  assert.equal(query(e).windows[0].held, 0)
  assert.equal(query(e).available, false)
  assert.equal(query(e).block, 'meter')
  assert.equal(query(e).windows[0].interrupted?.reason, 'meter')
  e.advance(7)
  assert.equal(query(e).count, 0)
  e.advance(9)
  assert.equal(query(e).block, 'overload')
  assert.equal(query(e).windows[0].interrupted?.reason, 'overload')
  assert.equal(query(e).count, 0)
  e.advance(30)
  e.advance(31)
  assert.equal(query(e).windows[0].seal?.t, 200)
  const past = mission(e, v)!.relay!
  assert.equal(past.count, 0)
  assert.equal(past.windows[0].best, 5)
  assert.equal(past.windows[0].seal, undefined)
})
test('Watch stops at both openings and each confirmation. Medals require a clean automatic handover and survive replay of inputs', () => {
  const e = play('early')
  const skipTo = (t: number) => {
    for (let n = 0; e.s.t < t && n < 40; n++) watch(e)
    assert.equal(e.s.t, t)
  }
  gain(e, 65, 45)
  skipTo(120)
  skipTo(135)
  assert.equal(query(e).count, 1)
  const anchor = e.s.v
  gain(e, 135, 30)
  skipTo(220)
  skipTo(235)
  assert.equal(query(e).count, 2)
  assert.equal(query(e).earned, false)
  assert.equal(summary(e).relay?.earned, false)
  const early = e.restore(e.s.v)
  early.finish()
  assert.equal(query(early).earned, false)
  skipTo(300)
  assert.equal(query(e).earned, true)
  assert.equal(mission(e, e.s.v, true)!.relay?.earned, false)
  assert.deepEqual(summary(e).relay, { side: 'early', earned: true })
  const imported = playShift(recordShift(e.archive(), new Date().toISOString()))
  assert.deepEqual(query(imported), query(e))
  const retry = imported.restore(anchor)
  assert.equal(query(retry).count, 1)
  assert.equal(query(retry).earned, false)
  retry.advance(165)
  assert.equal(query(retry).count, 1)
  assert.equal(query(imported).count, 2)
})
test('Same inputs, opposite crest order. One run gets a medal, the other still has three stars', () => {
  for (const side of ['early', 'late'] as const) {
    const e = play(side)
    gain(e, 65, 30)
    gain(e, 208, 45)
    e.advance(92)
    assert.equal(mission(e)!.stars, 3)
    assert.equal(query(e).earned, side === 'late')
  }
})
