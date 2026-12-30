import type { Frame } from './episode'
import type { Tier } from './difficulty'
import { withinOperatingLimits } from './objective'

export type Relay = 'early' | 'late'

export function relayCourse(course: string) {
  return course === 'load' || /^peak-(valley|plains|metro|works|isles|ridge|flex)$/.test(course)
}

// These are optional, published service windows. They disclose no fault,
// plant or trip schedule. Every band is above the underlying shift target.
export function relayPlan(side: Relay, target: number, tier: Tier) {
  const base = Math.ceil(target)
  const range = tier === 'guided' ? 5 : tier === 'standard' ? 4 : 3
  const hold = tier === 'guided' ? 10 : tier === 'standard' ? 15 : 20
  const high = base + Math.max(21, Math.round(base * 0.33))
  const low = base + 6
  const band = (from: number, to: number, center: number) => ({
    from,
    to,
    low: center - range,
    high: center + range,
  })
  return {
    side,
    hold,
    windows: [band(120, 205, side === 'early' ? high : low), band(220, 295, side === 'early' ? low : high)],
  }
}
// Keep explanations tied to measured samples. An operator can stay
// inside the MW band while a separate operating constraint breaks the hold.
function blocker(f: Frame) {
  const { summary: m } = f.m
  if (!m.valid || m.unknown || m.unverified || Object.values(f.s.physical.missing).some(Boolean))
    return 'meter' as const
  if (m.unserved) return 'supply' as const
  if (m.hot) return 'overload' as const
  if (m.voltageCount) return 'voltage' as const
  if (m.exchangeExceeded) return 'transfer' as const
  if (m.reserveLow) return 'reserve' as const
  if (!withinOperatingLimits(f)) return 'agc' as const
  if (f.s.pending.length) return 'pending' as const
}
export type RelayBlock = NonNullable<ReturnType<typeof blocker>> | 'band'
export function relayReading(
  side: Relay,
  tier: Tier,
  task: { target: number; delta: (f: Frame) => number },
  frames: Frame[],
  v: number,
  cleared: boolean
) {
  const plan = relayPlan(side, task.target, tier)
  const now = frames[v]
  const value = task.delta(now)
  const block = blocker(now)
  const windows = plan.windows.map((band) => {
    let since: number | undefined
    let held = 0,
      best = 0
    let seal: { v: number; t: number } | undefined
    let interrupted: { v: number; t: number; reason: RelayBlock } | undefined
    for (let i = 0; i <= v; i++) {
      const frame = frames[i],
        time = frame.s.t
      if (time > band.to || seal) break
      if (time < band.from || frame.s.interval) continue
      const mw = task.delta(frame)
      const reason =
        blocker(frame) ??
        (!Number.isFinite(mw) ? 'meter' : mw < band.low - 1e-7 || mw > band.high + 1e-7 ? 'band' : undefined)
      if (reason) {
        if (since !== undefined) interrupted = { v: i, t: time, reason }
        since = undefined
        held = 0
        continue
      }
      since ??= time
      held = Math.min(time - since, plan.hold)
      best = Math.max(held, best)
      if (held === plan.hold) seal = { v: i, t: time }
    }
    const status = seal ? 'met' : now.s.t < band.from ? 'waiting' : now.s.t >= band.to ? 'missed' : 'open'
    return { ...band, status, held, best, seal, interrupted }
  })
  return {
    ...plan,
    windows,
    now: now.s.t,
    value: Number.isFinite(value) ? value : null,
    available: !block,
    block,
    count: windows.filter((w) => w.seal).length,
    earned: cleared && windows.every((w) => !!w.seal),
  }
}
export type RelayReading = ReturnType<typeof relayReading>

// Bound a watch jump or a continuous high-speed step by the next public
// opening, closing or verification. Never advance a separate scoring clock.
export function relayStop(r?: RelayReading) {
  if (!r) return
  for (const w of r.windows) {
    if (w.status === 'waiting') return w.from - r.now
    if (w.status === 'open') return Math.min(w.to - r.now, w.held > 0 ? r.hold - w.held : Infinity)
  }
}
export function relayChange(a?: RelayReading, b?: RelayReading) {
  return a?.windows.some((w, i) => w.status !== b?.windows[i].status) ?? false
}
