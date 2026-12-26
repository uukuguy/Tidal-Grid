import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Episode } from '../engine/episode'
import { CreateSchema, generate } from '../engine/scenario'
import { mission } from '../engine/mission'
import { trend, type Listing, type Live } from '../engine/runtime'
import { study } from '../engine/planning'
import { watch } from '../engine/watch'
import { reproduce } from '../server/reproduce'
import { cueFor, importantAlarm, signed, studyFeedback } from '../web/src/coach'
import {
  progress,
  extraCoaching,
  suggestedLesson,
  readChoice,
  coachingKey,
  preferenceKey,
  storedCoaching,
} from '../web/src/learning'

function clear(lessonId: string, overrides: Partial<Listing> = {}): Listing {
  return {
    id: crypto.randomUUID(),
    lessonId,
    owner: 'me',
    model: 'grid',
    course: 'Title',
    version: 1,
    mode: 'practice',
    phase: 'truncated',
    time: 100,
    updated: '',
    stars: 3,
    tier: 'guided',
    ...overrides,
  }
}
test('adaptive difficulty uses separate three-star missions by this player and requires independent clears', () => {
  const rows = [
    clear('intertie'),
    clear('intertie', { parent: 'original' }),
    clear('a', { owner: 'other' }),
    clear('b', { mode: 'exam' }),
    clear('c', { stars: 2 }),
    clear('d', { phase: 'finished' }),
    clear('e', { phase: 'paused' }),
    clear('f', { lessonId: undefined }),
  ]
  assert.equal(progress(rows, 'me').count, 1)
  assert.equal(suggestedLesson(progress(rows, 'me'), 'intertie'), 'dispatch-flex')
  rows.push(clear('dispatch-flex'))
  assert.equal(progress(rows, 'me').tier, 'guided')
  rows.push(clear('dispatch-metro'))
  assert.equal(progress(rows, 'me').tier, 'standard')
  for (const name of ['g', 'h', 'i']) rows.push(clear(name))
  assert.equal(progress(rows, 'me').tier, 'standard')
  for (const name of ['g', 'h', 'h']) rows.push(clear(name, { tier: 'standard' }))
  assert.equal(progress(rows, 'me').tier, 'standard')
  rows.push(clear('i', { tier: 'expert' }))
  assert.equal(progress(rows, 'me').count, 6)
  assert.equal(progress(rows, 'me').tier, 'expert')
})
test('a returning player keeps the tier of their own shift until opting in, separately from mute', () => {
  const saved = new Map<string, string>()
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      setItem: (k: string, v: string) => saved.set(k, v),
      getItem: (k: string) => saved.get(k) ?? null,
    },
    configurable: true,
  })
  try {
    assert.equal(readChoice('file'), 'auto')
    assert.equal(readChoice('file', clear('a')), 'auto')
    assert.equal(readChoice('old', clear('h', { tier: 'expert' })), 'expert')
    saved.set(coachingKey('old'), 'off')
    assert.equal(storedCoaching('file'), 'adaptive')
    saved.set(preferenceKey('old'), 'auto')
    assert.equal(readChoice('old', clear('h')), 'auto')
    assert.equal(storedCoaching('old'), 'off')
  } finally {
    if (old) Object.defineProperty(globalThis, 'localStorage', old)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  }
})
const intro = CreateSchema.parse({
  course: 'intertie',
  model: 'union',
  snapshot: 'evening',
  tier: 'guided',
  intro: 'first-watch-1',
})
const live = (ep: Episode): Live => ({ ...ep.observe(), trends: trend(ep), mission: mission(ep) })
const board = {
  area: '',
  view: 'national',
  selected: 'EAST',
  plans: {
    pair: undefined,
    prediction: undefined,
    active: true,
    editing: false,
    draft: { steps: [] },
    lane: 0,
  },
} as const
function suggestion(o: Live) {
  return cueFor(o, { ...board, plans: { ...board.plans, draft: { steps: [] } } }, { coaching: 'adaptive' })
}
test('rounded field readings never suggest a direction below display precision', () => {
  assert.equal(signed(-0.00001), '0.0')
  assert.equal(signed(0.00001), '0.0')
  assert.equal(signed(-0, 2), '0.00')
  assert.equal(signed(-0.12), '-0.1')
  assert.equal(signed(0.12), '+0.1')
  assert.equal(signed(null), '—')
  assert.equal(signed(NaN), '—')
})
test('an explicit single-incident watch preserves the old campaign, pauses on a real trip and never signs an order', () => {
  const old = generate({ ...intro, intro: undefined })
  assert.equal(old.events.length, 4)
  assert.equal(old.config.duration, 480)
  assert.throws(() => generate({ ...intro, tier: 'standard' }), /入门班次/)
  assert.throws(() => generate({ ...intro, mode: 'exam' }), /入门班次/)
  assert.throws(() => generate(intro, { events: [] }), /入门班次/)
  const ep = Episode.reset(intro)
  assert.equal(ep.scenario.events.length, 1)
  assert.equal(ep.scenario.config.duration, 150)
  assert.equal(suggestion(live(ep))?.action, 'watch')
  watch(ep)
  assert.equal(ep.s.t, 30)
  const o = live(ep)
  assert.equal(suggestion(o)?.action, 'ledger')
  assert.equal(
    cueFor(o, { ...board, plans: { ...board.plans, draft: { steps: [] } } }, { coaching: 'off' }),
    undefined
  )
  const a = importantAlarm(o)!
  assert.equal(a.acked, null)
  assert.equal(a.target, 'D10')
  ep.command({ intent: { kind: 'ack', target: a.id }, id: 'a', version: ep.s.v, ticket: '', reason: '' })
  assert.equal(suggestion(live(ep))?.action, 'port')
  const preview = (mw: number) =>
    study(ep, { version: ep.s.v, steps: [{ kind: 'generator', target: 'G2', mw }] })
  const under = preview(1082)
  assert.equal(under.criteria!.length, 2)
  assert.equal(under.criteria![0].met, false)
  const draftA = preview(1172)
  const here = live(ep)
  assert.equal(draftA.criteria![0].shortfallMW, 80)
  assert.match(studyFeedback(draftA, here)!, /云港增发 100\.0 MW，还差 80\.0 MW。仍有越限/)
  const loss = { ...draftA, end: { ...draftA.end, unserved: 16 } }
  assert.match(studyFeedback(loss, here)!, /16\.0 MW 失供/)
  assert.doesNotMatch(studyFeedback(loss, here)!, /还差/)
  const full = preview(1292)
  assert.equal(full.criteria![0].shortfallMW, 0)
  assert.equal(studyFeedback(full, here), undefined)
  assert.ok(full.criteria!.every((s) => s.met))
  // Execution delay leaves only 27 s of ramp time on this 30 s horizon.
  assert.match(full.criteria![0].projected, /216\.0 MW/)
  assert.ok(full.ramping)
  assert.equal(ep.s.t, 30)
  const order = ep.command({
    intent: { kind: 'generator', target: 'G2', mw: 1292 },
    id: 'b',
    version: ep.s.v,
    ticket: '',
    reason: '受端增发',
  })
  assert.equal(live(ep).mission!.detail?.supportLeft, 180)
  assert.equal(suggestion(live(ep))?.key, 'pending')
  ep.advance(order.due! - ep.s.t)
  assert.equal(suggestion(live(ep))?.key, 'ramp-G2')
  const deficit = live(ep).mission!.detail!.supportLeft
  assert.ok(deficit != null && deficit <= 180 && deficit > 0)
  watch(ep)
  assert.ok(preview(1272).criteria![0].met, 'later studies retain the gain made by the first order')
  while (!ep.end) watch(ep)
  assert.equal(mission(ep)?.detail?.supportLeft, 0)
  assert.equal(mission(ep)?.stars, 3)
  assert.equal(suggestion(live(ep))?.action, 'report')
  assert.equal(reproduce(ep.archive()).checked, ep.frames.length)
})

test('adaptive rescue follows two distinct missed handovers on this desk and tier, then clears', () => {
  const loss = (stamp: number, overrides: Partial<Listing> = {}) =>
    clear('dispatch-flex', {
      tier: 'standard',
      stars: 2,
      updated: new Date(stamp).toISOString(),
      ...overrides,
    })
  const a = loss(1)
  const rows = [
    a,
    a,
    loss(2, { phase: 'finished' }),
    loss(3, { mode: 'exam' }),
    loss(4, { owner: 'other' }),
    loss(5, { lessonId: 'dispatch-works' }),
    loss(6, { tier: 'expert' }),
    loss(7, { stars: undefined }),
  ]
  const settings = () => ({ ...progress(rows, 'me'), choice: 'auto' as const, coaching: 'adaptive' as const })
  assert.equal(extraCoaching(settings(), 'dispatch-flex', 'standard'), false)
  rows.unshift(loss(8, { parent: a.id }))
  const l = settings()
  assert.equal(extraCoaching(l, 'dispatch-flex', 'standard'), true)
  assert.equal(extraCoaching(l, 'dispatch-flex', 'expert'), false)
  assert.equal(extraCoaching(l, 'dispatch-works', 'standard'), false)
  assert.equal(extraCoaching({ ...l, coaching: 'off' }, 'dispatch-flex', 'standard'), false)
  assert.equal(extraCoaching({ ...l, choice: 'standard' }, 'dispatch-flex', 'standard'), false)
  assert.equal(l.count, 0)
  rows.splice(1, 0, loss(9, { stars: 3 }), loss(10))
  assert.equal(extraCoaching(settings(), 'dispatch-flex', 'standard'), false)
  assert.equal(settings().count, 1)
})

test('split first-watch orders only reduce the coaching shortfall by measured live output', () => {
  const ep = Episode.reset(intro)
  watch(ep)
  const a = importantAlarm(live(ep))!
  ep.command({ intent: { kind: 'ack', target: a.id }, id: 'ack', version: ep.s.v, ticket: '', reason: '' })
  const u = live(ep).units.find((u) => u.id === 'G2')!
  const command = ep.command({
    intent: { kind: 'generator', target: 'G2', mw: u.p! + 90 },
    id: 'half',
    version: ep.s.v,
    ticket: '',
    reason: '首段',
  })
  assert.equal(live(ep).mission!.detail?.supportLeft, 180)
  ep.advance(command.due! - ep.s.t + 15)
  const o = live(ep)
  assert.equal(o.mission!.detail?.supportLeft, 90)
  assert.match(suggestion(o)!.message, /90\.0 MW/)
  const editing = cueFor(
    o,
    {
      ...board,
      view: 'scene',
      selected: 'G2',
      plans: { ...board.plans, editing: true, draft: { steps: [] } },
    },
    { coaching: 'adaptive' }
  )
  assert.match(editing!.message, /90\.0 MW/)
  assert.equal(ep.s.t < ep.scenario.config.duration, true)
})
