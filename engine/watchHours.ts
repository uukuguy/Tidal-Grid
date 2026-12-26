import hours from '../data/watch-hours.json'
import type { Create } from './scenario'

// Versioned mission clock for new personal exercises. It is deliberately
// independent of the electrical snapshot, event offsets, step and score.
export type WatchId = keyof typeof hours
export function hasWatch(id: string): id is WatchId {
  return Object.hasOwn(hours, id)
}
export function supportsWatch({ mode, snapshot, program, course }: Create) {
  return mode === 'practice' && snapshot === 'evening' && !program && hasWatch(course)
}
export function startOnWatch(options: Create): Create {
  return supportsWatch(options) ? { ...options, clock: 'watch-1' } : options
}
export function watchStart(id: string, base: string) {
  if (!hasWatch(id)) throw Error('没有对应的任务时钟')
  return base.slice(0, 10) + 'T' + hours[id] + ':00+08:00'
}
export const watchHour = (id: WatchId) => hours[id]
