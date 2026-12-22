/** A tiny network. Every helper adds up what it hears, and louder voices count more. */
export type Three = readonly [number, number, number]
export interface Last { weights: Three; bias: number }

/** What the first row notices in a photo, from 0 to 10: a curved edge, a red spot, something yellow. */
export const photos = {
  pizza: [9, 8, 8],
  ball: [9, 10, 0],
  lemon: [6, 0, 10],
  flag: [0, 9, 8],
} satisfies Record<string, Three>

/** The second row: a circle, a slice of tomato, melted cheese. One line of weights for each helper. */
export const MIDDLE: readonly Three[] = [[0.9, 0.1, 0], [0.3, 0.7, 0], [0.2, 0, 0.8]]
/** The last helper before it has practised. */
export const BEFORE: Last = { weights: [0.3, 0.4, 0.1], bias: -5 }

export const add = (heard: Three, weights: Three) => heard.reduce((sum, value, i) => sum + value * weights[i]!, 0)
/** Squeezes any number between 0 and 1. */
const squeeze = (x: number) => 1 / (1 + Math.exp(-x))

export function look(photo: Three, last: Last) {
  const middle = MIDDLE.map((weights) => Math.max(0, add(photo, weights))) as unknown as Three
  return { first: photo, middle, sure: squeeze(add(middle, last.weights) + last.bias) }
}
export const sureOf = (photo: Three, last: Last) => Math.round(look(photo, last).sure * 100)

const examples: [Three, number][] = [[photos.pizza, 1], [photos.ball, 0], [photos.lemon, 0], [photos.flag, 0]]

/** One small step of gradient descent after every photo. */
export function practise(last: Last, rounds: number, rate = 0.01): Last {
  let { weights, bias } = last
  for (let i = 0; i < rounds; i++) {
    for (const [photo, answer] of examples) {
      const { middle, sure } = look(photo, { weights, bias })
      const miss = sure - answer
      weights = weights.map((weight, k) => weight - rate * miss * middle[k]!) as unknown as Three
      bias -= rate * miss * 10
    }
  }
  return { weights, bias }
}

export const ROUNDS = 1500
export const AFTER = practise(BEFORE, ROUNDS)
/** A moment in the middle of the practice, for the drawing. `amount` goes from 0 to 1. */
export const between = (amount: number): Last => ({
  weights: BEFORE.weights.map((weight, i) => weight + (AFTER.weights[i]! - weight) * amount) as unknown as Three,
  bias: BEFORE.bias + (AFTER.bias - BEFORE.bias) * amount,
})
