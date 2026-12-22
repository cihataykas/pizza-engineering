import { expect, it } from 'vitest'
import { curves, halves, handshakes, looks, rings, slices } from './growth'

it('matches the numbers in the episode', () => {
  expect([10, 1000].map(rings)).toEqual([1, 1])
  expect([10, 1000].map(looks)).toEqual([4, 10])
  expect([10, 1000].map(slices)).toEqual([10, 1000])
  expect([10, 1000].map(handshakes)).toEqual([45, 499_500])
})

it('halves a book until one name is left', () => {
  expect(halves(1000)).toEqual([1000, 500, 250, 125, 62, 31, 15, 7, 3, 1])
})

it('counts each handshake once', () => {
  let count = 0
  for (let a = 0; a < 10; a++) for (let b = a + 1; b < 10; b++) count++
  expect(handshakes(10)).toBe(count)
})

it('keeps the four lines in the same order for every crowd from 5 guests up', () => {
  for (let n = 5; n <= 1000; n++) {
    const work = curves.map((curve) => curve(n))
    expect([...work].sort((a, b) => a - b)).toEqual(work)
  }
})
