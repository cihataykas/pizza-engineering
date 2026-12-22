/** One photo: what the trainee can see on the front, and the answer of the cook on the back. */
export interface Example {
  minutes: number
  /** 0 = pale, 1 = golden. */
  crust: 0 | 1
  bubbles: number
  /** 1 = on a blue plate. */
  blue: 0 | 1
  ready: boolean
}
export type Clue = 'minutes' | 'crust' | 'bubbles' | 'blue'

export const examples: Example[] = [
  { minutes: 3, crust: 0, bubbles: 0, blue: 0, ready: false },
  { minutes: 9, crust: 1, bubbles: 6, blue: 1, ready: true },
  { minutes: 5, crust: 0, bubbles: 2, blue: 0, ready: false },
  { minutes: 10, crust: 1, bubbles: 7, blue: 1, ready: true },
  { minutes: 4, crust: 0, bubbles: 1, blue: 0, ready: false },
  { minutes: 8, crust: 1, bubbles: 5, blue: 1, ready: true },
]
export const fresh = { minutes: 9, crust: 1, bubbles: 6, blue: 0 } as const
/** Raw, but on a blue plate. */
export const trap = { minutes: 3, crust: 0, bubbles: 0, blue: 1 } as const

/** The same photos, but someone wrote "ready" on the back of the pizza with 5 minutes. */
export const mislabeled = examples.map((e) => (e.minutes === 5 ? { ...e, ready: true } : e))

/** Finds the line on one clue that gets the most examples right: more than `cut` means ready. */
export function learn(from: readonly Example[], clue: Clue) {
  const values = [...new Set(from.map((e) => e[clue]))].sort((a, b) => a - b)
  const cuts = values.slice(1).map((value, i) => (value + values[i]!) / 2)
  const score = (cut: number) => from.filter((e) => (e[clue] > cut) === e.ready).length
  const cut = cuts.reduce((best, next) => (score(next) > score(best) ? next : best))
  return { cut, right: score(cut), says: (pizza: Record<Clue, number>) => pizza[clue] > cut }
}
