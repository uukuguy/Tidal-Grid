;(() => {
  const one = (selector) => document.querySelector(selector)
  const all = (selector) => Array.from(document.querySelectorAll(selector))
  const language = one('.language')
  const route = new URL(location.href)
  const lang = route.searchParams.get('lang')
  if (lang && /^(en|zh|zh-cn)$/i.test(lang)) {
    route.searchParams.delete('lang')
    route.pathname = lang.toLowerCase() === 'en' ? '/' : '/zh/'
    if (route.pathname !== location.pathname) {
      location.replace(route)
      return
    }
    history.replaceState(null, '', route)
  }
  // A player switching languages from Downloads should stay at Downloads.
  const keepSection = () => {
    const target = new URL(language.href)
    target.hash = /^#(watch|cranes|download|modes|offline|top)$/.test(location.hash) ? location.hash : ''
    language.href = target.href
  }
  keepSection()
  addEventListener('hashchange', keepSection)

  const steps = all('[data-step]')
  const modes = all('[data-mode]')
  function choose(controls, index, group) {
    controls.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    all(`[data-group="${group}"] .screen`).forEach((link, i) => {
      link.hidden = i !== index
      if (!link.hidden) loadCapture(link)
    })
  }
  function changeStep(i) {
    choose(steps, i, 'steps')
    const states = all('[data-state]')
    states.forEach((el, k) => {
      el.hidden = k !== i
    })
    for (const el of all('[data-signal], [data-cut]'))
      el.hidden = Number(el.dataset.signal ?? el.dataset.cut) !== i
    const { nextTitle, remaining } = states[i].dataset
    one('.reading strong').textContent = remaining
    one('.reading').classList.toggle('restored', remaining === '0')
    one('[data-next] span').textContent = nextTitle
  }
  function bindGroup(controls, show) {
    controls.forEach((item, i) => {
      item.addEventListener('click', () => show(i))
      item.addEventListener('keydown', (e) => {
        const dx = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]
        if (!dx) return
        e.preventDefault()
        const next = (i + dx + controls.length) % controls.length
        controls[next].focus({ preventScroll: true })
        show(next)
      })
    })
  }
  const cranes = all('[data-crane]')
  bindGroup(cranes, (index) => {
    cranes.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    all('[data-crane-state]').forEach((result, i) => {
      result.hidden = i !== index
    })
  })
  bindGroup(steps, changeStep)
  bindGroup(modes, (i) => choose(modes, i, 'modes'))
  one('[data-next]').addEventListener('click', () => {
    const index = steps.findIndex((button) => button.getAttribute('aria-pressed') === 'true')
    changeStep((index + 1) % steps.length)
  })
  // The opening view only needs the key art. Do not queue a gallery or video with it.
  function loadCapture(link) {
    const img = link.querySelector('img[data-src]')
    if (!img) return
    img.src = img.dataset.src
    delete img.dataset.src
  }
  function fillSequence(target) {
    for (const link of target.querySelectorAll('.screen:not([hidden])')) loadCapture(link)
    if (!navigator.connection?.saveData) {
      for (const link of target.querySelectorAll('.screen[hidden]')) loadCapture(link)
    }
  }
  if ('IntersectionObserver' in window) {
    const loads = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting) {
            fillSequence(target)
            loads.unobserve(target)
          }
      },
      { rootMargin: '32px' }
    )
    all('.sequence').forEach((el) => loads.observe(el))
  } else all('.sequence').forEach(fillSequence)
  const dialog = one('dialog')
  const stage = one('.stage')
  const original = one('.original')
  const close = one('.close')
  let opener
  if (typeof dialog.showModal === 'function') {
    for (const link of all('.film, .screen'))
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
        event.preventDefault()
        opener = link
        const film = link.classList.contains('film')
        original.href = link.href
        one('#caption').textContent = link.dataset.caption
        one('.dialog-bottom span').hidden = !film
        one('.dialog-bottom span').textContent = link.dataset.sound || ''
        const media = document.createElement(film ? 'video' : 'img')
        if (film) {
          media.controls = true
          media.playsInline = true
          media.setAttribute('aria-label', link.dataset.caption)
        } else media.alt = link.dataset.caption
        media.src = link.href
        stage.replaceChildren(media)
        dialog.showModal()
        close.focus({ preventScroll: true })
        if (film)
          media.play().catch(() => {
            /* Native controls stay available. */
          })
      })
    close.addEventListener('click', () => dialog.close())
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close()
    })
    dialog.addEventListener('close', () => {
      const video = stage.querySelector('video')
      if (video) {
        video.pause()
        video.removeAttribute('src')
        video.load()
      }
      stage.replaceChildren()
      opener?.focus({ preventScroll: true })
    })
  }
  for (const button of all('.hashes button')) {
    const label = button.textContent
    const text = button.previousElementSibling
    let restore
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text.textContent)
        button.textContent = one('.hashes').dataset.copied
      } catch {
        getSelection().selectAllChildren(text)
        button.textContent = one('.hashes').dataset.pick
      }
      clearTimeout(restore)
      restore = setTimeout(() => {
        button.textContent = label
      }, 2500)
    })
  }
})()
