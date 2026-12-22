import { expect, it } from 'vitest'
import { checksFor, halve, MANY, minutes, suspects } from './halving'
import { script } from './script'

const numbers = (id: string) =>
  Object.values(script.cues.find((cue) => cue.id === id)!.text).map((text) => text.replace(/(\d)[.,](\d)/g, '$1$2').match(/\d+/g)?.map(Number))

it('leaves one suspect after a few checks', () => {
  expect(halve(suspects.length)).toEqual([8, 4, 2, 1])
  expect(checksFor(MANY)).toBe(10)
})

it('says the same numbers as the drawing', () => {
  for (const said of numbers('halve')) expect(said).toEqual(halve(suspects.length).slice(0, 2))
  for (const said of numbers('again')) expect(said).toEqual([minutes.timer, minutes.watch])
  for (const said of numbers('thousand')) expect(said).toEqual([MANY, checksFor(MANY)])
})
