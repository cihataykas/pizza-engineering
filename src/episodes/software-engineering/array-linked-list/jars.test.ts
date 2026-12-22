import { expect, it } from 'vitest'
import { insert, path, reads, SPOTS } from './jars'

it('moves four jars when a new one goes in place 2 of 6', () => {
  const result = insert(['a', 'b', 'c', 'd', 'e', 'f'], 2, 'new')
  expect(result.moved).toBe(4)
  expect(result.items).toEqual(['a', 'b', 'new', 'c', 'd', 'e', 'f'])
})

it('opens five boxes to reach number 4', () => {
  expect(path(4)).toHaveLength(5)
})

it('reads neighbors together, but goes back and forth for a chain', () => {
  expect(reads([8, 9, 10, 11, 12, 13], 8)).toBe(1)
  expect(reads(SPOTS, 8)).toBe(6)
})
