import { describe, expect, it } from 'vitest'
import { isWaiting, oneAtATime, pizzaAt, switching, waiting, type Plan } from './kitchen'
import { script } from './script'

const overlaps = (plan: Plan) => {
  const byStart = plan.jobs.toSorted((a, b) => a.prep - b.prep)
  return byStart.some((job, i) => i > 0 && job.prep < byStart[i - 1]!.bake)
}

describe('the kitchen', () => {
  it('takes the times the narration says it takes', () => {
    const slow = oneAtATime()
    const fast = switching()
    expect([slow.total, waiting(slow), fast.total]).toEqual([24, 18, 12])

    for (const lang of ['en', 'tr'] as const) {
      const line = (id: string) => script.cues.find((c) => c.id === id)!.text[lang]
      expect(line('slow-total')).toContain('24')
      expect(line('slow-total')).toContain('18')
      expect(line('fast-total')).toContain('12')
    }
  })

  it('never gives one cook two pizzas to make at once', () => {
    expect(overlaps(oneAtATime())).toBe(false)
    expect(overlaps(switching())).toBe(false)
  })

  it('serves every pizza by the end', () => {
    for (const plan of [oneAtATime(), switching()]) {
      expect(plan.jobs.map((j) => pizzaAt(j, plan.total).place)).toEqual(['served', 'served', 'served'])
    }
  })

  it('knows when the cook is idle', () => {
    expect(isWaiting(oneAtATime(), 5)).toBe(true)
    expect(isWaiting(switching(), 5)).toBe(false)
    expect(isWaiting(switching(), 7)).toBe(true)
  })
})
