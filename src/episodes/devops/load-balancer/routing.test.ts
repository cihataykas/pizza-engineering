import { describe, expect, it } from 'vitest'
import { route } from './routing'

const counters = (guests: { counter: number }[]) => guests.map((guest) => guest.counter)

describe('the host at the door', () => {
  it('takes turns', () => {
    expect(counters(route(6, 1, () => true))).toEqual([0, 1, 2, 0, 1, 2])
  })

  it('skips a broken counter and uses it again once it works', () => {
    const isUp = (counter: number, second: number) => counter !== 1 || second < 2 || second >= 5
    expect(counters(route(8, 1, isUp))).toEqual([0, 1, 2, 0, 2, 0, 1, 2])
  })
})
