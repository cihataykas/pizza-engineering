import { memo, type ReactNode } from 'react'
import { STAGE } from './Kitchen'
import { color } from './palette'

/** Houses, a road and the sky by day. For stories that happen between places. */
export const Street = memo(function Street() {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#day)" />
      <circle cx={70} cy={52} r={24} fill="#fff3c4" />
      <g fill="#fff" opacity={0.85}>
        <path d="M468 62Q468 46 486 48Q494 32 512 42Q532 38 532 56Q544 62 532 68H476Q464 68 468 62Z" />
        <path d="M640 34Q642 24 654 26Q662 16 674 24Q686 24 684 36H644Z" />
      </g>
      <path d="M0 310V190H60V160H120V206H176V178H250V230H310V150H376V212H440V186H520V236H590V166H650V200H720V174H790V220H850V156H910V196H960V310Z" fill="#a9ccd3" />
      <g fill="#d8edf0">
        {[[16, 208], [16, 240], [76, 178], [76, 210], [190, 196], [214, 196], [326, 168], [350, 168], [326, 200], [456, 204], [480, 204], [606, 184], [606, 216], [736, 192], [760, 192], [866, 174], [866, 206], [888, 174]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={13} height={17} rx={1} />
        ))}
      </g>
      <rect y={306} width={STAGE.width} height={22} fill="#c6d1ce" />
      <rect y={324} width={STAGE.width} height={6} fill="#94a5a1" />
      <rect y={330} width={STAGE.width} height={38} fill="#53615e" />
      <path d="M20 350H960" stroke="#e9f0ee" strokeWidth={4} strokeDasharray="42 34" />
    </g>
  )
})

/** Stripes above a door or a window. */
export function Stripes({ x, y, width, count, tone = '#d2452f' }: { x: number; y: number; width: number; count: number; tone?: string }) {
  const step = width / count
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={`M${x + i * step} ${y}h${step}v24a${step / 2} 9 0 0 1${-step} 0Z`} fill={i % 2 ? '#fffaf0' : tone} />
      ))}
      <rect x={x - 3} y={y - 6} width={width + 6} height={8} rx={3} fill={color.counterDark} />
    </g>
  )
}

/** A small pizza shop seen from the street. `x` is its middle, 324 its floor. */
export function SmallShop({ x, name, closed = false, opacity = 1 }: { x: number; name: string; closed?: boolean; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} 324)`} opacity={opacity}>
      <rect x={-82} y={-196} width={164} height={196} fill="url(#brick)" />
      <rect x={-82} y={-196} width={164} height={196} fill="url(#bricks)" />
      <rect x={-88} y={-204} width={176} height={12} rx={3} fill={color.counterDark} />
      <rect x={-70} y={-184} width={140} height={38} rx={5} fill={closed ? '#8f9d99' : color.ink} />
      <text y={-157} fontSize={24} fontWeight={750} textAnchor="middle" fill={closed ? '#fff' : color.cheese}>{name}</text>
      <rect x={-68} y={-92} width={74} height={62} fill={closed ? '#6d7a77' : '#ffe9b0'} stroke={color.counterDark} strokeWidth={5} />
      <rect x={20} y={-96} width={46} height={96} fill={closed ? '#6d7a77' : color.counter} stroke={color.counterDark} strokeWidth={4} />
      {closed ? <path d="M-68-92L6-30M6-92L-68-30M20-96L66 0M66-96L20 0" stroke={color.wood} strokeWidth={8} /> : <circle cx={30} cy={-46} r={3.5} fill={color.cheese} />}
      <Stripes x={-78} y={-128} width={156} count={7} tone={closed ? '#8f9d99' : undefined} />
    </g>
  )
}

/** A yellow taxi. `x` is its middle. Children sit behind the windows. */
export function Taxi({ x, time, moving = false, children }: { x: number; time: number; moving?: boolean; children?: ReactNode }) {
  const turn = moving ? time * 400 : 0
  return (
    <g transform={`translate(${x} ${358 + (moving ? Math.sin(time * 14) : 0)})`}>
      <ellipse cy={4} rx={88} ry={7} fill="url(#ground)" />
      <path d="M-46-48L-32-82H26L48-48Z" fill="#dff0f2" />
      {children}
      <path d="M-84-14V-34Q-84-48-68-48H-48L-34-84H28L50-48H66Q84-46 84-30V-14Z" fill="none" stroke="#f0b429" strokeWidth={7} strokeLinejoin="round" />
      <path d="M-86-12V-34Q-86-50-68-50H66Q86-48 86-30V-12Q86-8 82-8H-82Q-86-8-86-12Z" fill="#f0b429" />
      <path d="M-4-84V-50" stroke="#f0b429" strokeWidth={6} />
      <path d="M-86-30H86" stroke={color.ink} strokeWidth={8} strokeDasharray="9 9" opacity={0.8} />
      <rect x={-22} y={-103} width={44} height={17} rx={4} fill={color.ink} />
      <text y={-89.5} fontSize={14} fontWeight={750} textAnchor="middle" fill={color.cheese}>TAXI</text>
      {[-50, 50].map((cx) => (
        <g key={cx} transform={`translate(${cx} -8) rotate(${turn})`}>
          <circle r={16} fill={color.ink} />
          <circle r={8} fill="#c9d7d2" />
          <path d="M-8 0H8M0-8V8" stroke={color.ink} strokeWidth={2.5} />
        </g>
      ))}
    </g>
  )
}

/** A thick order book, seen from the front. */
export function OrderBook({ x, y, tone = color.sauce, scale = 1, opacity = 1 }: { x: number; y: number; tone?: string; scale?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <rect x={-27} y={-64} width={58} height={64} rx={4} fill="#fffdf6" />
      <path d="M28-60V-4M24-60V-4" stroke="#d6cfb8" strokeWidth={2} />
      <rect x={-30} y={-66} width={50} height={66} rx={5} fill={tone} />
      <rect x={-30} y={-66} width={11} height={66} rx={4} fill="#0d231e" opacity={0.25} />
      <rect x={-13} y={-54} width={26} height={16} rx={2} fill="#fffdf6" />
      <path d="M-9-49H9M-9-43H5" stroke={color.inkSoft} strokeWidth={2} />
    </g>
  )
}

/** A steel safe. `open` goes from 0 to 1. */
export function Safe({ x, y, open = 0, children }: { x: number; y: number; open?: number; children?: ReactNode }) {
  const door = 1 - open * 0.78
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={2} rx={78} ry={7} fill="url(#ground)" />
      <rect x={-70} y={-124} width={140} height={120} rx={9} fill="#5d7076" />
      <rect x={-56} y={-112} width={112} height={96} rx={4} fill="#26343a" />
      {children}
      <g transform={`translate(-56 0) scale(${door} 1)`}>
        <rect y={-112} width={112} height={96} rx={4} fill="#8fa3a8" />
        <rect x={7} y={-105} width={98} height={82} rx={3} fill="none" stroke="#c3d0d3" strokeWidth={3} />
        <g transform={`translate(56 -64) rotate(${open * 200})`}>
          <circle r={20} fill="#dfe8ea" stroke="#5d7076" strokeWidth={4} />
          <path d="M-20 0H20M0-20V20" stroke="#5d7076" strokeWidth={4} />
        </g>
      </g>
      <rect x={-58} y={-4} width={20} height={7} fill="#3f4e53" />
      <rect x={38} y={-4} width={20} height={7} fill="#3f4e53" />
    </g>
  )
}
