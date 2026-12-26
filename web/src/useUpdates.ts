import { useCallback, useEffect, useRef, useState } from 'react'
import { readAnnouncement, moreRecent, updatePeriod, type Release } from './versioning'

export function useUpdates(enabled: boolean) {
  const [state, set] = useState<{
    status: 'idle' | 'checking' | 'ready' | 'error'
    next?: Release
  }>({ status: 'idle' })
  const pending = useRef<Promise<Release | undefined> | null>(null)
  const controller = useRef<AbortController | null>(null)
  const check = useCallback(() => {
    if (!enabled) return Promise.resolve(undefined)
    if (pending.current) return pending.current
    const request = new AbortController()
    controller.current = request
    const timeout = window.setTimeout(() => request.abort(), 8000)
    set((old) => ({ ...old, status: 'checking' }))
    pending.current = readAnnouncement(request.signal)
      .then((data) => {
        if (controller.current !== request || request.signal.aborted) return
        const next = moreRecent(data.version) ? data : undefined
        set({ status: 'ready', next })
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
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) visible()
    }
    visible()
    const timer = window.setInterval(visible, updatePeriod)
    document.addEventListener('visibilitychange', visible)
    window.addEventListener('online', visible)
    window.addEventListener('pageshow', restore)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', visible)
      window.removeEventListener('online', visible)
      window.removeEventListener('pageshow', restore)
      controller.current?.abort()
      controller.current = null
      pending.current = null
    }
  }, [check, enabled])
  return { ...state, check }
}
export type Updates = ReturnType<typeof useUpdates>
