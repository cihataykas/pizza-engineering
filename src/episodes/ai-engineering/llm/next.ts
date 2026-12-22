/**
 * A toy language model. For each step it holds a chance, in percent, for the
 * three most likely words. The other words share what is left.
 */
export interface Step { chances: readonly number[]; roll: number }

/** "Put the pizza in the" and then oven, for, ten, minutes. */
export const steps: readonly Step[] = [
  { chances: [78, 14, 5], roll: 41 },
  { chances: [52, 31, 12], roll: 20 },
  { chances: [46, 28, 17], roll: 12 },
  { chances: [91, 5, 2], roll: 60 },
]

/** All words outside the first three. */
export const REST = 3

/** Picks a word: a roll from 0 to 100 lands in the part of one of them. */
export function pick(chances: readonly number[], roll: number): number {
  let edge = 0
  for (const [i, chance] of chances.entries()) {
    edge += chance
    if (roll < edge) return i
  }
  return REST
}

export const restOf = (chances: readonly number[]) => 100 - chances.reduce((sum, chance) => sum + chance, 0)

/** Ten rolls of the same first step. */
export const tenRolls = [41, 63, 8, 84, 22, 77, 95, 50, 5, 31] as const
export const counts = (rolls: readonly number[]) =>
  [0, 1, 2, REST].map((word) => rolls.filter((roll) => pick(steps[0]!.chances, roll) === word).length)

/** The chance of the right word after more and more training. It ends where the first step starts. */
export const training = [2, 9, 34, 78] as const

/** What guests want: Margherita, Diavola, Funghi. Ada wants the last one. */
export const favorites = [61, 22, 6] as const
