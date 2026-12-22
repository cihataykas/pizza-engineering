import { mix } from '../engine/timeline'
import { color, orderColor } from './palette'

/** Eyes close for a moment every few seconds. `seed` keeps people out of sync. */
const blink = (time: number, seed: number) => ((time + seed * 1.7) % 4.3 < 0.13 ? 0.12 : 1)

function Face({ time, seed, happy, look = 0 }: { time: number; seed: number; happy: number; look?: number }) {
  const smile = mix(0, 7, happy)
  return (
    <g fill={color.ink}>
      <ellipse cx={-8 + look * 3} cy={-1} rx={2.6} ry={3.2 * blink(time, seed)} />
      <ellipse cx={8 + look * 3} cy={-1} rx={2.6} ry={3.2 * blink(time, seed)} />
      <path
        d={`M${-6 + look * 3} 10Q${look * 3} ${10 + smile} ${6 + look * 3} 10`}
        fill="none"
        stroke={color.ink}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </g>
  )
}

interface CookProps {
  x: number
  time: number
  pose: 'making' | 'waiting' | 'standing'
  seed?: number
  /** Where the cook looks: -1 left, 1 right. */
  look?: number
  scarf?: string
  skin?: string
}

/** Stands behind the counter, so there are no legs to draw. */
export function Cook({ x, time, pose, seed = 0, look = 0, scarf = color.sauce, skin = '#e2ac84' }: CookProps) {
  const beat = Math.sin((time + seed) * 7)
  const making = pose === 'making'
  const bob = making ? Math.abs(beat) * 2 : Math.sin(time * 2 + seed) * 1
  const left = making ? [-20 + beat * 7, 88 + beat * 3] : [-30, 86]
  const right = making ? [20 + beat * 7, 88 - beat * 3] : [30, 86]
  const sleeve = { fill: 'none', stroke: '#e3ebe8', strokeWidth: 17, strokeLinecap: 'round' } as const

  return (
    <g transform={`translate(${x} ${168 + bob})`}>
      <path d="M-34 110V54Q-34 28 0 28T34 54V110Z" fill={color.paper} />
      <path d="M-20 110V62H20V110Z" fill={color.counter} />
      <path d="M-20 64L-12 34M20 64L12 34" stroke={color.counter} strokeWidth={4} />
      <path d={`M-30 50Q-44 74 ${left[0]} ${left[1]}`} {...sleeve} />
      <path d={`M30 50Q44 74 ${right[0]} ${right[1]}`} {...sleeve} />
      <circle cx={left[0]} cy={left[1]} r={8} fill={skin} />
      <circle cx={right[0]} cy={right[1]} r={8} fill={skin} />
      <path d="M-15 25Q0 36 15 25L9 41L0 35L-9 41Z" fill={scarf} />
      <rect x={-24} y={-22} width={48} height={50} rx={23} fill={skin} />
      <path d="M-25-6V-18H25V-6Q20-13 0-13T-25-6Z" fill="#3f2a22" />
      <path
        d="M-25-17V-34Q-42-40-34-54Q-26-66-13-60Q0-74 13-60Q26-66 34-54Q42-40 25-34V-17Z"
        fill={color.paper}
      />
      <path d="M-25-24H25" stroke="#d5e0dc" strokeWidth={3} />
      <Face time={time} seed={seed} happy={pose === 'waiting' ? 0 : 1} look={look} />
      {pose === 'waiting' && <Dots time={time} />}
    </g>
  )
}

function Dots({ time }: { time: number }) {
  return (
    <g transform="translate(-66 -34)">
      <path d="M-28-17H28Q36-17 36-9V9Q36 17 28 17H24L32 28L10 17H-28Q-36 17-36 9V-9Q-36-17-28-17Z" fill={color.paper} />
      {[-15, 0, 15].map((cx, i) => (
        <circle key={cx} cx={cx} r={4.5} fill={color.ink} opacity={0.3 + 0.7 * Math.max(0, Math.sin(time * 4 - i))} />
      ))}
    </g>
  )
}

const hair = [
  'M-23-2Q-27-27 0-27T23-2Q15-15 0-15T-23-2Z',
  'M-23 20Q-31-28 0-28T23 20Q23-6 14-14Q-6-4-20-10Q-19 6-23 20Z',
  'M-23-4Q-20-22-6-20Q-2-33 9-26Q25-25 23-4Q10-16-23-4Z',
] as const
const hairColor = ['#2e2320', '#7b3f1d', '#1d1d24'] as const
const skinTone = ['#c98d64', '#f0c5a2', '#8a5a3c'] as const

interface CustomerProps {
  x: number
  order: 0 | 1 | 2
  time: number
  happy: number
}

export function Customer({ x, order, time, happy }: CustomerProps) {
  const hop = Math.sin(time * 2.2 + order * 2) * 1.2
  return (
    <g transform={`translate(${x} ${218 + order * 7})`}>
      <path d="M-11 100V160M11 100V160" stroke={color.ink} strokeWidth={15} />
      <g transform={`translate(0 ${hop})`}>
        <path d="M-29 108V56Q-29 30 0 30T29 56V108Z" fill={orderColor[order]} />
        <rect x={-22} y={-22} width={44} height={48} rx={21} fill={skinTone[order]} />
        <path d={hair[order]} fill={hairColor[order]} />
        <Face time={time} seed={order + 1} happy={happy} look={1} />
      </g>
    </g>
  )
}
