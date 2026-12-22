/** A bowl of tokens that starts full and fills up slowly, as in the episode's code. */
export const CAPACITY = 5
export const PER_SECOND = 0.5

export interface Attempt {
  second: number
  ok: boolean
  /** Tokens in the bowl right after the attempt. */
  left: number
}

export function spend(seconds: number[], capacity = CAPACITY, perSecond = PER_SECOND): Attempt[] {
  let tokens = capacity
  let last = 0
  return seconds.map((second) => {
    tokens = Math.min(capacity, tokens + (second - last) * perSecond)
    last = second
    const ok = tokens >= 1
    if (ok) tokens -= 1
    return { second, ok, left: tokens }
  })
}

export function tokensAt(second: number, attempts: Attempt[], capacity = CAPACITY, perSecond = PER_SECOND): number {
  const before = attempts.findLast((attempt) => attempt.second <= second)
  return before ? Math.min(capacity, before.left + (second - before.second) * perSecond) : capacity
}
