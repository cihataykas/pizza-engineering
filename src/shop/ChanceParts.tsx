import { useId, type ReactNode } from 'react'
import { formatNumber, percent, type Lang } from '../engine/language'
import { clamp } from '../engine/timeline'
import { chartX, chartY, type ChartArea } from './Charts'
import { STAGE } from './Kitchen'
import { fitSize } from './measure'
import { color } from './palette'

/** For stories about curves, chances and long lines: pizza cut into exact parts, curves, dots, a tap, servers. */

type Point = readonly [number, number]

/** A number with a fixed count of digits after the point: 1.4142, in Turkish 1,4142. */
export const decimals = (value: number, digits: number, lang: Lang) =>
  value.toFixed(digits).replace('.', formatNumber(0.5, lang)[1]!)

/** A real function as a line of short pieces. */
export function plot(area: ChartArea, f: (x: number) => number, from: number, to: number, steps = 60) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / steps
    return `${i ? 'L' : 'M'}${chartX(area, x).toFixed(1)} ${chartY(area, f(x)).toFixed(1)}`
  }).join('')
}

/** The curve of a real function. `grow` draws it from left to right. */
export function Curve({ area, f, from, to, grow = 1, steps, stroke = color.counter, width = 6, dashed = false, opacity = 1 }: {
  area: ChartArea; f: (x: number) => number; from: number; to: number; grow?: number; steps?: number; stroke?: string; width?: number; dashed?: boolean; opacity?: number
}) {
  if (opacity <= 0 || grow <= 0) return null
  return <path d={plot(area, f, from, from + (to - from) * clamp(grow), steps)} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '12 11' : undefined} opacity={opacity} />
}

/** Everything between the curve and the floor. */
export function Under({ area, f, from, to, fill = '#4b9fd0', opacity = 1 }: {
  area: ChartArea; f: (x: number) => number; from: number; to: number; fill?: string; opacity?: number
}) {
  if (opacity <= 0 || to <= from) return null
  const floor = chartY(area, area.minY ?? 0)
  return <path d={`${plot(area, f, from, to)}V${floor}H${chartX(area, from)}Z`} fill={fill} opacity={opacity} />
}

/** A big sheet of paper on the wall. */
export function WallSheet({ x, y, width, height, pins = true, fill = '#fffefa' }: { x: number; y: number; width: number; height: number; pins?: boolean; fill?: string }) {
  return (
    <g>
      <rect x={x + 4} y={y + 6} width={width} height={height} rx={6} fill="#0d231e" opacity={0.2} />
      <rect x={x} y={y} width={width} height={height} rx={6} fill={fill} />
      {pins && [x + 14, x + width - 14].map((cx) => <circle key={cx} cx={cx} cy={y + 14} r={5} fill={color.sauce} />)}
    </g>
  )
}

const onCircle = (r: number, turn: number): Point => [Math.sin(turn * Math.PI * 2) * r, -Math.cos(turn * Math.PI * 2) * r]

/** A part of a circle around 0, 0. Angles are turns, 0 is at the top, and they go with the clock. */
export function sector(r: number, from: number, to: number) {
  if (to - from >= 0.99999) return `M0 ${-r}A${r} ${r} 0 1 1 -0.01 ${-r}Z`
  const [a, b] = [onCircle(r, from), onCircle(r, to)]
  return `M0 0L${a[0]} ${a[1]}A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${b[0]} ${b[1]}Z`
}

/** Exactly a part of a pizza, seen from above. `x`, `y` is the middle of the whole pizza. */
export function PizzaPart({ x, y, r, from = 0, to = 1, edge = true, opacity = 1 }: {
  x: number; y: number; r: number; from?: number; to?: number; edge?: boolean; opacity?: number
}) {
  const id = useId()
  if (opacity <= 0 || to <= from) return null
  const cut = sector(r, from, to)
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <clipPath id={id}><path d={cut} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <circle r={r} fill="#c9853a" />
        <circle r={r * 0.95} fill="#e2a656" />
        <circle r={r * 0.83} fill="#c23625" />
        <circle r={r * 0.79} fill={color.cheese} />
        {[[0.56, 9, 0.03], [0.26, 4, 0.1]].map(([far, count, first]) => Array.from({ length: count! }, (_, i) => {
          const [cx, cy] = onCircle(r * far!, first! + i / count!)
          return (
            <g key={`${far}${i}`}>
              <circle cx={cx} cy={cy} r={r * 0.092} fill="#a82a1b" />
              <circle cx={cx - r * 0.025} cy={cy - r * 0.03} r={r * 0.026} fill="#fff" opacity={0.35} />
            </g>
          )
        }))}
      </g>
      {edge && to - from < 0.999 && <path d={cut} fill="none" stroke="#8a4a1c" strokeWidth={Math.min(3, r * 0.03)} strokeLinejoin="round" />}
    </g>
  )
}

/** An empty plate from above. */
export function FlatPlate({ x, y, r, opacity = 1 }: { x: number; y: number; r: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle cx={2} cy={4} r={r} fill="#0d231e" opacity={0.18} />
      <circle r={r} fill="#fbfdfc" />
      <circle r={r * 0.84} fill="none" stroke="#c9d7d2" strokeWidth={2.5} />
    </g>
  )
}

/** The whole picture is a table with a checked cloth, seen from above. */
export function Cloth({ tone = '#c9584a' }: { tone?: string }) {
  const step = 48
  let down = ''
  let across = ''
  for (let x = 0; x < STAGE.width; x += step * 2) down += `M${x} 0h${step}V${STAGE.shop}h${-step}Z`
  for (let y = -8; y < STAGE.shop; y += step * 2) across += `M0 ${y}H${STAGE.width}v${step}H0Z`
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#fbf1e2" />
      <path d={down} fill={tone} opacity={0.13} />
      <path d={across} fill={tone} opacity={0.13} />
    </g>
  )
}

/** A real fraction with a line. `x`, `y` is its middle. */
export function Fraction({ x, y, top, bottom, size = 28, fill = color.ink, opacity = 1 }: {
  x: number; y: number; top: string; bottom: string; size?: number; fill?: string; opacity?: number
}) {
  if (opacity <= 0) return null
  const wide = Math.max(top.length, bottom.length) * size * 0.56 + 8
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity} fontSize={size} fontWeight={700} textAnchor="middle" fill={fill} direction="ltr">
      <text y={-size * 0.26}>{top}</text>
      <path d={`M${-wide / 2} 0H${wide / 2}`} stroke={fill} strokeWidth={Math.max(2.5, size * 0.1)} strokeLinecap="round" />
      <text y={size * 0.96}>{bottom}</text>
    </g>
  )
}

/** One piece of a formula, with a line down to what it means. `x` is its middle, `y` the foot of the letters. */
export function Term({ x, y, text, note, tone = color.ink, size = 46, width = 150, up = false, opacity = 1, children }: {
  x: number; y: number; text?: string; note?: string; tone?: string; size?: number; width?: number; up?: boolean; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const foot = up ? -size * 0.86 : 12
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity} textAnchor="middle" fill={tone}>
      {text && <text fontSize={size} fontWeight={750} direction="ltr">{text}</text>}
      {children}
      {note && (
        <g>
          <path d={`M0 ${foot}v${up ? -12 : 12}`} stroke={tone} strokeWidth={3} strokeLinecap="round" />
          <text y={up ? foot - 20 : foot + 34} fontSize={fitSize(note, 22, width)} fontWeight={650}>{note}</text>
        </g>
      )}
    </g>
  )
}

/** A round dial from 0 to `max` with a needle. */
export function Dial({ x, y, r, value, max, marks, unit, fill = '#fffdf6' }: {
  x: number; y: number; r: number; value: number; max: number; marks: readonly number[]; unit?: string; fill?: string
}) {
  const turn = (v: number) => -120 + (clamp(v / max) * 240)
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={2} cy={4} r={r + 7} fill="#0d231e" opacity={0.2} />
      <circle r={r + 7} fill={color.ink} />
      <circle r={r} fill={fill} />
      {marks.map((mark) => {
        const a = (turn(mark) * Math.PI) / 180
        return (
          <g key={mark}>
            <path d={`M0 ${-r + 3}V${-r + 11}`} stroke={color.ink} strokeWidth={3.5} transform={`rotate(${turn(mark)})`} />
            <text x={Math.sin(a) * (r - 26)} y={-Math.cos(a) * (r - 26) + 7.5} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink}>{mark}</text>
          </g>
        )
      })}
      {unit && <text y={r * 0.68} fontSize={fitSize(unit, 20, r * 1.4)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{unit}</text>}
      <path d={`M-4.5 6L0 ${-r * 0.7}L4.5 6Z`} fill={color.sauce} transform={`rotate(${turn(value)})`} />
      <circle r={7} fill={color.ink} />
    </g>
  )
}

/** One server: a dark box with lamps. `load` fills its small bar, `down` turns its lamps off. `y` is its bottom. */
export function ServerBox({ x, y, width = 120, height = 62, text, time, load, down = false, tone = '#33474b', opacity = 1 }: {
  x: number; y: number; width?: number; height?: number; text?: string; time: number; load?: number; down?: boolean; tone?: string; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2 + 3} y={-height + 4} width={width} height={height} rx={7} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} y={-height} width={width} height={height} rx={7} fill={down ? '#8f9d99' : tone} />
      {[0, 1].map((i) => (
        <circle key={i} cx={width / 2 - 14 - i * 15} cy={-height + 14} r={4.5} fill={down ? '#5d6b67' : Math.sin(time * 9 + i * 2 + x) > -0.3 ? '#7be0a0' : color.leaf} />
      ))}
      {text && <text y={-height / 2 + (load === undefined ? 14 : 8)} fontSize={fitSize(text, 23, width - 16)} fontWeight={700} textAnchor="middle" fill="#fff">{text}</text>}
      {load !== undefined && (
        <g>
          <rect x={-width / 2 + 10} y={-18} width={width - 20} height={9} rx={4.5} fill="#0d231e" opacity={0.45} />
          {load > 0 && <rect x={-width / 2 + 10} y={-18} width={(width - 20) * clamp(load)} height={9} rx={4.5} fill={load > 0.9 ? '#ff8f70' : '#7be0a0'} />}
        </g>
      )}
    </g>
  )
}

const WATER = '#4b9fd0'

/** A tap that comes out of the wall. Its mouth is at `x`, `y`. `open` goes from 0 to 1, `reach` is how far the water falls. */
export function WaterTap({ x, y, open, reach, time }: { x: number; y: number; open: number; reach: number; time: number }) {
  const wide = open * 22
  return (
    <g transform={`translate(${x} ${y})`}>
      {wide > 0.4 && (
        <g>
          <path d={`M${-wide / 2} 0H${wide / 2}L${wide / 2 + 1} ${reach}H${-wide / 2 - 1}Z`} fill={WATER} />
          <path d={`M${-wide / 5} 4V${reach}`} stroke="#fff" strokeOpacity={0.55} strokeWidth={Math.min(3, wide / 4)} strokeDasharray="22 16" strokeDashoffset={-time * 130} />
        </g>
      )}
      <rect x={-100} y={-56} width={14} height={46} rx={4} fill="#5d7378" />
      <path d="M-90-32H-20Q0-32 0-14V-4" stroke="#8fa3a8" strokeWidth={25} fill="none" strokeLinejoin="round" />
      <path d="M-88-37H-20Q-2-37 2-22" stroke="#dfe8ea" strokeWidth={5} fill="none" strokeLinecap="round" />
      <rect x={-17} y={-9} width={34} height={10} rx={4} fill="#5d7378" />
      <rect x={-49} y={-62} width={10} height={24} fill="#5d7378" />
      <g transform={`translate(-44 -64) rotate(${open * 90})`}>
        <rect x={-28} y={-7} width={56} height={14} rx={7} fill={color.sauce} />
        <circle r={9} fill="#8f2a1d" />
      </g>
    </g>
  )
}

/** A glass pot. `level` is the height of the water in units of the picture. `x` is its middle, `y` its bottom. */
export function GlassPot({ x, y, width, height, level, time, children }: {
  x: number; y: number; width: number; height: number; level: number; time: number; children?: ReactNode
}) {
  const r = width / 2
  const wave = level > 2 ? Math.sin(time * 3) * 1.5 : 0
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={r * 1.1} ry={8} fill="url(#ground)" />
      <rect x={-r} y={-height} width={width} height={height} rx={8} fill="#eaf5f1" opacity={0.75} />
      {level > 0 && <path d={`M${-r + 4} ${-level + wave}Q${-r / 2} ${-level - wave * 2} 0 ${-level}T${r - 4} ${-level - wave}V-10Q${r - 4}-4 ${r - 10}-4H${-r + 10}Q${-r + 4}-4 ${-r + 4}-10Z`} fill={WATER} opacity={0.85} />}
      <path d={`M${-r} ${-height}V-8Q${-r} 0 ${-r + 8} 0H${r - 8}Q${r} 0 ${r}-8V${-height}`} stroke="#7f9b98" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M${-r + 14} ${-height + 14}V-18`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
      {children}
    </g>
  )
}

/** A big battery on its foot, with what is left in it. `x` is its middle, `y` its bottom. */
export function BigBattery({ x, y, width = 130, height = 230, full, text }: { x: number; y: number; width?: number; height?: number; full: number; text: string }) {
  const tone = full > 0.5 ? color.leaf : full > 0.2 ? '#d9930d' : color.sauce
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={width * 0.62} ry={8} fill="url(#ground)" />
      <rect x={-24} y={-height - 16} width={48} height={20} rx={5} fill={color.ink} />
      <rect x={-width / 2} y={-height} width={width} height={height} rx={14} fill="#fffdf6" stroke={color.ink} strokeWidth={9} />
      <rect x={-width / 2 + 11} y={-11 - (height - 22) * clamp(full)} width={width - 22} height={(height - 22) * clamp(full)} rx={6} fill={tone} />
      <rect x={-46} y={-height / 2 - 24} width={92} height={48} rx={8} fill={color.ink} />
      <text y={-height / 2 + 11} fontSize={30} fontWeight={750} textAnchor="middle" fill="#fff" direction="ltr">{text}</text>
    </g>
  )
}

/** The ten toppings of the shop. Each has its own color and its own shape. */
export const TEN_TONES = ['#4d4560', '#2f9a58', '#f2b632', '#d8412f', '#b98d52', '#8a5aa8', '#e8743a', '#7a1f14', '#8fb93a', '#4b8fc4'] as const

/** One of the ten toppings, about 28 wide, around `x`, `y`. The first one is an olive. */
export function TenTopping({ x, y, kind, size = 1, opacity = 1 }: { x: number; y: number; kind: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const fill = TEN_TONES[kind]!
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      {kind === 0 && <circle r={9} fill="none" stroke={fill} strokeWidth={8} />}
      {kind === 1 && <g><path d="M-15 4Q-6-15 15-9Q9 13-15 4Z" fill={fill} /><path d="M-11 3L10-6" stroke="#bfe6b8" strokeWidth={2.5} strokeLinecap="round" /></g>}
      {kind === 2 && <g><path d="M-11-9Q0-16 11-9L6 13H-6Z" fill={fill} /><path d="M-6-3H6M-4 5H4" stroke="#c98a1a" strokeWidth={2.5} /></g>}
      {kind === 3 && <g><circle r={13} fill={fill} /><path d="M0-9V9M-8-4L8 4M8-4L-8 4" stroke="#ffb3a3" strokeWidth={2.5} strokeLinecap="round" /></g>}
      {kind === 4 && <g><path d="M-14 0Q-14-14 0-14T14 0Z" fill={fill} /><rect x={-5} y={-1} width={10} height={14} rx={4} fill="#f3e3c0" stroke={fill} strokeWidth={2} /></g>}
      {kind === 5 && <g><path d="M-14 7A14 14 0 0 1 14 7" stroke={fill} strokeWidth={5} fill="none" strokeLinecap="round" /><path d="M-6 8A6 6 0 0 1 6 8" stroke={fill} strokeWidth={4} fill="none" strokeLinecap="round" /></g>}
      {kind === 6 && <path d="M-13-8Q0-17 13-8Q17 8 4 12Q-14 14-13-8Z" fill={fill} stroke="#ffd2b0" strokeWidth={2.5} />}
      {kind === 7 && <g><circle r={13} fill={fill} /><circle cx={-4} cy={-4} r={2.5} fill="#e0705c" /><circle cx={5} cy={2} r={2.5} fill="#e0705c" /><circle cx={-3} cy={6} r={2.5} fill="#e0705c" /></g>}
      {kind === 8 && <path d="M-13-6L0-13L13-6L9 11H-9Z" fill={fill} stroke="#5c7f1d" strokeWidth={2.5} strokeLinejoin="round" />}
      {kind === 9 && <path d="M-15 0Q-4-11 7-2L15-8V8L7 2Q-4 11-15 0Z" fill={fill} />}
    </g>
  )
}

/** A pizza from above with exactly the toppings whose bit is set in `mask`. */
export function MaskPizza({ x, y, r, mask, opacity = 1 }: { x: number; y: number; r: number; mask: number; opacity?: number }) {
  if (opacity <= 0) return null
  const kinds = Array.from({ length: 10 }, (_, i) => i).filter((i) => mask & (1 << i))
  const places = Array.from({ length: Math.max(kinds.length, 5) }, (_, i) => kinds[i % Math.max(1, kinds.length)])
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle r={r} fill="#c9853a" />
      <circle r={r * 0.9} fill="#c23625" />
      <circle r={r * 0.84} fill={color.cheese} />
      {kinds.length > 0 && places.map((kind, i) => {
        const [cx, cy] = onCircle(r * 0.52, i / places.length)
        return <TenTopping key={i} x={cx} y={cy} kind={kind!} size={(r / 62) * (places.length > 7 ? 0.8 : 1)} />
      })}
    </g>
  )
}

/** base to the power of times, with all its digits, also where a normal number would round. */
export function bigPower(base: number, times: number, lang: Lang) {
  const comma = formatNumber(1000, lang).charAt(1)
  return String(BigInt(base) ** BigInt(times)).replace(/\B(?=(\d{3})+$)/g, comma)
}

/** 100 days of oven one across, 100 days of oven two down. `day` is the one on which an oven is broken. */
export function CaseField({ x, y, cell, column, row, across = 0, down = 0, shown = 1 }: {
  x: number; y: number; cell: number; column: number; row: number; across?: number; down?: number; shown?: number
}) {
  const side = cell * 100
  const lines = Array.from({ length: 101 }, (_, i) => i)
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-6} y={-6} width={side + 12} height={side + 12} rx={5} fill="#fffefa" stroke={color.ink} strokeWidth={3} />
      <rect width={side} height={side * shown} fill="#a5d3ba" />
      <path d={lines.map((i) => `M${i * cell} 0V${side * shown}`).join('') + lines.filter((i) => i <= shown * 100).map((i) => `M0 ${i * cell}H${side}`).join('')} stroke="#fffefa" strokeWidth={cell * 0.14} fill="none" />
      <path d={[10, 20, 30, 40, 50, 60, 70, 80, 90].filter((i) => i <= shown * 100).map((i) => `M${i * cell} 0V${side * shown}M0 ${i * cell}H${side}`).join('')} stroke="#fffefa" strokeWidth={cell * 0.38} fill="none" />
      <rect x={column * cell - 1} width={cell + 2} height={side * across} fill={color.sauce} />
      <rect y={row * cell - 1} width={side * down} height={cell + 2} fill={color.sauce} />
    </g>
  )
}

/** A hard disk, lying in its box. `x` is its middle, `y` its bottom. */
export function Disk({ x, y, broken = 0, time, size = 1 }: { x: number; y: number; broken?: number; time: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x={-62} y={-104} width={124} height={104} rx={10} fill={broken > 0.5 ? '#8a9391' : '#4d6266'} stroke={color.ink} strokeWidth={4} />
      <circle cy={-57} r={39} fill="#dfe8ea" stroke="#8fa3a8" strokeWidth={3} />
      <path d="M0-90A33 33 0 0 1 29-73" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" transform={`rotate(${broken > 0.5 ? 20 : (time * 200) % 360} 0 -57)`} />
      <circle cy={-57} r={9} fill={color.ink} />
      <path d="M46-14L12-46" stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
      <circle cx={-48} cy={-14} r={6} fill={broken > 0.5 ? color.sauce : '#6fd39a'} />
      {broken > 0 && <path d="M-34-96L-12-66L-24-52L6-20" stroke={color.sauce} strokeWidth={6} fill="none" strokeLinejoin="round" opacity={broken} />}
    </g>
  )
}

/** A cloud. `x`, `y` is its middle. */
export function Cloud({ x, y, size = 1, fill = '#fffefa' }: { x: number; y: number; size?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-150 66Q-196 60-192 18Q-186-20-140-20Q-134-72-78-74Q-46-112 6-94Q48-124 92-92Q124-66 118-38Q180-40 190 10Q194 60 146 66Z" fill={fill} stroke="#8fb3c4" strokeWidth={5} strokeLinejoin="round" />
    </g>
  )
}

const MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const
/** Where a day of the year (0 to 364) is on the sheet of `YearSheet`. */
export function dayPlace(day: number, cell: number) {
  let month = 0
  let rest = day
  while (rest >= MONTHS[month]!) rest -= MONTHS[month++]!
  return [(month % 6) * cell * 8.4 + (rest % 7) * cell, Math.floor(month / 6) * cell * 6.6 + Math.floor(rest / 7) * cell] as const
}

/** A whole year on one sheet: twelve months, every day a small box. `x`, `y` is the first box. */
export function YearSheet({ x, y, cell, days, shown = days.length }: { x: number; y: number; cell: number; days: readonly number[]; shown?: number }) {
  const box = (day: number) => {
    const [dx, dy] = dayPlace(day, cell)
    return `M${dx} ${dy}h${cell * 0.82}v${cell * 0.82}h${-cell * 0.82}Z`
  }
  return (
    <g>
      <WallSheet x={x - 24} y={y - 26} width={cell * 49.2 + 46} height={cell * 11.6 + 48} />
      <g transform={`translate(${x} ${y})`}>
        <path d={Array.from({ length: 365 }, (_, i) => box(i)).join('')} fill="#dbe6e1" />
        <path d={days.slice(0, Math.floor(shown)).map(box).join('')} fill={color.leaf} />
      </g>
    </g>
  )
}

/** A small round cake with candles. `x` is its middle, `y` its bottom. */
export function CandleCake({ x, y, candles, time, size = 1 }: { x: number; y: number; candles: number; time: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse rx={66} ry={8} fill="#f4f8f7" stroke="#a9c4bc" strokeWidth={3} />
      <rect x={-48} y={-46} width={96} height={46} rx={7} fill="#a8643c" />
      <path d="M-48-20H48" stroke="#fff3df" strokeWidth={6} />
      <path d="M-51-46Q-51-56-42-56H42Q51-56 51-46V-40Q42-26 34-40Q24-24 13-39Q0-24-13-39Q-24-26-34-40Q-42-28-51-40Z" fill="#ffd3da" />
      {Array.from({ length: candles }, (_, i) => (
        <g key={i} transform={`translate(${(i - (candles - 1) / 2) * 34} -56)`}>
          <rect x={-4} y={-28} width={8} height={30} rx={2} fill={i % 2 ? '#4b8fc4' : color.sauce} />
          <path d="M0-48Q9-36 0-29Q-9-36 0-48Z" fill="#f2b632" transform={`rotate(${Math.sin(time * 6 + i * 2) * 6} 0 -29)`} />
        </g>
      ))}
    </g>
  )
}

/** A half round gauge from 0% to 100%. `x`, `y` is the middle of its flat side. */
export function ChanceGauge({ x, y, r, value, lang, name }: { x: number; y: number; r: number; value: number; lang: Lang; name?: string }) {
  const arc = (from: number, to: number) => {
    const p = (v: number) => `${(-Math.cos(v * Math.PI) * r).toFixed(1)} ${(-Math.sin(v * Math.PI) * r).toFixed(1)}`
    return `M${p(from)}A${r} ${r} 0 0 1 ${p(to)}`
  }
  const shown = clamp(value)
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-r - 26} 70V0A${r + 26} ${r + 26} 0 0 1 ${r + 26} 0V70Q${r + 26} 82 ${r + 14} 82H${-r - 14}Q${-r - 26} 82 ${-r - 26} 70Z`} fill="#fffefa" stroke={color.ink} strokeWidth={4} />
      <path d={arc(0, 1)} stroke={color.track} strokeWidth={26} fill="none" />
      {shown > 0.004 && <path d={arc(0, shown)} stroke={shown > 0.5 ? color.sauce : '#d9930d'} strokeWidth={26} fill="none" />}
      <path d={arc(0.496, 0.504)} stroke={color.ink} strokeWidth={34} fill="none" />
      <path d={`M0-7L${-r + 24} 0L0 7Z`} fill={color.ink} transform={`rotate(${shown * 180})`} />
      <circle r={11} fill={color.ink} />
      <text y={43} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink} direction="ltr">{percent(Math.round(shown * 100), lang)}</text>
      {name && <text y={71} fontSize={fitSize(name, 24, r * 1.9)} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{name}</text>}
    </g>
  )
}

/** The tunnel oven from above: a belt from left to right, and a glass roof over the hot part. `run` is how far the belt has moved. */
export function TunnelTop({ from, to, y, height, run, time, children }: { from: number; to: number; y: number; height: number; run: number; time: number; children?: ReactNode }) {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#d9cfc0" />
      <path d={Array.from({ length: 13 }, (_, i) => `M${i * 80} 0V368`).join('') + Array.from({ length: 5 }, (_, i) => `M0 ${i * 80 + 24}H960`).join('')} stroke="#c6baa8" strokeWidth={3} />
      <rect y={y - 8} width={STAGE.width} height={height + 16} fill="#5d7378" />
      <rect y={y} width={STAGE.width} height={height} fill="#33474b" />
      <path d={Array.from({ length: 26 }, (_, i) => `M${(((i * 40 + run) % 1040) + 1040) % 1040 - 40} ${y}v${height}`).join('')} stroke="#4d6266" strokeWidth={4} />
      <rect x={from} y={y - 30} width={to - from} height={height + 60} rx={16} fill="#a9b8b9" stroke={color.ink} strokeWidth={5} />
      <rect x={from} y={y} width={to - from} height={height} fill="#6b2a17" />
      <path d={Array.from({ length: Math.floor((to - from) / 64) }, (_, i) => `M${from + 32 + i * 64} ${y + 8}v${height - 16}`).join('')} stroke="#ff8f4a" strokeWidth={12} strokeLinecap="round" opacity={0.55 + Math.sin(time * 5) * 0.12} />
      {children}
      <rect x={from} y={y} width={to - from} height={height} fill="#ffb56b" opacity={0.12} />
      <path d={`M${from + 24} ${y - 15}H${to - 24}M${from + 24} ${y + height + 15}H${to - 24}`} stroke="#d3dedd" strokeWidth={8} strokeLinecap="round" />
    </g>
  )
}

/** A pizza from above. `baked` goes from 0 (white dough) to 1. */
export function BeltPizza({ x, y, r, baked }: { x: number; y: number; r: number; baked: number }) {
  const b = clamp(baked)
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#f3e3c0" />
      <circle r={r} fill="#c9853a" opacity={b} />
      <circle r={r * 0.82} fill="#d8412f" />
      <circle r={r * 0.75} fill="#fff3d0" />
      <circle r={r * 0.75} fill={color.cheese} opacity={0.25 + b * 0.75} />
      {[0, 1, 2, 3].map((i) => {
        const [cx, cy] = onCircle(r * 0.42, i / 4 + 0.1)
        return <circle key={i} cx={cx} cy={cy} r={r * 0.17} fill="#c23625" />
      })}
    </g>
  )
}

/** The tunnel oven from the side, on its own legs. `x` is its middle. Pizzas ride through at `belt`. */
export function TunnelSide({ x, width, belt, run, time, closed = false, children }: { x: number; width: number; belt: number; run: number; time: number; closed?: boolean; children?: ReactNode }) {
  const left = x - width / 2
  return (
    <g>
      <path d={`M${left + 30} ${belt + 20}V354M${left + width - 30} ${belt + 20}V354`} stroke="#5d7378" strokeWidth={16} />
      <rect x={left - 170} y={belt} width={width + 340} height={26} rx={13} fill={color.ink} />
      <path d={`M${left - 156} ${belt + 4}H${left + width + 156}`} stroke="#7d908a" strokeWidth={5} strokeDasharray="22 8" strokeDashoffset={-run} />
      <path d={`M${left - 130} ${belt + 26}V356M${left + width + 130} ${belt + 26}V356`} stroke="#5d7378" strokeWidth={12} />
      <rect x={left} y={belt - 112} width={width} height={112} rx={8} fill="#6b2a17" />
      <rect x={left} y={belt - 40} width={width} height={40} fill="url(#ember)" opacity={0.75 + Math.sin(time * 6) * 0.1} />
      {children}
      <path d={`M${left - 10} ${belt - 46}V${belt - 124}Q${left - 10} ${belt - 140} ${left + 6} ${belt - 140}H${left + width - 6}Q${left + width + 10} ${belt - 140} ${left + width + 10} ${belt - 124}V${belt - 46}H${left + width - 24}V${belt - 96}H${left + 24}V${belt - 46}Z`} fill="#a9b8b9" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
      <rect x={left - 10} y={belt + 22} width={width + 20} height={26} rx={6} fill="#a9b8b9" stroke={color.ink} strokeWidth={4} />
      {closed && <rect x={left + 24} y={belt - 98} width={width - 48} height={107} fill="#d3dedd" stroke={color.ink} strokeWidth={4} />}
      <path d={`M${left + 24} ${belt - 122}H${left + width - 24}`} stroke="#dfe8ea" strokeWidth={7} strokeLinecap="round" />
    </g>
  )
}
