import { memo, useId, type ReactNode } from 'react'
import { clamp } from '../engine/timeline'
import { Scooter } from './AlgorithmParts'
import { STAGE } from './Kitchen'
import { fitSize, textWidth } from './measure'
import { color } from './palette'

/** For stories about the internet: numbered boxes on the road, a browser window, homes, locks and slips. */

export const NET = '#1b5fc4'
export type Spot = readonly [x: number, y: number]

/** A place on a way with bends. `amount` goes from 0 to 1, at the same speed everywhere. */
export function along(points: readonly Spot[], amount: number): Spot {
  const parts = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]))
  let left = clamp(amount) * parts.reduce((sum, part) => sum + part, 0)
  for (const [i, part] of parts.entries()) {
    const [a, b] = [points[i]!, points[i + 1]!]
    if (left <= part) return [a[0] + ((b[0] - a[0]) * left) / part, a[1] + ((b[1] - a[1]) * left) / part]
    left -= part
  }
  return points.at(-1)!
}

/** A cardboard box with a number on it: one packet. `x` is its middle, `y` its bottom. */
export function Carton({ x, y, n, size = 1, tone = '#d6a566', ink = color.ink, ring = 0, locked = false, ghost = false, opacity = 1 }: {
  x: number; y: number; n?: number | string; size?: number; tone?: string; ink?: string; ring?: number; locked?: boolean
  /** Only an outline: the place of a box that is missing. */
  ghost?: boolean; opacity?: number
}) {
  if (opacity <= 0) return null
  const label = Math.min(50, Math.max(36, textWidth(String(n ?? ''), 24) + 8))
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      {ring > 0 && <rect x={-34} y={-50} width={68} height={56} rx={9} fill="none" stroke={color.sauce} strokeWidth={5} opacity={ring} />}
      {ghost ? (
        <rect x={-27} y={-43} width={54} height={42} rx={4} fill="none" stroke={color.muted} strokeWidth={3} strokeDasharray="7 6" />
      ) : (
        <g>
          <rect x={-28} y={-44} width={56} height={44} rx={4} fill={tone} stroke="#0d231e" strokeOpacity={0.35} strokeWidth={2} />
          <rect x={-28} y={-44} width={56} height={8} rx={3} fill="#fff" opacity={0.3} />
          {n !== undefined && <rect x={-label / 2} y={-34} width={label} height={28} rx={4} fill="#fffdf6" />}
        </g>
      )}
      {n !== undefined && <text y={-11} fontSize={fitSize(String(n), 26, label - 4)} fontWeight={750} textAnchor="middle" fill={ghost ? color.muted : ink}>{n}</text>}
      {locked && <OpenLock x={0} y={-16} size={0.72} />}
    </g>
  )
}

/** The scooter with a box on the back. The box never turns around, so its number can be read. */
export function Courier({ x, y = 360, time, size = 1, moving = false, flip = false, n, tone, locked, empty = false }: {
  x: number; y?: number; time: number; size?: number; moving?: boolean; flip?: boolean; n?: number | string; tone?: string; locked?: boolean; empty?: boolean
}) {
  return (
    <g>
      <Scooter x={x} y={y} time={time} size={size} moving={moving} flip={flip} />
      {!empty && <Carton x={x + (flip ? 34 : -34) * size} y={y - 30 * size} size={size * 0.86} n={n} tone={tone} locked={locked} />}
    </g>
  )
}

/** A padlock that can stand open. `x`, `y` is the middle of its body. */
export function OpenLock({ x, y, size = 1, open = 0, tone = '#f2b632', opacity = 1 }: { x: number; y: number; size?: number; open?: number; tone?: string; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d="M-12-12V-24Q-12-37 0-37T12-24V-12" stroke="#5f7479" strokeWidth={7} fill="none" transform={`translate(0 ${-open * 9}) rotate(${open * -28} -12 -12)`} />
      <rect x={-21} y={-15} width={42} height={33} rx={6} fill={tone} stroke="#0d231e" strokeOpacity={0.45} strokeWidth={2.5} />
      <circle cy={-2} r={5} fill={color.ink} />
      <path d="M0 0V9" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

/** A browser window. `x`, `y` is its top left corner. Children are drawn on the page, from 0, 0. */
export function BrowserWindow({ x, y, width, height, url, caret = false, lock, busy = 0, children }: {
  x: number; y: number; width: number; height: number; url: string; caret?: boolean; lock?: boolean
  /** 0 to 1: the thin line under the address. */
  busy?: number; children?: ReactNode
}) {
  const id = useId()
  const left = lock === undefined ? 16 : 38
  const size = fitSize(url, 23, width - 100)
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={4} y={7} width={width} height={height} rx={12} fill="#0d231e" opacity={0.25} />
      <rect width={width} height={height} rx={12} fill={color.ink} />
      {['#ff8d7a', '#ffd66b', '#7be0a0'].map((tone, i) => <circle key={tone} cx={18 + i * 17} cy={24} r={5.5} fill={tone} />)}
      <rect x={68} y={8} width={width - 80} height={32} rx={8} fill="#fffdf6" />
      <g transform="translate(68 8)">
        {lock !== undefined && <OpenLock x={20} y={18} size={0.5} open={lock ? 0 : 1} tone={lock ? '#7be0a0' : '#f3a79f'} />}
        <text x={left} y={24} fontSize={size} fontWeight={650} fill={color.ink}>{url}{caret && <tspan fill={NET}>|</tspan>}</text>
      </g>
      <clipPath id={id}><rect x={6} y={48} width={width - 12} height={height - 54} rx={6} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={6} y={48} width={width - 12} height={height - 54} fill="#fbfdfc" />
        <g transform="translate(6 48)">{children}</g>
        {busy > 0 && busy < 1 && <rect x={6} y={48} width={(width - 12) * busy} height={5} fill={NET} />}
      </g>
    </g>
  )
}

/** A home at the street. `x` is its middle, 324 its floor. Children stand in the big window. */
export function Home({ x, tone = '#f0d9a8', roof = '#7d4e29', sign, width = 150, lit = true, opacity = 1, children }: {
  x: number; tone?: string; roof?: string; sign?: string; width?: number; lit?: boolean; opacity?: number; children?: ReactNode
}) {
  const id = useId()
  if (opacity <= 0) return null
  const r = width / 2
  return (
    <g transform={`translate(${x} 324)`} opacity={opacity}>
      <path d={`M${-r - 14}-142L0-214L${r + 14}-142Z`} fill={roof} />
      <rect x={-r} y={-144} width={width} height={144} fill={tone} />
      <rect x={-r} y={-144} width={width} height={8} fill="#0d231e" opacity={0.14} />
      <rect x={-r + 12} y={-104} width={width - 70} height={68} rx={3} fill={lit ? '#ffe9b0' : '#8aa0a4'} stroke={roof} strokeWidth={5} />
      <clipPath id={id}><rect x={-r + 14} y={-102} width={width - 74} height={64} /></clipPath>
      <g clipPath={`url(#${id})`}><g transform={`translate(${-r + 12 + (width - 70) / 2} -36)`}>{children}</g></g>
      <rect x={r - 46} y={-86} width={34} height={86} rx={3} fill={roof} />
      <circle cx={r - 40} cy={-42} r={3.5} fill={color.cheese} />
      {sign && (
        <g>
          <rect x={-r + 4} y={-138} width={width - 8} height={28} rx={5} fill="#fffdf6" stroke={roof} strokeWidth={2.5} />
          <text y={-117} fontSize={fitSize(sign, 22, width - 18)} fontWeight={700} textAnchor="middle" fill={color.ink}>{sign}</text>
        </g>
      )}
    </g>
  )
}

/** A slip with a head and rows. `x` is its middle, `y` its top. */
export function PaperSlip({ x, y, head, rows, width = 210, tone = NET, size = 23, turn = 0, scale = 1, opacity = 1, children }: {
  x: number; y: number; head: string; rows: readonly string[]; width?: number; tone?: string; size?: number; turn?: number; scale?: number; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const height = 48 + rows.length * 33
  const teeth = Math.round(width / 14)
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`} opacity={opacity}>
      <rect x={-width / 2 + 4} y={5} width={width} height={height} rx={4} fill="#0d231e" opacity={0.18} />
      <path d={`M${-width / 2} 0H${width / 2}V${height}${Array.from({ length: teeth }, (_, i) => `L${width / 2 - ((i + 0.5) * width) / teeth} ${height - 7}L${width / 2 - ((i + 1) * width) / teeth} ${height}`).join('')}Z`} fill="#fffdf6" />
      <rect x={-width / 2} width={width} height={36} fill={tone} />
      <text y={27} fontSize={fitSize(head, 25, width - 16)} fontWeight={750} textAnchor="middle" fill="#fff">{head}</text>
      {rows.map((row, i) => (
        <g key={i}>
          <text x={-width / 2 + 12} y={63 + i * 33} fontSize={fitSize(row, size, width - 22)} fontWeight={650} fill={color.ink}>{row}</text>
          {i > 0 && <path d={`M${-width / 2 + 10} ${39 + i * 33}H${width / 2 - 10}`} stroke="#e1d9c2" strokeWidth={2} />}
        </g>
      ))}
      {children}
    </g>
  )
}

/** Steps in a row. The ones that are done are filled, the one that runs now has a ring. */
export function StepRow({ y, steps, now, x = 30, width = 900, height = 54, tone = NET, notes }: {
  y: number; steps: readonly string[]
  /** 2.5 means: two are done, the third is half way. */
  now: number; x?: number; width?: number; height?: number; tone?: string; notes?: readonly string[]
}) {
  const step = width / steps.length
  return (
    <g>
      {steps.map((text, i) => {
        const done = clamp(now - i)
        const left = x + i * step
        const w = step - 22
        return (
          <g key={i} transform={`translate(${left} ${y})`}>
            <rect width={w} height={height} rx={9} fill={color.track} stroke={done > 0 && done < 1 ? color.cheese : 'none'} strokeWidth={6} />
            {done > 0 && <rect width={Math.max(18, w * done)} height={height} rx={9} fill={tone} />}
            <text x={w / 2} y={height / 2 + 9} fontSize={fitSize(text, 26, w - 14)} fontWeight={700} textAnchor="middle" fill={done > 0.6 ? '#fff' : color.ink}>{text}</text>
            {i < steps.length - 1 && <path d={`M${w + 6} ${height / 2 - 8}L${w + 15} ${height / 2}L${w + 6} ${height / 2 + 8}`} stroke={color.muted} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            {notes?.[i] && done >= 1 && <text x={w / 2} y={height + 32} fontSize={fitSize(notes[i], 24, step - 8)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{notes[i]}</text>}
          </g>
        )
      })}
    </g>
  )
}

/** The big truck, seen from the side. `x` is its middle, `y` the road. */
export function BigTruck({ x, y = 360, time, moving = false, flip = false, size = 1, text }: { x: number; y?: number; time: number; moving?: boolean; flip?: boolean; size?: number; text?: string }) {
  return (
    <g transform={`translate(${x} ${y + (moving ? Math.sin(time * 13) * 0.9 : 0)}) scale(${size})`}>
      <ellipse cy={2} rx={136} ry={8} fill="url(#ground)" />
      <g transform={`scale(${flip ? -1 : 1} 1)`}>
        <path d="M70-18V-96H106Q114-96 118-88L132-56V-18Z" fill={color.sauce} />
        <path d="M84-86H104L117-56H84Z" fill="#cfe8f0" />
        <rect x={-130} y={-132} width={196} height={112} rx={6} fill="#fffaf0" stroke={color.counterDark} strokeWidth={4} />
        <rect x={-130} y={-46} width={196} height={26} fill={color.counter} />
        <rect x={-132} y={-24} width={266} height={10} rx={3} fill={color.ink} />
        {[-92, -56, 100].map((cx) => (
          <g key={cx} transform={`translate(${cx} -14) rotate(${moving ? time * 380 : 0})`}>
            <circle r={16} fill={color.ink} /><circle r={7} fill="#c9d7d2" /><path d="M-7 0H7" stroke={color.ink} strokeWidth={2.5} />
          </g>
        ))}
      </g>
      {text && <text x={flip ? 32 : -32} y={-74} fontSize={fitSize(text, 40, 180)} fontWeight={800} textAnchor="middle" fill={color.sauce}>{text}</text>}
    </g>
  )
}

/** Land from above for maps: green, with a few trees. Roads and houses go on top. */
export const Meadow = memo(function Meadow({ height = STAGE.shop }: { height?: number }) {
  return (
    <g>
      <rect width={STAGE.width} height={height} fill="#cfe6c4" />
      <path d="M0 0H300Q210 60 90 52T0 96ZM960 0V120Q850 96 800 40T700 0ZM960 368H610Q700 316 820 330T960 270ZM0 368V300Q90 320 150 368Z" fill="#bddbb0" />
      {[[36, 30], [70, 48], [250, 20], [905, 34], [870, 62], [935, 74], [40, 340], [92, 352], [560, 18], [590, 32], [900, 338], [860, 350], [430, 352], [462, 344]].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <circle cx={2} cy={4} r={13} fill="#0d231e" opacity={0.13} /><circle r={13} fill="#5fa86f" /><circle cx={-4} cy={-4} r={6} fill="#7cc08a" />
        </g>
      ))}
    </g>
  )
})

/** A road with bends, seen from above. */
export function Way({ points, width = 26, tone = '#6b7a77', closed = false, opacity = 1 }: { points: readonly Spot[]; width?: number; tone?: string; closed?: boolean; opacity?: number }) {
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={opacity}>
      <path d={d} stroke="#eef4ec" strokeWidth={width + 8} />
      <path d={d} stroke={closed ? '#b9a5a0' : tone} strokeWidth={width} />
      <path d={d} stroke="#fff" strokeOpacity={0.75} strokeWidth={3} strokeDasharray="13 13" />
    </g>
  )
}

/** A barrier with red stripes: this road is closed. */
export function Barrier({ x, y, size = 1, opacity = 1 }: { x: number; y: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d="M-22 18V-4M22 18V-4" stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
      <rect x={-34} y={-18} width={68} height={20} rx={4} fill="#fffaf0" stroke={color.ink} strokeWidth={2.5} />
      <path d="M-26 0L-14-16H-2L-14 0ZM2 0L14-16H26L14 0Z" fill={color.sauce} />
    </g>
  )
}

/** The little box with antennas that every home has. `x` is its middle, `y` its bottom. */
export function RouterBox({ x, y, size = 1, time, busy = 1, tone = '#33474b' }: { x: number; y: number; size?: number; time: number; busy?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-34-30L-42-78M34-30L42-78" stroke={color.ink} strokeWidth={7} strokeLinecap="round" />
      <rect x={-54} y={-34} width={108} height={34} rx={8} fill={tone} />
      <rect x={-54} y={-34} width={108} height={6} rx={3} fill="#fff" opacity={0.25} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={-32 + i * 17} cy={-14} r={5} fill={i ? color.cheese : '#7be0a0'} opacity={i ? 0.35 + busy * 0.65 * Math.max(0, Math.sin(time * 9 + i * 2)) : 1} />)}
      <g fill="none" stroke={NET} strokeWidth={5} strokeLinecap="round" opacity={0.4 + 0.6 * Math.abs(Math.sin(time * 2))}><path d="M-20-58Q0-76 20-58M-10-46Q0-54 10-46" /></g>
    </g>
  )
}
