export interface Group {
  guests: number
  /** How many of them bought dessert. */
  bought: number
}

export const A: Group = { guests: 100, bought: 40 }
export const B: Group = { guests: 100, bought: 52 }
export const bigA: Group = { guests: 1000, bought: 400 }
export const bigB: Group = { guests: 1000, bought: 520 }

/** The chance that a normal random number is farther from 0 than z (Abramowitz and Stegun 7.1.26). */
function twoSided(z: number) {
  const x = Math.abs(z) / Math.SQRT2
  const t = 1 / (1 + 0.3275911 * x)
  return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x)
}

/**
 * Two-proportion z-test. If both menus were equally good, how often would luck
 * alone make a gap at least this big?
 */
export function luck(a: Group, b: Group) {
  const both = (a.bought + b.bought) / (a.guests + b.guests)
  const error = Math.sqrt(both * (1 - both) * (1 / a.guests + 1 / b.guests))
  return twoSided((b.bought / b.guests - a.bought / a.guests) / error)
}

/** Three tries with five guests per group. Everybody gets the same menu, so every gap is luck. */
export const tinyTries: readonly [a: number, b: number][] = [[1, 4], [3, 2], [4, 2]]

/** Which of `guests` people buy, spread evenly over the group. */
export const buyers = ({ guests, bought }: Group) =>
  Array.from({ length: guests }, (_, i) => Math.floor(((i + 1) * bought) / guests) > Math.floor((i * bought) / guests))

/** The gap between B and A, in points, after 10, 20, 30 … guests per group. It jumps around at first. */
export const gapOverTime = [20, -10, 17, 22, 16, 5, 9, 14, 11, 12] as const
