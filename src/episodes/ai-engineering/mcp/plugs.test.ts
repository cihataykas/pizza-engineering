import { expect, it } from 'vitest'
import { adapters, agreed, ROBOTS, TOOLS } from './plugs'

it('matches the numbers in the episode', () => {
  expect(adapters(ROBOTS, TOOLS)).toBe(12)
  expect(agreed(ROBOTS, TOOLS)).toBe(7)
})

it('needs three more adapters for a new tool, but only one more plug', () => {
  expect(adapters(ROBOTS, TOOLS + 1) - adapters(ROBOTS, TOOLS)).toBe(3)
  expect(agreed(ROBOTS, TOOLS + 1) - agreed(ROBOTS, TOOLS)).toBe(1)
})
