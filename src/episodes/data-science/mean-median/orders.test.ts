import { expect, it } from 'vitest'
import { gifts, mean, median, orders, otherDay, places, shared, sorted, sum } from './orders'

it('matches the numbers in the episode', () => {
  expect(sum(orders)).toBe(63)
  expect(mean(orders)).toBe(9)
  expect(sorted(orders)).toEqual([1, 2, 2, 2, 3, 3, 50])
  expect(median(orders)).toBe(2)
  expect(orders).not.toContain(9)
})

it('gives everyone nine when the pizzas are shared out', () => {
  expect(gifts(orders)).toHaveLength(41)
  expect(shared(orders, 20).reduce((a, b) => a + b)).toBe(63)
  expect(shared(orders, 41)).toEqual([9, 9, 9, 9, 9, 9, 9])
})

it('puts every guest in the right place', () => {
  expect(places(orders)).toEqual([1, 0, 6, 4, 2, 3, 5])
})

it('cannot tell two very different days apart', () => {
  expect([mean(otherDay), median(otherDay)]).toEqual([mean(orders), median(orders)])
})

it('takes the point halfway when there are two in the middle', () => {
  expect(median([1, 2, 4, 9])).toBe(3)
})
