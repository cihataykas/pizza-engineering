import type { ReactNode } from 'react'
import { color } from './palette'

/** Boxes, drawers and small ovens: things that hold other things. */

/** A present with a ribbon. `x`, `y` is the middle of its bottom, `open` goes from 0 to 1. */
export function GiftBox({ x, y, size, open = 0, tone = color.sauce, ribbon = color.cheese, opacity = 1, children }: {
  x: number; y: number; size: number; open?: number; tone?: string; ribbon?: string; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const s = size / 100
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse rx={size * 0.58} ry={size * 0.07} fill="url(#ground)" />
      <g transform={`scale(${s})`}>
        {open > 0 && <path d={`M-46-78L-40 ${-78 - 12 * open}H40L46-78Z`} fill="#0d231e" opacity={0.75} />}
      </g>
      {/* What is inside rises out from behind the front. */}
      {children}
      <g transform={`scale(${s})`}>
        <rect x={-46} y={-78} width={92} height={78} rx={3} fill={tone} />
        <path d="M14-78H46V0H14Z" fill="#0d231e" opacity={0.12} />
        <rect x={-9} y={-78} width={18} height={78} fill={ribbon} />
        <g transform={`translate(${-50 - 6 * open} ${-78 - 4 * open}) rotate(${-112 * open})`}>
          <rect y={-20} width={100} height={22} rx={3} fill={tone} />
          <rect y={-20} width={100} height={22} rx={3} fill="#fff" opacity={0.14} />
          <rect x={41} y={-20} width={18} height={22} fill={ribbon} />
          <path d="M50-20Q22-48 20-32T50-20Q78-48 80-32T50-20Z" fill={ribbon} stroke="#0d231e" strokeOpacity={0.25} strokeWidth={2} />
          <circle cx={50} cy={-21} r={6} fill={ribbon} stroke="#0d231e" strokeOpacity={0.25} strokeWidth={2} />
        </g>
      </g>
    </g>
  )
}

/** The front of a drawer that slides towards us. Children stand inside it, from the middle of its floor. */
export function Drawer({ x, y, width, height, open = 0, raised = false, tone = color.wood, children }: {
  x: number; y: number; width: number; height: number; open?: number; tone?: string; children?: ReactNode
  /** Lifts the handle, to leave room for a label under it. */
  raised?: boolean
}) {
  const inside = height * 0.62 * open
  const grow = 1 + open * 0.05
  return (
    <g transform={`translate(${x + width / 2} ${y})`}>
      <rect x={-width / 2} width={width} height={height} rx={4} fill="#3c2412" />
      {open > 0.02 && (
        <g>
          <path d={`M${-width / 2 + 8} 4H${width / 2 - 8}L${(width / 2) * grow} ${inside + 8}H${(-width / 2) * grow}Z`} fill="#5b3a1f" />
          <g transform={`translate(0 ${inside + 6})`} opacity={Math.min(1, Math.max(0, open * 2.4 - 0.9))}>{children}</g>
        </g>
      )}
      <g transform={`translate(0 ${inside}) scale(${grow} ${1 - open * 0.36})`}>
        <rect x={-width / 2} width={width} height={height} rx={5} fill={tone} />
        <rect x={-width / 2} width={width} height={height} rx={5} fill="url(#planks)" />
        <rect x={-width / 2 + 7} y={7} width={width - 14} height={height - 14} rx={4} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={3} />
        <rect x={-width / 2} y={height - 5} width={width} height={5} rx={2} fill="#0d231e" opacity={0.25} />
      </g>
      <g transform={`translate(0 ${inside + (height * (1 - open * 0.36)) / 2 - (raised ? 16 : 0)})`}>
        <path d="M-24-3V7Q-24 12-18 12H18Q24 12 24 7V-3" fill="none" stroke="#e4ecea" strokeWidth={7} strokeLinecap="round" />
      </g>
    </g>
  )
}

export type Thing = 'spoon' | 'spice' | 'receipt' | 'towel'

/** Things from the drawers. Each has its own shape, and stands on `y`. */
export function DrawerThing({ kind, x, y, turn = 0, opacity = 1 }: { kind: Thing; x: number; y: number; turn?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      {kind === 'spoon' && (
        <>
          <path d="M0 0V-34" stroke="#b9c7c9" strokeWidth={6} strokeLinecap="round" />
          <ellipse cy={-44} rx={10} ry={14} fill="#dfe8ea" stroke="#9db0b3" strokeWidth={2.5} />
        </>
      )}
      {kind === 'spice' && (
        <>
          <rect x={-13} y={-38} width={26} height={38} rx={4} fill="#f6efe0" stroke="#c9b893" strokeWidth={2} />
          <rect x={-13} y={-26} width={26} height={26} rx={4} fill={color.sauce} />
          <rect x={-14} y={-50} width={28} height={13} rx={3} fill={color.ink} />
        </>
      )}
      {kind === 'receipt' && (
        <>
          <path d="M-13 0V-54H13V0L7-6L0 0L-7-6Z" fill="#fffdf6" stroke="#cdbf98" strokeWidth={2} />
          <path d="M-7-44H7M-7-34H7M-7-24H3" stroke={color.inkSoft} strokeWidth={3} />
        </>
      )}
      {kind === 'towel' && (
        <>
          <rect x={-19} y={-32} width={38} height={32} rx={6} fill="#7fb7a3" />
          <path d="M-19-21H19M-19-11H19" stroke="#fff" strokeWidth={4} opacity={0.75} />
        </>
      )}
    </g>
  )
}

export type OvenKind = 'brick' | 'electric' | 'toy' | 'fire'

/**
 * An oven on wheels. The brick, electric and toy ovens have the same door and the same knob
 * in the same place. The camp fire has neither. `x`, `y` is the floor under the middle.
 */
export function CartOven({ kind, x, y, time, cart = true, heat = 1, children }: {
  kind: OvenKind; x: number; y: number; time: number; cart?: boolean; heat?: number; children?: ReactNode
}) {
  const glow = heat * (0.85 + Math.sin(time * 7) * 0.08)
  const roll = (x * 4) % 360
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={112} ry={8} fill="url(#ground)" />
      {cart && (
        <g>
          <rect x={-106} y={-34} width={212} height={12} rx={4} fill={color.woodDark} />
          {[-72, 72].map((wx) => (
            <g key={wx} transform={`translate(${wx} -14) rotate(${roll})`}>
              <circle r={14} fill={color.ink} />
              <path d="M-9 0H9M0-9V9" stroke="#9db0b0" strokeWidth={4} />
            </g>
          ))}
        </g>
      )}
      <g transform={`translate(0 ${cart ? -34 : 0})`}>
        {kind === 'brick' && (
          <>
            <rect x={36} y={-206} width={34} height={60} fill="url(#brick)" />
            <rect x={30} y={-212} width={46} height={12} rx={3} fill={color.brickDark} />
            <path d="M-100 0V-104Q-96-168 0-168T100-104V0Z" fill="url(#brick)" />
            <path d="M-100 0V-104Q-96-168 0-168T100-104V0Z" fill="url(#bricks)" />
          </>
        )}
        {kind === 'electric' && (
          <>
            <rect x={-100} y={-164} width={200} height={164} rx={10} fill="#a9b8b9" />
            <rect x={-94} y={-158} width={188} height={152} rx={7} fill="#d3dedd" />
            <path d="M-4-152L-18-132H-6L-12-118L8-136H-4L4-152Z" fill="#d9930d" />
          </>
        )}
        {kind === 'toy' && (
          <>
            <path d="M-100 0V-150L-88-164H88L100-150V0Z" fill="#dcb47c" />
            <path d="M-100-150H100M-100-8H100" stroke="#b98d52" strokeWidth={4} strokeDasharray="10 6" />
            <path d="M-34-164H-8V-128H-34Z" fill="#f3e3b8" opacity={0.8} />
            <path d="M22-150l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1Z" fill={color.sauce} />
          </>
        )}
        {kind === 'fire' ? (
          <>
            <path d="M-62-8L58-30M62-8L-58-30" stroke={color.woodDark} strokeWidth={18} strokeLinecap="round" />
            {[-30, 0, 30].map((fx, i) => {
              const tall = 74 + (i % 2) * 34 + Math.sin(time * 7 + i * 2) * 9
              return (
                <g key={fx} transform={`translate(${fx} -22)`}>
                  <path d={`M-24 0Q-30 ${-tall * 0.5} ${Math.sin(time * 5 + i) * 6} ${-tall}Q30 ${-tall * 0.5} 24 0Z`} fill="#e2562b" />
                  <path d={`M-13 0Q-16 ${-tall * 0.35} 0 ${-tall * 0.6}Q16 ${-tall * 0.35} 13 0Z`} fill="#ffe08a" />
                </g>
              )
            })}
          </>
        ) : (
          <>
            <rect x={-82} y={-112} width={116} height={86} rx={8} fill={kind === 'toy' ? '#a87b45' : '#5d6b67'} />
            <rect x={-74} y={-104} width={100} height={64} rx={5} fill={color.soot} />
            {kind === 'toy'
              ? [0, 1, 2, 3].map((i) => <path key={i} d={`M${-70 + i * 24}-42Q${-72 + i * 24}-66 ${-58 + i * 24}-84Q${-44 + i * 24}-66 ${-46 + i * 24}-42Z`} fill={i % 2 ? color.cheese : '#ff8f5c'} />)
              : <ellipse cx={-24} cy={-70} rx={50} ry={32} fill="url(#ember)" opacity={glow} />}
            <g transform="translate(-24 -50)">{children}</g>
            <rect x={-62} y={-36} width={76} height={6} rx={3} fill="#e4ecea" />
            <circle cx={66} cy={-70} r={20} fill="#fff" stroke="#5d6b67" strokeWidth={3} />
            <circle cx={66} cy={-70} r={12} fill={color.ink} />
            <path d="M66-72V-80" stroke={color.cheese} strokeWidth={4} strokeLinecap="round" transform="rotate(50 66 -70)" />
          </>
        )}
      </g>
    </g>
  )
}
