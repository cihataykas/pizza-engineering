import { describe, expect, it } from 'vitest'
import { EXAMPLES, numbers, scores, seen, TESTS } from './practice'
import { script } from './script'

describe('practising with examples', () => {
  it('counts to the number that is spoken', () => {
    expect([seen(-1), seen(0.5), seen(2)]).toEqual([0, 100, EXAMPLES])
    for (const text of Object.values(script.cues.find((cue) => cue.id === 'practice')!.text)) expect(text).toContain(String(EXAMPLES))
  })

  it('changes the numbers only a tiny bit', () => {
    for (const [before, after] of numbers) {
      expect(before).not.toBe(after)
      expect(Math.abs(after - before)).toBeLessThan(0.03)
    }
  })

  it('gets better at the style and worse at something else', () => {
    expect(scores.style[1]).toBeGreaterThan(scores.style[0])
    expect(scores.other[1]).toBeLessThan(scores.other[0])
    expect(Math.max(...scores.style, ...scores.other)).toBeLessThanOrEqual(TESTS)
  })
})
