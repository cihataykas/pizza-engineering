import { expect, it } from 'vitest'
import { correlation, degrees, experiment, guess, ices, pizzas } from './evenings'

it('shows ice cream and pizza going up together', () => {
  expect(correlation(ices, pizzas).toFixed(2)).toBe('0.99')
  expect(correlation([1, 2, 3], [2, 4, 6])).toBeCloseTo(1)
  expect(correlation([1, 2, 3], [6, 4, 2])).toBeCloseTo(-1)
})

it('has a third thing that moves with both', () => {
  expect(correlation(degrees, ices)).toBeGreaterThan(0.95)
  expect(correlation(degrees, pizzas)).toBeGreaterThan(0.95)
})

it('is far off as soon as somebody pushes the ice cream', () => {
  expect(experiment.ice).toBeGreaterThan(Math.max(...ices))
  expect(experiment.pizza).toBeLessThan(Math.min(...pizzas))
  expect(guess(experiment.ice)).toBe(58)
})

it('is good enough for the guess in the episode', () => {
  expect(guess(30)).toBe(45)
})
