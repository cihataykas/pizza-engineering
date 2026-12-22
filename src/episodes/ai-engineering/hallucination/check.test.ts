import { expect, it } from 'vitest'
import { ANSWERS, invented, isOnPage, likely, madeUp, tone } from './check'

it('finds garlic on the page, but not honey and cinnamon', () => {
  expect(isOnPage('garlic')).toBe(true)
  expect(invented.some((claim) => isOnPage(claim))).toBe(false)
})

it('fills the gap with the words that sound most likely', () => {
  const best = [...likely].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([word]) => word)
  expect(best).toEqual([...invented])
  expect(likely.reduce((sum, [, chance]) => sum + chance, 0)).toBeLessThanOrEqual(100)
})

it('sounds as sure when it is wrong, unlike the cook', () => {
  expect(tone.robot[0] - tone.robot[1]).toBeLessThan(3)
  expect(tone.cook[0] - tone.cook[1]).toBeGreaterThan(40)
})

it('makes the problem smaller, not zero', () => {
  expect(madeUp.after).toBeLessThan(madeUp.before)
  expect(madeUp.after).toBeGreaterThan(0)
  expect(madeUp.before).toBeLessThan(ANSWERS)
})
