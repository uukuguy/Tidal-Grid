import type { Intent, Receipt } from './commands'
import type { Episode, Frame } from './episode'
import { objective, withinOperatingLimits } from './objective'
import { watch } from './watch'

export type OrderMark = {
  before: number
  at: number
  due: number
  intent: Intent
  status: Receipt['status']
}
export const reviewSeconds = 30

// Identify when the operator gave the order, not when a device finished
// executing it. A previously issued command may arrive *after* this one.
function given(f: Frame) {
  return f.log.find(
    ({ receipt: r }) =>
      r &&
      r.status !== 'rejected' &&
      r.command.intent.kind !== 'ack' &&
      r.command.version + 1 === f.s.v &&
      r.due !== null
  )?.receipt
}
const hidden = (e: Episode) => e.exam || !!e.scenario.latency || e.s.phase === 'exception'
const blind = (f: Frame) =>
  !f.m.summary.valid ||
  !!f.m.summary.unknown ||
  !!f.m.summary.unverified ||
  Object.values(f.s.physical.missing).some(Boolean)
export function lastOrder(ep: Episode): OrderMark | undefined {
  if (hidden(ep) || blind(ep.current)) return
  for (let v = ep.s.v; v > (ep.parent?.version ?? 0); --v) {
    const receipt = given(ep.frames[v])
    if (!receipt) continue
    const { command, at, due } = receipt
    return {
      before: v - 1,
      at,
      due: due!,
      intent: command.intent,
      status: ep.receipts.get(command.id)?.status ?? receipt.status,
    }
  }
}

function settled(frames: Frame[], from: number, end: number) {
  const samples = new Map<number, Frame>()
  for (let v = from; v < frames.length; v++) {
    const f = frames[v]
    if (f.s.t > end) break
    if (blind(f)) return
    // A trip, breaker and governor can share the same second. The last
    // complete measurement is the one the player could actually act on.
    if (!f.s.interval) samples.set(f.s.t, f)
  }
  return samples
}
function result(ep: Episode, samples: Map<number, Frame>, at: number) {
  const target = ['教员编排', '自主编排'].includes(ep.scenario.source) ? undefined : objective(ep)
  const end = samples.get(at)!
  const m = end.m.summary
  let kWh = 0,
    hotSeconds = 0
  let last: Frame | undefined
  const trace: { t: number; loss: number; peak: number | null }[] = []
  for (const [t, f] of samples) {
    if (t > at) break
    if (last) {
      const dt = t - last.s.t
      kWh += (last.m.summary.unserved * dt) / 3.6
      if (last.m.summary.hot) hotSeconds += dt
    }
    trace.push({ t, loss: f.m.summary.unserved, peak: f.m.summary.peak })
    last = f
  }
  return {
    loss: m.unserved,
    important: m.important,
    peak: m.peak,
    line: m.peakId,
    reserve: m.reserve,
    voltage: m.voltageCount,
    exchange: m.exchangeExceeded,
    safe: withinOperatingLimits(end),
    agc: Math.abs(end.s.agc.shortfall) > 1e-5,
    low: m.reserveLow,
    hot: m.hot,
    met: target?.steps.filter((s) => s.ok(end)).length,
    total: target?.steps.length,
    conditions: target?.steps.map((s) => ({ label: s.label, reading: s.read(end), ok: s.ok(end) })),
    trace,
    kWh,
    hotSeconds,
  }
}
function view(
  ep: Episode,
  start: number,
  limit: number,
  reference: Map<number, Frame> | undefined,
  mode: 'without' | 'parent'
) {
  const real = settled(ep.frames, start, limit)
  if (!real || !reference) return
  const t = Array.from(real.keys())
    .filter((t) => reference.has(t))
    .at(-1)
  if (t === undefined) return
  return {
    mode,
    start: ep.frames[start].s.t,
    t,
    actual: result(ep, real, t),
    reference: result(ep, reference, t),
  }
}

// Deliberately historical. No estimates of unplayed seconds. Restore the
// pre-order operating point, queued work, AGC, thermal clocks and scheduled
// inputs. Reuse each measured boundary (including the omitted order's due
// time), so a change of integration step cannot create a fictitious gain.
export function orderImpact(ep: Episode) {
  const order = lastOrder(ep)
  if (!order || ep.s.phase === 'running') return
  const { before, at } = order
  const until = Math.min(ep.s.t, at + reviewSeconds)
  const times = settled(ep.frames, before, until)
  if (!times || ep.frames[before].s.interval) return
  const counter = ep.restore(before)
  for (const t of times.keys()) {
    if (counter.s.t >= t) continue
    if (counter.end || counter.s.phase === 'exception') return
    counter.advance(t - counter.s.t)
  }
  return view(ep, before, until, settled(counter.frames, before, until), 'without')
}

// A branch can try more than one change. Report the two actual runs, with
// no assertion that one order caused every difference. Never read any other
// owner's archive. Runtime checks access to the parent before calling this.
export function compareRuns(ep: Episode, previous: Episode) {
  const branch = ep.parent
  if (
    !branch ||
    previous.id !== branch.id ||
    hidden(ep) ||
    hidden(previous) ||
    ep.s.phase === 'running' ||
    previous.s.phase === 'running' ||
    blind(ep.current)
  )
    return
  const anchor = ep.frames[branch.version]
  if (
    !anchor ||
    anchor.s.interval ||
    previous.frames[branch.version]?.s.t !== anchor.s.t ||
    previous.scenario.course.id !== ep.scenario.course.id ||
    ep.scenario.opts.seed !== previous.scenario.opts.seed
  )
    return
  const limit = Math.min(ep.s.t, previous.s.t, anchor.s.t + reviewSeconds)
  return view(ep, branch.version, limit, settled(previous.frames, branch.version, limit), 'parent')
}
export type OrderImpact = NonNullable<ReturnType<typeof orderImpact>>

// Never auto-send a second order. Stop at the first change that would
// normally ask for attention, or the end of the inspection window.
export function followOrder(ep: Episode) {
  const order = lastOrder(ep)
  if (!order || ep.s.phase !== 'paused' || ep.s.t >= order.at + reviewSeconds)
    throw Error('工况已变，请重新核对')
  watch(ep, order.at + reviewSeconds - ep.s.t)
}
