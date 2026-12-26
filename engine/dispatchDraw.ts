export function dispatchDraw(seed: number) {
  // Adjacent keys should not behave like the first samples of the LCG.
  const n = Math.imul(seed ^ (seed >>> 16), 2654435761) >>> 0
  return { opening: n >>> 31, turn: (n >>> 30) & 1, swing: (n >>> 29) & 1 }
}

// Only the key projection is shared with the picker. The UI does not need
// access to the list of events, their times or the scoring implementation.
export function contrastKey(current: number, random: number, sameOpening = false) {
  const from = dispatchDraw(current)
  // Set the high bits of the mixed key by rejection sampling. This is
  // deterministic for a given pair of keys, including near uint32 wrap.
  for (let i = 0; i < 64; i++) {
    const key = (random + i) >>> 0
    const to = dispatchDraw(key)
    if (
      sameOpening
        ? to.opening === from.opening && to.swing === from.swing && to.turn !== from.turn
        : to.opening !== from.opening
    )
      return key
  }
  // This small, exhaustive set covers both sites, load swings and turns.
  return [0, 1, 2, 3, 4, 6, 7, 8].find((key) => {
    const to = dispatchDraw(key)
    return sameOpening
      ? to.opening === from.opening && to.swing === from.swing && to.turn !== from.turn
      : to.opening !== from.opening
  })!
}
