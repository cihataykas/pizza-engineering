import type { ReactNode } from 'react'
import { clamp } from '../engine/timeline'
import { STAGE } from './Kitchen'
import { color, orderColor } from './palette'

/** The chart under the shop. It shows the same minutes, drawn as bars. */
export const BOARD = { left: 170, minute: 31, axis: 522 }
export const minuteX = (minute: number) => BOARD.left + minute * BOARD.minute

export function Board({ opacity = 1, children }: { opacity?: number; children: ReactNode }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <rect y={STAGE.shop} width={STAGE.width} height={STAGE.height - STAGE.shop} fill={color.paper} />
      {children}
    </g>
  )
}

export function RowLabel({ y, children }: { y: number; children: ReactNode }) {
  return (
    <text x={28} y={y} fontSize={25} fontWeight={650} fill={color.ink}>
      {children}
    </text>
  )
}

export function Axis({ marks = [0, 6, 12, 18, 24], unit }: { marks?: number[]; unit: string }) {
  return (
    <g fontSize={21} fill={color.inkSoft} textAnchor="middle">
      {marks.map((mark) => (
        <g key={mark}>
          <path d={`M${minuteX(mark)} ${STAGE.shop + 14}V${BOARD.axis - 20}`} stroke="#dbe5e2" strokeWidth={2} />
          <text x={minuteX(mark)} y={BOARD.axis + 4}>
            {mark}
          </text>
        </g>
      ))}
      <text x={28} y={BOARD.axis + 4} textAnchor="start">
        {unit}
      </text>
    </g>
  )
}

interface BarProps {
  from: number
  to: number
  /** The bar only grows as far as this minute. */
  now: number
  y: number
  height: number
  order?: number
  label?: string
  /** Hollow bars mean "nothing happening here, just waiting". */
  hollow?: boolean
}

export function Bar({ from, to, now, y, height, order = 0, label, hollow = false }: BarProps) {
  const end = clamp(now, from, to)
  if (end <= from) return null
  const width = (end - from) * BOARD.minute - 2
  const fill = orderColor[order] ?? color.inkSoft
  const fits = label !== undefined && width > label.length * 12 + 10
  return (
    <g>
      <rect
        x={minuteX(from) + 1}
        y={y}
        width={Math.max(0, width)}
        height={height}
        rx={4}
        fill={hollow ? 'none' : fill}
        stroke={hollow ? '#9db2ac' : 'none'}
        strokeWidth={2}
        strokeDasharray={hollow ? '5 5' : undefined}
      />
      {fits && (
        <text
          x={minuteX(from) + width / 2 + 1}
          y={y + height / 2 + 7}
          fontSize={20}
          fontWeight={650}
          textAnchor="middle"
          fill={hollow ? color.inkSoft : color.paper}
        >
          {label}
        </text>
      )}
    </g>
  )
}

export function Now({ minute }: { minute: number }) {
  return <path d={`M${minuteX(minute)} ${STAGE.shop + 8}V${BOARD.axis - 16}`} stroke={color.ink} strokeWidth={3} />
}
