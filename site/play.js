// Keep a single same-origin desk across resizes. An inner viewport lets the
// original canvas use native coordinates even on a scaled-down phone screen.
const query = new URL(location.href).searchParams.get('lang')
const lang = query === 'en' ? 'en' : query === 'zh' || query === 'zh-CN' ? 'zh' : null
const text = (cn, en) => (lang === 'en' ? en : cn)
const byId = (id) => document.getElementById(id)
const stage = byId('stage')
const loading = byId('loading')
const statusLine = byId('state')
const retry = byId('retry')
const home = text('/zh/', '/')
document.documentElement.lang = text('zh-CN', 'en')
document.querySelector('h1').textContent = text('潮境', 'Tidal Grid')
document.querySelector('.edition').textContent = text(
  'TIDAL GRID　 /　0.2 ALPHA 1',
  'HANHAI　 /　0.2 ALPHA 1'
)
for (const a of document.querySelectorAll('.home')) {
  a.href = home
  a.textContent = text('返回官网', 'Back to site')
}
const offline = document.querySelector('.offline')
offline.href = home + '#offline'
offline.textContent = text('下载离线版', 'Offline downloads')
byId('rotate').textContent = text(
  '横屏游玩更清楚，推荐使用电脑和鼠标。',
  'Rotate for a wider view. A computer and mouse work best.'
)
byId('trial').textContent = text('原试玩版', 'Original trial')
byId('trial').href = 'https://grid-dispatch-simulation-cockpit.vercel.app/?lang=' + text('zh', 'en')
statusLine.textContent = text('正在接入瀚海', 'Connecting to Hanhai')
byId('advice').textContent = text(
  '首次打开需要加载地图。进度保存在当前浏览器。',
  'Loading the map. Progress stays in this browser.'
)
retry.textContent = text('重新加载', 'Try again')
retry.addEventListener('click', () => location.reload())

const desk = document.createElement('iframe')
desk.title = text('潮境 · 瀚海调度席', 'Tidal Grid · Hanhai dispatch desk')
desk.src = './desk/' + (lang ? '?lang=' + lang : '')
function fit() {
  const { clientWidth: w, clientHeight: h } = stage
  if (!w || !h) return
  const scale = Math.min(1, w / 960, h / 660)
  desk.style.width = Math.floor(w / scale) + 'px'
  desk.style.height = Math.floor(h / scale) + 'px'
  desk.style.transform = 'scale(' + scale + ')'
}
new ResizeObserver(fit).observe(stage)
fit()

let started = false
let observer
let timeout
function problem(message) {
  if (started) return
  loading.classList.add('trouble')
  statusLine.textContent = message
  byId('advice').textContent = text(
    '请检查网络再重试，或下载离线版。',
    'Check your connection and retry, or download the offline edition.'
  )
  retry.hidden = false
}
const slow = setTimeout(() => {
  statusLine.textContent = text('仍在加载调度席…', 'Still loading the desk…')
  retry.hidden = false
}, 12000)
function failed() {
  clearTimeout(slow)
  clearTimeout(timeout)
  problem(text('调度席加载失败', 'The desk could not load'))
}
function checkDesk() {
  const doc = desk.contentDocument
  if (!doc || !doc.querySelector('[data-ready="true"]')) return
  started = true
  clearTimeout(slow)
  clearTimeout(timeout)
  observer?.disconnect()
  loading.remove()
  document.body.classList.add('ready')
  fit()
  desk.focus({ preventScroll: true })
}
desk.addEventListener('error', failed)
desk.addEventListener('load', () => {
  const root = desk.contentDocument?.getElementById('root')
  if (!root) return failed()
  // A blocked module may still fire a successful iframe "load". Offer recovery
  // if React never mounts, but keep observing in case the device is just slow.
  timeout = setTimeout(failed, 20000)
  observer = new MutationObserver(checkDesk)
  observer.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['data-ready'],
  })
  checkDesk()
})
stage.append(desk)
