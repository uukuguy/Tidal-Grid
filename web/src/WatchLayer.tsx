import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { ChevronRight, CloudFog, CloudRain, CloudSun, Flame, Moon, Snowflake, Wind } from 'lucide-react'
import type { Live } from '../../engine/runtime'
import { tr, signed } from './coach'
import { num, clock, type Panel } from './ui'
import { locale } from './i18n/locale'
import { type Sky, observedEvent } from './watchScenes'
import { paintWeather } from './watchArt'
import './watch.css'

export const skyStyle = (sky: Sky) =>
  ({
    '--sky': sky.tint,
    '--light': sky.light,
    '--exposure': sky.exposure,
  }) as CSSProperties

export function SkyIcon({ sky, size = 15 }: { sky: Sky; size?: number }) {
  const id = sky.effect
  const Icon = ['ice', 'flurries'].includes(id)
    ? Snowflake
    : ['drizzle', 'squall', 'deluge', 'front', 'showers'].includes(id)
      ? CloudRain
      : ['wall', 'dust'].includes(id)
        ? Wind
        : ['fog', 'mist', 'haze'].includes(id)
          ? CloudFog
          : id === 'embers'
            ? Flame
            : id === 'sea' || id === 'twilight'
              ? Moon
              : CloudSun
  return <Icon aria-hidden size={size} />
}

// This buffer is a lower-cost layer beneath the wires. A static frame is also
// painted with reduced motion, when the game is paused and after a replay seek.
export function WatchLayer({
  sky,
  o,
  wind,
  enabled,
  compact,
}: {
  sky: Sky
  o: Live
  wind: number
  enabled: boolean
  compact: boolean
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const state = useRef({ t: 0, drift: 0, stamp: 0, last: 0 })
  const running = enabled && o.phase === 'running'
  const minutes = (Date.parse(o.stamp) / 60000 + 8 * 60 + o.t / 60) % 1440
  const lit =
    sky.effect !== 'embers' ||
    (o.zones.B7?.unserved === 0 && o.network.buses.some((b) => b.id === 'B7' && b.supply && !b.missing))
  const scale = compact ? 0.5 : 0.75
  useLayoutEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const s = state.current
    let frame = 0
    const render = (now: number) => {
      if (running) frame = requestAnimationFrame(render)
      if (now && (document.hidden || now - s.last < 1000 / (compact ? 20 : 25))) return
      const dt = running && s.stamp && now ? Math.min(0.12, (now - s.stamp) / 1000) : 0
      if (now) s.stamp = now
      else if (!running) s.stamp = 0
      s.last = now
      s.t += dt
      s.drift += dt * wind
      ctx.setTransform(scale, 0, 0, scale, 180 * scale, 160 * scale)
      paintWeather(ctx, sky, minutes, wind, s.t, s.drift, lit)
    }
    render(0)
    return () => cancelAnimationFrame(frame)
  }, [sky, scale, wind, minutes, running, lit, compact])
  return (
    <canvas
      ref={ref}
      width={1560 * scale}
      height={1040 * scale}
      className="watchWeather"
      data-scene={sky.effect}
      data-active={running}
      data-time={clock(o)}
      aria-hidden
    />
  )
}

export function FieldSignal({
  point,
  event,
  running,
  analysis,
}: {
  point: number[]
  event: NonNullable<ReturnType<typeof observedEvent>>
  running: boolean
  analysis: boolean
}) {
  const [x, y] = point
  return (
    <g
      className="watchSignal"
      transform={'translate(' + x + ' ' + y + ')'}
      data-signal={event.kind}
      data-target={event.target}
      data-active={running}
      aria-hidden
      pointerEvents="none"
    >
      {analysis ? (
        <>
          <path d="M-32 -13v-13h13M32 -13v-13H19M32 13v13H19M-32 13v13h13" strokeWidth="3" />
          <circle r="40" strokeDasharray="17 14" strokeWidth="2" />
        </>
      ) : (
        <>
          <circle r="27" strokeWidth="3" strokeDasharray="27 14.333" />
          <circle r="41" opacity=".6" strokeWidth="2" />
        </>
      )}
    </g>
  )
}

export function SceneReadout({
  sky,
  o,
  open,
  small,
}: {
  sky: Sky
  o: Live
  open: (panel: Panel) => void
  small: boolean
}) {
  const d = o.mission?.dispatch
  const jump = d ? tr('量测对照', 'Field readings') : tr('任务简报', 'Mission brief')
  const name = sky.name[locale() === 'en' ? 1 : 0]
  const flow = d?.flow == null ? null : Math.abs(d.flow)
  return (
    <button
      type="button"
      className="watchBadge"
      data-mode={d ? 'field' : 'emergency'}
      data-compact={small}
      title={jump}
      aria-label={name + ' · ' + jump}
      onClick={() => open(d ? 'field' : 'guide')}
    >
      <span>
        <SkyIcon sky={sky} />
        {name}
      </span>
      {d && !small && (
        <>
          <b data-in-range={d.inBand}>
            Δ {signed(d.deviation)} / ±{d.limit} MW
          </b>
          <b data-in-range={d.inLimit}>
            {num(flow)} / {d.ceiling}
            {d.unit}
          </b>
        </>
      )}
      {!d && !small && <b>{tr('应急响应', 'Response')}</b>}
      <ChevronRight size={13} />
    </button>
  )
}
