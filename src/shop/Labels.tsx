import { STAGE } from './Kitchen'
import { fitSize, textWidth } from './measure'
import { color } from './palette'

export { textWidth } from './measure'

interface PlateProps {
  x: number
  y: number
  text: string
  size?: number
  opacity?: number
  fill?: string
  ink?: string
}

/** A name plate for a thing in the shop, or for the concept itself. */
export function Plate({ x, y, text, size = 25, opacity = 1, fill = color.ink, ink = color.paper }: PlateProps) {
  if (opacity <= 0) return null
  const width = textWidth(text, size) + size * 1.3
  return (
    <g transform={`translate(${x} ${y + (1 - opacity) * 8})`} opacity={opacity}>
      <rect x={-width / 2 + 2} y={-size * 0.86 + 3} width={width} height={size * 1.74} rx={7} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} y={-size * 0.86} width={width} height={size * 1.74} rx={7} fill={fill} />
      <text y={size * 0.35} fontSize={size} fontWeight={700} textAnchor="middle" fill={ink}>
        {text}
      </text>
    </g>
  )
}

interface BubbleProps {
  x: number
  /** The tip of the tail. */
  y: number
  text: string
  size?: number
  opacity?: number
  /** Moves the bubble sideways while the tail stays on the speaker. */
  shift?: number
}

export function Bubble({ x, y, text, size = 23, opacity = 1, shift = 0 }: BubbleProps) {
  if (opacity <= 0) return null
  const lines = text.split('\n')
  const width = Math.max(...lines.map((line) => textWidth(line, size))) + 32
  const height = lines.length * size * 1.25 + 18
  return (
    <g transform={`translate(${x} ${y}) scale(${0.85 + opacity * 0.15})`} opacity={opacity}>
      <path d="M-9-18L0 0L11-18Z" fill={color.paper} />
      <rect x={shift - width / 2} y={-height - 15} width={width} height={height} rx={12} fill={color.paper} />
      <text fontSize={size} fontWeight={600} textAnchor="middle" fill={color.ink}>
        {lines.map((line, i) => (
          <tspan key={i} x={shift} y={-height + size * (0.8 + i * 1.25) - 2}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  )
}

/** A tick or a cross in a circle. */
export function Mark({ x, y, ok, r = 17, opacity = 1 }: { x: number; y: number; ok: boolean; r?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${(r / 17) * (0.6 + opacity * 0.4)})`} opacity={opacity}>
      <circle r={17} fill={ok ? color.leaf : color.sauce} />
      <path d={ok ? 'M-8 0L-2 6L8-6' : 'M-6-6L6 6M6-6L-6 6'} stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  )
}

interface ArrowProps {
  from: readonly [number, number]
  to: readonly [number, number]
  opacity?: number
  stroke?: string
  /** 0 to 1: how much of the arrow has been drawn. */
  grow?: number
  width?: number
}

export function Arrow({ from, to, opacity = 1, stroke = color.ink, grow = 1, width = 4 }: ArrowProps) {
  if (opacity <= 0 || grow <= 0) return null
  const x = from[0] + (to[0] - from[0]) * grow
  const y = from[1] + (to[1] - from[1]) * grow
  const turn = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI
  return (
    <g opacity={opacity} stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${from[0]} ${from[1]}L${x} ${y}`} />
      <path d="M-11-8L0 0L-11 8" transform={`translate(${x} ${y}) rotate(${turn})`} />
    </g>
  )
}

/** A quick fade through white, for moments where the story starts over. */
export function Cut({ time, at }: { time: number; at: number[] }) {
  const opacity = Math.max(0, ...at.map((cut) => 1 - Math.abs(time - cut) / 0.35))
  return opacity > 0 ? <rect width={STAGE.width} height={STAGE.height} fill={color.paper} opacity={opacity} /> : null
}

interface NodeProps {
  /** Center of the box. */
  x: number
  y: number
  text: string
  size?: number
  width?: number
  height?: number
  fill?: string
  ink?: string
  stroke?: string
  dashed?: boolean
  opacity?: number
  mono?: boolean
}

/** A box with a word in it, for diagrams on the board. */
export function Node({
  x, y, text, size = 22, width, height = size * 1.75, fill = color.track, ink = color.ink, stroke = 'none',
  dashed = false, opacity = 1, mono = false,
}: NodeProps) {
  if (opacity <= 0) return null
  const wide = mono ? 1.15 : 1
  const w = width ?? textWidth(text, size) * wide + size * 1.2
  const fitted = width === undefined ? size : fitSize(text, size, (width - 8) / wide)
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-w / 2} y={-height / 2} width={w} height={height} rx={7} fill={fill} stroke={stroke} strokeWidth={3} strokeDasharray={dashed ? '6 5' : undefined} />
      <text className={mono ? 'code' : undefined} y={fitted * 0.35} fontSize={fitted} fontWeight={650} textAnchor="middle" fill={ink}>
        {text}
      </text>
    </g>
  )
}

/** A row of squares that fill up, to count pieces of work. */
export function Tally({ x, y, total, done, size = 26, gap = 7, fill = color.counter }: {
  x: number; y: number; total: number; done: number; size?: number; gap?: number; fill?: string | ((i: number) => string)
}) {
  return (
    <g>
      {Array.from({ length: total }, (_, i) => {
        const amount = Math.min(1, Math.max(0, done - i))
        return (
          <g key={i} transform={`translate(${x + i * (size + gap)} ${y})`}>
            <rect width={size} height={size} rx={5} fill={color.track} />
            {amount > 0 && <rect width={size} height={size} rx={5} fill={typeof fill === 'string' ? fill : fill(i)} opacity={amount} />}
          </g>
        )
      })}
    </g>
  )
}
