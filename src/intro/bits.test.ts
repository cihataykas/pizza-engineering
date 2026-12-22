import { expect, it } from 'vitest'
import { createBits, moveBits } from './bits'

const page = { width: 1200, height: 800 }

it('makes slices and code, and not too many', () => {
  const bits = createBits(page.width, page.height)
  expect(new Set(bits.map((bit) => bit.kind))).toEqual(new Set(['slice', 'code']))
  expect(createBits(320, 500).length).toBe(16)
  expect(createBits(5000, 3000).length).toBe(56)
})

it('keeps everything on the page', () => {
  const bits = createBits(page.width, page.height)
  for (let i = 0; i < 6000; i++) moveBits(bits, 0.05, page, { x: 600, y: 400 })
  for (const { x, y } of bits) {
    expect(Math.abs(x - 600)).toBeLessThanOrEqual(650)
    expect(Math.abs(y - 400)).toBeLessThanOrEqual(450)
  }
})

it('moves away from the mouse and then calms down', () => {
  const bit = { ...createBits(page.width, page.height)[0]!, x: 600, y: 400, driftX: 0, driftY: 0 }
  for (let i = 0; i < 30; i++) moveBits([bit], 1 / 60, page, { x: 580, y: 400 })
  expect(bit.x).toBeGreaterThan(620)
  for (let i = 0; i < 600; i++) moveBits([bit], 1 / 60, page)
  expect(Math.abs(bit.pushX)).toBeLessThan(0.01)
})
