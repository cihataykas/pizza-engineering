import { describe, expect, it } from 'vitest'
import { script } from './script'
import { allRight, EACH, MANY, run } from './steps'

describe('the party agent', () => {
  it('buys cheese only when the fridge is empty', () => {
    expect(run({ looked: false, cheese: 0, baked: 0 }, 20)).toEqual(['look', 'buy', 'bake', 'done'])
    expect(run({ looked: false, cheese: 5, baked: 0 }, 20)).toEqual(['look', 'bake', 'done'])
  })

  it('stops at the limit', () => {
    expect(run({ looked: false, cheese: 0, baked: 0 }, 2)).toEqual(['look', 'buy'])
  })

  it('says the numbers that are drawn', () => {
    const whole = Math.round(allRight(EACH, MANY) * 100)
    expect(whole).toBe(36)
    const line = script.cues.find((cue) => cue.id === 'errors')!.text
    for (const n of [`${EACH * 100}%`, `${MANY}`, `${whole}%`]) expect(line.en).toContain(n)
    for (const n of [`%${EACH * 100}`, `${MANY}`, `%${whole}`]) expect(line.tr).toContain(n)
  })
})
