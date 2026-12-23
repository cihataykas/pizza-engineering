import { memo, type ReactNode } from 'react'
import { mix } from '../engine/timeline'
import { STAGE } from './Kitchen'
import { textWidth } from './measure'
import { color } from './palette'
import { looks } from './People'
import { Pizza } from './Pizza'

/** Things that are put in order, searched and counted, and the maps for finding a way. */

type Point = readonly [x: number, y: number]

/** Somebody seen from behind, who reaches for something in front of them. `hands` are places in the scene. */
export function BackPerson({ x, y = 362, look, time, hands, walking = false }: {
  x: number; y?: number; look: number; time: number; hands: readonly [Point, Point]; walking?: boolean
}) {
  const l = looks[look]!
  const step = walking ? Math.sin(time * 11) : 0
  const bob = walking ? Math.abs(step) * -3 : Math.sin(time * 2.2)
  const arm = (side: -1 | 1, [hx, hy]: Point) => {
    const [dx, dy] = [hx - x, hy - y - bob]
    return (
      <g>
        <path d={`M${side * 25} -90Q${dx + side * 14} ${mix(-90, dy, 0.35)} ${dx} ${dy}`} stroke={l.shirt} strokeWidth={14} strokeLinecap="round" fill="none" style={{ filter: 'brightness(0.9)' }} />
        <circle cx={dx} cy={dy} r={8} fill={l.skin} />
      </g>
    )
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={40} ry={8} fill="url(#ground)" />
      {([-1, 1] as const).map((side) => (
        <g key={side} transform={`rotate(${side * step * 14} ${side * 11} -46)`}>
          <path d={`M${side * 11} -50V-8`} stroke={l.pants} strokeWidth={17} />
          <path d={`M${side * 11 - 10} -8H${side * 11 + 10}V-2Q${side * 11} 2 ${side * 11 - 10} -2Z`} fill={color.ink} />
        </g>
      ))}
      <g transform={`translate(0 ${bob})`}>
        <rect x={-7} y={-128} width={14} height={18} fill={l.skin} />
        <path d="M-29-44V-88Q-29-116 0-116T29-88V-44Q0-39-29-44Z" fill={l.shirt} />
        {l.detail === 'vest' && <path d="M-28-44V-88Q-27-108-12-115Q0-110 12-115Q27-108 28-88V-44Q0-39-28-44Z" fill={color.ink} />}
        {l.detail === 'vest' && <path d="M-20-66H20" stroke="#fff" strokeOpacity={0.3} strokeWidth={4} strokeLinecap="round" />}
        {arm(-1, hands[0])}
        {arm(1, hands[1])}
        <g transform="translate(0 -142)">
          <circle cx={-23} cy={3} r={5} fill={l.skin} />
          <circle cx={23} cy={3} r={5} fill={l.skin} />
          <path d="M-24 2Q-28-29 0-29T24 2Q24 25 0 25T-24 2Z" fill={l.hairColor} />
          {l.hair === 3 && <circle cy={-31} r={12} fill={l.hairColor} />}
          <path d="M-14-20Q-2-27 10-23" stroke="#fff" strokeOpacity={0.2} strokeWidth={3} strokeLinecap="round" fill="none" />
        </g>
      </g>
    </g>
  )
}

/** A number in a circle. */
export function NumberDisc({ x, y, r = 19, text, fill = color.ink, ink = '#fff', stroke, opacity = 1 }: {
  x: number; y: number; r?: number; text: string; fill?: string; ink?: string; stroke?: string; opacity?: number
}) {
  if (opacity <= 0) return null
  const size = Math.min(r * 1.35, (r * 1.75) / Math.max(1, text.length * 0.56))
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle r={r} fill={fill} stroke={stroke} strokeWidth={stroke ? 3.5 : 0} />
      <text y={size * 0.35} fontSize={size} fontWeight={750} textAnchor="middle" fill={ink}>{text}</text>
    </g>
  )
}

/** A shelf on the wall whose front is a rail for the number of each pizza. */
export function RailShelf({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g>
      <path d={`M${x + 34} ${y + 44}V${y + 66}M${x + width - 34} ${y + 44}V${y + 66}`} stroke={color.woodDark} strokeWidth={12} strokeLinecap="round" />
      <rect x={x + 5} y={y + 6} width={width} height={46} rx={7} fill="#0d231e" opacity={0.18} />
      <rect x={x} y={y} width={width} height={46} rx={7} fill={color.woodDark} />
      <rect x={x} y={y} width={width} height={8} rx={4} fill={color.wood} />
    </g>
  )
}

/** A pizza with its size on the rail below. `y` is the top of the shelf. */
export function SizedPizza({ x, y, n, size, lift = 0, fill, stroke }: {
  x: number; y: number; n: number; size: number; lift?: number; fill?: string; stroke?: string
}) {
  return (
    <g transform={`translate(${x} ${y - lift})`}>
      <Pizza x={0} y={-size * 0.4 + 2} size={size} order={n % 3} baked={0.9} />
      <NumberDisc x={0} y={27} text={`${n}`} fill={fill ?? '#fffdf6'} ink={fill ? '#fff' : color.ink} stroke={stroke} />
    </g>
  )
}

/** A bottle of olive oil. Larger numbers are taller. `y` is the surface it stands on. */
export const bottleHeight = (n: number) => 44 + n * 6
export function OilBottle({ x, y, n, glow = 0, tone = '#6f8f2f', opacity = 1 }: { x: number; y: number; n: number; glow?: number; tone?: string; opacity?: number }) {
  if (opacity <= 0) return null
  const h = bottleHeight(n)
  const w = 21 + n * 0.7
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {glow > 0 && <rect x={-w - 6} y={-h - 7} width={w * 2 + 12} height={h + 10} rx={10} fill={color.cheese} stroke="#d9930d" strokeWidth={4} opacity={glow} />}
      <path d={`M-6 ${-h + 4}V${-h + 14}Q${-w} ${-h + 20} ${-w} ${-h + 34 > -34 ? -34 : -h + 34}V-5Q${-w} 0 ${-w + 5} 0H${w - 5}Q${w} 0 ${w} -5V${-h + 34 > -34 ? -34 : -h + 34}Q${w} ${-h + 20} 6 ${-h + 14}V${-h + 4}Z`} fill={tone} />
      <rect x={-7.5} y={-h} width={15} height={9} rx={2.5} fill="#c99a5b" />
      <rect x={-w} y={-33} width={w * 2} height={27} fill="#fffdf6" />
      <text y={-11} fontSize={25} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
      <path d={`M${-w + 5} -36V${Math.min(-37, -h + 34)}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" />
    </g>
  )
}

/** A plank between two posts. `y` is its top. */
export function Plank({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={10} rx={2} fill={color.wood} />
      <rect x={x} y={y + 7} width={width} height={5} rx={2} fill={color.woodDark} />
    </g>
  )
}

/** A big hand that points up. `x`, `y` is the tip of the finger. */
export function PointHand({ x, y, sleeve, skin = '#e2ac84', flip = false, opacity = 1 }: { x: number; y: number; sleeve: string; skin?: string; flip?: boolean; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} opacity={opacity}>
      <path d="M-8 80H32L38 260H-12Z" fill={sleeve} />
      <path d="M16 80H32L38 260H20Z" fill="#0d231e" opacity={0.12} />
      <rect x={-12} y={72} width={48} height={15} rx={6} fill="#fff" />
      <path d="M-8 7Q-8-1 0-1T8 7V37Q12 32 17 36Q22 33 26 38Q34 36 35 45V58Q34 74 20 74H4Q-6 74-8 62L-22 50Q-27 44-22 40T-12 42L-8 45Z" fill={skin} />
      <path d="M8 38V50M17 38V50M26 40V51M-8 46Q2 50 6 58" stroke="#5d2c12" strokeOpacity={0.45} strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <path d="M-4 3Q0 0 4 3V9H-4Z" fill="#fff" opacity={0.45} />
    </g>
  )
}

/** A glass case with a rail for the prices. `y` is the floor of the case. */
export function GlassCase({ x, y, width, height, children }: { x: number; y: number; width: number; height: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y - height} width={width} height={height} fill="#fff4d8" />
      <ellipse cx={x + width / 2} cy={y - height} rx={width / 2} ry={height * 0.9} fill="url(#lamp)" />
      <rect x={x - 10} y={y} width={width + 20} height={54} rx={5} fill={color.counter} />
      <rect x={x - 10} y={y} width={width + 20} height={8} rx={4} fill="#fff" opacity={0.3} />
      <rect x={x} y={y + 54} width={width} height={STAGE.shop - y - 54} fill={color.counterDark} />
      {children}
      <path d={`M${x + 40} ${y - height}h54l-60 ${height}h-34v${-height * 0.4}Z`} fill="#fff" opacity={0.22} />
      <rect x={x} y={y - height} width={width} height={height} fill="none" stroke="#8fb0ae" strokeWidth={6} />
      <rect x={x - 10} y={y - height - 12} width={width + 20} height={14} rx={5} fill={color.counterDark} />
    </g>
  )
}

/** A price on a card. `x`, `y` is its middle. */
export function PriceTag({ x, y, text, fill = '#fffdf6', ink = color.ink, stroke, width = 54, opacity = 1 }: {
  x: number; y: number; text: string; fill?: string; ink?: string; stroke?: string; width?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2} y={-18} width={width} height={36} rx={6} fill={fill} stroke={stroke} strokeWidth={stroke ? 4 : 0} />
      <text y={9.5} fontSize={27} fontWeight={750} textAnchor="middle" fill={ink}>{text}</text>
    </g>
  )
}

/** A wooden window frame with panes. `x`, `y` is its top left corner. */
export function PaneFrame({ x, y, width, height, panes, tone = '#d9930d', opacity = 1 }: {
  x: number; y: number; width: number; height: number; panes: number; tone?: string; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect width={width} height={height} rx={5} fill="#ffd66b" opacity={0.12} />
      {Array.from({ length: panes - 1 }, (_, i) => <path key={i} d={`M${((i + 1) * width) / panes} 6V${height - 6}`} stroke={tone} strokeWidth={4} opacity={0.6} />)}
      <rect width={width} height={height} rx={6} fill="none" stroke="#0d231e" strokeOpacity={0.2} strokeWidth={14} />
      <rect width={width} height={height} rx={6} fill="none" stroke={tone} strokeWidth={10} />
    </g>
  )
}

/** Fields and trees around a small town, seen from above. */
export const TownGround = memo(function TownGround() {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#bfe0b4" />
      <path d="M0 0H330L250 60Q120 40 0 74ZM960 368H600L700 330Q840 344 960 290ZM0 368V318Q110 338 210 368Z" fill="#aed4a2" />
      {[[34, 40], [70, 22], [196, 26], [384, 178], [404, 200], [198, 340], [234, 352], [560, 30], [744, 34], [776, 24], [922, 40], [930, 330], [896, 346], [742, 344], [40, 330], [570, 236], [548, 252], [378, 344], [30, 100]].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <circle cx={2} cy={4} r={14} fill="#0d231e" opacity={0.14} />
          <circle r={14} fill="#5fa86f" />
          <circle cx={-4} cy={-4} r={7} fill="#7cc08a" />
        </g>
      ))}
    </g>
  )
})

/** A street between two places. */
export function Road({ from, to, tone = '#6b7a77', width = 24, dashes = true }: { from: Point; to: Point; tone?: string; width?: number; dashes?: boolean }) {
  return (
    <g strokeLinecap="round" fill="none">
      <path d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke="#e8efe9" strokeWidth={width + 7} />
      <path d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke={tone} strokeWidth={width} />
      {dashes && <path d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke="#fff" strokeOpacity={0.75} strokeWidth={3} strokeDasharray="13 13" />}
    </g>
  )
}

/** A house on a map, with its letter. `x`, `y` is its middle. Without a letter it is our shop. */
export function MapHouse({ x, y, letter, tone = '#fffdf6', ink = color.ink, roof = '#b9573f', glow = 0, size = 1 }: {
  x: number; y: number; letter?: string; tone?: string; ink?: string; roof?: string; glow?: number; size?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {glow > 0 && <circle r={47} fill={color.cheese} stroke="#d9930d" strokeWidth={4} opacity={glow} />}
      <ellipse cy={29} rx={36} ry={7} fill="#0d231e" opacity={0.2} />
      <rect x={-29} y={-10} width={58} height={38} rx={3} fill={tone} stroke={color.ink} strokeWidth={3} />
      <path d="M-37-7L0-37L37-7Z" fill={letter ? roof : color.sauce} stroke={color.ink} strokeWidth={3} strokeLinejoin="round" />
      {letter
        ? <text y={20} fontSize={30} fontWeight={750} textAnchor="middle" fill={ink}>{letter}</text>
        : <Pizza x={0} y={9} size={22} order={0} baked={0.9} />}
    </g>
  )
}

/** The dark floor of the cellar, seen from above. */
export const CellarFloor = memo(function CellarFloor() {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#4b2f2a" />
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#bricks)" opacity={0.8} />
      <rect width={STAGE.width} height={STAGE.shop} fill="#140b10" opacity={0.42} />
    </g>
  )
})

/** A copper pan, seen from above. */
export function CopperPan({ x, y, size = 1, opacity = 1 }: { x: number; y: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d="M16 12L44 34" stroke="#7a4320" strokeWidth={10} strokeLinecap="round" />
      <circle r={24} fill="#8f4a22" />
      <circle r={20} fill="#e08a4b" />
      <path d="M-13-7Q-7-15 3-15" stroke="#ffd9b0" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** A chalk cross on the floor. */
export function Chalk({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  if (opacity <= 0) return null
  return <path transform={`translate(${x} ${y})`} d="M-9-8L9 8M8-9L-8 9" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={opacity} />
}

/** The scooter that brings the pizza. `x`, `y` is where the wheels touch the ground, between them. */
export function Scooter({ x, y, time, size = 1, moving = false, flip = false }: { x: number; y: number; time: number; size?: number; moving?: boolean; flip?: boolean }) {
  const l = looks[8]!
  return (
    <g transform={`translate(${x} ${y + (moving ? Math.sin(time * 16) * 0.8 : 0)}) scale(${flip ? -size : size} ${size})`}>
      <ellipse cy={1} rx={46} ry={6} fill="url(#ground)" />
      <rect x={-50} y={-62} width={34} height={30} rx={4} fill="#fffaf0" stroke={color.ink} strokeWidth={2.5} />
      <Pizza x={-33} y={-46} size={12} order={0} baked={0.9} />
      <path d="M-6-30Q-4-58 0-62" stroke={l.shirt} strokeWidth={20} strokeLinecap="round" />
      <path d="M-4-28L12-24L12-8" stroke={l.pants} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-44-14Q-44-32-24-32H0L8-10H22L30-40" stroke={color.sauce} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M2-58L28-46" stroke={l.shirt} strokeWidth={9} strokeLinecap="round" />
      <path d="M24-48L34-46" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      <circle cx={2} cy={-82} r={14} fill={l.skin} />
      <path d="M-14-80Q-14-99 3-99Q18-99 18-85L-2-84V-76Z" fill={color.counter} />
      <circle cx={10} cy={-80} r={1.9} fill={color.ink} />
      {[-32, 32].map((cx) => (
        <g key={cx} transform={`translate(${cx} -9) rotate(${moving ? time * 500 : 0})`}>
          <circle r={11} fill={color.ink} />
          <circle r={5} fill="#c9d7d2" />
          <path d="M-5 0H5" stroke={color.ink} strokeWidth={2} />
        </g>
      ))}
    </g>
  )
}

/** A coin with its value, seen from the front. Larger values are larger coins. */
export const coinRadius = (value: number) => 17 + Math.sqrt(value) * 4.2
export function ValueCoin({ x, y, value, r = coinRadius(value), glow = 0, opacity = 1 }: { x: number; y: number; value: number; r?: number; glow?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const silver = value === 1 || value === 2
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {glow > 0 && <circle r={r + 7} fill="none" stroke={color.sauce} strokeWidth={5} opacity={glow} />}
      <circle cy={3} r={r} fill={silver ? '#75868a' : '#a8741a'} />
      <circle r={r} fill={silver ? '#cfdadb' : '#f2b632'} />
      <circle r={r * 0.8} fill="none" stroke={silver ? '#f6fbfb' : '#fff0c0'} strokeWidth={2.5} />
      <text y={r * 0.36} fontSize={r * (value > 9 ? 0.92 : 1.06)} fontWeight={750} textAnchor="middle" fill={silver ? '#33464a' : '#6d4708'}>{value}</text>
    </g>
  )
}

/** The open cash drawer from above, with a place for each coin. `x`, `y` is its top left corner. */
export function CoinDrawer({ x, y, width, height, places }: { x: number; y: number; width: number; height: number; places: number }) {
  const step = (width - 20) / places
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={4} y={6} width={width} height={height} rx={8} fill="#0d231e" opacity={0.25} />
      <rect width={width} height={height} rx={8} fill="#5d3a1f" />
      {Array.from({ length: places }, (_, i) => <rect key={i} x={13 + i * step} y={11} width={step - 6} height={height - 22} rx={7} fill="#3a2312" />)}
      <rect x={-6} y={height - 7} width={width + 12} height={15} rx={5} fill={color.wood} />
      <rect x={width / 2 - 22} y={height - 3} width={44} height={6} rx={3} fill="#f3d9a0" />
    </g>
  )
}

/** The rope of numbers "what is in the line": boxes that touch, with a door at the front. */
export function Lane({ x, y, width, height = 58 }: { x: number; y: number; width: number; height?: number }) {
  return (
    <g>
      <rect x={x} y={y - height / 2} width={width} height={height} rx={9} fill={color.track} />
      <path d={`M${x + 4} ${y - height / 2}H${x + width - 4}M${x + 4} ${y + height / 2}H${x + width - 4}`} stroke={color.muted} strokeWidth={3} />
    </g>
  )
}

/** Text with a light edge, for words that stand on a drawing. */
export function MapText({ x, y, text, size = 24, fill = color.ink, opacity = 1 }: { x: number; y: number; text: string; size?: number; fill?: string; opacity?: number }) {
  if (opacity <= 0) return null
  const width = textWidth(text, size) + 14
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2} y={-size * 0.68} width={width} height={size * 1.36} rx={size * 0.4} fill="#fffdf6" stroke={color.ink} strokeWidth={2.5} />
      <text y={size * 0.35} fontSize={size} fontWeight={750} textAnchor="middle" fill={fill}>{text}</text>
    </g>
  )
}
