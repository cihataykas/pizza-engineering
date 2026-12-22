import { expect, it } from 'vitest'
import { base, leo, leoSalt, merge, mia, miaSalt } from './merge'

it('keeps both changes when they are on different lines', () => {
  expect(merge(base, mia, leo)).toEqual({ card: { salt: 10, basil: 4, cheese: 120 }, conflicts: [] })
})

it('asks a person when both changed the same line', () => {
  const before = merge(base, mia, leo).card
  expect(merge(before, miaSalt, leoSalt).conflicts).toEqual(['salt'])
})

it('sees no conflict when both made the same change', () => {
  expect(merge(base, mia, mia)).toEqual({ card: mia, conflicts: [] })
})
