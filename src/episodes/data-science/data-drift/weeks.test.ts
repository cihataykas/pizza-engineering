import { expect, it } from 'vitest'
import { brokenGuess, guessIn, LIMIT, miss, missIn, newGuess, oldGuess, RAIN, rings, SCHOOL, TEST, weekOf, weeks } from './weeks'

const misses = weeks.map((_, i) => missIn(i + 1))

it('is right all summer, within one kilo', () => {
  expect(oldGuess).toBe(30)
  expect(Math.max(...misses.slice(0, SCHOOL - 1))).toBe(1)
})

it('misses by 4, 8 and 11 kilos after the school opens, and then the bell rings', () => {
  expect(misses.slice(SCHOOL - 1, SCHOOL + 2)).toEqual([4, 8, 11])
  expect(weeks.map((_, i) => i + 1).find(rings)).toBe(SCHOOL + 2)
})

it('is right again after training on the new weeks', () => {
  expect(newGuess).toBe(42)
  expect([miss(oldGuess, weekOf(TEST)), miss(newGuess, weekOf(TEST))]).toEqual([11, 1])
  expect(guessIn(TEST)).toBe(oldGuess)
})

it('does not ring for one rainy week', () => {
  expect(missIn(RAIN)).toBeGreaterThan(LIMIT)
  expect(missIn(RAIN + 1)).toBeLessThan(LIMIT)
  expect(rings(RAIN) || rings(RAIN + 1)).toBe(false)
})

it('learns nonsense from a broken scale', () => {
  expect(brokenGuess).toBe(28)
})
