import { Award, ChevronRight, Waves, Check } from 'lucide-react'
import type { Live } from '../../engine/runtime'
import type { Tier } from '../../engine/difficulty'
import { type Relay, relayPlan, type RelayBlock, type RelayReading } from '../../engine/relay'
import { time, num, clock } from './ui'
import { tr } from './coach'
import book from 'virtual:briefings'
import './relay.css'

const name = (route: Relay) => (route === 'early' ? tr('先冲高', 'Early crest') : tr('后冲高', 'Late crest'))
const band = (w: { low: number; high: number }) => '+' + w.low + '–' + w.high
const why = (b: RelayBlock) =>
  ({
    meter: tr('量测缺失', 'Meter gap'),
    overload: tr('线路过载', 'Overload'),
    supply: tr('失供', 'Outage'),
    voltage: tr('电压越限', 'Voltage'),
    reserve: tr('备用不足', 'Reserve'),
    transfer: tr('交换越限', 'Transfer'),
    agc: tr('AGC 缺额', 'AGC gap'),
    pending: tr('指令待执行', 'Pending'),
    band: tr('出力越界', 'Off band'),
  })[b]
const title = () => tr('追峰接力', 'Peak relay')
const rule = () =>
  tr(
    '按本地实际出力比开班多出的 MW 核对。无待执行令、量测完整、供电安全才计时。每段可反复尝试。三星交班并完成两段可得接力章，未完成不扣星。',
    'Use actual local generation above the opening MW. Stay in limits with complete readings and no pending orders. Retry within each window. Finish both with a three-star handover for a medal. Missing one costs no stars.'
  )
type PreviewProps = { course: string; tier: Tier; route: Relay }
export function RelayPreview({ course, tier, route }: PreviewProps) {
  const q = relayPlan(route, book.peakTargets[course], tier)
  return (
    <section className="relayInfo">
      <strong>
        <Waves size={16} />
        {title()} · {name(route)} · {tr('每段稳住 ', 'Hold each ')}
        {q.hold}s
      </strong>
      <div>
        {q.windows.map((w) => (
          <span key={w.from}>
            <small>
              {tr('开班后 ', 'Elapsed ')}
              {time(w.from)}–{time(w.to)}
            </small>
            {band(w)} MW
          </span>
        ))}
      </div>
      <p>{rule()}</p>
    </section>
  )
}
export function RelayChoice({
  course,
  tier,
  route,
  medals,
  choose,
}: Omit<PreviewProps, 'route'> & { route?: Relay; medals: Set<string>; choose: (r?: Relay) => void }) {
  const q = route && relayPlan(route, book.peakTargets[course], tier)
  return (
    <section className="relayChoice">
      <div role="group" aria-label={title()}>
        <strong>
          {title()}
          <small>{medals.size}/16</small>
        </strong>
        {([undefined, 'early', 'late'] as const).map((r) => (
          <button
            type="button"
            key={r ?? 'normal'}
            onClick={() => choose(r)}
            data-relay-choice={r ?? 'normal'}
            aria-pressed={r === route}
          >
            {r ? name(r) : tr('常规', 'Regular')}
            {r && medals.has(course + '/' + r) && (
              <Award size={14} aria-label={tr('已获章', 'Medal earned')} />
            )}
          </button>
        ))}
      </div>
      <small>
        {q
          ? band(q.windows[0]) +
            ' → ' +
            band(q.windows[1]) +
            ' MW · ' +
            tr('各稳住 ', 'Hold each ') +
            q.hold +
            's'
          : tr(
              '可选加练 · 两段增发均达标并三星交班可获章',
              'Optional · match two output bands and earn 3★ for a medal'
            )}
      </small>
    </section>
  )
}
export function RelayReport({
  relay: r,
  ended,
  seek,
}: {
  relay: RelayReading
  ended: boolean
  seek?: (v: number) => void
}) {
  return (
    <section className="relayInfo" data-relay-earned={r.earned}>
      <strong>
        <Award size={16} />
        {title()} · {name(r.side)} ·{' '}
        {r.earned
          ? tr('已获接力章', 'Medal earned')
          : r.count === 2
            ? tr('还需三星交班', '3★ handover required')
            : tr('已达成 ', 'Met ') + r.count + '/2'}
      </strong>
      <div>
        {r.windows.map((w) => (
          <span key={w.from} data-window={w.status}>
            <small>
              {tr('开班后 ', 'Elapsed ')}
              {time(w.from)}–{time(w.to)}
            </small>
            <b>{band(w)} MW</b>
            {w.seal ? (
              seek ? (
                <button onClick={() => seek(w.seal!.v)}>
                  <Check size={14} />
                  {time(w.seal.t)} · {tr('回看', 'Replay')}
                </button>
              ) : (
                <small>✓ {time(w.seal.t)}</small>
              )
            ) : (
              <small>
                {ended || w.status === 'missed' ? tr('错过', 'Missed') : tr('最长', 'Best')} · {w.best}/
                {r.hold}s
              </small>
            )}
            {!w.seal &&
              w.interrupted &&
              (seek ? (
                <button className="relayCut" onClick={() => seek(w.interrupted!.v)}>
                  {time(w.interrupted.t)} · {why(w.interrupted.reason)} <ChevronRight size={13} />
                </button>
              ) : (
                <small className="relayCut">
                  {time(w.interrupted.t)} · {why(w.interrupted.reason)}
                </small>
              ))}
          </span>
        ))}
      </div>
      {r.block && !ended && r.count < 2 && (
        <p className="relayCut">
          {tr('暂不计时', 'Hold blocked')} · {why(r.block)}
        </p>
      )}
      <p>{rule()}</p>
    </section>
  )
}
export function RelayStrip({ relay: r, open, o }: { relay: RelayReading; open: () => void; o: Live }) {
  const active = r.windows.find((w) => w.status === 'open' || w.status === 'waiting')
  const k = r.windows.indexOf(active!)
  const hold = active?.held ?? 0
  const running = active?.status === 'open'
  const focus = active
    ? r.value === null || !r.available
      ? 'check'
      : r.value < active.low
        ? 'low'
        : r.value > active.high
          ? 'high'
          : 'in'
    : 'end'
  const timer = active ? (running ? active.to : active.from) - r.now : 0
  return (
    <button
      className="relayStrip"
      onClick={open}
      data-aim={focus}
      data-relay-window={k}
      title={active ? clock(o, active.from) + '–' + clock(o, active.to) + ' · ' + rule() : rule()}
    >
      <span className="relayLabel">
        <Waves size={16} />
        {active && r.block ? <span className="relayCut">{why(r.block)}</span> : title()} <b>{r.count}/2</b>
      </span>
      {active ? (
        <>
          <strong>
            {tr('实增 ', 'Gain ')}
            {num(r.value)} <span> / {band(active)} MW</span>
          </strong>
          <em>
            {running ? tr('余 ', 'Left ') : tr('距开窗 ', 'In ')}
            {timer}s
          </em>
          <span
            className="relayHold"
            style={{ '--held': (hold / r.hold) * 100 + '%' } as React.CSSProperties}
          >
            {hold}/{r.hold}s
          </span>
          <span className="relayNext">
            {focus === 'check'
              ? tr('暂不计时', 'Hold blocked')
              : k === 0
                ? tr('下段 ', 'Next ') + band(r.windows[1]) + ' MW'
                : tr('末段', 'Last window')}
          </span>
        </>
      ) : (
        <strong>
          {r.earned
            ? tr('已获接力章', 'Relay medal earned')
            : r.count === 2
              ? tr('两段完成 · 守至三星交班', 'Both met · secure a 3★ handover')
              : tr('加练结束 · 三星条件不变', 'Relay ended · star rules unchanged')}
        </strong>
      )}
      <ChevronRight size={14} />
    </button>
  )
}
