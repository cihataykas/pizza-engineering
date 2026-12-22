import { useId, type ReactNode } from 'react'
import { color } from './palette'

interface PhoneProps {
  /** Top left corner of the screen. */
  x: number
  y: number
  /** Size of the screen. The frame adds 10 on every side. */
  width?: number
  height?: number
  fill?: string
  opacity?: number
  /** Drawn on the screen, from 0, 0. Anything outside is cut off. */
  children?: ReactNode
}

export function Phone({ x, y, width = 170, height = 300, fill = '#fffdf6', opacity = 1, children }: PhoneProps) {
  const id = useId()
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-7} y={-5} width={width + 20} height={height + 20} rx={22} fill="#0d231e" opacity={0.22} />
      <rect x={-10} y={-10} width={width + 20} height={height + 20} rx={22} fill="#22312d" />
      <rect x={-10} y={-10} width={width + 20} height={height + 20} rx={22} fill="none" stroke="#7d908a" strokeWidth={2.5} />
      <rect x={width + 9} y={height * 0.24} width={4} height={34} rx={2} fill="#7d908a" />
      <clipPath id={id}>
        <rect width={width} height={height} rx={13} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width={width} height={height} fill={fill} />
        {children}
      </g>
    </g>
  )
}

/** The colored bar at the top of a screen. A back arrow when there is a way back. */
export function AppBar({ width, title, back = false, fill = color.counter }: { width: number; title: string; back?: boolean; fill?: string }) {
  return (
    <g>
      <rect width={width} height={44} fill={fill} />
      {back && <path d="M24 13L14 23L24 33" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      <text x={width / 2 + (back ? 8 : 0)} y={31} fontSize={22} fontWeight={700} textAnchor="middle" fill="#fff">{title}</text>
    </g>
  )
}
