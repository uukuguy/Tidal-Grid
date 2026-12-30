import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpCircle, RefreshCw, Radio } from 'lucide-react'
import type { Listing, Live } from '../../engine/runtime'
import { tr } from './coach'
import { call, hosted, offline } from './client'
import { Modal } from './ui'
import { ReleaseNotesLink } from './i18n/Links'
import { read, readWorkspace, scopeKey } from './progress'
import { currentRelease, type Release } from './versioning'
import type { Updates } from './useUpdates'
import './releases.css'

/** Reviewing is the player's choice. Discovery keeps the shift running. */
export function UpdatePrompt({
  release,
  review,
  later,
}: {
  release: Release
  review: () => void
  later: (version: string) => void
}) {
  return (
    <aside
      className="releasePrompt"
      role="dialog"
      aria-modal="false"
      aria-labelledby="update-title"
      aria-describedby="update-summary"
      data-version={release.version}
    >
      <div className="releaseSignal" role="status">
        <ArrowUpCircle size={17} aria-hidden />
        <strong>{tr('发现新版本', 'Update available')}</strong>
        <bdi>v{release.version}</bdi>
      </div>
      <h3 id="update-title">{tr(...release.title)}</h3>
      <p id="update-summary">{tr(...release.changes[0])}</p>
      <div className="releaseActions">
        <button className="secondary" onClick={() => later(release.version)}>
          {tr('稍后提醒', 'Remind me later')}
        </button>
        <button className="primary" onClick={review} aria-haspopup="dialog">
          {tr('查看更新', 'View update')}
        </button>
      </div>
    </aside>
  )
}

function Entry({ release, label }: { release: Release; label: string }) {
  return (
    <section className="releaseEntry" data-release={release.version}>
      <div>
        <b>
          {label} · v{release.version}
        </b>
        <h3>{tr(...release.title)}</h3>
      </div>
      <ul>
        {release.changes.map((line, index) => (
          <li key={index}>{tr(...line)}</li>
        ))}
      </ul>
    </section>
  )
}

export function ReleaseNotes({
  updates,
  live,
  ready,
  persistent,
  close,
}: {
  updates: Updates
  live: Live
  ready: boolean
  persistent: boolean
  close: () => void
}) {
  const { status, next, check } = updates
  const [applying, apply] = useState(false)
  const [error, fail] = useState(false)
  const mounted = useRef(false)
  useLayoutEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  // Only a deliberate click can reload a hosted, durable, stopped shift. Re-check
  // publication, desk pointer and the committed IndexedDB revision before leaving.
  async function update() {
    if (!hosted || !next || !ready || !persistent || applying) return
    apply(true)
    fail(false)
    try {
      const confirmed = await check()
      if (!mounted.current || confirmed?.version !== next.version) return
      const list = await call<Listing[]>('list')
      const key = scopeKey('local', true)
      const saved = list.find((s) => s.id === live.id)
      if (!mounted.current) return
      if (
        !navigator.onLine ||
        !saved ||
        saved.version !== live.version ||
        saved.phase !== live.phase ||
        read(key) !== live.id ||
        !readWorkspace(key, live.id)
      )
        throw Error()
      location.reload()
    } catch {
      if (mounted.current) fail(true)
    } finally {
      if (mounted.current) apply(false)
    }
  }

  return (
    <Modal
      cls="releaseNotes"
      title={tr('版本与更新', 'Release notes')}
      kicker={'TIDAL GRID  /  v' + currentRelease.version}
      close={close}
    >
      {hosted ? (
        <div className="updateState" data-state={status}>
          <div role="status">
            <Radio size={17} />
            {status === 'checking'
              ? tr('正在检查版本…', 'Checking for updates…')
              : status === 'error'
                ? tr('暂时无法检查，稍后自动重试。', 'Unable to check. Will retry automatically.')
                : next
                  ? tr('发现新版本', 'Update available') + ' · v' + next.version
                  : status === 'ready'
                    ? tr('已是最新版本', 'Up to date')
                    : tr('等待联网', 'Waiting for a connection')}
          </div>
          <button
            className="secondary"
            disabled={applying || status === 'checking'}
            onClick={() => {
              fail(false)
              void check()
            }}
          >
            <RefreshCw size={14} />
            {tr('检查更新', 'Check now')}
          </button>
          <p>
            {tr(
              '进入、切回或恢复联网时检查，前台每 10 分钟再查。发现新版会弹出提示。稍后提醒可静音一小时，页面不会自动刷新。',
              'Checks on startup, tab return, reconnection and every 10 minutes in the foreground. Snooze the prompt for an hour or choose when to reload.'
            )}
          </p>
        </div>
      ) : (
        <p>
          {offline
            ? tr(
                '单文件版离线运行。更换文件前，请先在复盘档案中导出备份。',
                'The single-file edition stays offline. Export a backup from Archive before replacing the file.'
              )
            : tr(
                '训练服务由管理员更新。',
                'Updates to this training server are managed by its administrator.'
              )}
        </p>
      )}
      {next && (
        <>
          <Entry release={next} label={tr('可更新', 'Available')} />
          <div className="applyUpdate">
            <p role={error ? 'alert' : undefined}>
              {error || !persistent
                ? tr(
                    '无法确认本机存档。请先在复盘档案中导出备份，本页会保持打开。',
                    'Cannot verify the local save. Export a backup from Archive first. This page will stay open.'
                  )
                : !ready
                  ? tr(
                      '请等待保存完成，在暂停或交班后退出回放再更新。',
                      'Wait for saving to finish, pause or finish the shift and leave replay before updating.'
                    )
                  : tr(
                      '更新会重新载入本页，保留已保存的班次和 A/B 草案。',
                      'Reloads this page and keeps saved shifts and A/B drafts.'
                    )}
            </p>
            <button
              className="primary"
              disabled={!persistent || !ready || applying || status === 'checking'}
              onClick={() => void update()}
            >
              <ArrowUpCircle size={17} />
              {applying ? tr('核对存档…', 'Checking save…') : tr('更新并载入', 'Update & reload')}
            </button>
          </div>
        </>
      )}
      <Entry release={currentRelease} label={tr('当前版本', 'Installed')} />
      <div className="releaseHistory">
        <h3>{tr('此前更新', 'Earlier builds')}</h3>
        {offline && <ReleaseNotesLink />}
      </div>
      <dl>
        <dt>v0.1.1-beta.3 · {tr('首班名牌', 'First-watch portraits')}</dt>
        <dd>
          {tr(
            '首次从六名调度员中随机选一位并保存。更新说明直接打开当前语言版本。',
            'Your first watch saves one of six dispatchers at random. Release notes open directly in your language.'
          )}
        </dd>
        <dt>v0.1.0-beta.3 · {tr('林岑接班', 'Lin Cen takes the watch')}</dt>
        <dd>
          {tr(
            '首班自动显示头像。网页版可主动提醒更新，也可推迟一小时，重载前会核对存档。',
            'First-watch portraits and web update prompts. Snooze for an hour or review the update. Saves are checked before reloading.'
          )}
        </dd>
        <dt>v0.1.0-beta.2 · {tr('风起值班台', 'A change in the weather')}</dt>
        <dd>
          {tr(
            '18 个现场有了独立的时钟和天气。加入六位调度员、名牌和自动版本检查。',
            'Distinct clocks and weather in 18 scenes, six dispatchers, personal nameplates and automatic update checks.'
          )}
        </dd>
        <dt>69dd6d1 · {tr('带教与临场研判', 'Coaching and field calls')}</dt>
        <dd>
          {tr(
            '加入 9 项临场研判、首班引导、通关后自动升档和 16 个手册主题。A/B 推演可对照偏差、风险和爬坡。',
            'Nine field calls, a guided first watch, automatic progression and 16 handbook topics. Compare errors, risk and ramps in A/B studies.'
          )}
        </dd>
        <dt>2083458 · {tr('任务与交班', 'Shift goals and handover')}</dt>
        <dd>
          {tr(
            '简报列出阶段目标、胜负条件与星级，席位名称和旧档显示同步更新。',
            'Briefs show milestones, win conditions and stars. New desk names also appear on old saves.'
          )}
        </dd>
        <dt>v0.1.0-beta.1 · {tr('首次公开测试', 'First public beta')}</dt>
        <dd>
          {tr(
            '一个经营区、八个区域，提供沙盘、全网探索、应急挑战和复盘。',
            'One territory and eight regions with a map, full network view, emergencies and replay.'
          )}
        </dd>
      </dl>
      <div className="modalFoot">
        <button className="secondary" onClick={close}>
          {next ? tr('稍后更新', 'Later') : tr('返回驾驶舱', 'Back to cockpit')}
        </button>
      </div>
    </Modal>
  )
}
