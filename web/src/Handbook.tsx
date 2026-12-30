import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Activity,
  AlarmClock,
  Archive,
  BookOpen,
  ChevronRight,
  CircleHelp,
  Compass,
  Gauge,
  Headphones,
  Keyboard,
  Map,
  Radar,
  Search,
  SlidersHorizontal,
  Split,
  Trophy,
  Waves,
  X,
  Zap,
} from 'lucide-react'
import { findTopics, topics, type Topic } from './helpTopics'
import { tr } from './coach'
import { useLocale } from './i18n/locale'
import './handbook.css'

const icons = {
  start: Compass,
  time: AlarmClock,
  stars: Trophy,
  relay: Waves,
  impact: Split,
  alarms: Activity,
  field: Radar,
  balance: Gauge,
  power: Zap,
  plans: Split,
  switch: SlidersHorizontal,
  agc: Gauge,
  map: Map,
  waves: Waves,
  growth: Headphones,
  scenarios: BookOpen,
  save: Archive,
  keys: Keyboard,
}
export function Handbook({
  initial,
  related,
  tools,
}: {
  initial: Topic
  related?: ReactNode
  tools?: (id: Topic) => ReactNode
}) {
  const lang = useLocale() === 'en' ? 1 : 0
  const [query, search] = useState('')
  const [chosen, show] = useState<Topic>(initial)
  const results = findTopics(query)
  const topic = results.find((t) => t.id === chosen) ?? results[0]
  const active = topic?.id
  const list = useRef<HTMLDivElement>(null)
  const article = useRef<HTMLElement>(null)
  useEffect(() => {
    const container = list.current
    const el = container?.querySelector('button[aria-pressed="true"]') as HTMLElement | undefined
    if (container && el) {
      const r = el.getBoundingClientRect(),
        b = container.getBoundingClientRect()
      if (r.left < b.left || r.right > b.right) container.scrollLeft += r.left - b.left - 8
      if (r.top < b.top || r.bottom > b.bottom) container.scrollTop += r.top - b.top - 6
    }
    if (article.current) article.current.scrollTop = 0
  }, [active, query, lang])
  const Icon = active ? icons[active] : CircleHelp
  return (
    <div className="manual">
      <label className="helpSearch">
        <Search size={16} />
        <input
          type="search"
          placeholder={tr('搜索帮助，例如「爬坡」「风险」「AGC」', 'Search help, e.g. ramp, risk or AGC')}
          aria-label={tr('搜索帮助', 'Search help')}
          value={query}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && query && !event.nativeEvent.isComposing) {
              event.preventDefault()
              event.stopPropagation()
              search('')
            }
          }}
          onChange={(event) => search(event.target.value)}
        />
        {query ? (
          <button type="button" aria-label={tr('清空搜索', 'Clear search')} onClick={() => search('')}>
            <X size={16} />
          </button>
        ) : (
          <kbd>F1</kbd>
        )}
      </label>
      <div className="helpPanes">
        <div className="helpList" ref={list} role="group" aria-label={tr('帮助主题', 'Help topics')}>
          {results.map((item) => {
            const Symbol = icons[item.id]
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === active}
                data-topic={item.id}
                onClick={() => show(item.id)}
              >
                <Symbol size={16} />
                {item.title[lang]}
                <ChevronRight size={13} />
              </button>
            )
          })}
        </div>
        {topic ? (
          <article
            ref={article}
            className="helpArticle"
            aria-live="polite"
            data-reading={active}
            tabIndex={0}
          >
            <header>
              <Icon size={20} />
              <h3>{topic.title[lang]}</h3>
            </header>
            {topic.id === initial && related}
            <ol>
              {topic.steps.map((step, index) => (
                <li key={index}>
                  <b>{index + 1}</b>
                  <p>{step[lang]}</p>
                </li>
              ))}
            </ol>
            <div className="helpTip">
              <Headphones size={16} />
              <p>{topic.tip[lang]}</p>
            </div>
            {tools?.(topic.id)}
          </article>
        ) : (
          <div className="helpEmpty" role="status">
            <Search size={21} />
            <p>
              {tr(
                '没找到相关主题。可换用设备名称或关键词。',
                'No matching topic. Try a shorter phrase or a keyword.'
              )}
            </p>
            <button type="button" className="secondary" onClick={() => search('')}>
              {tr('显示全部主题', 'Show all topics')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
