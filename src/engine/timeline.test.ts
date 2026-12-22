import { describe, expect, it } from 'vitest'
import { activeAt, buildScript, follow, ramp } from './timeline'

const text = { en: 'x', tr: 'x' }
const title = text

describe('buildScript', () => {
  const script = buildScript([
    { title, cues: [{ id: 'a', seconds: 2, text }, { id: 'b', seconds: 3, text }] },
    { title, cues: [{ id: 'c', seconds: 4, text }] },
  ])

  it('lays cues end to end across chapters', () => {
    expect(script.cues.map((c) => [c.start, c.end])).toEqual([[0, 2], [2, 5], [5, 9]])
    expect(script.chapters.map((c) => c.start)).toEqual([0, 5])
    expect(script.duration).toBe(9)
  })

  it('finds cues by id and rejects typos', () => {
    expect(script.at('c')).toBe(5)
    expect(() => script.at('nope')).toThrow('nope')
  })

  it('rejects duplicate ids', () => {
    const cues = [{ id: 'a', seconds: 1, text }, { id: 'a', seconds: 1, text }]
    expect(() => buildScript([{ title, cues }])).toThrow('unique')
  })

  it('picks the cue on screen, including exact boundaries and the very end', () => {
    expect(activeAt(script.cues, 1.99).id).toBe('a')
    expect(activeAt(script.cues, 2).id).toBe('b')
    expect(activeAt(script.cues, 9).id).toBe('c')
  })
})

describe('motion helpers', () => {
  it('holds the first and last keyframe', () => {
    const frames = [[1, 10], [3, 20]] as const
    expect([0, 1, 2, 3, 9].map((t) => follow(frames, t))).toEqual([10, 10, 15, 20, 20])
  })

  it('ramps from 0 to 1', () => {
    expect([0, 1, 1.5, 2, 5].map((t) => ramp(t, 1, 1))).toEqual([0, 0, 0.5, 1, 1])
  })
})
