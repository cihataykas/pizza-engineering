import { clamp, ease, follow, type Keyframe } from '../../../engine/timeline'

/** Minutes of kitchen time. */
export const PREP = 2
export const BAKE = 6
export const ORDERS = [0, 1, 2] as const

/** How long the cook needs to walk between the counter and the oven. */
const WALK = 0.35

export interface Job {
  order: number
  prep: number
  bake: number
  done: number
}

export interface Plan {
  jobs: Job[]
  total: number
  /** 0 = at the counter, 1 = at the oven. */
  cook: Keyframe[]
}

const job = (order: number, prep: number): Job => ({
  order,
  prep,
  bake: prep + PREP,
  done: prep + PREP + BAKE,
})

const plan = (jobs: Job[], cook: Keyframe[]): Plan => ({
  jobs,
  total: Math.max(...jobs.map((j) => j.done)),
  cook,
})

/** The cook finishes one pizza completely before touching the next. */
export function oneAtATime(): Plan {
  const jobs = ORDERS.map((order) => job(order, order * (PREP + BAKE)))
  const cook = jobs.flatMap((j): Keyframe[] => [
    [j.prep + (j.order ? WALK : 0), 0],
    [j.bake - WALK, 0],
    [j.bake, 1],
    [j.done, 1],
  ])
  return plan(jobs, cook)
}

/** The cook starts the next pizza while the previous one bakes. */
export function switching(): Plan {
  const jobs = ORDERS.map((order) => job(order, order * PREP))
  const cook = jobs.flatMap((j): Keyframe[] => [
    [j.prep + (j.order ? WALK : 0), 0],
    [j.bake - WALK, 0],
    [j.bake, 1],
  ])
  cook.push([jobs.at(-1)!.done, 1])
  return plan(jobs, cook)
}

/** Minutes in which the cook has nothing to do but wait for the oven. */
export const waiting = ({ jobs, total }: Plan) => total - jobs.length * PREP

export const cookPosition = (p: Plan, minute: number) => follow(p.cook, minute, ease)

export type PizzaPlace = 'ticket' | 'counter' | 'oven' | 'served'

export function pizzaAt(j: Job, minute: number): { place: PizzaPlace; progress: number } {
  if (minute < j.prep) return { place: 'ticket', progress: 0 }
  if (minute < j.bake) return { place: 'counter', progress: (minute - j.prep) / PREP }
  if (minute < j.done) return { place: 'oven', progress: (minute - j.bake) / BAKE }
  return { place: 'served', progress: clamp((minute - j.done) / 0.6) }
}

/** The cook is standing at the oven with no dough to work on. */
export const isWaiting = (p: Plan, minute: number) =>
  minute < p.total &&
  p.jobs.some((j) => pizzaAt(j, minute).place === 'oven') &&
  !p.jobs.some((j) => pizzaAt(j, minute).place === 'counter')
