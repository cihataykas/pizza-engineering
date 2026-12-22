import { expect, it } from 'vitest'
import { counts, favorites, pick, REST, restOf, steps, tenRolls, training } from './next'

it('gives the chances that are spoken in the episode', () => {
  expect(steps[0]!.chances[0]).toBe(78)
  expect(steps[0]!.chances[1]).toBe(14)
  for (const { chances } of steps) expect(restOf(chances)).toBeGreaterThan(0)
})

it('writes the sentence in the episode', () => {
  expect(steps.map(({ chances, roll }) => pick(chances, roll))).toEqual([0, 0, 0, 0])
})

it('usually picks the likely word, but not every time', () => {
  expect(counts(tenRolls)).toEqual([8, 1, 1, 0])
  expect(pick(steps[0]!.chances, 99)).toBe(REST)
})

it('is trained until it reaches the chance of the first step', () => {
  expect(training.at(-1)).toBe(steps[0]!.chances[0])
  expect([...training].sort((a, b) => a - b)).toEqual([...training])
})

it('makes the most likely pizza the wrong one for Ada', () => {
  expect(Math.max(...favorites)).toBe(favorites[0])
})
