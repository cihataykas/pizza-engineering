import { expect, it } from 'vitest'
import { script } from './script'
import { minutesFor, sizes } from './tests'

const [unit, integration, whole] = sizes

it('keeps many quick tests and few slow ones', () => {
  expect(unit.count).toBeGreaterThan(integration.count)
  expect(integration.count).toBeGreaterThan(whole.count)
  expect(minutesFor(unit)).toBeLessThan(minutesFor(whole))
})

it('says the same numbers as the drawing', () => {
  const line = script.cues.find((cue) => cue.id === 'many')!.text
  for (const text of Object.values(line)) {
    expect(text.match(/\d+/g)?.map(Number)).toEqual([unit.count, minutesFor(unit), whole.count, minutesFor(whole)])
  }
})
