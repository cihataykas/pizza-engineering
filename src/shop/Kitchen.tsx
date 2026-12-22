import type { ReactNode } from 'react'
import { color, orderColor } from './palette'

/** The picture is 960 x 540. The shop fills the top, the chart the bottom. */
export const STAGE = { width: 960, height: 540, shop: 368 }
export const COUNTER_Y = 262
export const SPOT = { counter: 400, oven: 652 }
export const CUSTOMER_X = [52, 128, 204] as const
export const OVEN_SLOTS = [765, 818, 871] as const

export function Wall() {
  return (
    <>
      <defs>
        <pattern id="tiles" width={48} height={24} patternUnits="userSpaceOnUse">
          <rect width={48} height={24} fill={color.wall} />
          <path d="M0 0H48M0 12H48M0 0V12M24 12V24" stroke={color.grout} strokeWidth={1.5} />
        </pattern>
      </defs>
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#tiles)" />
      <rect y={350} width={STAGE.width} height={18} fill="#9fbfb6" />
    </>
  )
}

export function Counter() {
  return (
    <g>
      <rect x={262} y={COUNTER_Y + 10} width={446} height={STAGE.shop - COUNTER_Y - 10} fill={color.counter} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={278 + i * 105} y={292} width={91} height={58} rx={4} fill={color.counterDark} />
      ))}
      <rect x={254} y={COUNTER_Y - 6} width={460} height={18} rx={5} fill={color.steel} />
    </g>
  )
}

/** `children` are drawn inside the mouth of the oven. */
export function Oven({ time, smoke = 0, children }: { time: number; smoke?: number; children?: ReactNode }) {
  const flicker = 0.75 + Math.sin(time * 9) * 0.08 + Math.sin(time * 5.3) * 0.08
  return (
    <g>
      <rect x={790} y={0} width={56} height={130} fill={color.brickDark} />
      <path d={`M706 ${STAGE.shop}V216Q706 108 818 108T930 216V${STAGE.shop}Z`} fill={color.brick} />
      <g stroke={color.brickDark} strokeWidth={3} fill="none">
        <path d="M706 312H930M706 340H930M762 312V340M818 340V368M874 312V340" />
      </g>
      <path d="M722 282V236Q722 156 818 156T914 236V282Z" fill={color.brickDark} />
      <path d="M734 282V238Q734 168 818 168T902 238V282Z" fill={color.soot} />
      <Flames time={time} />
      <ellipse cx={818} cy={258} rx={82} ry={22} fill={color.fire} opacity={flicker * 0.35} />
      {children}
      <rect x={714} y={280} width={208} height={14} rx={4} fill={color.steel} />
      {[0, 1, 2, 3].map((i) => {
        const rise = (time * 0.35 + i / 4) % 1
        return (
          <circle
            key={i}
            cx={818 + Math.sin(rise * 5 + i) * 22}
            cy={170 - rise * 130}
            r={14 + rise * 22}
            fill="#5b6664"
            opacity={smoke * (1 - rise) * 0.55}
          />
        )
      })}
    </g>
  )
}

/** Two layers of tongues at the back of the oven. */
function Flames({ time }: { time: number }) {
  const tongue = (x: number, height: number, width: number) =>
    `M${x - width} 250Q${x - width} ${250 - height * 0.5} ${x} ${250 - height}Q${x + width} ${250 - height * 0.5} ${x + width} 250Z`
  return (
    <g>
      {[766, 792, 818, 844, 870].map((x, i) => {
        const height = 40 + (i % 2) * 14 + Math.sin(time * 6 + i * 2.1) * 6
        return (
          <g key={x}>
            <path d={tongue(x, height, 19)} fill="#e2622b" />
            <path d={tongue(x, height * 0.58, 11)} fill={color.fire} />
          </g>
        )
      })}
    </g>
  )
}

/** Paper orders hanging from the rail. */
export function Tickets({ visible }: { visible: number[] }) {
  return (
    <g>
      <rect x={270} y={22} width={318} height={8} rx={4} fill={color.inkSoft} />
      {visible.map((order, i) => {
        const known = orderColor[order]
        const x = visible.length > 3 ? 276 + i * 38 : 284 + order * 62
        return (
          <g key={order} transform={`translate(${x} 26)`}>
            <rect width={visible.length > 3 ? 32 : 48} height={56} rx={3} fill={color.paper} />
            <rect width={visible.length > 3 ? 32 : 48} height={9} rx={3} fill={known ?? color.inkSoft} />
            <text
              x={visible.length > 3 ? 16 : 24}
              y={42}
              fontSize={27}
              fontWeight={700}
              textAnchor="middle"
              fill={known ?? color.inkSoft}
            >
              {order + 1}
            </text>
          </g>
        )
      })}
    </g>
  )
}

export function Clock({ minute, unit }: { minute: number; unit: string }) {
  const shown = Math.floor(minute + 1e-6)
  return (
    <g transform="translate(652 54)">
      <circle r={36} fill={color.ink} />
      <circle r={30} fill={color.paper} />
      <path d="M0-26V-21M26 0H21M0 26V21M-26 0H-21" stroke={color.inkSoft} strokeWidth={3} />
      <path d="M0 0V-21" stroke={color.sauce} strokeWidth={4} strokeLinecap="round" transform={`rotate(${minute * 6})`} />
      <circle r={4} fill={color.ink} />
      <g transform="translate(88 0)">
        <rect x={-42} y={-20} width={84} height={40} rx={6} fill={color.ink} />
        <text y={9} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.paper}>
          {shown} {unit}
        </text>
      </g>
    </g>
  )
}

/** A name plate for a thing in the shop, or for the concept itself. */
export function Plate({ x, y, text, size = 26, opacity = 1 }: { x: number; y: number; text: string; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const width = text.length * size * 0.56 + size * 1.3
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2} y={-size * 0.88} width={width} height={size * 1.76} rx={6} fill={color.ink} />
      <text y={size * 0.35} fontSize={size} fontWeight={700} textAnchor="middle" fill={color.paper}>
        {text}
      </text>
    </g>
  )
}
