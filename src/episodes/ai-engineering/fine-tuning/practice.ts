export const EXAMPLES = 200

/** How many examples the robot has seen. `part` goes from 0 to 1. */
export const seen = (part: number) => Math.round(Math.min(1, Math.max(0, part)) * EXAMPLES)

/** A few of the numbers inside the model, before and after. Real models have billions of them. */
export const numbers = [[0.42, 0.43], [0.18, 0.16], [0.75, 0.76], [0.31, 0.33]] as const

/** Right answers out of 20, before and after the practice. */
export const TESTS = 20
export const scores = { style: [9, 18], other: [17, 14] } as const
