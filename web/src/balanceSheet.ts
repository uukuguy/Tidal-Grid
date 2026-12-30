import type { Live } from '../../engine/runtime'

// The AC reference bus is positive into the simulated system. Mask the
// equation when an unverified island makes actual served load unknown.
export function balanceSheet(
  m: Pick<Live['summary'], 'valid' | 'unverified' | 'unknown' | 'external' | 'demand' | 'unserved'>
) {
  const valid = !!m.valid && !m.unverified && !m.unknown
  const exchange = valid && m.external != null && Number.isFinite(m.external) ? m.external : null
  const direction = exchange == null || Math.abs(exchange) < 0.05 ? 0 : Math.sign(exchange)
  return {
    valid,
    exchange,
    direction,
    magnitude: exchange == null ? null : Math.abs(exchange),
    served: valid ? m.demand - m.unserved : null,
  }
}
