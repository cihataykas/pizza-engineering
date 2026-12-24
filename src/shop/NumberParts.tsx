import type { ReactNode } from 'react'
import type { Lang } from '../engine/language'
import { clamp } from '../engine/timeline'
import { type ChartArea, chartX, chartY } from './Charts'
import { STAGE } from './Kitchen'
import { Mark } from './Labels'
import { fitSize, textWidth } from './measure'
import { color } from './palette'
import { Person } from './People'
import { PlainWall } from './Station'

/** Things to count, weigh and compare with, and the room of the engineer. */

/** Turkish and its neighbors write 0,1. The others write 0.1. */
const comma: readonly Lang[] = ['tr', 'de', 'es', 'fr', 'pt']
export const decimalText = (text: string, lang: Lang) => (comma.includes(lang) ? text.replaceAll('.', ',') : text)

/* ---------- The room of the engineer ---------- */

/** The top of the desk. Screens and phones stand on it. */
export const DESK_Y = 306
const ENGINEER = 5

/** The same person at the same desk, wherever we look at real software. `person` is where the engineer stands. */
export function Workroom({ time, person, facing = 1, arms = 'down', mood = 0.7, desk = [250, 690], tint = '#b9cdf0', children }: {
  time: number; person?: number; facing?: number; arms?: 'down' | 'hold' | 'wave' | 'point'; mood?: number
  /** Left edge and width. */
  desk?: readonly [number, number]; tint?: string; children?: ReactNode
}) {
  const [x, width] = desk
  return (
    <g>
      <PlainWall tint={tint} />
      <path d={`M${x + 34} ${DESK_Y + 10}V360M${x + width - 34} ${DESK_Y + 10}V360`} stroke="#5d7378" strokeWidth={14} strokeLinecap="round" />
      <rect x={x + 70} y={DESK_Y + 10} width={width - 140} height={26} fill="#0d231e" opacity={0.18} />
      <rect x={x} y={DESK_Y} width={width} height={15} rx={5} fill="#e9d3ae" />
      <rect x={x} y={DESK_Y + 10} width={width} height={6} rx={3} fill="#b58a55" />
      {person !== undefined && <Person x={person} y={362} look={ENGINEER} time={time} facing={facing} arms={arms} mood={mood} />}
      {children}
    </g>
  )
}

/** One server with its little lights. `x`, `y` is its top left corner. */
export function ServerBox({ x, y, width = 180, height = 56, text, time, busy = 0, lit = 0, tone = '#33474b', opacity = 1 }: {
  x: number; y: number; width?: number; height?: number; text?: string; time: number; busy?: number; lit?: number; tone?: string; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {lit > 0 && <rect x={-7} y={-7} width={width + 14} height={height + 14} rx={12} fill={color.cheese} opacity={lit} />}
      <rect width={width} height={height} rx={7} fill={tone} />
      <rect width={width} height={6} rx={3} fill="#fff" opacity={0.2} />
      {[0, 1, 2].map((i) => <circle key={i} cx={width - 18 - i * 17} cy={height / 2} r={5} fill={i === 0 ? '#7be0a0' : '#ffd66b'} opacity={i === 0 ? 1 : busy > 0 ? 0.4 + 0.6 * Math.max(0, Math.sin(time * 11 + i * 2 + x + y)) : 0.35} />)}
      {text && <text x={14} y={height / 2 + 9} fontSize={fitSize(text, 25, width - 82)} fontWeight={700} fill="#fff">{text}</text>}
    </g>
  )
}

/** A cable. */
export function Wire({ d, tone = '#5d7378', width = 6, opacity = 1 }: { d: string; tone?: string; width?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return <path d={d} stroke={tone} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={opacity} />
}

/* ---------- Words and formulas ---------- */

export interface Piece { text: string; tone?: string; up?: boolean; down?: boolean }
/** A formula in one line, always from left to right. Pieces can stand higher (2¹⁰) or lower (log₂) and have their own color. */
export function Formula({ x, y, size = 40, pieces, opacity = 1, anchor = 'middle' }: {
  x: number; y: number; size?: number; pieces: readonly Piece[]; opacity?: number; anchor?: 'start' | 'middle' | 'end'
}) {
  if (opacity <= 0) return null
  const rise = (piece?: Piece) => (piece?.up ? -size * 0.4 : piece?.down ? size * 0.16 : 0)
  return (
    <text x={x} y={y} direction="ltr" fontSize={size} fontWeight={750} textAnchor={anchor} fill={color.ink} opacity={opacity} style={{ whiteSpace: 'pre' }}>
      {pieces.map((piece, i) => (
        <tspan key={i} dy={rise(piece) - rise(pieces[i - 1])} fontSize={piece.up || piece.down ? size * 0.62 : size} fill={piece.tone}>{piece.text}</tspan>
      ))}
    </text>
  )
}

/** A word with a soft box behind it, that fits its text. `x`, `y` is its middle. */
export function Chip({ x, y, text, size = 24, fill = '#fffdf6', ink = color.ink, stroke, width, opacity = 1 }: {
  x: number; y: number; text: string; size?: number; fill?: string; ink?: string; stroke?: string; width?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const w = width ?? textWidth(text, size) + size
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.6} rx={size * 0.4} fill={fill} stroke={stroke} strokeWidth={stroke ? 3 : 0} />
      <text y={size * 0.35} fontSize={fitSize(text, size, w - 10)} fontWeight={700} textAnchor="middle" fill={ink}>{text}</text>
    </g>
  )
}

/* ---------- Lamps that are only on or off ---------- */

export const bitsOf = (n: number, count: number) => Array.from({ length: count }, (_, i) => (n >> (count - 1 - i)) & 1)
export const worthOf = (count: number) => Array.from({ length: count }, (_, i) => 2 ** (count - 1 - i))

/** A wooden board with lamps. Under each lamp hangs what it is worth. `x` is the middle, `y` the top. */
export function LampBoard({ x, y, n, count = 5, step = 96, worth = 1, digits = 0, grow = 1, r = 27 }: {
  x: number; y: number
  /** The number that the lamps show now. */
  n: number; count?: number; step?: number
  /** Shows the signs with the numbers, from 0 to 1 for each lamp. */
  worth?: number | ((i: number) => number)
  /** Turns the signs into 1 and 0. */
  digits?: number; grow?: number; r?: number
}) {
  const bits = bitsOf(n, count)
  const signs = worthOf(count)
  const width = count * step + 16
  return (
    <g transform={`translate(${x} ${y})`} opacity={grow}>
      <rect x={-width / 2 + 4} y={5} width={width} height={r * 2 + 68} rx={12} fill="#0d231e" opacity={0.18} />
      <rect x={-width / 2} width={width} height={r * 2 + 68} rx={12} fill={color.woodDark} />
      <rect x={-width / 2 + 6} y={6} width={width - 12} height={r * 2 + 56} rx={8} fill={color.wood} />
      {bits.map((bit, i) => {
        const cx = (i - (count - 1) / 2) * step
        const seen = typeof worth === 'number' ? worth : worth(i)
        return (
          <g key={i} transform={`translate(${cx} ${r + 14})`}>
            {bit === 1 && <circle r={r * 2} fill="url(#lamp)" />}
            <circle r={r + 5} fill={color.ink} />
            <circle r={r} fill={bit ? '#ffe27a' : '#71808a'} stroke={bit ? '#f2a516' : '#46525a'} strokeWidth={3} />
            {bit
              ? <path d={`M${-r * 0.4} ${r * 0.3}L${-r * 0.2} ${-r * 0.3}L0 ${r * 0.3}L${r * 0.2} ${-r * 0.3}L${r * 0.4} ${r * 0.3}`} stroke="#c9780a" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" fill="none" />
              : <path d={`M${-r * 0.32} ${-r * 0.32}L${r * 0.32} ${r * 0.32}M${r * 0.32} ${-r * 0.32}L${-r * 0.32} ${r * 0.32}`} stroke="#46525a" strokeWidth={4} strokeLinecap="round" />}
            {seen > 0 && (
              <g opacity={seen}>
                <rect x={-Math.min(34, step * 0.44)} y={r + 9} width={Math.min(68, step * 0.88)} height={34} rx={6} fill={digits > 0.5 ? color.ink : '#fffdf6'} />
                <text y={r + 35} fontSize={digits > 0.5 ? 28 : 26} fontWeight={750} textAnchor="middle" fill={digits > 0.5 ? '#fff' : color.ink}>{digits > 0.5 ? bit : signs[i]}</text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

/** The same lamps on the board: a row of 1 and 0, with what each place is worth above it. `x` is the left edge. */
export function BitRow({ x, y, n, count, step = 58, size = 46, worth = false, seen = count, tone = '#ffe27a', edge = '#d9930d' }: {
  x: number; y: number; n: number; count: number; step?: number; size?: number; worth?: boolean; seen?: number; tone?: string; edge?: string
}) {
  const signs = worthOf(count)
  return (
    <g>
      {bitsOf(n, count).map((bit, i) => (
        <g key={i} transform={`translate(${x + i * step + size / 2} ${y})`} opacity={clamp(seen - i, 0, 1)}>
          {worth && <text y={-size / 2 - 9} fontSize={fitSize(`${signs[i]}`, 21, step)} fontWeight={700} textAnchor="middle" fill={bit ? color.ink : color.inkSoft}>{signs[i]}</text>}
          <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={6} fill={bit ? tone : '#dbe3e1'} stroke={bit ? edge : '#a9bab5'} strokeWidth={3} />
          <text y={size * 0.25} fontSize={size * 0.68} fontWeight={750} textAnchor="middle" fill={bit ? color.ink : color.inkSoft}>{bit}</text>
        </g>
      ))}
    </g>
  )
}

/** A picture made of square dots. `at` gives the color of each dot. */
export function Pixels({ x, y, columns, rows, size, at, gap = 0 }: { x: number; y: number; columns: number; rows: number; size: number; at: (column: number, row: number) => string; gap?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges">
      {Array.from({ length: columns * rows }, (_, i) => {
        const [c, r] = [i % columns, Math.floor(i / columns)]
        return <rect key={i} x={c * size} y={r * size} width={size - gap + (gap ? 0 : 0.5)} height={size - gap + (gap ? 0 : 0.5)} fill={at(c, r)} />
      })}
    </g>
  )
}

export type Rgb = readonly [red: number, green: number, blue: number]
export const css = ([r, g, b]: Rgb) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`
/** A pizza from above, as a function: a place between -1 and 1 goes in, a color comes out. */
export function pizzaColor(px: number, py: number): Rgb {
  const far = Math.hypot(px, py)
  if (far > 0.96) return [111, 151, 181]
  if (far > 0.78) return [207, 143, 66]
  if (far > 0.68) return [216, 65, 47]
  for (const [cx, cy] of [[0.02, 0.02], [-0.4, -0.28], [0.36, -0.36], [0.42, 0.26], [-0.12, 0.46], [-0.02, -0.5], [-0.48, 0.2]] as const) if (Math.hypot(px - cx, py - cy) < 0.15) return [168, 42, 27]
  if (Math.hypot(px + 0.22, py + 0.02) < 0.09 || Math.hypot(px - 0.2, py - 0.5) < 0.09 || Math.hypot(px - 0.55, py + 0.06) < 0.09) return [43, 138, 87]
  return [255, 214, 107]
}
/** The color of one dot, when the pizza is `columns` dots wide. */
export const pizzaDot = (column: number, row: number, columns: number) => pizzaColor(((column + 0.5) / columns) * 2 - 1, ((row + 0.5) / columns) * 2 - 1)

/* ---------- Weighing ---------- */

/** A long number in even digits. Everything from `from` on is red. */
export function LongNumber({ x, y, text, from, size = 36, anchor = 'start', ink = color.ink, bad = color.sauce, opacity = 1 }: {
  x: number; y: number; text: string; from?: number; size?: number; anchor?: 'start' | 'middle' | 'end'; ink?: string; bad?: string; opacity?: number
}) {
  if (opacity <= 0) return null
  const cut = from ?? text.length
  return (
    <text className="code" x={x} y={y} direction="ltr" fontSize={size} fontWeight={700} textAnchor={anchor} fill={ink} opacity={opacity}>
      {text.slice(0, cut)}<tspan fill={bad}>{text.slice(cut)}</tspan>
    </text>
  )
}

/** A brass weight. `y` is what it stands on. Each one is a little smaller, but wide enough for its sign. */
export function BrassWeight({ x, y, text, width = 70, height = 56, opacity = 1 }: { x: number; y: number; text: string; width?: number; height?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const r = width / 2
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-7} y={-height - 13} width={14} height={16} rx={6} fill="#a8741a" />
      <rect x={-13} y={-height - 16} width={26} height={9} rx={4.5} fill="#d9a03a" />
      <path d={`M${-r + 6} ${-height}H${r - 6}L${r} -5Q${r} 0 ${r - 5} 0H${-r + 5}Q${-r} 0 ${-r} -5Z`} fill="#e3ad45" stroke="#a8741a" strokeWidth={2.5} strokeLinejoin="round" />
      <path d={`M${-r + 12} ${-height + 6}L${-r + 8} -8`} stroke="#fff0c0" strokeWidth={4} strokeLinecap="round" />
      <text y={-height / 2 + 9} fontSize={fitSize(text, 25, width - 9)} fontWeight={750} textAnchor="middle" fill="#4a2f06">{text}</text>
    </g>
  )
}

/** The old scale. `tilt` is in degrees: positive when the left side is heavier. The pans stay level. */
export function BeamScale({ x, y, tilt, arm = 200, floor = 330, left, right }: { x: number; y: number; tilt: number; arm?: number; floor?: number; left?: ReactNode; right?: ReactNode }) {
  const a = (-tilt * Math.PI) / 180
  const [dx, dy] = [Math.cos(a) * arm, Math.sin(a) * arm]
  const pan = (side: -1 | 1, children: ReactNode) => (
    <g transform={`translate(${x + side * dx} ${y + side * dy})`}>
      <path d="M0 0L-82 152M0 0L82 152" stroke="#c9a45a" strokeWidth={3.5} />
      {children && <g transform="translate(0 150)">{children}</g>}
      <path d="M-94 150H94Q84 176 40 178H-40Q-84 176-94 150Z" fill="#d9a03a" stroke="#a8741a" strokeWidth={2.5} strokeLinejoin="round" />
      <circle r={8} fill="#a8741a" />
    </g>
  )
  return (
    <g>
      <ellipse cx={x} cy={floor + 4} rx={100} ry={9} fill="url(#ground)" />
      <path d={`M${x - 9} ${y}H${x + 9}L${x + 14} ${floor - 16}H${x - 14}Z`} fill="#a8741a" />
      <path d={`M${x - 78} ${floor}Q${x - 70} ${floor - 22} ${x} ${floor - 24}T${x + 78} ${floor}Z`} fill="#c48b2c" />
      <path d={`M${x - dx} ${y - dy}L${x} ${y - 9}L${x + dx} ${y + dy}L${x} ${y + 9}Z`} fill="#e3ad45" stroke="#a8741a" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={x} cy={y} r={15} fill="#a8741a" />
      <circle cx={x} cy={y} r={7} fill="#ffe9b0" />
      {pan(-1, left)}
      {pan(1, right)}
    </g>
  )
}

/* ---------- Yes and no ---------- */

export interface Combo { cheese: boolean; mushroom: boolean; olive: boolean }
/** Every pizza that can be made of three things, each one there or not: eight. */
export const COMBOS: readonly Combo[] = Array.from({ length: 8 }, (_, i) => ({ cheese: i < 4, mushroom: i % 4 > 1, olive: i % 2 === 1 }))

const ring = (count: number, r: number, turn: number) => Array.from({ length: count }, (_, i) => [Math.cos(turn + (i / count) * Math.PI * 2) * r, Math.sin(turn + (i / count) * Math.PI * 2) * r] as const)
/** A pizza from above. One sees at once if there is cheese, mushrooms or olives on it. */
export function ComboPizza({ x, y, r = 40, cheese, mushroom, olive, opacity = 1 }: Combo & { x: number; y: number; r?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 40})`} opacity={opacity}>
      <circle cx={2} cy={4} r={41} fill="#0d231e" opacity={0.2} />
      <circle r={40} fill="#c9853a" />
      <circle r={36.5} fill="#e2a656" />
      <circle r={31} fill={color.sauce} />
      {!cheese && <path d="M-18-12Q-4-22 12-16M-20 8Q-4 0 14 8M-6 20Q4 14 16 19" stroke="#f07b68" strokeWidth={4} strokeLinecap="round" fill="none" />}
      {cheese && <path d="M0-28Q8-31 15-24Q25-22 25-12Q31-4 27 5Q28 16 18 20Q12 29 2 26Q-8 31-15 23Q-26 20-25 9Q-31-1-26-9Q-25-21-14-23Q-7-31 0-28Z" fill={color.cheese} />}
      {mushroom && ring(3, 16, -1.57).map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx} ${cy + 1})`}>
          <path d="M-11 0Q-10-11 0-11T11 0Q11 3 8 3H4V9Q4 11 0 11T-4 9V3H-8Q-11 3-11 0Z" fill="#fffaf0" stroke="#7d5a34" strokeWidth={2} />
          <path d="M-8 2H8" stroke="#b98d52" strokeWidth={2} />
        </g>
      ))}
      {olive && [...ring(3, 20, 1.57), [0, 0] as const].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={5.6} fill="#fff" stroke="#3a3048" strokeWidth={5} />)}
    </g>
  )
}

/** A table of yes and no. Every column is one thing, every row one question. `seen` is how many cells are filled, row by row. */
export function YesNo({ x = 250, y = 392, step = 86, head, rows, gap = 40, r = 15 }: {
  x?: number; y?: number; step?: number; gap?: number; r?: number
  head?: (column: number, x: number) => ReactNode
  rows: readonly { name: string; values: readonly boolean[]; seen?: number; strong?: boolean }[]
}) {
  const count = rows[0]?.values.length ?? 0
  return (
    <g>
      {Array.from({ length: count }, (_, i) => <g key={i} transform={`translate(0 ${y})`}>{head?.(i, x + i * step)}</g>)}
      {rows.map((row, k) => {
        const top = y + 44 + k * gap
        const seen = row.seen ?? count
        return (
          <g key={k}>
            {row.strong && <rect x={16} y={top - gap / 2 + 1} width={x + (count - 0.5) * step - 14} height={gap - 2} rx={8} fill="#fff2c4" opacity={clamp(seen)} />}
            <text x={28} y={top + 8} fontSize={fitSize(row.name, 24, x - step / 2 - 34)} fontWeight={row.strong ? 750 : 650} fill={color.ink} opacity={0.25 + 0.75 * clamp(seen + 0.4)}>{row.name}</text>
            {row.values.map((value, i) => <Mark key={i} x={x + i * step} y={top} r={r} ok={value} opacity={clamp(seen - i)} />)}
          </g>
        )
      })}
    </g>
  )
}

/** A wall seen from above with one gap for each question. Whoever may pass goes through a gap. */
export function GateWall({ x, gaps, height = STAGE.shop, tone = color.counter }: { x: number; gaps: readonly { y: number; open: number; sign: ReactNode }[]; height?: number; tone?: string }) {
  const half = 52
  const edges = [0, ...gaps.flatMap(({ y }) => [y - half, y + half]), height]
  return (
    <g>
      {edges.map((edge, i) => i % 2 === 0 && edges[i + 1]! > edge && (
        <g key={i}>
          <rect x={x - 11} y={edge + 5} width={28} height={edges[i + 1]! - edge} fill="#0d231e" opacity={0.18} />
          <rect x={x - 14} y={edge} width={28} height={edges[i + 1]! - edge} rx={4} fill={tone} />
          <rect x={x - 14} y={edge} width={7} height={edges[i + 1]! - edge} rx={3} fill="#fff" opacity={0.25} />
        </g>
      ))}
      {gaps.map(({ y, open, sign }, i) => (
        <g key={i}>
          <g transform={`translate(${x} ${y - half}) rotate(${-open * 78})`}>
            <rect x={-6} y={0} width={12} height={half * 2} rx={5} fill={color.cheese} stroke="#a8741a" strokeWidth={2} />
          </g>
          <circle cx={x} cy={y - half} r={9} fill="#a8741a" />
          {sign}
        </g>
      ))}
    </g>
  )
}

/* ---------- Functions and curves ---------- */

/** A lump of dough. Its size follows its weight. `y` is what it lies on. */
export function Dough({ x, y, grams, size = 1, opacity = 1 }: { x: number; y: number; grams: number; size?: number; opacity?: number }) {
  if (opacity <= 0 || grams <= 0) return null
  const k = Math.sqrt(grams / 1000) * size
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={opacity}>
      <path d="M-62 0Q-76-32-46-56Q-20-80 16-72Q58-66 64-32Q70-8 58 0Z" fill="#f0dcb0" />
      <path d="M-46-56Q-20-80 16-72Q40-68 52-54Q20-62-4-56T-52-34Q-56-46-46-56Z" fill="#fff3d3" />
      <path d="M-34-16Q-20-8-6-14M22-26Q34-20 42-28" stroke="#d2b67c" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** The machine with one rule. Things go in at the top left and come out at the right. `x` is its middle, `y` what it stands on. */
export function RuleMachine({ x, y, time, rule, busy = 0, tone = color.counter, extra }: { x: number; y: number; time: number; rule: readonly Piece[]; busy?: number; tone?: string; extra?: ReactNode }) {
  return (
    <g transform={`translate(${x + busy * Math.sin(time * 48) * 1.6} ${y})`}>
      <ellipse rx={126} ry={8} fill="url(#ground)" />
      <path d="M-104-176L-122-214H-34L-52-176Z" fill="#8aa0a4" />
      <rect x={-126} y={-220} width={96} height={11} rx={5} fill="#5d7378" />
      <path d="M100-70H148L160-22H100Z" fill="#8aa0a4" />
      <path d="M100-62H140L149-26H100Z" fill="#22312d" />
      <rect x={-114} y={-178} width={228} height={170} rx={15} fill={tone} />
      <rect x={-114} y={-178} width={228} height={11} rx={5} fill="#fff" opacity={0.25} />
      <rect x={-98} y={-8} width={40} height={8} fill={color.ink} /><rect x={58} y={-8} width={40} height={8} fill={color.ink} />
      <rect x={-96} y={-150} width={192} height={72} rx={10} fill="#fffdf6" stroke={color.ink} strokeWidth={3} />
      <Formula x={0} y={-101} size={36} pieces={rule} />
      {[-62, -22].map((cx, i) => (
        <g key={cx} transform={`translate(${cx} -42) rotate(${busy * time * (i ? -220 : 220)})`}>
          {[0, 45, 90, 135].map((a) => <rect key={a} x={-20} y={-4.5} width={40} height={9} rx={2} fill="#dfe8ea" transform={`rotate(${a})`} />)}
          <circle r={14} fill="#dfe8ea" /><circle r={6} fill={tone} />
        </g>
      ))}
      <circle cx={52} cy={-42} r={15} fill={color.ink} /><circle cx={52} cy={-42} r={10} fill={busy > 0 ? '#ffd66b' : '#7be0a0'} />
      {extra}
    </g>
  )
}

/** A card with a value that goes in or comes out. */
export function ValueCard({ x, y, text, size = 34, tone = color.cheese, ink = color.ink, opacity = 1 }: { x: number; y: number; text: string; size?: number; tone?: string; ink?: string; opacity?: number }) {
  if (opacity <= 0) return null
  const width = Math.max(size * 1.5, textWidth(text, size) + size * 0.8)
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2 + 3} y={-size * 0.72 + 4} width={width} height={size * 1.44} rx={size * 0.24} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} y={-size * 0.72} width={width} height={size * 1.44} rx={size * 0.24} fill={tone} stroke={color.ink} strokeWidth={3} />
      <text y={size * 0.35} fontSize={size} fontWeight={750} textAnchor="middle" fill={ink}>{text}</text>
    </g>
  )
}

/** Any curve in a chart, drawn from the function itself, up to `to`. */
export function Curve({ area, f, from = 0, to, step = 0.1, stroke = color.sauce, width = 6, dashed = false, opacity = 1 }: {
  area: ChartArea; f: (x: number) => number; from?: number; to: number; step?: number; stroke?: string; width?: number; dashed?: boolean; opacity?: number
}) {
  if (opacity <= 0 || to <= from) return null
  const count = Math.ceil((to - from) / step - 1e-9)
  const points = Array.from({ length: count + 1 }, (_, i) => Math.min(to, from + i * step)).map((v) => `${chartX(area, v).toFixed(1)} ${chartY(area, f(v)).toFixed(1)}`)
  return <path d={`M${points.join('L')}`} stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '12 11' : undefined} fill="none" opacity={opacity} />
}
