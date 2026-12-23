import type { ReactNode } from 'react'
import { ease } from '../engine/timeline'
import { COUNTER_Y, STAGE } from './Kitchen'
import { Tally } from './Labels'
import { fitSize } from './measure'
import { color } from './palette'

/** Things that show how data is kept: slips on strings, lanterns, letter boxes, lamps, a town and a cellar. */

export type Point = readonly [number, number]

/** Where the line from the middle of a box to another point leaves that box. */
export function edgeOf(from: Point, to: Point, width: number, height: number): Point {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const part = Math.min(dx ? width / 2 / Math.abs(dx) : Infinity, dy ? height / 2 / Math.abs(dy) : Infinity, 0.5)
  return [from[0] + dx * part, from[1] + dy * part]
}

/** The same for a circle. */
export function rimOf(from: Point, to: Point, r: number): Point {
  const far = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1
  return [from[0] + ((to[0] - from[0]) / far) * r, from[1] + ((to[1] - from[1]) / far) * r]
}

/** A line between two boxes (or circles, with `r`). It starts and ends at their edges. */
export function Link({ from, to, box = [70, 50], r, stroke = color.woodDark, width = 5, grow = 1, opacity = 1, dashed = false, arrow = false }: {
  from: Point; to: Point; box?: readonly [number, number]; r?: number; stroke?: string; width?: number; grow?: number; opacity?: number; dashed?: boolean; arrow?: boolean
}) {
  if (grow <= 0 || opacity <= 0) return null
  const a = r === undefined ? edgeOf(from, to, ...box) : rimOf(from, to, r)
  const b = r === undefined ? edgeOf(to, from, ...box) : rimOf(to, from, r)
  const [x, y] = [a[0] + (b[0] - a[0]) * grow, a[1] + (b[1] - a[1]) * grow]
  const turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
  return (
    <g opacity={opacity} stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${a[0]} ${a[1]}L${x} ${y}`} strokeDasharray={dashed ? '3 11' : undefined} />
      {arrow && <path d="M-13-9L0 0L-13 9" transform={`translate(${x} ${y}) rotate(${turn})`} />}
    </g>
  )
}

/** Two things change places. One goes up in a wide bow, the other one a little to the other side, so that they never cover each other. */
export function trade(a: Point, b: Point, amount: number, up = 85, down = 20): [Point, Point] {
  const t = ease(amount)
  const far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const [nx, ny] = [-(b[1] - a[1]) / far, (b[0] - a[0]) / far]
  const side = Math.sin(t * Math.PI)
  const [first, second] = ny > 0 ? [side * down, side * up] : [side * up, side * down]
  return [
    [a[0] + (b[0] - a[0]) * t + nx * first, a[1] + (b[1] - a[1]) * t + ny * first],
    [b[0] + (a[0] - b[0]) * t - nx * second, b[1] + (a[1] - b[1]) * t - ny * second],
  ]
}

/** An order slip on a pin. `x`, `y` is its middle. */
export function OrderSlip({ x, y, text, width = 70, height = 50, size = 28, tone = color.sauce, fill = '#fffdf6', ring = 0, turn = 0, pin = true, opacity = 1 }: {
  x: number; y: number; text: string; width?: number; height?: number; size?: number; tone?: string; fill?: string
  /** A thick border: we are looking at this one. */
  ring?: number; turn?: number; pin?: boolean; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      <rect x={-width / 2 + 3} y={-height / 2 + 4} width={width} height={height} rx={5} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={5} fill={fill} stroke="#d9cba6" strokeWidth={1.5} />
      <path d={`M${-width / 2} ${-height / 2 + 9}v-4q0-5 5-5h${width - 10}q5 0 5 5v4Z`} fill={tone} />
      <text y={4 + size * 0.36} fontSize={fitSize(text, size, width - 8)} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>
      {pin && <circle cy={-height / 2 + 4} r={5.5} fill={color.cheese} stroke="#a8741a" strokeWidth={1.5} />}
      {ring > 0 && <rect x={-width / 2 - 5} y={-height / 2 - 5} width={width + 10} height={height + 10} rx={9} fill="none" stroke={color.sauce} strokeWidth={6} opacity={ring} />}
    </g>
  )
}

/** A closed pizza box with a number on its front. `y` is the surface it stands on. */
export function NumberBox({ x, y, n, width = 52, opacity = 1 }: { x: number; y: number; n: number; width?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const r = width / 2
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d={`M${-r + 5}-37H${r - 5}L${r}-28H${-r}Z`} fill="#f6e3bf" />
      <rect x={-r} y={-28} width={width} height={28} rx={2} fill="#e9c48d" />
      <rect x={-r} y={-28} width={width} height={4} fill="#c99c5c" />
      <text y={-5} fontSize={fitSize(String(n), 23, width - 4)} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
    </g>
  )
}

/** A counter that is divided into places. `x` is its left edge. */
export function PlaceBench({ x, places, step, tone, lit, opacity = 1 }: { x: number; places: number; step: number; tone?: string; lit?: (place: number) => boolean; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <rect x={x} y={COUNTER_Y + 8} width={places * step} height={STAGE.shop - COUNTER_Y - 8} fill={tone ?? 'url(#front)'} />
      {Array.from({ length: places }, (_, i) => (
        <g key={i} transform={`translate(${x + i * step} 0)`}>
          <rect x={4} y={290} width={step - 8} height={62} rx={4} fill="#0d231e" opacity={0.22} />
          {i > 0 && <path d={`M0 ${COUNTER_Y - 7}V${COUNTER_Y + 12}`} stroke="#8fa8a0" strokeWidth={3} />}
        </g>
      ))}
      <rect x={x - 5} y={COUNTER_Y - 7} width={places * step + 10} height={19} rx={5} fill="url(#marble)" />
      {Array.from({ length: places }, (_, i) => (
        <g key={i}>
          {i > 0 && <path d={`M${x + i * step} ${COUNTER_Y - 6}V${COUNTER_Y + 11}`} stroke="#8fa8a0" strokeWidth={3} />}
          {lit?.(i) && <rect x={x + i * step + 4} y={COUNTER_Y - 42} width={step - 8} height={36} rx={5} fill="none" stroke={color.sauce} strokeWidth={3.5} strokeDasharray="6 5" />}
        </g>
      ))}
    </g>
  )
}

export type ToppingKind = 'basil' | 'corn' | 'tomato' | 'cheese' | 'olive' | 'mushroom'
const outline: Record<ToppingKind, string> = {
  basil: 'M-30 14Q-26-20 6-26Q26-28 32-22Q34-4 20 10Q2 28-30 14Z',
  corn: 'M-32 4Q-30-16-4-18Q26-18 34 0Q26 18-4 18Q-30 18-32 4Z',
  tomato: 'M0-20Q28-26 28 2Q26 26 0 26T-28 2Q-28-26 0-20Z',
  cheese: 'M-34 20V0L28-22Q36-14 34-2V20Z',
  olive: 'M-22 0Q-22-24 0-24T22 0T0 24T-22 0Z',
  mushroom: 'M-30 0Q-28-26 0-26T30 0Q30 6 24 6H10V20Q10 26 4 26H-4Q-10 26-10 20V6H-24Q-30 6-30 0Z',
}

/** A wooden token in the shape of a topping, or the empty hole for it. About 68 x 52, `x`, `y` is its middle. */
export function Topping({ kind, x, y, size = 1, hole = false, opacity = 1 }: { kind: ToppingKind; x: number; y: number; size?: number; hole?: boolean; opacity?: number }) {
  if (opacity <= 0) return null
  if (hole) {
    return (
      <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
        <path d={outline[kind]} fill="#6b431f" stroke="#54330f" strokeWidth={3} strokeLinejoin="round" />
      </g>
    )
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d={outline[kind]} fill={{ basil: '#2f9a58', corn: '#f2b632', tomato: '#d8412f', cheese: '#ffd66b', olive: '#4d4560', mushroom: '#fbf3e2' }[kind]} stroke="#0d231e" strokeOpacity={0.45} strokeWidth={2.5} strokeLinejoin="round" />
      {kind === 'basil' && <path d="M-26 12Q0 2 24-18M-6 5L-4-12M8-4L10-18M-4 6L12 8" stroke="#bfe6b8" strokeWidth={3} strokeLinecap="round" fill="none" />}
      {kind === 'corn' && <path d="M-18-12V13M-6-15V15M6-15V15M18-12V13M-28-2H28M-28 7H26" stroke="#c98a1a" strokeWidth={2.5} fill="none" />}
      {kind === 'tomato' && <path d="M0-18L-12-26M0-18L12-26M0-18V-28M0-18L-15-14M0-18L15-14" stroke="#1f6e43" strokeWidth={5} strokeLinecap="round" />}
      {kind === 'cheese' && <g><path d="M-34 0L28-22Q36-14 34-2Z" fill="#fff0b8" /><circle cx={-14} cy={11} r={4.5} fill="#d9930d" /><circle cx={6} cy={7} r={5.5} fill="#d9930d" /><circle cx={23} cy={12} r={4} fill="#d9930d" /></g>}
      {kind === 'olive' && <g><circle r={8} fill={color.sauce} /><path d="M-13-8Q-10-16-2-17" stroke="#fff" strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" fill="none" /></g>}
      {kind === 'mushroom' && <g><path d="M-24 5H24" stroke="#b98d52" strokeWidth={3} strokeLinecap="round" /><circle cx={-10} cy={-10} r={4} fill="#dcc79d" /><circle cx={8} cy={-14} r={5} fill="#dcc79d" /></g>}
    </g>
  )
}

/** A round wall clock. */
export function WallClock({ x, y, hour, minute = 0, r = 30 }: { x: number; y: number; hour: number; minute?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 30})`}>
      <circle cx={2} cy={3} r={34} fill="#0d231e" opacity={0.18} />
      <circle r={34} fill={color.ink} />
      <circle r={28} fill="#fffdf6" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0-25V-21" stroke={color.inkSoft} strokeWidth={i % 3 ? 2 : 4} transform={`rotate(${i * 30})`} />)}
      <path d="M0 3V-12" stroke={color.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(hour + minute / 60) * 30})`} />
      <path d="M0 4V-20" stroke={color.sauce} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${minute * 6})`} />
      <circle r={4} fill={color.ink} />
    </g>
  )
}

/** A wooden sign with a name. `x`, `y` is its middle. */
export function WoodSign({ x, y, text, width = 122, height = 44, size = 22, tone = color.wood, ink = '#fff', ring = 0, opacity = 1 }: {
  x: number; y: number; text: string; width?: number; height?: number; size?: number; tone?: string; ink?: string; ring?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2 + 3} y={-height / 2 + 4} width={width} height={height} rx={7} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={7} fill={tone} />
      <rect x={-width / 2 + 4} y={-height / 2 + 4} width={width - 8} height={height - 8} rx={5} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />
      <circle cy={-height / 2 + 1} r={4.5} fill={color.ink} />
      <text y={size * 0.37} fontSize={fitSize(text, size, width - 8)} fontWeight={700} textAnchor="middle" fill={ink}>{text}</text>
      {ring > 0 && <rect x={-width / 2 - 5} y={-height / 2 - 5} width={width + 10} height={height + 10} rx={11} fill="none" stroke={color.sauce} strokeWidth={6} opacity={ring} />}
    </g>
  )
}

/** The terrace at night. Lanterns hang from the beam at the top. */
export function Terrace({ children }: { children?: ReactNode }) {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#night)" />
      <g fill="#fff">
        {[[60, 60], [150, 130], [44, 190], [290, 150], [420, 60], [520, 118], [700, 66], [760, 160], [900, 96], [930, 200], [640, 200], [340, 230]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.8} />)}
      </g>
      <path d="M0 318V262H70V236H150V282H232V250H330V292H430V246H500V276H610V240H690V288H790V254H880V230H960V318Z" fill="#1c2848" />
      <g fill="#ffcf70">
        {[[20, 276], [44, 276], [92, 252], [118, 268], [254, 266], [290, 266], [450, 262], [474, 280], [632, 256], [656, 272], [812, 270], [900, 246], [926, 262]].map(([x, y]) => <rect key={x} x={x} y={y} width={8} height={11} />)}
      </g>
      <rect y={318} width={STAGE.width} height={50} fill="#6d5a6b" />
      <path d="M0 318H960M0 342H960M60 318L40 342M190 318L176 342M320 318L312 342M450 318L446 342M580 318L582 342M710 318L718 342M840 318L854 342M120 342L96 368M280 342L266 368M440 342L434 368M600 342L604 368M760 342L774 368M900 342L920 368" stroke="#54445a" strokeWidth={2.5} />
      <rect width={STAGE.width} height={14} fill={color.woodDark} />
      <rect width={STAGE.width} height={5} fill={color.wood} />
      {children}
    </g>
  )
}

/** A round paper lantern with a number. */
export function Lantern({ x, y, text, r = 21, ring = 0, tone = '#ffd98a', opacity = 1 }: { x: number; y: number; text: string; r?: number; ring?: number; tone?: string; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle r={r * 2.1} fill="url(#lamp)" opacity={0.65} />
      <circle r={r} fill={tone} stroke="#a8741a" strokeWidth={2.5} />
      <path d={`M${-r * 0.92} ${-r * 0.4}H${r * 0.92}M${-r * 0.92} ${r * 0.4}H${r * 0.92}`} stroke="#c98a1a" strokeOpacity={0.35} strokeWidth={2} />
      <text y={r * 0.42} fontSize={r * 1.2} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>
      {ring > 0 && <circle r={r + 5} fill="none" stroke="#ff6b52" strokeWidth={6} opacity={ring} />}
    </g>
  )
}

/** A box with one letter. `end` puts a small flag on it: a whole name ends here. */
export function LetterBox({ x, y, letter, size = 44, tone = '#fffdf6', ink = color.ink, end = 0, ring = 0, opacity = 1, dashed = false }: {
  x: number; y: number; letter: string; size?: number; tone?: string; ink?: string; end?: number; ring?: number; opacity?: number; dashed?: boolean
}) {
  if (opacity <= 0) return null
  const r = size / 2
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-r} y={-r} width={size} height={size} rx={6} fill={tone} stroke={dashed ? color.sauce : '#0d231e'} strokeOpacity={dashed ? 1 : 0.35} strokeWidth={dashed ? 4 : 2} strokeDasharray={dashed ? '7 5' : undefined} />
      <text y={size * 0.23} fontSize={size * 0.64} fontWeight={750} textAnchor="middle" fill={ink}>{letter}</text>
      {end > 0 && (
        <g transform={`translate(${r - 1} ${-r + 1}) scale(${end})`}>
          <circle r={11} fill={color.sauce} stroke="#fff" strokeWidth={2.5} />
          <path d="M-5 0L-1 4L5-4" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      )}
      {ring > 0 && <rect x={-r - 4} y={-r - 4} width={size + 8} height={size + 8} rx={9} fill="none" stroke={color.cheese} strokeWidth={5} opacity={ring} />}
    </g>
  )
}

/** Green ground with trees and a pond, seen from above like a map. */
export function MapGround({ children }: { children?: ReactNode }) {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#bfe0b4" />
      <g fill="#a9d29c">
        {[[60, 60, 70], [250, 330, 90], [720, 330, 80], [900, 40, 90], [450, 30, 60]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r! * 0.5} />)}
      </g>
      <path d="M440 184Q452 154 510 156Q566 144 606 164Q640 180 620 202Q590 220 530 214Q470 220 448 206Q434 198 440 184Z" fill="#8cc7e0" stroke="#6aaccb" strokeWidth={4} />
      <path d="M474 182q14-8 28 0t28 0M546 198q12-7 24 0t24 0" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.8} />
      {[[34, 64], [92, 330], [236, 36], [430, 336], [690, 40], [930, 250], [700, 350], [908, 336], [740, 244]].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <rect x={-3} y={0} width={6} height={12} fill={color.woodDark} />
          <circle cy={-8} r={16} fill="#4f9a5b" />
          <circle cx={-5} cy={-13} r={6} fill="#7cbd80" />
        </g>
      ))}
      {children}
    </g>
  )
}

/** A small house with a name, for a map. `x`, `y` is its middle, about 84 x 80 with the name. */
export function MapHouse({ x, y, name, tone, shop = false, opacity = 1 }: { x: number; y: number; name: string; tone: string; shop?: boolean; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse cy={18} rx={42} ry={7} fill="#0d231e" opacity={0.18} />
      <rect x={-31} y={-20} width={62} height={38} fill="#fff4dc" />
      {shop
        ? <g>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-36 + i * 14.4}-32h14.4v14a7.2 6 0 0 1-14.4 0Z`} fill={i % 2 ? '#fffaf0' : tone} />)}</g>
        : <path d="M-40-18L0-44L40-18Z" fill={tone} />}
      <rect x={-20} y={-8} width={14} height={13} fill="#9fd3ea" />
      <rect x={6} y={-8} width={14} height={26} fill={color.woodDark} />
      <rect x={-41} y={19} width={82} height={27} rx={6} fill={color.ink} />
      <text y={39.5} fontSize={fitSize(name, 21, 74)} fontWeight={700} textAnchor="middle" fill="#fff">{name}</text>
    </g>
  )
}

/** The courier on a scooter, small. `x`, `y` is the ground under it. */
export function Scooter({ x, y, time, moving = false, facing = 1, size = 1, opacity = 1 }: { x: number; y: number; time: number; moving?: boolean; facing?: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y + (moving ? Math.sin(time * 18) : 0)}) scale(${size * facing} ${size})`} opacity={opacity}>
      <ellipse rx={32} ry={5} fill="#0d231e" opacity={0.25} />
      <rect x={-36} y={-42} width={24} height={22} rx={3} fill={color.cheese} stroke="#a8741a" strokeWidth={2} />
      <path d="M-26-16H-4L2-8H14L22-34H16" stroke={color.sauce} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-4-20L-6-40Q-4-46 2-44L6-32L18-34M-4-20L8-20L8-8" stroke="#2c3f5c" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={1} cy={-55} r={9.5} fill="#e6b48e" />
      <path d="M-10-55Q-10-67 1-67T12-57H-10Z" fill={color.sauce} />
      {[-22, 20].map((wx) => (
        <g key={wx}>
          <circle cx={wx} cy={-7} r={8} fill={color.ink} />
          <circle cx={wx} cy={-7} r={3} fill="#c9d7d2" />
        </g>
      ))}
    </g>
  )
}

/** The floor between the kitchen and the cellar below it. */
export const FLOOR = { kitchen: 200, slab: 12, cellar: 360 }
/** The kitchen above, the cellar below, and the stairs between them on the right. */
export function TwoFloors({ children }: { children?: ReactNode }) {
  const steps = 7
  const [left, right] = [664, 846]
  return (
    <g>
      <rect width={STAGE.width} height={FLOOR.kitchen} fill="url(#wall)" />
      <rect width={STAGE.width} height={FLOOR.kitchen} fill="url(#tiles)" />
      <rect y={FLOOR.kitchen} width={STAGE.width} height={STAGE.shop - FLOOR.kitchen} fill="#a9705c" />
      <rect y={FLOOR.kitchen} width={STAGE.width} height={STAGE.shop - FLOOR.kitchen} fill="url(#bricks)" />
      <rect y={FLOOR.kitchen} width={STAGE.width} height={STAGE.shop - FLOOR.kitchen} fill="#1b1310" opacity={0.28} />
      <rect y={FLOOR.cellar - 6} width={STAGE.width} height={14} fill="#7d8883" />
      <rect y={FLOOR.kitchen} width={left} height={FLOOR.slab} fill={color.wood} />
      <rect y={FLOOR.kitchen} width={left} height={5} fill="#c78f5a" />
      <rect x={right + 34} y={FLOOR.kitchen} width={STAGE.width - right - 34} height={FLOOR.slab} fill={color.wood} />
      {Array.from({ length: steps }, (_, i) => {
        const step = (right - left) / steps
        const rise = (FLOOR.cellar - 6 - FLOOR.kitchen) / steps
        return <rect key={i} x={left + i * step} y={FLOOR.kitchen + i * rise} width={step + 1} height={FLOOR.cellar - 6 - FLOOR.kitchen - i * rise} fill={i % 2 ? '#8a5a35' : '#9a683f'} />
      })}
      {Array.from({ length: steps }, (_, i) => {
        const step = (right - left) / steps
        const rise = (FLOOR.cellar - 6 - FLOOR.kitchen) / steps
        return <rect key={i} x={left + i * step - 2} y={FLOOR.kitchen + i * rise} width={step + 5} height={6} rx={2} fill="#d3a06a" />
      })}
      {children}
    </g>
  )
}

/** A bulb with a number under it. It hangs from a wire at `y`. */
export function Bulb({ x, y, n, on = 0, ring = 0, tone = color.sauce }: { x: number; y: number; n: number; on?: number; ring?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-4V8" stroke={color.ink} strokeWidth={5} />
      {on > 0 && <circle cy={28} r={42} fill="url(#lamp)" opacity={on} />}
      <circle cy={28} r={18} fill={on > 0.5 ? '#ffe27a' : '#71808a'} stroke={on > 0.5 ? '#f2a516' : '#46525a'} strokeWidth={3} />
      {on > 0.5
        ? <path d="M-6 32L-3 24L0 32L3 24L6 32" stroke="#c9780a" strokeWidth={2.5} strokeLinejoin="round" fill="none" />
        : <path d="M-7 21L7 35M7 21L-7 35" stroke="#46525a" strokeWidth={3} strokeLinecap="round" />}
      <rect x={-8} y={5} width={16} height={9} rx={2} fill={color.ink} />
      <text y={72} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{n}</text>
      {ring > 0 && <circle cy={28} r={25} fill="none" stroke={tone} strokeWidth={6} opacity={ring} />}
    </g>
  )
}

/** One line on the board: a name, one square for every step, and the number of steps so far. */
export function CountRow({ y, name, total, done, tone = color.sauce, size = 34, x = 200, room = 160, opacity = 1 }: {
  y: number; name: string; total: number; done: number; tone?: string; size?: number; x?: number; room?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <text x={28} y={y + 9} fontSize={fitSize(name, 25, room)} fontWeight={650} fill={color.ink}>{name}</text>
      <Tally x={x} y={y - size / 2} total={total} done={done} size={size} gap={9} fill={tone} />
      <text x={x + total * (size + 9) + 14} y={y + 11} fontSize={32} fontWeight={750} fill={tone}>{Math.floor(done + 0.01)}</text>
    </g>
  )
}

/** A low jar with a name. `y` is the surface it stands on. 92 wide, 64 tall. `ghost` is only its empty place. */
export function LowJar({ x, y, text, tone, ghost = false, ring = 0, opacity = 1 }: { x: number; y: number; text: string; tone: string; ghost?: boolean; ring?: number; opacity?: number }) {
  if (opacity <= 0) return null
  if (ghost) return <rect x={x - 42} y={y - 58} width={84} height={58} rx={9} fill="none" stroke="#e8c9b4" strokeOpacity={0.7} strokeWidth={2.5} strokeDasharray="6 6" opacity={opacity} />
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-46} y={-56} width={92} height={56} rx={9} fill="#eaf5f1" stroke="#a9c4bc" strokeWidth={2} />
      <path d="M-41-46H41V-10Q41-5 36-5H-36Q-41-5-41-10Z" fill={tone} />
      <rect x={-46} y={-40} width={92} height={27} fill="#fffdf6" />
      <text y={-19} fontSize={fitSize(text, 21, 87)} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
      <rect x={-40} y={-64} width={80} height={11} rx={4} fill={color.counterDark} />
      {ring > 0 && <rect x={-51} y={-69} width={102} height={74} rx={12} fill="none" stroke={color.sauce} strokeWidth={6} opacity={ring} />}
    </g>
  )
}

/** The front of the shop in the evening. The lamps hang from the wire at the top. */
export function EveningFront({ door = 480, children }: { door?: number; children?: ReactNode }) {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#5a4258" />
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#bricks)" />
      <rect y={318} width={STAGE.width} height={28} fill="#3d3247" />
      <rect y={346} width={STAGE.width} height={22} fill="#4a4658" />
      <rect y={346} width={STAGE.width} height={4} fill="#6d687e" />
      <rect x={door - 72} y={182} width={144} height={166} rx={5} fill={color.woodDark} />
      <rect x={door - 62} y={192} width={124} height={156} fill="#ffcf70" />
      <rect x={door - 58} y={196} width={56} height={152} fill="#fff0c2" />
      <rect x={door + 2} y={196} width={56} height={152} fill="#fff0c2" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${door - 84 + i * 24} 148h24v30a12 9 0 0 1-24 0Z`} fill={i % 2 ? '#fffaf0' : color.sauce} />)}
      <circle cx={door - 9} cy={278} r={4.5} fill={color.woodDark} />
      <circle cx={door + 9} cy={278} r={4.5} fill={color.woodDark} />
      {children}
    </g>
  )
}

/** The thick guest book on its stand. Open, it shows names; `out` is the one that is crossed out. */
export function GuestBook({ x, open = 0, names = [], out, cross = 0, missing }: { x: number; open?: number; names?: readonly string[]; out?: string; cross?: number; missing?: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-8 262H8L14 350H-14Z" fill={color.woodDark} />
      <rect x={-34} y={344} width={68} height={10} rx={3} fill={color.woodDark} />
      <path d="M-58 264H58L50 252H-50Z" fill={color.wood} />
      {open < 0.5
        ? (
          <g>
            <rect x={-46} y={206} width={92} height={46} rx={5} fill="#8a2f26" />
            <rect x={-40} y={212} width={86} height={32} fill="#f3e6c8" />
            {[218, 224, 230, 236].map((y) => <path key={y} d={`M-40 ${y}H46`} stroke="#cbb88e" strokeWidth={1.5} />)}
            <rect x={-46} y={202} width={92} height={10} rx={4} fill="#b8432f" />
          </g>
        )
        : (
          <g transform="translate(0 254) scale(0.8) translate(0 -254)">
            <path d="M-84 126Q-40 112 0 130Q40 112 84 126V250Q40 238 0 254Q-40 238-84 250Z" fill="#8a2f26" />
            <path d="M-77 124Q-38 112 0 128Q38 112 77 124V242Q38 231 0 246Q-38 231-77 242Z" fill="#fffaf0" />
            <path d="M0 128V246" stroke="#cbb88e" strokeWidth={3} />
            {names.map((name, i) => (
              <g key={name}>
                <text x={-66} y={158 + i * 32} fontSize={27} fontWeight={700} fill={color.ink}>{name}</text>
                {name === out && cross > 0 && <path d={`M-70 ${149 + i * 32}h${58 * cross}`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" />}
              </g>
            ))}
            {missing && <text x={38} y={190} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.sauce}>{missing}?</text>}
          </g>
        )}
    </g>
  )
}
