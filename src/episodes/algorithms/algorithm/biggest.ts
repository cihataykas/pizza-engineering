export interface Look {
  /** Which number we look at. */
  index: number
  /** The biggest number so far, after this look. */
  best: number
  /** True when this look found a bigger one. */
  changed: boolean
}

export const NUMBERS = [4, 9, 2, 7]

/** Every step of finding the biggest number, so that the picture can show them. */
export function looks(numbers: number[]): Look[] {
  let best = -Infinity
  return numbers.map((number, index) => {
    const changed = number > best
    if (changed) best = number
    return { index, best, changed }
  })
}
