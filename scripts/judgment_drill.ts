import type { Episode } from '../engine/episode'
import type { Intent } from '../engine/commands'
import { mission } from '../engine/mission'

// Verification only. Never import this policy into the worker or learner UI.
// It gets the same delayed receipts, headroom and signed measurements as the
// player. Neither the key nor the event list is consulted. This is one route
// through the drills. The rubric scores the resulting AC frames only.
export function judgmentDrill(e: Episode, trace = false) {
  const model = e.observe().profile.id
  let count = 0,
    did = 0
  const log: string[] = []
  const cmd = (intent: Intent) => {
    const r = e.command({
      id: 'd' + ++count,
      intent,
      version: e.s.v,
      reason: '核对量测',
      ticket: 'D-' + count,
    })
    if (r.status === 'rejected') throw Error(intent.target + ' ' + r.message)
    if (intent.kind !== 'ack') log.push(intent.target + ('mw' in intent ? ':' + intent.mw : ''))
  }
  const close = (target: string) => {
    cmd({ kind: 'switch', target, closed: true })
    e.advance(target.includes(':') ? 2 : 3)
  }
  const respond = (fault: string) => {
    const which = ++did
    if (fault === 'L107') close('L57:T')
    if (fault === 'L24' || (model === 'harbor' && which === 1)) close('L58:T')
    if (fault === 'T414') {
      close('L713:T')
      close('L714:T')
    }
    if (fault === 'T117') {
      close('L810:T')
      close('C78')
    }
    const o = e.observe(),
      d = mission(e)!.dispatch!
    // Aim just inside the band, leaving several MW for demand drift.
    // Independent constraints determine which sources can carry the change.
    const m = model === 'union' ? 4 : 1
    let left = Math.round(d.deviation! + (which === 1 ? 3 : -3) * m)
    log.push('[' + fault + (left >= 0 ? '+' : '') + left + ']')
    const assets = o.units
    const move = (id: string, want = left) => {
      const a = assets.find((x) => x.id === id) ?? o.dc.find((x) => x.id === id)!
      if (!a.online || a.lock || a.p == null) return
      const lo = 'min' in a ? a.min : 0,
        hi = 'min' in a ? a.cap : a.limit

      const mw = Math.max(Math.ceil(lo), Math.min(Math.floor(hi), Math.round(a.p + want)))
      if (Math.abs(a.p - mw) < 1.01) return
      cmd({ kind: 'min' in a ? 'generator' : 'dc', target: id, mw })
      left -= mw - a.p
    }
    const fill = (...ids: string[]) => {
      for (const id of ids) if (Math.abs(left) >= 4) move(id)
    }
    switch (model) {
      case 'harbor':
        if (which === 2 && fault === 'G2' && left < 0) {
          fill('G1', 'G2')
        } else if (which === 1 && fault === 'L24') {
          move('G3', 34)
          fill('G1', 'G2')
        } else if (which === 1) {
          move('G2', -24)
          fill('G1')
        } else if (o.network.edges.find((q) => q.id === 'L24')?.unavailable) {
          fill('G3', 'G2', 'G1')
        } else fill('G3', 'G1', 'G2')
        break
      case 'union':
        fill('G3', 'G1', 'G2', 'D10')
        break
      case 'isles':
        if (which === 2 && fault === 'G1') fill('G2', 'G3', 'G1')
        else fill('G3', 'G1', 'G2')
        break
      case 'metro':
        fill('G3', 'G1', 'G2')
        break
      case 'works':
      case 'ridge':
        fill('G1', 'G2', 'G3')
        break
      case 'plains':
        if (left >= 0) {
          move('G4', Math.min(left, Math.max(0, 198 - d.flow!)))
          fill('G2', 'G4', 'G1')
        } else fill('G1', 'G6')
        break
      case 'valley':
        if (left >= 0) fill('G4', 'G2', 'G3', 'G1')
        else fill('G3', 'G1')
        break
      case 'flex':
        fill('G4', 'G3', 'G2', 'G5')
        break
    }
  }
  let extra = ''
  while (!e.end) {
    e.advance(
      60,
      () =>
        e.s.alarms.some((a) => a.acked === null && /^(trip|derate):/.test(a.id)) ||
        (extra !== '' && !e.s.alarms.some((a) => a.id === 'trip:' + extra))
    )
    if (e.end) break
    if (e.s.phase === 'exception') throw Error('潮流异常')
    if (extra && !e.s.alarms.some((a) => a.id === 'trip:' + extra)) {
      close(extra + ':F')
      close(extra + ':T')
      extra = ''
    }
    for (const a of e.observe().alarms.filter((a) => a.acked === null && /^(trip|derate):/.test(a.id))) {
      cmd({ kind: 'ack', target: a.id })
      if (a.target === mission(e)?.aftershock?.id) {
        extra = a.target
        continue
      }
      if (!did || mission(e)?.followUp?.id === a.target) respond(a.target)
    }
  }
  if (trace) console.error(model, log.join(' '))
  return e
}
