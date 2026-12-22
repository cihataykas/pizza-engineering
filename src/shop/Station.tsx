import { useId, type ReactNode } from 'react'
import { COUNTER_Y, Oven, STAGE } from './Kitchen'
import { Mark, Plate } from './Labels'
import { color } from './palette'

/** A tiled wall without a window, for scenes that need the space. */
export function PlainWall({ x = 0, width = STAGE.width, tint }: { x?: number; width?: number; tint?: string }) {
  return (
    <g>
      <rect x={x} width={width} height={STAGE.shop} fill="url(#wall)" />
      {tint && <rect x={x} width={width} height={STAGE.shop} fill={tint} opacity={0.35} />}
      <rect x={x} width={width} height={STAGE.shop} fill="url(#tiles)" />
      <rect x={x} y={346} width={width} height={22} fill={color.wood} />
      <rect x={x} y={346} width={width} height={22} fill="url(#planks)" />
      <rect x={x} y={340} width={width} height={7} fill="#eef5f2" />
    </g>
  )
}

/** A counter of any width. */
export function Bench({ x, width, tone }: { x: number; width: number; tone?: string }) {
  const doors = Math.max(1, Math.round(width / 110))
  const step = (width - 12) / doors
  return (
    <g>
      <rect x={x} y={COUNTER_Y + 8} width={width} height={STAGE.shop - COUNTER_Y - 8} fill={tone ?? 'url(#front)'} />
      {Array.from({ length: doors }, (_, i) => (
        <g key={i} transform={`translate(${x + 12 + i * step} 294)`}>
          <rect width={step - 12} height={58} rx={4} fill="#0d231e" opacity={0.22} />
          <path d={`M${step - 12} 4V56H4`} stroke="#fff" strokeOpacity={0.2} strokeWidth={2} fill="none" />
        </g>
      ))}
      <rect x={x} y={COUNTER_Y + 10} width={width} height={9} fill="#0d231e" opacity={0.3} />
      <rect x={x - 8} y={COUNTER_Y - 7} width={width + 16} height={19} rx={5} fill="url(#marble)" />
    </g>
  )
}

/** The brick oven, moved and scaled. Its children keep the usual oven coordinates. */
export function OvenAt({ x, scale = 0.8, ...oven }: {
  x: number; scale?: number; time: number; heat?: number; smoke?: number; children?: ReactNode
}) {
  const top = STAGE.shop * (1 - scale)
  return (
    <g>
      <rect x={x - 24 * scale + 6} width={60 * scale} height={top + 4} fill="url(#brick)" />
      <rect x={x - 24 * scale + 6} width={60 * scale} height={top + 4} fill="url(#bricks)" />
      <g transform={`translate(${x} ${STAGE.shop}) scale(${scale}) translate(-818 ${-STAGE.shop})`}>
        <Oven {...oven} />
      </g>
    </g>
  )
}

/** A modern oven with a glass door. Children are drawn around its middle. */
export function SteelOven({ x, time, degrees, children }: { x: number; time: number; degrees: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${STAGE.shop})`}>
      <rect x={-92} y={-214} width={184} height={214} rx={10} fill="#a9b8b9" />
      <rect x={-86} y={-208} width={172} height={202} rx={7} fill="#d3dedd" />
      <rect x={-76} y={-196} width={152} height={34} rx={5} fill={color.ink} />
      <text className="code" y={-171} fontSize={24} fontWeight={700} textAnchor="middle" fill="#ff8f70">{degrees}°</text>
      <rect x={-76} y={-150} width={152} height={102} rx={8} fill={color.soot} />
      <ellipse cy={-96} rx={74} ry={46} fill="url(#ember)" opacity={0.75 + Math.sin(time * 7) * 0.08} />
      <path d="M-66-68H66" stroke="#87979a" strokeWidth={4} />
      <g transform="translate(0 -78)">{children}</g>
      <path d="M-66-146L-26-146L-62-52H-72V-130Z" fill="#fff" opacity={0.13} />
      <rect x={-62} y={-36} width={124} height={9} rx={4.5} fill="#7f9093" />
    </g>
  )
}

/** One of several shops shown next to each other. Drawn from x = 0 inside. */
export function Station({ x, width, name, tint, children }: { x: number; width: number; name: string; tint?: string; children?: ReactNode }) {
  const id = useId()
  return (
    <g transform={`translate(${x} 0)`}>
      <clipPath id={id}>
        <rect width={width} height={STAGE.shop} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <PlainWall width={width} tint={tint} />
        {children}
        <Plate x={118} y={38} text={name} size={24} fill={color.counter} />
      </g>
    </g>
  )
}

/** A steel shipping box with ribs. */
export function Crate({ x, y, width = 132, height = 78, tone = '#2f6f94', opacity = 1, children }: {
  x: number; y: number; width?: number; height?: number; tone?: string; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const ribs = Math.floor((width - 16) / 14)
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse rx={width * 0.54} ry={7} fill="url(#ground)" />
      <rect x={-width / 2} y={-height} width={width} height={height} rx={5} fill={tone} />
      {Array.from({ length: ribs }, (_, i) => (
        <rect key={i} x={-width / 2 + 11 + i * 14} y={-height + 9} width={6} height={height - 18} rx={2} fill="#0d231e" opacity={0.17} />
      ))}
      <rect x={-width / 2} y={-height} width={width} height={7} rx={3} fill="#fff" opacity={0.28} />
      {children}
    </g>
  )
}

/** A service counter with a striped roof and a number. */
export function Booth({ x, number, broken = 0, children }: { x: number; number: number; broken?: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x - 82} y={58} width={8} height={210} fill={color.woodDark} />
      <rect x={x + 74} y={58} width={8} height={210} fill={color.woodDark} />
      <rect x={x - 76} y={84} width={152} height={180} fill="#fff4d8" opacity={0.6} />
      {children}
      <Bench x={x - 82} width={164} />
      <rect x={x - 25} y={296} width={50} height={50} rx={25} fill={broken > 0.5 ? color.sauce : color.cheese} />
      <text x={x} y={331} fontSize={30} fontWeight={750} textAnchor="middle" fill={broken > 0.5 ? '#fff' : color.ink}>{number}</text>
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${x - 90 + i * 30} 40H${x - 60 + i * 30}V72a15 10 0 0 1-30 0Z`} fill={i % 2 ? '#fffaf0' : broken > 0.5 ? '#8f9d99' : '#d2452f'} />
      ))}
      <rect x={x - 92} y={34} width={184} height={9} rx={3} fill={color.counterDark} />
      <Mark x={x + 68} y={96} ok={false} r={20} opacity={broken} />
    </g>
  )
}
