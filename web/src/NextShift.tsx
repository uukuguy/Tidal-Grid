import { ArrowRight, GitFork, Shuffle, Trophy } from 'lucide-react'
import { tierNames } from '../../engine/difficulty'
import { contrastKey } from '../../engine/dispatchDraw'
import type { Mission } from '../../engine/mission'
import type { DialogProps } from './Dialogs'
import { extraCoaching, suggestedLesson } from './learning'
import { display } from './i18n/english'
import { tr } from './coach'

const fresh = () => crypto.getRandomValues(new Uint32Array(1))[0]
export function NextShift({ p, goal }: { p: DialogProps; goal: Mission }) {
  const { o, busy, learning: l, catalog, start } = p
  const current = p.report?.course.id
  if (!current || p.report?.mode !== 'practice' || !['learner', 'local'].includes(catalog.actor.role))
    return null
  const cleared = goal.items[2].done
  const key = goal.dispatch?.key
  const repeat = catalog.courses.find((c) => c.kind === '研判' && c.id === current)
  const next = catalog.courses.find((c) => c.id === suggestedLesson(l, current))
  const tier = display(tierNames[l.next])
  const sameDifficulty = goal.training.tier
  function launch(c: NonNullable<typeof next>, same?: boolean) {
    const again = same != null && key != null
    const seed = again ? contrastKey(key!, fresh(), same) : fresh()
    start(
      {
        tier: again ? sameDifficulty : l.next,
        model: c.model,
        course: c.id,
        mode: 'practice',
        snapshot: 'evening',
        seed,
      },
      undefined,
      c.model === 'union' ? 'national' : 'scene'
    )
  }
  const advice =
    l.choice !== 'auto'
      ? tr('已固定为' + tier + '。从帮助中可恢复自动调节。', 'Fixed at ' + tier + '. Restore Auto in Help.')
      : l.next === 'guided'
        ? tr(
            '再通过 ' + (3 - l.count) + ' 个不同任务进入标准。',
            'Clear ' +
              (3 - l.count) +
              ' more distinct mission' +
              (l.count === 2 ? '' : 's') +
              ' for Standard.'
          )
        : l.next === 'standard'
          ? tr(
              '标准档收起逐步带教。进阶至极限需通过 6 个不同任务，其中标准及以上 ' +
                Math.min(l.independent, 3) +
                '/3。',
              'Standard gives fewer cues. For Expert, clear 6 different missions, including ' +
                Math.min(l.independent, 3) +
                '/3 on Standard or higher.'
            )
          : tr(
              '极限档会追加跳闸与短时缺测。检查两端，留足恢复时间。',
              'Expert adds a trip and missing readings. Check both ends and leave time to restore service.'
            )
  const extra = !cleared && extraCoaching(l, current, sameDifficulty)
  const relay = goal.relay
  const evening = relay && catalog.courses.find((c) => c.id === current)
  const other = relay?.side === 'early' ? 'late' : 'early'
  if (!cleared && key == null && !extra && !evening) return null
  return (
    <section className="nextShift" aria-label={tr('下一班', 'Next shift')}>
      {extra && (
        <div className="nextOffer" data-recovery>
          <div>
            <strong>{tr('同题再练会加强带教', 'Extra coaching on your next retry')}</strong>
            <p>
              {tr(
                '这道任务连续两次交班未通关。再练同一难度时，带教栏会多给排查线索。评分规则不变，通关后恢复原提示。',
                'Two handovers missed the clear. Look for extra clues on this mission at this difficulty until you clear it. Scoring stays the same.'
              )}
            </p>
          </div>
          <button className="primary" disabled={busy} onClick={() => p.branch(0)}>
            {tr('带教再练', 'Retry with help')}
            <ArrowRight size={15} />
          </button>
        </div>
      )}
      {cleared && next && (
        <div className="nextOffer">
          <div>
            <strong>
              <Trophy size={15} />
              {tr(
                '已三星通关 ' + l.count + ' 个不同任务',
                l.count + ' distinct ' + (l.count === 1 ? 'mission' : 'missions') + ' cleared'
              )}
            </strong>
            <small>{advice}</small>
          </div>
          <button
            className="primary"
            data-next={next.id}
            data-difficulty={l.next}
            disabled={busy}
            onClick={() => launch(next)}
          >
            {tr('下一班', 'Next')} · {next.title} · {tier}
            <ArrowRight size={15} />
          </button>
        </div>
      )}
      {relay && evening && (
        <div className="varyShift">
          <span>
            {tr('追峰接力', 'Peak relay')} · {tierNames[sameDifficulty]}
          </span>
          {!relay.earned && (
            <button data-retry="relay" disabled={busy} onClick={() => p.branch(0)}>
              <GitFork size={14} />
              {tr('原题重练', 'Repeat')}
            </button>
          )}
          <button
            data-retry="reverse"
            disabled={busy}
            onClick={() =>
              start(
                {
                  tier: sameDifficulty,
                  model: evening.model,
                  course: current,
                  mode: 'practice',
                  snapshot: 'evening',
                  seed: fresh(),
                  relay: other,
                },
                undefined,
                'scene'
              )
            }
          >
            <Shuffle size={14} />
            {other === 'early' ? tr('换成先冲高', 'Try early crest') : tr('换成后冲高', 'Try late crest')}
          </button>
        </div>
      )}
      {repeat && key != null && (
        <div className="varyShift">
          <span>
            {tierNames[sameDifficulty]} · {tr('局号', 'Seed')} {key}
          </span>
          {goal.dispatch?.followUp && (
            <button data-retry="turn" disabled={busy} onClick={() => launch(repeat, true)}>
              <GitFork size={14} />
              {tr('同首警，换后续', 'Same start, new turn')}
            </button>
          )}
          <button data-retry="open" disabled={busy} onClick={() => launch(repeat, false)}>
            <Shuffle size={14} />
            {tr('换个开局', 'New opening')}
          </button>
        </div>
      )}
    </section>
  )
}
