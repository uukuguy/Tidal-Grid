import { Activity, ChevronRight, MapPin, Play, RadioTower, TriangleAlert } from 'lucide-react'
import { canDispatch } from '../../engine/authority'
import { availableUnits } from '../../engine/redispatch'
import type { Mission } from '../../engine/mission'
import type { Study } from '../../engine/planning'
import type { Live } from '../../engine/runtime'
import type { DialogProps } from './Dialogs'
import { tr, signed, fullCoaching } from './coach'
import { display } from './i18n/english'
import { Modal, nameOf, num, clock } from './ui'
import { balanceSheet } from './balanceSheet'
import './fieldReadings.css'

type Measures = NonNullable<Mission['dispatch']>
type Projection = NonNullable<Study['dispatch']>

export function shortReading(d: Measures | Projection) {
  const guard = d.flow === null ? '—' : Math.abs(d.flow).toFixed(1)
  return tr('偏差 ', 'Δ ') + signed(d.deviation) + '/' + d.limit + ' MW · ' + guard + '/' + d.ceiling + d.unit
}

// A centered reference band for signed error and a unipolar scale for
// absolute throughput. Always print the readings, including off-scale ones.
function Gauges({ d }: { d: Measures | Projection }) {
  const at = (n: number) => Math.max(1, Math.min(n, 99)) + '%'
  const flow = d.flow == null ? null : Math.abs(d.flow)
  return (
    <div className="callGauges">
      <div data-met={d.inBand}>
        <header>
          <span>{d.primary}</span>
          <b>{num(d.actual)} MW</b>
        </header>
        <div className="callScale" aria-hidden="true">
          <i style={{ left: '35%', width: '30%' }} />
          {d.deviation !== null && <b style={{ left: at(50 + (15 * d.deviation) / d.limit) }} />}
        </div>
        <small>
          {d.plan} ± {d.limit} MW <strong>Δ {signed(d.deviation)}</strong>
        </small>
      </div>
      <div data-met={d.inLimit}>
        <header>
          <span>{d.secondary}</span>
          <b>
            {num(flow)}
            {d.unit}
          </b>
        </header>
        <div className="callScale" aria-hidden="true">
          <i style={{ left: 0, width: '80%' }} />
          {flow !== null && <b style={{ left: at((80 * flow) / d.ceiling) }} />}
        </div>
        <small>
          ≤ {d.ceiling}
          {d.unit}{' '}
          <strong>
            {tr('余量', 'Room')} {signed(flow === null ? null : d.ceiling - flow)}
            {d.guard === 'peak' ? tr(' 点', ' pp') : ''}
          </strong>
        </small>
      </div>
    </div>
  )
}

export function StudyTargets({ s, goal }: { s: Study; goal: Mission }) {
  const d = s.dispatch,
    b = goal.budget
  const remaining = b ? b.riskSeconds - b.exposure : 0
  if (!s.criteria?.length && !d) return null
  return (
    <div className="studyTargets">
      <header>
        {tr('推演末 · 任务读数', 'At horizon · objectives')}
        {s.ramping && <small>{tr('爬坡中', 'Still ramping')}</small>}
      </header>
      {d ? (
        <>
          <Gauges d={d} />
          {b && (
            <div data-met={remaining >= d.exposure} className="studyRisk">
              <span>
                {tr('预计新增风险', 'Added time at risk')} <b>+{d.exposure} s</b>
              </span>
              <span>
                {tr('剩余额度', 'Available')} {remaining} s
              </span>
            </div>
          )}
        </>
      ) : (
        s.criteria?.map((c, i) => (
          <div className="studyCriterion" data-met={c.met} key={i}>
            <span>
              {c.met ? '✓' : '○'} {c.label}
            </span>
            <b>{c.projected}</b>
          </div>
        ))
      )}
    </div>
  )
}

function categories() {
  return [
    ['supply', tr('失供', 'Lost supply')],
    ['network', tr('运行限额', 'Grid limits')],
    ['channel', tr('通道', 'Corridor')],
    ['plan', tr('计划偏差', 'Schedule')],
  ] as const
}

export function FieldReadings({
  o,
  goal,
  seek,
  locate,
}: {
  o: Live
  goal: Mission
  seek?: (v: number) => void
  locate?: (id: string) => void
}) {
  const d = goal.dispatch,
    b = goal.budget
  if (!d || !b) return null
  const rows = categories()
  const cause = rows.find(([k]) => k === d.reason)
  return (
    <section className="fieldReadings" aria-label={tr('量测对照', 'Field readings')}>
      <header>
        <b>
          <Activity size={15} />
          {tr('两项考核指标', 'Operating targets')}
        </b>
        <span>{clock(o, goal.handover.elapsed)}</span>
      </header>
      <Gauges d={d} />
      <div className="callRisk">
        <header>
          <span>
            {tr('风险累计', 'Time at risk')}{' '}
            <b>
              {b.exposure} / {b.riskSeconds} s
            </b>
          </span>
          {cause && !seek ? (
            <span className="amber">
              <TriangleAlert size={14} />
              {cause[1]}
            </span>
          ) : (
            <span>
              {tr('已用令', 'Orders')} {b.used} / {b.orders}
            </span>
          )}
        </header>
        <div className="riskBar" aria-hidden="true">
          {rows.map(([k]) => (
            <i
              key={k}
              data-part={k}
              style={{ width: (100 * d.causes[k]) / Math.max(b.riskSeconds, b.exposure) + '%' }}
            />
          ))}
        </div>
        <div className="riskParts">
          {rows.map(([k, label]) => (
            <small key={k}>
              <i data-part={k} />
              {label} {d.causes[k]}s
            </small>
          ))}
        </div>
      </div>
      {[...d.shocks].reverse().map((s, j) => {
        const a = s.before,
          c = s.after
        const change = [
          [tr('负荷', 'Load'), a.load, c.load],
          [tr('发电', 'Gen.'), a.generation, c.generation],
          [tr('失供', 'Unserved'), a.loss, c.loss],
          [tr('备用', 'Reserve'), a.reserve, c.reserve],
          [tr('计划偏差', 'Error'), a.deviation, c.deviation],
        ] as const
        return (
          <details className="shock" open={j === 0} key={s.after.v}>
            <summary>
              <ChevronRight size={15} />
              {clock(o, c.t)} · {nameOf(o, s.id)} <b>{s.risk} s</b>
            </summary>
            <table>
              <thead>
                <tr>
                  <th>MW</th>
                  <th>{tr('扰动前', 'Before')}</th>
                  <th>{tr('扰动后', 'After')}</th>
                  <th>Δ</th>
                </tr>
              </thead>
              <tbody>
                {change.map(([label, from, to]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    <td>{num(from)}</td>
                    <td>{num(to)}</td>
                    <td>{signed(from == null || to == null ? null : to - from)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <footer>
              {seek ? (
                <button onClick={() => seek(c.v)}>
                  <Play size={13} />
                  {tr('回到扰动', 'Replay event')}
                </button>
              ) : (
                locate && (
                  <button onClick={() => locate(s.id)}>
                    <MapPin size={14} />
                    {tr('定位设备', 'Locate')}
                  </button>
                )
              )}
              {s.clear &&
                (seek ? (
                  <button onClick={() => seek(s.clear!.v)}>
                    {tr('首次达标', 'First in range')} {clock(o, s.clear.t)} <Play size={13} />
                  </button>
                ) : (
                  <span>
                    {tr('首次达标', 'First in range')} {clock(o, s.clear.t)}
                  </span>
                ))}
            </footer>
          </details>
        )
      })}
      <small>
        {tr(
          '风险按失供、运行限额、通道、计划偏差的顺序归因，每秒只计一次。',
          'Each second counts once. Lost supply takes precedence, then grid limits, corridor and schedule.'
        )}
      </small>
    </section>
  )
}

export function Resources({ p }: { p: DialogProps }) {
  const { o, open, select, readOnly, replay, selected } = p
  if (!o.mission || o.mode !== 'practice' || replay || o.mission.complete || o.mission.handover.early)
    return null
  const idle = availableUnits(o, [])
  const units = o.units.filter((u) => canDispatch(o.authority, u.id))
  const ties = o.dc.filter((u) => canDispatch(o.authority, u.id))
  const rows = [
    ...units.map((u) => ({ ...u, ready: idle.includes(u) })),
    ...ties.map((u) => ({
      ...u,
      min: 0,
      cap: u.cap,
      ready: u.online && !u.lock && !o.pending.some((r) => r.command.intent.target === u.id),
    })),
  ]
  if (!rows.length) return null
  return (
    <details className="resources" open={!!o.mission.dispatch || !!o.intro}>
      <summary>
        <RadioTower size={15} />
        {tr('本席可调资源', 'Your controls')}{' '}
        <small>{p.drafting ? tr('点击设备拟令', 'Select to draft') : tr('查看设备', 'Inspect')}</small>
      </summary>
      <div className="resourceRow">
        <span>MW</span>
        <span>{tr('实发', 'Actual')}</span>
        <span>{tr('可降', 'Down')}</span>
        <span>{tr('可增', 'Up')}</span>
        <span>{tr('延迟', 'Delay')}</span>
        <span>MW/s</span>
      </div>
      {rows.map((u) => (
        <button
          className="resourceRow"
          key={u.id}
          disabled={readOnly}
          data-asset={u.id}
          data-selected={selected === u.id}
          onClick={() => {
            open(null)
            select(u.id)
          }}
        >
          <b>{display(u.name)}</b>
          <span>{num(u.p, 1)}</span>
          {u.ready && u.p != null ? (
            <>
              <span>{num(Math.max(0, u.p - u.min))}</span>
              <span>{num(Math.max(0, u.cap - u.p))}</span>
            </>
          ) : (
            <span className="resourceLock">{tr('受限', 'Unavailable')}</span>
          )}
          <span>{u.delay}s</span>
          <span>{num(u.ramp)}</span>
        </button>
      ))}
      <small>
        {tr(
          '增减量按当前实发与上下限计算。拟令时输入目标总值，先等执行延迟，再按 MW/s 爬坡。',
          'Up and down show room from actual output. Enter a total setpoint. Output ramps in MW/s after the delay.'
        )}
      </small>
    </details>
  )
}

export function FieldLink({ p }: { p: DialogProps }) {
  const { o, open } = p
  if (!o.mission) return null
  const d = o.mission.dispatch
  return (
    <button className="fieldLink" onClick={() => open('field')}>
      <Activity size={16} />
      <b>{tr('量测对照', 'Field readings')}</b>
      <span>{d ? shortReading(d) : tr('功率平衡与可调资源', 'Balance and available resources')}</span>
      <ChevronRight size={16} />
    </button>
  )
}

export function Balance({ o }: { o: Live }) {
  const s = o.summary
  const { valid, direction, magnitude, served } = balanceSheet(s)
  const rows = [
    [tr('本地发电', 'Generation'), num(s.generation)],
    [
      direction < 0
        ? tr('净送出', 'Net export')
        : direction > 0
          ? tr('净受入', 'Net import')
          : tr('外部交换', 'Exchange'),
      num(magnitude),
    ],
    [tr('已供负荷', 'Served load'), num(served)],
    [tr('网损', 'Losses'), valid ? num(s.losses) : '—'],
  ]
  return (
    <section className="liveBalance">
      <header>
        {tr('有功平衡', 'Power balance')} · MW{' '}
        <small>
          {tr('平衡残差', 'Residual')} {s.balance?.toExponential(1) ?? '—'}
        </small>
      </header>
      <div>
        {rows.map(([name, value], j) => (
          <div key={name}>
            <em>{['', direction < 0 ? '−' : '+', '=', '+'][j]}</em>
            <small>{name}</small>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <small>
        {valid ? (
          <>
            {tr('已供负荷', 'Served load')} = {tr('需求 ', 'Demand ')}
            {num(s.demand)} − {tr('失供 ', 'Unserved ')}
            {num(s.unserved)} = {num(served)} MW
            <br />
            {tr(
              '外部电网补足差额或接收余电。读数四舍五入。准静态潮流不模拟频率变化。',
              'An external grid supplies the difference or takes excess power. Values are rounded. Quasi-static power flow does not model frequency changes.'
            )}
          </>
        ) : (
          tr('供电状态待核，暂无法核对有功平衡。', 'Power balance is unavailable until supply is verified.')
        )}
      </small>
    </section>
  )
}

function SwitchPaths({ p }: { p: DialogProps }) {
  const { o, open, select } = p
  const rows = o.network.edges.filter(
    (e) =>
      canDispatch(o.authority, e.id) &&
      e.kind !== 'transformer' &&
      (e.unavailable || e.positions.includes(false))
  )
  if (!rows.length) return null
  function side(id: string) {
    const bus = o.network.buses.find((a) => a.id === id)
    return !bus || bus.missing
      ? tr('缺测', 'Unknown')
      : bus.supply === 0
        ? tr('无电', 'Dead')
        : bus.vm == null
          ? '—'
          : num(bus.vm, 3) + ' pu'
  }
  return (
    <details className="resources paths" open={o.summary.unserved > 0}>
      <summary>
        <RadioTower size={14} />
        {tr('断开路径', 'Open paths')} · {rows.length} <small>{tr('两端状态', 'Check both ends')}</small>
      </summary>
      {rows.map((e) => (
        <button
          key={e.id}
          onClick={() => {
            open(null)
            select(e.id)
          }}
          data-path={e.id}
          className="pathRow"
        >
          <b>
            {e.name}
            <small>
              {e.unavailable
                ? tr('退出', 'Out')
                : e.locks.some(Boolean)
                  ? tr('有闭锁', 'Locked')
                  : e.positions.map((on) => (on ? tr('合', 'Closed') : tr('分', 'Open'))).join(' / ')}
            </small>
          </b>
          {[e.from, e.to].map((id, i) => (
            <span key={i}>
              {nameOf(o, id)}
              <small>{side(id)}</small>
            </span>
          ))}
          <ChevronRight size={15} />
        </button>
      ))}
      <small>
        {tr(
          '这里只列出本席范围内断开的线路与母联。核对退出原因和操作权限，先推演复电后的载流。',
          'Open lines and couplers on this desk. Check the cause and authority, then study loading after restoration.'
        )}
      </small>
    </details>
  )
}

export function FieldPanel({ p }: { p: DialogProps }) {
  const { o, open, select, learning } = p
  const goal = o.mission,
    d = goal?.dispatch
  if (!goal) return null
  const locate = (id: string) => {
    open(null)
    select(id)
  }
  const active = !p.replay && !goal.complete && !goal.handover.early
  const suggestion =
    o.summary.unserved > 0
      ? tr(
          '先看失供。核对断开路径两端的电压。恢复供电还会改变净受入，复电后重新读表。',
          'Check unserved load and voltage on both sides of each open path. Restoring supply also changes net imports. Read the meters again.'
        )
      : d
        ? d.inBand
          ? tr(
              '偏差已进计划带。检查通道、供电、备用和复稳计时，再决定要不要动作。',
              'The schedule is in range. Check corridor loading, supply, reserve and hold progress before acting.'
            )
          : d.deviation == null
            ? tr('量测不足，先看事件记录。', 'Missing readings. Check the event log.')
            : tr(
                '偏差 = 实测 − 计划。以 ' +
                  num(Math.abs(d.deviation), 0) +
                  ' MW 为试算量，尝试在受端' +
                  (d.deviation > 0 ? '增加' : '减少') +
                  '出力。换另一组电源试算，比较通道余量。',
                'Error = actual − schedule. Study roughly ' +
                  num(Math.abs(d.deviation), 0) +
                  ' MW ' +
                  (d.deviation > 0 ? 'more' : 'less') +
                  ' generation in the receiving area. Try another allocation and compare margins.'
              )
        : o.intro
          ? tr(
              '核对云港三台机组的增发总量和交流受入。选择下方机组，用当前实发加上你分给它的增发量。',
              'Check output gains across the three Yungang plants and AC imports. Select a plant below. Add its share to its current output.'
            )
          : display(goal.hint)
  return (
    <Modal
      title={tr('量测对照', 'Field readings')}
      kicker={display(o.course.title) + ' / ' + clock(o)}
      help={d ? 'field' : 'balance'}
      cls="fieldPanel"
      close={() => open(null)}
    >
      {d ? (
        <FieldReadings o={o} goal={goal} locate={locate} />
      ) : (
        <>
          {goal.detail && (
            <div className="fieldGoal">
              <b>{goal.detail.description}</b>
              <span>{goal.detail.reading}</span>
            </div>
          )}
          <Balance o={o} />
        </>
      )}
      {active && fullCoaching(o, learning.coaching) && <p className="coachInline">{suggestion}</p>}
      {o.summary.unserved > 0 && <SwitchPaths p={p} />}
      <Resources p={p} />
      {o.summary.unserved <= 0 && <SwitchPaths p={p} />}
      {d && <Balance o={o} />}
      <div className="modalFoot">
        <button className="secondary" onClick={() => open('guide')}>
          任务简报
        </button>
        <button className="primary" onClick={() => open(null)}>
          {tr('返回驾驶舱', 'Back to cockpit')}
        </button>
      </div>
    </Modal>
  )
}
