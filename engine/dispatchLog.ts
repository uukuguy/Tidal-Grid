import type { Frame } from './episode'
import { stamp } from './checkpoints'
import type { dispatchMeters } from './judgment'
import { withinOperatingLimits } from './objective'

type Contract = ReturnType<typeof dispatchMeters>

// Attribute each elapsed interval to one visible reason. A dead load takes
// precedence over a misleading apparent improvement in import or congestion.
// This log never consults the unplayed part of the event queue.
export function dispatchLog(contract: Contract, frames: Frame[], last: number) {
  const causes = { supply: 0, network: 0, plan: 0, channel: 0 }
  function cause(f: Frame) {
    if (f.m.summary.unserved > 0) return 'supply'
    if (!withinOperatingLimits(f)) return 'network'
    const d = contract.read(f.m)
    if (!d.inLimit) return 'channel'
    if (!d.inBand) return 'plan'
  }
  const point = (f: Frame) => {
    const m = f.m.summary
    return {
      ...stamp(f),
      load: m.demand,
      generation: m.generation,
      loss: m.unserved,
      reserve: m.reserve,
      deviation: contract.read(f.m).deviation,
    }
  }
  type Point = ReturnType<typeof point>
  const shocks: { id: string; before: Point; after: Point; clear?: Point; risk: number }[] = []
  let reason: ReturnType<typeof cause>
  for (let i = 1; i <= last; i++) {
    const f = frames[i]
    let current = shocks.at(-1)
    if (current && reason) {
      const delta = f.s.t - frames[i - 1].s.t
      causes[reason] += delta
      current.risk += delta
    }
    const event = f.log.find((l) => l.kind === 'disturbance')
    if (
      event &&
      f.s.alarms.some((a) => a.origin === i && a.target === event.target && /^(trip|derate):/.test(a.id))
    ) {
      current = { id: event.target, before: point(frames[i - 1]), after: point(f), risk: 0 }
      shocks.push(current)
    }
    if (!current) continue
    if (event && f.s.t === current.after.t) current.after = point(f)
    reason = cause(f)
    if (!reason && !current.clear && f.s.t > current.after.t && !f.s.pending.length) current.clear = point(f)
  }
  return { causes, shocks, reason }
}
