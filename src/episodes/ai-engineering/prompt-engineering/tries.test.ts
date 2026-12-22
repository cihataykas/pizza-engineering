import { expect, it } from 'vitest'
import { clear, isRight, rightOnes, testRuns, vague } from './tries'
import { words } from './words'

it('gets four of five right with the clear order, and none by luck without it', () => {
  expect(vague).toHaveLength(5)
  expect(clear).toHaveLength(5)
  expect(rightOnes(vague)).toBe(0)
  expect(rightOnes(clear)).toBe(4)
})

it('makes five different pizzas from a vague order', () => {
  expect(new Set(vague.map((pizza) => JSON.stringify(pizza))).size).toBe(5)
  expect(words.en.vague).toHaveLength(5)
})

it('has a mistake that one single test does not show', () => {
  expect(testRuns[0]).toBe(true)
  expect(testRuns).toContain(false)
  expect(isRight(clear[0]!)).toBe(true)
})
