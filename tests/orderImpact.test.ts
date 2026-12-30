import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Episode } from '../engine/episode'
import { CreateSchema, generate } from '../engine/scenario'
import type { Intent } from '../engine/commands'
import { lastOrder, compareRuns, orderImpact, followOrder } from '../engine/orderImpact'

const options = CreateSchema.parse({ model: 'lab', course: 'outage' })
const sample = () => Episode.reset(options)
const tie: Intent = { kind: 'switch', target: 'L58:T', closed: true }
const gen: Intent = { kind: 'generator', target: 'G2', mw: 230 }
const issue = (e: Episode, intent: Intent) =>
  e.command({ version: e.s.v, id: crypto.randomUUID(), intent, reason: '', ticket: '' })
const read = (e: Episode) => {
  const v = orderImpact(e)
  assert.ok(v)
  return v
}

test('Historical hold uses the same seconds as real play, keeps the outage and does not mutate the tape', () => {
  const e = sample()
  e.advance(45)
  assert.equal(lastOrder(e), undefined)
  const from = e.s.v
  issue(e, tie)
  assert.equal(lastOrder(e)?.before, from)
  assert.equal(lastOrder(e)?.status, 'pending')
  assert.deepEqual(read(e).actual, read(e).reference)
  followOrder(e)
  assert.equal(e.s.t, 47)
  assert.equal(lastOrder(e)?.status, 'executed')
  while (e.s.t < 75) followOrder(e)
  assert.throws(() => followOrder(e))
  const saved = structuredClone(e.archive())
  const view = read(e)
  assert.equal(view.t, 75)
  assert.equal(view.reference.peak?.toFixed(1), '115.9')
  assert.equal(view.actual.peak?.toFixed(1), '112.2')
  assert.equal(view.actual.hotSeconds, 30)
  assert.equal(view.actual.safe, false)
  assert.deepEqual(e.archive(), saved)
  const reopened = new Episode(saved.scenario, saved.id, saved.frames)
  assert.deepEqual(read(reopened), view)
  e.advance(5)
  assert.deepEqual(read(e), view)
})
test('An earlier ramp, an ack and a rejected order are not misattributed to a later breaker', () => {
  const e = sample()
  e.advance(45)
  issue(e, gen)
  const base = e.restore(e.s.v)
  issue(e, tie)
  assert.equal(issue(e, tie).status, 'rejected')
  issue(e, { kind: 'ack', target: 'trip:L24' })
  e.advance(12)
  base.advance(2)
  base.advance(10)
  const v = read(e)
  assert.deepEqual(lastOrder(e)?.intent, tie)
  assert.equal(v.reference.reserve, base.current.m.summary.reserve)
  assert.equal(v.reference.peak, base.current.m.summary.peak)
  assert.equal(v.actual.reserve, base.current.m.summary.reserve)
  assert.notEqual(v.actual.peak, v.reference.peak)
})
test('Separate practice stays comparable until the last common measurement. Never borrow a later sample', () => {
  const e = sample()
  e.advance(45)
  const from = e.s.v
  issue(e, tie)
  e.advance(30)
  const original = JSON.stringify(e.archive())
  const retry = e.restore(from)
  assert.equal(lastOrder(retry), undefined)
  assert.equal(compareRuns(retry, e)?.t, 45)
  assert.equal(compareRuns(retry, sample()), undefined)
  issue(retry, gen)
  retry.advance(30)
  const duel = compareRuns(retry, e)!
  assert.equal(duel.t, 75)
  assert.equal(duel.actual.peak?.toFixed(1), '113.3')
  assert.equal(duel.reference.peak, read(e).actual.peak)
  assert.equal(JSON.stringify(e.archive()), original)
  assert.equal(read(retry).reference.peak, read(e).reference.peak)
})
test('A mixed outcome preserves the met goal as well as the cost in reserve and feeder stress', () => {
  const e = Episode.reset(CreateSchema.parse({ model: 'harbor', course: 'load', tier: 'guided' }))
  issue(e, { ...gen, mw: 310 })
  e.advance(30)
  const { actual, reference } = read(e)
  assert.equal(actual.met, 1)
  assert.equal(reference.met, 0)
  assert.equal(actual.reserve! - reference.reserve!, -42)
  assert.ok(actual.peak! > reference.peak!)
})
test('The operator sees only elapsed time. An injected past disturbance appears in both paths and a future injection in neither', () => {
  const e = sample()
  e.advance(40)
  issue(e, gen)
  e.advance(2)
  const early = read(e)
  e.inject({ at: 44, type: 'trip', target: 'L58', block: 'private-example' })
  assert.deepEqual(read(e), early)
  followOrder(e)
  assert.equal(e.s.t, 43)
  followOrder(e)
  assert.equal(e.s.t, 44)
  const v = read(e)
  const separate = sample()
  separate.advance(40)
  separate.advance(2)
  separate.inject({ at: 44, type: 'trip', target: 'L58', block: 'private-example' })
  separate.advance(1)
  separate.advance(1)
  assert.equal(v.reference.peak, separate.current.m.summary.peak)
  assert.ok(!JSON.stringify(v).includes('private-example'))
  assert.equal(v.t, 44)
  assert.equal(v.reference.trace.at(-1)?.t, 44)
})
test('Review cannot probe an exam, delayed telemetry or an interval with missing data', () => {
  for (const e of [
    Episode.reset({ ...options, mode: 'exam' }),
    new Episode(generate(options, { latency: 2 })),
  ]) {
    issue(e, gen)
    assert.equal(lastOrder(e), undefined)
    assert.equal(orderImpact(e), undefined)
    assert.throws(() => followOrder(e))
  }
  const e = sample()
  issue(e, gen)
  e.inject({ at: 4, type: 'telemetry', target: 'B2' })
  e.inject({ at: 8, type: 'restoreTelemetry', target: 'B2' })
  e.advance(6)
  assert.equal(orderImpact(e), undefined)
  e.advance(5)
  assert.equal(orderImpact(e), undefined)
})
