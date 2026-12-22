import { memo, useId, type ReactNode } from 'react'
import { STAGE } from './Kitchen'
import { color } from './palette'
import { Cook, type CookPose } from './People'

/** Where wheels and shoes touch the road. */
export const ROAD = 352

/** A park by day. `drive` moves the land to the left, for trips. */
export function Park({ drive = 0, grey = 0, children }: { drive?: number; grey?: number; children?: ReactNode }) {
  const shift = (speed: number, width: number) => -((((drive * speed) % width) + width) % width)
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#day)" />
      <circle cx={884} cy={54} r={27} fill="#fff3c4" />
      <Clouds />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${shift(0.25, 960) + i * 960} 0)`}><Hills /></g>
      ))}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${shift(0.6, 960) + i * 960} 0)`}><Trees /></g>
      ))}
      <rect y={296} width={STAGE.width} height={26} fill="#8cc08a" />
      <rect y={320} width={STAGE.width} height={48} fill="#a9b7b6" />
      <rect y={318} width={STAGE.width} height={7} fill="#e6eeec" />
      {Array.from({ length: 11 }, (_, i) => (
        <rect key={i} x={shift(1, 100) + i * 100} y={342} width={46} height={5} rx={2} fill="#fff" opacity={0.75} />
      ))}
      {grey > 0 && <rect width={STAGE.width} height={STAGE.shop} fill="#43566a" opacity={grey * 0.4} />}
      {children}
    </g>
  )
}

const Clouds = memo(function Clouds() {
  return (
    <g fill="#fff" opacity={0.85}>
      <path d="M118 74Q118 58 136 60Q144 44 162 54Q182 50 182 68Q194 74 182 80H126Q114 80 118 74Z" />
      <path d="M428 50Q430 38 444 40Q454 28 468 38Q484 36 482 52H432Z" />
      <path d="M690 84Q690 70 706 72Q716 58 732 68Q750 66 748 82Q756 90 744 92H700Q688 92 690 84Z" />
    </g>
  )
})

const Hills = memo(function Hills() {
  return (
    <g>
      <path d="M0 300V236Q120 176 260 226T520 214T760 232T960 236V300Z" fill="#b9dcc4" />
      <path d="M0 300V262Q160 226 330 260T660 250T960 262V300Z" fill="#a2cda8" />
    </g>
  )
})

const Trees = memo(function Trees() {
  return (
    <g>
      {[[60, 0.8], [292, 0.6], [520, 0.75], [734, 0.62], [912, 0.85]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} 304) scale(${s})`}>
          <path d="M-5 0L-3-60H3L5 0Z" fill={color.woodDark} />
          <circle cx={-20} cy={-74} r={24} fill="#5fa86f" />
          <circle cx={18} cy={-80} r={27} fill="#4e9861" />
          <circle cx={0} cy={-104} r={26} fill="#6fb77e" />
        </g>
      ))}
    </g>
  )
})

/** Round waves from a mast. `on` goes from 0 (silent) to 1. */
export function Waves({ x, y, time, on = 1, stroke = color.counter }: { x: number; y: number; time: number; on?: number; stroke?: string }) {
  if (on <= 0) return null
  return (
    <g fill="none" stroke={stroke} strokeWidth={4} strokeLinecap="round" transform={`translate(${x} ${y})`}>
      {[0, 1, 2].map((i) => {
        const r = 12 + i * 10
        return (
          <path key={i} opacity={on * (0.35 + 0.65 * Math.max(0, Math.sin(time * 5 - i * 1.1)))}
            d={`M${-r * 0.8} ${-r * 0.6}A${r} ${r} 0 0 0 ${-r * 0.8} ${r * 0.6}M${r * 0.8} ${-r * 0.6}A${r} ${r} 0 0 1 ${r * 0.8} ${r * 0.6}`} />
        )
      })}
    </g>
  )
}

interface TruckProps {
  /** Middle of the truck. It is about 380 wide and 262 high at scale 1. */
  x: number
  y?: number
  scale?: number
  time: number
  tone?: string
  /** 0 open, 1 closed. */
  shutter?: number
  /** 0 to 1. Leave it out to hide the gauge. */
  battery?: number
  /** 0 to 1. Leave it out to hide the mast. */
  signal?: number
  /** How far the wheels have rolled. */
  rolled?: number
  /** Which tires it wears: smooth ones, big ones with teeth, or none yet. */
  tires?: 'road' | 'trail' | 'none'
  badge?: string
  pose?: CookPose
  mood?: number
  seed?: number
  skin?: string
  scarf?: string
  empty?: boolean
  opacity?: number
  /** Drawn on the shelf of the window. The middle of the shelf is 0, 0. */
  children?: ReactNode
}

/** The food truck: a small kitchen that works far away from the big one. */
export function Truck({
  x, y = ROAD, scale = 1, time, tone = color.sauce, shutter = 0, battery, signal, rolled = 0, tires = 'road', badge,
  pose = 'standing', mood = 1, seed = 0, skin, scarf, empty = false, opacity = 1, children,
}: TruckProps) {
  const id = useId()
  if (opacity <= 0) return null
  const lit = 1 - shutter
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <ellipse cy={0} rx={200} ry={9} fill="url(#ground)" />
      {signal !== undefined && (
        <g>
          <path d="M-160-232V-286" stroke={color.ink} strokeWidth={5} />
          <circle cx={-160} cy={-288} r={6} fill={color.sauce} />
          <Waves x={-160} y={-288} time={time} on={signal} />
        </g>
      )}
      {/* The box and the cab. */}
      <path d="M96-40V-196H138Q152-196 158-182L178-128Q190-124 190-110V-40Z" fill={tone} />
      <path d="M96-40V-196H138Q152-196 158-182L178-128Q190-124 190-110V-40Z" fill="#0d231e" opacity={0.12} />
      <path d="M112-182H136Q142-182 145-174L161-130H112Z" fill="#cfe8f0" />
      <path d="M118-182H128L114-140V-170Z" fill="#fff" opacity={0.5} />
      <rect x={-188} y={-234} width={288} height={198} rx={12} fill={tone} />
      <rect x={-188} y={-84} width={288} height={48} rx={6} fill="#fffaf0" />
      <rect x={-192} y={-46} width={386} height={14} rx={5} fill={color.ink} />
      <rect x={-188} y={-234} width={288} height={9} rx={4.5} fill="#fff" opacity={0.35} />
      <circle cx={184} cy={-72} r={8} fill="#ffe9b0" />

      {/* The serving window. */}
      <rect x={-164} y={-204} width={212} height={114} rx={5} fill={color.counterDark} />
      <clipPath id={id}>
        <rect x={-158} y={-198} width={200} height={106} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={-158} y={-198} width={200} height={106} fill="#fff4d8" />
        <ellipse cx={-58} cy={-196} rx={110} ry={90} fill="url(#lamp)" />
        <path d="M-158-160H-116M0-160H42" stroke={color.woodDark} strokeWidth={5} />
        <rect x={-150} y={-180} width={12} height={18} rx={3} fill="#7d9c35" />
        <rect x={-132} y={-176} width={12} height={14} rx={3} fill={color.sauce} />
        <rect x={10} y={-178} width={18} height={16} rx={3} fill="#e8b76b" />
        {!empty && (
          <g transform="translate(-58 -258) scale(0.7)">
            <Cook x={0} time={time} pose={pose} mood={mood} seed={seed} skin={skin} scarf={scarf} />
          </g>
        )}
        <rect x={-158} y={-198} width={200} height={106} fill="#0d231e" opacity={shutter * 0.25} />
        {lit < 1 && (
          <g transform={`translate(0 ${-106 * lit})`}>
            <rect x={-158} y={-198} width={200} height={106} fill="#c3d0cd" />
            <path d={Array.from({ length: 8 }, (_, i) => `M-158 ${-186 + i * 13}H42`).join('')} stroke="#8da19b" strokeWidth={2.5} />
            <rect x={-84} y={-100} width={52} height={6} rx={3} fill={color.ink} />
          </g>
        )}
      </g>
      <rect x={-172} y={-94} width={228} height={11} rx={4} fill="url(#marble)" />
      <g transform="translate(-58 -96)">{children}</g>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${-170 + i * 28} -218H${-142 + i * 28}V-192a14 8 0 0 1-28 0Z`} fill={i % 2 ? '#fffaf0' : color.counter} />
      ))}
      <rect x={-172} y={-223} width={228} height={7} rx={3} fill={color.counterDark} />

      {badge && (
        <text x={-52} y={-54} fontSize={24} fontWeight={750} textAnchor="middle" fill={color.ink}>{badge}</text>
      )}
      {battery !== undefined && <Battery x={60} y={-172} level={battery} />}

      {[-120, 128].map((wx) => (
        <Wheel key={wx} x={wx} kind={tires} turn={rolled} />
      ))}
    </g>
  )
}

export function Wheel({ x, kind, turn }: { x: number; kind: 'road' | 'trail' | 'none'; turn: number }) {
  const spin = (turn / 30) * (180 / Math.PI)
  if (kind === 'none') return <g><rect x={x - 5} y={-44} width={10} height={18} fill={color.inkSoft} /><circle cx={x} cy={-24} r={9} fill={color.inkSoft} /></g>
  const teeth = kind === 'trail' ? 12 : 0
  return (
    <g transform={`translate(${x} -29)`}>
      <g transform={`rotate(${spin})`}>
        {Array.from({ length: teeth }, (_, i) => (
          <rect key={i} x={-6} y={-35} width={12} height={12} rx={2} fill="#22312d" transform={`rotate(${i * 30})`} />
        ))}
        <circle r={29} fill="#22312d" />
        <circle r={16} fill="#dfe9e6" />
        {kind === 'road' && <circle r={23} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} />}
        <path d="M-14 0H14M0-14V14" stroke={color.inkSoft} strokeWidth={4} />
      </g>
      <circle r={5} fill={color.ink} />
    </g>
  )
}

/** A battery that stands upright. Its size stays readable next to the window. */
export function Battery({ x, y, level, scale = 1 }: { x: number; y: number; level: number; scale?: number }) {
  const low = level < 0.3
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={8} y={-6} width={14} height={8} rx={2} fill={color.ink} />
      <rect width={30} height={62} rx={5} fill={color.ink} />
      <rect x={5} y={5} width={20} height={52} rx={2} fill="#fffaf0" />
      <rect x={5} y={5 + 52 * (1 - level)} width={20} height={52 * level} rx={2} fill={low ? color.sauce : color.leaf} />
      {low && <path d="M15 14V36M15 43V46" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />}
    </g>
  )
}

/** The main kitchen, far away. About 190 wide and 220 high at scale 1. */
export function MainKitchen({ x, y = ROAD, scale = 1, time, signal, open = true }: { x: number; y?: number; scale?: number; time: number; signal?: number; open?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse rx={112} ry={8} fill="url(#ground)" />
      <rect x={52} y={-226} width={26} height={60} fill="url(#brick)" />
      <rect x={-96} y={-180} width={192} height={180} fill="url(#brick)" />
      <rect x={-96} y={-180} width={192} height={180} fill="url(#bricks)" />
      <rect x={-104} y={-190} width={208} height={14} rx={3} fill={color.brickDark} />
      <rect x={-78} y={-120} width={96} height={64} fill={open ? '#ffe9b0' : '#5b6f77'} stroke={color.counterDark} strokeWidth={6} />
      <path d="M-30-120V-56" stroke={color.counterDark} strokeWidth={4} />
      <rect x={34} y={-112} width={48} height={112} fill={color.counter} />
      <circle cx={74} cy={-54} r={4} fill={color.cheese} />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${-90 + i * 30} -152H${-60 + i * 30}V-130a15 9 0 0 1-30 0Z`} fill={i % 2 ? '#fffaf0' : '#d2452f'} />
      ))}
      <path d="M-66-190V-236" stroke={color.ink} strokeWidth={5} />
      <circle cx={-66} cy={-238} r={6} fill={color.sauce} />
      <Waves x={-66} y={-238} time={time} on={signal ?? 0} />
    </g>
  )
}

/** A page of the order book, with a red edge and lines. */
export function OrderBook({ x, y, scale = 1, lines = 3, filled = 0, opacity = 1 }: { x: number; y: number; scale?: number; lines?: number; filled?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <rect x={-24} y={-32} width={52} height={66} rx={4} fill="#0d231e" opacity={0.2} />
      <rect x={-27} y={-35} width={52} height={66} rx={4} fill={color.sauce} />
      <rect x={-19} y={-31} width={41} height={58} rx={2} fill="#fffdf6" />
      {Array.from({ length: lines }, (_, i) => (
        <path key={i} d={`M-13 ${-19 + i * 14}H16`} stroke={i < filled ? color.ink : '#d5dedb'} strokeWidth={i < filled ? 5 : 2} strokeLinecap="round" />
      ))}
    </g>
  )
}
