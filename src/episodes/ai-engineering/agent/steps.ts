/** A very small agent. The real one asks a model; here a few rules choose the next step. */
export type Step = 'look' | 'buy' | 'bake' | 'done'
export interface Kitchen { looked: boolean; cheese: number; baked: number }

export const GOAL = 5

/** What the agent does next depends on what it sees, not on a fixed list. */
export function nextStep(kitchen: Kitchen): Step {
  if (kitchen.baked >= GOAL) return 'done'
  if (!kitchen.looked) return 'look'
  return kitchen.cheese < GOAL ? 'buy' : 'bake'
}

export function act(kitchen: Kitchen, step: Step): Kitchen {
  if (step === 'look') return { ...kitchen, looked: true }
  if (step === 'buy') return { ...kitchen, cheese: GOAL }
  if (step === 'bake') return { ...kitchen, cheese: kitchen.cheese - GOAL, baked: GOAL }
  return kitchen
}

/** Runs the loop. It always ends, because the number of steps is limited. */
export function run(kitchen: Kitchen, maxSteps: number): Step[] {
  const steps: Step[] = []
  while (steps.length < maxSteps) {
    const step = nextStep(kitchen)
    steps.push(step)
    if (step === 'done') break
    kitchen = act(kitchen, step)
  }
  return steps
}

export const EACH = 0.95
export const MANY = 20
/** The chance that every step is right, if nobody notices and repairs a mistake. */
export const allRight = (each: number, steps: number) => each ** steps
