import type { ReactNode } from 'react'
import { clamp, mix } from '../engine/timeline'
import { STAGE } from './Kitchen'
import { fitSize } from './measure'
import { color } from './palette'

/** Things for the Swift episodes: boxes that may be empty, menus on paper, a cellar with a light, a street at night. */

/**
 * A flat pizza box, seen like the pizzas. `x`, `y` is the middle of its bottom. `open` lifts the lid from 0 to 1.
 * Children lie in the open box, around the middle of its floor.
 */
export function PizzaBox({ x, y, width = 124, open = 0, sign, tone = color.ink, opacity = 1, children }: {
  x: number; y: number; width?: number; open?: number; sign?: string; tone?: string; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const r = width / 2
  const front = width * 0.17
  const deep = width * 0.34
  const hinge = -front - deep
  const lid = mix(-front, hinge - width * 0.5, open)
  const lifted = lid < hinge
  const top = `M${-r * 0.84} ${hinge}H${r * 0.84}L${r} ${lid}H${-r}Z`
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse rx={r * 1.06} ry={6} fill="url(#ground)" />
      {lifted && <path d={top} fill="#ead0a2" stroke="#b98d52" strokeWidth={2} strokeLinejoin="round" />}
      <path d={`M${-r * 0.84} ${hinge}H${r * 0.84}L${r} ${-front}H${-r}Z`} fill={open > 0.02 ? '#c39556' : '#e3b777'} />
      <path d={`M${-r * 0.76} ${hinge + 3}H${r * 0.76}L${r * 0.9} ${-front - 2}H${-r * 0.9}Z`} fill="#f3e3c0" />
      {open > 0.35 && <g transform={`translate(0 ${-front - deep * 0.5})`}>{children}</g>}
      {!lifted && <path d={top} fill="#e3b777" stroke="#b98d52" strokeWidth={2} strokeLinejoin="round" />}
      <rect x={-r} y={-front} width={width} height={front} rx={3} fill="#d09f5e" />
      <path d={`M${-r + 6} ${-front + 5}H${r - 6}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />
      {sign && (
        <g transform={`translate(0 ${lifted ? mix(hinge, lid, 0.52) : mix(lid, hinge, 0.5)})`} opacity={clamp(Math.abs(open - 0.45) * 8)}>
          <circle r={width * 0.15} fill={tone} stroke="#fff" strokeWidth={2.5} />
          <text y={width * 0.088} fontSize={width * 0.25} fontWeight={800} textAnchor="middle" fill="#fff">{sign}</text>
        </g>
      )}
    </g>
  )
}

/** A box that is open at the top, with a big label. Its children stand inside, their bottom at 0, and stick out. */
export function LabelBox({ x, y, width = 130, height = 74, label, tone = '#d6a566', lid = 0, lidTone = '#e9c48d', opacity = 1, glow = 0, children }: {
  x: number; y: number; width?: number; height?: number; label?: string; tone?: string
  /** 0 = no lid, 1 = closed. */
  lid?: number; lidTone?: string; opacity?: number; glow?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const r = width / 2
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse rx={r * 1.12} ry={7} fill="url(#ground)" />
      <path d={`M${-r} ${-height}L${-r + 9} ${-height - 13}H${r - 9}L${r} ${-height}Z`} fill="#8a6230" />
      <g transform="translate(0 -12)">{children}</g>
      <rect x={-r} y={-height} width={width} height={height} rx={4} fill={tone} />
      <rect x={-r} y={-height} width={width} height={7} rx={3} fill="#fff" opacity={0.28} />
      {glow > 0 && <rect x={-r - 5} y={-height - 5} width={width + 10} height={height + 10} rx={8} fill="none" stroke={color.cheese} strokeWidth={5} opacity={glow} />}
      <rect x={-r + 10} y={-height * 0.72} width={width - 20} height={height * 0.52} rx={5} fill="#fffdf6" stroke={label ? 'none' : color.inkSoft} strokeWidth={2.5} strokeDasharray={label ? undefined : '6 5'} />
      {label && <text y={-height * 0.46 + 8} fontSize={fitSize(label, 24, width - 28)} fontWeight={750} textAnchor="middle" fill={color.ink}>{label}</text>}
      {lid > 0 && <rect x={-r - 5} y={-height - 13 - (1 - lid) * 60} width={width + 10} height={17} rx={5} fill={lidTone} stroke="#0d231e" strokeOpacity={0.25} strokeWidth={2} opacity={clamp(lid * 2)} />}
    </g>
  )
}

/** A loaf of bread. `y` is the surface it lies on. */
export function Bread({ x, y, size = 1, opacity = 1 }: { x: number; y: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d="M-46-8Q-50-36-24-38H24Q50-36 46-8Q46 0 36 0H-36Q-46 0-46-8Z" fill="#c9803a" />
      <path d="M-42-14Q-42-33-22-34H24Q42-32 42-16Q0-26-42-14Z" fill="#e6ab63" />
      <path d="M-22-34L-14-20M-2-35L6-21M18-35L26-21" stroke="#fbe6bd" strokeWidth={6} strokeLinecap="round" />
    </g>
  )
}

/** A cake with a cherry. */
export function Cake({ x, y, size = 1, opacity = 1 }: { x: number; y: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <rect x={-34} y={-40} width={68} height={40} rx={6} fill="#a8643c" />
      <path d="M-34-18H34" stroke="#fff3df" strokeWidth={6} />
      <path d="M-37-44Q-37-52-28-52H28Q37-52 37-44V-36Q30-26 24-36Q16-24 9-35Q0-24-8-35Q-16-26-23-36Q-31-26-37-37Z" fill="#fff3df" />
      <circle cy={-58} r={8} fill={color.sauce} />
      <circle cx={-2.5} cy={-60.5} r={2.4} fill="#fff" opacity={0.6} />
    </g>
  )
}

/** A bar of soap with bubbles. */
export function Soap({ x, y, size = 1, opacity = 1 }: { x: number; y: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <rect x={-34} y={-32} width={68} height={32} rx={13} fill="#5f97c9" />
      <rect x={-34} y={-34} width={68} height={26} rx={12} fill="#9cc8ec" />
      <rect x={-20} y={-28} width={40} height={14} rx={7} fill="none" stroke="#fff" strokeWidth={3} />
      <g fill="#fff" stroke="#8dbde0" strokeWidth={2}>
        <circle cx={-24} cy={-42} r={8} />
        <circle cx={-8} cy={-47} r={5} />
        <circle cx={28} cy={-41} r={6} />
      </g>
    </g>
  )
}

/** A glass of lemonade. `full` goes from 0 to 1. */
export function Lemonade({ x, y, full = 1, size = 1, opacity = 1 }: { x: number; y: number; full?: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const top = mix(-4, -46, full)
  const half = mix(13, 18, full)
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d="M-20-56H20L14 0H-14Z" fill="#f4fbfa" opacity={0.85} />
      {full > 0.02 && <path d={`M${-half} ${top}H${half}L13-3H-13Z`} fill="#f7d64a" />}
      <path d="M8-50L16-78" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" />
      <path d="M-20-56H20L14 0H-14Z" fill="none" stroke="#8fb0ae" strokeWidth={2.5} strokeLinejoin="round" />
      {full > 0.6 && <g transform="translate(-19 -56)"><circle r={11} fill="#f2b632" /><circle r={8} fill="#fff2a8" /><path d="M-7 0H7M0-7V7" stroke="#f2b632" strokeWidth={2} /></g>}
    </g>
  )
}

/** A lemon press that works alone. The glass stands under its tap. */
export function Press({ x, y, time, busy = false }: { x: number; y: number; time: number; busy?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={48} ry={6} fill="url(#ground)" />
      <rect x={-44} y={-10} width={88} height={10} rx={4} fill="#5d7378" />
      <rect x={18} y={-104} width={24} height={96} rx={5} fill="#8aa0a4" />
      <path d="M-34-122H40L32-84H-26Z" fill="#dfe8ea" stroke="#9db0b3" strokeWidth={2} />
      {[-16, 4, 22].map((lx, i) => <ellipse key={lx} cx={lx} cy={-124 + (busy ? Math.sin(time * 9 + i * 2) * 2.5 : 0)} rx={13} ry={10} fill="#f7d64a" stroke="#d9a916" strokeWidth={2} />)}
      <path d="M-10-84V-72" stroke="#5d7378" strokeWidth={9} strokeLinecap="round" />
      {busy && <path d="M-10-68V-14" stroke="#f7d64a" strokeWidth={5} strokeLinecap="round" />}
    </g>
  )
}

/** A serving tray. */
export function Tray({ x, y, width = 170, children }: { x: number; y: number; width?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={1} rx={width / 2 + 4} ry={8} fill="#0d231e" opacity={0.2} />
      <path d={`M${-width / 2}-9H${width / 2}L${width / 2 - 10} 0H${-width / 2 + 10}Z`} fill="#5d7378" />
      <rect x={-width / 2 - 5} y={-12} width={width + 10} height={6} rx={3} fill="#a9bcc1" />
      <g transform="translate(0 -11)">{children}</g>
    </g>
  )
}

/** A list of pizzas on paper. `crossed[i]` draws a line through line i, from 0 to 1. `x`, `y` is its top middle. */
export function MenuSheet({ x, y, lines, crossed = [], width = 104, tone = color.sauce, size = 21, turn = 0, opacity = 1 }: {
  x: number; y: number; lines: readonly string[]; crossed?: readonly number[]; width?: number; tone?: string; size?: number; turn?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const step = size * 1.32
  const height = 16 + lines.length * step + 6
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      <rect x={-width / 2 + 3} y={4} width={width} height={height} rx={5} fill="#0d231e" opacity={0.17} />
      <rect x={-width / 2} width={width} height={height} rx={5} fill="#fffdf6" stroke="#e6d9bb" strokeWidth={1.5} />
      <rect x={-width / 2} width={width} height={9} rx={4} fill={tone} />
      {lines.map((line, i) => (
        <g key={line} transform={`translate(0 ${14 + (i + 0.5) * step})`}>
          <text y={size * 0.35} fontSize={fitSize(line, size, width - 14)} fontWeight={650} textAnchor="middle" fill={(crossed[i] ?? 0) > 0.6 ? color.inkSoft : color.ink}>{line}</text>
          <Strike width={width - 16} amount={crossed[i] ?? 0} />
        </g>
      ))}
    </g>
  )
}

/** A thick red line through a word, drawn from left to right around 0, 0. */
export function Strike({ width, amount }: { width: number; amount: number }) {
  if (amount <= 0) return null
  return <path d={`M${-width / 2} 3L${-width / 2 + width * amount} ${3 - 6 * amount}`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" />
}

/** A lamp that hangs from the ceiling. `on` lights it and its cone, from 0 to 1. */
export function CellarLamp({ x, y = 84, on = 1 }: { x: number; y?: number; on?: number }) {
  return (
    <g>
      <path d={`M${x} 0V${y - 26}`} stroke={color.ink} strokeWidth={4} />
      {on > 0 && <path d={`M${x - 40} ${y}L${x - 250} 346H${x + 250}L${x + 40} ${y}Z`} fill="#ffe7a8" opacity={on * 0.3} />}
      {on > 0 && <circle cx={x} cy={y + 6} r={62} fill="url(#lamp)" opacity={on} />}
      <circle cx={x} cy={y + 3} r={14} fill={on > 0.5 ? '#fff2b8' : '#8d9a96'} stroke={on > 0.5 ? '#f2b632' : '#5d6b67'} strokeWidth={3} />
      <path d={`M${x - 42} ${y}Q${x - 38} ${y - 30} ${x} ${y - 32}T${x + 42} ${y}Z`} fill={color.sauce} />
    </g>
  )
}

/** A room under the shop, with a brick wall and a stone floor. */
export function Cellar({ children }: { children?: ReactNode }) {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#a9705c" />
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#bricks)" />
      <rect width={STAGE.width} height={20} fill={color.woodDark} />
      <rect y={318} width={STAGE.width} height={50} fill="#8f9a94" />
      <path d="M0 318H960M0 342H960M90 318L70 342M260 318L246 342M430 318L424 342M600 318L602 342M770 318L780 342M930 318L948 342M160 342L136 368M350 342L338 368M540 342L540 368M730 342L742 368M880 342L904 368" stroke="#6f7b75" strokeWidth={2.5} />
      {children}
    </g>
  )
}

/** A door with a frame. `x` is its middle. `open` swings it from 0 to 1. A sign can hang on it. */
export function Door({ x, y = 346, open = 0, sign, signTone = color.sauce, light = '#fff0c9' }: { x: number; y?: number; open?: number; sign?: string; signTone?: string; light?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-62} y={-214} width={124} height={214} rx={4} fill={color.woodDark} />
      <rect x={-50} y={-202} width={100} height={202} fill={light} />
      <g transform={`translate(50 0) scale(${1 - open * 0.8} 1)`}>
        <rect x={-100} y={-202} width={100} height={202} fill="url(#wood)" />
        <rect x={-86} y={-188} width={72} height={76} rx={4} fill="none" stroke={color.woodDark} strokeWidth={4} />
        <rect x={-86} y={-92} width={72} height={78} rx={4} fill="none" stroke={color.woodDark} strokeWidth={4} />
        <circle cx={-88} cy={-101} r={6} fill={color.cheese} />
      </g>
      {sign && (
        <g transform="translate(0 -146)">
          <path d="M-24-16L0-34L24-16" stroke={color.ink} strokeWidth={3} fill="none" />
          <rect x={-46} y={-18} width={92} height={38} rx={6} fill={signTone} stroke="#fff" strokeWidth={2.5} />
          <text y={8} fontSize={fitSize(sign, 23, 82)} fontWeight={750} textAnchor="middle" fill="#fff">{sign}</text>
        </g>
      )}
    </g>
  )
}

/** A counter with one big number that flips. `x`, `y` is its middle. */
export function CountPanel({ x, y, value, size = 1, flash = 0 }: { x: number; y: number; value: number; size?: number; flash?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x={-38} y={-42} width={76} height={84} rx={9} fill={color.ink} />
      <rect x={-30} y={-34} width={60} height={68} rx={5} fill={value === 0 ? '#ffd9cf' : '#fffdf6'} />
      <text y={19} fontSize={54} fontWeight={750} textAnchor="middle" fill={value === 0 ? color.sauce : color.ink}>{value}</text>
      <path d="M-30 0H30" stroke={color.ink} strokeOpacity={0.3} strokeWidth={2} />
      {flash > 0 && <rect x={-44} y={-48} width={88} height={96} rx={13} fill="none" stroke={color.cheese} strokeWidth={6} opacity={flash} />}
    </g>
  )
}

/** The street in front of the closed shop, late in the evening. People stand at y = 356. */
export function NightStreet({ sign, children }: { sign: string; children?: ReactNode }) {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#night)" />
      <g fill="#fff">
        {[[40, 40], [120, 86], [210, 34], [300, 70], [390, 30], [470, 92], [540, 44], [250, 120]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.9} />)}
      </g>
      <circle cx={438} cy={62} r={21} fill="#ffeec2" />
      <circle cx={429} cy={56} r={19} fill="#263a68" />
      <path d="M0 346V214H40V188H96V346ZM214 346V226H262V200H330V240H392V210H460V252H520V346Z" fill="#1c2848" />
      <g fill="#ffcf70">
        {[[226, 240], [274, 216], [300, 216], [350, 254], [406, 226], [432, 250], [482, 268]].map(([x, y]) => <rect key={`${x}`} x={x} y={y} width={9} height={12} />)}
      </g>
      {/* A small house: this is home. */}
      <g transform="translate(94 346)">
        <path d="M-66 0V-88L0-138L66-88V0Z" fill="#6b4a52" />
        <path d="M-78-82L0-142L78-82" stroke="#432c3a" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x={-46} y={-66} width={34} height={32} rx={3} fill="#ffd98a" />
        <path d="M-29-66V-34M-46-50H-12" stroke="#432c3a" strokeWidth={3} />
        <rect x={10} y={-66} width={36} height={66} rx={3} fill="#432c3a" />
        <circle cx={18} cy={-32} r={3} fill={color.cheese} />
      </g>
      {/* The shop. */}
      <rect x={660} width={300} height={348} fill="url(#brick)" />
      <rect x={660} width={300} height={348} fill="url(#bricks)" />
      <rect x={660} width={300} height={348} fill="#14203c" opacity={0.45} />
      <g transform="translate(730 346) scale(0.92)"><Door x={0} y={0} sign={sign} light="#3a2a20" /></g>
      <rect x={810} y={132} width={134} height={126} rx={4} fill={color.counterDark} />
      <rect x={820} y={142} width={114} height={106} fill="#22304f" />
      <path d="M838 142L820 190V226L856 142Z" fill="#fff" opacity={0.12} />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${660 + i * 43} 74H${703 + i * 43}V108a21.5 11 0 0 1-43 0Z`} fill={i % 2 ? '#c9c4d6' : '#8c3340'} />)}
      <rect x={656} y={68} width={304} height={9} fill={color.counterDark} />
      <rect y={346} width={STAGE.width} height={22} fill="#6d7a90" />
      <path d="M0 346H960M150 346L136 368M310 346L296 368M470 346L456 368M630 346L616 368M790 346L776 368" stroke="#536079" strokeWidth={2} />
      {/* The street lamp. */}
      <path d="M590 346V96Q590 74 568 74" stroke="#101a30" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M548 78L380 352H640L584 78Z" fill="#ffe7a8" opacity={0.16} />
      <path d="M546 80Q548 60 566 60T586 80Z" fill="#101a30" />
      <ellipse cx={566} cy={81} rx={17} ry={5} fill="#fff2b8" />
      {children}
    </g>
  )
}

/** A rope around somebody's waist. `x`, `y` are their feet. */
export function RopeLoop({ x, y, tone, up = 58, opacity = 1 }: { x: number; y: number; tone: string; up?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return <path d={`M${x - 30} ${y - up}Q${x} ${y - up + 15} ${x + 30} ${y - up}`} stroke={tone} strokeWidth={7} strokeLinecap="round" fill="none" opacity={opacity} />
}

/** A blue drawing of a box. `drawn` goes from 0 to 1, the label stays empty until it has a text. */
export function Blueprint({ x, y, width = 230, height = 150, drawn = 1, label, tone = '#2f5f9e' }: {
  x: number; y: number; width?: number; height?: number; drawn?: number; label?: string; tone?: string
}) {
  const pen = { stroke: '#dfeeff', strokeWidth: 4, fill: 'none', strokeLinejoin: 'round', strokeLinecap: 'round', pathLength: 1, strokeDasharray: `${drawn} 2` } as const
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-width / 2 + 4} y={5} width={width} height={height} rx={5} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} width={width} height={height} rx={5} fill={tone} />
      <path d={Array.from({ length: Math.floor(width / 24) }, (_, i) => `M${-width / 2 + 12 + i * 24} 0V${height}`).join('') + Array.from({ length: Math.floor(height / 24) }, (_, i) => `M${-width / 2} ${12 + i * 24}H${width / 2}`).join('')} stroke="#fff" strokeOpacity={0.13} strokeWidth={1.5} />
      {[[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([sx, sy]) => <circle key={`${sx}${sy}`} cx={sx! * (width / 2 - 8)} cy={8 + sy! * (height - 16)} r={4} fill={color.cheese} />)}
      <path d={`M-72 48L-58 26H58L72 48V${height - 22}H-72ZM-72 48H72`} {...pen} />
      {drawn > 0.7 && (
        <g opacity={clamp((drawn - 0.7) * 4)}>
          <rect x={-56} y={64} width={112} height={42} rx={5} fill={label ? '#fffdf6' : 'none'} stroke={color.cheese} strokeWidth={3.5} strokeDasharray={label ? undefined : '7 6'} />
          {label && <text y={94} fontSize={fitSize(label, 26, 100)} fontWeight={750} textAnchor="middle" fill={color.ink}>{label}</text>}
        </g>
      )}
    </g>
  )
}

/** The till behind glass, with a gap at the bottom to pass money through. `x` is its middle. Children stand inside. */
export function GlassBooth({ x, width = 250, children }: { x: number; width?: number; children?: ReactNode }) {
  const r = width / 2
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={-r} y={56} width={width} height={206} fill="#fff0c9" />
      <ellipse cy={90} rx={r} ry={110} fill="url(#lamp)" />
      {children}
      <rect x={-r} y={56} width={width} height={164} fill="#bfe3ea" opacity={0.22} />
      <path d={`M${-r + 34} 60H${-r + 70}L${-r + 14} 214V120Z`} fill="#fff" opacity={0.4} />
      <path d={`M${-r} 262V56H${r}V262M${-r} 222H${r}`} stroke={color.woodDark} strokeWidth={10} strokeLinejoin="round" fill="none" />
      <rect x={-r - 12} y={36} width={width + 24} height={22} rx={5} fill={color.counterDark} />
    </g>
  )
}

/** A card with the number of a table, on a short pole. `y` is the surface it stands on. */
export function TableSign({ x, y, text, tone = color.sauce, flip = 0 }: { x: number; y: number; text: string; tone?: string; flip?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={17} ry={4} fill="#5d7378" />
      <path d="M0 0V-26" stroke="#5d7378" strokeWidth={5} />
      <g transform={`translate(0 -46) scale(${Math.max(0.05, Math.abs(Math.cos(flip * Math.PI)))} 1)`}>
        <rect x={-24} y={-24} width={48} height={46} rx={7} fill={tone} stroke="#fff" strokeWidth={3} />
        <text y={11} fontSize={33} fontWeight={750} textAnchor="middle" fill="#fff">{text}</text>
      </g>
    </g>
  )
}

/** A thick book of pages, seen from the front. `y` is the surface it lies on. `fresh` marks a page that has been changed. */
export function PageStack({ x, y, tone, fresh = 0, opacity = 1, width = 110 }: { x: number; y: number; tone: string; fresh?: number; opacity?: number; width?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={-width / 2 + (i % 2) * 3} y={-8 - i * 8} width={width - 3} height={7} rx={2} fill={i === 4 && fresh > 0 ? color.sauce : '#fffdf6'} stroke="#cdbf98" strokeWidth={1.5} />
      ))}
      <rect x={-width / 2 - 3} y={-66} width={width + 6} height={10} rx={4} fill={tone} />
    </g>
  )
}
