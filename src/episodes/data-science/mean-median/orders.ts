/** Today's orders, in the order they came in. */
export const orders = [2, 1, 50, 3, 2, 2, 3] as const
/** Another day with the same mean and the same median. */
export const otherDay = [1, 1, 2, 2, 19, 19, 19] as const

export const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0)
export const mean = (values: readonly number[]) => sum(values) / values.length
export const sorted = (values: readonly number[]) => [...values].sort((a, b) => a - b)

/** The value in the middle. With an even number of values, halfway between the two in the middle. */
export function median(values: readonly number[]) {
  const row = sorted(values)
  const half = Math.floor(row.length / 2)
  return row.length % 2 ? row[half]! : (row[half - 1]! + row[half]!) / 2
}

/** The place of every value when they stand in a row by size. Equal values keep their order. */
export const places = (values: readonly number[]) =>
  values.map((value, i) => values.filter((other, j) => other < value || (other === value && j < i)).length)

/** Who gets each pizza when the biggest order gives its extra pizzas away, always to the smallest. */
export function gifts(values: readonly number[]): number[] {
  const now = [...values]
  const giver = now.indexOf(Math.max(...now))
  const given: number[] = []
  while (now[giver]! > mean(values)) {
    const taker = now.indexOf(Math.min(...now))
    now[giver]!--
    now[taker]!++
    given.push(taker)
  }
  return given
}

/** The stacks after the first `moved` pizzas have changed hands. */
export function shared(values: readonly number[], moved: number): number[] {
  const now = [...values]
  const giver = now.indexOf(Math.max(...now))
  for (const taker of gifts(values).slice(0, moved)) {
    now[giver]!--
    now[taker]!++
  }
  return now
}
