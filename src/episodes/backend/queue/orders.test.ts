import { describe, expect, it } from 'vitest'
import { COOKS, finished, ORDERS, waiting } from './orders'

describe('the ticket rail', () => {
  it('drains faster with more cooks', () => {
    expect(finished(0, 5)).toBe(finished(5, 0) * COOKS)
  })

  it('never bakes more than was ordered', () => {
    expect(finished(1000, 1000)).toBe(ORDERS)
    expect(finished(-5, -5)).toBe(0)
  })

  it('grows without end only when orders arrive faster than they are baked', () => {
    expect(waiting(60, 3, 2)).toBe(60)
    expect(waiting(60, 2, 3)).toBe(0)
  })
})
