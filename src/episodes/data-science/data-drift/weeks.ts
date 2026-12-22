/** Kilos of dough per day that the guests really needed, at noon and in the evening. */
export interface Week { noon: number; evening: number; rain?: boolean }

/** The weeks the model learned from, before the story starts. */
export const spring: Week[] = [{ noon: 10, evening: 20 }, { noon: 11, evening: 19 }, { noon: 9, evening: 21 }]

export const weeks: Week[] = [
  { noon: 10, evening: 20 }, { noon: 11, evening: 20 }, { noon: 9, evening: 20 }, { noon: 10, evening: 20 }, { noon: 10, evening: 21 },
  // The school opens.
  { noon: 14, evening: 20 }, { noon: 18, evening: 20 }, { noon: 21, evening: 20 }, { noon: 22, evening: 20 }, { noon: 23, evening: 20 },
  { noon: 21, evening: 20 },
  // The new model works from here on.
  { noon: 22, evening: 20 }, { noon: 23, evening: 20 }, { noon: 16, evening: 17, rain: true }, { noon: 22, evening: 20 },
]
/** Numbers of weeks, counted from 1. */
export const SCHOOL = 6
export const COLLECT = [8, 9, 10] as const
export const TEST = 11
export const SWAP = 12
export const RAIN = 14

export const LIMIT = 5

export const need = (week: Week) => week.noon + week.evening
/** This little model has learned one thing: how much dough a usual day needs. */
export const train = (examples: readonly Week[]) => Math.round(examples.reduce((sum, week) => sum + need(week), 0) / examples.length)
export const miss = (guess: number, week: Week) => Math.abs(need(week) - guess)

export const weekOf = (n: number) => weeks[n - 1]!
export const oldGuess = train(spring)
export const newGuess = train(COLLECT.map(weekOf))
export const guessIn = (n: number) => (n >= SWAP ? newGuess : oldGuess)
export const missIn = (n: number) => miss(guessIn(n), weekOf(n))

/** The bell only rings after two bad weeks in a row. */
export const rings = (n: number) => n > 1 && missIn(n) > LIMIT && missIn(n - 1) > LIMIT

/** What the model learns when the scale shows 0 in one of the new weeks. */
export const brokenGuess = train([weekOf(8), { noon: 0, evening: 0 }, weekOf(10)])
