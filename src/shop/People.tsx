import { mix } from '../engine/timeline'
import { color, orderColor } from './palette'

/** Eyes close for a moment every few seconds. `seed` keeps people out of sync. */
const blink = (time: number, seed: number) => ((time + seed * 1.7) % 4.3 < 0.13 ? 0.12 : 1)

interface FaceProps {
  time: number
  seed: number
  /** -1 upset, 0 calm, 1 happy. */
  mood: number
  look?: number
  skin: string
}

function Face({ time, seed, mood, look = 0, skin }: FaceProps) {
  const dx = look * 3
  const cheer = Math.max(0, mood)
  const upset = Math.max(0, -mood)
  return (
    <g>
      <g fill={skin}>
        <circle cx={-23} cy={3} r={5} />
        <circle cx={23} cy={3} r={5} />
      </g>
      <g fill="#e2583e" opacity={0.16 + cheer * 0.2}>
        <ellipse cx={-14 + dx} cy={8} rx={5} ry={3.4} />
        <ellipse cx={14 + dx} cy={8} rx={5} ry={3.4} />
      </g>
      <g fill={color.ink}>
        <ellipse cx={-8.5 + dx} cy={-1} rx={2.8} ry={3.5 * blink(time, seed)} />
        <ellipse cx={8.5 + dx} cy={-1} rx={2.8} ry={3.5 * blink(time, seed)} />
      </g>
      <g stroke={color.ink} strokeWidth={2.2} strokeLinecap="round" fill="none">
        <path
          d={`M${-13 + dx} ${-8.5 + upset}L${-5 + dx} ${-9.5 - upset * 3}M${13 + dx} ${-8.5 + upset}L${5 + dx} ${-9.5 - upset * 3}`}
          opacity={0.75}
        />
        <path d={`M${dx} 1.5q${2 + look} 3-1 4`} strokeWidth={1.8} opacity={0.4} />
        <path d={`M${-6 + dx} ${11 + upset * 3}Q${dx} ${11 + cheer * 7 - upset * 5} ${6 + dx} ${11 + upset * 3}`} />
      </g>
    </g>
  )
}

export type CookPose = 'making' | 'waiting' | 'standing' | 'holding' | 'reaching'

interface CookProps {
  x: number
  time: number
  pose: CookPose
  seed?: number
  /** Where the cook looks: -1 left, 1 right. */
  look?: number
  scarf?: string
  skin?: string
  mood?: number
}

/** Hand positions, left then right, relative to the cook. */
function hands(pose: CookPose, beat: number): [number, number, number, number] {
  switch (pose) {
    case 'making':
      return [-20 + beat * 7, 88 + beat * 3, 20 + beat * 7, 88 - beat * 3]
    case 'holding':
      return [-26, 74, 26, 74]
    case 'reaching':
      return [-30, 86, 58, 62]
    default:
      return [-31, 86, 31, 86]
  }
}

/** Stands behind the counter, so there are no legs to draw. */
export function Cook({
  x, time, pose, seed = 0, look = 0, scarf = color.sauce, skin = '#e2ac84', mood,
}: CookProps) {
  const beat = Math.sin((time + seed) * 7)
  const making = pose === 'making'
  const bob = making ? Math.abs(beat) * 2 : Math.sin(time * 2 + seed)
  const [lx, ly, rx, ry] = hands(pose, beat)
  const sleeve = { fill: 'none', strokeWidth: 18, strokeLinecap: 'round' } as const
  const arm = (side: 1 | -1, hx: number, hy: number) => (
    <g>
      <path d={`M${side * 29} 48Q${side * 45} 70 ${hx} ${hy}`} {...sleeve} stroke="#c9d7d2" />
      <path d={`M${side * 28} 46Q${side * 43} 68 ${hx} ${hy - 2}`} {...sleeve} strokeWidth={15} stroke="#f4f8f7" />
      <circle cx={hx} cy={hy} r={8.5} fill={skin} />
    </g>
  )

  return (
    <g transform={`translate(${x} ${168 + bob})`}>
      <path d="M-35 112V54Q-35 27 0 27T35 54V112Z" fill="#f7faf9" />
      <path d="M0 27Q35 27 35 54V112H8Z" fill="url(#shade)" />
      <path d="M-22 112V64Q0 70 22 64V112Z" fill={color.counter} />
      <path d="M-21 65L-13 34M21 65L13 34" stroke={color.counter} strokeWidth={4.5} />
      <path d="M-10 84H10V98Q0 102-10 98Z" fill={color.counterDark} />
      <g fill="#c9d7d2">
        {[46, 56].map((cy) => (
          <g key={cy}>
            <circle cx={-6} cy={cy} r={1.8} />
            <circle cx={6} cy={cy} r={1.8} />
          </g>
        ))}
      </g>
      {arm(-1, lx, ly)}
      {arm(1, rx, ry)}
      <rect x={-8} y={18} width={16} height={16} fill={skin} />
      <path d="M-8 27Q0 33 8 27V22H-8Z" fill="#7a3e1e" opacity={0.25} />
      <path d="M-17 25Q0 37 17 25L15 33Q0 43-15 33Z" fill={scarf} />
      <path d="M-2 36L-11 50L-1 46L3 53L6 37Z" fill={scarf} />
      <path d="M-24-22V6Q-24 28 0 28T24 6V-22Z" fill={skin} />
      <path d="M-25-2V-20H25V-2Q21-13 8-13H-8Q-21-13-25-2Z" fill="#3f2a22" />
      <Face time={time} seed={seed} mood={mood ?? (pose === 'waiting' ? 0 : 1)} look={look} skin={skin} />
      <path d="M-26-17V-36Q-44-41-36-56Q-28-69-14-62Q0-77 14-62Q28-69 36-56Q44-41 26-36V-17Z" fill="#ffffff" />
      <path d="M6-68Q14-66 14-62Q28-69 36-56Q44-41 26-36V-17H12Q20-44 6-68Z" fill="#dfe9e6" />
      <path d="M-12-38V-28M0-40V-28M12-38V-28" stroke="#cfdcd8" strokeWidth={2.4} strokeLinecap="round" />
      <rect x={-27} y={-26} width={54} height={11} rx={3} fill="#f4f8f7" />
      <path d="M-27-15.5H27" stroke="#c4d3ce" strokeWidth={2} />
      {pose === 'waiting' && <Dots time={time} />}
    </g>
  )
}

function Dots({ time }: { time: number }) {
  return (
    <g transform="translate(-72 -34)">
      <path d="M-28-17H28Q36-17 36-9V9Q36 17 28 17H26L36 28L10 17H-28Q-36 17-36 9V-9Q-36-17-28-17Z" fill={color.paper} />
      {[-15, 0, 15].map((cx, i) => (
        <circle key={cx} cx={cx} r={4.5} fill={color.ink} opacity={0.3 + 0.7 * Math.max(0, Math.sin(time * 4 - i))} />
      ))}
    </g>
  )
}

const hair = [
  // Short and neat
  'M-25 0Q-30-29 0-30T25 0Q22-13 13-15Q-6-11-17-16Q-23-10-25 0Z',
  // Long, parted at the side
  'M-25 27Q-35-31 0-31T25 27Q31 0 17-14Q-4-4-20-12Q-20 8-25 27Z',
  // Curly
  'M-25 1Q-33-10-24-18Q-25-31-11-29Q-3-38 8-30Q23-33 24-19Q33-10 25 1Q22-12 10-15H-10Q-22-12-25 1Z',
  // Bun
  'M-24-2Q-27-26-8-28Q-12-42 2-42T10-28Q27-25 24-2Q17-15 0-15T-24-2Z',
] as const

interface Look {
  skin: string
  hair: number
  hairColor: string
  shirt: string
  /** Drawn on top of the shirt. */
  detail: 'stripes' | 'jacket' | 'hoodie' | 'plain' | 'apron' | 'vest'
  chef?: boolean
  pants: string
}

/** The first three are the guests with orders 1, 2 and 3. */
export const looks: Look[] = [
  { skin: '#c98d64', hair: 0, hairColor: '#2e2320', shirt: orderColor[0], detail: 'stripes', pants: '#2c3f5c' },
  { skin: '#f3cba9', hair: 1, hairColor: '#8a4a22', shirt: orderColor[1], detail: 'jacket', pants: '#4a3b34' },
  { skin: '#8f5e3f', hair: 2, hairColor: '#1d1d24', shirt: orderColor[2], detail: 'hoodie', pants: '#33413d' },
  { skin: '#e6b48e', hair: 3, hairColor: '#4a2c1d', shirt: '#4b6cb0', detail: 'plain', pants: '#3a3340' },
  { skin: '#a8714b', hair: 1, hairColor: '#221c1c', shirt: '#8a5aa8', detail: 'hoodie', pants: '#2c3f5c' },
  { skin: '#f0c29c', hair: 0, hairColor: '#c98a3c', shirt: '#2f8f94', detail: 'jacket', pants: '#4a3b34' },
  { skin: '#6f4630', hair: 3, hairColor: '#17151a', shirt: '#cf5f8a', detail: 'stripes', pants: '#33413d' },
  // 7: the owner. 8: the waiter.
  { skin: '#e2ac84', hair: 0, hairColor: '#3f2a22', shirt: '#f4f8f7', detail: 'apron', chef: true, pants: '#33413d' },
  { skin: '#a8714b', hair: 3, hairColor: '#221c1c', shirt: '#dfe9e6', detail: 'vest', pants: '#17302b' },
]
export const OWNER = 7
export const WAITER = 8

export type Arms = 'down' | 'hold' | 'wave' | 'point'

interface PersonProps {
  x: number
  /** Where the feet touch the ground. */
  y: number
  look: number
  time: number
  /** -1 upset, 0 calm, 1 happy. */
  mood?: number
  facing?: number
  arms?: Arms
  walking?: boolean
  scale?: number
  opacity?: number
}

export function Person({
  x, y, look, time, mood = 0, facing = 1, arms = 'down', walking = false, scale = 1, opacity = 1,
}: PersonProps) {
  if (opacity <= 0) return null
  const l = looks[look % looks.length]!
  const step = walking ? Math.sin(time * 11 + look) : 0
  const bob = walking ? Math.abs(step) * -3 : Math.sin(time * 2.2 + look * 2)
  const wave = Math.sin(time * 9) * 6
  const reach = {
    down: [-33, -48 + step * 5, 33, -48 - step * 5],
    hold: [-24, -62, 24, -62],
    wave: [-33, -48, 42 + wave, -122],
    point: facing > 0 ? [-33, -48, 56, -84] : [-56, -84, 33, -48],
  }[arms] as [number, number, number, number]
  const arm = (side: 1 | -1, hx: number, hy: number) => (
    <g>
      <path
        d={`M${side * 24} -88Q${side * 38} ${mix(-88, hy, 0.6)} ${hx} ${hy}`}
        fill="none"
        stroke={l.shirt}
        strokeWidth={14}
        strokeLinecap="round"
        style={{ filter: 'brightness(0.88)' }}
      />
      <circle cx={hx} cy={hy} r={7} fill={l.skin} />
    </g>
  )
  const leg = (side: 1 | -1) => (
    <g transform={`rotate(${side * step * 16} ${side * 11} -46)`}>
      <path d={`M${side * 11} -50V-8`} stroke={l.pants} strokeWidth={17} />
      <path d={`M${side * 11 - 9} -8H${side * 11 + 9}Q${side * 11 + 13} 0 ${side * 11 + 9} 0H${side * 11 - 9}Z`} fill={color.ink} />
    </g>
  )

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <ellipse rx={40} ry={8} fill="url(#ground)" />
      {leg(-1)}
      {leg(1)}
      <g transform={`translate(0 ${bob})`}>
        <path d="M-29-44V-88Q-29-116 0-116T29-88V-44Q0-39-29-44Z" fill={l.shirt} />
        <Shirt detail={l.detail} />
        <path d="M0-116Q29-116 29-88V-44Q18-41 6-41Z" fill="url(#shade)" />
        {arm(-1, reach[0], reach[1])}
        {arm(1, reach[2], reach[3])}
        <g transform="translate(0 -142)">
          <rect x={-7} y={17} width={14} height={14} fill={l.skin} />
          <path d="M-7 25Q0 30 7 25V21H-7Z" fill="#5a2c12" opacity={0.25} />
          {l.hair === 1 && <path d="M-26-4Q-31 24-24 34H24Q31 24 26-4Z" fill={l.hairColor} />}
          <rect x={-23} y={-25} width={46} height={52} rx={22} fill={l.skin} />
          <Face time={time} seed={look + 1} mood={mood} look={facing} skin={l.skin} />
          <path d={hair[l.hair]} fill={l.hairColor} />
          {l.chef && (
            <g transform="translate(0 -1) scale(0.94)">
              <path d="M-26-17V-36Q-44-41-36-56Q-28-69-14-62Q0-77 14-62Q28-69 36-56Q44-41 26-36V-17Z" fill="#ffffff" />
              <path d="M6-68Q14-66 14-62Q28-69 36-56Q44-41 26-36V-17H12Q20-44 6-68Z" fill="#dfe9e6" />
              <path d="M-27-15.5H27" stroke="#c4d3ce" strokeWidth={2} />
            </g>
          )}
          <path d="M-14-23Q-4-29 8-26" stroke="#fff" strokeOpacity={0.22} strokeWidth={3} strokeLinecap="round" fill="none" />
        </g>
      </g>
    </g>
  )
}

function Shirt({ detail }: { detail: Look['detail'] }) {
  if (detail === 'stripes') {
    return <path d="M-29-84Q0-79 29-84M-29-70Q0-65 29-70M-29-56Q0-51 29-56" stroke="#fff" strokeOpacity={0.55} strokeWidth={5} fill="none" />
  }
  if (detail === 'jacket') {
    return (
      <>
        <path d="M-9-115L0-98L9-115V-42H-9Z" fill="#fff" fillOpacity={0.85} />
        <path d="M-9-115L-12-94L-4-88M9-115L12-94L4-88" stroke="#0d231e" strokeOpacity={0.35} strokeWidth={2.4} fill="none" />
      </>
    )
  }
  if (detail === 'hoodie') {
    return (
      <>
        <path d="M-17-112Q0-92 17-112Q12-100 0-98T-17-112Z" fill="#0d231e" fillOpacity={0.3} />
        <path d="M-6-99V-84M6-99V-86" stroke="#fff" strokeOpacity={0.8} strokeWidth={2.2} strokeLinecap="round" />
        <path d="M-15-62H15L19-46H-19Z" fill="#0d231e" fillOpacity={0.16} />
      </>
    )
  }
  if (detail === 'apron') {
    return (
      <>
        <path d="M-20-42V-88Q0-82 20-88V-30Q0-26-20-30Z" fill={color.counter} />
        <path d="M-19-87L-11-113M19-87L11-113" stroke={color.counter} strokeWidth={4} />
        <path d="M-14-114Q0-104 14-114L4-98L0-104L-4-98Z" fill={color.sauce} />
      </>
    )
  }
  if (detail === 'vest') {
    return (
      <>
        <path d="M-28-44V-90Q-26-108-14-114L0-82L14-114Q26-108 28-90V-44Q0-39-28-44Z" fill={color.ink} />
        <path d="M-10-112L0-107L10-112V-102L0-107L-10-102Z" fill={color.sauce} />
      </>
    )
  }
  return null
}

/** A guest with order 1, 2 or 3, standing in the usual place. */
export function Customer({ x, order, time, happy }: { x: number; order: 0 | 1 | 2; time: number; happy: number }) {
  return <Person x={x} y={362 + order * 2} look={order} time={time} mood={happy} arms={happy > 0.5 ? 'hold' : 'down'} />
}
