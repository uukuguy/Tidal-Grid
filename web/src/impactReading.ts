import type { OrderImpact } from '../../engine/orderImpact'
import { tr } from './coach'

export type Reading = OrderImpact['actual']

// Signals are deliberately independent. A delivered target can still cost
// too much reserve, or leave a second feeder at risk.
export function effect(view: OrderImpact) {
  const { actual: a, reference: b } = view
  const flags = (r: Reading) => [r.voltage > 0, r.hot > 0, r.exchange, r.low, r.agc].filter(Boolean).length
  const passed = (a.met ?? 0) - (b.met ?? 0)
  // Match the two numbers visible to the player. The physics and safety
  // flags use unrounded measurements, only the caption is rounded here.
  const round = (n: number | null) => Number(n?.toFixed(1) ?? 0)
  const loss = round(b.loss) - round(a.loss)
  const peak = round(b.peak) - round(a.peak)
  const v = b.voltage - a.voltage
  const risk = flags(b) - flags(a)
  const energy = round(b.kWh) - round(a.kWh)
  const reserve = round(a.reserve) - round(b.reserve)
  const step = (num: number) => Math.abs(num).toFixed(1)
  const answer = (score: number, text: string) => ({
    tone: score > 0 ? 'up' : score < 0 ? 'down' : 'neutral',
    text,
  })
  if (Math.abs(loss) >= 0.05)
    return answer(
      loss,
      loss > 0
        ? tr('多供 ' + step(loss) + ' MW', step(loss) + ' MW more served')
        : tr('失供增加 ' + step(loss) + ' MW', step(loss) + ' MW more unserved')
    )
  if (risk || a.safe !== b.safe) {
    if (v)
      return answer(
        v,
        v > 0
          ? tr('电压越限减少 ' + v + ' 处', v + ' fewer voltage violations')
          : tr('电压越限增加 ' + -v + ' 处', -v + ' more voltage violations')
      )
    if (!!a.hot !== !!b.hot)
      return answer(
        a.hot ? -1 : 1,
        a.hot ? tr('出现过载', 'Overload introduced') : tr('过载解除', 'Overload cleared')
      )
    if (a.exchange !== b.exchange)
      return answer(
        a.exchange ? -1 : 1,
        a.exchange ? tr('断面越限', 'Transfer limit exceeded') : tr('断面恢复', 'Transfer within limits')
      )
    if (a.low !== b.low)
      return answer(
        a.low ? -1 : 1,
        a.low ? tr('上调备用不足', 'Reserve below minimum') : tr('上调备用恢复', 'Reserve recovered')
      )
    if (a.agc !== b.agc)
      return answer(
        a.agc ? -1 : 1,
        a.agc ? tr('AGC 调节不足', 'AGC shortfall') : tr('AGC 恢复', 'AGC recovered')
      )
  }
  if (passed)
    return answer(
      passed,
      passed > 0
        ? tr('多达成 ' + passed + ' 项条件', passed + ' more conditions met')
        : tr('少达成 ' + -passed + ' 项条件', -passed + ' fewer conditions met')
    )
  if (Math.abs(energy) >= 0.05)
    return answer(
      energy,
      energy > 0
        ? tr('少失供 ' + step(energy) + ' kWh', step(energy) + ' kWh less lost')
        : tr('多失供 ' + step(energy) + ' kWh', step(energy) + ' kWh more lost')
    )
  if (Math.abs(peak) >= 0.05)
    return answer(
      peak,
      peak > 0
        ? tr('最高负载率降 ' + step(peak) + ' 个百分点', 'Peak loading down ' + step(peak) + ' pp')
        : tr('最高负载率升 ' + step(peak) + ' 个百分点', 'Peak loading up ' + step(peak) + ' pp')
    )
  if (Math.abs(reserve) >= 0.05)
    return answer(
      0,
      reserve > 0
        ? tr('多留 ' + step(reserve) + ' MW 备用', step(reserve) + ' MW more headroom')
        : tr('动用 ' + step(reserve) + ' MW 备用', step(reserve) + ' MW of reserve used')
    )
  return answer(0, tr('主要读数暂未拉开', 'Main readings still close'))
}
