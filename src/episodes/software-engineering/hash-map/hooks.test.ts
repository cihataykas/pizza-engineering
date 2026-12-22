import { expect, it } from 'vitest'
import { fullest, hang, hookFor, letters, numberOf, sumOf } from './hooks'

it('matches the sums in the episode', () => {
  expect(letters('Ada').map(numberOf)).toEqual([1, 4, 1])
  expect([sumOf('Ada'), hookFor('Ada')]).toEqual([6, 6])
  expect([sumOf('Leo'), hookFor('Leo')]).toEqual([32, 2])
  expect(letters('Efe').map(numberOf)).toEqual([5, 6, 5])
  expect([sumOf('Efe'), hookFor('Efe')]).toEqual([16, 6])
})

it('spreads the coats when there are more hooks', () => {
  const names = ['Ada', 'Efe', 'Zoe', 'Leo', 'Ali', 'Mia', 'Sam', 'Can', 'Tom', 'Ben']
  expect(fullest(hang(names, 10))).toBe(3)
  expect(fullest(hang(names, 20))).toBe(2)
  expect(hookFor('Ada', 20)).not.toBe(hookFor('Efe', 20))
})
