// Run from the checkout after "node site/build.mjs". No network or packages required.
import assert from 'node:assert/strict'
import { readFileSync, statSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sha256, extract } from './game.mjs'
import {
  downloads,
  checksum,
  offline,
  webChecksum,
  play,
  repository,
  release,
  trial,
  build,
} from './release.mjs'

const site = dirname(fileURLToPath(import.meta.url))
const dist = join(site, 'dist')
// WebKit checks a JSON download created inside the desk against the parent's frame-src.
// Only the player shell can use local blobs. The desk has no network access.
const config = JSON.parse(readFileSync(join(site, 'vercel.json'), 'utf8'))
function policy(path) {
  const matched = config.headers
    .filter(({ source }) => new RegExp('^' + source + '$').test(path))
    .flatMap(({ headers }) => headers)
    .filter(({ key }) => key.toLowerCase() === 'content-security-policy')
  assert.equal(matched.length, 1, path)
  return matched[0].value.split(';').map((part) => part.trim())
}
for (const path of ['/play/', '/play/index.html']) {
  assert.ok(policy(path).includes("frame-src 'self' blob:"))
  assert.ok(policy(path).includes("frame-ancestors 'none'"))
}
for (const path of ['/', '/zh/']) {
  assert.ok(!policy(path).some((rule) => rule.includes('blob:')))
  assert.ok(policy(path).includes("frame-ancestors 'none'"))
}
assert.ok(policy('/play/desk/').includes("frame-ancestors 'self'"))
assert.ok(policy('/play/desk/').includes("connect-src 'none'"))
const root = dirname(site)
const read = (path) => readFileSync(path, 'utf8')
const families = {
  silicon: ['macOS · Apple Silicon', '-Apple-Silicon.zip'],
  intel: ['macOS · Intel', '-Intel.zip'],
  windows: ['Windows · x64', '-Windows-x64-Setup.exe'],
  linux: ['Linux · amd64', '-Linux-amd64.deb'],
}
assert.deepEqual(downloads.map((d) => d.id).sort(), Object.keys(families).sort())
assert.equal(new Set(downloads.map((d) => d.sha256)).size, downloads.length)
const integrity = (items) =>
  items
    .slice()
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .map((d) => d.sha256 + '  ' + d.name + '\n')
    .join('')
const production = 'https://tidal-grid.vercel.app'
// Validate destinations without matching the development commands in README.
function checkLinks(text) {
  for (const [, link] of text.matchAll(/(?:href="|\]\()([^"\s)]+)/g)) {
    if (!/^(?:[a-z]+:|\/\/)/i.test(link)) continue
    assert.ok(
      link.startsWith(trial) ||
        link.startsWith(production + '/') ||
        link === repository ||
        link.startsWith(repository + '/'),
      'Unexpected public link: ' + link
    )
    assert.doesNotMatch(link, /issues\/new|releases\/tag\/untagged-|\/login\b/)
  }
}
for (const lang of ['en', 'zh']) {
  const page = read(join(dist, lang === 'zh' ? 'zh/index.html' : 'index.html'))
  const suffix = lang === 'zh' ? '.zh-CN.md' : '.md'
  const guide = join(root, 'docs/DESKTOP' + suffix)
  const readme = join(root, 'README' + suffix)
  const wrong = lang === 'zh' ? 'en' : 'zh'
  assert.ok(page.includes(`lang="${lang === 'zh' ? 'zh-CN' : 'en'}"`))
  assert.ok(page.includes(`<a class="language" href="${lang === 'zh' ? '/' : '/zh/'}"`))
  assert.ok(page.includes(repository + '/blob/main/docs/DESKTOP' + suffix))
  assert.ok(
    !page.includes('-' + wrong + '.webp') &&
      !page.includes('-' + wrong + '.mp4') &&
      !page.includes('-' + wrong + '.jpg')
  )
  assert.ok(!page.includes('<video'), 'Gameplay should load on request')
  assert.ok(!/src="https?:/.test(page), 'The site must start without third-party requests')
  assert.ok(!/localhost|file:\/\/|untagged-|[a-z]+_pat_|\/workspace\//.test(page))
  for (const ref of page.matchAll(/\b(?:href|src|data-src|srcset)="(\/[^"]*)"/g)) {
    const { pathname } = new URL(ref[1], production)
    const file = join(dist, pathname.endsWith('/') ? pathname + 'index.html' : pathname)
    assert.ok(statSync(file).isFile(), ref[1])
  }
  assert.ok(page.includes('<a class="primary" href="' + play(lang) + '"'))
  assert.ok(page.includes('href="#offline"') && page.includes('id="offline"'))
  const shots = [
    'lights-out-' + lang + '.webp',
    'scene-link-' + lang + '.jpg',
    'scene-scheme-' + lang + '.jpg',
  ]
  const captures = shots.map((name, i) => {
    assert.ok(page.includes('href="/media/' + name + '" data-photo="' + i + '"'))
    assert.ok(read(guide).includes('/media/' + name))
    return sha256(readFileSync(join(dist, 'media', name)))
  })
  assert.equal(new Set(captures).size, 3)
  assert.ok(page.includes('id="cranes"') && page.includes('href="#cranes"'))
  assert.ok(page.includes('/media/alpha2-' + lang + '.jpg'))
  assert.ok(page.includes('/media/cranes-' + lang + '.jpg'))
  assert.equal((page.match(/data-crane="/g) || []).length, 3)
  assert.equal((page.match(/data-crane-state="/g) || []).length, 3)
  for (const reading of ['42.7%', '75.5%', '101.9%', '09:11', '07:46*'])
    assert.ok(page.includes(reading), reading)
  const manual = read(guide)
  for (const id of ['alpha2', 'saves']) assert.ok(manual.includes('id="' + id + '"'))
  assert.ok(manual.includes('handoff-02-' + lang + '.jpg'))
  assert.ok(manual.includes('cranes-' + lang + '.jpg'))
  const docs = [read(guide), read(readme)]
  for (const text of [page, ...docs]) {
    checkLinks(text)
    assert.ok(text.includes((text === page ? '' : production) + play(lang)))
    for (const d of offline) {
      const line = text.split('\n').find((l) => l.includes(d.url))
      assert.equal(text.split(d.url).length, 2, d.name)
      if (text === page) {
        assert.ok(line.includes('data-target="' + d.id + '"'))
        assert.ok(text.includes(d.sha256) && text.includes(d.mb + ' MiB'))
      } else assert.ok(line.includes('ZIP · ' + d.mb + ' MiB'))
    }
    for (const link of [repository + '/issues', release, checksum, webChecksum, trial + '?lang=' + lang])
      assert.ok(text.includes(link), link)
    for (const clip of ['guide', 'dispatch', 'trailer']) {
      assert.ok(text.includes(clip + '-' + lang + '.mp4'), clip)
    }
    for (const d of downloads) {
      const [label, suffix] = families[d.id]
      assert.ok(
        d.url.startsWith(repository + '/releases/download/') &&
          d.url.includes(build) &&
          d.url.endsWith(suffix)
      )
      assert.equal(text.split(d.url).length, 2, d.name)
      const line = text.split('\n').find((l) => l.includes(d.url))
      if (text === page) assert.ok(line.includes('data-target="' + d.id + '"'))
      else assert.ok(line.includes(label) && line.includes(d.mb + ' MiB'), line)
    }
  }
  for (const d of downloads) assert.ok(page.includes(d.sha256))
  for (const [i, doc] of [guide, readme].entries()) {
    for (const ref of docs[i].matchAll(/\]\((?!https?:\/\/|#)([^) #]+)(?:#[^)]*)?\)/g)) {
      assert.ok(existsSync(resolve(dirname(doc), ref[1])), doc + ' refers to ' + ref[1])
    }
  }
}
for (const f of readdirSync(dist, { recursive: true })) {
  if (statSync(join(dist, f)).isFile()) {
    assert.ok(/\.(?:css|txt|svg|js|html|woff2?|mp4|webp|jpg)$/.test(f))
    assert.ok(!/\.map\.|\.env|\.git|\.vercel/.test(f))
  }
}
checkLinks(read(join(dist, 'play/index.html')))
const desk = join(dist, 'play/desk')
const shell = read(join(desk, 'index.html'))
const assets = readdirSync(join(desk, 'static'))
assert.equal(assets.filter((file) => file.endsWith('.webp')).length, 51)
assert.equal(assets.filter((file) => /\.woff2?$/.test(file)).length, 12)
assert.equal(assets.filter((file) => file.endsWith('.js')).length, 1)
assert.ok(shell.includes('id="third-party-notices"'))
for (const file of assets) {
  const bytes = readFileSync(join(desk, 'static', file))
  assert.equal(sha256(bytes).slice(0, 20), file.split('.')[0])
  if (file.endsWith('.css') || file.endsWith('.js')) assert.ok(shell.includes('./static/' + file))
  if (file.endsWith('.js')) {
    const js = bytes.toString('utf8')
    assert.ok(js.includes(repository))
    assert.doesNotMatch(
      js,
      /Tidal-Grid-Studio|localhost|127\.0\.0\.1|sourceMappingURL=|file:\/\/|\/workspace\//
    )
    for (const image of assets.filter((f) => f.endsWith('.webp'))) assert.ok(js.includes('./static/' + image))
  }
}
if (process.argv[2]) {
  const folder = resolve(process.argv[2])
  for (const [list, items] of [
    [checksum, downloads],
    [webChecksum, offline],
  ]) {
    assert.equal(read(join(folder, list.split('/').pop())), integrity(items))
    for (const d of items) {
      const file = join(folder, d.name)
      assert.equal(statSync(file).size, d.size)
      const bytes = readFileSync(file)
      if (d.html) extract(bytes, d)
      else assert.equal(sha256(bytes), d.sha256)
    }
  }
  console.log('Verified all eight release assets including both offline HTML payloads.')
}
console.log(
  'Verified play, three distinct captures per language, public links, documentation and game assets.'
)
