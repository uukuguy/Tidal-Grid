import { canDispatch } from '../../engine/authority'
import { availableUnits } from '../../engine/redispatch'
import type { Live } from '../../engine/runtime'
import type { Plans } from './Plans'
import type { View } from './ui'
import { locale } from './i18n/locale'
import { display } from './i18n/english'
import { statusFor } from './missionStatus'
import type { Study } from '../../engine/planning'
import type { Learning } from './learning'

export const tr = (zh: string, en: string) => (locale() === 'en' ? en : zh)
export function signed(value: number | null, digits = 1) {
  if (value == null || !Number.isFinite(value)) return '—'
  const reading = value.toFixed(digits)
  if (Number(reading) === 0) return (0).toFixed(digits)
  return (value > 0 ? '+' : '') + reading
}
export function fullCoaching(o: Live, style: Learning['coaching']) {
  return (
    o.mode === 'practice' &&
    (style === 'detailed' || (style === 'adaptive' && o.mission?.training.tier === 'guided'))
  )
}

// One immediate, observable consequence beats a list of generic warnings.
// A forecast must never pronounce a win. Later incidents and the actual
// crossing time of the remaining hold are still unknown.
export function studyFeedback(s: Study, o: Live) {
  const m = o.mission,
    limit = m?.budget
  const remaining = m?.training.orders == null ? undefined : m.training.orders - m.used
  const end = s.end
  if (remaining != null && s.stages.length > remaining)
    return tr(
      '剩余 ' + remaining + ' 令，整套执行会超额。',
      'Only ' + remaining + ' orders left. This sequence would exceed the cap.'
    )
  if (limit && s.dispatch && s.dispatch.exposure > limit.riskSeconds - limit.exposure)
    return tr(
      '推演期间风险将超时。对比生效更早的方案。',
      'The study exceeds the time at risk. Compare a faster response.'
    )
  if (end.unserved == null)
    return tr('推演末供电状态仍待核。', 'Supply is still unverified at the end of the study.')
  if (end.unserved > 0)
    return tr(
      '推演末仍有 ' + end.unserved.toFixed(1) + ' MW 失供。先查恢复路径。',
      'Still ' + end.unserved.toFixed(1) + ' MW unserved. Check the restoration path.'
    )
  if (end.voltage)
    return tr(
      '推演末仍有电压越限，检查机端目标和无功余量。',
      'Voltage is out of range. Check voltage targets and reactive headroom.'
    )
  if (end.agc || end.low)
    return tr(
      '调节余量不足，检查参与机组和备用。',
      'Insufficient flexibility. Check participating units and reserve.'
    )
  const short = s.criteria?.find((c) => !c.met && c.shortfallMW != null && c.shortfallMW > 0)
  if (short?.shortfallMW != null) {
    const amount = short.shortfallMW.toFixed(1)
    const gap =
      short.shortfallMW < 0.1
        ? tr('还差不到 0.1 MW', 'less than 0.1 MW short')
        : tr('还差 ' + amount + ' MW', amount + ' MW short')
    const reading = display(short.projected)
    const tip = s.ramping
      ? s.safe
        ? tr('仍在爬坡，核对到位时间。', 'Still ramping. Check timing.')
        : tr('仍在爬坡，留意越限。', 'Ramping with a limit exceeded.')
      : s.safe
        ? tr('可换方案比较。', 'Compare another draft.')
        : tr('仍有越限，核对通道。', 'Check corridor limits.')
    return tr(
      '推演末' + reading + '，' + gap + '。' + tip,
      reading + ' at the end of the study, ' + gap + '. ' + tip
    )
  }
  if (!s.safe)
    return tr(
      '推演末仍有越限。查看重载通道和交换。',
      'Limits are still exceeded. Check loaded corridors and interchange.'
    )
  if (s.dispatch?.inBand && !s.dispatch.inLimit)
    return tr(
      '计划已满足，通道仍超限。试试改变出力分配。',
      'On schedule but over the corridor limit. Try redistributing output.'
    )
  if (s.criteria?.some((c) => !c.met))
    return s.ramping
      ? tr(
          '目标尚未全达成，推演末还有机组或直流在爬坡。',
          'Some targets remain unmet. Ramps continue past the study.'
        )
      : tr(
          '推演末仍有目标未满足。核对读数，再试另一套方案。',
          'Check the unmet targets in Review and try a second plan.'
        )
}
type CueAction =
  | 'watch'
  | 'ledger'
  | 'port'
  | 'unit'
  | 'entry'
  | 'dispatch'
  | 'guide'
  | 'review'
  | 'study'
  | 'report'
  | 'reset'
  | 'field'
  | 'actions'
  | 'pause'
  | 'agc'
  | 'help'
type Focus = 'clock' | 'alarms' | 'map' | 'order' | 'draft' | 'study' | 'review' | 'guide' | 'report'
export type Cue = {
  key: string
  name: string
  message: string
  tip: string
  action: CueAction
  label: string
  focus: Focus
  warn: boolean
  extra: boolean
}
type Board = Pick<Plans, 'active' | 'draft' | 'editing' | 'prediction' | 'pair' | 'lane'> & {
  voltage?: boolean
}
type Seat = { view: View; area: string; selected: string; plans: Board }

// The coach receives only the current player-facing observation and the
// selected draft. The event queue, future weather and test paths stay out.
export function cueFor(
  o: Live,
  { view, area, selected, plans }: Seat,
  learning: Pick<Learning, 'coaching'> & { extra?: boolean }
): Cue | undefined {
  const goal = o.mission
  if (!goal || o.mode !== 'practice' || learning.coaching === 'off') return
  const status = statusFor(goal)
  const easy = goal.training.tier === 'guided',
    extra = !!learning.extra && learning.coaching === 'adaptive',
    detailed = easy || extra || learning.coaching === 'detailed'
  const d = goal.dispatch
  const left = o.intro ? goal.detail?.supportLeft : undefined
  const cue = (
    key: string,
    name: string,
    message: string,
    tip: string,
    action: CueAction,
    label: string,
    focus: Focus,
    warn = false
  ): Cue => ({ key, name, message, tip, action, label, focus, warn, extra })
  const watch =
      o.phase === 'running'
        ? tr('暂停观察', 'Pause')
        : o.canWatch
          ? tr('值守推进', 'Watch')
          : tr('推进 30 秒', 'Step 30 s'),
    guide = tr('查看目标', 'Objectives')
  const observe = tr(
    '暂停时可查看地图、拟令和推演。按值守停在下一次变化，最多推进 60 秒。',
    'While paused, inspect the map and study drafts. Watch stops on a change or after 60 seconds.'
  )
  const alarm = importantAlarm(o)
  if (status.end)
    return cue(
      'end',
      goal.items[2].done ? tr('交班成功', 'Shift cleared') : tr('交班复盘', 'Review shift'),
      goal.items[2].done
        ? tr('三星已记入档案。看看下一班的挑战。', 'Three stars saved. See your next shift.')
        : display(status.reasons[0]?.text ?? '未通关'),
      tr(
        '报告可以定位失分时刻，也可以保留原纪录重新练习。',
        'Use the report to locate a missed goal or start a separate retry.'
      ),
      'report',
      tr('查看复盘', 'Report'),
      'report'
    )
  if (status.locked)
    return cue(
      'locked',
      tr('本局无法三星', 'Clear missed'),
      display(status.reasons[0].text),
      tr(
        '仍可练习到交班。可以从初态重开同一局，原记录会保留。',
        'Keep practising or retry this shift from the start. The original stays in the archive.'
      ),
      'guide',
      tr('查看原因', 'Why?'),
      'guide',
      true
    )
  if (alarm)
    return cue(
      'alarm-' + alarm.origin,
      alarm.origin === goal.first?.v ? tr('先读首报', 'Read the alarm') : tr('新告警', 'New alarm'),
      display(alarm.text) +
        ' · ' +
        tr('打开告警并确认，故障仍需处置。', 'Acknowledge it, then address the fault.'),
      tr(
        '点对应行的「确认」。这一步只表示你已接报，不花处置令。',
        'Press Acknowledge on the matching row. It records receipt and costs no order.'
      ),
      'ledger',
      tr('查看告警', 'Alarms'),
      'alarms',
      true
    )
  if (
    !goal.first &&
    !goal.dispatched &&
    detailed &&
    !plans.draft.steps.length &&
    !plans.editing &&
    !plans.pair
  )
    return cue(
      'start',
      tr('接班', 'Take the desk'),
      o.intro
        ? tr(
            '你负责云港供电。先看八区全景，按值守推进到首警。',
            'Keep Yungang supplied. Survey the eight regions, then watch for the first alarm.'
          )
        : display(o.course.goal),
      o.intro
        ? tr(
            '首警会自动暂停。进入云港后，可用当地机组减轻跨区通道的压力。',
            'The first trip pauses time. Local generation can take pressure off the ties to Yungang.'
          )
        : observe,
      o.phase === 'running' ? 'pause' : 'watch',
      o.phase === 'running'
        ? tr('暂停观察', 'Pause')
        : o.canWatch
          ? o.intro
            ? tr('观察首警', 'Watch for alarm')
            : tr('值守至变化', 'Watch')
          : tr('推进 30 秒', 'Step 30 s'),
      'clock'
    )
  if (goal.handover.pending)
    return cue(
      'pending',
      tr('等待回执', 'Await receipt'),
      tr(
        '指令已受理。让时钟走到生效时刻再看变化。',
        'Order accepted. Let the clock reach execution to see its effect.'
      ),
      tr(
        '操作记录能查下令时间、延时和执行结果。待执行时，同一设备不能重复拟发。',
        'The order log shows timing and results. Wait for the receipt before reissuing on the same device.'
      ),
      o.phase === 'running' ? 'actions' : 'watch',
      o.phase === 'running' ? tr('操作记录', 'Order log') : watch,
      'clock'
    )
  if (goal.progress.gap)
    return cue(
      'gap',
      tr('量测中断', 'Missing data'),
      tr(
        '缺测会打断复稳。先核对开关位置与有效读数。',
        'A missing meter breaks the hold. Check positions and the remaining readings.'
      ),
      tr(
        '量测恢复后才能推演。缺测本身不等于停电，先看失供负荷。',
        'Studies resume after telemetry returns. Check unserved load to distinguish lost data from an outage.'
      ),
      'ledger',
      tr('核对事件', 'Event log'),
      'alarms',
      true
    )
  const draft = plans.active && !plans.editing && !plans.pair && plans.draft.steps.length > 0
  if (draft && plans.draft.error)
    return cue(
      'blocked',
      tr('推演受阻', 'Study blocked'),
      display(plans.draft.error),
      tr(
        '检查闭锁、先后次序、可调范围和分合位。移除或换序后再推演。',
        'Check locks, sequence, range and switch positions. Remove or reorder a step and study again.'
      ),
      'review',
      tr('检查方案', 'Check plan'),
      'review',
      true
    )
  if (draft && detailed) {
    const forecast = plans.prediction
    if (!forecast && o.canStudy)
      return cue(
        'draft',
        tr('先试再发', 'Test the draft'),
        tr(
          '方案已拟好，先推演 30 秒。推演不耗时、不用令。',
          'Study 30 seconds ahead. It costs no shift time or orders.'
        ),
        tr(
          '推演冻结当前外部条件。计划要逐条签发，切换方案 B 可以比较另一种方案。',
          'Studies freeze outside conditions. Compare draft B or issue one step at a time.'
        ),
        'study',
        tr('开始推演', 'Study'),
        'study'
      )
    const unsafe = forecast ? studyFeedback(forecast, o) : undefined
    const met = forecast?.criteria?.length && !unsafe
    return cue(
      'review',
      tr('复核方案', 'Review draft'),
      unsafe ??
        (met && forecast.ramping
          ? tr(
              '推演末读数达标，仍在爬坡。复核后跟踪实际出力。',
              'End readings meet the targets while still ramping. Review and track actual output.'
            )
          : met
            ? tr(
                '推演末读数达标。核对顺序，签发后观察回执和复稳计时。',
                'End readings meet the targets. Review the sequence, then watch receipts and the hold timer.'
              )
            : tr(
                '核对目标和执行顺序。确认后，逐条签发。',
                'Check the targets and sequence, then issue one order at a time.'
              )),
      unsafe
        ? tr(
            '复核中可对照目标和推演末读数。保留草案，切换 A/B 另试一种分配。',
            'Compare the targets with the end readings in Review. Switch A/B to try another allocation without losing this draft.'
          )
        : tr(
            '如果还有步骤，回执到达后用新读数重新推演。',
            'After each receipt, run a fresh study of the remaining steps.'
          ),
      'review',
      tr('打开复核', 'Review'),
      'review',
      !!unsafe
    )
  }
  if (detailed && plans.pair)
    return cue(
      'pair',
      tr('双机分担', 'Redispatch'),
      tr(
        '一台减、另一台等量增加。留意两台的延时和爬坡差别。',
        'Lower one target and raise the other by the same MW. Compare delays and ramp rates.'
      ),
      tr(
        '两道令依次执行。先增还是先减会改变中间几秒的负载率。比较方案 A 和 B。',
        'Orders execute in sequence. Compare the loading when raising first versus lowering first.'
      ),
      'field',
      tr('核对余量', 'Headroom'),
      'order'
    )
  const ramp =
    o.units.find((u) => u.connected && u.p != null && Math.abs(u.target - u.p) > 0.05) ??
    o.dc.find((u) => u.online && u.p != null && Math.abs(u.target - u.p) > 0.05)
  if (ramp && goal.dispatched && (detailed || goal.training.tier === 'standard'))
    return cue(
      'ramp-' + ramp.id,
      tr('正在爬坡', 'Ramping'),
      display(ramp.name) + ' · ' + ramp.p!.toFixed(1) + ' → ' + ramp.target.toFixed(1) + ' MW',
      tr(
        '目标值已改变，实发功率按爬坡速度逐步接近它。先推进观察，避免重复下令。',
        'The setpoint changed. The measured output follows at the ramp rate. Watch before changing it again.'
      ),
      'watch',
      watch,
      'clock'
    )
  if (
    (goal.items[1].done ||
      goal.handover.holding ||
      (status.waiting && goal.dispatched && !status.target && !goal.budget?.exposed)) &&
    detailed
  ) {
    return cue(
      'hold',
      goal.items[1].done
        ? tr('守到交班', 'Hold to handover')
        : status.waiting
          ? tr('继续监视', 'Stay alert')
          : tr('连续复稳', 'Hold steady'),
      status.waiting
        ? tr('当前目标达成，后续扰动仍需确认。', 'Current targets met. Watch for the next event.')
        : tr(
            '保持至自动交班。提前点结束，本局不能通关。',
            'Hold to automatic handover. Ending early forfeits the clear.'
          ),
      observe,
      'watch',
      watch,
      'clock'
    )
  }
  if (goal.aftershock && !goal.aftershock.inService)
    return cue(
      'trip',
      tr('追加跳闸', 'Extra trip'),
      display(goal.aftershock.name) + ' · ' + tr('核对闭锁与两端位置。', 'Check locks and both ends.'),
      tr(
        '检修释放后仍要检查实际分合位，按票操作。',
        'Check the two ends even after release. Use a switching ticket.'
      ),
      'ledger',
      tr('查看回报', 'Read log'),
      'alarms',
      true
    )
  if (!detailed) {
    if (d && goal.budget?.exposed && goal.training.tier === 'standard')
      return cue(
        'meters',
        tr('现场研判', 'Read the grid'),
        tr(
          '对照故障前后量测，核对交换偏差和通道余量。',
          'Compare pre-fault readings, schedule error and remaining margin.'
        ),
        observe,
        'field',
        tr('量测对照', 'Compare'),
        'guide'
      )
    return
  }
  if (plans.editing && plans.active) {
    const line = o.network.edges.find((e) => e.id === selected && e.kind !== 'transformer')
    if (line) {
      const statuses = line.positions
        .map((on, i) => (line.locks[i] ? display(line.locks[i]) : on ? tr('合', 'Closed') : tr('分', 'Open')))
        .join(' / ')
      return cue(
        'position-' + line.id,
        tr('核对位置', 'Switch positions'),
        display(line.name) +
          ' · ' +
          statuses +
          ' · ' +
          (line.unavailable
            ? tr('仍在退出，合闸前先查释放状态。', 'Out of service. Check release before closing.')
            : tr('复核两侧供电，先试算再签票。', 'Check both sides. Study before issuing.')),
        tr(
          '线路两端分别操作，母联只用一令。确认时填好票号和理由。',
          'Line ends are separate. A coupler uses one order. Record the ticket and reason.'
        ),
        'field',
        tr('查路径', 'Paths'),
        'order',
        line.unavailable
      )
    }
    const dc = o.dc.find((a) => a.id === selected)
    if (dc && canDispatch(o.authority, dc.id))
      return cue(
        'dc-' + dc.id,
        tr('直流计划', 'DC schedule'),
        !dc.online || dc.lock
          ? tr('该直流当前不可调，核对退出和闭锁状态。', 'DC unavailable. Check the trip and locks.')
          : tr(
              '正向受送功率按计划爬坡，上限 ' + dc.cap.toFixed(1) + ' MW。留意并行交流通道。',
              'The link ramps to its schedule, up to ' + dc.cap.toFixed(1) + ' MW. Watch parallel AC paths.'
            ),
        tr(
          '核对送端、受端和线路方向。在推演里检查交流功率变化。',
          'Check both terminals and the direction. Study AC flow changes.'
        ),
        'field',
        tr('查看量测', 'Readings'),
        'guide'
      )
    const u = o.units.find((a) => a.id === selected || a.bus === selected)
    if (u?.voltageControl && plans.voltage)
      return cue(
        'voltage-' + u.id,
        tr('机端电压', 'Terminal voltage'),
        tr(
          '目标范围 ' + u.voltageControl.min + '–' + u.voltageControl.max + ' pu。查看无功和远端电压。',
          'Range ' + u.voltageControl.min + '–' + u.voltageControl.max + ' pu. Check Mvar and remote voltage.'
        ),
        tr(
          '若要调出力，切换回有功。无功到限可能使实际电压偏离设定值。',
          'Switch to active power for MW. Reactive limits can cause voltage to deviate from the target.'
        ),
        'entry',
        tr('填写目标', 'Set target'),
        'draft'
      )
    if (u && canDispatch(o.authority, u.id)) {
      const p = u.p
      if (p == null || !availableUnits(o, []).includes(u))
        return cue(
          'unit-unavailable',
          tr('调节受限', 'Unavailable'),
          display(u.name) +
            ' · ' +
            tr(
              '检查是否离线、闭锁、已有待执行令或参与 AGC。',
              'Check connection, locks, pending orders or AGC.'
            ),
          observe,
          'field',
          tr('比较机组', 'Compare'),
          'guide',
          true
        )
      const inc = Math.max(0, u.cap - p),
        dec = Math.max(0, p - u.min)
      const err = left ?? d?.deviation,
        increasing = err != null && err > (d?.limit ?? 0)
      const decreasing = err != null && err < -(d?.limit ?? 0)
      const room = increasing ? inc : dec
      const short = (increasing || decreasing) && err != null && Math.abs(err) > room + (d?.limit ?? 0)
      const message = increasing
        ? tr('可增 ' + inc.toFixed(1), 'Up ' + inc.toFixed(1))
        : decreasing
          ? tr('可降 ' + dec.toFixed(1), 'Down ' + dec.toFixed(1))
          : tr(
              '可降 ' + dec.toFixed(1) + '，可增 ' + inc.toFixed(1),
              'Down ' + dec.toFixed(1) + ', up ' + inc.toFixed(1)
            )
      return cue(
        'unit-' + u.id,
        tr('拟定出力', 'Set output'),
        display(u.name) +
          ' · ' +
          message +
          ' MW · ' +
          (left != null && left > 0
            ? tr('合计还差 ' + left.toFixed(1) + ' MW。', 'Fleet needs ' + left.toFixed(1) + ' MW more. ')
            : '') +
          (short
            ? tr('可分给多台。填目标总值。', 'Consider a split. Enter the new total.')
            : tr('填调整后的总值，再编入方案。', 'Enter the new total and add to the plan.')),
        tr(
          '实发 ' +
            p.toFixed(1) +
            ' MW，范围 ' +
            u.min +
            '–' +
            u.cap.toFixed(1) +
            ' MW。目标 = 实发 + 增发量或实发 − 减发量。比较两种分担方式。',
          'Now ' +
            p.toFixed(1) +
            ' MW, range ' +
            u.min +
            '–' +
            u.cap.toFixed(1) +
            ' MW. Add or subtract the change to get the new total. Compare two allocations.'
        ),
        'entry',
        tr('填写目标', 'Set target'),
        'draft'
      )
    }
  }
  if (o.intro) {
    const outside = view === 'national' || view === 'all' || area !== ''
    if (outside)
      return cue(
        'port',
        tr('找到受端', 'Find the receiving area'),
        left == null
          ? tr('先到云港核对机组实发与断面量测。', 'Check measured output and the interface in Yungang.')
          : left > 0
            ? tr(
                '云港合计还差 ' + left.toFixed(1) + ' MW。进入云港查看本地电源。',
                'Yungang needs ' + left.toFixed(1) + ' MW more. Inspect its plants.'
              )
            : tr(
                '增发已达标。回云港核对交流受入和复稳条件。',
                'Output gain met. Check AC imports and stability in Yungang.'
              ),
        tr(
          '本局可调跨区通道和云港电源。进入区域只切换地图，任务与时钟保持不变。',
          'You control ties and Yungang plants. Enter the region without changing the task or clock.'
        ),
        'port',
        tr('进入云港', 'Yungang'),
        'map'
      )
    const u = o.units.find((a) => a.id === selected && !a.id.includes('-'))
    if (!u || (!plans.editing && plans.active))
      return cue(
        'select',
        tr('比较电源', 'Compare plants'),
        tr(
          (left != null && left > 0 ? '合计还差 ' + left.toFixed(1) + ' MW。' : '') +
            '看余量和爬坡速度。点电厂拟令，可以分给多台。',
          (left != null && left > 0 ? 'Fleet needs ' + left.toFixed(1) + ' MW more. ' : '') +
            'Compare headroom and ramps. Share the increase across plants.'
        ),
        tr(
          '首班可从海湾电厂试起。上调后看云港交流受入是否降至 340 MW 以内。',
          'Try a study on Bay Power and check whether AC imports fall to 340 MW or less.'
        ),
        'unit',
        tr('查看一台机组', 'Inspect a plant'),
        'map'
      )
    if (!u.connected || u.p == null || u.cap <= u.p)
      return cue(
        'unit-unavailable',
        tr('可调余量不足', 'No headroom'),
        display(u.name) +
          ' · ' +
          tr('先查可调上限，再看其他机组。', 'Check the available headroom at another plant.'),
        observe,
        'field',
        tr('比较机组', 'Compare units'),
        'guide',
        true
      )
    const start = u.p ?? u.target
    const head = Math.floor(u.cap - start)
    return cue(
      'unit-' + u.id,
      tr('拟定出力', 'Set output'),
      display(u.name) +
        ' · ' +
        tr(
          '当前 ' + start.toFixed(0) + ' MW，可增 ' + head + ' MW。填写调整后的总出力。',
          'Now ' + start.toFixed(0) + ' MW, up to ' + head + ' MW more. Enter the new total.'
        ),
      tr(
        '试算目标 = 当前实发 + 分担量。观察云港合计增发和交流受入，再决定是否继续调整。',
        'Study a target equal to current output plus your share of the change. Check the total gain and AC imports.'
      ),
      'field',
      tr('核对读数', 'Readings'),
      'draft'
    )
  }
  if (o.summary.unserved > 0)
    return cue(
      'loss',
      tr('先看失供', 'Locate lost load'),
      tr(
        '失供 ' + o.summary.unserved.toFixed(1) + ' MW。定位无电区域，找仍可送电的备用路径。',
        'Unserved ' +
          o.summary.unserved.toFixed(1) +
          ' MW. Locate the affected area and trace an available feed.'
      ),
      tr(
        '查看两侧是否有电、是否闭锁。合闸前在方案里预演并核对复电后的通道负载。',
        'Check supply on both sides and locks. Study the loading after restoration.'
      ),
      'field',
      tr('查看证据', 'Evidence'),
      'map',
      true
    )
  if (d) {
    const error = d.deviation
    const direction =
      error === null
        ? tr('量测待核', 'Verify readings')
        : d.inBand
          ? tr('计划带内，检查通道和备用。', 'In band. Check the corridor and reserve.')
          : error > 0
            ? tr('实测高于计划，试算增加受端出力。', 'Above schedule. Study more local generation.')
            : tr('实测低于计划，试算减少受端出力。', 'Below schedule. Study less local generation.')
    return cue(
      'measure',
      tr('核对偏差', 'Schedule error'),
      signed(error) + ' MW · ' + direction,
      tr(
        '偏差 = 实测 − 计划。外送用负号表示。请同时核对另一项约束，留意网损与爬坡。',
        'Error = actual minus schedule. Exports are negative. Check the other limit, losses and ramps.'
      ),
      'field',
      tr('量测对照', 'Readings'),
      'guide'
    )
  }
  return cue(
    'brief',
    tr('本班提示', 'Shift advice'),
    display(easy ? goal.hint || o.course.goal : o.course.goal),
    display(easy ? (o.hint ?? o.course.brief) : observe),
    'guide',
    guide,
    'guide'
  )
}

export function importantAlarm(o: Live) {
  const m = o.mission
  if (!m) return
  const requested = [
    !m.items[0].done && !m.items[0].missed && m.first,
    m.followUp && !m.followUp.confirmed && m.followUp,
    m.aftershock && !m.aftershock.confirmed && m.aftershock,
  ].filter(Boolean)
  return (
    o.alarms.find(
      (a) =>
        a.acked === null &&
        /^(trip|derate):/.test(a.id) &&
        requested.some((s) => s && ('v' in s ? s.v === a.origin : s.id === a.target))
    ) ?? o.alarms.find((a) => a.acked === null && a.id.startsWith('trip:'))
  )
}
