import { expect, it } from 'vitest'
import { handle } from './tools'

it('counts the mushrooms', () => {
  expect(handle({ tool: 'stock', input: 'mushrooms' })).toEqual({ kind: 'result', value: '3' })
})

it('refuses what is not on the list', () => {
  expect(handle({ tool: 'open safe', input: '' }).kind).toBe('refused')
  expect(handle({ tool: 'toString', input: '' }).kind).toBe('refused')
})

it('calls the courier only after a person said yes', () => {
  const slip = { tool: 'courier', input: 'Hill Road 7' }
  expect(handle(slip).kind).toBe('ask a person')
  expect(handle(slip, true)).toEqual({ kind: 'result', value: 'OK' })
})
