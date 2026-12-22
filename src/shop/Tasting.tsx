import { useId, type ReactNode } from 'react'
import { color } from './palette'
import { textWidth } from './measure'
import { Pizza } from './Pizza'

/** Things for parties, tests and practice: a fridge, test orders, keys, dials. */

/** A tall fridge. `x`, `y` is the middle of its bottom, `open` goes from 0 to 1. Children stand on its shelves, around 0, 0 at the bottom. */
export function Fridge({ x, y, open = 0, children }: { x: number; y: number; open?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={86} ry={8} fill="url(#ground)" />
      <path d="M-60 0V-10H-42V0ZM42 0V-10H60V0Z" fill={color.ink} />
      <rect x={-70} y={-268} width={140} height={262} rx={12} fill="#9db3b8" />
      <rect x={-60} y={-258} width={120} height={242} rx={6} fill="#eaf6fa" />
      <rect x={-60} y={-258} width={120} height={20} rx={6} fill="#fffbe0" />
      {[-178, -98].map((shelf) => <rect key={shelf} x={-60} y={shelf} width={120} height={6} fill="#a9c9d3" />)}
      {open > 0.05 && children}
      {/* The door turns on its left side. */}
      <g transform={`translate(-70 -268) scale(${1 - open * 1.28} 1)`}>
        <rect width={140} height={262} rx={12} fill={open > 0.78 ? '#c3d4d8' : '#d7e4e6'} />
        <rect x={8} y={8} width={124} height={246} rx={8} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={4} />
        <path d="M118 100V160" stroke="#6d868c" strokeWidth={9} strokeLinecap="round" />
        <path d="M24 30L24 120" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
      </g>
    </g>
  )
}

/** The order card of a test: a number, a pizza, and a tick or a cross once somebody has tasted it. */
export function TestCard({ x, y, n, order = 0, ok, size = 60, shown = 1, glow = 0, opacity = 1 }: {
  x: number; y: number; n: number; order?: number; ok?: boolean; size?: number; shown?: number; glow?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const s = size / 60
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      {glow > 0 && <rect x={-35} y={-35} width={70} height={70} rx={9} fill={color.cheese} opacity={glow} />}
      <rect x={-28} y={-27} width={60} height={60} rx={5} fill="#0d231e" opacity={0.16} />
      <rect x={-30} y={-30} width={60} height={60} rx={5} fill="#fffdf6" />
      <rect x={-30} y={-30} width={60} height={7} rx={3} fill={ok === undefined || shown < 0.5 ? color.muted : ok ? color.leaf : color.sauce} />
      <text x={-24} y={0} fontSize={22} fontWeight={750} fill={color.ink}>{n}</text>
      <Pizza x={0} y={16} size={21} order={order} baked={1} />
      {ok !== undefined && shown > 0 && (
        <g transform={`translate(17 -8) scale(${0.5 + shown * 0.5})`} opacity={shown}>
          <circle r={12} fill={ok ? color.leaf : color.sauce} />
          <path d={ok ? 'M-6 0L-1.5 4.5L6-4.5' : 'M-4.5-4.5L4.5 4.5M4.5-4.5L-4.5 4.5'} stroke="#fff" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      )}
    </g>
  )
}

/** One pizza with a different topping on each side. */
export function HalfPizza({ x, y, size = 44, left = 0, right = 1 }: { x: number; y: number; size?: number; left?: number; right?: number }) {
  const id = useId()
  return (
    <g transform={`translate(${x} ${y})`}>
      <Pizza x={0} y={0} size={size} order={left} baked={1} />
      <clipPath id={id}><rect x={0} y={-size} width={size * 1.1} height={size * 2} /></clipPath>
      <g clipPath={`url(#${id})`}><Pizza x={0} y={0} size={size} order={right} baked={1} /></g>
      <path d={`M0 ${-size * 0.38}V${size * 0.4}`} stroke="#8a5a2c" strokeWidth={size * 0.05} strokeLinecap="round" />
    </g>
  )
}

/** A door key. `x`, `y` is the middle of its ring, the teeth point down. */
export function Key({ x, y, tone = '#f2b632', turn = 0, size = 1, opacity = 1 }: { x: number; y: number; tone?: string; turn?: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity} fill="none" strokeLinecap="round">
      <path d="M0 12V48M0 46H13M0 34H10" stroke="#0d231e" strokeOpacity={0.35} strokeWidth={11} />
      <circle r={12} stroke="#0d231e" strokeOpacity={0.35} strokeWidth={11} />
      <circle r={12} stroke={tone} strokeWidth={7} />
      <path d="M0 12V48M0 46H13M0 34H10" stroke={tone} strokeWidth={7} />
    </g>
  )
}

/** A closed padlock. `x`, `y` is the middle of its body. */
export function Padlock({ x, y, size = 1, opacity = 1 }: { x: number; y: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d="M-12-12V-24Q-12-37 0-37T12-24V-12" stroke="#7f959b" strokeWidth={7} fill="none" />
      <rect x={-21} y={-15} width={42} height={33} rx={6} fill="#f2b632" stroke="#a8741a" strokeWidth={2.5} />
      <circle cy={-2} r={5} fill={color.ink} />
      <path d="M0 0V9" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

/** A panel of round dials, such as the numbers inside a model. `turn` is an angle for each dial. */
export function Dials({ x, y, columns, rows, step = 44, turn }: {
  x: number; y: number; columns: number; rows: number; step?: number; turn: (index: number) => number
}) {
  const r = step * 0.39
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-10} y={-10} width={columns * step + 20} height={rows * step + 20} rx={12} fill="#22312d" />
      {Array.from({ length: columns * rows }, (_, i) => (
        <g key={i} transform={`translate(${(i % columns) * step + step / 2} ${Math.floor(i / columns) * step + step / 2})`}>
          <circle r={r} fill="#dbe6e7" />
          <path d={`M0 ${-r + 2}V${-r + 5}`} stroke="#7f959b" strokeWidth={3} />
          <path d={`M0 2V${-r * 0.72}`} stroke={color.sauce} strokeWidth={4} strokeLinecap="round" transform={`rotate(${turn(i)})`} />
          <circle r={3} fill={color.ink} />
        </g>
      ))}
    </g>
  )
}

/** An example to practise with: a guest asks, the shop answers. */
export function ExampleCard({ x, y, turn = 0, tone = color.leaf, bad = false, size = 1, opacity = 1 }: {
  x: number; y: number; turn?: number; tone?: string; bad?: boolean; size?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      <rect x={-39} y={-26} width={84} height={58} rx={5} fill="#0d231e" opacity={0.16} />
      <rect x={-42} y={-29} width={84} height={58} rx={5} fill="#fffdf6" stroke="#cdbf98" strokeWidth={1.5} />
      <path d="M-34-22H8Q12-22 12-18V-8Q12-4 8-4H-24L-31 2V-4Q-36-4-36-8V-18Q-36-22-34-22Z" fill="#c9d7d2" />
      <path d="M-8 3H32Q36 3 36 7V18Q36 22 32 22H31V28L24 22H-8Q-12 22-12 18V7Q-12 3-8 3Z" fill={bad ? color.sauce : tone} />
      {bad
        ? <path d="M6 7L18 18M18 7L6 18" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
        : <path d="M6 11Q12 19 18 11" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" fill="none" />}
    </g>
  )
}

/** Flags on a string for a party. */
export function Garland({ x = 0, y, width = 960, time, opacity = 1 }: { x?: number; y: number; width?: number; time: number; opacity?: number }) {
  if (opacity <= 0) return null
  const count = Math.round(width / 48)
  const tones = [color.sauce, color.cheese, color.leaf, '#4b6cb0', '#cf5f8a']
  const drop = (t: number) => Math.sin(((t * 3) % 1) * Math.PI) * 26
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d={[0, 1, 2].map((i) => `M${(i * width) / 3} 0Q${((i + 0.5) * width) / 3} 52 ${((i + 1) * width) / 3} 0`).join('')} stroke={color.woodDark} strokeWidth={3} fill="none" />
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count
        return <path key={i} d="M-13 0H13L0 30Z" fill={tones[i % tones.length]} transform={`translate(${t * width} ${drop(t)}) rotate(${Math.sin(time * 2 + i) * 6})`} />
      })}
    </g>
  )
}

const pips = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]] as const

/** A die, for everything that is luck. */
export function Die({ x, y, value, size = 70, turn = 0 }: { x: number; y: number; value: 1 | 2 | 3 | 4 | 5 | 6; size?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size / 70})`}>
      <rect x={-32} y={-31} width={70} height={70} rx={14} fill="#0d231e" opacity={0.2} />
      <rect x={-35} y={-35} width={70} height={70} rx={14} fill="#fffdf6" stroke="#cdbf98" strokeWidth={3} />
      {pips[value].map(([px, py], i) => <circle key={i} cx={px * 18} cy={py * 18} r={7} fill={color.sauce} />)}
    </g>
  )
}

/** A frame around text from strangers. The words inside are only data. */
export function DataFrame({ x, y, width, height, text, opacity = 1, children }: {
  x: number; y: number; width: number; height: number; text: string; opacity?: number; children?: ReactNode
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {children}
      {opacity > 0 && (
        <g opacity={opacity}>
          <rect width={width} height={height} rx={10} fill="none" stroke="#2f6f94" strokeWidth={6} strokeDasharray="16 9" />
          <rect x={14} y={-17} width={textWidth(text, 22) + 24} height={34} rx={7} fill="#2f6f94" />
          <text x={26} y={8} fontSize={22} fontWeight={700} fill="#fff">{text}</text>
        </g>
      )}
    </g>
  )
}
