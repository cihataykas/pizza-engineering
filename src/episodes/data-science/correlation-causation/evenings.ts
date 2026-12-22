export interface Evening {
  /** Degrees outside, in Celsius. */
  degrees: number
  ice: number
  pizza: number
}

/** Eight evenings, in the order they happened. */
export const evenings: readonly Evening[] = [
  { degrees: 17, ice: 20, pizza: 35 },
  { degrees: 26, ice: 37, pizza: 54 },
  { degrees: 8, ice: 3, pizza: 21 },
  { degrees: 23, ice: 32, pizza: 45 },
  { degrees: 14, ice: 14, pizza: 30 },
  { degrees: 29, ice: 44, pizza: 56 },
  { degrees: 20, ice: 25, pizza: 43 },
  { degrees: 11, ice: 9, pizza: 28 },
]

/** The cold evening when ice cream was almost free. */
export const experiment: Evening = { degrees: 7, ice: 45, pizza: 20 }

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

/** How closely two lists move together: 1 is perfectly up, 0 is not at all, -1 is one up and one down. */
export function correlation(a: number[], b: number[]) {
  const [ma, mb] = [mean(a), mean(b)]
  const together = a.reduce((sum, value, i) => sum + (value - ma) * (b[i]! - mb), 0)
  const spread = (values: number[], m: number) => Math.sqrt(values.reduce((sum, value) => sum + (value - m) ** 2, 0))
  return together / (spread(a, ma) * spread(b, mb))
}

/** The line that runs closest to the dots, as [start, slope]. */
export function trend(a: number[], b: number[]): [start: number, slope: number] {
  const [ma, mb] = [mean(a), mean(b)]
  const slope = a.reduce((sum, value, i) => sum + (value - ma) * (b[i]! - mb), 0) / a.reduce((sum, value) => sum + (value - ma) ** 2, 0)
  return [mb - slope * ma, slope]
}

export const ices = evenings.map((e) => e.ice)
export const pizzas = evenings.map((e) => e.pizza)
export const degrees = evenings.map((e) => e.degrees)
/** What the ice cream lets us expect, as long as nobody interferes. */
export const guess = (ice: number) => {
  const [start, slope] = trend(ices, pizzas)
  return Math.round(start + slope * ice)
}

/** The same evening, guests picked by chance: pizzas sold with and without an ice cream stand. */
export const compared = { withIce: 41, without: 40 } as const
