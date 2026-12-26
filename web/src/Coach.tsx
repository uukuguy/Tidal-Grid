import { display } from './i18n/english'
import { tierNames } from '../../engine/difficulty'
import { ProgressLabel, TierButtons } from './Difficulty'
import { useEffect, useState, useRef } from 'react'
import { ArrowRight, ChevronDown, ChevronUp, Headphones, Lightbulb, X } from 'lucide-react'
import type { Cue } from './coach'
import { tr } from './coach'
import type { Learning } from './learning'
import type { Live } from '../../engine/runtime'
import './coach.css'

export function Coach({
  cue,
  learning,
  act,
  showSettings,
  o,
  busy,
  covered,
}: {
  cue: Cue
  learning: Learning
  act: () => void
  showSettings: () => void
  o: Live
  busy: boolean
  covered: boolean
}) {
  const [expanded, expand] = useState(false)
  const [nudge, offer] = useState(false)
  const offered = useRef(false)
  // Quietly offer another clue if a new player stops at a decision.
  // Never steal focus, advance a clock or open a modal on a timer.
  useEffect(() => {
    offer(false)
    if (
      covered ||
      expanded ||
      offered.current ||
      o.phase !== 'paused' ||
      (!cue.extra && o.mission?.training.tier !== 'guided')
    )
      return
    let timeout: number
    const restart = (event?: Event) => {
      window.clearTimeout(timeout)
      if ((event?.target as Element | null)?.closest?.('.coachClue')) return
      offer(false)
      if (document.hidden || offered.current) return
      timeout = window.setTimeout(
        () => {
          if (document.hidden || document.activeElement?.matches('input,textarea,select,[contenteditable]'))
            return
          offered.current = true
          offer(true)
        },
        cue.extra ? 10000 : 18000
      )
    }
    restart()
    document.addEventListener('visibilitychange', restart)
    window.addEventListener('pointerdown', restart)
    window.addEventListener('wheel', restart, { passive: true })
    const resumeAfterInput = (ev: FocusEvent) => {
      if ((ev.target as Element)?.matches?.('input,textarea,select,[contenteditable]')) restart()
    }
    window.addEventListener('focusout', resumeAfterInput)
    window.addEventListener('keydown', restart)
    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', restart)
      window.removeEventListener('pointerdown', restart)
      window.removeEventListener('wheel', restart)
      window.removeEventListener('focusout', resumeAfterInput)
      window.removeEventListener('keydown', restart)
    }
  }, [covered, expanded, cue.key, cue.extra, o.phase, o.mission?.training.tier])
  const novice = o.mission?.training.tier === 'guided'
  return (
    <section
      className={'coachDock' + (cue.warn ? ' caution' : '')}
      data-cue={cue.key}
      data-extra={cue.extra || undefined}
      aria-label={tr('动态带教', 'Live coaching')}
    >
      <button
        className="coachBadge"
        title={tr('带教与帮助设置', 'Coaching and help settings')}
        aria-label={tr('带教与帮助设置', 'Coaching and help settings')}
        onClick={showSettings}
      >
        <Headphones size={16} />
        <span>
          {cue.extra
            ? tr('加强带教', 'Extra help')
            : novice
              ? tr('新手带教', 'Coach')
              : tr('值班提醒', 'Desk')}
        </span>
      </button>
      <button
        className="coachSpeech"
        aria-live="polite"
        aria-atomic="true"
        aria-expanded={expanded}
        data-clue={nudge || undefined}
        title={nudge ? cue.tip : cue.message}
        onClick={() => {
          offered.current = true
          offer(false)
          expand(!expanded)
        }}
      >
        {nudge && <Lightbulb size={16} />}
        <strong>{nudge ? tr('带教提示', 'Coach tip') : cue.name}</strong>
        <span>{nudge ? cue.tip : cue.message}</span>
        {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
      </button>
      <button className="coachAct" disabled={busy} onClick={act}>
        {cue.label}
        <ArrowRight size={14} />
      </button>
      <button
        className="coachMute"
        onClick={() => learning.setCoaching('off')}
        aria-label={tr('关闭动态带教', 'Mute live coaching')}
        title={tr('关闭带教，可从显示与帮助恢复', 'Mute coaching. Restore in Display & help.')}
      >
        <X size={15} />
      </button>
      {expanded && !covered && (
        <div className="coachClue" role="status">
          <Lightbulb size={17} />
          <div>
            <b>{cue.name}</b>
            <p>{cue.message}</p>
            <p>{cue.tip}</p>
          </div>
          <button
            aria-label={tr('收起这条提示', 'Dismiss this tip')}
            onClick={() => {
              offer(false)
              expand(false)
            }}
          >
            <ChevronDown size={16} />
          </button>
        </div>
      )}
    </section>
  )
}

export function CoachingPrefs({ learning: l }: { learning: Learning }) {
  const modes = [
    [
      'adaptive',
      tr('随进度', 'Adaptive'),
      tr(
        '跟班逐步带教，标准只在关键节点提醒，极限保留重要告警。',
        'Step-by-step prompts on Guided, key decisions on Standard and critical alerts on Expert.'
      ),
    ],
    [
      'detailed',
      tr('详细带教', 'Detailed'),
      tr(
        '各档都显示操作提示和推演反馈。未发生的故障与辨源答案始终保密。',
        'Get prompts and study feedback at every level. Future faults and hidden sources stay hidden.'
      ),
    ],
    [
      'off',
      tr('静音', 'Off'),
      tr(
        '收起主动提示。告警、任务简报与帮助仍可查看。',
        'Hide prompts. Alarms, the brief and the handbook remain available.'
      ),
    ],
  ] as const
  return (
    <section className="coachPrefs">
      <h3>
        <Headphones size={16} />
        {tr('动态带教', 'Live coaching')}
      </h3>
      <div role="group" aria-label={tr('带教方式', 'Coaching mode')} className="tierSelect">
        {modes.map(([id, name]) => (
          <button key={id} data-hints={id} aria-pressed={l.coaching === id} onClick={() => l.setCoaching(id)}>
            {name}
          </button>
        ))}
      </div>
      <p>{modes.find(([id]) => id === l.coaching)![2]}</p>
      <h3>
        {tr('下个新班次', 'Next new shift')} · {display(tierNames[l.next])}
      </h3>
      <TierButtons learning={l} />
      <p>
        {l.choice === 'auto' ? (
          <ProgressLabel learning={l} />
        ) : (
          tr(
            '已固定难度。选「自动」恢复随通关进度调整。',
            'Fixed level. Choose Auto to follow your progress again.'
          )
        )}
      </p>
      <p>
        {tr(
          '自动从跟班开始。三星通过 3 个不同任务后进入标准。累计通过 6 个，其中至少 3 个在标准或极限通过，进入极限。重试和续玩沿用原规则。',
          'Auto starts on Guided. Clear 3 distinct missions with three stars for Standard. Reach 6, including 3 on Standard or higher, for Expert. Retries and resumes keep their own rules.'
        )}
      </p>
    </section>
  )
}
