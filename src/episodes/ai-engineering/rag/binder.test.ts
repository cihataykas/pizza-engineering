import { expect, it } from 'vitest'
import { binder, question, retrieve, score } from './binder'

it('finds the two pages that the helper carries to the counter', () => {
  expect(binder.map((page) => score(page, question))).toEqual([1, 2, 0, 3, 0])
  expect(retrieve(binder, question, 2).map((page) => page.number)).toEqual([12, 7])
})
