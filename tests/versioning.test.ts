import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  announcement,
  currentRelease,
  moreRecent,
  readAnnouncement,
  reminderDelay,
  reminderDue,
} from '../web/src/versioning'
import { version } from '../package.json'

test('published notes and both local captions accompany the package version', () => {
  assert.equal(currentRelease.version, version)
  assert.ok(currentRelease.changes.length >= 2)
  for (const [cn, en] of [currentRelease.title, ...currentRelease.changes]) {
    assert.match(cn, /\p{Script=Han}/u)
    assert.doesNotMatch(en, /\p{Script=Han}/u)
  }
  for (const invalid of [null, {}, { ...currentRelease, changes: [] }, { ...currentRelease, title: ['X'] }]) {
    assert.ok(!announcement.safeParse(invalid).success)
  }
})

test('later keeps the badge but suppresses only the acknowledged version for one hour', () => {
  const now = 1780000000000
  assert.equal(reminderDelay, 60 * 60 * 1000)
  const saved = JSON.stringify({ version, until: now + reminderDelay })
  assert.equal(reminderDue(version, saved, now), false)
  assert.equal(reminderDue(version, saved, now + reminderDelay - 1), false)
  assert.equal(reminderDue(version, saved, now + reminderDelay), true)
  assert.equal(reminderDue('99.0.0', saved, now), true)
  assert.equal(reminderDue(version, saved, now - 5000), true)
  for (const raw of [
    null,
    '',
    '{',
    'null',
    '[]',
    'x'.repeat(200),
    JSON.stringify({ version, until: 'later' }),
  ])
    assert.equal(reminderDue(version, raw, now), true)
})

test('numeric release order never prompts upgrades for rollback, copies or malformed notices', () => {
  const order = [
    '0.1.0-alpha.99',
    '0.1.0-beta.2',
    '0.1.0-beta.3',
    '0.1.0-beta.10',
    '0.1.0-rc.1',
    '0.1.0',
    '0.1.1-alpha.1',
    '0.1.1-beta.3',
    '0.1.1-beta.4',
    '0.2.0',
    '0.10.0',
    '1.0.0',
  ]
  for (const [i, a] of order.entries())
    for (const [j, b] of order.entries()) assert.equal(moreRecent(a, b), i > j, a + ' versus ' + b)
  for (const v of ['v1.1', '0.1.0-beta.03', '1.0.0-preview', '2.3.4/foo', '3.0.0\n', '3.0.0-rc.0x1']) {
    assert.ok(!moreRecent(v))
    assert.ok(!announcement.safeParse({ ...currentRelease, version: v }).success)
  }
})

test('check fetches only anonymous same-origin JSON and rejects HTML, malformed and oversized bodies', async (t) => {
  const controller = new AbortController()
  let body = JSON.stringify({ ...currentRelease, url: 'https://example.com' })
  let type = 'application/json; charset=UTF-8'
  t.mock.method(globalThis, 'fetch', async (url: RequestInfo | URL, options?: RequestInit) => {
    assert.equal(url, './version.json')
    assert.deepEqual(options, {
      mode: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    })
    return new Response(body, { headers: { 'content-type': type } })
  })
  assert.deepEqual(await readAnnouncement(controller.signal), currentRelease)
  type = 'text/html'
  await assert.rejects(readAnnouncement(controller.signal))
  type = 'application/json'
  body += ' '.repeat(8192)
  await assert.rejects(readAnnouncement(controller.signal))
  body = JSON.stringify({ ...currentRelease, version: 'test' })
  await assert.rejects(readAnnouncement(controller.signal))
})
