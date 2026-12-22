import type { ReactNode } from 'react'
import { mix } from '../engine/timeline'
import { fitSize } from './measure'
import { color } from './palette'

/** The robot cook plays the part of an AI model. It is friendly, quick, and only knows what it has read. */

export type RobotArms = 'down' | 'hold' | 'wave' | 'point' | 'shrug' | 'work'

interface RobotProps {
  x: number
  /** Where its wheels touch the ground. Behind the counter, 314 puts it at the height of a cook. */
  y: number
  time: number
  /** -1 upset, 0 calm, 1 happy. */
  mood?: number
  /** -1 left, 1 right. It also decides which arm points. */
  look?: number
  arms?: RobotArms
  /** Drawn in its hands, around 0, 0. Use it with `arms="hold"`. */
  holding?: ReactNode
  rolling?: boolean
  size?: number
  scarf?: string
  opacity?: number
}

const LIGHT = '#8ff0d0'

export function Robot({
  x, y, time, mood = 0.6, look = 0, arms = 'down', holding, rolling = false, size = 1, scarf = color.sauce, opacity = 1,
}: RobotProps) {
  if (opacity <= 0) return null
  const beat = Math.sin(time * 7)
  const bob = rolling ? Math.sin(time * 16) * 0.8 : Math.sin(time * 2.1) * 1.2
  const hands = {
    down: [-48, -52, 48, -52],
    hold: [-28, -64, 28, -64],
    wave: [-48, -52, 60 + Math.sin(time * 9) * 6, -126],
    point: look < 0 ? [-74, -90, 48, -52] : [-48, -52, 74, -90],
    shrug: [-64, -86 + beat, 64, -86 + beat],
    work: [-22 + beat * 8, -62 + beat * 3, 22 + beat * 8, -62 - beat * 3],
  }[arms] as [number, number, number, number]
  const arm = (side: 1 | -1, hx: number, hy: number) => {
    const elbow = `${side * 52} ${mix(-94, hy, 0.62)}`
    const turn = (Math.atan2(hy - mix(-94, hy, 0.62), hx - side * 52) * 180) / Math.PI
    return (
      <g fill="none" strokeLinecap="round">
        <path d={`M${side * 32} -96Q${elbow} ${hx} ${hy}`} stroke="#7f959b" strokeWidth={13} />
        <path d={`M${side * 32} -96Q${elbow} ${hx} ${hy}`} stroke="#dbe6e7" strokeWidth={8} strokeDasharray="1.5 9" />
        <circle cx={side * 33} cy={-96} r={9} fill="#a9bcc1" stroke="#7f959b" strokeWidth={2} />
        <g transform={`translate(${hx} ${hy}) rotate(${turn})`}>
          <circle r={7.5} fill="#5d7378" />
          <path d="M5-8Q15-9 16-3M5 8Q15 9 16 3" stroke="#5d7378" strokeWidth={5} />
        </g>
      </g>
    )
  }

  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <ellipse rx={48} ry={8} fill="url(#ground)" />
      <rect x={-37} y={-23} width={74} height={23} rx={11.5} fill="#22312d" />
      {[-24, 0, 24].map((wx) => (
        <g key={wx} transform={`translate(${wx} -11.5) rotate(${rolling ? time * 420 : 0})`}>
          <circle r={7.5} fill="#8fa3a8" />
          <path d="M-5 0H5M0-5V5" stroke="#22312d" strokeWidth={2.5} />
        </g>
      ))}
      <path d="M-24-42H24L30-22H-30Z" fill="#7f959b" />
      <g transform={`translate(0 ${bob})`}>
        <rect x={-35} y={-115} width={70} height={77} rx={17} fill="#cbd9dc" />
        <path d="M-27-104Q-27-108-18-109" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
        <path d="M-23-39V-88Q0-82 23-88V-39Q0-34-23-39Z" fill={color.counter} />
        <path d="M-22-87L-14-114M22-87L14-114" stroke={color.counter} strokeWidth={5} />
        <path d="M-11-66H11V-51Q0-47-11-51Z" fill={color.counterDark} />
        <path d="M5-115H18Q35-115 35-98V-55Q35-38 18-38H8Z" fill="url(#shade)" />
        <rect x={-9} y={-124} width={18} height={14} fill="#7f959b" />
        <g transform={`translate(${look * 2} -146)`}>
          {/* Two lamps where a person has ears. */}
          {[-1, 1].map((side) => (
            <g key={side}>
              <rect x={side * 37 - 5} y={-8} width={10} height={20} rx={4} fill="#7f959b" />
              <circle cx={side * 43} cy={2} r={4.5} fill={color.cheese} opacity={0.55 + 0.45 * Math.sin(time * 3 + side)} />
            </g>
          ))}
          <rect x={-35} y={-25} width={70} height={52} rx={17} fill="#dbe6e7" />
          <path d="M8-25H18Q35-25 35-8V10Q35 27 18 27H10Z" fill="url(#shade)" />
          <rect x={-28} y={-14} width={56} height={35} rx={12} fill="#1c3b36" />
          <RobotFace time={time} mood={mood} look={look} />
          <path d="M-26-22V-40Q-44-45-36-60Q-28-73-14-66Q0-81 14-66Q28-73 36-60Q44-45 26-40V-22Z" fill="#fff" />
          <path d="M6-72Q14-70 14-66Q28-73 36-60Q44-45 26-40V-22H12Q20-48 6-72Z" fill="#dfe9e6" />
          <path d="M-12-43V-33M0-45V-33M12-43V-33" stroke="#cfdcd8" strokeWidth={2.4} strokeLinecap="round" />
          <rect x={-28} y={-31} width={56} height={11} rx={3} fill="#f4f8f7" stroke="#c4d3ce" strokeWidth={1.5} />
        </g>
        <path d="M-19-119Q0-108 19-119L16-110Q0-101-16-110Z" fill={scarf} />
        <path d="M-2-108L-10-95L-1-98L3-92L6-107Z" fill={scarf} />
        {arm(-1, hands[0], hands[1])}
        {holding && <g transform="translate(0 -66)">{holding}</g>}
        {arm(1, hands[2], hands[3])}
      </g>
    </g>
  )
}

/** Eyes and mouth of light on a dark glass. */
function RobotFace({ time, mood, look }: { time: number; mood: number; look: number }) {
  const dx = look * 5
  const blink = time % 3.7 < 0.13 ? 0.15 : 1
  const cheer = Math.max(0, mood)
  const upset = Math.max(0, -mood)
  return (
    <g>
      <g fill={LIGHT}>
        <ellipse cx={-11 + dx} cy={-1} rx={4.6} ry={6 * blink} />
        <ellipse cx={11 + dx} cy={-1} rx={4.6} ry={6 * blink} />
      </g>
      <g stroke={LIGHT} strokeWidth={2.6} strokeLinecap="round" fill="none">
        {upset > 0.2 && <path d={`M${-18 + dx} -8L${-7 + dx} -11M${18 + dx} -8L${7 + dx} -11`} opacity={upset} />}
        <path d={`M${-7 + dx} ${12 + upset * 2}Q${dx} ${12 + cheer * 7 - upset * 5} ${7 + dx} ${12 + upset * 2}`} />
      </g>
      <path d="M-20-9Q-17-12-10-12" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={0.35} fill="none" />
    </g>
  )
}

/** A sheet of paper with a colored top, a title and lines. `x`, `y` is its top middle. Children are drawn around the middle of its lower part. */
export function NotePaper({ x, y, text, width = 96, height = 84, size = 21, tone = color.sauce, turn = 0, lines = 0, glow = 0, opacity = 1, children }: {
  x: number; y: number; text: string; width?: number; height?: number; size?: number; tone?: string; turn?: number
  /** Grey lines under the text, for writing that nobody has to read. */
  lines?: number; glow?: number; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const rows = text.split('\n')
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      {glow > 0 && <rect x={-width / 2 - 6} y={-6} width={width + 12} height={height + 12} rx={8} fill={color.cheese} opacity={glow} />}
      <rect x={-width / 2 + 3} y={4} width={width} height={height} rx={4} fill="#0d231e" opacity={0.18} />
      <rect x={-width / 2} width={width} height={height} rx={4} fill="#fffdf6" />
      <rect x={-width / 2} width={width} height={10} rx={4} fill={tone} />
      <text fontSize={size} fontWeight={700} textAnchor="middle" fill={color.ink}>
        {rows.map((row, i) => <tspan key={i} x={0} y={13 + size * (0.95 + i * 1.12)} fontSize={fitSize(row, size, width - 8)}>{row}</tspan>)}
      </text>
      {Array.from({ length: lines }, (_, i) => (
        <path key={i} d={`M${-width / 2 + 12} ${24 + rows.length * size * 1.12 + i * 13}H${width / 2 - (i === lines - 1 ? 30 : 12)}`} stroke="#c9d7d2" strokeWidth={4} strokeLinecap="round" />
      ))}
      {children && <g transform={`translate(0 ${height - 26})`}>{children}</g>}
    </g>
  )
}
