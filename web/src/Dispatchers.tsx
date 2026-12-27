import { useState, type CSSProperties } from 'react'
import { Check, ChevronRight, Eraser, UserRound } from 'lucide-react'
import type { Live } from '../../engine/runtime'
import { alias, crew, nameLimit, type Badge, type Dispatcher } from './dispatcher'
import { locale } from './i18n/locale'
import { tr } from './coach'
import { Modal } from './ui'
import watch from './art/crew.webp'
import responding from './art/crew-alert.webp'
import portrait from './art/badges/portrait.webp'
import portraitAlert from './art/badges/portrait-alert.webp'
import './dispatchers.css'

export function onCall(o: Live) {
  return o.alarms.some((a) => a.acked === null && (a.level === 'critical' || a.level === 'warning'))
}
function character(id: Dispatcher) {
  return crew.find((c) => c.id === id)
}
function original(id: Dispatcher) {
  return character(id)?.name[locale() === 'en' ? 1 : 0] ?? tr('值班员', 'Operator')
}
export function badgeName(badge: Badge) {
  return badge.aliases[badge.selected] ?? original(badge.selected)
}
export function Portrait({
  id,
  alert = false,
  full = false,
}: {
  id: Dispatcher
  alert?: boolean
  full?: boolean
}) {
  const idx = crew.findIndex((c) => c.id === id)
  if (idx < 0) return <UserRound aria-hidden />
  const normal = full ? watch : portrait
  const alarm = full ? responding : portraitAlert
  return (
    <span
      className="crewPortrait"
      data-portrait={id}
      data-call={alert || undefined}
      aria-hidden
      style={{
        backgroundImage: (alert ? 'url("' + alarm + '"),' : '') + 'url("' + normal + '")',
        backgroundPosition: (idx % 3) * 50 + '% ' + Math.floor(idx / 3) * 100 + '%',
      }}
    />
  )
}

export function Nameplate({ badge, o }: { badge: Badge; o: Live }) {
  if (badge.selected === 'default' && !badge.aliases.default) return null
  return (
    <div className="crewSignature">
      <Portrait id={badge.selected} alert={onCall(o)} />
      <bdi translate="no">{badgeName(badge)}</bdi>
      <span>{o.authority.label}</span>
    </div>
  )
}
export function DispatcherMenu({
  badge,
  wear,
  close,
  o,
}: {
  badge: Badge
  wear: (value: Badge) => void
  close: () => void
  o: Live
}) {
  const [selected, pick] = useState(badge.selected)
  const [aliases, edit] = useState(badge.aliases)
  const item = character(selected)
  const en = locale() === 'en' ? 1 : 0
  const raw = aliases[selected] ?? ''
  const text = alias(raw)
  const long = Array.from(raw.trim().normalize('NFC')).length > nameLimit
  const alert = onCall(o)
  const choose = (id: Dispatcher) => {
    if (selected === id) return
    // Commit only deliberate local changes. Switching characters won't lose a previous nickname.
    edit({ ...aliases, [selected]: long ? badge.aliases[selected] : text })
    pick(id)
  }
  const apply = () => {
    const clean: Badge['aliases'] = {}
    for (const id of ['default' as const, ...crew.map((c) => c.id)]) {
      const value = alias(aliases[id] ?? '')
      if (value) clean[id] = value
    }
    wear({ selected, aliases: clean })
  }
  return (
    <Modal
      cls="dispatcherMenu"
      title={tr('选择调度员', 'Choose dispatcher')}
      kicker={tr('本机名牌 · 试玩版', 'LOCAL PROFILE · TRIAL')}
      close={close}
    >
      <div className="crewGrid" role="group" aria-label={tr('调度员角色', 'Dispatchers')}>
        {crew.map((person) => (
          <button
            key={person.id}
            data-member={person.id}
            aria-pressed={selected === person.id}
            style={{ '--crew': person.color } as CSSProperties}
            onClick={() => choose(person.id)}
          >
            <Portrait id={person.id} alert={alert && selected === person.id} full />
            <span className="crewName">{person.name[en]}</span>
            {selected === person.id && <Check aria-hidden />}
          </button>
        ))}
      </div>
      <div className="crewBio" style={{ '--crew': item?.color ?? 'var(--mint)' } as CSSProperties}>
        <div>
          <strong>{original(selected)}</strong>
          <span>{item?.background[en] ?? tr('通用头像 · 沿用本班席位', 'Plain icon · Current desk')}</span>
        </div>
        <p>
          {item
            ? item.line[en]
            : tr(
                '使用通用头像。可以只取一个自己喜欢的名字。',
                'Use the standard icon, with or without a custom name.'
              )}
        </p>
      </div>
      <div className="crewAlias">
        <label htmlFor="crew-alias">{tr('显示名', 'Display name')}</label>
        <input
          id="crew-alias"
          translate="no"
          value={raw}
          autoComplete="off"
          spellCheck={false}
          maxLength={nameLimit * 4}
          placeholder={original(selected)}
          dir="auto"
          aria-describedby="crew-guidance"
          aria-invalid={long}
          onChange={(e) => edit({ ...aliases, [selected]: e.target.value })}
        />
        <button disabled={!raw} onClick={() => edit({ ...aliases, [selected]: '' })} className="secondary">
          <Eraser size={15} />
          {tr('用原名', 'Use default name')}
        </button>
      </div>
      <p id="crew-guidance" className={long ? 'amber' : ''}>
        {long
          ? tr('显示名最多 18 个字符。', 'Use at most 18 characters.')
          : tr(
              '每个角色可单独改名，最多 18 个字符。仅保存在本机，不改变席位权限、评分和存档归属。',
              'Use up to 18 characters per dispatcher. Your name stays on this device. Desk access, scoring and save ownership stay the same.'
            )}
      </p>
      <div className="modalFoot">
        <button
          className="secondary"
          data-member="default"
          aria-pressed={selected === 'default'}
          onClick={() => choose('default')}
        >
          <UserRound size={16} />
          {tr('通用头像', 'Plain icon')}
        </button>
        <button className="primary" onClick={apply} disabled={long}>
          {tr('使用此身份', 'Use profile')}
          <ChevronRight size={16} />
        </button>
      </div>
    </Modal>
  )
}
