/** 100 pizzas in front of the camera. `heat` says how burnt a pizza looks to it, from 1 to 10. */
export interface Baked { heat: number; burnt: boolean }

/** For every heat from 1 to 10: how many pizzas are fine, and how many really burn. */
const table: [fine: number, burnt: number][] = [[17, 0], [17, 0], [18, 0], [15, 1], [12, 0], [7, 1], [3, 2], [1, 1], [0, 3], [0, 2]]

const sorted: Baked[] = table.flatMap(([fine, burnt], i) => [
  ...Array.from({ length: burnt }, () => ({ heat: i + 1, burnt: true })),
  ...Array.from({ length: fine }, () => ({ heat: i + 1, burnt: false })),
])

/** The order of the day: the same 100 pizzas, mixed, but always in the same way. */
export const pizzas: Baked[] = sorted.map((_, i) => sorted[(i * 37 + 11) % sorted.length]!)

/** The alarm rings from this heat on. The last one is so high that it never rings. */
export const LEVELS = { first: 6, second: 9, never: 11 } as const

export function judge(level: number, day: readonly Baked[] = pizzas) {
  const rings = day.filter((pizza) => pizza.heat >= level)
  const burnt = day.filter((pizza) => pizza.burnt).length
  const found = rings.filter((pizza) => pizza.burnt).length
  const forNothing = rings.length - found
  return {
    rings: rings.length, found, forNothing, burnt, missed: burnt - found,
    /** Pizzas that the alarm judged correctly, whether it rang or not. */
    right: found + (day.length - burnt - forNothing),
    precision: rings.length ? (found / rings.length) * 100 : 0,
    recall: burnt ? (found / burnt) * 100 : 0,
  }
}
