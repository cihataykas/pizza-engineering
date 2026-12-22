import { clamp, mix, ramp } from '../engine/timeline'
import { color } from './palette'

interface Props {
  x: number
  y: number
  order: number
  size?: number
  /** 0 = ball of dough, 1 = ready for the oven. */
  made?: number
  /** 0 = raw, 1 = golden. */
  baked?: number
}

const spots = [[-0.45, -0.1], [0.05, -0.42], [0.48, -0.08], [-0.12, 0.3], [0.34, 0.38], [-0.02, -0.04]] as const

const blend = (from: string, to: string, amount: number) =>
  `color-mix(in srgb, ${to} ${Math.round(clamp(amount) * 100)}%, ${from})`

/** A pizza seen from a low angle, so circles become flat ellipses. */
export function Pizza({ x, y, order, size = 44, made = 1, baked = 0 }: Props) {
  const flat = ramp(made, 0, 0.35)
  const rx = mix(size * 0.42, size, flat)
  const ry = mix(size * 0.34, size * 0.36, flat)
  const sauce = ramp(made, 0.3, 0.2) * 0.84
  const cheese = ramp(made, 0.5, 0.2) * 0.74

  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={size * 0.09} rx={rx} ry={ry} fill={blend('#dcb878', '#9c6328', baked)} />
      <ellipse rx={rx} ry={ry} fill={blend(color.dough, color.crust, baked)} />
      <ellipse rx={rx * sauce} ry={ry * sauce} fill={color.sauce} />
      <ellipse rx={rx * cheese} ry={ry * cheese} fill={blend(color.cheese, '#f5b83d', baked)} />
      {spots.map(([sx, sy], i) => (
        <g
          key={i}
          transform={`translate(${sx * size * 0.62} ${sy * size * 0.36 * 0.9}) scale(${ramp(made, 0.68 + i * 0.04, 0.1) * (size / 44)})`}
        >
          <Topping order={order} turn={i * 50} />
        </g>
      ))}
    </g>
  )
}

function Topping({ order, turn }: { order: number; turn: number }) {
  if (order % 3 === 0) return <ellipse rx={6} ry={3.2} fill="#a82718" />
  if (order % 3 === 1) return <path d="M-6 0Q0-5 6 0Q0 5-6 0Z" fill="#257a45" transform={`rotate(${turn})`} />
  return <ellipse rx={4.4} ry={2.6} fill="none" stroke="#3b3140" strokeWidth={2.4} />
}
