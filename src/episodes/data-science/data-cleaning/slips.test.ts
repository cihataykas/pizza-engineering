import { expect, it } from 'vitest'
import { askedAbout, clean, oneSpelling, originals, perPizza, total, unknown, withoutCopies } from './slips'

it('gives a wrong answer before cleaning and a good one after', () => {
  expect(originals).toHaveLength(8)
  expect(total(originals)).toBe(309)
  expect(total(withoutCopies(originals))).toBe(308)
  expect(total(clean(originals))).toBe(11)
  expect(unknown(clean(originals))).toBe(1)
})

it('counts one pizza under one name', () => {
  expect(perPizza(originals)).toEqual([['Napoli', 302], ['Funghi', 4], ['napoli', 2], ['Napolli', 1], ['Orto', null]])
  expect(perPizza(clean(originals))).toEqual([['Napoli', 8], ['Funghi', 3], ['Orto', null]])
})

it('never invents a value and keeps the originals', () => {
  const before = structuredClone(originals)
  const after = clean(originals)
  expect(originals).toEqual(before)
  expect(after.find((slip) => slip.id === 6)?.count).toBeNull()
  expect(after.find((slip) => slip.id === 7)?.day).toBeNull()
  expect(total(oneSpelling(originals))).toBe(total(originals))
  expect(askedAbout(originals).find((slip) => slip.id === 5)?.count).toBe(3)
})
