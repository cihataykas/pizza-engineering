import { expect, it } from 'vitest'
import { examples, fresh, learn, mislabeled, trap } from './photos'

it('learns when a pizza is ready from the minutes', () => {
  const rule = learn(examples, 'minutes')
  expect(rule.cut).toBe(6.5)
  expect(rule.right).toBe(6)
  expect(rule.says(fresh)).toBe(true)
  expect(rule.says(trap)).toBe(false)
})

it('is fooled by the plate, although every photo fits', () => {
  const rule = learn(examples, 'blue')
  expect(rule.right).toBe(6)
  expect(rule.says(trap)).toBe(true)
  expect(rule.says(fresh)).toBe(false)
})

it('moves the rule when one label is wrong', () => {
  const rule = learn(mislabeled, 'minutes')
  expect(rule.cut).toBe(4.5)
  expect(rule.says({ ...fresh, minutes: 5 })).toBe(true)
  expect(learn(examples, 'minutes').says({ ...fresh, minutes: 5 })).toBe(false)
})
