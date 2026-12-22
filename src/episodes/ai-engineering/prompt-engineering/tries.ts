/** A pizza that the robot made, and the things about it that matter for the order. */
export interface Try { size: number; slices: number; topping: 'tomato' | 'fish' | 'spicy' | 'plain'; cheese?: boolean }

/** Five answers to "make a nice pizza". */
export const vague: readonly Try[] = [
  { size: 1.45, slices: 8, topping: 'tomato' },
  { size: 1, slices: 8, topping: 'fish' },
  { size: 1, slices: 6, topping: 'spicy' },
  { size: 1.2, slices: 4, topping: 'tomato' },
  { size: 1, slices: 6, topping: 'plain', cheese: false },
]

const wanted: Try = { size: 0.8, slices: 6, topping: 'tomato' }
/** Five answers to the clear order. One of them is still wrong. */
export const clear: readonly Try[] = [wanted, wanted, wanted, { ...wanted, slices: 8 }, wanted]

/** One small pizza with cheese, nothing spicy, no fish, in six slices. */
export const isRight = (pizza: Try) =>
  pizza.size < 1 && pizza.slices === 6 && pizza.topping !== 'fish' && pizza.topping !== 'spicy' && pizza.cheese !== false

export const rightOnes = (tries: readonly Try[]) => tries.filter(isRight).length

/** The same prompt with five different orders. The first one works, but that is not the whole story. */
export const testRuns = [true, true, false, true, true] as const
