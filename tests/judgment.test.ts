import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courses, CreateSchema, generate } from '../engine/scenario'
import { demoGrid } from '../engine/model'
import { Episode } from '../engine/episode'
import { evaluate } from '../engine/evaluation'
import { mission } from '../engine/mission'
import { study } from '../engine/planning'
import { playShift, recordShift } from '../engine/portable'
import { reproduce } from '../server/reproduce'
import { dispatchDraw, contrastKey } from '../engine/dispatchDraw'
import { judgments } from '../engine/judgment'
import type { Intent } from '../engine/commands'
import type { Tier } from '../engine/difficulty'

function start(seed: number, tier: Tier = 'standard', model = 'flex') {
  const ep = Episode.reset(CreateSchema.parse({ model, course: 'dispatch-' + model, seed, tier }))
  ep.advance(30)
  return ep
}
function order(ep: Episode, intent: Intent) {
  const receipt = ep.command({
    intent,
    reason: '核对量测',
    ticket: 'J1',
    id: crypto.randomUUID(),
    version: ep.s.v,
  })
  assert.notEqual(receipt.status, 'rejected', receipt.message)
}
function ack(ep: Episode) {
  for (const alarm of ep.observe().alarms)
    if (alarm.acked === null && /^(derate|trip):/.test(alarm.id)) order(ep, { kind: 'ack', target: alarm.id })
}
function power(target: string, mw: number): Extract<Intent, { kind: 'generator' }> {
  return { kind: 'generator', target, mw }
}
function finish(ep: Episode) {
  ep.advance(ep.scenario.config.duration - ep.s.t)
  const m = evaluate(ep).mission!
  assert.equal(
    m.budget!.exposure,
    Object.values(m.dispatch!.causes).reduce((a, b) => a + b, 0)
  )
  assert.equal(
    m.budget!.exposure,
    m.dispatch!.shocks.reduce((a, b) => a + b.risk, 0)
  )
  return m
}

test('all nine desks have four distinct guided openings, eight standard combinations and private continuations', () => {
  const deck = courses.filter((c) => c.kind === '研判')
  assert.equal(deck.length, 9)
  assert.equal(new Set(deck.map((c) => c.model)).size, 9)
  assert.doesNotMatch(
    JSON.stringify(deck),
    /openings|turns|rubric|events|dispatch-turn|derate|seed|target|forecast/
  )
  assert.deepEqual(dispatchDraw(0), { opening: 0, turn: 0, swing: 0 })
  for (const { model } of judgments) {
    const grid = demoGrid(model, 'evening')
    for (const tier of ['guided', 'standard'] as const) {
      const cases = new Set<string>()
      for (const seed of [0, 1, 2, 3, 4, 6, 7, 8]) {
        const opts = CreateSchema.parse({ model, course: 'dispatch-' + model, seed, tier })
        const sc = generate(opts, {}, grid)
        assert.deepEqual(sc.authority.desks, model === 'union' ? ['N', 'A0'] : [model])
        cases.add(JSON.stringify(sc.events))
        assert.equal(
          sc.events.some((e) => e.block === 'dispatch-turn'),
          tier !== 'guided'
        )
      }
      assert.equal(cases.size, tier === 'guided' ? 4 : 8)
    }
  }
})

test('the same first alarm and MW do not predict the next one, even through a branch or A/B study', () => {
  const a = start(0),
    b = start(7)
  assert.deepEqual(mission(a), mission(b))
  assert.equal(mission(a)!.dispatch?.key, undefined)
  assert.equal(mission(a)!.followUp, undefined)
  for (const ep of [a, b]) {
    ack(ep)
    order(ep, power('G4', 230))
    ep.advance(105)
    assert.equal(mission(ep)!.dispatch!.shocks.length, 1)
    assert.equal(mission(ep)!.budget!.exposed, false)
  }
  const at = a.s.v
  const preview = (ep: Episode) => study(ep, { version: ep.s.v, steps: [power('G4', 225)] })
  assert.deepEqual(preview(a), preview(b))
  assert.equal(preview(a).dispatch!.inBand, true)
  assert.equal(preview(a).dispatch!.exposure, 0)
  const branch = a.restore(at)
  for (const ep of [a, b, branch]) {
    ep.advance(10)
    ack(ep)
  }
  assert.ok(mission(a)!.dispatch!.deviation! < -90)
  assert.ok(mission(b)!.dispatch!.deviation! > 35)
  assert.equal(mission(a)!.followUp!.confirmed, true)
  assert.deepEqual(mission(a, at), mission(b, at))
  assert.equal(mission(a, at)!.dispatch!.shocks.length, 1)
  // Identical orders on identical clocks. Both alarms are acknowledged.
  for (const ep of [a, b]) order(ep, power('G4', 123))
  assert.equal(finish(a).stars, 3)
  assert.ok(finish(b).stars < 3)
  order(branch, power('G4', 128))
  assert.equal(finish(branch).stars, 3)
  const restored = playShift(JSON.parse(JSON.stringify(recordShift(a.archive(), new Date().toISOString()))))
  assert.deepEqual(mission(restored), mission(a))
  assert.equal(mission(reproduce(b.archive()).ep)!.stars, mission(b)!.stars)
})

test('the first event can require opposite changes. Two different power allocations can pass', () => {
  const a = start(0, 'guided'),
    b = start(1, 'guided'),
    c = start(0, 'guided')
  assert.ok(mission(a)!.dispatch!.deviation! > 80)
  assert.ok(mission(b)!.dispatch!.deviation! < -50)
  for (const ep of [a, b, c]) ack(ep)
  order(a, power('G4', 230))
  order(b, power('G3', 158))
  order(c, power('G4', 191))
  order(c, power('G3', 158))
  assert.equal(finish(a).stars, 3)
  assert.equal(finish(c).stars, 3)
  assert.ok(finish(b).stars < 3)
})

test('a frozen study charges overlapping hazards only once and the real budget does not move', () => {
  const ep = start(0, 'standard', 'isles')
  const before = mission(ep)!
  const bad = study(ep, { version: ep.s.v, steps: [power('G1', 95)] })
  assert.equal(bad.dispatch?.exposure, 30)
  assert.equal(bad.end.unserved! > 0, true)
  assert.deepEqual(mission(ep), before)
  ep.advance(10)
  assert.equal(mission(ep)!.dispatch!.causes.supply, 10)
  assert.equal(mission(ep)!.budget!.exposure, 10)
})

test('change of shift keys honors a new opening or a matching opening with a different turn', () => {
  for (const seed of [0, 1, 2, 3, 4, 6, 7, 8, 0x7fffffff, 0xffffffff]) {
    const a = dispatchDraw(seed)
    for (const start of [0, 1, 23, 991, 65528, 0x7fffffff, 0xffffffff]) {
      const b = dispatchDraw(contrastKey(seed, start, true))
      assert.deepEqual(b, { ...a, turn: a.turn ^ 1 })
      assert.notEqual(dispatchDraw(contrastKey(seed, start)).opening, a.opening)
    }
  }
})
