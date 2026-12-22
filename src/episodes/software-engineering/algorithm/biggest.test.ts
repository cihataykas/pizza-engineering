import { expect, it } from 'vitest'
import { looks, NUMBERS } from './biggest'

it('keeps the biggest number it has seen', () => {
  expect(looks(NUMBERS).map((look) => look.best)).toEqual([4, 9, 9, 9])
  expect(looks(NUMBERS).map((look) => look.changed)).toEqual([true, true, false, false])
  expect(looks([-3, -8]).at(-1)!.best).toBe(-3)
})
