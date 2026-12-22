import { expect, it } from 'vitest'
import { spend, tokensAt } from './bucket'

it('accepts five quick orders and refuses the sixth, as the episode says', () => {
  expect(spend([0.2, 0.5, 0.8, 1.1, 1.4, 1.7]).map((a) => a.ok)).toEqual([true, true, true, true, true, false])
})

it('gives one token back every 2 seconds and never overflows', () => {
  const attempts = spend([0, 0, 0, 0, 0])
  expect(tokensAt(0, attempts)).toBe(0)
  expect(tokensAt(2, attempts)).toBe(1)
  expect(tokensAt(4, attempts)).toBe(2)
  expect(tokensAt(100, attempts)).toBe(5)
})
