import { expect, it } from 'vitest'
import { descend, hillLoss, HILLS, hillSlope, KNOB, loss, RATES, slope, START, tries } from './descent'

const losses = (rate: number, steps: number) => descend(START, rate, steps).map((x) => Math.round(loss(x)))

it('gets better with every good step, as the episode says', () => {
  expect(losses(RATES.good, 3)).toEqual([53, 21, 9, 5])
  expect(losses(RATES.good, 10).at(-1)).toBe(3)
})

it('jumps over the best place again and again when the steps are too big', () => {
  const path = descend(START, RATES.big, 10)
  path.forEach((x, i) => expect(Math.sign(x - KNOB.best)).toBe(i % 2 ? 1 : -1))
  expect(Math.min(...path)).toBeGreaterThanOrEqual(KNOB.min)
  expect(Math.max(...path)).toBeLessThanOrEqual(KNOB.max)
  expect(losses(RATES.big, 10).at(-1)).toBe(25)
})

it('has hardly moved after ten steps when they are too small', () => {
  expect(descend(START, RATES.small, 10).at(-1)! - START).toBeLessThan(1)
  expect(losses(RATES.small, 10).at(-1)).toBe(36)
})

it('knows the slope of both landscapes', () => {
  for (const x of [1.5, 3.2, 6, 8.9]) {
    expect(slope(x)).toBeCloseTo((loss(x + 1e-4) - loss(x - 1e-4)) / 2e-4, 3)
    expect(hillSlope(x)).toBeCloseTo((hillLoss(x + 1e-4) - hillLoss(x - 1e-4)) / 2e-4, 3)
  }
})

it('stops in the small hollow although there is a lower place', () => {
  const end = descend(HILLS.start, HILLS.rate, 12, hillSlope).at(-1)!
  expect(end).toBeLessThan(4)
  expect(Math.abs(hillSlope(end))).toBeLessThan(0.5)
  expect(hillLoss(9)).toBeLessThan(hillLoss(end) - 10)
})

it('needs far too many pizzas to try everything', () => {
  expect([tries(1), tries(2), tries(6)]).toEqual([12, 144, 2_985_984])
})
