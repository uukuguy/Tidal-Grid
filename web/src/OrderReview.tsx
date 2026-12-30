import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  Activity,
  ArrowUpRight,
  ChartNoAxesCombined,
  GitFork,
  LocateFixed,
  LoaderCircle,
  StepForward,
  X,
} from 'lucide-react'
import type { Live } from '../../engine/runtime'
import type { OrderImpact } from '../../engine/orderImpact'
import { call } from './client'
import { tr } from './coach'
import { display } from './i18n/english'
import { effect, type Reading } from './impactReading'
import { clock, intentText, nameOf, num } from './ui'
import './orderReview.css'

type Pair = { result?: OrderImpact; original?: OrderImpact }
type Props = {
  o: Live
  covered: boolean
  replaying: boolean
  busy: boolean
  run: (op: string, data?: unknown) => void
  retry: (v: number) => void
  original: (id: string) => void
  select: (id: string) => void
  children: ReactNode
}
function Trace({ view }: { view: OrderImpact }) {
  const { actual, reference, t, start } = view
  const all = actual.trace.concat(reference.trace)
  const loss = all.some((x) => x.loss > 0.05)
  const y = (x: Reading['trace'][number]) => (loss ? x.loss : (x.peak ?? 0))
  const lo = loss ? 0 : Math.floor(Math.min(...all.map(y)) - 0.5)
  const hi = Math.ceil(Math.max(...all.map(y)) + 0.5)
  const plot = (v: Reading) =>
    v.trace
      .map((x, i) => {
        const px = ((x.t - start) / Math.max(1, t - start)) * 320
        const py = 38 - ((y(x) - lo) / Math.max(1, hi - lo)) * 35
        return i ? 'H' + px + 'V' + py : 'M' + px + ',' + py
      })
      .join(' ')
  return (
    <div className="afterTrace" aria-hidden="true">
      <span>{loss ? tr('失供 MW', 'Loss MW') : tr('负载峰值 %', 'Peak %')}</span>
      <svg viewBox="0 0 320 42" preserveAspectRatio="none">
        <path className="actual" d={plot(actual)} />
        <path className="prior" d={plot(reference)} />
      </svg>
      <span>
        {hi}
        <br />
        {lo}
      </span>
    </div>
  )
}
function Risk({ r }: { r: Reading }) {
  const names = [
    r.loss > 0 && tr('失供', 'Outage'),
    r.hot > 0 && tr('过载', 'Overload'),
    r.voltage > 0 && tr('电压', 'Voltage'),
    r.low && tr('备用', 'Reserve'),
    r.agc && 'AGC',
    r.exchange && tr('断面', 'Transfer'),
  ].filter(Boolean)
  return (
    <span data-safe={r.safe}>
      {r.safe ? tr('限内', 'In limits') : names.join(' · ') || tr('待核对', 'Check')}
    </span>
  )
}
function Readings({ view, o, locate }: { view: OrderImpact; o: Live; locate: (id: string) => void }) {
  const { actual: a, reference: b, mode, t, start } = view
  const delta = effect(view)
  const parent = mode === 'parent'
  const row = (title: string, values: (r: Reading) => ReactNode) => (
    <div>
      <span>{title}</span>
      <b>{values(b)}</b>
      <b>{values(a)}</b>
    </div>
  )
  const peak = (r: Reading) =>
    r.line ? (
      <button
        className="afterPoint"
        data-peak={r.line}
        title={display(nameOf(o, r.line))}
        onClick={() => locate(r.line)}
      >
        {num(r.peak)}% <span>{r.line}</span>
        <LocateFixed size={12} />
      </button>
    ) : (
      num(r.peak) + '%'
    )
  const focus = a.conditions?.findIndex(
    (c, i) => c.ok !== b.conditions?.[i]?.ok || c.reading !== b.conditions?.[i]?.reading
  )
  const idx = focus !== undefined && focus >= 0 ? focus : 0
  return (
    <div data-compare-mode={mode} data-compare-at={t}>
      <div className="afterSignal" data-effect={delta.tone}>
        <strong>{delta.text}</strong>
        <span>
          {clock(o, start)} → {clock(o, t)}
        </span>
      </div>
      {t > start && <Trace view={view} />}
      <div className="afterTable">
        <div className="afterLegend">
          <span>+{t - start} s</span>
          <b>{parent ? tr('原局', 'Original') : tr('不下此令', 'Without')}</b>
          <b>{parent ? tr('重试', 'Retry') : tr('本局实测', 'Actual')}</b>
        </div>
        {row(tr('运行状态', 'Limits'), (r) => (
          <Risk r={r} />
        ))}
        {row(tr('失供 MW', 'Unserved MW'), (r) => num(r.loss))}
        {row(tr('最高负载率', 'Peak load'), peak)}
        {row(tr('上调备用 MW', 'Reserve MW'), (r) => num(r.reserve))}
        {(a.kWh > 0.05 || b.kWh > 0.05) && row(tr('少供电量 kWh', 'Lost kWh'), (r) => num(r.kWh))}
        {(a.hotSeconds > 0 || b.hotSeconds > 0) &&
          row(tr('过载累计', 'Overload'), (r) => r.hotSeconds + ' s')}
        {(a.voltage > 0 || b.voltage > 0) && row(tr('电压越限', 'Voltage violations'), (r) => r.voltage)}
        {a.conditions?.length && b.conditions?.length ? (
          <div className="afterGoal">
            <span>
              {tr('目标', 'Goal')} {a.met}/{a.total}
            </span>
            <b data-safe={b.conditions[idx].ok}>{display(b.conditions[idx].reading)}</b>
            <b data-safe={a.conditions[idx].ok}>{display(a.conditions[idx].reading)}</b>
          </div>
        ) : null}
      </div>
      <p>
        {parent
          ? tr(
              '从分支起比较两局实测。只比共同走过的前 30 秒。',
              'Both runs, up to the last shared sample in the first 30 s.'
            )
          : tr(
              '重算令后最多 30 秒。仅移除这一令，保留此前指令和已发生的外部扰动。',
              'Replays up to 30 s already played. Keeps earlier orders and external events, omitting this order.'
            )}
      </p>
    </div>
  )
}
export function OrderReview({ o, busy, covered, replaying, run, retry, original, select, children }: Props) {
  const [open, show] = useState(false)
  const [duel, compare] = useState(false)
  const [reply, set] = useState<{ v: number; pair?: Pair; error?: boolean }>()
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const order = o.lastOrder
  const play = o.phase === 'running'
  const eligible =
    !replaying &&
    o.mode === 'practice' &&
    (order || o.parent) &&
    o.measuredAt === o.t &&
    o.phase !== 'exception'
  const visible = eligible && !covered && open
  const fresh = reply?.v === o.version ? reply : undefined
  const pair = fresh?.pair
  const active = duel ? (pair?.original ?? pair?.result) : (pair?.result ?? pair?.original)
  const ready = order && o.phase === 'paused' && o.t < Math.min(order.at + 30, o.duration)
  const dismiss = () => {
    show(false)
    btn.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    if (covered || !eligible) show(false)
  }, [covered, !!eligible])
  useEffect(() => {
    if (!visible) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopImmediatePropagation()
        dismiss()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [!!visible])
  useEffect(() => {
    if (!visible || play || fresh) return
    let keep = true
    call<Pair>('order-impact', o.id, { version: o.version }).then(
      (pair) => {
        if (keep) set({ v: o.version, pair })
      },
      () => {
        if (keep) set({ v: o.version, error: true })
      }
    )
    return () => {
      keep = false
    }
  }, [!!visible, play, o.version, o.id, fresh])
  useEffect(() => {
    if (visible) panel.current?.focus({ preventScroll: true })
  }, [!!visible])
  // The coach and rules have variable heights in both languages. Anchor
  // to the real map edge so neither can steal pointer events from Retry.
  useLayoutEffect(() => {
    const panelEl = panel.current
    const rail = btn.current?.parentElement
    const board = rail?.parentElement?.querySelector('.board')
    if (!visible || !panelEl || !rail || !board) return
    const place = () => {
      const bounds = board.getBoundingClientRect()
      panelEl.style.setProperty(
        '--coach-gap',
        Math.max(0, rail.getBoundingClientRect().top - bounds.bottom) + 'px'
      )
      panelEl.style.setProperty('--board-room', Math.max(156, bounds.height - 16) + 'px')
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(board)
    observer.observe(rail)
    window.addEventListener('resize', place)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [!!visible])
  if (!eligible) return <>{children}</>
  const label = order ? tr('本令回看', 'Order impact') : tr('原局对照', 'Compare runs')
  const until = Math.min(order ? order.at + 30 : 0, o.duration)
  return (
    <div className="impactRail">
      {children}
      <button
        ref={btn}
        type="button"
        className="impactOpen"
        aria-expanded={!!visible}
        aria-label={label}
        title={tr(
          '暂停并对照已走过的时间，可从令前另开一局',
          'Pause and compare elapsed time, or retry from just before this order'
        )}
        onClick={() => {
          if (open) {
            dismiss()
            return
          }
          if (play) run('pause')
          compare(!order)
          show(true)
        }}
        disabled={busy}
      >
        <ChartNoAxesCombined size={16} />
        <span>{label}</span>
        <span className="impactSmall">{tr('对照', 'Delta')}</span>
      </button>
      {visible && (
        <div
          ref={panel}
          role="region"
          tabIndex={-1}
          aria-label={label}
          className="afterCard"
          onKeyDown={(e) => {
            if (e.code === 'Space') e.stopPropagation()
          }}
        >
          <div className="afterHead">
            <Activity size={17} />
            <strong>{label}</strong>
            <button aria-label={tr('收起对照', 'Close comparison')} onClick={dismiss}>
              <X size={16} />
            </button>
          </div>
          <div className="afterBody">
            {!!(pair?.original && pair.result) && (
              <div className="afterTabs">
                <button aria-pressed={!duel} onClick={() => compare(false)}>
                  {tr('少下这一令', 'Without order')}
                </button>
                <button aria-pressed={duel} onClick={() => compare(true)}>
                  {tr('对照原局', 'Vs original')}
                </button>
              </div>
            )}
            {order && active?.mode !== 'parent' && (
              <button
                className="afterAsset"
                onClick={() => {
                  show(false)
                  select(order.intent.target)
                }}
              >
                <span>{display(intentText(o, order.intent))}</span>
                <small>
                  {order.status === 'pending'
                    ? tr('待执行', 'Pending')
                    : order.status === 'failed'
                      ? tr('执行失败', 'Failed')
                      : tr('已执行', 'Executed')}
                </small>
                <ArrowUpRight size={15} />
              </button>
            )}
            {play ? (
              <p>{tr('暂停后核对读数。', 'Pause to compare readings.')}</p>
            ) : !fresh ? (
              <div className="afterWait" role="status">
                <LoaderCircle size={19} />
                {tr('同一时刻潮流复算中…', 'Solving the same interval…')}
              </div>
            ) : active ? (
              <Readings
                view={active}
                o={o}
                locate={(id) => {
                  show(false)
                  select(id)
                }}
              />
            ) : (
              <p role="status">
                {fresh.error
                  ? tr('对照暂不可用，请稍后重试。', 'Comparison unavailable. Try again.')
                  : tr('缺少同期的有效量测，无法对照。', 'No matching, verified readings available.')}
              </p>
            )}
            {active?.mode === 'parent' && o.parent && (
              <button
                className="afterAsset"
                data-order-original
                disabled={busy || play}
                onClick={() => original(o.parent!.id)}
              >
                <span>{tr('回到原局', 'Return to original')}</span>
                <small>{tr('保留本次重试', 'Keep this retry')}</small>
                <ArrowUpRight size={15} />
              </button>
            )}
            {order && active?.mode !== 'parent' && order.status === 'pending' && (
              <p className="afterNote">
                {tr('尚未生效，预计还需 ', 'Not yet effective. Due in ')}
                {Math.max(0, order.due - o.t)} s
              </p>
            )}
            {order &&
              active?.mode !== 'parent' &&
              order.status === 'executed' &&
              ['dc', 'generator'].includes(order.intent.kind) &&
              ready && (
                <p className="afterNote">
                  {tr(
                    '机组按爬坡率跟踪目标，留意实测和备用变化。',
                    'Output ramps toward the target. Check delivery and reserve.'
                  )}
                </p>
              )}
          </div>
          <div className="afterActions">
            {ready && (
              <button
                disabled={busy || !fresh}
                data-order-step
                onClick={() => run('follow-order', { version: o.version })}
              >
                <StepForward size={14} />
                {tr('值守至变化', 'Watch')}
                {' ≤ '}
                {until - o.t}s
              </button>
            )}
            {order && (
              <button
                data-order-retry
                title={tr('从这条指令下达前开新分支，保留原局', 'Keep this run and fork before this order')}
                disabled={busy || play}
                onClick={() => retry(order.before)}
              >
                <GitFork size={15} />
                {tr('令前重试 · 留原局', 'Retry · keep original')}
              </button>
            )}
            {play && (
              <button disabled={busy} onClick={() => run('pause')}>
                {tr('暂停', 'Pause')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
