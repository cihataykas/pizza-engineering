import { expect, it } from 'vitest'
import { script } from './script'
import { guests, mostLooks, search, TARGET } from './search'

const line = (id: string) => script.cues.find((cue) => cue.id === id)!.text.en

it('has 1,000 different names in order', () => {
  expect(guests).toHaveLength(1000)
  expect([...guests].sort()).toEqual(guests)
  expect(new Set(guests).size).toBe(1000)
})

it('finds every name, and never needs more looks than it promises', () => {
  const longest = Math.max(...guests.map((name) => {
    const looks = search(guests, name)
    expect(guests[looks.at(-1)!.middle]).toBe(name)
    return looks.length
  }))
  expect(longest).toBe(mostLooks(guests.length))
})

it('tells the same story as the narration', () => {
  const looks = search(guests, TARGET)
  expect(looks).toHaveLength(10)
  expect(guests[looks[0]!.middle]).toContain('Leo')
  expect(looks[1]!.left).toBe(500)
  expect(line('half')).toContain('500')
  expect(mostLooks(1000)).toBe(10)
  expect(line('found')).toMatch(/ten looks/i)
  expect(line('million')).toContain(`${mostLooks(1_000_000)} looks`)
})
