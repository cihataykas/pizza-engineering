import { expect, it } from 'vitest'
import { cursorPage, offsetPage } from './pages'

const orders = [100, 99, 98, 97, 96, 95, 94, 93, 92]

it('repeats an order when a new one arrives between two offset pages', () => {
  expect(offsetPage(orders, 0, 4)).toEqual([100, 99, 98, 97])
  expect(offsetPage([101, ...orders], 4, 4)).toEqual([97, 96, 95, 94])
})

it('is not disturbed by new orders when it uses a cursor', () => {
  expect(cursorPage([101, ...orders], 97, 4)).toEqual([96, 95, 94, 93])
})
