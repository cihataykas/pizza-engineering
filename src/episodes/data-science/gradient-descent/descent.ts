/** The knob goes from 0 to 12. `loss` says how bad the pizza is, and 3 is as good as this oven gets. */
export const KNOB = { min: 0, max: 12, best: 6 } as const
export const START = 1

export const loss = (knob: number) => 2 * (knob - KNOB.best) ** 2 + 3
/** How steep the ground is. Below zero means that it goes down to the right. */
export const slope = (knob: number) => 4 * (knob - KNOB.best)

export const RATES = { good: 0.1, big: 0.49, small: 0.005 } as const

/** Every place the cook stands on: the start, and one more after each step. */
export function descend(start: number, rate: number, steps: number, slopeAt: (x: number) => number = slope): number[] {
  const path = [start]
  for (let i = 0; i < steps; i++) path.push(path[i]! - rate * slopeAt(path[i]!))
  return path
}

/** A second landscape: a small hollow on the left, and the lowest place behind the hill. */
export const HILLS = { from: 1.3, to: 10.8, start: 1.7, rate: 0.03 } as const
export const hillLoss = (x: number) => 0.35 * ((x - 6) ** 2 - 9) ** 2 - 3 * (x - 6) + 13
export const hillSlope = (x: number) => 1.4 * ((x - 6) ** 2 - 9) * (x - 6) - 3

/** Pizzas you have to bake to try every setting of every knob. */
export const tries = (knobs: number, settings = 12) => settings ** knobs
