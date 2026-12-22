import { expect, it } from 'vitest'
import { best, bestLine, evenings, flat, misses, read, squared, steep, TOMORROW } from './line'

it('finds the line in the episode', () => {
  expect(best.start).toBeCloseTo(10)
  expect(best.slope).toBeCloseTo(2)
  expect(Math.round(read(best, TOMORROW))).toBe(54)
  expect(misses(evenings, best).map(Math.round)).toEqual([8, -12, 2, 4, -6, 4])
})

it('has the smallest total of squared misses', () => {
  expect(squared(evenings, best)).toBeCloseTo(280)
  expect(squared(evenings, flat)).toBe(755)
  expect(squared(evenings, steep)).toBe(1055)
  for (const [a, b] of [[1, 0], [-1, 0], [0, 0.1], [0, -0.1]] as const) {
    expect(squared(evenings, { start: best.start + a, slope: best.slope + b })).toBeGreaterThan(squared(evenings, best))
  }
})

it('says something silly far outside the dots', () => {
  expect(Math.round(read(best, 100))).toBe(210)
})

it('finds an exact line exactly', () => {
  const line = bestLine([[0, 1], [1, 3], [2, 5]])
  expect([line.start, line.slope]).toEqual([1, 2])
})
