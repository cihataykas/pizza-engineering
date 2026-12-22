import { expect, it } from 'vitest'
import { CLOSES, countersFor, guestsAt, MAX, MIN, OPENS } from './scale'

it('matches what the episode says about noon', () => {
  expect(guestsAt(12)).toBe(20)
  expect(countersFor(guestsAt(12))).toBe(4)
  expect(countersFor(guestsAt(8))).toBe(1)
})

it('stays between the two limits all day', () => {
  const day = Array.from({ length: (CLOSES - OPENS) * 4 + 1 }, (_, i) => countersFor(guestsAt(OPENS + i / 4)))
  expect(Math.min(...day)).toBe(MIN)
  expect(Math.max(...day)).toBe(MAX)
  expect(countersFor(0)).toBe(MIN)
  expect(countersFor(500)).toBe(MAX)
})
