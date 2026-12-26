import { hasWatch, watchHour, type WatchId } from '../../engine/watchHours'
import type { Live } from '../../engine/runtime'
import { locale } from './i18n/locale'

export type Effect =
  | 'squall'
  | 'drizzle'
  | 'fog'
  | 'ice'
  | 'embers'
  | 'wall'
  | 'deluge'
  | 'glow'
  | 'front'
  | 'dawn'
  | 'sunrise'
  | 'sea'
  | 'mist'
  | 'dust'
  | 'showers'
  | 'haze'
  | 'flurries'
  | 'twilight'
export type Sky = {
  effect: Effect
  name: [string, string]
  tint: string
  light: string
  exposure: number
}
// Describes only the setting. Nothing in the table encodes an incident site,
// branch, seed, magnitude, remedy or the time of a future event.
export const skies: Record<WatchId, Sky> = {
  'alert-isles': {
    effect: 'squall',
    name: ['海峡风雨', 'Strait squall'],
    tint: '#113c59',
    light: '#76dbee',
    exposure: 0.81,
  },
  'alert-metro': {
    effect: 'drizzle',
    name: ['午夜细雨', 'Midnight rain'],
    tint: '#172452',
    light: '#9f9bff',
    exposure: 0.73,
  },
  'alert-harbor': {
    effect: 'fog',
    name: ['港湾海雾', 'Harbor fog'],
    tint: '#194557',
    light: '#aad6d2',
    exposure: 0.84,
  },
  'alert-ridge': {
    effect: 'ice',
    name: ['山口暴雪', 'Pass blizzard'],
    tint: '#113367',
    light: '#85f0e0',
    exposure: 0.89,
  },
  'alert-works': {
    effect: 'embers',
    name: ['钢城炉光', 'Furnace glow'],
    tint: '#281e38',
    light: '#ff9456',
    exposure: 0.83,
  },
  'alert-plains': {
    effect: 'wall',
    name: ['强沙尘', 'Sandstorm'],
    tint: '#904621',
    light: '#ffc36c',
    exposure: 1.03,
  },
  'alert-valley': {
    effect: 'deluge',
    name: ['峡谷暴雨', 'Gorge downpour'],
    tint: '#122955',
    light: '#7ebded',
    exposure: 0.76,
  },
  'alert-flex': {
    effect: 'glow',
    name: ['双城暮色', 'City afterglow'],
    tint: '#673654',
    light: '#ffa964',
    exposure: 0.92,
  },
  'alert-union': {
    effect: 'front',
    name: ['东岸雨带', 'Eastern rain band'],
    tint: '#173659',
    light: '#87bbfa',
    exposure: 0.81,
  },
  'dispatch-harbor': {
    effect: 'dawn',
    name: ['江口晨曦', 'Estuary dawn'],
    tint: '#67456b',
    light: '#ffba7d',
    exposure: 1.03,
  },
  'dispatch-union': {
    effect: 'sunrise',
    name: ['晨光云隙', 'Morning breaks'],
    tint: '#17555a',
    light: '#ffeaa4',
    exposure: 1.02,
  },
  'dispatch-isles': {
    effect: 'sea',
    name: ['海上月色', 'Moonlit sea'],
    tint: '#112956',
    light: '#80c1ff',
    exposure: 0.83,
  },
  'dispatch-valley': {
    effect: 'mist',
    name: ['江面晨雾', 'River mist'],
    tint: '#206768',
    light: '#d2f1df',
    exposure: 1.07,
  },
  'dispatch-plains': {
    effect: 'dust',
    name: ['风卷浮沙', 'Blowing sand'],
    tint: '#985329',
    light: '#ffda79',
    exposure: 1.06,
  },
  'dispatch-metro': {
    effect: 'showers',
    name: ['夜间阵雨', 'Night showers'],
    tint: '#161947',
    light: '#8dbdff',
    exposure: 0.79,
  },
  'dispatch-works': {
    effect: 'haze',
    name: ['午后热霾', 'Heat haze'],
    tint: '#76534a',
    light: '#ffc576',
    exposure: 1.05,
  },
  'dispatch-ridge': {
    effect: 'flurries',
    name: ['雪线冷锋', 'Cold front'],
    tint: '#244570',
    light: '#e8b6c5',
    exposure: 0.98,
  },
  'dispatch-flex': {
    effect: 'twilight',
    name: ['湖上薄暮', 'Lake twilight'],
    tint: '#332e61',
    light: '#c098fa',
    exposure: 0.9,
  },
}
export function setting(id: string) {
  if (hasWatch(id)) return skies[id]
}
export function conditions(id: string) {
  return hasWatch(id) ? watchHour(id) + ' · ' + skies[id].name[locale() === 'en' ? 1 : 0] : ''
}
export function practiceSky(o: Live) {
  return o.mode === 'practice' && o.mission?.budget ? setting(o.course.id) : undefined
}

// Both presentation and reporting are derived from the measured frame. The
// two state changes in a field call occur at the same simulation second.
export function observedEvent(o: Pick<Live, 'alarms' | 'measuredAt' | 'logs'>) {
  const alarms = o.alarms.filter(
    (a) => a.since <= o.measuredAt && a.acked === null && /^(trip|derate|missing):/.test(a.id)
  )
  const alarm = alarms.sort((a, b) => b.since - a.since)[0]
  if (alarm) return { target: alarm.target, at: alarm.since, kind: 'alarm' as const }
  // Only an executed device operation or a disturbance can shift the focus.
  // Confirmation of an alarm isn't a physical restoration.
  const latest = o.logs
    .slice()
    .reverse()
    .find(
      (l) =>
        l.t <= o.measuredAt &&
        l.target !== 'SYSTEM' &&
        l.target !== 'AGC' &&
        (l.kind === 'disturbance' || (l.kind === 'device' && l.receipt?.status === 'executed'))
    )
  if (latest && o.measuredAt - latest.t < 20)
    return { target: latest.target, at: latest.t, kind: 'change' as const }
}
