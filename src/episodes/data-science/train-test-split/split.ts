/** 1. Ten pizzas that the trainee has seen, and ten that nobody has seen before. */
export interface Baked { id: number; ready: boolean }
const answers = (list: string, from: number): Baked[] => [...list].map((x, i) => ({ id: from + i, ready: x === '1' }))
export const practised = answers('1011010110', 1)
export const unseen = answers('1101011010', 11)

/** Remembers every pizza by heart. For a pizza it has never seen, it just says "ready". */
export const memorizer = (seen: readonly Baked[]) => (pizza: Baked) => seen.find((p) => p.id === pizza.id)?.ready ?? true
export const score = (says: (pizza: Baked) => boolean, test: readonly Baked[]) => test.filter((p) => says(p) === p.ready).length

/** 2. A hundred photos. The minutes help, but ovens and doughs differ, so no rule is right every time. */
export interface Shot { id: number; minutes: number; ready: boolean; kind: 0 | 1 | 2 }
export const shots: Shot[] = Array.from({ length: 100 }, (_, id) => {
  const minutes = 2 + ((id * 37) % 100) / 10
  const luck = (((id * 61) % 100) / 100 - 0.5) * 4
  // They were taken kind by kind: first 45 with salami, then 35 with cheese, then 20 with olives.
  return { id, minutes, ready: minutes + luck > 7, kind: id < 45 ? 0 : id < 80 ? 1 : 2 }
})
export const TRAIN = 80

/** A fixed way to shuffle, so that every frame shows the same order. */
export const mixed = shots.map((_, i) => shots[(i * 47 + 13) % 100]!)
export const split = (list: readonly Shot[], train = TRAIN) => ({ train: list.slice(0, train), test: list.slice(train) })

/** Learns after how many minutes a pizza is ready. */
export function learn(train: readonly Shot[]) {
  const right = (cut: number) => train.filter((s) => (s.minutes > cut) === s.ready).length
  const cuts = Array.from({ length: 21 }, (_, i) => 2 + i / 2)
  const cut = cuts.reduce((best, next) => (right(next) > right(best) ? next : best))
  return { cut, right: right(cut), says: (shot: Shot) => shot.minutes > cut }
}
const parts = split(mixed)
const model = learn(parts.train)
/** Which photos from the box the trainee gets right at the end. */
export const exam = parts.test.map((shot) => model.says(shot) === shot.ready)
export const examRight = exam.filter(Boolean).length
export const kindsIn = (list: readonly Shot[]) => new Set(list.map((s) => s.kind)).size
