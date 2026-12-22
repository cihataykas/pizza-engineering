import { useId, type ReactNode } from 'react'
import { STAGE } from './Kitchen'
import { textWidth } from './measure'
import { color } from './palette'

/** Things for machines that learn: a camera, an alarm, a knob, a valley to walk through, rows of helpers. */

/** A small camera on the wall. `turn` 0 looks to the right. The cone is what it sees. */
export function OvenCamera({ x, y, turn = 0, time, seeing = 1, reach = 150 }: {
  x: number; y: number; turn?: number; time: number; seeing?: number; reach?: number
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-6-40V-8" stroke={color.ink} strokeWidth={8} strokeLinecap="round" />
      <rect x={-22} y={-46} width={32} height={9} rx={3} fill={color.ink} />
      <g transform={`rotate(${turn})`}>
        {seeing > 0 && <path d={`M34-6L${reach} ${-reach * 0.34}V${reach * 0.34}L34 6Z`} fill="#fff3b8" opacity={seeing * (0.36 + Math.sin(time * 4) * 0.06)} />}
        <rect x={-34} y={-17} width={58} height={34} rx={8} fill="#dbe6e7" stroke="#7f959b" strokeWidth={2.5} />
        <rect x={22} y={-12} width={13} height={24} rx={4} fill="#22312d" />
        <circle cx={-20} cy={-6} r={4.5} fill={seeing > 0 ? color.sauce : color.muted} opacity={seeing > 0 ? 0.55 + 0.45 * Math.sin(time * 6) : 1} />
        <path d="M-22 7H12" stroke="#a9bcc1" strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  )
}

/** Big soft ear muffs. `x`, `y` is the middle of the face. */
export function EarMuffs({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y - (1 - opacity) * 50})`} opacity={opacity}>
      <path d="M-28 0Q-34-31 0-31T28 0" stroke="#4b6cb0" strokeWidth={7} fill="none" strokeLinecap="round" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 28} 3)`}>
          <ellipse rx={11} ry={16} fill="#3a558d" />
          <ellipse cx={side * 3} rx={8} ry={12} fill="#6f8fd0" />
        </g>
      ))}
    </g>
  )
}

/** A pizza from above, small enough to show a hundred. Burnt ones are dark and carry a white cross. */
export function TinyPizza({ x, y, r, burnt = false, opacity = 1 }: { x: number; y: number; r: number; burnt?: boolean; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 10})`} opacity={opacity}>
      <circle r={10} fill={burnt ? '#2d1c14' : '#cf8f42'} />
      <circle r={7.6} fill={burnt ? '#4a2f20' : color.cheese} />
      {burnt
        ? <path d="M-4-4L4 4M4-4L-4 4" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" />
        : <path d="M-3-2h0M3-3h0M1 3.4h0" stroke="#b52d1d" strokeWidth={3.8} strokeLinecap="round" />}
    </g>
  )
}

/** A green board with a wooden frame. Children are drawn from its top left corner. */
export function Chalkboard({ x, y, width, height, children }: { x: number; y: number; width: number; height: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-6} y={-4} width={width + 18} height={height + 18} rx={7} fill="#0d231e" opacity={0.2} />
      <rect x={-9} y={-9} width={width + 18} height={height + 18} rx={7} fill={color.wood} />
      <rect width={width} height={height} rx={3} fill="#21483d" />
      <path d={`M10 ${height - 9}Q${width * 0.4} ${height - 16} ${width - 12} ${height - 8}`} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.05} fill="none" />
      {children}
    </g>
  )
}

/** A smoke alarm under the ceiling. */
export function SmokeAlarm({ x, y, time, ring = 0 }: { x: number; y: number; time: number; ring?: number }) {
  return (
    <g transform={`translate(${x + Math.sin(time * 44) * ring * 1.6} ${y})`}>
      <rect x={-46} y={-14} width={92} height={12} rx={4} fill="#a9b8b9" />
      <path d="M-40-3H40Q38 20 20 22H-20Q-38 20-40-3Z" fill="#fffdf6" stroke="#a9b8b9" strokeWidth={2.5} />
      <path d="M-24 8H-8M-22 14H-8" stroke="#a9b8b9" strokeWidth={3} strokeLinecap="round" />
      <circle cx={12} cy={10} r={6} fill={color.sauce} opacity={ring > 0 ? 0.6 + 0.4 * Math.sin(time * 14) : 0.45} />
      {ring > 0 && (
        <g stroke={color.sauce} strokeWidth={6} strokeLinecap="round" fill="none" opacity={ring}>
          <path d="M-58 12Q-66 26-56 40M-78 12Q-92 34-74 58M58 12Q66 26 56 40M78 12Q92 34 74 58" />
        </g>
      )}
    </g>
  )
}

/** A toaster. `pop` lifts the toast, which is a little too dark. */
export function Toaster({ x, y, pop = 0 }: { x: number; y: number; pop?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={66} ry={7} fill="url(#ground)" />
      {[-18, 14].map((tx) => (
        <g key={tx} transform={`translate(${tx} ${-52 - pop * 30})`}>
          <path d="M-22 34V-4Q-28-20 0-20T22-4V34Z" fill="#5b3c29" />
          <path d="M-15 34V-2Q-19-13 0-13T15-2V34Z" fill="#8a5a36" />
        </g>
      ))}
      <rect x={-58} y={-62} width={116} height={60} rx={15} fill="#c9503c" />
      <rect x={-48} y={-56} width={96} height={8} rx={4} fill="#5e2115" />
      <path d="M-46-36V-18" stroke="#fff" strokeOpacity={0.45} strokeWidth={7} strokeLinecap="round" />
      <rect x={56} y={-44 + (1 - pop) * 22} width={13} height={9} rx={3} fill={color.ink} />
    </g>
  )
}

/** A closed letter with a heart, or a loud one with stars. */
export function Letter({ x, y, junk = false, turn = 0, size = 1, opacity = 1 }: { x: number; y: number; junk?: boolean; turn?: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      <rect x={-39} y={-24} width={84} height={56} rx={5} fill="#0d231e" opacity={0.18} />
      <rect x={-42} y={-28} width={84} height={56} rx={5} fill={junk ? '#ffe08a' : '#fffdf6'} stroke={junk ? '#c98a1a' : '#b9ad8c'} strokeWidth={2.5} />
      <path d="M-40-25L0 5L40-25" stroke={junk ? '#c98a1a' : '#b9ad8c'} strokeWidth={3} fill="none" strokeLinejoin="round" />
      {junk
        ? <text y={22} fontSize={27} fontWeight={800} textAnchor="middle" fill={color.sauce}>$$$</text>
        : <path d="M0 20Q-13 9-9 1T0 4T9 1T0 20Z" fill={color.sauce} />}
    </g>
  )
}

/** A bin with a word on it. `y` is the floor. */
export function Bin({ x, y, text, width = 120, children }: { x: number; y: number; text: string; width?: number; children?: ReactNode }) {
  const r = width / 2
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={r} ry={8} fill="url(#ground)" />
      <ellipse cy={-96} rx={r} ry={11} fill="#33474b" />
      {children}
      <path d={`M${-r}-96Q0-76 ${r}-96L${r - 12}-4Q0 6 ${-r + 12}-4Z`} fill="#5d7378" />
      <path d={`M${-r + 24}-78L${-r + 30}-8M${r - 24}-78L${r - 30}-8`} stroke="#fff" strokeOpacity={0.16} strokeWidth={5} strokeLinecap="round" />
      <rect x={-textWidth(text, 22) / 2 - 9} y={-62} width={textWidth(text, 22) + 18} height={34} rx={5} fill="#fffdf6" />
      <text y={-37} fontSize={22} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>
    </g>
  )
}

/** One big knob with numbers around it. */
export function OvenKnob({ x, y, r, value, max, every = 2 }: { x: number; y: number; r: number; value: number; max: number; every?: number }) {
  const angle = (v: number) => -135 + (v / max) * 270
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: max + 1 }, (_, i) => {
        const a = ((angle(i) - 90) * Math.PI) / 180
        const [c, s] = [Math.cos(a), Math.sin(a)]
        return (
          <g key={i}>
            <path d={`M${c * (r + 6)} ${s * (r + 6)}L${c * (r + 14)} ${s * (r + 14)}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
            {i % every === 0 && <text x={c * (r + 31)} y={s * (r + 31) + 7.5} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>{i}</text>}
          </g>
        )
      })}
      <circle cy={4} r={r} fill="#0d231e" opacity={0.25} />
      <circle r={r} fill={color.sauce} />
      <circle r={r * 0.8} fill="#e8604c" />
      <g transform={`rotate(${angle(value)})`}>
        <rect x={-r * 0.16} y={-r * 0.92} width={r * 0.32} height={r * 1.5} rx={r * 0.16} fill="#fff4dc" />
        <path d={`M0 ${-r * 0.82}V${-r * 0.5}`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  )
}

/** Where a landscape is on the stage: x from `from` to `to`, and height 0 at `low`. */
export interface Ground { height: (x: number) => number; from: number; to: number; left: number; right: number; low: number; unit: number }
export const groundX = (g: Ground, x: number) => g.left + ((x - g.from) / (g.to - g.from)) * (g.right - g.left)
export const groundY = (g: Ground, x: number) => g.low - g.height(x) * g.unit

/** Green hills cut open from the side, in front of an evening sky. Children stand on them. */
export function Valley({ ground, children }: { ground: Ground; children?: ReactNode }) {
  const steps = 90
  const span = ground.right - ground.left
  // The hills go on past both ends, so that there is no wall at the edge of the stage.
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const px = (i / steps) * STAGE.width
    return `${px.toFixed(1)} ${groundY(ground, ground.from + ((px - ground.left) / span) * (ground.to - ground.from)).toFixed(1)}`
  }).join('L')
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#day)" />
      <circle cx={846} cy={58} r={27} fill="#fff3c4" />
      <path d={`M0 ${STAGE.shop}V210L120 120L230 214L350 96L500 224L640 130L770 222L880 140L960 200V${STAGE.shop}Z`} fill="#b7d3d6" />
      <path d={`M${points}L${STAGE.width} ${STAGE.shop}H0Z`} fill="#5c9a57" />
      <path d={`M${points}`} transform="translate(0 22)" stroke="#4b8449" strokeWidth={12} fill="none" opacity={0.55} />
      <path d={`M${points}`} stroke="#84c06c" strokeWidth={9} fill="none" strokeLinejoin="round" />
      <rect y={STAGE.shop - 12} width={STAGE.width} height={12} fill="#7d4e29" />
      {children}
    </g>
  )
}

/** Fog over the whole shop, with a clear spot around one person. */
export function Fog({ x, y, r = 110, time, opacity = 1 }: { x: number; y: number; r?: number; time: number; opacity?: number }) {
  const id = useId()
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <defs>
        <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}>
          <stop offset="0.55" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </radialGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={STAGE.width} height={STAGE.shop}>
          <rect width={STAGE.width} height={STAGE.shop} fill={`url(#${id}g)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        <rect width={STAGE.width} height={STAGE.shop} fill="#e8eff0" opacity={0.86} />
        {Array.from({ length: 11 }, (_, i) => (
          <ellipse key={i} cx={((i * 191 + time * (9 + (i % 3) * 5)) % 1200) - 120} cy={42 + ((i * 83) % 300)} rx={130 + (i % 3) * 30} ry={22 + (i % 4) * 6} fill="#fff" opacity={0.55} />
        ))}
      </g>
    </g>
  )
}

/** One simple cook in a row of many: only a head, a value and a sign. `x`, `y` is the middle of the face. */
export function HelperCook({ x, y, time, seed = 0, size = 0.62, mood = 0.6, skin = '#e2ac84', tone = color.sauce, glow = 0, opacity = 1 }: {
  x: number; y: number; time: number; seed?: number; size?: number; mood?: number; skin?: string; tone?: string; glow?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const blink = (time + seed * 1.3) % 3.9 < 0.13 ? 0.12 : 1
  const cheer = Math.max(0, mood)
  const upset = Math.max(0, -mood)
  return (
    <g transform={`translate(${x} ${y + Math.sin(time * 2.4 + seed * 1.9) * 1.2}) scale(${size})`} opacity={opacity}>
      {glow > 0 && <circle cy={-14} r={66} fill={color.cheese} opacity={glow * 0.75} />}
      <path d="M-36 60V52Q-34 26 0 26T36 52V60Z" fill="#f7faf9" />
      <path d="M-17 25Q0 37 17 25L15 34Q0 44-15 34Z" fill={tone} />
      <path d="M-24-22V6Q-24 28 0 28T24 6V-22Z" fill={skin} />
      <path d="M-25-2V-20H25V-2Q21-13 8-13H-8Q-21-13-25-2Z" fill="#3f2a22" />
      <g fill={color.ink}>
        <ellipse cx={-7} cy={0} rx={3.4} ry={4.2 * blink} />
        <ellipse cx={11} cy={0} rx={3.4} ry={4.2 * blink} />
      </g>
      <path d={`M-5 ${12 + upset * 3}Q2 ${12 + cheer * 7 - upset * 5} 9 ${12 + upset * 3}`} stroke={color.ink} strokeWidth={2.8} strokeLinecap="round" fill="none" />
      <path d="M-26-17V-36Q-44-41-36-56Q-28-69-14-62Q0-77 14-62Q28-69 36-56Q44-41 26-36V-17Z" fill="#fff" stroke="#c9d7d2" strokeWidth={1.5} />
      <rect x={-27} y={-26} width={54} height={11} rx={3} fill="#f4f8f7" stroke="#c4d3ce" strokeWidth={1.5} />
    </g>
  )
}

export type PhotoKind = 'pizza' | 'ball' | 'lemon' | 'flag'

/** A printed photo, `size` wide. `dots` shows it the way a computer stores it: as squares of one color. */
export function Photo({ x, y, kind, size = 140, turn = 0, dots = 0, opacity = 1 }: {
  x: number; y: number; kind: PhotoKind; size?: number; turn?: number; dots?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size / 140})`} opacity={opacity}>
      <rect x={-67} y={-65} width={140} height={150} rx={5} fill="#0d231e" opacity={0.2} />
      <rect x={-70} y={-70} width={140} height={150} rx={5} fill="#fffdf6" />
      <rect x={-60} y={-60} width={120} height={120} fill="#a9ccd3" />
      {dots < 1 && <Subject kind={kind} />}
      {dots > 0 && <g opacity={dots}>{pixels(kind).map((fill, i) => <rect key={i} x={-60 + (i % 12) * 10} y={-60 + Math.floor(i / 12) * 10} width={9.4} height={9.4} fill={fill} />)}</g>}
    </g>
  )
}

const salami = [[-20, -16], [14, -22], [22, 12], [-6, 20], [-28, 10], [0, -2]] as const

function Subject({ kind }: { kind: PhotoKind }) {
  if (kind === 'ball') {
    return (
      <g>
        <ellipse cy={48} rx={36} ry={6} fill="#0d231e" opacity={0.2} />
        <circle r={46} fill={color.sauce} />
        <path d="M-28-24Q-18-38-2-38" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.6} />
        <path d="M-45 8Q0 28 45 8" stroke="#8f2a1d" strokeWidth={4} fill="none" />
      </g>
    )
  }
  if (kind === 'lemon') {
    return (
      <g transform="rotate(-24)">
        <path d="M-52 0Q-44-6-38-14Q-20-32 0-32T38-14Q44-6 52 0Q44 6 38 14Q20 32 0 32T-38 14Q-44 6-52 0Z" fill="#f7d038" />
        <path d="M-24-14Q-12-24 4-23" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.7} />
      </g>
    )
  }
  if (kind === 'flag') {
    return (
      <g>
        <path d="M-42-46V52" stroke={color.woodDark} strokeWidth={7} strokeLinecap="round" />
        <path d="M-38-42H48V-6H-38Z" fill={color.sauce} />
        <path d="M-38-6H48V28H-38Z" fill="#f7d038" />
      </g>
    )
  }
  return (
    <g>
      <circle r={50} fill="#cf8f42" />
      <circle r={42} fill={color.sauce} />
      <circle r={38} fill={color.cheese} />
      {salami.map(([cx, cy]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={9.5} fill="#c2301f" />)}
    </g>
  )
}

/** Twelve by twelve squares, each with the color in the middle of it. */
function pixels(kind: PhotoKind): string[] {
  return Array.from({ length: 144 }, (_, i) => {
    const px = -55 + (i % 12) * 10
    const py = -55 + Math.floor(i / 12) * 10
    const far = Math.hypot(px, py)
    if (kind === 'ball') return far < 46 ? (py > 22 ? '#b83626' : color.sauce) : '#a9ccd3'
    if (far > 51) return '#a9ccd3'
    if (far > 42) return '#cf8f42'
    if (salami.some(([cx, cy]) => Math.hypot(px - cx, py - cy) < 9.5)) return '#c2301f'
    return far > 37 ? '#e2673a' : color.cheese
  })
}

/** A box that guesses numbers. It stands on `y`. */
export function GuessBox({ x, y, time, text, title, tone = '#4b6cb0', busy = false, size = 1, opacity = 1 }: {
  x: number; y: number; time: number; text: string; title?: string; tone?: string; busy?: boolean; size?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <ellipse rx={76} ry={8} fill="url(#ground)" />
      <path d="M-14-128V-146" stroke="#7f959b" strokeWidth={5} />
      <circle cy={-151} r={8} fill={color.cheese} opacity={busy ? 0.6 + 0.4 * Math.sin(time * 12) : 0.8} transform="translate(-14 0)" />
      <rect x={-72} y={-130} width={144} height={128} rx={15} fill={tone} />
      <path d="M-60-121H40" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.35} />
      <rect x={-58} y={-108} width={116} height={54} rx={8} fill="#1c3b36" />
      <text y={-71} fontSize={29} fontWeight={750} textAnchor="middle" fill="#8ff0d0">{text}</text>
      {title
        ? <text y={-22} fontSize={23} fontWeight={700} textAnchor="middle" fill="#fff">{title}</text>
        : [-34, 0, 34].map((cx, i) => <circle key={cx} cx={cx} cy={-29} r={9} fill={i === 1 ? color.cheese : '#fff'} opacity={busy ? 0.4 + 0.6 * Math.max(0, Math.sin(time * 9 - i)) : 0.75} />)}
    </g>
  )
}

/** The new school. `x` is its middle, `y` the pavement. */
export function School({ x, y, text, time, rise = 1 }: { x: number; y: number; text: string; time: number; rise?: number }) {
  const width = Math.max(150, textWidth(text, 24) + 34)
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${rise})`}>
      <path d="M0-228V-190" stroke={color.woodDark} strokeWidth={5} />
      <path d={`M2-227Q18 ${-233 + Math.sin(time * 5) * 4} 40-225V-205Q18 ${-213 + Math.sin(time * 5) * 4} 2-207Z`} fill={color.sauce} />
      <rect x={-136} y={-128} width={272} height={128} fill="#e9b65b" />
      <path d="M-146-128H146L128-146H-128Z" fill="#9c4a36" />
      <rect x={-64} y={-156} width={128} height={156} fill="#f2c876" />
      <path d="M-76-154L0-198L76-154Z" fill="#9c4a36" />
      <circle cy={-164} r={13} fill="#fffdf6" stroke={color.ink} strokeWidth={3} />
      <path d={`M0-164V-172M0-164L${Math.sin(time * 0.8) * 7} ${-164 - Math.cos(time * 0.8) * 7}`} stroke={color.ink} strokeWidth={2.5} strokeLinecap="round" />
      {[-112, -84, 60, 88].map((wx) => [-108, -56].map((wy) => (
        <g key={`${wx}${wy}`}>
          <rect x={wx} y={wy} width={24} height={34} rx={2} fill="#bfe0ea" stroke="#fff" strokeWidth={3} />
          <path d={`M${wx + 12} ${wy}V${wy + 34}`} stroke="#fff" strokeWidth={2.5} />
        </g>
      )))}
      <rect x={-28} y={-62} width={56} height={62} fill={color.counterDark} />
      <path d="M0-62V0" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
      <rect x={-width / 2} y={-114} width={width} height={36} rx={5} fill={color.ink} />
      <text y={-88} fontSize={24} fontWeight={750} textAnchor="middle" fill="#fff">{text}</text>
    </g>
  )
}

/** A tub of dough. `full` goes from 0 to 1. */
export function DoughTub({ x, y, full, time, width = 150 }: { x: number; y: number; full: number; time: number; width?: number }) {
  const r = width / 2
  const top = -8 - full * 66
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={r} ry={8} fill="url(#ground)" />
      <path d={`M${-r}-74H${r}L${r - 12}-6Q${r - 14} 0 ${r - 22} 0H${-r + 22}Q${-r + 14} 0 ${-r + 12}-6Z`} fill="#dbe6e7" opacity={0.75} />
      {full > 0.02 && (
        <path d={`M${-r + 8} ${top + 12}Q${-r * 0.5} ${top - 14 - Math.sin(time * 2) * 2} 0 ${top - 5}T${r - 8} ${top + 12}L${r - 17}-7Q${r - 19}-4 ${r - 24}-4H${-r + 24}Q${-r + 19}-4 ${-r + 17}-7Z`} fill={color.dough} stroke="#d9b577" strokeWidth={2.5} />
      )}
      <path d={`M${-r}-74H${r}L${r - 12}-6Q${r - 14} 0 ${r - 22} 0H${-r + 22}Q${-r + 14} 0 ${-r + 12}-6Z`} fill="none" stroke="#7f959b" strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${-r + 16}-62L${-r + 24}-16`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
    </g>
  )
}

/** A kitchen scale with a display. A broken one has a crack and hangs to one side. */
export function KitchenScale({ x, y, text, broken = 0, children }: { x: number; y: number; text: string; broken?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={78} ry={8} fill="url(#ground)" />
      <path d="M-46-62H46L64 0H-64Z" fill="#4f7f86" />
      <rect x={-42} y={-48} width={84} height={34} rx={6} fill={color.ink} />
      <text y={-22} fontSize={25} fontWeight={750} textAnchor="middle" fill={broken > 0.5 ? '#ff8f70' : '#8ff0d0'}>{text}</text>
      {broken > 0 && <path d="M30-62L20-50L31-40L22-26L36-12L30 0" stroke="#fff" strokeWidth={3.5} fill="none" opacity={broken} strokeLinejoin="round" />}
      <g transform={`rotate(${broken * -9} 0 -66)`}>
        <rect x={-7} y={-74} width={14} height={14} fill="#7f959b" />
        <path d="M-74-84H74L62-72H-62Z" fill="#dbe6e7" stroke="#7f959b" strokeWidth={2.5} strokeLinejoin="round" />
        <g transform="translate(0 -84)">{children}</g>
      </g>
      {broken > 0 && <path d="M-58-70q-9 5-4 12t-6 12" stroke="#c98a1a" strokeWidth={4} fill="none" strokeLinecap="round" opacity={broken} />}
    </g>
  )
}

/** Rain in front of everything in the shop. */
export function Rain({ time, opacity = 1 }: { time: number; opacity?: number }) {
  if (opacity <= 0) return null
  let d = ''
  for (let i = 0; i < 90; i++) {
    const y = (i * 67 + time * 520) % (STAGE.shop + 40) - 30
    const x = (i * 131 + 40 - y * 0.18) % (STAGE.width + 40)
    if (y < STAGE.shop - 16) d += `M${x.toFixed(1)} ${y.toFixed(1)}l-3 16`
  }
  return <path d={d} stroke="#dff1fb" strokeWidth={3} strokeLinecap="round" opacity={opacity * 0.9} fill="none" />
}

/** A big window with the street behind it. Children stand on the pavement at `y` = 0, with x from 0 to `width`. */
export function StreetWindow({ x, y, width, height, grey = 0, children }: { x: number; y: number; width: number; height: number; grey?: number; children?: ReactNode }) {
  const id = useId()
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}><rect width={width} height={height} /></clipPath>
      <rect x={-10} y={-10} width={width + 20} height={height + 20} rx={6} fill={color.woodDark} />
      <g clipPath={`url(#${id})`}>
        <rect width={width} height={height} fill="url(#day)" />
        <circle cx={width - 34} cy={32} r={17} fill="#fff3c4" />
        <path d={`M0 ${height - 18}V${height - 62}H34V${height - 84}H72V${height - 50}H${width - 70}V${height - 92}H${width - 28}V${height - 58}H${width}V${height - 18}Z`} fill="#a9ccd3" />
        <rect width={width} height={height} fill="#5d7378" opacity={grey * 0.55} />
        <rect y={height - 20} width={width} height={20} fill="#b9b2a3" />
        <rect y={height - 20} width={width} height={4} fill="#d8d2c4" />
        <g transform={`translate(0 ${height - 10})`}>{children}</g>
        <path d={`M20 0H70L10 ${height}H-40Z`} fill="#fff" opacity={0.12} />
      </g>
      <rect x={-18} y={height + 6} width={width + 36} height={11} rx={3} fill={color.wood} />
    </g>
  )
}

/** A T-shirt on a hanger. `x`, `y` is the hook. */
export function TShirt({ x, y, tone, opacity = 1 }: { x: number; y: number; tone: string; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d="M0 0V8L-22 22M0 8L22 22" stroke="#7f959b" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M-12 14L-40 30L-31 50L-22 45V96H22V45L31 50L40 30L12 14Q0 26-12 14Z" fill={tone} />
      <path d="M0 52L4 61L14 62L7 69L9 79L0 74L-9 79L-7 69L-14 62L-4 61Z" fill="#fff" opacity={0.85} />
    </g>
  )
}
