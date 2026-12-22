import { expect, it } from 'vitest'
import { distance, neighbors, pizzas } from './taste'

it('measures with a ruler', () => {
  expect(distance([0, 0], [3, 4])).toBe(5)
  expect(distance([1, 2, 3], [1, 2, 3])).toBe(0)
})

it('finds the dragon next to the volcano, as the episode says', () => {
  expect(pizzas.volcano).toEqual([8, 3])
  expect(neighbors('volcano').map((n) => [n.name, n.away.toFixed(1)])).toEqual([
    ['dragon', '1.4'], ['sunny', '4.2'], ['garden', '7.1'], ['cloud', '8.5'],
  ])
})
