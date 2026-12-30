import type { Episode } from './episode'
import { mission } from './mission'
import { relayChange, relayStop } from './relay'

// One press advances exactly the ordinary AC boundaries, until the operator
// has a reason to look again. Do not scan or return the private script.
export function watch(ep: Episode, inspectionSeconds?: number) {
  const inspection =
    inspectionSeconds !== undefined &&
    Number.isInteger(inspectionSeconds) &&
    inspectionSeconds > 0 &&
    inspectionSeconds <= 30 &&
    !ep.exam &&
    !ep.scenario.latency
  if ((!ep.canWatch && !inspection) || ep.s.phase !== 'paused') throw Error('仅在支持值守的练习暂停时可用')
  let cursor = ep.s.v + 1
  const before = mission(ep)
  const budget = before?.budget ?? (inspection || before?.relay ? before?.dutyRisk : undefined)
  // Land on, rather than jump over, a risk allowance or 30-second hold.
  const left =
    budget && budget.exposed
      ? ('riskSeconds' in budget ? budget.riskSeconds : budget.limit) - budget.exposure
      : 0
  const remaining = before?.dispatched && !budget?.exposed ? before.required - before.hold : 0
  const timeout = Math.min(
    inspection ? inspectionSeconds : 60,
    relayStop(before?.relay) ?? Infinity,
    left > 0 ? left : Infinity,
    remaining > 0 ? remaining : Infinity
  )
  ep.advance(timeout, () => {
    while (cursor < ep.frames.length) if (ep.frames[cursor++].log.length) return true
    if (!before || (!budget && !before.relay)) return false
    const status = mission(ep)
    return (
      relayChange(before.relay, status?.relay) ||
      (status?.budget ?? status?.dutyRisk)?.exposed !== budget?.exposed ||
      status?.items[1].done !== before.items[1].done
    )
  })
}
