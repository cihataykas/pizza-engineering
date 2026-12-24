import { memo, useId, type ReactNode } from 'react'
import { formatNumber, type Lang } from '../engine/language'
import { STAGE } from './Kitchen'
import { fitSize } from './measure'
import { color } from './palette'
import { looks } from './People'

/** Shapes, places and curves: everything here is computed, so that it can be measured in the picture. */

export type Point = readonly [x: number, y: number]
export const BLUE = '#2f6f94'
export const GOLD = '#d9930d'

/** Points as a line. */
export const trace = (points: readonly Point[], closed = false) =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('') + (closed ? 'Z' : '')
/** The points of a curve y = f(x). */
export const plot = (f: (x: number) => number, from: number, to: number, steps = 120): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / steps
    return [x, f(x)]
  })
/** A rounded number with a real minus sign. */
export const nice = (value: number, lang: Lang, digits = 1) =>
  formatNumber(Math.round(value * 10 ** digits) / 10 ** digits || 0, lang).replace('-', '−')
export const radians = (degrees: number) => (degrees * Math.PI) / 180

/** A pair of numbers, written the same way in every language. */
export const pair = (x: number, y: number) => `(${x}, ${y})`.replaceAll('-', '−')

interface AxesProps {
  /** Where zero is in the picture. */
  x: number
  y: number
  unit: number
  left?: number
  right: number
  up?: number
  down?: number
  /** Numbers on the lines. */
  ticksX?: readonly number[]
  ticksY?: readonly number[]
  /** The y numbers grow downwards, as on a screen. */
  downwards?: boolean
  names?: readonly [string, string]
  size?: number
  grid?: boolean
  gridStroke?: string
  stroke?: string
  width?: number
  opacity?: number
}

/** Two axes that cross at zero. All lengths are in units. */
export function Axes({
  x, y, unit, left = 0, right, up = 0, down = 0, ticksX = [], ticksY = [], downwards = false, names, size = 21,
  grid = true, gridStroke = '#d5e2de', stroke = color.ink, width = 4, opacity = 1,
}: AxesProps) {
  if (opacity <= 0) return null
  const [x0, x1, y0, y1] = [x - left * unit, x + right * unit, y - up * unit, y + down * unit]
  const side = downwards ? 1 : -1
  return (
    <g opacity={opacity}>
      {grid && (
        <path d={[
          ...Array.from({ length: Math.floor(left) + Math.floor(right) + 1 }, (_, i) => `M${x + (i - Math.floor(left)) * unit} ${y0}V${y1}`),
          ...Array.from({ length: Math.floor(up) + Math.floor(down) + 1 }, (_, i) => `M${x0} ${y + (i - Math.floor(up)) * unit}H${x1}`),
        ].join('')} stroke={gridStroke} strokeWidth={2} />
      )}
      <g stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M${x0} ${y}H${x1 + 12}M${x1 + 3} ${y - 8}L${x1 + 13} ${y}L${x1 + 3} ${y + 8}`} />
        <path d={downwards
          ? `M${x} ${y0}V${y1 + 12}M${x - 8} ${y1 + 3}L${x} ${y1 + 13}L${x + 8} ${y1 + 3}`
          : `M${x} ${y1}V${y0 - 12}M${x - 8} ${y0 - 3}L${x} ${y0 - 13}L${x + 8} ${y0 - 3}`} />
      </g>
      <g fontSize={size} fontWeight={650} fill={color.inkSoft} textAnchor="middle">
        {ticksX.map((n) => <text key={n} x={x + n * unit} y={downwards ? y - 10 : y + size + 4}>{`${n}`.replace('-', '−')}</text>)}
        {ticksY.map((n) => <text key={n} x={x - size * 0.8} y={y + side * n * unit + size * 0.35}>{`${n}`.replace('-', '−')}</text>)}
      </g>
      {names && (
        <g fontSize={size * 1.2} fontWeight={750} fill={stroke} textAnchor="middle">
          <text x={x1 + 28} y={y + size * 0.4}>{names[0]}</text>
          <text x={x} y={downwards ? y1 + size * 1.7 : y0 - size}>{names[1]}</text>
        </g>
      )}
    </g>
  )
}

/** The floor of the dining room from above, with a wall at the top. */
export const FloorAbove = memo(function FloorAbove() {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#ecd9b4" />
      <path d={Array.from({ length: 14 }, (_, i) => `M0 ${18 + i * 28}H960M${(i % 2) * 90 + 60} ${18 + i * 28}v28M${(i % 2) * 90 + 380} ${18 + i * 28}v28M${(i % 2) * 90 + 700} ${18 + i * 28}v28`).join('')} stroke="#d9bf8e" strokeWidth={2} />
      <rect width={STAGE.width} height={26} fill={color.counterDark} />
      <rect y={26} width={STAGE.width} height={6} fill="#0d231e" opacity={0.12} />
    </g>
  )
})

/** A round table from above, with four chairs. */
export function TableAbove({ x, y, r = 27, tone = '#fffaf0', stroke = '#c99a5b', glow = 0, opacity = 1 }: {
  x: number; y: number; r?: number; tone?: string; stroke?: string; glow?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {[45, 135, 225, 315].map((turn) => <rect key={turn} x={r * 0.62} y={-r * 0.36} width={r * 0.72} height={r * 0.72} rx={5} fill={color.wood} transform={`rotate(${turn})`} />)}
      {glow > 0 && <circle r={r + 12} fill={color.cheese} stroke={GOLD} strokeWidth={5} opacity={glow} />}
      <circle cx={2} cy={4} r={r} fill="#0d231e" opacity={0.18} />
      <circle r={r} fill={tone} stroke={stroke} strokeWidth={4} />
    </g>
  )
}

/** A plant in a pot from above. */
export function PlantAbove({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle cx={1} cy={3} r={14} fill="#0d231e" opacity={0.2} />
      <circle r={12} fill="#b9573f" />
      {[0, 60, 120, 180, 240, 300].map((turn) => <path key={turn} d="M0 0Q8-9 19 0Q8 9 0 0Z" fill={turn % 120 ? '#4e9861' : '#6fb77e'} transform={`rotate(${turn + 15})`} />)}
      <circle r={4} fill="#2b8a57" />
    </g>
  )
}

/** Somebody seen from above. `turn` is where they look, 0 is to the right. Children lie in their hands. */
export function PersonAbove({ x, y, look, turn = 90, holds = false, size = 1, children }: {
  x: number; y: number; look: number; turn?: number; holds?: boolean; size?: number; children?: ReactNode
}) {
  const l = looks[look]!
  const shirt = l.detail === 'vest' ? color.ink : l.shirt
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <ellipse cx={-2} cy={4} rx={19} ry={34} fill="#0d231e" opacity={0.2} />
      <g stroke={l.shirt} strokeWidth={13} strokeLinecap="round" fill="none">
        <path d={holds ? 'M2-26Q22-30 30-15M2 26Q22 30 30 15' : 'M2-27Q12-31 15-25M2 27Q12 31 15 25'} />
      </g>
      <g fill={l.skin}>
        <circle cx={holds ? 33 : 18} cy={holds ? -12 : -24} r={7} />
        <circle cx={holds ? 33 : 18} cy={holds ? 12 : 24} r={7} />
      </g>
      <rect x={-15} y={-32} width={30} height={64} rx={15} fill={shirt} />
      {children && <g transform="translate(42 0)">{children}</g>}
      {l.chef ? (
        <g>
          <ellipse cx={14} rx={9} ry={13} fill={l.skin} />
          <g fill="#fff" stroke="#b9cbc5" strokeWidth={2}>
            {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={Math.cos(radians(a)) * 9 - 1} cy={Math.sin(radians(a)) * 11} r={8.5} />)}
          </g>
          <circle cx={-1} r={11} fill="#fff" />
        </g>
      ) : (
        <g>
          <circle cx={3} r={16} fill={l.skin} />
          <circle cx={19} r={3.6} fill={l.skin} />
          <path d="M9-14Q0-19-9-14T-14 0T-9 14T9 14Q2 6 2 0T9-14Z" fill={l.hairColor} />
          {l.hair === 3 && <circle cx={-10} r={9} fill={l.hairColor} stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />}
        </g>
      )}
    </g>
  )
}

/** A pizza from straight above. Its edge has exactly the radius `r`. */
export function RoundPizza({ x, y, r, turn = 0, order = 0, topping = true, opacity = 1 }: { x: number; y: number; r: number; turn?: number; order?: number; topping?: boolean; opacity?: number }) {
  if (opacity <= 0) return null
  const spots = r < 16 ? 3 : 7
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${r / 40})`} opacity={opacity}>
      <circle r={40} fill="#c9853a" />
      <circle r={37.6} fill="#e2a656" />
      <circle r={33.5} fill="#c23625" />
      <circle r={32} fill={color.cheese} />
      {topping && Array.from({ length: spots }, (_, i) => {
        const a = i * (spots === 3 ? 2.1 : 1.047)
        const far = spots === 3 ? 15 : i === 0 ? 0 : 20
        const [cx, cy] = [Math.cos(a) * far, Math.sin(a) * far]
        return order % 3 === 1
          ? <path key={i} d={`M${cx - 7} ${cy}Q${cx} ${cy - 7} ${cx + 7} ${cy}Q${cx} ${cy + 7} ${cx - 7} ${cy}Z`} fill="#2a8a4e" />
          : order % 3 === 2
            ? <circle key={i} cx={cx} cy={cy} r={4.4} fill="none" stroke="#362c3d" strokeWidth={3.4} />
            : <circle key={i} cx={cx} cy={cy} r={spots === 3 ? 8 : 5.8} fill="#a82a1b" />
      })}
    </g>
  )
}

/** The coasts of the Earth with few corners: longitude, latitude. */
const LAND: readonly (readonly Point[])[] = [
  [[-168, 66], [-156, 71], [-128, 70], [-110, 68], [-95, 68], [-94, 59], [-82, 55], [-79, 52], [-78, 62], [-65, 59], [-56, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-83, 29], [-90, 30], [-97, 27], [-97, 20], [-91, 18.5], [-87, 21], [-88, 16], [-83, 15], [-83, 9], [-78, 9], [-80, 7.5], [-86, 11], [-95, 16], [-105, 20], [-110, 24], [-113, 31], [-117, 33], [-124, 40], [-124, 48], [-131, 55], [-140, 60], [-152, 59], [-160, 56], [-158, 59], [-165, 62]],
  [[-78, 9], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-35, -6], [-39, -14], [-41, -22], [-48, -26], [-54, -34], [-58, -37], [-62, -39], [-66, -45], [-69, -51], [-68, -55], [-74, -51], [-73, -40], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 1], [-77, 5]],
  [[-70, 77], [-55, 82], [-30, 83], [-20, 76], [-25, 70], [-43, 60], [-52, 65], [-55, 70]],
  [[-6, 35], [10, 37], [11, 33], [20, 31], [32, 31], [35, 27], [37, 21], [43, 12], [51, 12], [47, 4], [40, -4], [40, -15], [35, -20], [33, -27], [27, -34], [18, -34], [12, -18], [13, -8], [9, -1], [9, 4], [4, 6], [-8, 4.5], [-13, 9], [-17, 14], [-16, 21], [-10, 30]],
  [[-9, 37], [-9, 43], [-2, 43.5], [-1, 46], [-5, 48], [2, 51], [8, 54], [9, 57.5], [11, 54], [20, 54.5], [24, 58], [29, 60], [22, 60.5], [25, 65], [21, 64], [17, 61], [18, 59], [16, 56], [13, 55.5], [11, 59], [6, 58], [5, 62], [14, 68], [25, 71], [40, 67], [44, 66], [44, 68], [60, 69], [70, 73], [80, 73], [105, 77], [113, 74], [140, 72.5], [160, 70], [180, 69], [178, 63], [163, 60], [162, 56], [157, 51], [156, 58], [142, 59], [135, 55], [141, 52], [135, 44], [128, 40], [129, 35], [126, 35], [125, 40], [118, 39], [122, 37], [120, 35], [122, 30], [117, 23], [109, 21], [106, 19], [109, 12], [105, 9], [100, 13], [103, 2], [99, 8], [98, 16], [94, 17], [90, 22], [80, 15], [77, 8], [73, 17], [70, 22], [66, 25], [57, 26], [50, 30], [52, 24], [59, 22], [52, 16], [43, 13], [39, 21], [34, 28], [36, 36], [28, 37], [26, 40], [29, 41], [41, 41], [39, 46], [31, 46], [28, 42], [24, 41], [23, 37], [19, 42], [13, 45.5], [18, 40], [16, 38], [10, 44], [3, 43], [0, 39], [-2, 37], [-6, 36.5]],
  [[-5, 50], [1, 51], [0, 54], [-2, 58], [-6, 57], [-3, 54], [-5, 52]],
  [[-10, 52], [-6, 52], [-6, 55], [-10, 54]],
  [[-24, 65], [-15, 66], [-14, 65], [-20, 63.5]],
  [[130, 31], [135, 34], [140, 35], [141, 41], [145, 43], [141, 45], [140, 40], [136, 36], [131, 34]],
  [[114, -22], [122, -18], [130, -12], [136, -12], [140, -17], [142, -11], [146, -19], [153, -26], [150, -37], [144, -38], [138, -34], [131, -31], [118, -35], [115, -33]],
  [[109, 1], [117, 7], [118, 1], [115, -4], [110, -3]],
  [[95, 5], [104, -2], [106, -6], [101, -2]],
  [[131, -1], [141, -3], [150, -10], [141, -9], [135, -4]],
  [[44, -17], [50, -15], [47, -25], [44, -23]],
  [[173, -35], [178, -38], [174, -41], [168, -46], [172, -41]],
]

/** The flat map: one degree is `unit` wide and high. `x`, `y` is where the two zeros meet. */
export const mapPlace = (x: number, y: number, unit: number, [east, north]: Point): Point => [x + east * unit, y - north * unit]
export const FlatEarth = memo(function FlatEarth({ x, y, unit, land = '#a2cda8' }: { x: number; y: number; unit: number; land?: string }) {
  return (
    <g fill={land} stroke="#6fae7c" strokeWidth={2} strokeLinejoin="round">
      {LAND.map((coast, i) => <path key={i} d={trace(coast.map((p) => mapPlace(x, y, unit, p)), true)} />)}
    </g>
  )
})

/** A place on a ball, seen from far away. `front` is false for the back of the ball. */
export function globePlace(r: number, middle: Point, [east, north]: Point): { at: Point; front: boolean } {
  const [l, p, p0] = [radians(east - middle[0]), radians(north), radians(middle[1])]
  const depth = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)
  const x = Math.cos(p) * Math.sin(l)
  const y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)
  const far = depth < 0 ? Math.hypot(x, y) || 1 : 1
  return { at: [(x / far) * r, (-y / far) * r], front: depth >= 0 }
}
/** The Earth as a ball. `middle` is the place that we look at. */
export function Globe({ x, y, r, middle, children }: { x: number; y: number; r: number; middle: Point; children?: ReactNode }) {
  const id = useId()
  const line = (points: Point[]) => {
    const places = points.map((p) => globePlace(r, middle, p))
    return places.map(({ at, front }, i) => (front ? `${places[i - 1]?.front ? 'L' : 'M'}${at[0].toFixed(1)} ${at[1].toFixed(1)}` : '')).join('')
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={r + 6} rx={r * 0.8} ry={8} fill="url(#ground)" />
      <clipPath id={id}><circle r={r} /></clipPath>
      <circle r={r} fill="#bfe0ec" />
      <g clipPath={`url(#${id})`}>
        <g fill="#a2cda8" stroke="#6fae7c" strokeWidth={1.5} strokeLinejoin="round">
          {LAND.map((coast, i) => {
            const places = coast.map((p) => globePlace(r, middle, p))
            return places.some((p) => p.front) && <path key={i} d={trace(places.map((p) => p.at), true)} />
          })}
        </g>
        <g fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={2}>
          {[-60, -30, 0, 30, 60].map((north) => <path key={north} d={line(Array.from({ length: 73 }, (_, i) => [i * 5 - 180, north]))} />)}
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={line(Array.from({ length: 37 }, (_, k) => [i * 30, k * 5 - 90]))} />)}
        </g>
      </g>
      <circle r={r} fill="none" stroke={BLUE} strokeWidth={4} />
      {children}
    </g>
  )
}

/** A pin whose tip is at `x`, `y`. */
export function Pin({ x, y, size = 1, fill = color.sauce, text, opacity = 1 }: { x: number; y: number; size?: number; fill?: string; text?: string; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y - (1 - opacity) * 24}) scale(${size})`} opacity={opacity}>
      <ellipse rx={8} ry={3} fill="#0d231e" opacity={0.3} />
      <path d="M0 0Q-17-20-17-33A17 17 0 0 1 17-33Q17-20 0 0Z" fill={fill} stroke="#fff" strokeWidth={2.5} />
      {text ? <text y={-26} fontSize={21} fontWeight={750} textAnchor="middle" fill="#fff">{text}</text> : <circle cy={-33} r={6} fill="#fff" />}
    </g>
  )
}

/** A field of small squares. `paint` gives the colour of each one, or nothing. */
export function Pixels({ x, y, columns, rows, size, gap = 0, paint }: {
  x: number; y: number; columns: number; rows: number; size: number; gap?: number; paint: (column: number, row: number) => string | undefined
}) {
  const by = new Map<string, string>()
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const tone = paint(column, row)
      if (tone) by.set(tone, `${by.get(tone) ?? ''}M${(x + column * size).toFixed(2)} ${(y + row * size).toFixed(2)}h${size - gap}v${size - gap}h${gap - size}Z`)
    }
  }
  return <g>{[...by].map(([tone, d]) => <path key={tone} d={d} fill={tone} />)}</g>
}

/** The colour of the pizza at a place between −1 and 1, for pictures made of pixels. */
export function pizzaColour(x: number, y: number, around?: string): string | undefined {
  const far = Math.hypot(x, y)
  if (far > 1) return around
  if (far > 0.84) return '#c9853a'
  if (far > 0.74) return '#c23625'
  const spots: Point[] = [[0, 0], ...Array.from({ length: 5 }, (_, i): Point => [Math.cos(i * 1.257 + 0.3) * 0.5, Math.sin(i * 1.257 + 0.3) * 0.5])]
  return spots.some(([sx, sy]) => Math.hypot(x - sx, y - sy) < 0.17) ? '#a82a1b' : color.cheese
}

/** A word on the board that fits into its room. */
export function Word({ x, y, text, size = 26, room = 200, anchor = 'start', fill = color.ink, weight = 650, opacity = 1 }: {
  x: number; y: number; text: string; size?: number; room?: number; anchor?: 'start' | 'middle' | 'end'; fill?: string; weight?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  return <text x={x} y={y} fontSize={fitSize(text, size, room)} fontWeight={weight} textAnchor={anchor} fill={fill} opacity={opacity}>{text}</text>
}
