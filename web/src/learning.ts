import { tiers, type Tier } from '../../engine/difficulty'
import type { Listing } from '../../engine/runtime'
import { read, save } from './progress'

export type Coaching = 'adaptive' | 'detailed' | 'off'
export const coachingKey = (scope: string) => scope + ':hints:1'
export function storedCoaching(scope: string): Coaching {
  const value = read(coachingKey(scope))
  return value === 'off' || value === 'detailed' ? value : 'adaptive'
}

export type Choice = 'auto' | Tier
export const preferenceKey = (scope: string) => scope + ':coaching:1'

// Bests in the actual archive are the source of truth. Retrying, forking
// or changing the language cannot promote a player on its own.
export function progress(rows: Listing[], owner: string) {
  const clears = new Set<string>(),
    unassisted = new Set<string>()
  for (const row of rows) {
    if (
      row.owner !== owner ||
      row.mode !== 'practice' ||
      row.phase !== 'truncated' ||
      !row.lessonId ||
      row.stars !== 3
    )
      continue
    clears.add(row.lessonId)
    if (row.tier === 'standard' || row.tier === 'expert' || row.tier === undefined)
      unassisted.add(row.lessonId)
  }
  const count = clears.size,
    independent = unassisted.size
  const tier: Tier = count < 3 ? 'guided' : count >= 6 && independent >= 3 ? 'expert' : 'standard'
  return { clears, unassisted, count, independent, tier }
}
export type Advancement = ReturnType<typeof progress>
export type Learning = Advancement & {
  choice: Choice
  // The selection always applies to the next shift only.
  next: Tier
  choose: (choice: Choice) => void
  coaching: Coaching
  setCoaching: (level: Coaching) => void
  refresh: (rows: Listing[]) => void
}
export function readChoice(scope: string, prior?: Listing): Choice {
  const key = preferenceKey(scope)
  const stored = read(key)
  if (stored === 'auto' || tiers.some((t) => t === stored)) return stored as Choice
  // On first migration retain the active tier. A new profile uses auto.
  const initial = prior?.tier ?? 'auto'
  save(key, initial)
  return initial
}

// Follow the first shift with a simple balancing exercise and a loss of
// supply. Once on independent duty, revisit both skills under uncertainty.
const ladder = [
  'intertie',
  'dispatch-flex',
  'dispatch-metro',
  'dispatch-harbor',
  'dispatch-plains',
  'dispatch-valley',
  'dispatch-isles',
  'dispatch-works',
  'dispatch-ridge',
  'dispatch-union',
]
export function suggestedLesson(p: Advancement, current: string) {
  const completed = p.tier === 'guided' ? p.clears : p.unassisted
  const fresh = ladder.find((id) => id !== current && !p.clears.has(id))
  return (
    fresh ??
    ladder.find((id) => id !== current && !completed.has(id)) ??
    (current === 'dispatch-union' ? 'dispatch-harbor' : 'dispatch-union')
  )
}
