import type { ReactNode } from 'react'
import { mix } from '../engine/timeline'
import { COUNTER_Y, STAGE } from './Kitchen'
import { fitSize } from './measure'
import { color } from './palette'

/** Things that a robot looks up, fills in or plugs in: binders, forms, a storeroom, gadgets and plugs. */

/** A small flame, for things that are hot. `y` is its bottom. */
export function Flame({ x, y, size = 1, time = 0, opacity = 1 }: { x: number; y: number; size?: number; time?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const lean = Math.sin(time * 6 + x) * 3
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d={`M0 0Q-16-2-14-16Q-12-26-3-32Q${lean}-40 ${2 + lean}-46Q14-32 14-17Q14-1 0 0Z`} fill="#e2562b" />
      <path d={`M0-1Q-8-3-7-12Q-4-20 ${1 + lean * 0.5}-26Q8-18 8-11Q8-2 0-1Z`} fill="#ffd66b" />
    </g>
  )
}

/** An open ring binder on a stand. Children are drawn from the top left corner of its right page. */
export function Binder({ x, y = 362, time, flipping = false, children, left }: {
  x: number; y?: number; time: number; flipping?: boolean; children?: ReactNode; left?: ReactNode
}) {
  const leaf = (time * 1.9) % 1
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={92} ry={8} fill="url(#ground)" />
      <path d="M-8-110H8V-8H-8Z" fill={color.woodDark} />
      <rect x={-46} y={-11} width={92} height={11} rx={4} fill={color.woodDark} />
      <path d="M-132-112H132L122-96H-122Z" fill={color.wood} />
      <rect x={-128} y={-256} width={256} height={148} rx={7} fill={color.sauce} />
      <rect x={-119} y={-248} width={114} height={134} rx={3} fill="#fffdf6" />
      <rect x={5} y={-248} width={114} height={134} rx={3} fill="#fffdf6" />
      <path d="M-119-248H-5V-114H-119Z" fill="url(#shade)" opacity={0.5} />
      <g transform="translate(-119 -248)">{left ?? <path d="M14 24H100M14 44H100M14 64H86M14 84H100M14 104H72" stroke="#c9d7d2" strokeWidth={5} strokeLinecap="round" />}</g>
      <g transform="translate(5 -248)">{children ?? <path d="M14 24H100M14 44H100M14 64H86M14 84H100M14 104H72" stroke="#c9d7d2" strokeWidth={5} strokeLinecap="round" />}</g>
      {flipping && (
        <path
          d={`M0-248Q${mix(60, -60, leaf)} ${-262 - Math.sin(leaf * Math.PI) * 14} ${mix(119, -119, leaf)}-248V-114Q${mix(60, -60, leaf)} ${-128 - Math.sin(leaf * Math.PI) * 14} 0-114Z`}
          fill="#fff7dc" stroke="#cdbf98" strokeWidth={2}
        />
      )}
      {[-226, -181, -136].map((ring) => <path key={ring} d={`M-9 ${ring}Q0 ${ring - 14} 9 ${ring}`} stroke="#8aa0a4" strokeWidth={5} strokeLinecap="round" fill="none" />)}
    </g>
  )
}

/** A form with named boxes. An empty string leaves a box empty. `x`, `y` is its top left corner. */
export function FormSheet({ x, y, title, rows, width = 250, turn = 0, scale = 1, opacity = 1, glow, bad }: {
  x: number; y: number; title: string; rows: readonly (readonly [label: string, value: string])[]
  width?: number; turn?: number; scale?: number; opacity?: number
  /** The box that is being filled in, and the box with a problem. */
  glow?: number; bad?: number
}) {
  if (opacity <= 0) return null
  const height = 52 + rows.length * 58
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`} opacity={opacity}>
      <rect x={4} y={5} width={width} height={height} rx={5} fill="#0d231e" opacity={0.18} />
      <rect width={width} height={height} rx={5} fill="#fffdf6" />
      <rect width={width} height={38} rx={5} fill={color.counter} />
      <text x={width / 2} y={27} fontSize={22} fontWeight={700} textAnchor="middle" fill="#fff">{title}</text>
      {rows.map(([label, value], i) => (
        <g key={label} transform={`translate(12 ${50 + i * 58})`}>
          <text y={31} fontSize={fitSize(label, 21, width * 0.32 - 8)} fontWeight={650} fill={color.inkSoft}>{label}</text>
          <rect x={width * 0.32} width={width * 0.68 - 24} height={46} rx={6} fill={i === bad ? '#ffd9cf' : i === glow ? '#fff2c4' : '#fff'}
            stroke={i === bad ? color.sauce : color.ink} strokeWidth={i === glow || i === bad ? 4 : 2.5} />
          <text x={width * 0.66 - 12} y={31} fontSize={fitSize(value, 24, width * 0.68 - 34)} fontWeight={750} textAnchor="middle" fill={i === bad ? color.sauce : color.ink}>{value}</text>
        </g>
      ))}
    </g>
  )
}

/** A closed box from the storeroom. `y` is its bottom. */
export function StockBox({ x, y, size = 1, children, opacity = 1 }: { x: number; y: number; size?: number; children?: ReactNode; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <rect x={-30} y={-44} width={60} height={44} rx={3} fill="#d6a566" />
      <rect x={-30} y={-44} width={60} height={8} rx={3} fill="#e9c48d" />
      <rect x={-6} y={-44} width={12} height={14} fill="#f3e3b8" />
      {children ?? <Mushroom y={-6} />}
    </g>
  )
}

export function Mushroom({ x = 0, y = 0, size = 1 }: { x?: number; y?: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-5-12L-6-1Q0 2 6-1L5-12Z" fill="#fff6e0" stroke="#b98d52" strokeWidth={1.4} />
      <path d="M-14-11Q-13-25 0-25T14-11Q0-7-14-11Z" fill="#fffdf6" stroke="#b98d52" strokeWidth={1.8} />
    </g>
  )
}

/** A small room behind a door. `open` goes from 0 to 1. Children stand on its floor, from the middle. */
export function Storeroom({ x, open = 0, sign, children }: { x: number; open?: number; sign: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} 346)`}>
      <rect x={-104} y={-262} width={208} height={262} rx={5} fill={color.woodDark} />
      <rect x={-92} y={-250} width={184} height={250} fill="#33200f" />
      <ellipse cy={-120} rx={92} ry={120} fill="url(#lamp)" opacity={open * 0.6} />
      <rect x={-92} y={-96} width={184} height={8} fill={color.wood} />
      {open > 0.02 && children}
      <g transform={`translate(92 0) scale(${1 - open * 0.8} 1)`}>
        <rect x={-184} y={-250} width={184} height={250} fill="url(#wood)" />
        <rect x={-168} y={-234} width={152} height={98} rx={4} fill="none" stroke="#7d4e29" strokeWidth={4} />
        <rect x={-168} y={-118} width={152} height={102} rx={4} fill="none" stroke="#7d4e29" strokeWidth={4} />
        <circle cx={-164} cy={-126} r={8} fill={color.cheese} stroke="#a8741a" strokeWidth={2} />
      </g>
      <rect x={-86} y={-300} width={172} height={36} rx={6} fill={color.ink} />
      <text y={-274} fontSize={23} fontWeight={700} textAnchor="middle" fill="#fff">{sign}</text>
    </g>
  )
}

export type GadgetKind = 'mixer' | 'scale' | 'clock' | 'phone' | 'radio' | 'calendar'

/** Tools that stand on the counter. `y` is the surface. All are about 80 wide and 90 high. */
export function Gadget({ kind, x, y, time, size = 1, opacity = 1 }: { kind: GadgetKind; x: number; y: number; time: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      {kind === 'mixer' && (
        <>
          <rect x={-38} y={-10} width={76} height={10} rx={4} fill="#8f2a1d" />
          <path d="M14-10V-62H36V-10Z" fill={color.sauce} />
          <path d="M-36-84Q-36-90-28-90H24Q38-90 38-76V-60H-24Q-36-60-36-72Z" fill={color.sauce} />
          <path d="M-28-83H18" stroke="#fff" strokeWidth={4} opacity={0.4} strokeLinecap="round" />
          <path d={`M-14-60V-30M${-14 - Math.sin(time * 14) * 7}-46V-28M${-14 + Math.sin(time * 14) * 7}-46V-28`} stroke="#8aa0a4" strokeWidth={4} strokeLinecap="round" />
          <path d="M-36-38H8Q6-10-14-10T-36-38Z" fill="#dfe8ea" stroke="#9db0b3" strokeWidth={2} />
        </>
      )}
      {kind === 'scale' && (
        <>
          <path d="M-36 0L-28-52H28L36 0Z" fill="#4b6cb0" />
          <circle cy={-26} r={18} fill="#fffdf6" />
          <path d="M0-26V-39" stroke={color.sauce} strokeWidth={4} strokeLinecap="round" transform={`rotate(${40 + Math.sin(time * 3) * 24} 0 -26)`} />
          <rect x={-5} y={-62} width={10} height={12} fill="#5d7378" />
          <path d="M-40-70H40Q34-58 20-58H-20Q-34-58-40-70Z" fill="#dfe8ea" stroke="#9db0b3" strokeWidth={2} />
        </>
      )}
      {kind === 'clock' && (
        <>
          <path d="M-22-10L-28 0M22-10L28 0" stroke={color.ink} strokeWidth={7} strokeLinecap="round" />
          <circle cx={-22} cy={-74} r={11} fill="#d9930d" />
          <circle cx={22} cy={-74} r={11} fill="#d9930d" />
          <circle cy={-40} r={36} fill={color.ink} />
          <circle cy={-40} r={29} fill="#fffdf6" />
          <path d="M0-40V-60" stroke={color.ink} strokeWidth={4} strokeLinecap="round" transform={`rotate(${time * 40} 0 -40)`} />
          <path d="M0-40L10-30" stroke={color.sauce} strokeWidth={4} strokeLinecap="round" />
        </>
      )}
      {kind === 'phone' && (
        <>
          <path d="M-36 0L-24-42H24L36 0Z" fill={color.leaf} />
          <circle cy={-20} r={13} fill="#fff4dc" />
          <circle cy={-20} r={5} fill={color.ink} />
          <path d="M-40-46Q-42-66-24-66H24Q42-66 40-46Q32-40 22-48Q20-54 12-54H-12Q-20-54-22-48Q-32-40-40-46Z" fill="#1c5e3b" transform={`rotate(${Math.sin(time * 30) * 2 * Math.max(0, Math.sin(time * 2))} 0 -56)`} />
        </>
      )}
      {kind === 'radio' && (
        <>
          <path d="M20-58L34-92" stroke="#8aa0a4" strokeWidth={4} strokeLinecap="round" />
          <rect x={-40} y={-60} width={80} height={60} rx={9} fill="#8a5aa8" />
          <circle cx={-16} cy={-28} r={17} fill={color.ink} />
          <circle cx={-16} cy={-28} r={9 + Math.sin(time * 9) * 2} fill="#b9a3c9" />
          <rect x={10} y={-46} width={22} height={12} rx={3} fill="#fff4dc" />
          <circle cx={21} cy={-18} r={7} fill="#fff4dc" />
        </>
      )}
      {kind === 'calendar' && (
        <>
          <rect x={-38} y={-84} width={76} height={84} rx={6} fill="#fffdf6" stroke="#cdbf98" strokeWidth={2} />
          <path d="M-38-60V-78Q-38-84-32-84H32Q38-84 38-78V-60Z" fill={color.sauce} />
          <path d="M-20-91V-77M20-91V-77" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-31 + (i % 4) * 16.5} y={-52 + Math.floor(i / 4) * 16} width={12} height={11} rx={2} fill={i === Math.floor(time) % 12 ? color.cheese : '#d5e2de'} />)}
        </>
      )}
    </g>
  )
}

export type PlugKind = 'round' | 'flat' | 'three' | 'square' | 'cross' | 'agreed'
const plugTone: Record<PlugKind, string> = { round: '#8f2a1d', flat: '#4b6cb0', three: '#c47f06', square: '#1c5e3b', cross: '#8a5aa8', agreed: color.ink }

/** A plug that points to the right, its pins end near x = 24. Every kind has its own shape. */
export function Plug({ kind, x, y, turn = 0, size = 1, tone, opacity = 1 }: { kind: PlugKind; x: number; y: number; turn?: number; size?: number; tone?: string; opacity?: number }) {
  if (opacity <= 0) return null
  const fill = tone ?? plugTone[kind]
  const pin = { stroke: '#8aa0a4', strokeWidth: 5, strokeLinecap: 'round', fill: 'none' } as const
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      {kind === 'round' && <><path d="M6 0H22" {...pin} strokeWidth={9} /><circle r={15} fill={fill} /></>}
      {kind === 'flat' && <><path d="M8-8H22M8 8H22" {...pin} /><rect x={-14} y={-15} width={24} height={30} rx={3} fill={fill} /></>}
      {kind === 'three' && <><path d="M4-10H20M8 0H24M4 10H20" {...pin} /><path d="M-15-17L12-12V12L-15 17Z" fill={fill} /></>}
      {kind === 'square' && <><rect x={8} y={-7} width={15} height={14} fill="#8aa0a4" /><rect x={-15} y={-15} width={26} height={30} fill={fill} /></>}
      {kind === 'cross' && <><path d="M8 0H24M18-8V8" {...pin} /><path d="M-15-15L12 0L-15 15Z" fill={fill} stroke={fill} strokeWidth={5} strokeLinejoin="round" /></>}
      {kind === 'agreed' && (
        <>
          <path d="M8-7H22M8 7H22" {...pin} strokeWidth={6} />
          <path d="M-16-9Q-16-15-8-15H6Q12-15 12-9V9Q12 15 6 15H-8Q-16 15-16 9Z" fill={fill} />
          <circle cx={-2} r={5.5} fill={color.cheese} />
        </>
      )}
    </g>
  )
}

/** A loose cable that hangs a little between two points. */
export function Cable({ from, to, sag = 40, stroke = color.ink, grow = 1, width = 5, opacity = 1 }: {
  from: readonly [number, number]; to: readonly [number, number]; sag?: number; stroke?: string; grow?: number; width?: number; opacity?: number
}) {
  if (grow <= 0 || opacity <= 0) return null
  return (
    <path
      d={`M${from[0]} ${from[1]}C${mix(from[0], to[0], 0.3)} ${from[1] + sag} ${mix(from[0], to[0], 0.7)} ${to[1] + sag} ${to[0]} ${to[1]}`}
      stroke={stroke} strokeWidth={width} strokeLinecap="round" fill="none" opacity={opacity} pathLength={1} strokeDasharray={grow < 1 ? `${grow} 2` : undefined}
    />
  )
}

/** The agreed socket: a long bar on the wall with the same holes everywhere. */
export function SocketBar({ x, y, width, places, text }: { x: number; y: number; width: number; places: number; text?: string }) {
  const step = width / places
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={3} y={5} width={width} height={54} rx={12} fill="#0d231e" opacity={0.18} />
      <rect width={width} height={54} rx={12} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
      {Array.from({ length: places }, (_, i) => (
        <g key={i} transform={`translate(${step * (i + 0.5)} 27)`}>
          <circle r={18} fill="#d5e2de" />
          <circle cx={-7} r={4} fill={color.ink} />
          <circle cx={7} r={4} fill={color.ink} />
        </g>
      ))}
      {text && <text x={width / 2} y={-12} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>}
    </g>
  )
}

/** A pair of scissors that opens and closes. Its blades point to the right from 0, 0. */
export function Scissors({ x, y, time, turn = 0 }: { x: number; y: number; time: number; turn?: number }) {
  const angle = 10 + Math.abs(Math.sin(time * 6)) * 16
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      {[1, -1].map((side) => (
        <g key={side} transform={`rotate(${side * angle})`}>
          <path d="M-6-4L52-1Q54 0 52 2L-6 4Z" fill="#c3d2d4" stroke="#7f9399" strokeWidth={1.5} />
          <ellipse cx={-26} cy={side * -7} rx={19} ry={11} fill="none" stroke={color.sauce} strokeWidth={7} />
        </g>
      ))}
      <circle r={4} fill={color.ink} />
    </g>
  )
}

/** A narrow table without doors, for the things a story needs. */
export function Table({ x, width }: { x: number; width: number }) {
  return (
    <g>
      <path d={`M${x + 18} ${COUNTER_Y}V${STAGE.shop - 6}M${x + width - 18} ${COUNTER_Y}V${STAGE.shop - 6}`} stroke={color.woodDark} strokeWidth={13} />
      <rect x={x} y={COUNTER_Y - 6} width={width} height={17} rx={5} fill={color.wood} />
      <rect x={x} y={COUNTER_Y - 6} width={width} height={6} rx={3} fill="#c78f5a" />
    </g>
  )
}
