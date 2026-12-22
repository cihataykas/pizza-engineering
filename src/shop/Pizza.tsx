import { memo } from 'react'
import { clamp, mix, ramp } from '../engine/timeline'
import { color } from './palette'

interface Props {
  x: number
  y: number
  order: number
  size?: number
  /** 0 = ball of dough, 1 = ready for the oven. */
  made?: number
  /** 0 = raw, 1 = golden, 2 = burnt. */
  baked?: number
  /** Pass the time to see steam rise from it. */
  steam?: number
}

const spots = [[-0.5, -0.12], [0.02, -0.5], [0.52, -0.14], [-0.2, 0.36], [0.36, 0.4], [0.02, -0.02], [-0.32, -0.46], [0.66, 0.2]] as const
const bubbles = [0.3, 1.2, 2.5, 3.5, 4.4, 5.6]

const blend = (from: string, to: string, amount: number) =>
  `color-mix(in srgb, ${to} ${Math.round(clamp(amount) * 100)}%, ${from})`

/** Raw to golden to burnt. */
const cook = (raw: string, golden: string, burnt: string, baked: number) =>
  baked <= 1 ? blend(raw, golden, baked) : blend(golden, burnt, baked - 1)

/** A pizza seen from a low angle, so circles become flat ellipses. */
export const Pizza = memo(function Pizza({ x, y, order, size = 44, made = 1, baked = 0, steam }: Props) {
  const flat = ramp(made, 0, 0.35)
  const rx = mix(size * 0.42, size, flat)
  const ry = mix(size * 0.34, size * 0.4, flat)
  const sauce = ramp(made, 0.3, 0.2) * 0.84
  const cheese = ramp(made, 0.5, 0.2) * 0.76
  const melt = ramp(baked, 0.2, 0.6)

  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={size * 0.17} rx={rx * 1.04} ry={ry} fill="url(#ground)" />
      <ellipse cy={size * 0.09} rx={rx} ry={ry} fill={cook('#d9b577', '#96602a', '#2d1c14', baked)} />
      <ellipse rx={rx} ry={ry} fill={cook(color.dough, '#dc9f51', '#4a2f20', baked)} />
      <ellipse cy={-size * 0.02} rx={rx * 0.93} ry={ry * 0.9} fill={cook('#fbeac5', '#eab96d', '#5b3c29', baked)} />
      {flat > 0.9 &&
        bubbles.map((angle, i) => (
          <ellipse
            key={angle}
            cx={Math.cos(angle) * rx * 0.92}
            cy={Math.sin(angle) * ry * 0.92}
            rx={size * (0.05 + (i % 2) * 0.02)}
            ry={size * 0.026}
            fill={cook('#fdf1d5', '#a8652a', '#1f130d', baked)}
            opacity={0.8}
          />
        ))}
      <ellipse rx={rx * sauce} ry={ry * sauce} fill={cook('#d8412f', '#c23625', '#3a1a14', baked)} />
      <path d={cheesePath(rx * cheese, ry * cheese, melt)} fill={cook('#fff0c4', color.cheese, '#5c4424', baked)} />
      {cheese > 0.7 && <ellipse cx={-rx * 0.22} cy={-ry * 0.24} rx={rx * 0.3} ry={ry * 0.2} fill="#fff" opacity={0.28} />}
      {spots.map(([sx, sy], i) => {
        const shown = ramp(made, 0.68 + i * 0.03, 0.1)
        return shown > 0 ? (
          <g key={i} transform={`translate(${sx * size * 0.62} ${sy * size * 0.34}) scale(${shown * (size / 44)})`}>
            <Topping order={order} index={i} />
          </g>
        ) : null
      })}
      {steam !== undefined && <Steam time={steam} size={size} />}
    </g>
  )
})

/** Cheese with a wavy edge that spreads a little as it melts. */
function cheesePath(rx: number, ry: number, melt: number) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2
    const r = 1 + Math.sin(a * 5 + 1) * 0.035 * (1 + melt) + melt * 0.05
    return `${(Math.cos(a) * rx * r).toFixed(1)} ${(Math.sin(a) * ry * r).toFixed(1)}`
  })
  return `M${points.join('L')}Z`
}

function Topping({ order, index }: { order: number; index: number }) {
  if (order % 3 === 0) {
    return (
      <>
        <ellipse cy={0.8} rx={6.4} ry={3.6} fill="#7f1a10" />
        <ellipse rx={6.4} ry={3.4} fill="#b52d1d" />
        <ellipse cx={-1.6} cy={-0.8} rx={1.6} ry={0.7} fill="#e0705c" />
      </>
    )
  }
  if (order % 3 === 1) {
    return (
      <g transform={`rotate(${index * 47})`}>
        <path d="M-7 0Q0-5.6 7 0Q0 5.6-7 0Z" fill="#2a8a4e" />
        <path d="M-6 0H5" stroke="#8fd3a0" strokeWidth={0.9} />
      </g>
    )
  }
  return <ellipse rx={4.6} ry={2.7} fill="none" stroke="#362c3d" strokeWidth={2.6} />
}

function Steam({ time, size }: { time: number; size: number }) {
  return (
    <g fill="none" stroke="#fff" strokeLinecap="round" strokeWidth={size * 0.07}>
      {[-0.35, 0, 0.35].map((dx, i) => {
        const rise = (time * 0.45 + i * 0.37) % 1
        const y = -size * (0.3 + rise * 0.7)
        const x = dx * size
        const w = size * 0.12
        return (
          <path
            key={dx}
            d={`M${x} ${y}q${w} ${-size * 0.12} 0 ${-size * 0.24}t0 ${-size * 0.24}`}
            opacity={Math.sin(rise * Math.PI) * 0.75}
          />
        )
      })}
    </g>
  )
}

/** One triangular slice, point down. */
export function Slice({ x, y, size = 30, old = 0 }: { x: number; y: number; size?: number; old?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 30})`}>
      <path d="M-24-17Q0-30 24-17L2 27Q0 30-2 27Z" fill={blend('#c98a42', '#6d6048', old)} />
      <path d="M-19-13Q0-23 19-13L1 23Q0 25-1 23Z" fill={blend(color.cheese, '#a89f72', old)} />
      <g fill={blend('#b52d1d', '#6b4a3d', old)}>
        <circle cx={-7} cy={-9} r={4.4} />
        <circle cx={8} cy={-7} r={4.4} />
        <circle cx={0} cy={6} r={4} />
      </g>
    </g>
  )
}
