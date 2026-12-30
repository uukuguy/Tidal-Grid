import test from 'node:test'
import assert from 'node:assert/strict'
import { Episode } from '../engine/episode'
import { CreateSchema } from '../engine/scenario'
import { balanceSheet } from '../web/src/balanceSheet'

test('AC boundary reverses after the mill goes dark. Count only served demand and use the same magnitude on the HUD', () => {
  const ep = Episode.reset(CreateSchema.parse({ model: 'works', course: 'alert-works', seed: 20261224 }))
  for (const [direction, magnitude, mw] of [
    [1, 78.4, 648],
    [-1, 78.2, 493],
  ]) {
    if (direction < 0) ep.advance(30)
    const m = ep.current.m.summary
    const s = balanceSheet(m)
    assert.equal(s.direction, direction)
    assert.equal(s.magnitude?.toFixed(1), magnitude.toFixed(1))
    assert.equal(s.served?.toFixed(1), mw.toFixed(1))
    assert.ok(Math.abs(m.generation! + s.exchange! - s.served! - m.losses!) < 1e-4)
    for (const error of [{ valid: false }, { unknown: 10 }, { unverified: 1 }]) {
      const masked = balanceSheet({ ...m, ...error })
      assert.equal(masked.exchange, null)
      assert.equal(masked.served, null)
      assert.equal(masked.direction, 0)
    }
    for (const external of [0.001, -0.04, NaN, null])
      assert.equal(balanceSheet({ ...m, external }).direction, 0)
  }
})
