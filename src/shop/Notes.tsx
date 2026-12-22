import type { ReactNode } from 'react'
import { fitSize } from './measure'
import { color } from './palette'

/** Notes, plans and small trees: how React talks about the shop. */

/** A paper note with a colored top. `x` is its middle, `y` its top. Every text in `lines` gets its own line. */
export function Note({ x, y, lines = [], width = 120, height = 84, tone = color.sauce, turn = 0, opacity = 1, size = 22, children }: {
  x: number; y: number; lines?: string[]; width?: number; height?: number; tone?: string; turn?: number; opacity?: number; size?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const step = (height - 12) / Math.max(1, lines.length)
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      <rect x={-width / 2 + 3} y={4} width={width} height={height} rx={5} fill="#0d231e" opacity={0.17} />
      <rect x={-width / 2} width={width} height={height} rx={5} fill="#fffdf6" stroke="#e6d9bb" strokeWidth={1.5} />
      <path d={`M${-width / 2} 11V5Q${-width / 2} 0 ${-width / 2 + 5} 0H${width / 2 - 5}Q${width / 2} 0 ${width / 2} 5V11Z`} fill={tone} />
      {lines.map((line, i) => (
        <text key={i} y={12 + step * (i + 0.5) + size * 0.35} fontSize={fitSize(line, size, width - 12)} fontWeight={650} textAnchor="middle" fill={color.ink}>{line}</text>
      ))}
      {children}
    </g>
  )
}

/** The line from a box to one of the boxes inside it. */
export function Branch({ from, to, stroke = color.muted, opacity = 1 }: { from: readonly [number, number]; to: readonly [number, number]; stroke?: string; opacity?: number }) {
  if (opacity <= 0) return null
  const middle = (from[1] + to[1]) / 2
  return <path d={`M${from[0]} ${from[1]}V${middle}H${to[0]}V${to[1]}`} fill="none" stroke={stroke} strokeWidth={3.5} strokeLinejoin="round" opacity={opacity} />
}

/** A name badge. `x`, `y` is its middle. */
export function Tag({ x, y, text, fill = color.ink, ink = color.cheese, opacity = 1, width = 62 }: {
  x: number; y: number; text: string; fill?: string; ink?: string; opacity?: number; width?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2} y={-15} width={width} height={30} rx={7} fill={fill} />
      <text y={7.5} fontSize={fitSize(text, 21, width - 8)} fontWeight={750} textAnchor="middle" fill={ink}>{text}</text>
    </g>
  )
}

/** Two music notes that float up. */
export function Music({ x, y, time, opacity = 1, tone = color.ink }: { x: number; y: number; time: number; opacity?: number; tone?: string }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      {[0, 1].map((i) => {
        const rise = (time * 0.6 + i * 0.5) % 1
        return (
          <g key={i} transform={`translate(${x + (i ? 20 : -14) + Math.sin(rise * 6 + i) * 6} ${y - rise * 58}) scale(1.15)`} opacity={Math.sin(rise * Math.PI)} fill={tone}>
            <ellipse cx={-4} rx={6} ry={4.4} transform="rotate(-18)" />
            <path d="M0-1V-24L12-20V-13L3-16V-1Z" />
          </g>
        )
      })}
    </g>
  )
}

/** A bowl of salad on the counter. */
export function Salad({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-34-30Q-38-48-22-46Q-18-60-4-52Q6-64 16-52Q32-54 34-30Z" fill="#5fa86f" />
      <path d="M-24-32Q-20-46-8-44M2-33Q6-50 20-44" stroke="#a9d99f" strokeWidth={4} strokeLinecap="round" fill="none" />
      <circle cx={-12} cy={-40} r={7} fill={color.sauce} />
      <circle cx={20} cy={-37} r={7} fill={color.sauce} />
      <path d="M-41-32H41Q38 0 16 0H-16Q-38 0-41-32Z" fill="#fffaf0" stroke="#d9c79f" strokeWidth={2} />
      <path d="M-34-25Q-31-9-18-5" stroke="#e6d9bb" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** A rail with empty hooks. They have no numbers: only their order tells them apart. */
export function Pegs({ x, y, count, step, opacity = 1 }: { x: number; y: number; count: number; step: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <rect x={x - step / 2} y={y - 11} width={count * step} height={22} rx={6} fill={color.woodDark} />
      <rect x={x - step / 2} y={y - 11} width={count * step} height={6} rx={3} fill={color.wood} />
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={`M${x + i * step} ${y}V${y + 15}Q${x + i * step} ${y + 24} ${x + i * step + 9} ${y + 21}`} stroke="#c3d2d4" strokeWidth={6} strokeLinecap="round" fill="none" />
      ))}
    </g>
  )
}
