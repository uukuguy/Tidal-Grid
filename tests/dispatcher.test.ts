import assert from 'node:assert/strict'
import { test } from 'node:test'
import { alias, crew, nameLimit, ordinary, parseBadge, badgeKey } from '../web/src/dispatcher'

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

test('first watch has a portrait without replacing an explicit plain icon or a named profile', () => {
  for (const data of [null, '{}', 'bad', '{"selected":"admin"}', '[]', 'null']) {
    assert.deepEqual(parseBadge(data), { selected: 'lin', aliases: {} })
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
