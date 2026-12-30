import { copyFileSync, readFileSync, mkdirSync, writeFileSync, readdirSync, lstatSync, unlinkSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { copy } from './copy.mjs'
import {
  repository,
  trial,
  version,
  build,
  release,
  downloads,
  checksum,
  offline,
  webChecksum,
  play,
} from './release.mjs'
import { buildGame, sha256 } from './game.mjs'

const root = dirname(fileURLToPath(import.meta.url))
const out = join(root, 'dist')
// A preview has no public canonical URL. Specify the verified host when publishing.
const origin = process.env.SITE_ORIGIN || ''
if (origin && !/^https:\/\/[a-z0-9.-]+$/.test(origin))
  throw new Error('Expected a site origin without a path')

const symbol =
  '<svg class="mark" viewBox="0 0 48 40" aria-hidden="true"><path d="M1 23 10 9h12l-4 7h-5l-4 7zm45-6-9 14H25l4-7h5l4-7z" fill="currentColor"/><path d="M16 37 27 20h-6L32 3" stroke="currentColor" stroke-width="4.8" fill="none"/></svg>'
const paths = {
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  up: 'M6 18 18 6M7 6h11v11',
  down: 'M12 4v16m-7-7 7 7 7-7',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  play: 'M7.5 4.5v15L20 12z',
  close: 'm5 5 14 14m0-14L5 19',
  expand: 'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM2 12h20M12 2c-5.5 5-5.5 15 0 20 5.5-5 5.5-15 0-20',
  chip: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
  window: 'M3 4h18v16H3ZM3 9h18M7 6.5h.1m3 0h.1',
  terminal: 'M3 4h18v16H3Zm4 5 3 3-3 3m6 0h4',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 6v6l3 2',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 11v5M12 7.8v.1',
}
const icon = (id) =>
  `<svg class="ico i-${id}" viewBox="0 0 24 24" stroke="currentColor" fill="${id === 'play' ? 'currentColor' : 'none'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`
const html = (lang) => {
  const t = copy[lang],
    zh = lang === 'zh',
    route = zh ? '/zh/' : '/'
  const notes = repository + '/blob/main/docs/DESKTOP' + (zh ? '.zh-CN' : '') + '.md'
  const web = trial + '?lang=' + lang
  const launch = play(lang)
  const mark = `<a class="brand" href="#top" aria-label="${t.brand} · ${t.top}">${symbol}<span>${zh ? '潮境<small>TIDAL GRID</small>' : 'TIDAL GRID'}</span></a>`
  const media = (key) => '/media/' + key + '-' + lang
  const film = (id, label, duration, name) =>
    `<a class="film film-${id}" href="${media(id)}.mp4" data-caption="${name}" data-sound="${id === 'trailer' ? t.score : t.quiet}"><i>${icon('play')}</i>${label} <time>${duration}</time></a>`
  const picture = (id, alt, width, height, active, index, ext = 'webp') =>
    `<a class="screen" href="${media(id)}.${ext}" data-photo="${index}" data-caption="${alt}" aria-label="${t.zoom} · ${alt}" ${active ? '' : 'hidden'}>
        <img decoding="async" width="${width}" height="${height}" data-src="${media(id)}.${ext}" alt="${alt}">
        <noscript><img loading="lazy" decoding="async" width="${width}" height="${height}" src="${media(id)}.${ext}" alt="${alt}"></noscript>
        <span class="zoom">${icon('expand')}</span></a>`
  return `<!doctype html>
<html lang="${t.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <noscript><link rel="stylesheet" href="/fallback.css"></noscript>
  <meta name="theme-color" content="#06131e">
  <title>${t.title}</title>
  <meta name="description" content="${t.summary}">
  <meta property="og:title" content="${t.title}">
  <meta property="og:description" content="${t.summary}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${zh ? 'zh_CN' : 'en_US'}">
  <meta property="og:image" content="${origin}${media('alpha2')}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  ${
    origin
      ? `<link rel="canonical" href="${origin}${route}">
  <meta property="og:url" content="${origin}${route}">`
      : ''
  }
  <link rel="alternate" hreflang="zh-CN" href="${origin}/zh/">
  <link rel="alternate" hreflang="en" href="${origin}/">
  <link rel="alternate" hreflang="x-default" href="${origin}/">
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/barlow-bold.woff2" as="font" crossorigin>
  <link rel="stylesheet" href="/style.css">
  <script src="/app.js" defer></script>
</head>
<body id="top">
<a class="skip" href="#download">${t.skip}</a>
<header>
  <div class="wrap bar">
    ${mark}
    <nav aria-label="${t.nav}"><a href="#watch">${t.watch}</a><a href="#modes">${t.modes}</a><a href="#download">${t.download}</a></nav>
    <div class="links">
      <a class="project" href="${repository}" aria-label="GitHub · Tidal-Grid">GitHub ${icon('up')}</a>
      <a class="language" href="${zh ? '/' : '/zh/'}" lang="${t.otherLang}" hreflang="${t.otherLang}">${icon('globe')}${t.other}</a>
      <a class="trial" href="${web}">${t.trial} ${icon('up')}</a>
    </div>
  </div>
</header>
<main>
  <section class="hero">
    <picture class="scenery" aria-hidden="true">
      <source media="(max-width:660px) and (orientation:portrait)" srcset="/media/skyline.webp">
      <img src="/media/hanhai.webp" width="1672" height="941" fetchpriority="high" alt="">
    </picture>
    <div class="wrap greeting">
      <a class="eyebrow hero-edition" href="#cranes"><b>${t.kicker}</b><span>${version}</span> <em>${t.teaser} ${icon('arrow')}</em></a>
      <h1>${t.headline}</h1>
      <p>${t.intro}</p>
      <div class="actions">
        <a class="primary" href="${launch}" aria-label="${t.cta} · ${t.browser}">${icon('play')} ${t.cta}</a>
        ${film('trailer', t.play, '00:32', t.trailer)}
      </div>
      <div class="platforms">
        <a href="#download">${icon('download')}${t.desktop}</a>
        <a href="#offline">${icon('download')}${t.single}</a>
      </div>
    </div>
    <div class="wrap stats">
      <dl>${['8', '11,964', '12,468', '41'].map((n, i) => `<div><dt>${t.metrics[i]}</dt><dd>${n}</dd></div>`).join('')}</dl>
      <a href="#watch">${t.scroll} ${icon('down')}</a>
    </div>
  </section>
  <section id="watch" class="wrap section two">
    <div class="station">
      <div class="eyebrow"><b>06:24</b> ${t.scene}</div>
      <h2>${t.question}</h2><p>${t.how}</p>
      <div class="switches" role="group" aria-label="${t.hint}">
        ${t.steps.map(([title], i) => `<button type="button" data-step="${i}" aria-pressed="${i === 0}">${title}</button>`).join('')}
      </div>
      <div aria-live="polite" aria-atomic="true" class="step-body">
        ${t.steps.map((s, i) => `<div data-state="${i}" data-next-title="${s[2]}" data-remaining="${[72, 36, 0][i]}" ${i ? 'hidden' : ''}><p>${s[1]}</p></div>`).join('')}
      </div>
      <button type="button" class="next" data-next><span>${t.steps[0][2]}</span>${icon('arrow')}</button>
    </div>
    <figure>
      <div class="sequence" data-group="steps">
        ${['lights-out', 'scene-link', 'scene-scheme'].map((k, i) => picture(k, t.steps[i][3], 1440, 900, i === 0, i, i ? 'jpg' : 'webp')).join('')}
        ${t.field.map((label, i) => `<span data-signal="${i}" ${i ? 'hidden' : ''}><i></i>${label}</span>`).join('')}
        <div class="reading" aria-live="polite"><strong>72</strong><span>${t.dark}</span></div>
      </div>
      <figcaption class="story-caption">${t.cuts.map((label, i) => `<b data-cut="${i}" ${i ? 'hidden' : ''}>0${i + 1} / 03　${label}</b>`).join('')}<span>${t.gallery}</span></figcaption>
    </figure>
    <aside class="lesson">
      ${film('guide', t.guide, t.guideTime, t.guideTitle)}
      <span>${t.guideHint}</span>
    </aside>
    <noscript><a href="${notes}">${t.transcript}</a></noscript>
  </section>
  <section id="cranes" class="wrap section pier">
    <div class="station">
      <div class="eyebrow"><b>06:00</b> ${t.dock.call}</div>
      <h2>${t.dock.title}</h2>
      <p>${t.dock.story}</p>
      <div class="hoists" role="group" aria-label="${t.dock.group}">
        ${t.dock.labels.map((label, i) => `<button type="button" data-crane="${i}" aria-pressed="${i === 1}" aria-controls="crane-result">${label}<b>${[0, 41, 74][i]} MW</b></button>`).join('')}
      </div>
      <div id="crane-result" aria-live="polite" aria-atomic="true">
        ${t.dock.results
          .map(
            (outcome, i) => `<div data-crane-state="${i}" ${i === 1 ? '' : 'hidden'}>
          <div class="berth"><span>${t.dock.measures[0]} <b>${[42.7, 75.5, 101.9][i]}%</b></span>
            <span>${t.dock.measures[1]} <b>${[t.dock.missing, '09:11', '07:46*'][i]}</b></span></div>
          <div class="ampacity" aria-hidden="true"><i></i></div><p>${outcome}</p>
        </div>`
          )
          .join('')}
      </div>
    </div>
    <figure>
      <div class="sequence" data-group="quay">${picture('cranes', t.dock.alt, 1440, 900, true, 0, 'jpg')}</div>
      <figcaption class="story-caption"><b>${version}</b><span>${t.dock.caption}</span></figcaption>
      <p>${t.dock.control}</p>
      <a class="next" href="${notes}#alpha2">${t.dock.more} ${icon('up')}</a>
    </figure>
  </section>
  <section id="modes" class="realm">
    <div class="wrap section">
      <div class="eyebrow">${t.worldTag}</div><h2>${t.worldTitle}</h2>
      <div class="two modes">
        <figure>
          <div class="sequence" data-group="modes">${t.choices.map(([id, , , , alt], i) => picture(id, alt, 1600, 1000, i === 2, i)).join('')}</div>
          <figcaption>${t.worldSrc}</figcaption>
        </figure>
        <div class="mode-list" role="group" aria-label="${t.choose}">
          ${t.choices
            .map(
              (
                [id, label, length, desc],
                i
              ) => `<button type="button" data-mode="${i}" aria-pressed="${i === 2}">
            <span class="choice">${label}<small>${length}</small></span><span class="story">${desc}</span>
          </button>`
            )
            .join('')}
        </div>
      </div>
      <aside class="lesson time-play">
        ${film('dispatch', t.compare, t.duration, t.film)}
        <span>${t.timing}</span>
      </aside>
      <div class="details"><span>${icon('clock')}${t.time}</span><span>${t.labels}</span></div>
    </div>
  </section>
  <section id="download" class="wrap section">
    <div class="eyebrow"><b>${version}</b>${t.revision} ${build}</div>
    <h2>${t.dlTitle}</h2><p>${t.dlHint}</p>
    <div class="mobile-info">${t.mobile} <a href="${web}">${t.trial} ${icon('up')}</a></div>
    <div class="installers" role="group" aria-label="${t.dlLead}">
      ${downloads
        .map(
          (d, i) => `<a class="installer" href="${d.url}" data-target="${d.id}">
        <span class="os">${icon(['chip', 'chip', 'window', 'terminal'][i])}${d.platform}</span>
        <strong>${d.chip}</strong><span class="chip">${t.platforms[i]}</span>
        <span class="file">${d.format}　${d.mb} MiB ${icon('download')}</span>
      </a>`
        )
        .join('')}
    </div>
    <div class="caution">${icon('info')}<span>${t.caution}</span></div>
    <div class="resources"><a href="${notes}">${t.notes} ${icon('up')}</a><a href="${release}">${t.release} ${icon('up')}</a>
      <a href="${checksum}">${t.checksum} ${icon('download')}</a></div>
    <details class="hashes" data-copied="${t.copied}" data-pick="${t.pick}"><summary>${t.hashes}</summary>
      ${downloads
        .map(
          (d) => `<div><span>${d.platform} · ${d.chip}</span><code>${d.sha256}</code>
        <button type="button" aria-live="polite" aria-label="${t.copy} SHA-256 · ${d.platform} ${d.chip}">${t.copy}</button></div>`
        )
        .join('')}
    </details>
  </section>
  <section id="offline" class="wrap section">
    <div class="eyebrow"><b>HTML</b> ${version}</div>
    <h2>${t.webTitle}</h2><p>${t.webIntro}</p>
    <div class="editions" role="group" aria-label="${t.webLead}">
      ${offline
        .map(
          (d, i) => `<a class="edition" data-target="${d.id}" href="${d.url}">
        <img loading="lazy" src="${media(i ? 'south' : 'menu')}.webp" alt="">
        <div><strong>${t.webNames[i]}</strong><p>${t.webText[i]}</p>
        <span class="file">${t.webCta} ZIP　${d.mb} MiB ${icon('download')}</span></div>
      </a>`
        )
        .join('')}
    </div>
    <div class="caution">${icon('info')}<span>${t.saveNote}</span></div>
    <div class="resources"><a href="${launch}">${t.cta} ${icon('play')}</a>
      <a href="${webChecksum}">${t.webSums} ${icon('download')}</a></div>
    <details class="hashes" data-copied="${t.copied}" data-pick="${t.pick}"><summary>${t.webHashes}</summary>
      ${offline
        .map(
          (d, i) => `<div><span>${t.webNames[i]}</span><code>${d.sha256}</code>
        <button type="button" aria-live="polite" aria-label="${t.copy} SHA-256 · ${t.webNames[i]}">${t.copy}</button></div>`
        )
        .join('')}
    </details>
  </section>
  <section class="last">
    <img loading="lazy" src="/media/train.webp" width="1672" height="941" alt="">
    <div class="wrap section"><h2>${t.footerTitle}</h2><p>${t.footerText}</p><a class="primary" href="${launch}">${icon('play')} ${t.footCta}</a>
      <a class="legacy" href="${web}">${t.altTrial} ${icon('up')}</a></div>
  </section>
</main>
<footer class="wrap"><div>${mark}<span>${t.foot}</span></div>
  <nav aria-label="Tidal Grid"><a href="${repository}">GitHub ${icon('up')}</a>
  <a href="${notes}#media">${t.press} ${icon('up')}</a>
  <a href="${repository}/issues">${t.feedback} ${icon('up')}</a></nav>
</footer>
<dialog aria-labelledby="caption">
  <div class="dialog-bar"><strong id="caption"></strong><button aria-label="${t.close}" class="close" type="button">${icon('close')}</button></div>
  <div class="stage"></div>
  <div class="dialog-bar dialog-bottom"><span>${t.quiet}</span><a href="${notes}" class="transcript">${t.transcript}</a>
    <a class="original" href="${notes}" target="_blank" rel="noopener noreferrer">${t.altFilm} ${icon('up')}</a></div>
</dialog>
</body>
</html>
`
}

mkdirSync(join(out, 'zh'), { recursive: true })
const allowed = new Set(['index.html', 'zh/index.html', 'icon.svg', 'app.js', 'style.css', 'fallback.css'])
for (const file of ['barlow.woff2', 'barlow-bold.woff2', 'barlow-condensed.woff2', 'OFL.txt'])
  allowed.add('fonts/' + file)
for (const file of ['hanhai', 'skyline', 'train']) allowed.add('media/' + file + '.webp')
for (const lang of ['en', 'zh']) {
  for (const file of [
    'lights-out',
    // Older shared links to the original, fixed-camera comparison.
    'lights-half',
    'lights-back',
    'world',
    'regional',
    'endless',
    'menu',
    'ship',
    'south',
  ])
    allowed.add(`media/${file}-${lang}.webp`)
  for (const file of ['scene-link', 'scene-scheme', 'cranes']) allowed.add(`media/${file}-${lang}.jpg`)
  for (const file of ['dispatch', 'guide', 'trailer']) allowed.add(`media/${file}-${lang}.mp4`)
  for (const file of ['alpha2', 'launch', 'poster', 'preview']) allowed.add(`media/${file}-${lang}.jpg`)
  const doc = html(lang)
  writeFileSync(join(out, lang === 'zh' ? 'zh/index.html' : 'index.html'), doc)
}
for (const file of allowed) {
  if (file.endsWith('.html')) continue
  if (!lstatSync(join(root, file)).isFile()) throw new Error('Expected a regular file for ' + file)
  mkdirSync(dirname(join(out, file)), { recursive: true })
  copyFileSync(join(root, file), join(out, file))
}
function emit(relative, bytes) {
  if (
    !/^play\/(desk\/(static\/[a-f0-9]{20}\.(webp|js|css|woff2?)|index\.html)|play\.(js|css)|index\.html)$/.test(
      relative
    )
  )
    throw new Error('Unexpected play file ' + relative)
  const file = join(out, relative)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, bytes)
  allowed.add(relative)
}
for (const ext of ['html', 'js', 'css'])
  emit('play/' + (ext === 'html' ? 'index.html' : 'play.' + ext), readFileSync(join(root, 'play.' + ext)))
await buildGame(emit)
// A release can change the hash of any game asset. Remove only obsolete
// generated files whose bytes still match their name. Fail on unknown output.
const obsolete = []
for (const path of readdirSync(out, { recursive: true })) {
  const rel = path.replaceAll('\\', '/')
  const file = join(out, path)
  const stat = lstatSync(file)
  if (stat.isDirectory() || (stat.isFile() && allowed.has(rel))) continue
  const id = /^play\/desk\/static\/([a-f0-9]{20})\.(?:js|css|webp|woff2?)$/.exec(rel)?.[1]
  if (!id || !stat.isFile() || !sha256(readFileSync(file)).startsWith(id))
    throw new Error('Unexpected output file ' + rel)
  obsolete.push(file)
}
for (const file of obsolete) unlinkSync(file)
console.log(
  'Built English and Chinese pages with',
  downloads.length + offline.length,
  'downloads and',
  allowed.size,
  'public files.'
)
