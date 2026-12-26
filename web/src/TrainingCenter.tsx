import { useState } from 'react'
import { tr } from './coach'
import { Radar, Flame, Network, SlidersHorizontal } from 'lucide-react'
import type { DialogProps } from './Dialogs'
import { Library } from './Library'
import { Emergency } from './Emergency'
import { ProgramEditor } from './ProgramEditor'
import { Modal } from './ui'
import './training.css'

function Judgment(p: DialogProps) {
  return <Emergency {...p} judgment />
}
const compactEnglish = { library: 'Desks', judgment: 'Field', emergency: 'Emergency', composer: 'Editor' }
const pages = [
  { id: 'library', name: '席位任务', icon: Network, Content: Library },
  { id: 'emergency', name: '应急挑战', icon: Flame, Content: Emergency },
  { id: 'judgment', name: '临场研判', icon: Radar, Content: Judgment },
  { id: 'composer', name: '故障编排', icon: SlidersHorizontal, Content: ProgramEditor },
] as const
type Page = (typeof pages)[number]['id']

export function TrainingCenter(p: DialogProps) {
  const { o, catalog, replay, open } = p
  const challenges = catalog.courses.filter((c) => c.challenge)
  const first: Page =
    p.panel === 'judgment' || (!p.libraryDesk && p.panel !== 'emergency' && o.mission?.dispatch)
      ? 'judgment'
      : p.panel === 'emergency' || (!p.libraryDesk && challenges.some((c) => c.id === o.course.id))
        ? 'emergency'
        : 'library'
  const [active, setActive] = useState<Page>(first)
  // Keep only visited panes mounted so switching modes never loses an unfinished fault script.
  const [visited, setVisited] = useState<Page[]>([first])
  const allowed = pages.filter(({ id }) => id !== 'composer' || (!replay && o.mode === 'practice'))
  const count = {
    library: catalog.courses.length - challenges.length,
    judgment: challenges.filter((c) => c.kind === '研判').length,
    emergency: challenges.filter((c) => c.kind === '挑战').length,
    composer: 0,
  }
  const phase = replay
    ? '回放中'
    : o.phase === 'running'
      ? '运行中'
      : o.phase === 'paused'
        ? '已暂停'
        : '已结束'
  return (
    <Modal
      wide
      cls={'trainingCenter ' + (active === 'judgment' ? 'emergency judgment' : active)}
      help={active === 'judgment' ? 'field' : 'scenarios'}
      title="演练中心"
      kicker={'当前 · ' + o.course.title + ' · ' + phase}
      close={() => open(null)}
      tools={
        <div role="group" aria-label="演练类型" className="trainingModes">
          {allowed.map(({ id, name, icon: Icon }) => (
            <button
              key={id}
              data-page={id}
              aria-label={name}
              aria-description={
                id === 'judgment'
                  ? tr(
                      '进阶。建议先完成一次应急挑战，熟悉告警与复稳。',
                      'Advanced. Try an emergency first to learn alarms and recovery.'
                    )
                  : id === 'emergency'
                    ? tr(
                        '从处理一次事故开始，练习确认告警、恢复供电和复稳。',
                        'Start by responding to an incident. Acknowledge the alarm, restore power and stabilize.'
                      )
                    : undefined
              }
              aria-pressed={active === id}
              onClick={() => {
                if (!visited.includes(id)) setVisited([...visited, id])
                setActive(id)
              }}
            >
              <Icon />
              <span className="pageName">{name}</span>
              <span aria-hidden="true" className="shortName">
                {compactEnglish[id]}
              </span>
              {id === 'judgment' && (
                <em className="advancedMark" aria-hidden="true">
                  {tr('进阶', 'Adv.')}
                </em>
              )}
              {count[id] > 0 && <b aria-hidden="true">{count[id]}</b>}
            </button>
          ))}
        </div>
      }
    >
      {allowed.map(
        ({ id, name, Content }) =>
          visited.includes(id) && (
            <section key={id} hidden={active !== id} aria-label={name} className="trainingPane">
              <Content {...p} />
            </section>
          )
      )}
    </Modal>
  )
}
