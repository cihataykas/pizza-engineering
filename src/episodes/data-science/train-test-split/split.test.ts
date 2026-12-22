import { expect, it } from 'vitest'
import { exam, examRight, kindsIn, memorizer, mixed, practised, score, shots, split, unseen } from './split'

it('knows the practised pizzas by heart, but not the new ones', () => {
  const says = memorizer(practised)
  expect(score(says, practised)).toBe(10)
  expect(score(says, unseen)).toBe(6)
})

it('puts 20 of the 100 photos in the box, each photo in one place only', () => {
  const { train, test } = split(mixed)
  expect([train.length, test.length]).toEqual([80, 20])
  expect(new Set([...train, ...test].map((s) => s.id)).size).toBe(100)
})

it('gets 17 of 20 right at the end', () => {
  expect([examRight, exam.length]).toEqual([17, 20])
})

it('has only one kind of pizza in the box when nobody mixed the photos', () => {
  expect(kindsIn(split(shots).test)).toBe(1)
  expect(kindsIn(split(mixed).test)).toBe(3)
})
