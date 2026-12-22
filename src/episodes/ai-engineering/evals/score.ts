/** What came out when both recipes cooked the same twenty test orders. `true` means right. */
const wrong = (...orders: number[]) => Array.from({ length: 20 }, (_, i) => !orders.includes(i + 1))

export const oldRecipe = wrong(3, 6, 8, 11, 14, 19)
export const newRecipe = wrong(4, 14, 16)

export const right = (results: boolean[]) => results.filter(Boolean).length
/** The numbers of the orders that changed from wrong to right. */
export const better = (before: boolean[], after: boolean[]) => after.flatMap((ok, i) => (ok && !before[i] ? [i + 1] : []))
export const worse = (before: boolean[], after: boolean[]) => better(after, before)

/** The same question, asked ten times. */
export const again = [true, true, false, true, true, true, true, false, true, true]

/**
 * Where the true rate probably is, 95 times out of 100 (the Wilson interval).
 * With few orders this range is wide.
 */
export function range(hits: number, total: number): [number, number] {
  const z = 1.96
  const p = hits / total
  const middle = p + (z * z) / (2 * total)
  const reach = z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))
  const size = 1 + (z * z) / total
  return [(middle - reach) / size, (middle + reach) / size]
}
