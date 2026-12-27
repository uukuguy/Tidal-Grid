import { z } from 'zod'
import { version } from '../../package.json'
import notes from '../../data/release-notes.json'

// Public releases use MAJOR.MINOR.PATCH with optional -alpha.N, -beta.N or -rc.N.
// A previous deployment must never prompt a downgrade, including after a rollback.
const format = /^(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})(?:-(alpha|beta|rc)\.(0|[1-9]\d{0,7}))?$/
const translation = z.string().trim().min(1).max(340)
const pair = z.tuple([translation, translation])
export const announcement = z.object({
  version: z.string().regex(format),
  title: pair,
  changes: z.array(pair).min(1).max(8),
})
export type Release = z.infer<typeof announcement>
export const currentRelease = announcement.parse({ version, ...notes })
export const shortVersion = version.replace(/^.*-beta\./, 'β')
function parts(value: string) {
  const match = format.exec(value)
  if (!match) return
  const [, major, minor, patch, stage, n] = match
  return [+major, +minor, +patch, stage ? ['alpha', 'beta', 'rc'].indexOf(stage) : 3, Number(n ?? 0)]
}
export function moreRecent(candidate: string, installed = version) {
  const a = parts(candidate)
  const b = parts(installed)
  if (!a || !b) return false
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i]
  return false
}

export const updatePeriod = 10 * 60_000
export const reminderDelay = 60 * 60_000

// Acknowledging one release never hides the next. Ignore stale values after a
// clock reset rather than keeping a player on an old build indefinitely.
export function reminderDue(version: string, saved: string | null, now = Date.now()): boolean {
  if (!saved || saved.length > 160) return true
  try {
    const { version: deferred, until } = JSON.parse(saved)
    return version !== deferred || !Number.isSafeInteger(until) || until <= now || until > now + reminderDelay
  } catch {
    return true
  }
}

export async function readAnnouncement(signal: AbortSignal) {
  const response = await fetch('./version.json', {
    mode: 'same-origin',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    cache: 'no-store',
    redirect: 'error',
    signal,
  })
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error()
  const text = await response.text()
  if (text.length > 8192) throw Error()
  return announcement.parse(JSON.parse(text))
}
