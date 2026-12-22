import { expect, it } from 'vitest'
import { LONG, missed, onCounter, ROOM, withSummary } from './counter'
import { words } from './words'

it('loses the first paper when the seventh arrives', () => {
  expect(ROOM).toBe(6)
  expect(onCounter(6)).toContain(1)
  expect(onCounter(7)).toEqual([2, 3, 4, 5, 6, 7])
  expect(onCounter(8)).not.toContain(1)
})

it('has room for everything after a summary of the first four', () => {
  expect(withSummary(8, 4)).toEqual(['summary', 5, 6, 7, 8])
  expect(withSummary(8, 4).length).toBeLessThan(ROOM)
})

it('has a word for every paper, and a middle', () => {
  expect(words.en.notes).toHaveLength(8)
  expect(words.tr.notes).toHaveLength(8)
  expect(missed).toBe(LONG - 1 - missed)
})
