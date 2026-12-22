import type { ReactNode } from 'react'
import { color } from './palette'

/** Things that stand around in the back of the shop. `y` is always the surface they stand on. */

/** A gold coin, or a token when it carries a letter. */
export function Coin({ x, y, r = 13, text, opacity = 1 }: { x: number; y: number; r?: number; text?: string; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle cy={2} r={r} fill="#a8741a" />
      <circle r={r} fill="#f2b632" />
      <circle r={r * 0.72} fill="none" stroke="#fff0c0" strokeWidth={2} />
      {text && <text y={r * 0.38} fontSize={r * 1.1} fontWeight={750} textAnchor="middle" fill="#6d4708">{text}</text>}
    </g>
  )
}

/** A strong box with a wheel. `open` goes from 0 to 1. */
export function Safe({ x, y, open = 0, children }: { x: number; y: number; open?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={74} ry={8} fill="url(#ground)" />
      <path d="M-50 0V-10H-34V0ZM34 0V-10H50V0Z" fill={color.ink} />
      <rect x={-60} y={-140} width={120} height={132} rx={8} fill="#5d7378" />
      <rect x={-60} y={-140} width={120} height={8} rx={4} fill="#fff" opacity={0.3} />
      <rect x={-48} y={-128} width={96} height={108} rx={4} fill="#1a2a2e" />
      {open > 0.1 && children}
      <g transform={`translate(-48 -128) scale(${1 - open * 0.82} 1)`}>
        <rect width={96} height={108} rx={4} fill="#8aa0a4" />
        <rect x={7} y={7} width={82} height={94} rx={3} fill="none" stroke="#c3d2d4" strokeWidth={3} />
        <g transform={`translate(48 54) rotate(${open * 160})`} stroke={color.ink} strokeWidth={6} strokeLinecap="round">
          <circle r={17} fill="#dbe6e7" />
          <path d="M-25 0H25M0-25V25" />
          <circle r={5} fill={color.ink} />
        </g>
      </g>
    </g>
  )
}

/** The cash register, with a number on its display. */
export function Till({ x, y, value }: { x: number; y: number; value: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-30-66H30V-44H-30Z" fill={color.ink} />
      <text className="code" y={-48} fontSize={21} fontWeight={700} textAnchor="middle" fill="#a8f0c6">{value}</text>
      <path d="M-34-44H34L42-18H-42Z" fill="#c9503c" />
      <g fill="#fff4dc">
        {[-22, -8, 6, 20].map((kx) => (
          <g key={kx}>
            <rect x={kx - 5} y={-39} width={10} height={6} rx={2} />
            <rect x={kx - 5} y={-29} width={10} height={6} rx={2} />
          </g>
        ))}
      </g>
      <rect x={-44} y={-18} width={88} height={18} rx={3} fill="#9c3a2a" />
      <rect x={-10} y={-12} width={20} height={5} rx={2.5} fill="#f3d9a0" />
    </g>
  )
}

/** A desk telephone. `ring` shakes it, `lifted` takes the handset away. */
export function Telephone({ x, y, time, ring = 0, lifted = false, tone = color.sauce }: {
  x: number; y: number; time: number; ring?: number; lifted?: boolean; tone?: string
}) {
  const shake = ring * Math.sin(time * 42) * 5
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-30 0L-20-28H20L30 0Z" fill={tone} />
      <path d="M-20-28H20L22-22H-22Z" fill="#fff" opacity={0.25} />
      <circle cy={-13} r={9} fill="#fff4dc" />
      <circle cy={-13} r={3.4} fill={color.ink} />
      {!lifted && <g transform={`translate(0 -34) rotate(${shake})`}><Handset /></g>}
      {ring > 0 && (
        <g stroke={color.cheese} strokeWidth={4} strokeLinecap="round" fill="none" opacity={ring * (0.55 + Math.sin(time * 16) * 0.45)}>
          <path d="M-44-44Q-52-34-46-22M-56-52Q-68-36-58-16M44-44Q52-34 46-22M56-52Q68-36 58-16" />
        </g>
      )}
    </g>
  )
}

/** The part you hold. Its middle is at 0, 0. */
export function Handset({ tone = '#8f2a1d' }: { tone?: string }) {
  return <path d="M-32 7Q-34-10-20-10H20Q34-10 32 7Q26 12 18 6Q16-1 10-1H-10Q-16-1-18 6Q-26 12-32 7Z" fill={tone} />
}

/** A paper order with a colored top and a number. `x`, `y` is its top middle. */
export function Slip({ x, y, text, width = 50, tone = color.sauce, turn = 0, opacity = 1 }: {
  x: number; y: number; text: string; width?: number; tone?: string; turn?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      <rect x={-width / 2 + 2} y={3} width={width} height={54} rx={3} fill="#0d231e" opacity={0.15} />
      <rect x={-width / 2} width={width} height={54} rx={3} fill="#fffdf6" />
      <rect x={-width / 2} width={width} height={11} rx={3} fill={tone} />
      <text y={41} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
    </g>
  )
}
