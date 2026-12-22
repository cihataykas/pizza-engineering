import { useId, type ReactNode } from 'react'
import { clamp } from '../engine/timeline'
import { color } from './palette'
import { looks } from './People'
import { Pizza } from './Pizza'

/** Things for teaching a trainee, or a machine: photos with answers on the back, a closed test box, guests as small heads, flags. */

const blend = (from: string, to: string, amount: number) => `color-mix(in srgb, ${to} ${Math.round(clamp(amount) * 100)}%, ${from})`
const cooked = (raw: string, golden: string, burnt: string, baked: number) =>
  baked <= 1 ? blend(raw, golden, baked) : blend(golden, burnt, baked - 1)

/** Where the bubbles and the slices of salami are. */
const around = (count: number, r: number, turn: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = turn + i * 2.4
    return [Math.cos(a) * r, Math.sin(a) * r] as const
  })

export const PLATE = { white: '#f4f8f7', blue: '#5d8fd0' }

/** A pizza on a plate, seen from above, so that the crust and its bubbles are easy to see. */
export function TopPizza({ x, y, r = 40, baked = 1, bubbles = 0, plate = PLATE.white, scratch = false, opacity = 1 }: {
  x: number; y: number; r?: number
  /** 0 = raw, 1 = golden, 2 = burnt. */
  baked?: number
  bubbles?: number; plate?: string; scratch?: boolean; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 40})`} opacity={opacity}>
      <circle cx={2} cy={3} r={51} fill="#0d231e" opacity={0.15} />
      <circle r={51} fill={plate} />
      <circle r={45} fill="none" stroke="#0d231e" strokeOpacity={0.12} strokeWidth={2} />
      {scratch && <path d="M37-31L45-19M40-34L47-23" stroke={color.ink} strokeWidth={2.2} strokeLinecap="round" />}
      <circle r={40} fill={cooked('#f3e2bd', '#c9853a', '#3a251a', baked)} />
      <circle r={37.5} fill={cooked('#fbf0d6', '#e2a656', '#4d3222', baked)} />
      <circle r={30} fill={cooked('#e2624f', '#c23625', '#3a1a14', baked)} />
      <circle r={28} fill={cooked('#fff6dc', color.cheese, '#5c4424', baked)} />
      {around(7, 17, 0.5).map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={i ? cx : 0} cy={i ? cy : 0} r={5.6} fill={cooked('#cf5a48', '#a82a1b', '#2b1410', baked)} />
          <circle cx={(i ? cx : 0) - 1.4} cy={(i ? cy : 0) - 1.6} r={1.7} fill="#fff" opacity={0.3} />
        </g>
      ))}
      {around(bubbles, 34, 0.2).map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={5} fill={cooked('#fffaf0', '#8a4f1f', '#1f130d', baked)} />
          <circle cx={cx - 1.2} cy={cy - 1.4} r={2} fill="#fff" opacity={0.45} />
        </g>
      ))}
    </g>
  )
}

/** A photo with something on its back. `x`, `y` is the middle. `flip` goes from 0 (front) to 1 (back). */
export function Photo({ x, y, width = 110, height = 130, turn = 0, flip = 0, peg = false, opacity = 1, back, children }: {
  x: number; y: number; width?: number; height?: number; turn?: number; flip?: number; peg?: boolean; opacity?: number
  back?: ReactNode; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const wide = Math.max(0.04, Math.abs(Math.cos(flip * Math.PI)))
  const behind = flip > 0.5
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${wide} 1)`} opacity={opacity}>
      <rect x={-width / 2 + 3} y={-height / 2 + 5} width={width} height={height} rx={5} fill="#0d231e" opacity={0.18} />
      <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={5} fill={behind ? '#fff3cf' : '#fffefa'} />
      {behind ? back : children}
      {peg && <rect x={-5} y={-height / 2 - 12} width={10} height={24} rx={3} fill={color.wood} stroke={color.woodDark} strokeWidth={1.5} />}
    </g>
  )
}

/** A line for hanging photos. */
export function Line({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g>
      <path d={`M${x} ${y}Q${x + width / 2} ${y + 10} ${x + width} ${y}`} stroke="#d9b06a" strokeWidth={4} fill="none" />
      <circle cx={x} cy={y} r={6} fill={color.woodDark} />
      <circle cx={x + width} cy={y} r={6} fill={color.woodDark} />
    </g>
  )
}

/** A box with a lock. `y` is where it stands, `open` lifts the lid. Children lie inside, around the middle of its edge. */
export function TestBox({ x, y, width = 190, height = 112, open = 0, text, children }: {
  x: number; y: number; width?: number; height?: number; open?: number; text?: string; children?: ReactNode
}) {
  const top = -height
  const lid = 30
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={width * 0.55} ry={8} fill="url(#ground)" />
      <g transform={`translate(${-width / 2} ${top}) rotate(${-open * 100}) translate(${width / 2} 0)`}>
        <path d={`M${-width / 2 - 5} 2V${-lid + 10}Q${-width / 2 - 5} ${-lid} ${-width / 2 + 8} ${-lid}H${width / 2 - 8}Q${width / 2 + 5} ${-lid} ${width / 2 + 5} ${-lid + 10}V2Z`} fill="#3f6f9c" />
        <path d={`M${-width / 2 + 6} ${-lid + 7}H${width / 2 - 6}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />
      </g>
      {open > 0.05 && <rect x={-width / 2 + 4} y={top - 5} width={width - 8} height={14} fill="#1d3b57" />}
      {children && <g transform={`translate(0 ${top})`}>{children}</g>}
      <rect x={-width / 2} y={top} width={width} height={height} rx={6} fill="#4b7fae" />
      <rect x={-width / 2 + 9} y={top + 9} width={width - 18} height={height - 18} rx={4} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={3} />
      <rect x={-17} y={top - 6} width={34} height={30} rx={5} fill={color.cheese} stroke="#b98a1f" strokeWidth={2} />
      <path d={`M0 ${top + 5}V${top + 14}`} stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
      {text && <text y={-height * 0.24} fontSize={25} fontWeight={750} textAnchor="middle" fill="#fff">{text}</text>}
    </g>
  )
}

/** The head of a guest, for groups and maps. `tone` draws a ring around it. */
export function GuestHead({ x, y, look, r = 20, hat = false, tone, opacity = 1 }: {
  x: number; y: number; look: number; r?: number; hat?: boolean; tone?: string; opacity?: number
}) {
  if (opacity <= 0) return null
  const l = looks[look % 7]!
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 20})`} opacity={opacity}>
      {tone && <circle r={24} fill={tone} />}
      <circle r={20} fill={l.shirt} />
      <path d="M-13-1V2Q-13 15 0 15T13 2V-1Q13-15 0-15T-13-1Z" fill={l.skin} />
      <path d="M-14 0Q-17-17 0-18T14 0Q12-8 5-9Q-5-6-9-9Q-13-6-14 0Z" fill={l.hairColor} />
      <circle cx={-5} cy={1} r={1.9} fill={color.ink} />
      <circle cx={5} cy={1} r={1.9} fill={color.ink} />
      <path d="M-4 7Q0 10 4 7" stroke={color.ink} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      {hat && (
        <g>
          <path d="M-12-10V-20Q-11-28 0-28T12-20V-10Z" fill="#3a3340" />
          <path d="M-12-14H12V-10H-12Z" fill={color.sauce} />
          <rect x={-20} y={-12} width={40} height={6} rx={3} fill="#3a3340" />
        </g>
      )}
    </g>
  )
}

/** A flag on a pole with a number. `x`, `y` is the foot of the pole. */
export function Flag({ x, y, tone, text, time, opacity = 1 }: { x: number; y: number; tone: string; text: string; time: number; opacity?: number }) {
  if (opacity <= 0) return null
  const w = Math.sin(time * 5 + x * 0.02) * 3
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse rx={13} ry={5} fill="#0d231e" opacity={0.35} />
      <path d="M0 0V-62" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      <path d={`M1-62Q14 ${-66 + w} 25-61T46 ${-60 + w}V${-32 + w}Q34 ${-30 - w} 24-33T1-34Z`} fill={tone} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
      <text x={22} y={-40} fontSize={22} fontWeight={750} textAnchor="middle" fill="#fff">{text}</text>
    </g>
  )
}

/** A big sheet with two axes. Children use the same coordinates as the scene and are cut off at the edge of the sheet. */
export function Graph({ x, y, width, height, across, up, children }: {
  x: number; y: number; width: number; height: number; across: string; up: string; children?: ReactNode
}) {
  const id = useId()
  return (
    <g>
      <rect x={x + 4} y={y + 6} width={width} height={height} rx={7} fill="#0d231e" opacity={0.2} />
      <rect x={x} y={y} width={width} height={height} rx={7} fill="#fffefa" />
      <clipPath id={id}><rect x={x + 34} y={y + 6} width={width - 40} height={height - 40} /></clipPath>
      <path d={`M${x + 34} ${y + 12}V${y + height - 34}H${x + width - 12}`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${x + 27} ${y + 20}L${x + 34} ${y + 11}L${x + 41} ${y + 20}M${x + width - 20} ${y + height - 41}L${x + width - 11} ${y + height - 34}L${x + width - 20} ${y + height - 27}`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={x + width / 2} y={y + height - 9} fontSize={21} fontWeight={650} textAnchor="middle" fill={color.ink}>{across}</text>
      <text transform={`translate(${x + 21} ${y + height / 2 - 14}) rotate(-90)`} fontSize={21} fontWeight={650} textAnchor="middle" fill={color.ink}>{up}</text>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  )
}

const slices = [[-0.42, -0.1, 20], [0.02, -0.18, -30], [0.44, -0.08, 50], [-0.2, 0.14, -10], [0.24, 0.15, 30]] as const
/** A pizza with ham, seen like the ones in Pizza.tsx. */
export function HamPizza({ x, y, size = 44, steam }: { x: number; y: number; size?: number; steam?: number }) {
  return (
    <g>
      <Pizza x={x} y={y} size={size} order={2} made={0.67} baked={1} steam={steam} />
      {slices.map(([sx, sy, turn]) => (
        <g key={turn} transform={`translate(${x + sx * size} ${y + sy * size}) scale(${size / 44}) rotate(${turn / 3})`}>
          <path d="M-9 1Q-7-5 0-4Q8-6 9 0Q6 5 0 4Q-7 6-9 1Z" fill="#c9647a" />
          <path d="M-8 0Q-6-5 0-4.4Q7-6 8-1Q5 3 0 2.4Q-6 4-8 0Z" fill="#ee9aa8" />
          <path d="M-5-1Q0-3 5-1.6" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  )
}
