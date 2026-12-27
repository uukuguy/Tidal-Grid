import { useCallback, useEffect, useRef, useState } from 'react'
import {
  readAnnouncement,
  moreRecent,
  updatePeriod,
  reminderDelay,
  reminderDue,
  type Release,
} from './versioning'
import { read, save } from './progress'

const reminderKey = 'tide-update-reminder:1'

export function useUpdates(enabled: boolean) {
  const [state, set] = useState<{
    status: 'idle' | 'checking' | 'ready' | 'error'
    next?: Release
    prompt?: boolean
  }>({ status: 'idle' })
  const pending = useRef<Promise<Release | undefined> | null>(null)
  const controller = useRef<AbortController | null>(null)
  const lastCheck = useRef(0)
  const localReminder = useRef<string | null>(null)
  const later = useCallback((version: string) => {
    const reminder = JSON.stringify({ version, until: Date.now() + reminderDelay })
    localReminder.current = save(reminderKey, reminder) ? null : reminder
    set((old) => (old.next?.version === version ? { ...old, prompt: false } : old))
  }, [])
  const check = useCallback(() => {
    if (!enabled) return Promise.resolve(undefined)
    if (pending.current) return pending.current
    const request = new AbortController()
    lastCheck.current = Date.now()
    controller.current = request
    const timeout = window.setTimeout(() => request.abort(), 8000)
    set((old) => ({ ...old, status: 'checking' }))
    pending.current = readAnnouncement(request.signal)
      .then((data) => {
        if (controller.current !== request) return
        if (request.signal.aborted) throw Error()
        const next = moreRecent(data.version) ? data : undefined
        const prompt = !!next && reminderDue(next.version, localReminder.current ?? read(reminderKey))
        set({ status: 'ready', next, prompt })
        return next
      })
      .catch(() => {
        // A network failure must never interrupt the simulator or erase a known update.
        if (controller.current === request) set((old) => ({ ...old, status: 'error' }))
        return undefined
      })
      .finally(() => {
        clearTimeout(timeout)
        if (controller.current === request) {
          pending.current = null
          controller.current = null
        }
      })
    return pending.current
  }, [enabled])
  useEffect(() => {
    if (!enabled) return
    const visible = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) void check()
    }
    // Two windows can both stay visible. Avoid a request on every quick focus change.
    const focus = () => {
      if (Date.now() - lastCheck.current >= 60_000) visible()
    }
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) visible()
    }
    visible()
    const timer = window.setInterval(visible, updatePeriod)
    document.addEventListener('visibilitychange', visible)
    window.addEventListener('online', visible)
    window.addEventListener('pageshow', restore)
    window.addEventListener('focus', focus)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', visible)
      window.removeEventListener('online', visible)
      window.removeEventListener('pageshow', restore)
      window.removeEventListener('focus', focus)
      controller.current?.abort()
      controller.current = null
      pending.current = null
    }
  }, [check, enabled])
  return { ...state, check, later }
}
export type Updates = ReturnType<typeof useUpdates>
