/** Regression matrix for the nine open dispatch desks. Use --all to
 * exercise every combination of the independent line and timing draws. */
import assert from 'node:assert/strict'
import settings from '../data/difficulty.json'
import { dispatchDraw } from '../engine/dispatchDraw'
import { judgments } from '../engine/judgment'
import { secondaryDraw, tiers, type Tier } from '../engine/difficulty'
import { evaluate } from '../engine/evaluation'
import { drill } from './drill'

function representatives(model: string, tier: Tier, all: boolean) {
  const lines = (settings.expert.secondaryLines as Record<string, string[]>)[model]
  const extra = all && tier === 'expert'
  const count = (tier === 'guided' ? 4 : 8) * (extra ? 21 * lines.length : 1)
  const keys = new Map<string, number>()
  for (let seed = 0; keys.size < count && seed < 1_000_000; seed++) {
    const { opening, turn, swing } = dispatchDraw(seed)
    const parts = [opening, swing]
    if (tier !== 'guided') parts.push(turn)
    if (extra) {
      const { index, jitter } = secondaryDraw(seed, lines.length)
      parts.push(index, jitter)
    }
    if (!keys.has(parts.join('/'))) keys.set(parts.join('/'), seed)
  }
  assert.equal(keys.size, count)
  return [...keys.values()]
}
const args = process.argv.slice(2)
const all = args.includes('--all')
const desks = args.filter((a) => !a.startsWith('--'))
const selected = judgments.filter((p) => !desks.length || desks.includes(p.model))
assert.equal(selected.length, desks.length || judgments.length)
let total = 0,
  failures = 0
for (const { model } of selected)
  for (const tier of tiers) {
    if (args.includes('--expert') && tier !== 'expert') continue
    const keys = representatives(model, tier, all)
    let maxRisk = 0,
      maxOrders = 0,
      bad = 0
    for (const seed of keys) {
      total++
      try {
        const ep = drill('dispatch-' + model, model, false, seed, tier)
        const report = evaluate(ep)
        const m = report.mission!
        const risk = m.budget!
        const note = [
          m.items.map((x) => Number(x.done)).join(''),
          m.detail?.reading,
          m.aftershock?.id,
          m.aftershock?.t,
          risk.exposure + '/' + risk.riskSeconds,
          m.used + '/' + risk.orders,
        ].join(' ')
        assert.equal(m.stars, 3, note)
        assert.equal(m.progress.reached, m.progress.list.length, note)
        assert.equal(m.progress.lost, 0)
        assert.equal(report.coverage, 1)
        assert.ok(report.actions.every((a) => a.status === 'executed'))
        assert.ok(report.conditions.every((c) => c.verdict !== '不符合'))
        maxRisk = Math.max(maxRisk, risk.exposure)
        maxOrders = Math.max(maxOrders, m.used)
      } catch (error) {
        bad++
        failures++
        console.error('FAIL', model, tier, seed, (error as Error).message.split('\n')[0])
      }
    }
    console.log(
      model,
      tier,
      keys.length - bad + '/' + keys.length,
      'max exposure',
      maxRisk,
      's',
      'max orders',
      maxOrders
    )
  }
console.log('Passed', total - failures, '/', total)
if (failures) process.exitCode = 1
