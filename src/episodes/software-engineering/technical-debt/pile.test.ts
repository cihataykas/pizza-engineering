import { expect, it } from 'vitest'
import { extraMinutes, ordersPerHour, pileAfter, RUSH } from './pile'
import { script } from './script'

/** Big to small, because the two languages say them in a different order. */
const numbers = (id: string) =>
  Object.values(script.cues.find((cue) => cue.id === id)!.text).map((text) => text.match(/\d+/g)?.map(Number).sort((a, b) => b - a))

it('gets slower every day the dishes wait', () => {
  expect([0, 1, 2, 3].map((day) => ordersPerHour(pileAfter(day)))).toEqual([20, 15, 12, 10])
  expect(extraMinutes(pileAfter(3))).toBe(3)
})

it('says the same numbers as the drawing', () => {
  for (const said of numbers('win')) expect(said).toEqual([RUSH, ordersPerHour(0)])
  for (const said of numbers('slow')) expect(said).toEqual([ordersPerHour(pileAfter(1)), ordersPerHour(pileAfter(3))])
})
