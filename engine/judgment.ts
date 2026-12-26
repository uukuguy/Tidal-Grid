import { z } from 'zod'
import profiles from '../data/judgments.json'
import type { Tier } from './difficulty'
import type { Disturbance } from './scenario'
import type { Meter } from './instruments'

const wave = z
  .object({
    target: z.string().min(1),
    cap: z.number().positive().lt(1).optional(),
    load: z.number().min(0.6).max(1.4),
  })
  .strict()
const profile = z
  .object({
    model: z.string(),
    title: z.string(),
    tag: z.string(),
    level: z.number().int().min(1).max(5),
    brief: z.string(),
    tolerance: z.number().positive(),
    meter: z.enum(['external', 'EAST']).default('external'),
    guard: z.enum(['peak', 'WEST', 'WIND', 'RIVER', 'FLEX']),
    ceiling: z.number().positive(),
    orders: z.number().int().positive(),
    riskSeconds: z.number().int().positive(),
    openings: z.tuple([wave, wave]),
    turns: z.tuple([wave, wave]),
  })
  .strict()
  .refine(
    (p) => p.openings.every((a) => p.turns.every((b) => b.target !== a.target)),
    'Each follow-up must raise its own alarm'
  )
export const judgments = profile.array().parse(profiles)
export type Judgment = z.infer<typeof profile>
export type DispatchRule = Pick<Judgment, 'meter' | 'guard' | 'ceiling' | 'orders' | 'riskSeconds'> & {
  kind: 'incident'
  metric: 'schedule'
  limit: number
  followUp: boolean
}
export const turnBlock = 'dispatch-turn'

// A portable replay stores the course and its 32-bit key, not a generated
// event list. Keep this mapping fixed. Different opening sites and load
// directions are independent of the second incident. No live DTO includes
// future targets, times, severity or the private deck index.
export function drawJudgment(p: Judgment, seed: number, tier: Tier) {
  const { opening, turn, swing } = dispatchDraw(seed)
  const first = p.openings[opening]
  const next = p.turns[turn]
  const changing = tier !== 'guided'
  const events: Disturbance[] = []
  function add(at: number, e: z.infer<typeof wave>, bias: number, block?: string) {
    const fault: Disturbance =
      e.cap == null
        ? { at, type: 'trip', target: e.target }
        : { at, type: 'derate', target: e.target, value: e.cap }
    // Re-solve both events at the same boundary. No player action or
    // positive-length exposure interval can fall between these two frames.
    events.push(
      { ...fault, block },
      { at, type: 'load', target: 'SYSTEM', value: Number((e.load + bias).toFixed(4)), block }
    )
  }
  add(30, first, swing ? 0.009 : -0.009)
  // A released cap restores headroom. The plant does not ramp itself back.
  if (first.cap != null) events.push({ at: 110, type: 'repair', target: first.target })
  if (changing) add(swing ? 155 : 145, next, swing ? -0.008 : 0.008, turnBlock)
  return { events, probability: changing ? 1 / 8 : 1 / 4 }
}

export function dispatchDraw(seed: number) {
  // Adjacent keys should not behave like the first samples of the LCG.
  const n = Math.imul(seed ^ (seed >>> 16), 2654435761) >>> 0
  return { opening: n >>> 31, turn: (n >>> 30) & 1, swing: (n >>> 29) & 1 }
}

type Metric = Pick<Meter, 'sections' | 'summary'>
export function dispatchMeters(rule: DispatchRule, initial: Metric) {
  const { meter, guard, ceiling, limit } = rule
  function section(m: Metric, id: string) {
    return m.sections.find((s) => s.id === id)?.flow ?? null
  }
  const reading = (m: Metric) => (meter === 'external' ? m.summary.external : section(m, meter))
  const scheduled = reading(initial)
  if (scheduled === null) throw Error('初始交换功率不可用')
  const plan = Math.round(scheduled)
  const primary = meter === 'external' ? '外部交换' : '云港交流受入'
  const secondary = guard === 'peak' ? '最高负载率' : initial.sections.find((s) => s.id === guard)?.name
  if (!secondary) throw Error('缺少指定断面')
  const unit = guard === 'peak' ? '%' : ' MW'
  const planLabel = primary + ' ' + plan + ' ± ' + limit + ' MW'
  const capLabel = secondary + ' ≤ ' + ceiling + unit
  function read(m: Metric) {
    const actual = reading(m)
    const flow = guard === 'peak' ? m.summary.peak : section(m, guard)
    const deviation = actual === null ? null : actual - plan
    const inBand = deviation !== null && Math.abs(deviation) <= limit + 1e-6
    const inLimit = flow !== null && Math.abs(flow) <= ceiling + 1e-6
    return {
      meter,
      guard,
      primary,
      secondary: secondary!,
      unit,
      plan,
      limit,
      ceiling,
      actual,
      flow,
      deviation,
      inBand,
      inLimit,
    }
  }
  return { read, planLabel, capLabel }
}
