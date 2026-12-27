import assert from 'node:assert/strict'
import { test } from 'node:test'
import { alias, crew, loadBadge, nameLimit, ordinary, parseBadge, badgeKey } from '../web/src/dispatcher'

test('the six public portraits have distinct bilingual identities and share no player account keys', () => {
  assert.equal(crew.length, 6)
  for (const key of ['id', 'name', 'background', 'line'] as const) {
    assert.equal(new Set(crew.map((c) => c[key].toString())).size, 6)
  }
  for (const c of crew) {
    for (const text of [c.background, c.line, c.name]) {
      assert.match(text[0], /\p{Script=Han}/u)
      assert.doesNotMatch(text[1], /\p{Script=Han}/u)
    }
  }
  assert.notEqual(badgeKey, 'tide-file')
  assert.ok(!badgeKey.includes(':desk:'))
})

test('missing or damaged badges are distinct from the plain icon and every saved portrait', () => {
  for (const data of [null, '{}', 'bad', '{"selected":"admin"}', '[]', 'null', 'x'.repeat(4097)]) {
    assert.equal(parseBadge(data), undefined)
  }
  assert.deepEqual(parseBadge(JSON.stringify(ordinary())), { selected: 'default', aliases: {} })
  assert.deepEqual(parseBadge('{"selected":"default","aliases":{"default":"海风"}}'), {
    selected: 'default',
    aliases: { default: '海风' },
  })
  for (const { id } of crew) {
    const profile = { selected: id, aliases: { [id]: 'Night watch' } }
    assert.deepEqual(parseBadge(JSON.stringify(profile)), profile)
  }
})

test('a first watch can draw any of the six portraits and saves the choice before the next load', (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })
  let raw: string | null = null
  const writes: string[] = []
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => (key === badgeKey ? raw : null),
      setItem: (key: string, value: string) => {
        writes.push(key)
        raw = value
      },
    },
  })
  let sample = 0
  const draw = t.mock.method(Math, 'random', () => sample)
  for (const [i, { id }] of crew.entries()) {
    raw = i % 2 ? '{' : null
    sample = i === crew.length - 1 ? 1 - Number.EPSILON : i / crew.length
    const expected = { selected: id, aliases: {} }
    assert.deepEqual(loadBadge(), expected)
    assert.equal(raw, JSON.stringify(expected))
    sample = i === 0 ? 0.9 : 0
    assert.deepEqual(loadBadge(), expected)
  }
  for (const selected of ['lin', 'default', 'shen']) {
    const existing = { selected, aliases: { lin: '白塔', default: '海风' } }
    raw = JSON.stringify(existing)
    assert.deepEqual(loadBadge(), existing)
  }
  assert.equal(draw.mock.callCount(), crew.length)
  assert.deepEqual(
    writes,
    crew.map(() => badgeKey)
  )

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw Error('storage blocked')
    },
  })
  assert.equal(loadBadge().selected, crew[0].id)
})

test('aliases keep player text separate from markup and ignore unknown fields', () => {
  assert.deepEqual(
    parseBadge(
      JSON.stringify({
        selected: 'lu',
        aliases: { lu: '  浅  湾  ', lin: 23, qi: '  ', extra: 'no', default: '逢风' },
      })
    ),
    { selected: 'lu', aliases: { lu: '浅 湾', default: '逢风' } }
  )
  assert.equal(alias('值\u202e班\u2069\n员'), '值班员')
  assert.equal(alias(' 🌊'.trim().repeat(28)), '🌊'.repeat(nameLimit))
  assert.equal(alias('Cafe\u0301'), 'Café')
})
