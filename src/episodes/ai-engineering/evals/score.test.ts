import { describe, expect, it } from 'vitest'
import { again, better, newRecipe, oldRecipe, range, right, worse } from './score'
import { script } from './script'

const line = (id: string) => script.cues.find((cue) => cue.id === id)!.text

describe('the twenty test orders', () => {
  it('counts what the narrator says', () => {
    expect([oldRecipe.length, newRecipe.length]).toEqual([20, 20])
    expect([right(oldRecipe), right(newRecipe)]).toEqual([14, 17])
    for (const text of Object.values(line('count'))) for (const n of ['20', '14', '17']) expect(text).toContain(n)
  })

  it('finds what got better and what got worse', () => {
    expect(better(oldRecipe, newRecipe)).toHaveLength(5)
    expect(worse(oldRecipe, newRecipe)).toEqual([4, 16])
    for (const text of Object.values(line('worse'))) for (const n of ['5', '2']) expect(text).toContain(n)
  })

  it('asks one question ten times', () => {
    expect([right(again), again.length]).toEqual([8, 10])
  })

  it('is not sure with 20 orders, but with 200', () => {
    expect(range(14, 20)[1]).toBeGreaterThan(range(17, 20)[0])
    expect(range(140, 200)[1]).toBeLessThan(range(170, 200)[0])
    expect(range(14, 20).map((n) => Math.round(n * 100))).toEqual([48, 85])
  })
})
