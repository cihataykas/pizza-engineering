import { useId, type ReactNode } from 'react'
import { follow, type Keyframe } from '../engine/timeline'
import { fitSize } from './measure'
import { color } from './palette'
import { Person, type Arms } from './People'
import { Slice } from './Pizza'
import { PlainWall } from './Station'

/**
 * The dining room and what lies behind it. In the Node.js episodes the waiter is
 * the event loop: one person for all tables. Everything slow happens elsewhere.
 */

/** Where a walking person is: they stand still between two equal stops. */
export function walk(stops: readonly Keyframe[], time: number, rest: 1 | -1 = 1) {
  const step = follow(stops, time + 0.05) - follow(stops, time - 0.05)
  const walking = Math.abs(step) > 0.4
  return { x: follow(stops, time), walking, facing: walking ? Math.sign(step) : rest }
}

/** A warm wall with two pictures, for the guests' side of the shop. */
export function DiningWall({ x = 0, width = 960, pictures = [] }: { x?: number; width?: number; pictures?: readonly number[] }) {
  return (
    <g>
      <PlainWall x={x} width={width} tint="#ffd9a0" />
      {pictures.map((px, i) => (
        <g key={px} transform={`translate(${px} 78)`}>
          <rect x={-40} y={-32} width={80} height={64} rx={4} fill={color.woodDark} />
          <rect x={-33} y={-25} width={66} height={50} fill={i % 2 ? '#dff0f2' : '#fff4d8'} />
          {i % 2
            ? <path d="M-33 25V8L-14-8L2 8L14-2L33 14V25Z" fill="#6fb77e" />
            : <Slice x={0} y={-2} size={19} />}
        </g>
      ))}
    </g>
  )
}

/** A round table with a cloth and a number. The guest sits behind it. Children stand on it, around 0, 0. */
export function GuestTable({ x, n, look, time, mood = 0.5, arms = 'down', here = 1, scale = 1, children }: {
  x: number; n?: number; look?: number; time: number; mood?: number; arms?: Arms; here?: number; scale?: number; children?: ReactNode
}) {
  const id = useId()
  return (
    <g transform={`translate(${x} 354) scale(${scale})`}>
      {look !== undefined && <Person x={0} y={-16} look={look} time={time} mood={mood} arms={arms} scale={0.88} opacity={here} />}
      <ellipse cy={2} rx={68} ry={8} fill="url(#ground)" />
      <clipPath id={id}><path d="M-60-66H60L54-8Q40-2 27-8T0-8T-27-8T-54-8Z" /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={-60} y={-66} width={120} height={66} fill="#fffaf0" />
        <path d="M-60-40H60M-60-20H60" stroke={color.sauce} strokeOpacity={0.28} strokeWidth={8} />
        <path d="M-44-66V0M-22-66V0M22-66V0M44-66V0" stroke={color.sauce} strokeOpacity={0.28} strokeWidth={8} />
      </g>
      <ellipse cy={-66} rx={62} ry={11} fill="#fff" stroke="#e6d9bb" strokeWidth={1.5} />
      {n !== undefined && (
        <g transform="translate(0 -31)">
          <circle r={18} fill={color.ink} />
          <text y={8} fontSize={24} fontWeight={750} textAnchor="middle" fill="#fff">{n}</text>
        </g>
      )}
      <g transform="translate(0 -66)">{children}</g>
    </g>
  )
}

/** The opening to the kitchen, with a shelf under it. Children are cut off at its edge. */
export function KitchenPass({ x, width, children }: { x: number; width: number; children?: ReactNode }) {
  const id = useId()
  return (
    <g>
      <clipPath id={id}><rect x={x} y={74} width={width} height={188} /></clipPath>
      <rect x={x - 12} y={62} width={width + 24} height={206} rx={5} fill={color.woodDark} />
      <rect x={x} y={74} width={width} height={188} fill="#33200f" />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={x + width / 2} cy={90} rx={width * 0.75} ry={170} fill="url(#lamp)" />
        {children}
      </g>
    </g>
  )
}

/** A long shelf on the wall. Its surface is at `y`. */
export function LongShelf({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g>
      <path d={`M${x + 22} ${y + 8}v26l-14-26M${x + width - 22} ${y + 8}v26l14-26`} fill={color.woodDark} />
      <rect x={x} y={y} width={width} height={13} rx={4} fill={color.wood} />
      <rect x={x} y={y} width={width} height={5} rx={2} fill="#c78f5a" />
    </g>
  )
}

export type JobKind = 'order' | 'pizza' | 'bill' | 'coffee' | 'call'

/** The sign of a small job, about 40 wide, around 0, 0. */
export function JobSign({ kind }: { kind: JobKind }) {
  switch (kind) {
    case 'pizza': return <Slice x={0} y={-2} size={19} />
    case 'order': return (
      <g>
        <rect x={-14} y={-17} width={24} height={32} rx={3} fill="#4b6cb0" />
        <path d="M-9-9H5M-9-2H5M-9 5H0" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
        <path d="M16-14L4 10L3 17L9 13L21-11Z" fill={color.cheese} stroke={color.ink} strokeWidth={1.8} />
      </g>
    )
    case 'bill': return (
      <g>
        <path d="M-13-18H13V18L7 13L0 18L-7 13L-13 18Z" fill="#fff" stroke={color.leaf} strokeWidth={3} />
        <path d="M-7-10H7M-7-3H7" stroke={color.leaf} strokeWidth={3} />
        <circle cx={5} cy={6} r={4} fill="#d9930d" />
      </g>
    )
    case 'coffee': return (
      <g>
        <path d="M-15-6H11V6Q11 15 2 15H-6Q-15 15-15 6Z" fill="#8a5a36" />
        <path d="M11-3Q21-3 20 4T10 9" stroke="#8a5a36" strokeWidth={4} fill="none" />
        <path d="M-7-11q4-4 0-8M3-11q4-4 0-8" stroke={color.inkSoft} strokeWidth={2.6} strokeLinecap="round" fill="none" />
      </g>
    )
    case 'call': return <path d="M-15-9Q-13-17-6-14L-3-6L-8-2Q-3 8 6 11L10 6L17 10Q19 17 10 18Q-13 15-15-9Z" fill={color.ink} />
  }
}

/** A note with one small job and a table number. `x` is its middle, `y` its bottom. */
export function JobNote({ x, y, kind, table, size = 1, turn = 0, glow = 0, opacity = 1 }: {
  x: number; y: number; kind: JobKind; table?: number; size?: number; turn?: number; glow?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const wide = table === undefined ? 52 : 78
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      <rect x={-wide / 2 + 3} y={-53} width={wide} height={56} rx={5} fill="#0d231e" opacity={0.17} />
      <rect x={-wide / 2} y={-56} width={wide} height={56} rx={5} fill="#fffdf6" stroke={glow > 0.5 ? '#d9930d' : '#d9c9a2'} strokeWidth={glow > 0.5 ? 4 : 1.8} />
      <g transform={`translate(${table === undefined ? 0 : -18} -28)`}><JobSign kind={kind} /></g>
      {table !== undefined && (
        <g transform="translate(20 -28)">
          <circle r={15} fill={color.ink} />
          <text y={7.5} fontSize={21} fontWeight={750} textAnchor="middle" fill="#fff">{table}</text>
        </g>
      )}
    </g>
  )
}

export type BuzzerState = 'pending' | 'fulfilled' | 'rejected'

/** The thing a guest gets while the kitchen works. Lamps run around while it waits, then it shows a tick or a cross. */
export function Buzzer({ x, y, state, time, size = 1, opacity = 1 }: { x: number; y: number; state: BuzzerState; time: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const tone = state === 'pending' ? '#8fa3a8' : state === 'fulfilled' ? color.leaf : color.sauce
  const shake = state === 'pending' ? 0 : Math.sin(time * 40) * 1.2
  return (
    <g transform={`translate(${x + shake} ${y}) scale(${size})`} opacity={opacity}>
      <circle cy={4} r={42} fill="#0d231e" opacity={0.2} />
      <circle r={42} fill={color.ink} />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2
        const lit = state !== 'pending' || Math.floor(time * 6) % 10 === i
        return <circle key={i} cx={Math.cos(a) * 34} cy={Math.sin(a) * 34} r={4.6} fill={lit ? (state === 'pending' ? color.cheese : state === 'fulfilled' ? '#8ff0b6' : '#ff9b8a') : '#47605a'} />
      })}
      <circle r={25} fill={tone} />
      {state === 'pending'
        ? <path d="M-9-13H9L1.5 0L9 13H-9L-1.5 0Z" fill="#fff" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
        : <path d={state === 'fulfilled' ? 'M-12 1L-3 10L13-9' : 'M-10-10L10 10M10-10L-10 10'} stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
    </g>
  )
}

/** A soft heap of dough. `busy` presses it. `y` is the table under it. */
export function DoughHeap({ x, y, width, height, time, busy = false }: { x: number; y: number; width: number; height: number; time: number; busy?: boolean }) {
  const press = busy ? Math.abs(Math.sin(time * 5)) : 0
  const w = (width / 2) * (1 + press * 0.05)
  const h = height * (1 - press * 0.09)
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-w} 0Q${-w * 1.08} ${-h * 0.5} ${-w * 0.66} ${-h * 0.7}Q${-w * 0.4} ${-h * 1.08} 0 ${-h}Q${w * 0.46} ${-h * 1.04} ${w * 0.68} ${-h * 0.66}Q${w * 1.08} ${-h * 0.44} ${w} 0Z`} fill={color.dough} stroke="#d9b577" strokeWidth={2.5} />
      <path d={`M${-w * 0.6} ${-h * 0.5}Q${-w * 0.3} ${-h * 0.8} ${w * 0.05} ${-h * 0.78}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.55} fill="none" />
      <path d={`M${w * 0.2} ${-h * 0.3}Q${w * 0.45} ${-h * 0.4} ${w * 0.62} ${-h * 0.22}`} stroke="#d9b577" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** A cardboard parcel with a name on it. `x` is the middle, `y` the bottom. */
export function Parcel({ x, y, text, width = 118, height = 84, open = 0, opacity = 1, sub }: {
  x: number; y: number; text: string; width?: number; height?: number; open?: number; opacity?: number; sub?: string
}) {
  if (opacity <= 0) return null
  const r = width / 2
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse rx={r * 1.1} ry={6} fill="url(#ground)" />
      {open > 0 && (
        <g fill="#c08d4c">
          <path d={`M${-r} ${-height}L${-r - 26 * open} ${-height - 22 * open}L${-r * 0.35 - 26 * open} ${-height - 26 * open}L${-r * 0.2} ${-height}Z`} />
          <path d={`M${r} ${-height}L${r + 26 * open} ${-height - 22 * open}L${r * 0.35 + 26 * open} ${-height - 26 * open}L${r * 0.2} ${-height}Z`} />
        </g>
      )}
      <rect x={-r} y={-height} width={width} height={height} rx={4} fill="#d6a566" />
      <rect x={-r} y={-height} width={width} height={9} rx={3} fill={open > 0.5 ? '#7d5a2c' : '#e9c48d'} />
      {open < 0.5 && <rect x={-9} y={-height} width={18} height={20} fill="#f3e3b8" />}
      <rect x={-r + 9} y={-height + 25} width={width - 18} height={sub ? 50 : 34} rx={4} fill="#fffdf6" />
      <text y={-height + 49} fontSize={fitSize(text, 23, width - 26)} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
      {sub && <text className="code" y={-height + 69} fontSize={20} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{sub}</text>}
    </g>
  )
}

/** A steel soup pot with a window that shows how full it is. `x` is its middle, `y` its bottom. */
export function SoupPot({ x, y, width, height, full, time, children }: {
  x: number; y: number; width: number; height: number; full: number; time: number; children?: ReactNode
}) {
  const r = width / 2
  const level = (height - 34) * full
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={r * 1.12} ry={8} fill="url(#ground)" />
      <path d={`M${-r} ${-height * 0.72}h${-width * 0.09}v${height * 0.16}h${width * 0.09}M${r} ${-height * 0.72}h${width * 0.09}v${height * 0.16}h${-width * 0.09}`} stroke="#5d7076" strokeWidth={9} strokeLinejoin="round" fill="none" />
      <path d={`M${-r} ${-height}H${r}V-14Q${r} 0 ${r - 14} 0H${-r + 14}Q${-r} 0 ${-r}-14Z`} fill="#8fa3a8" />
      <path d={`M${r * 0.45} ${-height}H${r}V-14Q${r} 0 ${r - 14} 0H${r * 0.45}Z`} fill="#0d231e" opacity={0.12} />
      <ellipse cy={-height} rx={r} ry={width * 0.075} fill="#c9d7d2" />
      <ellipse cy={-height + 1} rx={r - 7} ry={width * 0.075 - 4} fill={full > 0.9 ? SOUP : '#5d7076'} />
      <rect x={-r * 0.3} y={-height + 20} width={r * 0.6} height={height - 32} rx={7} fill="#eaf5f1" stroke="#5d7076" strokeWidth={3} />
      {level > 0 && <rect x={-r * 0.3 + 4} y={-14 - level} width={r * 0.6 - 8} height={level} rx={4} fill={SOUP} />}
      {level > 14 && [0, 1, 2].map((i) => (
        <circle key={i} cx={-r * 0.16 + i * r * 0.16} cy={-18 - ((time * 0.5 + i * 0.35) % 1) * (level - 12)} r={3} fill="#fff" opacity={0.6} />
      ))}
      {children}
    </g>
  )
}
export const SOUP = '#ef8b33'

/** A bowl. `full` lets soup and steam appear. `y` is the table. */
export function SoupBowl({ x, y, full, time }: { x: number; y: number; full: number; time: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={-21} rx={25} ry={6} fill="#dfe9e6" />
      {full > 0 && <ellipse cy={-21 + (1 - full) * 4} rx={21 * (0.5 + full * 0.5)} ry={4.4} fill={SOUP} />}
      <path d="M-26-21Q-24 0-9 0H9Q24 0 26-21Q0-12-26-21Z" fill="#2f6f94" />
      {full > 0.9 && (
        <g fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round">
          {[-8, 6].map((dx, i) => {
            const rise = (time * 0.5 + i * 0.4) % 1
            return <path key={dx} d={`M${dx} ${-28 - rise * 14}q4-4 0-8t0-8`} opacity={Math.sin(rise * Math.PI) * 0.8} />
          })}
        </g>
      )}
    </g>
  )
}

/** A glass pipe. Soup runs through it in separate drops. `run` is how far the first drop has come, 0 to 1. */
export function GlassPipe({ d, length, time, run = 1, width = 26 }: { d: string; length: number; time: number; run?: number; width?: number }) {
  const id = useId()
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={960} height={540}>
        <path d={d} stroke="#fff" strokeWidth={width} strokeDasharray={`${length * run} ${length * 2}`} strokeLinecap="butt" />
      </mask>
      <path d={d} stroke="#7f9399" strokeWidth={width} />
      <path d={d} stroke="#eaf5f1" strokeWidth={width - 7} />
      {run > 0 && <path d={d} mask={`url(#${id})`} stroke={SOUP} strokeWidth={width - 11} strokeDasharray="16 26" strokeDashoffset={-time * 80} />}
      <path d={d} stroke="#fff" strokeWidth={3} opacity={0.5} transform={`translate(0 ${-width * 0.2})`} />
    </g>
  )
}

/** A thick dirty plate, or a clean one. `y` is its bottom. */
export function ThickPlate({ x, y, clean = false, turn = 0 }: { x: number; y: number; clean?: boolean; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d="M-36-11Q-30 0-16 0H16Q30 0 36-11Z" fill={clean ? '#dfe9e6' : '#c9d7d2'} />
      <ellipse cy={-11} rx={36} ry={5.5} fill="#fff" stroke="#a9c4bc" strokeWidth={1.6} />
      {!clean && <path d="M-22-11q8-4 16 0t14 1q8-3 14 0" stroke={color.sauce} strokeWidth={4} strokeLinecap="round" fill="none" />}
    </g>
  )
}

/** Pieces of a plate on the floor. */
export function BrokenPlate({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity} fill="#fff" stroke="#8fa8a0" strokeWidth={2} strokeLinejoin="round">
      <path d="M-34 2L-26-12L-10-6L-14 3Z" />
      <path d="M-6 3L2-13L16-5L10 4Z" />
      <path d="M18 3L24-9L36-2L32 4Z" />
      <path d="M-18-16L-12-24M22-18L30-24M2-22V-30" stroke={color.sauce} strokeWidth={4} strokeLinecap="round" />
    </g>
  )
}

/** A sign on a stick: a hand for "wait", an arrow for "go". `x`, `y` is the hand that holds it. */
export function Paddle({ x, y, go, text, opacity = 1 }: { x: number; y: number; go: boolean; text: string; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d="M0 6V-40" stroke={color.woodDark} strokeWidth={8} strokeLinecap="round" />
      <rect x={-58} y={-112} width={116} height={78} rx={14} fill={go ? color.leaf : color.sauce} stroke="#fff" strokeWidth={4} />
      <g transform="translate(0 -88)" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {go ? <path d="M16 0H-16M-5-10L-16 0L-5 10" /> : <path d="M-8-9V9M8-9V9" strokeWidth={8} />}
      </g>
      <text y={-46} fontSize={fitSize(text, 24, 104)} fontWeight={750} textAnchor="middle" fill="#fff">{text}</text>
    </g>
  )
}

/** Receipts in a heap. `count` papers, twelve make about 60 units of height. `y` is the desk. */
export function Receipts({ x, y, count, wide = 1 }: { x: number; y: number; count: number; wide?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: Math.max(0, Math.ceil(count)) }, (_, i) => (
        <g key={i} transform={`translate(${Math.sin(i * 2.3) * 7 * wide} ${-i * 5}) rotate(${Math.sin(i * 1.7) * 5})`}>
          <path d="M-30-1L-22-9H34L28-1Z" fill="#fffdf6" stroke="#cdbf98" strokeWidth={1.6} />
          <path d="M-14-5H18" stroke={color.inkSoft} strokeWidth={1.8} opacity={0.6} />
        </g>
      ))}
    </g>
  )
}

/** A desk calculator with a display. `y` is the desk. */
export function Calculator({ x, y, value }: { x: number; y: number; value: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-50 0L-44-62H44L50 0Z" fill="#4b6cb0" />
      <rect x={-41} y={-57} width={82} height={25} rx={3} fill={color.ink} />
      <text className="code" x={37} y={-38} fontSize={fitSize(value, 20, 76)} fontWeight={700} textAnchor="end" fill="#a8f0c6">{value}</text>
      <g fill="#fff4dc">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={-39 + (i % 4) * 21} y={-26 + Math.floor(i / 4) * 12} width={15} height={8} rx={2} />)}
      </g>
    </g>
  )
}
