import { expect, it } from 'vitest'
import { AFTER, BEFORE, between, look, photos, sureOf } from './net'

it('is fooled by a red ball before it has practised', () => {
  expect(sureOf(photos.ball, BEFORE)).toBe(86)
})

it('knows a pizza from a ball after practising', () => {
  expect(sureOf(photos.pizza, AFTER)).toBe(92)
  expect(sureOf(photos.ball, AFTER)).toBe(4)
  for (const photo of [photos.lemon, photos.flag]) expect(sureOf(photo, AFTER)).toBeLessThan(10)
})

it('listens to the cheese much more than before', () => {
  expect(AFTER.weights[2] / BEFORE.weights[2]).toBeGreaterThan(5)
  expect(Math.max(...AFTER.weights)).toBe(AFTER.weights[2])
  expect(between(0)).toEqual(BEFORE)
})

it('adds up the numbers that are drawn', () => {
  expect(look(photos.pizza, AFTER).middle.map((x) => x.toFixed(1))).toEqual(['8.9', '8.3', '8.2'])
})
