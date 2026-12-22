import { expect, it } from 'vitest'
import { ADA, guests, nearest, rounds, sizes, three, two } from './flags'

it('needs four rounds, and in the fourth nobody changes', () => {
  expect(three.map((round) => round.changed)).toEqual([18, 5, 1, 0])
  expect(sizes(three.at(-1)!)).toEqual([6, 6, 6])
})

it('leaves every guest at the nearest flag', () => {
  for (const result of [three, two]) {
    const last = result.at(-1)!
    guests.forEach((guest, i) => expect(last.group[i]).toBe(nearest(guest, last.flags)))
  }
})

it('makes other groups with two flags', () => {
  expect(sizes(two.at(-1)!).toSorted((a, b) => b - a)).toEqual([12, 6])
})

it('puts Ada in another group when one month looks different', () => {
  const flags = three.at(-1)!.flags
  expect(nearest(guests[ADA]!, flags)).toBe(0)
  expect(nearest([8, 3], flags)).toBe(2)
})

it('stops at once when the flags are already in the middle', () => {
  expect(rounds([[0, 0], [2, 0], [10, 0]], [[1, 0], [10, 0]]).map((r) => r.changed)).toEqual([3, 0])
})
