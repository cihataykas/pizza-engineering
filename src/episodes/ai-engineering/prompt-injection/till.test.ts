import { describe, expect, it } from 'vitest'
import { check, mayOpen, notes, PRICE, robotKeys } from './till'

describe('the shop without trust in the robot', () => {
  it('ignores the price that the robot was talked into', () => {
    expect(check({ count: 1, price: 0 })).toEqual({ total: PRICE, askPerson: false })
  })

  it('asks a person for big orders', () => {
    expect(check({ count: 50, price: 0 })).toEqual({ total: 4500, askPerson: true })
  })

  it('gives the robot few keys', () => {
    expect((['orders', 'till', 'safe'] as const).map((job) => mayOpen(robotKeys, job))).toEqual([true, false, false])
  })

  it('does not pretend that marking is a complete cure', () => {
    expect(notes).toContain(false)
  })
})
