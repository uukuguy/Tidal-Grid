import { useState } from 'react'
import { tr } from './coach'
import { contrastKey } from '../../engine/dispatchDraw'
import { Radar, Check, ChevronRight, Clock3, Flame, Shuffle, Siren, Timer, Zap } from 'lucide-react'
import type { DialogProps } from './Dialogs'
import { TaskBrief, useDockedBrief } from './TaskBrief'
import { NewShift } from './NewShift'
import { Difficulty, useRecords } from './Difficulty'
import { difficulty, tierNames } from '../../engine/difficulty'
import { num, time } from './ui'
import { Stars } from './Milestones'
import './emergency.css'

import { sceneCard } from './sceneCards'
import { conditions, setting } from './watchScenes'
import { SkyIcon, skyStyle } from './WatchLayer'
import { hasWatch, watchHour } from '../../engine/watchHours'

function nextSeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0]
}

export function Emergency(p: DialogProps & { judgment?: boolean }) {
  const { judgment } = p
  const { catalog, start, o, busy } = p
  const alerts = catalog.courses.filter((x) => x.kind === (judgment ? '研判' : '挑战') && x.challenge)
  const [key, choose] = useState(o.course.id)
  const [seed, roll] = useState(nextSeed)
  const tier = p.learning.next
  const best = useRecords(catalog.actor.id, tier)
  const c =
    alerts.find((a) => a.id === key) ??
    alerts.find((a) => judgment && a.model === o.profile.id && a.model !== 'union') ??
    alerts[0]
  const model = (key: string) => catalog.models.find((m) => m.id === key)!
  const current = model(c.model)
  const sky = setting(c.id)
  const label = (id: string) => (id === 'union' ? '总调度席' : model(id).short + '区域调度席')
  const location = (id: string) => (id === 'union' ? '总控席' : model(id).short)
  const duty = difficulty(c, tier)
  const docked = useDockedBrief()
  const launch = (
    <button
      className="primary"
      aria-busy={busy}
      disabled={busy || seed < 0 || seed > 4294967295 || !Number.isInteger(seed)}
      onClick={() =>
        start(
          { tier, model: c.model, course: c.id, mode: 'practice', snapshot: 'evening', seed },
          undefined,
          c.model === 'union' ? 'national' : 'scene'
        )
      }
    >
      {judgment ? <Radar /> : <Flame />}
      {busy ? '载入中' : '接管现场'}
      <ChevronRight />
    </button>
  )
  const preview = (
    <TaskBrief
      course={c}
      preset={{
        model: c.model,
        snapshot: 'evening',
        tier,
        context: label(c.model) + ' · ' + conditions(c.id),
        launch,
      }}
    />
  )
  const mastered = alerts.filter((a) => best[a.id] === 3).length
  return (
    <>
      <div className="centerScroll">
        <div className="crisisTop">
          <div className="modeIntro">
            <strong>
              {judgment
                ? tr('进阶 · 双重约束', 'Advanced · Two limits')
                : tr('应急响应 · 现场处置', 'Incident response')}
            </strong>
            <p>
              {judgment
                ? tr(
                    '建议先玩应急挑战。对照事故前后的量测，同时守住交换计划和线路或断面限值。标准、极限档还要应对第二轮变化。',
                    'Try an emergency first. Compare readings before and after the incident. Meet both the interchange schedule and the line or corridor limit. Standard and Expert add a second disturbance.'
                  )
                : tr(
                    '从首个事故接手。及时确认告警，在令数和风险时限内恢复供电，守住本关目标直到交班。',
                    'Take over at the first incident. Acknowledge alarms, restore service within the order and risk limits and hold the mission target through handover.'
                  )}
            </p>
          </div>
          <b>
            三星 {mastered} / {alerts.length}
          </b>
        </div>
        <div className="crisisLayout">
          <div className="crisisCards">
            {alerts.map((a, i) => (
              <button
                data-incident={judgment ? undefined : a.id}
                data-sky={setting(a.id)?.effect}
                style={hasWatch(a.id) ? skyStyle(setting(a.id)!) : undefined}
                aria-description={conditions(a.id)}
                data-judgment={judgment ? a.id : undefined}
                key={a.id}
                aria-pressed={a.id === c.id}
                onClick={() => choose(a.id)}
              >
                <div>
                  <span title={label(a.model)}>
                    <b>{String(i + 1).padStart(2, '0')}</b> {location(a.model)}
                  </span>
                  {hasWatch(a.id) && (
                    <time className="cardHour" title={conditions(a.id)}>
                      {a === c ? <Check size={14} /> : <SkyIcon sky={setting(a.id)!} size={14} />}
                      {watchHour(a.id)}
                    </time>
                  )}
                </div>
                <strong>{a.title}</strong>
                <div>
                  <small>{a.tag}</small>
                  {best[a.id] > 0 && <Stars value={best[a.id]} />}
                </div>
                {/* Long inline data URLs can exceed the browser's CSS variable substitution limit. */}
                <img src={sceneCard(a.model)} alt="" draggable={false} />
              </button>
            ))}
          </div>
          <section className="crisisBrief">
            <div className="crisisRadio">
              {judgment ? <Radar /> : <Siren />}
              {label(c.model)}
              <i /> {c.tag}
              <Stars value={best[c.id] ?? 0} />
            </div>
            {sky && (
              <div className="watchForecast" style={skyStyle(sky)}>
                <SkyIcon sky={sky} />
                {conditions(c.id)}
                <small>{tr('合成场景', 'Synthetic setting')}</small>
              </div>
            )}
            {!docked && preview}
            <div className="crisisLimits">
              <div>
                <Clock3 />
                <small>全班时长</small>
                <b>{time(c.duration)}</b>
              </div>
              <div>
                <Timer />
                <small>风险限时</small>
                <b>{duty.riskSeconds} s</b>
              </div>
              <div>
                <Zap />
                <small>处置限额</small>
                <b>{duty.orders} 令</b>
              </div>
            </div>
            <Difficulty course={c} learning={p.learning} />
            <p className="rulesNote">首警 {duty.response} 秒内确认。守住供电、目标与限额直至交班。</p>
            <div className="crisisSeed">
              <span>局号</span>
              <input
                type="number"
                min="0"
                max="4294967295"
                aria-label="挑战局号"
                value={seed}
                onChange={(e) => roll(Number(e.target.value))}
              />
              <button
                onClick={() => roll(judgment ? contrastKey(seed, nextSeed()) : nextSeed())}
                aria-label="更换局号"
              >
                <Shuffle />
                换一局
              </button>
            </div>
          </section>
        </div>
      </div>
      {docked && preview}
      <NewShift
        p={p}
        title={c.title + ' · ' + location(c.model)}
        detail={tierNames[tier] + ' · ' + num(current.buses, 0) + ' 母线'}
      >
        {launch}
      </NewShift>
    </>
  )
}
