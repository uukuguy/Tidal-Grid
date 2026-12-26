import { z } from 'zod'
import { CommandSchema } from './commands'
import { dispatchMeters } from './judgment'
import { objective, withinOperatingLimits } from './objective'
import type { Episode, Frame } from './episode'

// A decision board holds alternative dispatch sequences, never a reference
// solution. Every entry must pass the same permission, lock and delay checks
// as an actual command. Only the learner can choose to submit it afterwards.
export const StudySchema = z
  .object({
    version: z.number().int().nonnegative(),
    steps: z
      .array(CommandSchema.shape.intent.refine((i) => i.kind !== 'ack', '确认告警不参与潮流推演'))
      .min(1)
      .max(4),
  })
  .strict()

function point(frame: Frame) {
  const {
    s,
    m: { summary: a },
  } = frame
  return {
    t: s.t,
    unserved: a.unknown || a.unverified || !a.valid ? null : a.unserved,
    peak: a.peak,
    reserve: a.reserve,
    external: a.external,
    hot: a.hot,
    voltage: a.voltageCount,
    exchange: a.exchangeExceeded,
    low: a.reserveLow,
    agc: Math.abs(s.agc.shortfall) > 1e-5,
  }
}
export function study(ep: Episode, input: z.infer<typeof StudySchema>) {
  if (ep.s.v !== input.version) throw Error('工况已更新，请重新推演')
  if (ep.s.phase !== 'paused') throw Error('请先暂停再推演')
  const temp = ep.studyCopy()
  // Both boards use the same prediction horizon, irrespective of step count.
  const until = Math.min(ep.s.t + 30, ep.scenario.config.duration)
  const stages: ReturnType<typeof point>[] = []
  function advance(t: number) {
    if (t > temp.s.t) temp.advance(t - temp.s.t)
    if (!temp.current.m.summary.valid) throw Error('推演潮流未收敛，请重新评估组合')
  }
  for (const [j, intent] of input.steps.entries()) {
    const step = '第 ' + (j + 1) + ' 步 · '
    if (temp.end) throw Error(step + '已超出演练时长')
    const id = crypto.randomUUID()
    const receipt = temp.command({ id, version: temp.s.v, intent, ticket: '', reason: '推演' })
    if (receipt.status === 'rejected') throw Error(step + receipt.message)
    if (receipt.due == null || receipt.due > until) throw Error(step + '延时超出推演时段')
    advance(receipt.due)
    const result = temp.receipts.get(id)!
    if (result.status !== 'executed') throw Error(step + result.message)
    stages.push(point(temp.current))
  }
  advance(until)
  const end = temp.current.m
  // Measure the same two contractual constraints against the real opening
  // meters, never against the first frame of this short study. Count only
  // additional exposure in the frozen-input horizon. It is not a grade.
  // The goal is measured from the beginning of the real shift. Comparing
  // against a cloned study's frame zero would discard earlier dispatch.
  const active = !['教员编排', '自主编排'].includes(ep.scenario.source)
  const task = active ? objective(ep) : undefined
  const { rubric } = ep.scenario
  const contract =
    rubric?.kind === 'incident' && rubric.metric === 'schedule' && ep.scenario.source === '合成应急挑战'
      ? dispatchMeters(rubric, ep.frames[0].m)
      : undefined
  let exposure = 0
  let energy = 0,
    thermal = 0,
    unknown = false,
    worst = 0,
    dead = 0
  // At a shared timestamp report the last measurement after all instantaneous
  // actions. Keep all intermediate solutions in the extrema above the chart.
  const trace: ReturnType<typeof point>[] = []
  for (const [j, frame] of temp.frames.entries()) {
    const duration = (temp.frames[j + 1]?.s.t ?? until) - frame.s.t
    const a = point(frame)
    if (contract) {
      const { inBand, inLimit } = contract.read(frame.m)
      if (!inBand || !inLimit || !withinOperatingLimits(frame)) exposure += duration
    }
    if (trace.at(-1)?.t === a.t) trace.pop()
    trace.push(a)
    unknown ||= a.unserved == null
    worst = Math.max(worst, a.peak ?? 0)
    dead = Math.max(dead, a.unserved ?? 0)
    energy += ((a.unserved ?? 0) * duration) / 3600
    if (a.hot) thermal += duration
  }
  return {
    version: ep.s.v,
    start: ep.s.t,
    stages,
    trace,
    end: point(temp.current),
    criteria: task?.steps.map((step) => ({
      label: step.label,
      now: step.read(ep.current),
      projected: step.read(temp.current),
      // Reuse the objective's meter and original baseline. A set point can
      // still be ramping and a previous order can already cover part of it.
      ...(step.shortfall ? { shortfallMW: step.shortfall(temp.current) } : {}),
      met: step.ok(temp.current),
    })),
    safe: withinOperatingLimits(temp.current),
    ramping: [...end.units.filter((u) => u.connected), ...end.dc.filter((d) => d.online)].some(
      (a) => a.p !== null && Math.abs(a.p - a.target) > 0.05
    ),
    dispatch: contract ? { ...contract.read(end), exposure } : undefined,
    exposure: { energy: unknown ? null : energy, thermal, peak: worst, unserved: unknown ? null : dead },
    // The map needs only the same public backbone measurements as Live.
    edges: Object.fromEntries([
      ...end.network.edges.map(
        (e) =>
          [e.id, { p: e.p, loading: e.loading, open: e.unavailable || !e.positions.every(Boolean) }] as const
      ),
      ...end.dc.map(
        (d) =>
          [
            d.id,
            { p: d.p, loading: d.p == null ? null : (Math.abs(d.p) * 100) / d.limit, open: !d.online },
          ] as const
      ),
    ]),
    zones: Object.fromEntries(Object.entries(end.zones).map(([k, z]) => [k, z.unknown ? null : z.unserved])),
  }
}
export type Study = ReturnType<typeof study>
