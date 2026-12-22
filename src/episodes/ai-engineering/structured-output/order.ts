/** The form that the robot has to fill in. */
export const sizes = ['small', 'large'] as const
export const menu = ['margherita', 'pepperoni', 'veggie'] as const
export const MOST = 20

export interface Order { pizza: string; size: string; count: number }

/** Is every box there, with the right kind of thing in it? */
export function fitsForm(answer: unknown): answer is Order {
  if (typeof answer !== 'object' || answer === null) return false
  const { pizza, size, count } = answer as Record<string, unknown>
  return menu.some((name) => name === pizza) && sizes.some((name) => name === size) && Number.isInteger(count)
}

/** The form says nothing about what makes sense in this shop. */
export const makesSense = (order: Order) => order.count >= 1 && order.count <= MOST
