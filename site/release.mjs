// The public tag holds the desktop binaries. Only this directory is built for the landing page.
import { readFileSync } from 'node:fs'
export const repository = 'https://github.com/uukuguy/Tidal-Grid'
export const trial = 'https://grid-dispatch-simulation-cockpit.vercel.app/'
export const version = '0.2 Alpha 1'
export const build = '3b847b0'
export const tag = 'studio-v0.2.0-alpha.1'
export const release = repository + '/releases/tag/' + tag
export const asset = repository + '/releases/download/' + tag + '/'
export const checksum = asset + 'TidalGridStudio-0.2-Alpha1-' + build + '-SHA256SUMS.txt'
export const targets = [
  { id: 'silicon', file: 'Apple-Silicon.zip', platform: 'macOS', chip: 'Apple Silicon', format: 'ZIP' },
  { id: 'intel', file: 'Intel.zip', platform: 'macOS', chip: 'Intel', format: 'ZIP' },
  { id: 'windows', file: 'Windows-x64-Setup.exe', platform: 'Windows', chip: 'x64', format: 'EXE' },
  { id: 'linux', file: 'Linux-amd64.deb', platform: 'Linux', chip: 'amd64', format: 'DEB' },
]
const manifest = JSON.parse(readFileSync(new URL('./assets.json', import.meta.url), 'utf8'))
export const downloads = targets.map((t) => {
  const name = 'TidalGridStudio-0.2-Alpha1-' + build + '-' + t.file
  const data = manifest[name]
  if (!data || !Number.isSafeInteger(data.size) || data.size < 1 || !/^[0-9a-f]{64}$/.test(data.sha256)) {
    throw new Error('Invalid or missing release metadata for ' + name)
  }
  return { ...t, name, ...data, mb: (data.size / 1048576).toFixed(1), url: asset + name }
})
if (Object.keys(manifest).length !== downloads.length) throw new Error('Review the public download list')
