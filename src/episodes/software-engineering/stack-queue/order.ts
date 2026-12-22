export type Kind = 'stack' | 'queue'

/** Takes one item out: the newest from a stack, the oldest from a queue. */
export function takeOut<T>(items: T[], kind: Kind): { out: T | undefined; left: T[] } {
  return kind === 'stack'
    ? { out: items.at(-1), left: items.slice(0, -1) }
    : { out: items[0], left: items.slice(1) }
}

/** The order in which everything comes out. */
export function orderOut<T>(items: T[], kind: Kind): T[] {
  const { out, left } = takeOut(items, kind)
  return out === undefined ? [] : [out, ...orderOut(left, kind)]
}
