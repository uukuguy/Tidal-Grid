import { read, save } from './progress'

// These are presentation choices for the personal trial. They never select a
// scenario authority, server account, order signer or score owner.
type Character = {
  id: string
  name: [string, string]
  background: [string, string]
  line: [string, string]
  color: string
}
export const crew = [
  {
    id: 'lin',
    name: ['林岑', 'Lin Cen'],
    background: ['总调度席 · 互联协调', 'System Dispatch · Interchange'],
    line: [
      '“两边都答应了。等一下，报回来的备用是同一批吗？”',
      '“Both desks offered support. Are they counting the same reserve?”',
    ],
    color: '#ebc18e',
  },
  {
    id: 'yue',
    name: ['岳松', 'Yue Song'],
    background: ['雪原区域调度席 · 热电联供', 'Snowfield · Heat and power'],
    line: [
      '“先给山谷留够一夜的热，再看山口能送出去多少。”',
      '“Keep the valley warm through the night. Then we can talk exports.”',
    ],
    color: '#95d5ff',
  },
  {
    id: 'qi',
    name: ['齐川', 'Qi Chuan'],
    background: ['北辰区域调度席 · 双库水电', 'Beichen · Twin reservoirs'],
    line: [
      '“上游现在开的闸，几个小时后就轮到下游接水了。”',
      '“Open the gates now and the lower reservoir sees it hours later.”',
    ],
    color: '#9ddbd4',
  },
  {
    id: 'chen',
    name: ['陈望潮', 'Chen Wangchao'],
    background: ['港区片区调度席 · 岸桥负荷', 'Port district · Crane demand'],
    line: [
      '“两班岸桥错开一刻钟，船还是能赶上这趟潮。”',
      '“Stagger the crane crews by fifteen minutes. We can still catch the tide.”',
    ],
    color: '#ffad78',
  },
  {
    id: 'lu',
    name: ['陆晴', 'Lu Qing'],
    background: ['西岸储能站 · 运行值班', 'West Bank · Battery operations'],
    line: [
      '“能放多少兆瓦，和能撑到几点，得一起报。”',
      '“Give me the megawatts and the hour the battery runs out.”',
    ],
    color: '#a0beff',
  },
  {
    id: 'shen',
    name: ['沈知澜', 'Shen Zhilan'],
    background: ['云港区域调度席 · 值长', 'Yungang · Shift lead'],
    line: [
      '“看到港区的灯了吗？再看一眼，另一条线还有多少余量？”',
      '“The port lights are back. How much headroom is left on the other line?”',
    ],
    color: '#b2b8ff',
  },
] as const satisfies readonly Character[]
export type Dispatcher = 'default' | (typeof crew)[number]['id']
export type Badge = { selected: Dispatcher; aliases: Partial<Record<Dispatcher, string>> }
export const badgeKey = 'tide-file:dispatcher:1'
export const ordinary = (): Badge => ({ selected: 'default', aliases: {} })
export const nameLimit = 18
const ids = ['default', ...crew.map((p) => p.id)] as const

// Never reinterpret personal names as interface labels. Bidi controls, newlines
// and zero-width-only aliases cannot be used to disguise the surrounding UI.
export function alias(raw: string) {
  const clean = raw
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/\s+/gu, ' ')
    .trim()
  return Array.from(clean).slice(0, nameLimit).join('').trim()
}
export function parseBadge(raw: string | null): Badge | undefined {
  if (!raw || raw.length > 4096) return
  try {
    const value = JSON.parse(raw)
    if (!ids.includes(value?.selected)) return
    const result: Badge = { selected: value.selected, aliases: {} }
    for (const id of ids) {
      const name = value.aliases?.[id]
      const clean = typeof name === 'string' ? alias(name) : ''
      if (clean) result.aliases[id] = clean
    }
    return result
  } catch {
    return
  }
}
export const saveBadge = (badge: Badge) => save(badgeKey, JSON.stringify(badge))

// Resolve once before rendering the personal trial. Both an old Lin badge and
// the explicit plain icon are saved choices. A failed write still leaves a
// usable portrait for this session.
export function loadBadge(): Badge {
  const stored = parseBadge(read(badgeKey))
  if (stored) return stored
  const member = crew[Math.floor(Math.random() * crew.length)]
  const badge: Badge = { selected: member.id, aliases: {} }
  saveBadge(badge)
  return badge
}
