import { expect, it } from 'vitest'
import { A, B, bigA, bigB, buyers, gapOverTime, luck, tinyTries } from './test-math'

it('is not sure after 200 guests', () => {
  expect(luck(A, B)).toBeCloseTo(0.0887, 3)
  expect(Math.round(luck(A, B) * 100)).toBe(9)
})

it('is almost sure after 2,000 guests with the same shares', () => {
  expect(bigA.bought / bigA.guests).toBe(A.bought / A.guests)
  expect(bigB.bought / bigB.guests).toBe(B.bought / B.guests)
  expect(luck(bigA, bigB)).toBeGreaterThan(0)
  expect(luck(bigA, bigB)).toBeLessThan(1 / 1_000_000)
})

it('sees no difference when there is none', () => {
  expect(luck(A, A)).toBeCloseTo(1)
})

it('draws as many buyers as it says', () => {
  expect(buyers(A).filter(Boolean)).toHaveLength(40)
  expect(buyers(B).filter(Boolean)).toHaveLength(52)
})

it('lets luck pick a different winner in tiny groups', () => {
  expect(tinyTries.some(([a, b]) => a > b)).toBe(true)
  expect(tinyTries.some(([a, b]) => a < b)).toBe(true)
  expect(gapOverTime.at(-1)).toBe(B.bought - A.bought)
})
