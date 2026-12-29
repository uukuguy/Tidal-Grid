// Run from the checkout after "node site/build.mjs". No network or packages required.
import assert from 'node:assert/strict'
import { readFileSync, statSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { downloads, checksum, repository, release, trial, build } from './release.mjs'

const site = dirname(fileURLToPath(import.meta.url))
const dist = join(site, 'dist')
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
const integrity = downloads
  .slice()
  .sort((a, b) => (a.name < b.name ? -1 : 1))
  .map((d) => d.sha256 + '  ' + d.name + '\n')
  .join('')
for (const lang of ['en', 'zh']) {
  const page = read(join(dist, lang === 'zh' ? 'zh/index.html' : 'index.html'))
  const suffix = lang === 'zh' ? '.zh-CN.md' : '.md'
  const guide = join(root, 'docs/DESKTOP' + suffix)
  const readme = join(root, 'README' + suffix)
  const wrong = lang === 'zh' ? 'en' : 'zh'
  assert.ok(page.includes(`lang="${lang === 'zh' ? 'zh-CN' : 'en'}"`))
  assert.ok(page.includes(`<a class="language" href="${lang === 'zh' ? '/' : '/zh/'}"`))
  assert.ok(page.includes(repository + '/blob/main/docs/DESKTOP' + suffix))
  assert.ok(!page.includes('-' + wrong + '.webp') && !page.includes('-' + wrong + '.mp4'))
  assert.ok(!page.includes('<video'), 'Gameplay should load on request')
  assert.ok(!/src="https?:/.test(page), 'The site must start without third-party requests')
  assert.ok(!/localhost|file:\/\/|untagged-|[a-z]+_pat_|\/workspace\//.test(page))
  for (const ref of page.matchAll(/\b(?:href|src|data-src|srcset)="(\/[^"]*)"/g)) {
    const file = join(dist, ref[1].endsWith('/') ? ref[1] + 'index.html' : ref[1])
    assert.ok(statSync(file).isFile(), ref[1])
  }
  const docs = [read(guide), read(readme)]
  for (const text of [page, ...docs]) {
    for (const link of [release, checksum, trial + '?lang=' + lang]) assert.ok(text.includes(link), link)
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
    assert.ok(/\.(?:css|txt|svg|js|html|woff2|mp4|webp|jpg)$/.test(f))
    assert.ok(!/\.map\.|\.env|\.git|\.vercel/.test(f))
  }
}
if (process.argv[2]) {
  const folder = resolve(process.argv[2])
  assert.equal(read(join(folder, checksum.split('/').pop())), integrity)
  for (const d of downloads) {
    const file = join(folder, d.name)
    assert.equal(statSync(file).size, d.size)
    assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'), d.sha256)
  }
  console.log('Verified every local release asset against the public manifest.')
}
console.log('Verified both languages, media, README links, chip and OS labels, file sizes and checksums.')
