// Test-only routes. Not imported by the simulator or used to coach a player.
import assert from 'node:assert/strict'
import { CreateSchema, courses, type Course } from '../engine/scenario'
import type { Intent } from '../engine/commands'
import { Episode } from '../engine/episode'
import { secondaryDraw, tiers, type Tier } from '../engine/difficulty'
import { relayCourse, type Relay } from '../engine/relay'
import { mission } from '../engine/mission'
import { evaluate } from '../engine/evaluation'
import limits from '../data/difficulty.json'

// Find one representative seed per line draw and second, without changing
// the game generator. The second line can use 21 different opening times.
function seeds(c: Course, tier: Tier) {
  if (tier !== 'expert' || !process.argv.includes('--full')) return [20261224]
  const lines = limits.expert.secondaryLines[c.model as keyof typeof limits.expert.secondaryLines].length
  const count = lines * 21
  const trials = new Map<string, number>()
  for (let seed = 0; trials.size < count && seed < 100000; seed++) {
    const { index, jitter } = secondaryDraw(seed, lines)
    trials.set(index + '-' + jitter, seed)
  }
  assert.equal(trials.size, count)
  return [...trials.values()]
}
function play(c: Course, tier: Tier, relay: Relay, seed: number) {
  const e = Episode.reset(CreateSchema.parse({ model: c.model, course: c.id, tier, relay, seed }))
  const contract = mission(e)!.relay!
  const command = (intent: Intent) => {
    const r = e.command({
      id: 'relay-' + e.s.v,
      version: e.s.v,
      intent,
      ticket: 'RC-' + e.s.v,
      reason: '核对增发和断面',
    })
    assert.notEqual(r.status, 'rejected', r.message)
  }
  const go = (at: number) => {
    if (e.s.t < at) e.advance(at - e.s.t)
    for (const a of e.s.alarms)
      if (a.acked === null && /^(trip|derate):/.test(a.id)) command({ kind: 'ack', target: a.id })
  }
  function adjust(index: number) {
    const band = contract.windows[index]
    const d = (band.low + band.high) / 2
    const set = (target: string, delta: number) => {
      const mw = e.scenario.initial.output[target] + Math.round(delta)
      if (Math.abs(e.s.physical.units[target].target - mw) > 0.01) command({ kind: 'generator', target, mw })
    }
    switch (c.model) {
      case 'harbor':
        set('G2', d - 2)
        break
      case 'valley':
        set('G4', Math.min(d, 53))
        set('G1', Math.max(0, d - 53))
        break
      case 'plains':
        set('G2', d + 15)
        break
      case 'metro':
        set('G3', 48)
        set('G1', d - 48)
        break
      case 'works':
        set('G1', 43)
        set('G2', d - 43)
        break
      case 'isles':
      case 'ridge':
        set('G2', d)
        break
      case 'flex':
        set('G1', 56)
        set('G5', d - 56)
        break
      default:
        throw Error(c.model)
    }
  }
  go(e.scenario.events[0].at)
  adjust(0)
  const fault = e.scenario.events.find((x) => x.type === 'trip')
  if (fault) {
    go(fault.at)
    const repair = e.scenario.events.find((x) => x.type === 'repair' && x.target === fault.target)!
    go(repair.at)
    command({ kind: 'switch', target: fault.target + ':F', closed: true })
    go(repair.at + 2)
    command({ kind: 'switch', target: fault.target + ':T', closed: true })
  }
  go(208)
  adjust(1)
  go(300)
  const outcome = evaluate(e).mission!
  return {
    passed: outcome.relay!.earned,
    stars: outcome.stars,
    orders: outcome.used,
    exposure: outcome.dutyRisk?.exposure,
    held: outcome.relay!.windows.map((w) => w.best),
    line: fault?.target,
    time: fault?.at,
  }
}
let total = 0,
  failed = 0
for (const course of courses.filter((c) => relayCourse(c.id))) {
  let count = 0
  const cases = new Set<string>()
  for (const tier of tiers) {
    for (const side of ['early', 'late'] as const)
      for (const seed of seeds(course, tier)) {
        try {
          const result = play(course, tier, side, seed)
          if (result.line) cases.add(result.line + '@' + result.time)
          if (!result.passed || result.stars !== 3) {
            console.error('Miss', course.id, tier, side, seed, JSON.stringify(result))
            failed++
          }
        } catch (error) {
          console.error('Error', course.id, tier, side, seed, String(error))
          failed++
        }
        count++
      }
  }
  total += count
  console.log(course.id, count, 'runs', cases.size, 'distinct secondary outages')
}
console.log('Dual delivery and three stars', total - failed, '/', total)
assert.equal(failed, 0)
