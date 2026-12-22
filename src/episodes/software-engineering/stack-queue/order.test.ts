import { expect, it } from 'vitest'
import { orderOut } from './order'

it('gives the newest first from a stack and the oldest first from a queue', () => {
  expect(orderOut([1, 2, 3, 4], 'stack')).toEqual([4, 3, 2, 1])
  expect(orderOut([1, 2, 3, 4], 'queue')).toEqual([1, 2, 3, 4])
})
