import { expect, it } from 'vitest'
import { countLetter, MOZZARELLA, numberFor, OTHER_CUT, sameSentence } from './pieces'
import { words } from './words'

it('puts the pieces back together', () => {
  expect(MOZZARELLA.join('')).toBe('mozzarella')
  expect(OTHER_CUT.join('')).toBe('mozzarella')
  expect(OTHER_CUT.length).not.toBe(MOZZARELLA.length)
  expect(sameSentence.map(({ pieces }) => pieces.join(''))).toEqual(['I want a hot pizza', 'Sıcak bir pizza istiyorum'])
  expect(words.en.pieces.join('')).toBe('Extra mozzarella, please')
  expect(words.tr.pieces.join('')).toBe('Bol mozzarella, lütfen')
})

it('matches the numbers that are spoken', () => {
  expect(MOZZARELLA.length).toBe(3)
  expect(sameSentence.map(({ pieces }) => pieces.length)).toEqual([5, 8])
  expect('mozzarella').toHaveLength(10)
  expect(countLetter('mozzarella', 'z')).toBe(2)
})

it('gives every piece its own number', () => {
  for (const { pieces } of [words.en, words.tr]) expect(new Set(pieces.map(numberFor)).size).toBe(pieces.length)
  expect(numberFor(' mo')).toBe(numberFor('mo'))
})
