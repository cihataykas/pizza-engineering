/** Two numbers from 0 to 10: how spicy, and how cheesy. */
export type Taste = readonly [spicy: number, cheesy: number]

export const pizzas = {
  volcano: [8, 3],
  dragon: [9, 4],
  sunny: [5, 6],
  garden: [1, 2],
  cloud: [2, 9],
} as const satisfies Record<string, Taste>
export type PizzaName = keyof typeof pizzas
export const menu = Object.keys(pizzas) as PizzaName[]

/** The straight line between two places on the map. Works for lists of any length. */
export const distance = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(...a.map((value, i) => value - (b[i] ?? 0)))

/** Every other pizza, the nearest one first. */
export const neighbors = (name: PizzaName) =>
  menu
    .filter((other) => other !== name)
    .map((other) => ({ name: other, away: distance(pizzas[name], pizzas[other]) }))
    .sort((a, b) => a.away - b.away)
