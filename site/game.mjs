// Turn the published, self-contained build into the same game with cacheable assets.
// Only trusted bytes pinned by both the ZIP and HTML digests enter this step.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'
import { offline } from './release.mjs'

export const sha256 = (data) => createHash('sha256').update(data).digest('hex')

export function extract(archive, item) {
  if (archive.length !== item.size || sha256(archive) !== item.sha256)
    throw new Error('Incorrect archive for ' + item.name)
  // The published release uses one deflated file with no encryption or data
  // descriptor. Never use a path from the archive to write to the filesystem.
  const nameEnd = 30 + archive.readUInt16LE(26)
  const offset = nameEnd + archive.readUInt16LE(28)
  const end = offset + archive.readUInt32LE(18)
  if (
    archive.readUInt32LE(0) !== 0x04034b50 ||
    archive.readUInt16LE(6) !== 0 ||
    archive.readUInt16LE(8) !== 8 ||
    archive.toString('utf8', 30, nameEnd) !== item.html ||
    archive.readUInt32LE(22) !== item.htmlBytes ||
    archive.readUInt32LE(end) !== 0x02014b50
  )
    throw new Error('Review the single-file release format before publishing')
  const html = inflateRawSync(archive.subarray(offset, end), { maxOutputLength: item.htmlBytes })
  if (html.length !== item.htmlBytes || sha256(html) !== item.htmlSha256)
    throw new Error('Incorrect game HTML digest')
  return html.toString('utf8')
}

async function portable() {
  const item = offline[0]
  if (process.env.TIDAL_PORTABLE) return extract(readFileSync(process.env.TIDAL_PORTABLE), item)
  // This is a build-time fetch only. Neither GitHub nor an API is needed to play.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(item.url, { signal: AbortSignal.timeout(75000) })
      if (!response.ok) throw new Error('GitHub returned HTTP ' + response.status)
      return extract(Buffer.from(await response.arrayBuffer()), item)
    } catch (error) {
      if (attempt === 2)
        throw new Error('Could not verify Portable. Set TIDAL_PORTABLE to the published ZIP.', {
          cause: error,
        })
      await new Promise((resolve) => setTimeout(resolve, 900 * (attempt + 1)))
    }
  }
}

export async function buildGame(emit) {
  const original = await portable()
  const start = '<script type="module">'
  const end = '</script>'
  const from = original.indexOf(start)
  const to = original.indexOf(end, from)
  if (
    from < 0 ||
    to < 0 ||
    original.lastIndexOf(end) !== to ||
    !original.includes('id="third-party-notices"')
  )
    throw new Error('Review the portable module and licence notices')
  const asset = (extension, data) => {
    const path = 'static/' + sha256(data).slice(0, 20) + '.' + extension
    emit('play/desk/' + path, data)
    return './' + path
  }
  // The game already supports local image URLs in its desktop renderer.
  // Do not transform the JS, encode another copy of the pictures or remove credits.
  let count = 0
  const js = original
    .slice(from + start.length, to)
    .replace(/"data:image\/webp;base64,([A-Za-z0-9+/=]+)"/g, (_, source) => {
      count++
      return JSON.stringify(asset('webp', Buffer.from(source, 'base64')))
    })
  if (count !== 51 || js.length > 4_000_000 || js.includes('sourceMappingURL='))
    throw new Error('Unexpected game bundle. Check for new embedded resources.')
  const script = asset('js', js)
  const shell =
    original.slice(0, from) +
    '<script type="module" src="' +
    script +
    '"></script>' +
    original.slice(to + end.length)
  const html = shell
    .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '')
    .replace(/<style[^>]*>([\s\S]*?)<\/style>/g, (_, style) => {
      const css = style.replace(
        /url\(data:font\/(woff2?);base64,([A-Za-z0-9+/=]+)\)/g,
        (_, ext, source) => 'url(./' + asset(ext, Buffer.from(source, 'base64')).split('/').pop() + ')'
      )
      return '<link rel="stylesheet" href="' + asset('css', css) + '">'
    })
  if (html.length > 50_000 || /<script(?! [^>]*src=)|<style|unsafe-inline/.test(html))
    throw new Error('Unexpected inline game payload')
  emit('play/desk/index.html', html)
}
