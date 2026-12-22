import type { ReactNode } from 'react'
import { clamp } from '../engine/timeline'
import { STAGE } from './Kitchen'
import { textUnits } from './measure'
import { color, orderColor } from './palette'

/** The panel under the shop. It shows the same story the way a computer sees it. */
export const BOARD = { left: 170, minute: 31, axis: 522 }
export const minuteX = (minute: number) => BOARD.left + minute * BOARD.minute

export function Board({ opacity = 1, children }: { opacity?: number; children?: ReactNode }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <rect y={STAGE.shop} width={STAGE.width} height={STAGE.height - STAGE.shop} fill="#fbfdfc" />
      <rect y={STAGE.shop} width={STAGE.width} height={4} fill={color.ink} />
      {children}
    </g>
  )
}

export function RowLabel({ x = 28, y, children }: { x?: number; y: number; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={25} fontWeight={650} fill={color.ink}>
      {children}
    </text>
  )
}

/** The empty lane a bar runs in. */
export function Track({ y, height, x = BOARD.left, width = 24 * BOARD.minute }: { y: number; height: number; x?: number; width?: number }) {
  return <rect x={x} y={y} width={width} height={height} rx={6} fill={color.track} />
}

export function Axis({ marks = [0, 6, 12, 18, 24], unit }: { marks?: number[]; unit: string }) {
  return (
    <g fontSize={21} fill={color.inkSoft} textAnchor="middle">
      {marks.map((mark) => (
        <g key={mark}>
          <path d={`M${minuteX(mark)} ${STAGE.shop + 16}V${BOARD.axis - 20}`} stroke="#d5e2de" strokeWidth={2} />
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
  fill?: string
  label?: string
  /** Hollow bars mean "nothing happening here, just waiting". */
  hollow?: boolean
}

export function Bar({ from, to, now, y, height, order = 0, fill, label, hollow = false }: BarProps) {
  const end = clamp(now, from, to)
  if (end <= from) return null
  const width = Math.max(0, (end - from) * BOARD.minute - 2)
  const x = minuteX(from) + 1
  const fits = label !== undefined && width > textUnits(label) * 21 + 8
  return (
    <g>
      <rect
        x={x} y={y} width={width} height={height} rx={6}
        fill={hollow ? '#fbfdfc' : (fill ?? orderColor[order] ?? color.inkSoft)}
        stroke={hollow ? color.muted : 'none'}
        strokeWidth={2}
        strokeDasharray={hollow ? '5 5' : undefined}
      />
      {!hollow && width > 12 && <rect x={x + 5} y={y + 3} width={width - 10} height={3} rx={1.5} fill="#fff" opacity={0.35} />}
      {fits && (
        <text x={x + width / 2} y={y + height / 2 + 7} fontSize={20} fontWeight={650} textAnchor="middle" fill={hollow ? color.inkSoft : color.paper}>
          {label}
        </text>
      )}
    </g>
  )
}

export function Now({ minute }: { minute: number }) {
  return (
    <g>
      <path d={`M${minuteX(minute)} ${STAGE.shop + 14}V${BOARD.axis - 18}`} stroke={color.ink} strokeWidth={3} />
      <circle cx={minuteX(minute)} cy={STAGE.shop + 14} r={6} fill={color.ink} />
    </g>
  )
}
