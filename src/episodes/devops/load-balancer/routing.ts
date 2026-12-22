export const COUNTERS = 3

export interface Guest {
  id: number
  /** Seconds since the host started. */
  arrives: number
  counter: number
}

/**
 * Sends every guest to the next healthy counter in turn.
 * `isUp` says whether a counter works at a given second.
 */
export function route(count: number, every: number, isUp: (counter: number, second: number) => boolean): Guest[] {
  let last = COUNTERS - 1
  return Array.from({ length: count }, (_, id) => {
    const arrives = id * every
    for (let step = 1; step <= COUNTERS; step++) {
      const counter = (last + step) % COUNTERS
      if (isUp(counter, arrives)) {
        last = counter
        break
      }
    }
    return { id, arrives, counter: last }
  })
}
