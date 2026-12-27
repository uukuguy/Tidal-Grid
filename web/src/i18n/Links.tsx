import { Github, Languages, ArrowUpRight } from 'lucide-react'
import { useLocale, setLocale } from './locale'

const repository = 'https://github.com/uukuguy/Tidal-Grid'

export function LanguageSwitch() {
  const english = useLocale() === 'en'
  const title = english ? '切换至简体中文' : 'Switch to English'
  return (
    <button
      type="button"
      className="languageSwitch"
      translate="no"
      lang={english ? 'zh-CN' : 'en'}
      aria-label={title}
      title={title}
      onClick={() => setLocale(english ? 'zh-CN' : 'en')}
    >
      <Languages aria-hidden />
      {english ? '中文' : 'EN'}
    </button>
  )
}

export function ReleaseNotesLink() {
  const english = useLocale() === 'en'
  const file = english ? 'RELEASES.md' : 'RELEASES.zh-CN.md'
  return (
    <a
      className="repoLink releaseNotesLink"
      href={`${repository}/blob/main/docs/${file}`}
      hrefLang={english ? 'en' : 'zh-CN'}
      target="_blank"
      rel="noopener noreferrer"
    >
      {english ? 'Full release notes' : '完整更新说明'} <ArrowUpRight aria-hidden />
    </a>
  )
}

export function Repository({ full = false }: { full?: boolean }) {
  const english = useLocale() === 'en'
  const title = english ? 'Tidal-Grid on GitHub (new tab)' : 'Tidal-Grid 的 GitHub 仓库（新标签页）'
  return (
    <a
      href={repository}
      target="_blank"
      rel="noopener noreferrer"
      className={full ? 'repoLink full' : 'repoLink'}
      aria-label={title}
      title={title}
    >
      <Github aria-hidden />
      {full ? (
        <>
          uukuguy / Tidal-Grid <ArrowUpRight aria-hidden />
        </>
      ) : (
        <span>GitHub</span>
      )}
    </a>
  )
}
