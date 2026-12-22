import type { ReactNode } from 'react'
import { color } from './palette'

/** A jar of olives. `full` goes from 0 to 1. */
export function Jar({ x, y, full = 1 }: { x: number; y: number; full?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-17} y={-46} width={34} height={46} rx={7} fill="#eaf5f1" stroke="#a9c4bc" strokeWidth={2} />
      <g opacity={full}>
        <path d="M-14-32H14V-8Q14-3 9-3H-9Q-14-3-14-8Z" fill="#8aa04a" />
        {[[-7, -10], [2, -9], [9, -14], [-9, -19], [0, -19], [8, -24], [-5, -27]].map(([cx, cy]) => (
          <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={4.6} fill="#4b5a24" />
        ))}
      </g>
      <rect x={-15} y={-54} width={30} height={10} rx={3} fill={color.sauce} />
      <path d="M-11-40V-10" stroke="#fff" strokeWidth={3} opacity={0.6} strokeLinecap="round" />
    </g>
  )
}

/** A ball of mozzarella on a plate. */
export function Mozzarella({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse cy={3} rx={27} ry={7} fill="#b9cbc5" />
      <ellipse cy={0} rx={27} ry={7} fill="#eef5f2" />
      <path d="M-17-10Q-17-29 0-29T17-10Q17 0 0 0T-17-10Z" fill="#fffdf4" />
      <path d="M2-29Q17-29 17-10Q17 0 2 0Q14-12 2-29Z" fill="#e7e2cf" />
      <path d="M-5-29Q0-37 5-29" fill="#fffdf4" />
    </g>
  )
}

/** An open book. `children` are drawn on its pages. */
export function Paper({ x, y, width, height, turn = 0, children, opacity = 1 }: {
  x: number; y: number; width: number; height: number; turn?: number; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      <rect x={3} y={4} width={width} height={height} rx={4} fill="#0d231e" opacity={0.18} />
      <rect width={width} height={height} rx={4} fill="#fffdf6" />
      {children}
    </g>
  )
}
