import { expect, it } from 'vitest'
import { countBoxes, countFiles, gift, shop } from './folders'
import { script } from './script'

it('counts the files in every folder below', () => {
  expect(countFiles(shop.folders[0]!)).toBe(3)
  expect(countFiles(shop.folders[1]!)).toBe(6)
  expect(countFiles(shop)).toBe(10)
})

it('counts as many boxes as the story says', () => {
  expect(countBoxes({})).toBe(1)
  expect(countBoxes(gift)).toBe(4)
  expect(script.cues.find((cue) => cue.id === 'back')!.text.en).toContain('Four')
})
