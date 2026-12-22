import { useId, type ReactNode } from 'react'
import { clamp } from '../engine/timeline'
import { COUNTER_Y, Lamp, STAGE } from './Kitchen'
import { fitSize } from './measure'
import { color } from './palette'

/** Rooms that are lit, cleared and rebuilt, notes for other shops, job folders, a belt, a big notebook and boxes for the post. */

/** One room of several next to each other. Children stand in it, from x = 0. `lit` and `set` go from 0 to 1. */
export function Chamber({ x, width, lit, set, tint = '#ffe3b0', lamp = width / 2, children, front }: {
  x: number; width: number; lit: number; set: number; tint?: string; lamp?: number
  /** The furniture. It fades away when the room is cleared. */
  children?: ReactNode
  /** People. They stay when the furniture goes. */
  front?: ReactNode
}) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect width={width} height={STAGE.shop} fill="url(#wall)" />
      <rect width={width} height={STAGE.shop} fill={tint} opacity={0.45} />
      <rect width={width} height={STAGE.shop} fill="url(#tiles)" />
      <rect y={346} width={width} height={22} fill={color.wood} />
      <rect y={346} width={width} height={22} fill="url(#planks)" />
      <rect y={340} width={width} height={7} fill="#eef5f2" />
      <Lamp x={lamp} y={52} />
      <ellipse cx={lamp} cy={140} rx={width * 0.48} ry={150} fill="url(#lamp)" opacity={lit} />
      {set > 0 && <g opacity={set} transform={`translate(0 ${(1 - set) * -14})`}>{children}</g>}
      {front}
      {lit < 1 && <rect width={width} height={STAGE.shop} fill="#0d1a2b" opacity={(1 - lit) * 0.62} />}
    </g>
  )
}

/** A loudspeaker on the wall. `on` draws the sound. */
export function Speaker({ x, y, on = 0, time }: { x: number; y: number; on?: number; time: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-15} y={-17} width={30} height={34} rx={6} fill={color.ink} />
      <circle cy={4} r={9} fill="#9db2ac" />
      <circle cy={4} r={4} fill={color.ink} />
      <circle cy={-10} r={3} fill={on > 0 ? color.cheese : color.inkSoft} />
      {on > 0 && (
        <path d="M-22-10Q-32 2-22 14M-32-18Q-48 2-32 22" stroke={color.cheese} strokeWidth={5} strokeLinecap="round" fill="none" opacity={on * (0.6 + Math.sin(time * 14) * 0.4)} />
      )}
    </g>
  )
}

/** A photo camera. `x`, `y` is the middle of its bottom. */
export function Camera({ x, y, size = 1, flash = 0, opacity = 1 }: { x: number; y: number; size?: number; flash?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      {flash > 0 && <circle cx={20} cy={-46} r={34} fill="#fff" opacity={flash * 0.9} />}
      <path d="M-14-44L-8-54H10L16-44Z" fill="#3a4b52" />
      <rect x={-34} y={-45} width={68} height={45} rx={7} fill="#3a4b52" />
      <rect x={-34} y={-34} width={68} height={9} fill="#8a5aa8" />
      <circle cy={-21} r={17} fill="#dfe8ea" />
      <circle cy={-21} r={12} fill={color.ink} />
      <circle cx={-4} cy={-25} r={3.5} fill="#fff" opacity={0.7} />
      <rect x={20} y={-41} width={9} height={6} rx={2} fill={color.cheese} />
    </g>
  )
}

/** A folded map with a pin. `x`, `y` is the middle of its bottom. */
export function MapSheet({ x, y, size = 1, opacity = 1 }: { x: number; y: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d="M-34-42L-12-48L12-42L34-48V-4L12 2L-12-4L-34 2Z" fill="#d9efd2" stroke="#7fae78" strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M-12-48V-4M12-42V2" stroke="#7fae78" strokeWidth={2} />
      <path d="M-30-10Q-10-26 2-14T30-20" stroke="#5d9fc7" strokeWidth={5} fill="none" />
      <path d="M8-22Q-6-38 8-46Q22-38 8-22Z" fill={color.sauce} />
      <circle cx={8} cy={-36} r={3.6} fill="#fff" />
    </g>
  )
}

/** A round sign with a picture, on top of a shop in the street. */
export function RoundSign({ x, y, r = 34, glow = 0, children }: { x: number; y: number; r?: number; glow?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${r}V${r + 16}`} stroke={color.ink} strokeWidth={6} />
      {glow > 0 && <circle r={r + 9} fill={color.cheese} opacity={glow} />}
      <circle r={r} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
      {children}
    </g>
  )
}

const tops = {
  0: { fill: '#b52d1d', spots: 7 },
  1: { fill: '#2a8a4e', spots: 8 },
  2: { fill: '#362c3d', spots: 8 },
} as const

/** A plate with a pizza, seen from above. `kind` is salami, basil or olives. */
export function PlateFromAbove({ x, y, r = 50, kind, fresh = 0, opacity = 1 }: {
  x: number; y: number; r?: number; kind: 0 | 1 | 2
  /** 0 to 1: a ring that shows that it has just been made. */
  fresh?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const top = tops[kind]
  return (
    <g transform={`translate(${x} ${y}) scale(${(r / 50) * (0.7 + opacity * 0.3)})`} opacity={opacity}>
      {fresh > 0 && <circle r={59} fill="none" stroke={color.cheese} strokeWidth={9} opacity={fresh} />}
      <circle cx={2} cy={4} r={50} fill="#0d231e" opacity={0.25} />
      <circle r={50} fill="#f4f8f7" />
      <circle r={45} fill="none" stroke="#0d231e" strokeOpacity={0.12} strokeWidth={2} />
      <circle r={39} fill="#c9853a" />
      <circle r={36} fill="#e2a656" />
      <circle r={30} fill="#c23625" />
      <circle r={28} fill={color.cheese} />
      {Array.from({ length: top.spots }, (_, i) => {
        const a = 0.5 + i * 2.4
        const far = i ? 17 : 0
        return (
          <g key={i} transform={`translate(${Math.cos(a) * far} ${Math.sin(a) * far}) rotate(${i * 47})`}>
            {kind === 0 && <circle r={6} fill={top.fill} />}
            {kind === 1 && <path d="M-8 0Q0-7 8 0Q0 7-8 0Z" fill={top.fill} />}
            {kind === 2 && <circle r={4.4} fill="none" stroke={top.fill} strokeWidth={3.6} />}
          </g>
        )
      })}
    </g>
  )
}

/** A closed or open folder with one job. It stands on `y`. The ribbon is a bookmark. */
export function JobFolder({ x, y, n, done = 0, ribbon = 0, tone = color.counter, opacity = 1, scale = 1 }: {
  x: number; y: number; n: number; done?: number; ribbon?: number; tone?: string; opacity?: number; scale?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y - (1 - opacity) * 40}) scale(${scale})`} opacity={opacity}>
      <path d="M-42-96H-14L-6-86H46V0H-42Z" fill={tone} />
      <rect x={-36} y={-80} width={76} height={76} rx={3} fill="#fffdf6" />
      <text x={-28} y={-54} fontSize={25} fontWeight={750} fill={color.ink}>{n}</text>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M-28 ${-41 + i * 14}H30`} stroke={i < done ? color.leaf : '#d5dedb'} strokeWidth={7} strokeLinecap="round" />
      ))}
      {ribbon > 0 && <path d={`M16-104H34V${-104 + 74 * ribbon}L25 ${-114 + 74 * ribbon}L16 ${-104 + 74 * ribbon}Z`} fill={color.sauce} stroke="#8f2a1d" strokeWidth={2} />}
    </g>
  )
}

/** A belt that carries things to the right. Its top is at `y`. `run` is how far it has moved. */
export function Belt({ x, width, y = COUNTER_Y, run }: { x: number; width: number; y?: number; run: number }) {
  const id = useId()
  const wheels = Math.floor((width - 40) / 62) + 1
  const step = (width - 44) / (wheels - 1)
  return (
    <g transform={`translate(${x} ${y})`}>
      {[40, width - 40].map((leg) => <path key={leg} d={`M${leg} 28V${STAGE.shop - y - 8}M${leg - 18} ${STAGE.shop - y - 8}H${leg + 18}`} stroke="#5d7378" strokeWidth={12} strokeLinecap="round" />)}
      <clipPath id={id}><rect width={width} height={44} rx={22} /></clipPath>
      <rect width={width} height={44} rx={22} fill="#33474b" />
      <g clipPath={`url(#${id})`}>
        {Array.from({ length: Math.ceil(width / 40) + 2 }, (_, i) => (
          <path key={i} d={`M${(i - 1) * 40 + (run % 40)} 0l-8 10`} stroke="#9db2ac" strokeWidth={5} />
        ))}
      </g>
      <rect x={10} y={11} width={width - 20} height={24} rx={12} fill="#dfe8ea" />
      {Array.from({ length: wheels }, (_, i) => (
        <g key={i} transform={`translate(${22 + i * step} 23) rotate(${run * 4})`}>
          <circle r={10} fill="#5d7378" />
          <path d="M-7 0H7M0-7V7" stroke="#dfe8ea" strokeWidth={3} />
        </g>
      ))}
    </g>
  )
}

/** The big notebook on its stand. `x` is its middle, `y` its bottom edge. Rows are cells of text. */
export function Notebook({ x, y, width = 340, head, rows, widths, lit = [], glow = 0, fresh = -1 }: {
  x: number; y: number; width?: number; head: string[]; rows: string[][]
  /** How wide each column is, as parts of the page. */
  widths: number[]
  /** Rows that are part of the answer. */
  lit?: number[]; glow?: number
  /** A row that is being written right now. */
  fresh?: number
}) {
  const row = 35
  const height = 5 * row + 18
  const page = width - 44
  const lefts = widths.map((_, i) => 14 + widths.slice(0, i).reduce((sum, w) => sum + w, 0) * page)
  return (
    <g transform={`translate(${x - width / 2} ${y - height})`}>
      <rect x={4} y={6} width={width} height={height} rx={8} fill="#0d231e" opacity={0.22} />
      <rect width={width} height={height} rx={8} fill="#2f5d8a" />
      <rect x={24} y={7} width={width - 31} height={height - 14} rx={4} fill="#fffdf6" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M14 ${22 + i * 31}H34`} stroke="#c3d2d4" strokeWidth={6} strokeLinecap="round" />)}
      <g transform="translate(30 8)">
        <rect x={6} y={2} width={page} height={row - 3} fill="#dbe7f1" />
        {head.map((text, i) => (
          <text key={i} x={lefts[i]} y={26} fontSize={fitSize(text, 21, widths[i]! * page - 10)} fontWeight={750} fill="#2f5d8a">{text}</text>
        ))}
        {rows.map((cells, r) => (
          <g key={r} transform={`translate(0 ${(r + 1) * row})`}>
            {lit.includes(r) && glow > 0 && <rect x={6} y={1} width={page} height={row - 3} rx={4} fill={color.cheese} opacity={glow} />}
            {r === fresh && <rect x={6} y={1} width={page} height={row - 3} rx={4} fill="none" stroke={color.leaf} strokeWidth={4} />}
            {cells.map((text, i) => (
              <text key={i} x={lefts[i]} y={26} fontSize={fitSize(text, 22, widths[i]! * page - 10)} fontWeight={600} fill={color.ink}>{text}</text>
            ))}
          </g>
        ))}
        {[1, 2, 3, 4].map((r) => <path key={r} d={`M6 ${r * row}H${6 + page}`} stroke="#c9d7e2" strokeWidth={1.5} />)}
        {lefts.slice(1).map((left) => <path key={left} d={`M${left - 9} 2V${5 * row}`} stroke="#c9d7e2" strokeWidth={2} />)}
      </g>
    </g>
  )
}

/** A magnifying glass. `x`, `y` is the middle of the lens. */
export function Lens({ x, y, r = 24, opacity = 1 }: { x: number; y: number; r?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d={`M${r * 0.7} ${r * 0.7}L${r * 1.7} ${r * 1.7}`} stroke={color.woodDark} strokeWidth={9} strokeLinecap="round" />
      <circle r={r} fill="#cfe8f0" opacity={0.35} />
      <circle r={r} fill="none" stroke={color.ink} strokeWidth={5} />
    </g>
  )
}

/** Three arcs and a dot. Off, it has a line through it. */
export function WifiSign({ x, y, on, size = 1 }: { x: number; y: number; on: boolean; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill="none" strokeLinecap="round" strokeWidth={5} stroke={on ? color.leaf : color.muted}>
      <path d="M-22-9Q0-28 22-9M-13 1Q0-11 13 1" />
      <circle cy={11} r={3.5} fill={on ? color.leaf : color.muted} stroke="none" />
      {!on && <path d="M-19 15L19-23" stroke={color.sauce} />}
    </g>
  )
}

/** A lightning bolt: power, or charging. */
export function BoltSign({ x, y, on, size = 1 }: { x: number; y: number; on: boolean; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M4-22L-13 3H-2L-6 21L13-6H2Z" fill={on ? '#d9930d' : color.muted} />
      {!on && <path d="M-19 15L19-23" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" />}
    </g>
  )
}

/** A board of cork in a wooden frame. Children are drawn from its top left corner. */
export function PinBoard({ x, y, width, height, opacity = 1, children }: { x: number; y: number; width: number; height: number; opacity?: number; children?: ReactNode }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-5} y={-3} width={width + 16} height={height + 16} rx={6} fill="#0d231e" opacity={0.2} />
      <rect x={-8} y={-8} width={width + 16} height={height + 16} rx={6} fill={color.woodDark} />
      <rect width={width} height={height} rx={2} fill="#dcae74" />
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 67 + 11) % width} cy={(i * 41 + 9) % height} r={2} fill="#b98448" opacity={0.6} />)}
      {children}
    </g>
  )
}

/** The window of the kitchen in the morning. It covers the evening one. */
export function MorningWindow({ opacity = 1 }: { opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <rect x={30} y={34} width={180} height={120} fill="url(#day)" />
      <circle cx={172} cy={66} r={15} fill="#fff3c4" />
      <path d="M30 154V112H54V98H78V120H96V88H122V110H140V122H166V102H190V116H210V154Z" fill="#a9ccd3" />
      <path d="M120 34V154M30 94H210" stroke={color.woodDark} strokeWidth={5} />
    </g>
  )
}

/** A device, `w` by `h`, that stands on `y`. A fold shows as a line in the middle. */
export function Device({ x, y, w, h, fold = false, fill = '#fffdf6', opacity = 1, children }: {
  x: number; y: number; w: number; h: number; fold?: boolean; fill?: string; opacity?: number
  /** Drawn on the glass, from its middle. */
  children?: ReactNode
}) {
  const id = useId()
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse rx={w * 0.55} ry={5} fill="url(#ground)" />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={9} fill="#22312d" stroke="#7d908a" strokeWidth={2} />
      <clipPath id={id}><rect x={-w / 2 + 6} y={-h + 7} width={w - 12} height={h - 14} rx={5} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={-w / 2} y={-h} width={w} height={h} fill={fill} />
        <g transform={`translate(0 ${-h / 2})`}>{children}</g>
      </g>
      {fold && <path d={`M0 ${-h + 2}V-2`} stroke="#7d908a" strokeWidth={3} />}
    </g>
  )
}

/** An open cardboard box for the post, standing on `y`. Children stand in it and stick out at the top. */
export function PostBox({ x, y, width = 120, height = 70, closed = 0, opacity = 1, children, text }: {
  x: number; y: number; width?: number; height?: number; closed?: number; opacity?: number; children?: ReactNode; text?: string
}) {
  if (opacity <= 0) return null
  const r = width / 2
  const flap = clamp(1 - closed)
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse rx={r * 1.08} ry={6} fill="url(#ground)" />
      {flap > 0.05 && <rect x={-r + 4} y={-height - 8 * flap} width={width - 8} height={12} fill="#9a6d3a" />}
      <g transform={`translate(0 ${-height})`}>{children}</g>
      <rect x={-r} y={-height} width={width} height={height} rx={3} fill="#d6a566" />
      <path d={`M${-r} ${-height}L${-r - 22 * flap} ${-height - 16 * flap}H${-r + 26 - 40 * flap}L${-r + 22} ${-height}Z`} fill="#e9c48d" />
      <path d={`M${r} ${-height}L${r + 22 * flap} ${-height - 16 * flap}H${r - 26 + 40 * flap}L${r - 22} ${-height}Z`} fill="#e9c48d" />
      {closed > 0.6 && <><rect x={-r} y={-height} width={width} height={9} fill="#e9c48d" /><rect x={-9} y={-height} width={18} height={22} fill="#f3e3b8" /></>}
      {text && <text y={-height * 0.3} fontSize={fitSize(text, 23, width - 12)} fontWeight={750} textAnchor="middle" fill={color.woodDark}>{text}</text>}
    </g>
  )
}

export type KitKind = 'plate' | 'words' | 'plug'

/** One part of the set, about 50 wide, drawn around its middle. `size` 0 to 2 is small, middle, large, or one of three plugs. */
export function KitPart({ kind, index, x, y, scale = 1, text, opacity = 1 }: { kind: KitKind; index: 0 | 1 | 2; x: number; y: number; scale?: number; text?: string; opacity?: number }) {
  if (opacity <= 0) return null
  const r = [13, 19, 26][index]!
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {kind === 'plate' && (
        <>
          <circle r={r} fill="#fff" stroke="#7f9399" strokeWidth={3} />
          <circle r={r * 0.6} fill="none" stroke="#a9c4bc" strokeWidth={2.5} />
        </>
      )}
      {kind === 'words' && (
        <>
          <rect x={-25} y={-19} width={50} height={38} rx={4} fill="#fffdf6" stroke="#cdbf98" strokeWidth={2} />
          <rect x={-25} y={-19} width={50} height={8} rx={3} fill="#4b6cb0" />
          <text y={13} fontSize={22} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>
        </>
      )}
      {kind === 'plug' && (
        <g transform="translate(-4 0)" stroke="#8aa0a4" strokeWidth={5} strokeLinecap="round" fill="none">
          {index === 0 && <><path d="M10-7H26M10 7H26" /><circle r={16} fill="#8f2a1d" stroke="none" /></>}
          {index === 1 && <><path d="M10-9L24-9M10 9L24 9" strokeWidth={8} /><rect x={-16} y={-17} width={28} height={34} rx={3} fill="#4b6cb0" stroke="none" /></>}
          {index === 2 && <><path d="M8-12H24M12 0H28M8 12H24" /><path d="M-17-19L14-13V13L-17 19Z" fill="#c47f06" stroke="none" /></>}
        </g>
      )}
    </g>
  )
}
