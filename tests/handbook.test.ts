import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findTopics, topics } from '../web/src/helpTopics'

test('all handbook articles are complete in both languages, including searchable bilingual instructions', () => {
  const ids = new Set<string>()
  for (const topic of topics) {
    assert.ok(!ids.has(topic.id))
    ids.add(topic.id)
    assert.ok(topic.steps.length >= 2, topic.id)
    for (const [zh, en] of [topic.title, ...topic.steps, topic.tip]) {
      assert.match(zh, /\p{Script=Han}/u, topic.id)
      assert.match(en, /[a-z]/i, topic.id)
      assert.doesNotMatch(en, /\p{Script=Han}/u, topic.id)
    }
    for (const title of topic.title) assert.ok(findTopics(title).some((t) => t.id === topic.id))
  }
  assert.deepEqual(findTopics('   '), topics)
  assert.equal(ids.size, 18)
})

test('search joins terms across the Chinese and English copy and accepts full-width entry', () => {
  for (const [query, id] of [
    ['  ramps   机组 ', 'power'],
    ['ＡＧＣ 电压', 'agc'],
    ['0.5 Hz 频率', 'waves'],
    ['自动 成长', 'growth'],
    ['操作票 ticket', 'switch'],
    ['备份 backup', 'save'],
    ['接力章 crest', 'relay'],
    ['令前重试 counterfactual', 'impact'],
    ['键盘 shortcuts', 'keys'],
  ])
    assert.ok(
      findTopics(query).some((t) => t.id === id),
      query
    )
  assert.equal(findTopics('unmatched-term-000000').length, 0)
})
