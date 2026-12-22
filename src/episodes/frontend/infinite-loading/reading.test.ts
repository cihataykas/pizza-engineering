import { describe, expect, it } from 'vitest'
import { loadedRows, pages, PAGES, PER_ROW, scrollAt } from './reading'
import { script, TOTAL } from './script'

describe('infinite loading', () => {
  it('asks for every page exactly once, and never while another one is on the way', () => {
    expect(pages).toHaveLength(PAGES)
    pages.slice(1).forEach((page, i) => expect(page.asked).toBeGreaterThanOrEqual(pages[i]!.arrives))
  })

  it('never lets the guest scroll past the cards that are there', () => {
    for (let time = script.at('near'); time < script.duration; time += 0.1) {
      expect(scrollAt(time), `at ${time}s`).toBeLessThan(loadedRows(time))
    }
  })

  it('has shown all pizzas at the end', () => {
    expect(loadedRows(script.duration) * PER_ROW).toBe(TOTAL)
  })
})
