import { tr } from './coach'
import { useEffect, useState } from 'react'
import { Sparkles, ChevronUp } from 'lucide-react'
import { difficulty, tiers, tierNames, type Tier } from '../../engine/difficulty'
import type { Learning } from './learning'
import type { Course } from '../../engine/scenario'
import type { Listing } from '../../engine/runtime'
import { call } from './client'
import './difficulty.css'

export function useRecords(actor: string, tier: Tier) {
  return useDutyRecords(actor, tier).best
}
export function useDutyRecords(actor: string, tier: Tier) {
  const [scores, set] = useState<Listing[]>([])
  useEffect(() => {
    let active = true
    void call<Listing[]>('list')
      .then((rows) => {
        if (active) set(rows.filter((r) => r.owner === actor))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [actor])
  const best: Record<string, number> = {}
  for (const row of scores) {
    if (row.lessonId && row.stars && (row.tier ?? 'standard') === tier)
      best[row.lessonId] = Math.max(best[row.lessonId] ?? 0, row.stars)
  }
  const medals = new Set(
    scores
      .filter((r) => r.lessonId && r.relay?.earned && r.tier === tier)
      .map((r) => r.lessonId + '/' + r.relay!.side)
  )
  return { best, medals }
}
export function TierButtons({ learning }: { learning: Learning }) {
  const { choice, choose, next: tier } = learning
  const auto = choice === 'auto'
  return (
    <div className="tierSelect" role="group" aria-label="练习难度">
      <button
        className="autoTier"
        aria-pressed={auto}
        onClick={() => choose('auto')}
        title={tr('按通关进度自动调节', 'Adjust as you clear missions')}
      >
        <Sparkles aria-hidden="true" />
        {tr('自动', 'Auto')}
      </button>
      {tiers.map((t, i) => (
        <button
          key={t}
          onClick={() => choose(t)}
          aria-pressed={choice === t}
          data-suggested={(auto && tier === t) || undefined}
          data-tier={t}
        >
          <span aria-hidden="true">
            {Array.from({ length: i + 1 }, (_, j) => (
              <ChevronUp key={j} strokeWidth={3} />
            ))}
          </span>
          {tierNames[t]}
        </button>
      ))}
    </div>
  )
}
export function ProgressLabel({ learning }: { learning: Learning }) {
  const { tier, count, independent } = learning
  if (tier === 'expert') return <b>{tr('极限 · 已解锁全部阶段', 'Expert · Last stage')}</b>
  return (
    <b>
      {tier === 'guided'
        ? tr('新手跟班 · 三星 ' + count + '/3', 'Guided · Clears ' + count + '/3')
        : tr(
            '标准 · 三星 ' + Math.min(6, count) + '/6 · 标准及以上 ' + Math.min(3, independent) + '/3',
            'Standard · Clears ' + Math.min(6, count) + '/6 · Standard+ ' + Math.min(3, independent) + '/3'
          )}
    </b>
  )
}

export function Difficulty({ course, learning }: { course: Course; learning: Learning }) {
  const { next: tier, choice } = learning
  const auto = choice === 'auto'
  const { hold, response, orders, riskSeconds } = difficulty(course, tier)
  const text =
    tier === 'expert'
      ? '追加跳闸与遥测中断 · ' + response + ' 秒内确认 · 限 ' + orders + ' 令'
      : tier === 'guided'
        ? course.challenge
          ? '无追加变故 · 双倍风险时限'
          : '首个扰动暂停接管 · 默认 1×'
        : course.challenge
          ? '局号决定后续扰动'
          : '按原场景自主值守'
  return (
    <section className="tierField">
      <TierButtons learning={learning} />
      <small>
        {auto && <ProgressLabel learning={learning} />}
        {course.kind === '研判' && tier === 'standard'
          ? tr('两轮扰动 · 依量测调整', 'Two incidents · follow the readings')
          : text}{' '}
        · 复稳 {hold} 秒{!course.challenge && ' · 风险限 ' + riskSeconds + ' 秒'}
      </small>
    </section>
  )
}
