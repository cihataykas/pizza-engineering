/** One thing that floats behind the letter. */
export interface Bit {
  kind: 'slice' | 'code'
  look: number
  x: number
  y: number
  size: number
  turn: number
  spin: number
  /** Its own slow way across the page, in pixels per second. */
  driftX: number
  driftY: number
  /** Extra speed from the mouse. It fades away. */
  pushX: number
  pushY: number
  /** 1 is fully there. */
  shown: number
}
export interface Box { left: number; right: number; top: number; bottom: number }

const REACH = 150
const EDGE = 50

/** More of them on a big screen, but never so many that an old phone gets slow. */
export function createBits(width: number, height: number, random = Math.random): Bit[] {
  const count = Math.round(Math.min(56, Math.max(16, (width * height) / 26000)))
  const between = (low: number, high: number) => low + random() * (high - low)
  return Array.from({ length: count }, (_, i) => {
    const way = between(0, Math.PI * 2)
    const speed = between(8, 24)
    const kind = i % 2 ? 'code' : 'slice'
    return {
      kind, look: Math.floor(i / 2), x: between(0, width), y: between(0, height),
      size: kind === 'slice' ? between(0.7, 1.5) : between(0.7, 1.25),
      turn: kind === 'slice' ? way : between(-0.35, 0.35), spin: kind === 'slice' ? between(-0.4, 0.4) : between(-0.06, 0.06),
      driftX: Math.cos(way) * speed, driftY: Math.sin(way) * speed, pushX: 0, pushY: 0, shown: 0,
    }
  })
}

/** Moves everything on by `seconds`. What leaves the page on one side comes back on the other. */
export function moveBits(bits: Bit[], seconds: number, page: { width: number; height: number }, pointer?: { x: number; y: number }) {
  const wrap = (value: number, size: number) => (value < -EDGE ? size + EDGE : value > size + EDGE ? -EDGE : value)
  const calm = Math.exp(-2.2 * seconds)
  for (const bit of bits) {
    if (pointer) {
      const [dx, dy] = [bit.x - pointer.x, bit.y - pointer.y]
      const far = Math.hypot(dx, dy) || 1
      if (far < REACH) {
        const push = (1 - far / REACH) * 900 * seconds
        bit.pushX += (dx / far) * push
        bit.pushY += (dy / far) * push
      }
    }
    bit.pushX *= calm
    bit.pushY *= calm
    bit.x = wrap(bit.x + (bit.driftX + bit.pushX) * seconds, page.width)
    bit.y = wrap(bit.y + (bit.driftY + bit.pushY) * seconds, page.height)
    bit.turn += (bit.spin + (bit.pushX / 120) * (bit.kind === 'slice' ? 1 : 0)) * seconds
  }
}
