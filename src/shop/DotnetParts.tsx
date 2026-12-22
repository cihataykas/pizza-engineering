import type { ReactNode } from 'react'
import { COUNTER_Y, STAGE } from './Kitchen'
import { fitSize } from './measure'
import { color } from './palette'

/**
 * Drawings for the .NET episodes. The kitchen building with its team of cooks is
 * the runtime. Every cook of the team is a thread and has a number on the hat.
 */

const team = [
  { skin: '#f0c29c', hair: '#8a4a22', scarf: color.sauce },
  { skin: '#8f5e3f', hair: '#1d1d24', scarf: '#4b6cb0' },
  { skin: '#e2ac84', hair: '#3f2a22', scarf: '#d9930d' },
  { skin: '#6f4630', hair: '#17151a', scarf: '#8a5aa8' },
] as const

export type TeamPose = 'down' | 'hold' | 'point' | 'wave' | 'make'

/** A cook from the team, from head to feet. Behind a bench, use `y` = 312. `sit` puts the cook on a seat at `y` - 34. */
export function TeamCook({ x, y = 360, n, time, mood = 0.6, facing = 1, pose = 'down', walking = false, sit = 0, opacity = 1 }: {
  x: number; y?: number; n: 1 | 2 | 3 | 4; time: number; mood?: number; facing?: number; pose?: TeamPose; walking?: boolean; sit?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const l = team[n - 1]!
  const step = walking ? Math.sin(time * 11 + n) : 0
  const beat = Math.sin(time * 7 + n)
  const bob = (walking ? Math.abs(step) * -3 : Math.sin(time * 2.2 + n * 2)) + sit * 24
  const cheer = Math.max(0, mood)
  const upset = Math.max(0, -mood)
  const dx = facing * 3
  const eyes = (time + n * 1.7) % 4.3 < 0.13 ? 0.12 : 1
  const [lx, ly, rx, ry] = {
    down: [-34, -48 + step * 5, 34, -48 - step * 5],
    hold: [-26, -62, 26, -62],
    wave: [-34, -48, 44 + Math.sin(time * 9) * 6, -122],
    make: [-20 + beat * 7, -56 + beat * 3, 20 + beat * 7, -56 - beat * 3],
    point: facing > 0 ? [-34, -48, 58, -84] : [-58, -84, 34, -48],
  }[pose] as [number, number, number, number]
  const arm = (side: 1 | -1, hx: number, hy: number) => (
    <g>
      <path d={`M${side * 25} -88Q${side * 39} ${-88 + (hy + 88) * 0.6} ${hx} ${hy}`} fill="none" stroke="#c9d7d2" strokeWidth={16} strokeLinecap="round" />
      <path d={`M${side * 25} -89Q${side * 39} ${-89 + (hy + 88) * 0.6} ${hx} ${hy - 1}`} fill="none" stroke="#f4f8f7" strokeWidth={13} strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={7.5} fill={l.skin} />
    </g>
  )
  const leg = (side: 1 | -1) => (
    <g transform={`rotate(${side * step * 16} ${side * 11} -46)`}>
      <path d={`M${side * (11 + sit * 4)} ${-50 + sit * 24}V-8`} stroke="#33413d" strokeWidth={17 + sit * 3} />
      <path d={`M${side * 11 - 9 + side * sit * 4} -8h18q4 8 0 8h-18Z`} fill={color.ink} />
    </g>
  )
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse rx={40} ry={8} fill="url(#ground)" />
      {leg(-1)}
      {leg(1)}
      <g transform={`translate(0 ${bob})`}>
        <path d="M-30-44V-88Q-30-116 0-116T30-88V-44Q0-39-30-44Z" fill="#f7faf9" stroke="#c9d7d2" strokeWidth={1.5} />
        <path d="M0-116Q30-116 30-88V-44Q18-41 6-41Z" fill="url(#shade)" />
        <path d={`M-20-42V-88Q0-82 20-88V${-30 - sit * 6}Q0-26-20 ${-30 - sit * 6}Z`} fill={color.counter} />
        <path d="M-19-87L-12-110M19-87L12-110" stroke={color.counter} strokeWidth={4} />
        {arm(-1, lx, ly)}
        {arm(1, rx, ry)}
        <g transform="translate(0 -142)">
          <rect x={-7} y={17} width={14} height={14} fill={l.skin} />
          <path d="M-17 25Q0 36 17 25L15 33Q0 43-15 33Z" fill={l.scarf} />
          <circle cx={-23} cy={3} r={5} fill={l.skin} />
          <circle cx={23} cy={3} r={5} fill={l.skin} />
          <path d="M-24-20V6Q-24 28 0 28T24 6V-20Z" fill={l.skin} />
          <path d="M-25-2V-20H25V-2Q21-13 8-13H-8Q-21-13-25-2Z" fill={l.hair} />
          <g fill="#e2583e" opacity={0.16 + cheer * 0.2}>
            <ellipse cx={-14 + dx} cy={8} rx={5} ry={3.4} />
            <ellipse cx={14 + dx} cy={8} rx={5} ry={3.4} />
          </g>
          <g fill={color.ink}>
            <ellipse cx={-8.5 + dx} cy={-1} rx={2.8} ry={3.5 * eyes} />
            <ellipse cx={8.5 + dx} cy={-1} rx={2.8} ry={3.5 * eyes} />
          </g>
          <g stroke={color.ink} strokeWidth={2.2} strokeLinecap="round" fill="none">
            <path d={`M${-13 + dx} ${-8.5 + upset}L${-5 + dx} ${-9.5 - upset * 3}M${13 + dx} ${-8.5 + upset}L${5 + dx} ${-9.5 - upset * 3}`} opacity={0.75} />
            <path d={`M${-6 + dx} ${11 + upset * 3}Q${dx} ${11 + cheer * 7 - upset * 5} ${6 + dx} ${11 + upset * 3}`} />
          </g>
          <path d="M-26-17V-36Q-44-41-36-56Q-28-69-14-62Q0-77 14-62Q28-69 36-56Q44-41 26-36V-17Z" fill="#fff" stroke="#d3dfdb" strokeWidth={1.5} />
          <path d="M8-67Q14-66 14-62Q28-69 36-56Q44-41 26-36V-17H16Q22-44 8-67Z" fill="#dfe9e6" />
          <path d="M-27-16H27" stroke="#c4d3ce" strokeWidth={2} />
          <text y={-28} fontSize={27} fontWeight={800} textAnchor="middle" fill={color.ink}>{n}</text>
        </g>
      </g>
    </g>
  )
}

export type SheetKind = 'plan' | 'between' | 'local'
const sheetTone: Record<SheetKind, string> = { plan: '#4b6cb0', between: '#d9930d', local: color.leaf }

/**
 * A recipe in one of three languages: `plan` is our own handwriting, `between` the
 * plain shapes everybody can translate, `local` the short strokes of this kitchen.
 * `x`, `y` is the middle of the top. `star` marks the faster second version.
 */
export function RecipeSheet({ x, y, kind, size = 1, turn = 0, opacity = 1, written = 1, star = false }: {
  x: number; y: number; kind: SheetKind; size?: number; turn?: number; opacity?: number; written?: number; star?: boolean
}) {
  if (opacity <= 0) return null
  const rows = star ? [28, 46] : [30, 48, 66]
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      <rect x={-37} y={4} width={80} height={90} rx={5} fill="#0d231e" opacity={0.17} />
      <rect x={-40} width={80} height={90} rx={5} fill="#fffdf6" stroke="#d8cba8" strokeWidth={1.5} />
      <path d="M-40 14V5Q-40 0-35 0H35Q40 0 40 5V14Z" fill={sheetTone[kind]} />
      {rows.map((row, r) => {
        const seen = Math.min(1, Math.max(0, written * rows.length - r))
        if (seen <= 0) return null
        return (
          <g key={row} opacity={seen}>
            {kind === 'plan' && <path d={`M-29 ${row + 3}q5-13 9-2t9-3q5-10 10 0t9 0q5-9 10 0t10-2`} stroke="#39538c" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
            {kind === 'between' && (
              <g fill="#a86a00">
                {[0, 1, 2].map((i) => {
                  const shape = (i + r) % 3
                  const cx = -22 + i * 22
                  if (shape === 0) return <circle key={i} cx={cx} cy={row} r={6.5} />
                  if (shape === 1) return <rect key={i} x={cx - 6} y={row - 6} width={12} height={12} />
                  return <path key={i} d={`M${cx - 7.5} ${row + 6}L${cx} ${row - 7}L${cx + 7.5} ${row + 6}Z`} />
                })}
              </g>
            )}
            {kind === 'local' && <path d={Array.from({ length: 9 }, (_, i) => `M${-28 + i * 7} ${row + 7}V${row - ((i * 5 + r * 3) % 4 ? 7 : 0)}`).join('')} stroke="#1c6b42" strokeWidth={3.6} />}
          </g>
        )
      })}
      {star && <path d="M0 68l3.4 7 7.6 1-5.6 5.3 1.4 7.6-6.8-3.7-6.8 3.7 1.4-7.6-5.6-5.3 7.6-1Z" transform="translate(0 -20) scale(1.25)" fill={color.sauce} />}
    </g>
  )
}

/** A desk for someone who works with paper. The front has a sign. Things on it stand at COUNTER_Y - 6. */
export function Desk({ x, width, sign }: { x: number; width: number; sign?: string }) {
  return (
    <g>
      <rect x={x + 8} y={COUNTER_Y + 4} width={width - 16} height={STAGE.shop - COUNTER_Y - 10} fill="url(#wood)" />
      <rect x={x + 8} y={COUNTER_Y + 8} width={width - 16} height={8} fill="#0d231e" opacity={0.22} />
      <rect x={x} y={COUNTER_Y - 7} width={width} height={17} rx={5} fill={color.woodDark} />
      <rect x={x} y={COUNTER_Y - 7} width={width} height={6} rx={3} fill="#c78f5a" />
      {sign && (
        <g transform={`translate(${x + width / 2} 312)`}>
          <rect x={-width / 2 + 22} y={-21} width={width - 44} height={42} rx={6} fill="#fffdf6" />
          <text y={8} fontSize={fitSize(sign, 24, width - 60)} fontWeight={700} textAnchor="middle" fill={color.ink}>{sign}</text>
        </g>
      )}
    </g>
  )
}

/** A wedge of cheese, or the same wedge crossed out. */
export function Wedge({ x, y, size = 1, none = false }: { x: number; y: number; size?: number; none?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-13 1L9-9Q14-6 13 1V10H-13Z" fill={none ? '#e3e8e6' : '#f6b93b'} stroke={none ? '#9db2ac' : '#a86a00'} strokeWidth={2} strokeLinejoin="round" />
      <path d="M-13 1H13" stroke={none ? '#9db2ac' : '#a86a00'} strokeWidth={2} />
      {!none && <><circle cx={-4} cy={6} r={2.2} fill="#a86a00" /><circle cx={6} cy={5} r={2} fill="#a86a00" /></>}
      {none && <path d="M-14 13L14-12" stroke={color.sauce} strokeWidth={4} strokeLinecap="round" />}
    </g>
  )
}

/**
 * The notebook of the shop: one open page with columns. `x`, `y` is its top left corner.
 * `lit` rows are yellow. With `stand` it lies on a wooden stand on the floor.
 */
export function Ledger({ x, y, columns, rows, title, lit = [], litColumn, rowHeight = 32, stand = false, tone = color.sauce, opacity = 1, size = 22, marks }: {
  x: number; y: number
  columns: readonly { name: string; width: number; opacity?: number; dashed?: boolean }[]
  rows: readonly (readonly string[])[]
  title?: string; lit?: readonly number[]; litColumn?: number; rowHeight?: number; stand?: boolean; tone?: string; opacity?: number; size?: number
  /** Cells that were just changed: "row-column". */
  marks?: Partial<Record<string, number>>
}) {
  if (opacity <= 0) return null
  const width = columns.reduce((sum, column) => sum + column.width * (column.opacity ?? 1), 0)
  const head = title ? 32 : 0
  const height = head + rowHeight * (rows.length + 1)
  const starts = columns.map((_, c) => columns.slice(0, c).reduce((sum, column) => sum + column.width * (column.opacity ?? 1), 0))
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {stand && (
        <g>
          <path d={`M${width / 2 - 40} ${height}L${width / 2 - 60} ${360 - y}M${width / 2 + 40} ${height}L${width / 2 + 60} ${360 - y}`} stroke={color.woodDark} strokeWidth={13} strokeLinecap="round" />
          <rect x={-14} y={height + 8} width={width + 28} height={13} rx={4} fill={color.woodDark} />
        </g>
      )}
      <rect x={-9} y={-9} width={width + 18} height={height + 18} rx={8} fill={tone} />
      <rect width={width} height={height} rx={3} fill="#fffdf6" />
      {title && <text x={width / 2} y={24} fontSize={fitSize(title, 23, width - 12)} fontWeight={750} textAnchor="middle" fill={color.ink}>{title}</text>}
      <rect y={head} width={width} height={rowHeight} fill="#dcebe6" />
      {rows.map((_, r) => lit.includes(r) && <rect key={r} y={head + rowHeight * (r + 1)} width={width} height={rowHeight} fill="#ffe59a" />)}
      {columns.map((column, c) => {
        const seen = column.opacity ?? 1
        if (seen <= 0.02) return null
        return (
          <g key={c} transform={`translate(${starts[c]} ${head})`} opacity={seen}>
            {litColumn === c && <rect width={column.width * seen} height={height - head} fill="#ffe59a" />}
            {seen > 0.92 && <text x={column.width / 2} y={rowHeight / 2 + size * 0.35} fontSize={fitSize(column.name, size, column.width - 8)} fontWeight={750} textAnchor="middle" fill={color.counter}>{column.name}</text>}
            {seen > 0.92 && rows.map((row, r) => {
              const mark = marks?.[`${r}-${c}`] ?? 0
              return (
                <g key={r} transform={`translate(0 ${rowHeight * (r + 1)})`}>
                  {mark > 0 && <rect x={2} y={2} width={column.width - 4} height={rowHeight - 4} rx={5} fill="#ffe59a" stroke="#d9930d" strokeWidth={3} opacity={mark} />}
                  <text x={column.width / 2} y={rowHeight / 2 + size * 0.35} fontSize={fitSize(row[c] ?? '', size, column.width - 8)} fontWeight={600} textAnchor="middle" fill={color.ink}>{row[c]}</text>
                </g>
              )
            })}
            {c > 0 && <path d={`M0 0V${height - head}`} stroke="#b9ad8c" strokeWidth={2} strokeDasharray={column.dashed ? '6 5' : undefined} />}
          </g>
        )
      })}
      <path d={rows.map((_, r) => `M0 ${head + rowHeight * (r + 1)}H${width}`).join('')} stroke="#d8cba8" strokeWidth={1.5} />
    </g>
  )
}

/**
 * A wall across a corridor, seen from the side, with a door in it. `x` is the middle of
 * the wall. The door leaf swings towards us as `open` goes from 0 to 1.
 */
export function WallDoor({ x, open, sign, tone = color.counter, stop = 0 }: { x: number; open: number; sign?: string; tone?: string; stop?: number }) {
  const top = 128
  const leaf = 10 + open * 58
  return (
    <g>
      <rect x={x - 13} width={26} height={top} fill="#6f8f86" />
      <rect x={x - 13} width={7} height={top} fill="#fff" opacity={0.22} />
      <rect x={x - 18} y={top - 8} width={36} height={10} rx={3} fill={color.woodDark} />
      <rect x={x - 13} y={340} width={26} height={10} fill={color.woodDark} />
      <path d={`M${x - 5} ${top}H${x + 5}V344H${x - 5}Z`} fill={stop > 0 ? color.sauce : tone} opacity={1 - open} />
      {open > 0.02 && (
        <g opacity={Math.min(1, open * 1.4)}>
          <path d={`M${x - 4} ${top + 2}L${x - 4 + leaf} ${top + 2 + open * 10}V${344 + open * 14}L${x - 4} 344Z`} fill={tone} />
          <path d={`M${x + 4} ${top + 22}L${x - 14 + leaf} ${top + 28}V${220 + open * 4}L${x + 4} 220Z`} fill="#fff" opacity={0.25} />
          <circle cx={x - 12 + leaf} cy={246} r={5} fill={color.cheese} />
        </g>
      )}
      {sign && (
        <g transform={`translate(${x} 92)`}>
          <circle r={23} fill={stop > 0.5 ? color.sauce : color.ink} stroke="#fff" strokeWidth={3} />
          <text y={9} fontSize={26} fontWeight={800} textAnchor="middle" fill="#fff">{sign}</text>
        </g>
      )}
    </g>
  )
}

/** A conveyor belt. `y` is its top. The rolls turn with `shift`, the way it has moved. */
export function Belt({ x, width, y, shift }: { x: number; width: number; y: number; shift: number }) {
  const rolls = Math.floor(width / 46)
  return (
    <g>
      <path d={Array.from({ length: Math.ceil(width / 220) + 1 }, (_, i) => `M${x + 40 + (i * (width - 80)) / Math.ceil(width / 220)} ${y + 20}V360`).join('')} stroke="#5d7378" strokeWidth={12} />
      <rect x={x} y={y} width={width} height={30} rx={15} fill={color.ink} />
      <path d={`M${x + 14} ${y + 3}H${x + width - 14}`} stroke="#7d908a" strokeWidth={5} strokeDasharray="22 8" strokeDashoffset={-shift} />
      {Array.from({ length: rolls }, (_, i) => (
        <g key={i} transform={`translate(${x + 24 + (i * (width - 48)) / (rolls - 1)} ${y + 17}) rotate(${shift * 5})`}>
          <circle r={9} fill="#9db0b3" />
          <path d="M-6 0H6M0-6V6" stroke={color.ink} strokeWidth={2.5} />
        </g>
      ))}
    </g>
  )
}

/** Four small ovens in one steel block, with the numbers 1 to 4 on their doors. Each one is `DECK.w` wide. */
export const DECK = { x: 636, y: 112, w: 134, h: 106, gap: 12 }
export const deckSlot = (i: number) => ({ x: DECK.x + (i % 2) * (DECK.w + DECK.gap) + DECK.w / 2, y: DECK.y + Math.floor(i / 2) * (DECK.h + DECK.gap) + DECK.h / 2 })
export function DeckOven({ time, on, children }: { time: number; on: readonly number[]; children?: ReactNode }) {
  const width = DECK.w * 2 + DECK.gap
  return (
    <g>
      <rect x={DECK.x + 100} width={70} height={DECK.y} fill="#a9b8b9" />
      <rect x={DECK.x + 100} width={14} height={DECK.y} fill="#fff" opacity={0.3} />
      <rect x={DECK.x - 14} y={DECK.y - 14} width={width + 28} height={STAGE.shop - DECK.y + 14} rx={10} fill="#a9b8b9" />
      <rect x={DECK.x - 8} y={DECK.y - 8} width={width + 16} height={STAGE.shop - DECK.y + 2} rx={7} fill="#d3dedd" />
      {[0, 1, 2, 3].map((i) => {
        const s = deckSlot(i)
        const hot = on[i] ?? 0
        return (
          <g key={i} transform={`translate(${s.x} ${s.y})`}>
            <rect x={-DECK.w / 2} y={-DECK.h / 2} width={DECK.w} height={DECK.h} rx={9} fill={color.soot} />
            <ellipse cy={10} rx={62} ry={40} fill="url(#ember)" opacity={hot * (0.75 + Math.sin(time * 7 + i) * 0.08)} />
            <path d="M-58 36H58" stroke="#87979a" strokeWidth={4} />
          </g>
        )
      })}
      {children}
    </g>
  )
}

/** A long seat for cooks who are free. `y` of its top is 326. */
export function Seat({ x, width }: { x: number; width: number }) {
  return (
    <g>
      <path d={`M${x + 22} 326V362M${x + width - 22} 326V362`} stroke={color.woodDark} strokeWidth={12} />
      <rect x={x} y={268} width={width} height={16} rx={6} fill={color.wood} />
      <path d={`M${x + 22} 276V326M${x + width - 22} 276V326`} stroke={color.woodDark} strokeWidth={9} />
      <rect x={x - 4} y={322} width={width + 8} height={13} rx={5} fill={color.wood} />
      <rect x={x - 4} y={322} width={width + 8} height={5} rx={2.5} fill="#c78f5a" />
    </g>
  )
}

/** A cutting board with a number. With `fish` it carries the smell of the last order. */
export function CuttingBoard({ x, y, text, tone = '#c78f5a', size = 1, turn = 0, opacity = 1, children }: {
  x: number; y: number; text?: string; tone?: string; size?: number; turn?: number; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      <path d="M-62-6L-46-34H46L62-6V2Q62 6 56 6H-56Q-62 6-62 2Z" fill="#8a5a2f" />
      <path d="M-62-6L-46-34H46L62-6Z" fill={tone} />
      <path d="M-40-26H34M-46-16H44" stroke="#8a5a2f" strokeWidth={2} opacity={0.45} />
      <ellipse cx={42} cy={-26} rx={6} ry={3} fill="#5b3a1f" />
      {text && (
        <g>
          <rect x={-17} y={-9} width={34} height={27} rx={6} fill="#fffdf6" stroke="#8a5a2f" strokeWidth={2} />
          <text y={12} fontSize={23} fontWeight={800} textAnchor="middle" fill={color.ink}>{text}</text>
        </g>
      )}
      {children}
    </g>
  )
}

export function Fish({ x, y, size = 1, opacity = 1 }: { x: number; y: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d="M-26 0Q-8-17 14-4L28-13Q24 0 28 13L14 4Q-8 17-26 0Z" fill="#7fa9c4" stroke="#3f6b86" strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M-10-7Q-5 0-10 7" stroke="#3f6b86" strokeWidth={2.2} fill="none" />
      <circle cx={-17} cy={-2} r={2.3} fill={color.ink} />
    </g>
  )
}

/** Wavy green lines: something smells. */
export function Smell({ x, y, time, opacity = 1 }: { x: number; y: number; time: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g stroke="#7b8f2b" strokeWidth={5} strokeLinecap="round" fill="none" opacity={opacity}>
      {[-26, 0, 26].map((dx, i) => {
        const up = Math.sin(time * 3 + i) * 4
        return <path key={dx} d={`M${x + dx} ${y}q-9-9 0-18t0-18`} transform={`translate(0 ${up})`} />
      })}
    </g>
  )
}

/** A pair of thin gloves. `tone` changes with every new pair. */
export function Gloves({ x, y, tone, size = 1, opacity = 1 }: { x: number; y: number; tone: string; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const glove = 'M-9 20V2L-15-6Q-16-11-11-10L-6-5V-22Q-3-26 0-22V-8V-26Q3-30 6-26V-8V-22Q9-26 12-22V6L9 20Z'
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity} fill={tone} stroke="#0d231e" strokeOpacity={0.45} strokeWidth={2} strokeLinejoin="round">
      <path d={glove} transform="translate(-15 0) rotate(-8)" />
      <path d={glove} transform="translate(17 0) scale(-1 1) rotate(-8)" />
    </g>
  )
}

/** A small cart that takes used plates away. `x` is its middle, it stands on the floor. */
export function PlateCart({ x, plates, turn = 0 }: { x: number; plates: number; turn?: number }) {
  return (
    <g transform={`translate(${x} 360)`}>
      <ellipse rx={62} ry={7} fill="url(#ground)" />
      {Array.from({ length: plates }, (_, i) => (
        <g key={i} transform={`translate(${Math.sin(i * 2.4) * 2} ${-66 - i * 7})`}>
          <ellipse cy={2.4} rx={29} ry={6.5} fill="#9fb3ad" />
          <ellipse rx={29} ry={6.5} fill="#f7faf9" stroke="#c4d3ce" strokeWidth={1.2} />
          <ellipse cx={3} rx={12} ry={2.6} fill="#e6b04c" opacity={0.7} />
        </g>
      ))}
      <path d="M50-60V-92H66" stroke="#5d7378" strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d="M-50-60H50L44-16H-44Z" fill="#4f7f86" />
      <path d="M-54-60H54" stroke="#dbe6e7" strokeWidth={8} strokeLinecap="round" />
      {[-32, 32].map((wx) => (
        <g key={wx} transform={`translate(${wx} -10) rotate(${turn})`}>
          <circle r={10} fill={color.ink} />
          <path d="M-6 0H6M0-6V6" stroke="#9db0b0" strokeWidth={3} />
        </g>
      ))}
    </g>
  )
}

/** A numbered card with one change for the notebook on it. `x`, `y` is its middle. */
export function StepCard({ x, y, n, text, tone, size = 1, turn = 0, opacity = 1, glow = 0 }: {
  x: number; y: number; n: number; text?: string; tone: string; size?: number; turn?: number; opacity?: number; glow?: number
}) {
  if (opacity <= 0) return null
  const width = text ? 190 : 52
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      <rect x={-width / 2 + 3} y={-22} width={width} height={52} rx={7} fill="#0d231e" opacity={0.17} />
      {glow > 0 && <rect x={-width / 2 - 5} y={-31} width={width + 10} height={62} rx={10} fill={color.cheese} opacity={glow} />}
      <rect x={-width / 2} y={-26} width={width} height={52} rx={7} fill="#fffdf6" stroke={tone} strokeWidth={3} />
      <path d={`M${-width / 2} 19V-19Q${-width / 2}-26 ${-width / 2 + 7}-26H${-width / 2 + 45}V26H${-width / 2 + 7}Q${-width / 2} 26 ${-width / 2} 19Z`} fill={tone} />
      {!text && <rect x={-width / 2} y={-26} width={width} height={52} rx={7} fill={tone} />}
      <text x={text ? -width / 2 + 22 : 0} y={10} fontSize={29} fontWeight={800} textAnchor="middle" fill="#fff">{n}</text>
      {text && <text x={22} y={8} fontSize={fitSize(text, 23, width - 58)} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>}
    </g>
  )
}

/** Red chili peppers, for a pizza or a recipe that is too hot. */
export function Chili({ x, y, size = 1, turn = 0, opacity = 1 }: { x: number; y: number; size?: number; turn?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      <path d="M-12-6Q-2-11 5-3T18 10Q2 12-7 4Q-13 0-12-6Z" fill={color.sauce} stroke="#8f1f12" strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M-11-6Q-15-9-14-15" stroke="#2b8a57" strokeWidth={4.5} strokeLinecap="round" fill="none" />
    </g>
  )
}
