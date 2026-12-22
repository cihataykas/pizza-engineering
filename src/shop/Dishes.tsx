import type { ReactNode } from 'react'
import { COUNTER_Y, STAGE } from './Kitchen'
import { color } from './palette'

const PLATE = 5.6
const PER_STACK = 15

/** Dirty plates in stacks of fifteen. A part of a plate drops in from above. */
export function DirtyPile({ x, y, count, gap = 56 }: { x: number; y: number; count: number; gap?: number }) {
  return (
    <g>
      {Array.from({ length: Math.ceil(Math.max(0, count)) }, (_, i) => {
        const stack = Math.floor(i / PER_STACK)
        const level = i % PER_STACK
        const landed = Math.min(1, count - i)
        const lean = Math.sin(i * 2.4) * 2.5 + Math.sin(stack * 1.9 + 1) * level * 0.5
        return (
          <g key={i} transform={`translate(${x + stack * gap + lean} ${y - level * PLATE - (1 - landed) * 40})`} opacity={landed}>
            <ellipse cy={2.4} rx={25} ry={6} fill="#9fb3ad" />
            <ellipse rx={25} ry={6} fill="#f7faf9" stroke="#c4d3ce" strokeWidth={1.2} />
            <ellipse cx={(i % 3) * 5 - 5} cy={0.6} rx={12} ry={2.8} fill={i % 2 ? '#d96a4f' : '#e6b04c'} opacity={0.75} />
            {i % 4 === 1 && <path d="M14 3q3 5 1 8" stroke="#d96a4f" strokeWidth={3} strokeLinecap="round" fill="none" />}
          </g>
        )
      })}
    </g>
  )
}

/** A clean plate, seen from the same low angle as the pizzas. */
export function CleanPlate({ x, y, size = 25 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 25})`}>
      <ellipse cy={2.4} rx={25} ry={6} fill="#9fb3ad" />
      <ellipse rx={25} ry={6} fill="#fff" stroke="#c4d3ce" strokeWidth={1.2} />
      <ellipse rx={15} ry={3.2} fill="#e8f0ee" />
    </g>
  )
}

/** A steel sink in the counter. Children stand inside it. `water` runs from 0 to 1. */
export function Sink({ x, width, time, water = 0, children }: {
  x: number; width: number; time: number; water?: number; children?: ReactNode
}) {
  const top = COUNTER_Y - 7
  const tap = x + width - 26
  return (
    <g>
      <path d={`M${tap} ${top}V${top - 74}Q${tap} ${top - 98} ${tap - 24} ${top - 98}T${tap - 48} ${top - 78}V${top - 66}`} stroke="#8fa3a8" strokeWidth={11} strokeLinecap="round" fill="none" />
      <path d={`M${tap - 2} ${top}V${top - 74}Q${tap - 2} ${top - 95} ${tap - 24} ${top - 95}`} stroke="#dfe9ea" strokeWidth={3} strokeLinecap="round" fill="none" />
      <rect x={tap - 5} y={top - 40} width={26} height={8} rx={4} fill={color.sauce} />
      {water > 0 && <path d={`M${tap - 48} ${top - 60}V${top + 4}`} stroke="#9fd3e6" strokeWidth={7 + Math.sin(time * 20)} opacity={water * 0.85} />}
      {children}
      <rect x={x} y={top} width={width} height={STAGE.shop - top} fill="#7f9399" />
      <rect x={x + 8} y={top + 16} width={width - 16} height={STAGE.shop - top - 26} rx={8} fill="#b9c8cb" />
      <rect x={x + 8} y={top + 16} width={width - 16} height={26} rx={8} fill="#fff" opacity={0.25} />
      <rect x={x - 6} y={top - 2} width={width + 12} height={16} rx={6} fill="#e3ecec" />
      {water > 0 && [0, 1, 2, 3, 4, 5, 6].map((i) => (
        <circle key={i} cx={x + 24 + ((i * 47) % (width - 60))} cy={top - 4 - Math.abs(Math.sin(time * 1.6 + i * 1.3)) * 7} r={7 + (i % 3) * 3} fill="#fff" stroke="#bfe0ea" strokeWidth={1.5} opacity={water * 0.9} />
      ))}
    </g>
  )
}

/** A pot of sauce. `sour` turns it from red to a tired green. */
export function SaucePot({ x, y, sour = 0, opacity = 1 }: { x: number; y: number; sour?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d="M-40-34H-52M40-34H52" stroke="#5d7076" strokeWidth={8} strokeLinecap="round" />
      <path d="M-38-44H38V-8Q38 0 28 0H-28Q-38 0-38-8Z" fill="#8fa3a8" />
      <path d="M-30-36V-10" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.4} />
      <ellipse cy={-44} rx={38} ry={10} fill="#c9d7d2" />
      <ellipse cy={-43} rx={32} ry={7.4} fill={color.sauce} />
      <ellipse cy={-43} rx={32} ry={7.4} fill="#8c8a3a" opacity={sour} />
      <ellipse cx={-9} cy={-45} rx={9} ry={2} fill="#fff" opacity={0.3} />
    </g>
  )
}

/** A bowl with dough or cheese in it. */
export function Bowl({ x, y, filling }: { x: number; y: number; filling: 'dough' | 'cheese' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {filling === 'dough'
        ? <path d="M-33-30Q-30-58 0-58T33-30Z" fill={color.dough} />
        : <path d="M-34-30L-26-42L-18-37L-10-50L-2-43L8-54L15-42L24-45L34-30Z" fill={color.cheese} />}
      {filling === 'dough' && <path d="M-20-42Q-12-52 2-52" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.5} fill="none" />}
      <path d="M-41-32H41Q38 0 16 0H-16Q-38 0-41-32Z" fill="#2f6f94" />
      <path d="M-34-25Q-31-9-18-5" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.35} fill="none" />
      <rect x={-43} y={-35} width={86} height={7} rx={3.5} fill="#5b97b8" />
    </g>
  )
}

/** A tasting spoon. `x`, `y` is the tip, the handle points down and to the right. */
export function Spoon({ x, y, fill, turn = 0 }: { x: number; y: number; fill: string; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d="M14 8L56 38" stroke="#7f9399" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={8} cy={4} rx={13} ry={8} transform="rotate(35 8 4)" fill="#c9d7d2" stroke="#7f9399" strokeWidth={2} />
      <ellipse cx={8} cy={3} rx={9} ry={5} transform="rotate(35 8 3)" fill={fill} />
    </g>
  )
}
