import type { ReactNode } from 'react'
import { clamp, mix } from '../engine/timeline'
import { color } from './palette'

/** Charts in the style of the shop: axes, dots, lines, and the paper they are drawn on. */

/** Where a chart sits in the picture, and which numbers fit in it. */
export interface ChartArea {
  x: number
  y: number
  width: number
  height: number
  maxX: number
  maxY: number
  minX?: number
  minY?: number
}

export const chartX = (a: ChartArea, value: number) => a.x + ((value - (a.minX ?? 0)) / (a.maxX - (a.minX ?? 0))) * a.width
export const chartY = (a: ChartArea, value: number) => a.y + a.height - ((value - (a.minY ?? 0)) / (a.maxY - (a.minY ?? 0))) * a.height

/** A sheet of paper on a wooden easel. Children are drawn from its top left corner. */
export function Easel({ x, y = 14, width, height = 312, children }: { x: number; y?: number; width: number; height?: number; children?: ReactNode }) {
  return (
    <g>
      <path d={`M${x + 60} ${y + height - 20}L${x + 34} 362M${x + width - 60} ${y + height - 20}L${x + width - 34} 362`} stroke={color.woodDark} strokeWidth={11} strokeLinecap="round" />
      <rect x={x - 8} y={y - 6} width={width + 16} height={height + 14} rx={6} fill={color.wood} />
      <rect x={x} y={y} width={width} height={height} rx={3} fill="#fffdf6" />
      <rect x={x - 14} y={y + height + 2} width={width + 28} height={11} rx={4} fill={color.woodDark} />
      <g transform={`translate(${x} ${y})`}>{children}</g>
    </g>
  )
}

/** Two axes with numbers. The names stand at their ends, so that long words fit. */
export function ChartAxes({ area, xTicks = [], yTicks = [], xLabel, yLabel, size = 21, opacity = 1 }: {
  area: ChartArea; xTicks?: number[]; yTicks?: number[]; xLabel?: string; yLabel?: string; size?: number; opacity?: number
}) {
  const { x, y, width, height } = area
  const floor = y + height
  return (
    <g opacity={opacity} fontSize={size} fill={color.inkSoft}>
      {yTicks.map((tick) => (
        <g key={tick}>
          <path d={`M${x} ${chartY(area, tick)}H${x + width}`} stroke="#e3ebe8" strokeWidth={2} />
          <text x={x - 10} y={chartY(area, tick) + size * 0.35} textAnchor="end">{tick}</text>
        </g>
      ))}
      {xTicks.map((tick) => (
        <g key={tick}>
          <path d={`M${chartX(area, tick)} ${floor}v7`} stroke={color.ink} strokeWidth={3} />
          <text x={chartX(area, tick)} y={floor + size + 6} textAnchor="middle">{tick}</text>
        </g>
      ))}
      <path d={`M${x} ${y - 6}V${floor}H${x + width + 6}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <g fontWeight={700} fill={color.ink}>
        {yLabel && <text x={x - 6} y={y - 16}>{yLabel}</text>}
        {xLabel && <text x={x + width} y={floor + (xTicks.length ? size * 2 + 9 : size + 8)} textAnchor="end">{xLabel}</text>}
      </g>
    </g>
  )
}

/** One dot. It can carry a short text, a ring, or be an empty outline for "not real, only hoped for". */
export function ChartDot({ area, at, r = 9, fill = color.sauce, text, ring = 0, hollow = false, opacity = 1 }: {
  area: ChartArea; at: readonly [number, number]; r?: number; fill?: string; text?: string; ring?: number; hollow?: boolean; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${chartX(area, at[0])} ${chartY(area, at[1])}) scale(${0.4 + opacity * 0.6})`} opacity={opacity}>
      {ring > 0 && <circle r={r + 8} fill="none" stroke={color.ink} strokeWidth={4} opacity={ring} />}
      <circle r={r} fill={hollow ? '#fffdf6' : fill} stroke={hollow ? color.inkSoft : '#fffdf6'} strokeWidth={hollow ? 3 : 2} strokeDasharray={hollow ? '5 4' : undefined} />
      {text && <text y={r * 0.42} fontSize={20} fontWeight={750} textAnchor="middle" fill={hollow ? color.ink : '#fff'}>{text}</text>}
    </g>
  )
}

/** A straight line, y = start + slope * x, drawn between two x values. `grow` goes from 0 to 1. */
export function ChartLine({ area, start, slope, from, to, grow = 1, stroke = color.counter, width = 6, dashed = false, opacity = 1 }: {
  area: ChartArea; start: number; slope: number; from: number; to: number; grow?: number; stroke?: string; width?: number; dashed?: boolean; opacity?: number
}) {
  if (opacity <= 0 || grow <= 0) return null
  const end = mix(from, to, clamp(grow))
  return (
    <path
      d={`M${chartX(area, from)} ${chartY(area, start + slope * from)}L${chartX(area, end)} ${chartY(area, start + slope * end)}`}
      stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '12 11' : undefined} opacity={opacity}
    />
  )
}

/** How far a line misses a dot, straight up or down. */
export function ChartMiss({ area, at, line, grow = 1, stroke = color.sauce, width = 6 }: {
  area: ChartArea; at: readonly [number, number]; line: number; grow?: number; stroke?: string; width?: number
}) {
  if (grow <= 0) return null
  const x = chartX(area, at[0])
  return <path d={`M${x} ${chartY(area, at[1])}V${chartY(area, mix(at[1], line, clamp(grow)))}`} stroke={stroke} strokeWidth={width} strokeLinecap="round" />
}

/** A line of numbers with one dot for every value. Equal values are stacked. `y` is the line. */
export function DotRow({ x, y, width, max, values, ticks, r = 8, shown = values.length, fill = color.sauce }: {
  x: number; y: number; width: number; max: number; values: readonly number[]; ticks: readonly number[]; r?: number; shown?: number; fill?: string
}) {
  const at = (value: number) => x + (value / max) * width
  return (
    <g>
      <path d={`M${x} ${y}H${x + width}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
      {ticks.map((tick) => (
        <g key={tick}>
          <path d={`M${at(tick)} ${y}v7`} stroke={color.ink} strokeWidth={3} />
          <text x={at(tick)} y={y + 28} fontSize={21} textAnchor="middle" fill={color.inkSoft}>{tick}</text>
        </g>
      ))}
      {values.map((value, i) => {
        const below = values.slice(0, i).filter((other) => other === value).length
        return <circle key={i} cx={at(value)} cy={y - r - 4 - below * (r * 2 + 1)} r={r} fill={fill} opacity={clamp(shown - i)} />
      })}
    </g>
  )
}

/** A thermometer. `y` is its bottom, `degrees` goes from 0 to 35. */
export function Thermometer({ x, y, degrees, height = 130 }: { x: number; y: number; degrees: number; height?: number }) {
  const warm = degrees >= 18
  const top = mix(-34, -height + 14, clamp(degrees / 35))
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-11-30V${-height + 11}a11 11 0 0 1 22 0V-30a19 19 0 1 1-22 0Z`} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
      <circle cy={-15} r={13} fill={warm ? color.sauce : '#4b8fc4'} />
      <path d={`M0-18V${top}`} stroke={warm ? color.sauce : '#4b8fc4'} strokeWidth={9} strokeLinecap="round" />
      <path d={`M11${-height + 26}h9M11${-height + 46}h9M11${-height + 66}h9`} stroke={color.ink} strokeWidth={3} />
    </g>
  )
}
