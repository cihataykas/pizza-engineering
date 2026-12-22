import { expect, it } from 'vitest'
import { fitsForm, makesSense } from './order'

it('accepts the form, but not the letter', () => {
  expect(fitsForm('Dear oven, two lovely pizzas, please')).toBe(false)
  expect(fitsForm({ pizza: 'margherita', size: 'large', count: 'two' })).toBe(false)
  expect(fitsForm({ pizza: 'margherita', size: 'large', count: 2 })).toBe(true)
})

it('finds an order that has the right shape and the wrong value', () => {
  const order = { pizza: 'margherita', size: 'large', count: 1000 }
  expect(fitsForm(order)).toBe(true)
  expect(makesSense(order)).toBe(false)
  expect(makesSense({ ...order, count: 2 })).toBe(true)
})
