import { expect, it } from 'vitest'
import { bestQuestion, grow, orders, sides, wrong, wrongAfter } from './orders'

it('counts the wrong pizzas before and after each question', () => {
  expect(orders).toHaveLength(12)
  expect(wrong(orders)).toBe(6)
  expect(wrongAfter(orders, 'hat')).toBe(6)
  expect(wrongAfter(orders, 'meat')).toBe(3)
  expect(wrongAfter(orders, 'hot')).toBeGreaterThan(3)
})

it('asks about meat first, then about hot food', () => {
  expect(bestQuestion(orders)).toBe('meat')
  const [meat] = sides(orders, 'meat')
  expect(bestQuestion(meat)).toBe('hot')
  expect(wrongAfter(meat, 'hot')).toBe(0)
})

it('grows the tree of the episode', () => {
  expect(grow(orders)).toEqual({
    question: 'meat',
    yes: { question: 'hot', yes: { pizza: 'Diavola' }, no: { pizza: 'Prosciutto' } },
    no: { pizza: 'Margherita' },
  })
})
