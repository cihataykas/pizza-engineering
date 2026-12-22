import { expect, it } from 'vitest'
import { ALWAYS, errors, fresh, leo, memorize, mia, practice, shown, straight } from './ovens'

it('draws a curve through every practice dot', () => {
  for (const [size, minutes] of practice) expect(leo(size)).toBeCloseTo(minutes, 9)
})

it('finds a line that rises with the size', () => {
  const line = straight([[0, 1], [1, 3], [2, 5]])
  expect(line(3)).toBeCloseTo(7)
  expect(mia(38)).toBeGreaterThan(mia(20))
  expect(memorize([[0, 1], [1, 3]])(2)).toBeCloseTo(5)
})

it('has the errors that are spoken: Leo 0 then almost 2, Mia about half a minute both times', () => {
  expect(errors.leo.map(shown)).toEqual([0, 1.8])
  expect(errors.mia.map(shown)).toEqual([0.6, 0.4])
})

it('is bad in both when the rule is too simple', () => {
  expect(ALWAYS).toBe(7)
  expect(errors.always.map(shown)).toEqual([1.7, 1.3])
})

it('uses new pizzas that are really new', () => {
  for (const [size] of fresh) expect(practice.some((dot) => dot[0] === size)).toBe(false)
})
