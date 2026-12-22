import { expect, it } from 'vitest'
import { judge, LEVELS, pizzas } from './alarm'

it('bakes 100 pizzas, and 10 of them burn', () => {
  expect(pizzas).toHaveLength(100)
  expect(pizzas.filter((pizza) => pizza.burnt)).toHaveLength(10)
})

it('matches the numbers in the episode', () => {
  expect(judge(LEVELS.first)).toMatchObject({ rings: 20, found: 9, forNothing: 11, precision: 45, recall: 90 })
  expect(judge(LEVELS.second)).toMatchObject({ rings: 5, found: 5, missed: 5, precision: 100, recall: 50 })
  expect(judge(LEVELS.never)).toMatchObject({ rings: 0, found: 0, right: 90, recall: 0 })
})

it('trades one for the other when the level moves up', () => {
  for (const level of [7, 8, 9]) {
    expect(judge(level).precision).toBeGreaterThan(judge(level - 1).precision)
    expect(judge(level).recall).toBeLessThan(judge(level - 1).recall)
  }
})
