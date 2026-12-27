import type { ReactNode } from 'react'
import { clamp } from '../engine/timeline'
import { Word } from './GeometryParts'
import { COUNTER_Y, STAGE } from './Kitchen'
import { Mark, Node } from './Labels'
import { color } from './palette'
import { Bench } from './Station'
import { WoodSign } from './StructureParts'

/** For the JavaScript episodes and the later Frontend ones: sticky notes, counters with a name, comparisons on the board. */

/** The same people everywhere: who is who, as numbers for `look`. */
export const ADA = 2
export const LEO = 0
export const MIA = 1
export const STRANGER = 5

/** A yellow note that sticks to things. `x` is its middle, `y` its top. */
export function Sticky({ x, y, text, width = 104, height = 84, size = 24, turn = 0, tone = '#ffe27a', opacity = 1, children }: {
  x: number; y: number; text?: string; width?: number; height?: number; size?: number; turn?: number; tone?: string; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const lines = text?.split('\n') ?? []
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      <rect x={-width / 2 + 4} y={5} width={width} height={height} rx={3} fill="#0d231e" opacity={0.2} />
      <path d={`M${-width / 2} 0H${width / 2}V${height - 16}L${width / 2 - 16} ${height}H${-width / 2}Z`} fill={tone} />
      <path d={`M${width / 2} ${height - 16}H${width / 2 - 16}V${height}Z`} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} width={width} height={12} fill="#0d231e" opacity={0.07} />
      {lines.map((line, i) => <Word key={i} x={0} y={height / 2 + 6 + (i - (lines.length - 1) / 2) * size * 1.2 + size * 0.35} anchor="middle" text={line} size={size} room={width - 12} weight={700} />)}
      {children}
    </g>
  )
}

/** The big recipe card. `x` is its middle, `y` its top. */
export function BigCard({ x, y, text, width = 122, height = 92, size = 26, turn = 0, opacity = 1, children }: {
  x: number; y: number; text?: string; width?: number; height?: number; size?: number; turn?: number; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      <rect x={-width / 2 + 4} y={5} width={width} height={height} rx={9} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} width={width} height={height} rx={9} fill="#fffdf6" stroke="#2f5f9e" strokeWidth={5} />
      <path d={`M${-width / 2 + 14} 19H${width / 2 - 14}M${-width / 2 + 14} ${height - 16}H${width / 2 - 34}`} stroke="#b9cbe6" strokeWidth={6} strokeLinecap="round" />
      {text && <Word x={0} y={height / 2 + size * 0.38} anchor="middle" text={text} size={size} room={width - 18} weight={750} />}
      {children}
    </g>
  )
}

/** A small brick oven that stands on a counter. `y` is the surface. */
export function MiniOven({ x, y = COUNTER_Y - 7, time, size = 1, heat = 1, opacity = 1 }: { x: number; y?: number; time: number; size?: number; heat?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <rect x={-9} y={-104} width={22} height={36} fill={color.brickDark} />
      <path d="M-50 0V-36Q-50-82 0-82T50-36V0Z" fill={color.brick} />
      <path d="M-50-20H-34M34-20H50M-46-52H-32M32-52H46M-8-82V-70" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
      <path d="M-30 0V-26Q-30-54 0-54T30-26V0Z" fill={color.soot} />
      {heat > 0 && <path d={`M-20 0Q-24-18-10-26Q-9-16-3-18Q-2-34 ${7 + Math.sin(time * 9) * 3}-40Q9-24 17-20Q25-12 19 0Z`} fill={color.fire} opacity={heat} />}
    </g>
  )
}

/** A counter that belongs to somebody. With `drawn` under 1 there is only its place on the floor. */
export function NamedCounter({ x, width = 230, name, tone, drawn = 1, sign = 1 }: { x: number; width?: number; name: string; tone?: string; drawn?: number; sign?: number }) {
  return (
    <g>
      {drawn < 1 && <rect x={x - width / 2} y={COUNTER_Y - 6} width={width} height={STAGE.shop - COUNTER_Y} rx={8} fill="#fff" fillOpacity={0.35} stroke={color.ink} strokeWidth={4} strokeDasharray="12 10" opacity={1 - drawn} />}
      {drawn > 0 && <g opacity={drawn}><Bench x={x - width / 2} width={width} tone={tone} /></g>}
      <WoodSign x={x} y={318} text={name} width={Math.min(130, width - 30)} height={44} size={27} opacity={drawn * sign} />
    </g>
  )
}

/** Two things side by side. `shown` counts the rows that are there; text stands in a cell instead of a mark. */
export function Compare({ head, rows, shown = rows.length, headShown = 1, y = 377, columns = [500, 790], tones = ['#dfe9fb', '#fff0bd'], labelRoom = 300 }: {
  head: readonly [string, string]; rows: readonly { name: string; cells: readonly [boolean | string, boolean | string] }[]
  shown?: number; headShown?: number; y?: number; columns?: readonly [number, number]; tones?: readonly [string, string]; labelRoom?: number
}) {
  const row = rows.length > 2 ? 37 : 46
  return (
    <g opacity={headShown}>
      {head.map((text, i) => (
        <g key={i}>
          <rect x={columns[i]! - 132} y={y} width={264} height={40 + rows.length * row} rx={10} fill={tones[i]} />
          <Word x={columns[i]!} y={y + 29} anchor="middle" text={text} size={26} room={248} weight={750} />
        </g>
      ))}
      {rows.map(({ name, cells }, r) => {
        const there = clamp(shown - r)
        const middle = y + 40 + (r + 0.5) * row
        return there > 0 && (
          <g key={r} opacity={there}>
            <path d={`M34 ${middle - row / 2}H926`} stroke="#fff" strokeWidth={3} />
            <Word x={40} y={middle + 9} text={name} size={26} room={labelRoom} weight={700} />
            {cells.map((cell, i) => typeof cell === 'boolean'
              ? <Mark key={i} x={columns[i]!} y={middle} ok={cell} r={15} />
              : <Word key={i} x={columns[i]!} y={middle + 9} anchor="middle" text={cell} size={25} room={248} weight={650} />)}
          </g>
        )
      })}
    </g>
  )
}

/** Cards in a row on the board. The body of a card is drawn around 0, 0. `shown` says how much of card `i` is there. */
export function Cards({ items, shown = () => 1, y = 384, height = 142, lit }: {
  items: readonly { title: string; text?: string; body?: ReactNode; fill?: string }[]
  shown?: (i: number) => number; y?: number; height?: number; lit?: number
}) {
  const step = 908 / items.length
  const width = step - 16
  return (
    <g>
      {items.map(({ title, text, body, fill = color.track }, i) => {
        const there = shown(i)
        return there > 0 && (
          <g key={i} transform={`translate(${26 + step * (i + 0.5)} ${y + (1 - there) * 14})`} opacity={there}>
            <rect x={-width / 2} width={width} height={height} rx={12} fill={fill} stroke={i === lit ? color.cheese : 'none'} strokeWidth={6} />
            <Word x={0} y={31} anchor="middle" text={title} size={26} room={width - 18} weight={750} />
            {body && <g transform={`translate(0 ${text ? height / 2 + 3 : height / 2 + 18})`}>{body}</g>}
            {text && <Word x={0} y={height - 14} anchor="middle" text={text} size={23} room={width - 16} fill={color.inkSoft} />}
          </g>
        )
      })}
    </g>
  )
}

/** Something that leads to something else, on the board. */
export function Leads({ y, from, to, x = [250, 700], width = [340, 380], ok, opacity = 1, size = 28, height = 54, icon }: {
  y: number; from: string; to: string; x?: readonly [number, number]; width?: readonly [number, number]; ok?: boolean; opacity?: number; size?: number; height?: number; icon?: ReactNode
}) {
  if (opacity <= 0) return null
  const [a, b] = [x[0] + width[0] / 2 + 14, x[1] - width[1] / 2 - 14]
  return (
    <g opacity={opacity}>
      {icon && <g transform={`translate(${x[0] - width[0] / 2 - 38} ${y})`}>{icon}</g>}
      <Node x={x[0]} y={y} width={width[0]} height={height} size={size} text={from} fill="#dfe9fb" />
      <path d={`M${a} ${y}H${b}M${b - 11} ${y - 9}L${b} ${y}L${b - 11} ${y + 9}`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Node x={x[1]} y={y} width={width[1]} height={height} size={size} text={to} fill={ok === undefined ? '#fff3cf' : ok ? '#dcefe4' : '#fbe3de'} />
      {ok !== undefined && <Mark x={x[1] + width[1] / 2} y={y - height / 2 + 4} ok={ok} r={17} />}
    </g>
  )
}

/** Who works when: a lane with blocks that fill up while time goes by. */
export function Lane({ y, name, blocks, now, x = 200, width = 730, height = 46, room = 160 }: {
  y: number; name: string; blocks: readonly { from: number; to: number; text?: string; tone?: string; wait?: boolean }[]
  /** From 0 to 1, like the blocks. */
  now: number; x?: number; width?: number; height?: number; room?: number
}) {
  return (
    <g>
      <Word x={28} y={y + height / 2 + 9} text={name} size={25} room={room} weight={700} />
      <rect x={x} y={y} width={width} height={height} rx={7} fill={color.track} />
      {blocks.map(({ from, to, text, tone = color.counter, wait }, i) => {
        const w = (Math.min(now, to) - from) * width
        if (w <= 0) return null
        return (
          <g key={i} transform={`translate(${x + from * width} ${y})`}>
            <rect x={1.5} y={wait ? 2 : 0} width={Math.max(2, w - 3)} height={wait ? height - 4 : height} rx={7} fill={wait ? '#fff' : tone} stroke={wait ? color.muted : 'none'} strokeWidth={2.5} strokeDasharray="6 5" />
            {text && now >= Math.min(to, from + (to - from) * 0.75) && <Word x={((to - from) * width) / 2} y={height / 2 + 8} anchor="middle" text={text} size={23} room={(to - from) * width - 12} weight={700} fill={wait ? color.inkSoft : '#fff'} />}
          </g>
        )
      })}
    </g>
  )
}
