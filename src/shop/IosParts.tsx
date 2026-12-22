import type { ReactNode } from 'react'
import { Drawer } from './Drawers'
import { STAGE } from './Kitchen'
import { TopPizza } from './Lessons'
import { fitSize } from './measure'
import { color } from './palette'
import { Person, type Arms } from './People'

/**
 * The building around the shop, for the iOS episodes. The building is the phone, our shop is
 * one app in it, and the caretaker who looks after the building is iOS itself.
 */

const CARETAKER = 5

/** The caretaker of the building: a cap, a badge and a ring of keys. `y` is where the feet stand. */
export function Caretaker({ x, y = 360, time, mood = 0.6, facing = 1, arms = 'down', walking = false, opacity = 1 }: {
  x: number; y?: number; time: number; mood?: number; facing?: number; arms?: Arms; walking?: boolean; opacity?: number
}) {
  if (opacity <= 0) return null
  // The cap moves with the head, so it uses the same step as Person.
  const bob = walking ? Math.abs(Math.sin(time * 11 + CARETAKER)) * -3 : Math.sin(time * 2.2 + CARETAKER * 2)
  return (
    <g opacity={opacity}>
      <Person x={x} y={y} look={CARETAKER} time={time} mood={mood} facing={facing} arms={arms} walking={walking} />
      <g transform={`translate(${x} ${y + bob})`}>
        <g transform={`translate(0 -142) scale(${facing < 0 ? -1 : 1} 1)`}>
          <path d="M-27-13V-22Q-34-42 0-43T27-22V-13Z" fill="#2c3f5c" />
          <path d="M-27-19H27V-11H-27Z" fill="#1b2a40" />
          <path d="M4-12H28Q41-11 42-5Q24-10 4-7Z" fill="#1b2a40" />
          <circle cx={8} cy={-28} r={6.5} fill={color.cheese} />
        </g>
        <g stroke="#f2b632" strokeWidth={3} fill="none" strokeLinecap="round">
          <circle cx={-17} cy={-44} r={6} />
          <path d="M-19-38L-22-26M-15-38L-13-27M-22-28H-18M-13-29H-9" />
        </g>
      </g>
    </g>
  )
}

/** A small key that points down. `x`, `y` is the middle of its ring. */
export function KeyShape({ x, y, size = 1, turn = 0, tone = '#e0a526', opacity = 1 }: { x: number; y: number; size?: number; turn?: number; tone?: string; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 10V44M0 32H11M0 43H14" stroke="#8a5a00" strokeWidth={9} />
      <circle r={11} stroke="#8a5a00" strokeWidth={9} />
      <path d="M0 10V44M0 32H11M0 43H14" stroke={tone} strokeWidth={5.5} />
      <circle r={11} stroke={tone} strokeWidth={5.5} />
    </g>
  )
}

/** A brick wall with a pavement, for the outside of the building. */
export function StreetWall({ children }: { children?: ReactNode }) {
  return (
    <g>
      <rect width={STAGE.width} height={350} fill="url(#brick)" />
      <rect width={STAGE.width} height={350} fill="url(#bricks)" />
      {children}
      <rect y={346} width={STAGE.width} height={22} fill="#b9c5c2" />
      <path d="M0 346H960M90 346L76 368M230 346L216 368M370 346L356 368M510 346L496 368M650 346L636 368M790 346L776 368M930 346L916 368" stroke="#94a5a1" strokeWidth={2} />
    </g>
  )
}

/** A big glass window with a stone sill. Children use the coordinates of the scene. */
export function BigWindow({ x, y, width, height, children }: { x: number; y: number; width: number; height: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x - 16} y={y - 16} width={width + 32} height={height + 32} rx={5} fill="url(#front)" />
      <rect x={x} y={y} width={width} height={height} fill="#fff4d8" />
      <svg x={x} y={y} width={width} height={height}><ellipse cx={width / 2} cy={20} rx={width / 2} ry={height * 0.75} fill="url(#lamp)" /></svg>
      {children}
      <path d={`M${x + 24} ${y}h46l-70 ${height * 0.8}v${-height * 0.55}Z`} fill="#fff" opacity={0.25} />
      <rect x={x} y={y} width={width} height={height} fill="none" stroke={color.counterDark} strokeWidth={5} />
      <rect x={x - 24} y={y + height + 10} width={width + 48} height={14} rx={4} fill="url(#marble)" />
    </g>
  )
}

/** A stand for one pizza. `y` is the surface it stands on; the pizza lies 58 higher. */
export function CakeStand({ x, y, width = 120 }: { x: number; y: number; width?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={34} ry={6} fill="#9fb8b1" />
      <path d="M-6-2L-4-44H4L6-2Z" fill="#c9d7d2" />
      <ellipse cy={-48} rx={width / 2} ry={12} fill="#a9c4bc" />
      <ellipse cy={-52} rx={width / 2} ry={12} fill="#f4f8f7" />
    </g>
  )
}

/** A sign with a dark face. `x` is its middle, `y` its top. */
export function Sign({ x, y, text, width = 220, height = 48, size = 28, fill = color.ink, ink = color.cheese, opacity = 1 }: {
  x: number; y: number; text: string; width?: number; height?: number; size?: number; fill?: string; ink?: string; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2 + 3} y={4} width={width} height={height} rx={7} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} width={width} height={height} rx={7} fill={fill} />
      <text y={height / 2 + size * 0.35} fontSize={fitSize(text, size, width - 20)} fontWeight={750} textAnchor="middle" fill={ink}>{text}</text>
    </g>
  )
}

/** A small speaker on the wall: the caretaker talks through it. `on` goes from 0 to 1. */
export function Speaker({ x, y, time, on = 0 }: { x: number; y: number; time: number; on?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-20} y={-24} width={40} height={50} rx={7} fill="#2c3f5c" />
      <circle cy={-4} r={13} fill="#1b2a40" />
      {[0, 1, 2].map((i) => <path key={i} d={`M-8 ${-9 + i * 5}H8`} stroke="#9fb1cc" strokeWidth={2.5} strokeLinecap="round" />)}
      <circle cy={18} r={4} fill={on > 0.5 && Math.sin(time * 12) > 0 ? color.cheese : '#6f86a8'} />
    </g>
  )
}

/** A number on the wall. With buttons it can change the number, without them it only shows it. `x` is the middle, `y` the top. */
export function NumberPanel({ x, y, value, title, width = 150, buttons = false, press, tone = color.counter, glow = 0, opacity = 1 }: {
  x: number; y: number; value?: string; title?: string; width?: number; buttons?: boolean
  /** The button that is down at this moment. */
  press?: '+' | '−'
  tone?: string; glow?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const top = title ? 34 : 12
  const height = top + 72 + (buttons ? 62 : 0)
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {glow > 0 && <rect x={-width / 2 - 8} y={-8} width={width + 16} height={height + 16} rx={16} fill={color.cheese} opacity={glow} />}
      <rect x={-width / 2 + 3} y={5} width={width} height={height} rx={10} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} width={width} height={height} rx={10} fill={tone} />
      {title && <text y={25} fontSize={fitSize(title, 21, width - 14)} fontWeight={700} textAnchor="middle" fill="#fff">{title}</text>}
      <rect x={-width / 2 + 11} y={top} width={width - 22} height={60} rx={6} fill="#fffdf6" />
      {value !== undefined && <text y={top + 48} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.ink}>{value}</text>}
      {buttons && (['+', '−'] as const).map((sign, i) => (
        <g key={sign} transform={`translate(${(i ? 1 : -1) * width * 0.23} ${top + 96 + (press === sign ? 3 : 0)})`}>
          <circle cy={press === sign ? 0 : 4} r={22} fill="#0d231e" opacity={0.35} />
          <circle r={22} fill={press === sign ? '#ffb52e' : color.cheese} />
          <path d={i ? 'M-10 0H10' : 'M-10 0H10M0-10V10'} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
    </g>
  )
}

/** A bell that hangs from the ceiling. `x`, `y` is the top of the bell, `ring` goes from 0 to 1. */
export function HangingBell({ x, y, time, ring = 0, size = 1, opacity = 1 }: { x: number; y: number; time: number; ring?: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <g transform={`rotate(${Math.sin(time * 22) * 17 * ring})`}>
        <circle cy={41} r={6} fill="#a8741a" />
        <path d="M-7 4Q-7-3 0-3T7 4Q19 9 20 26L25 37H-25L-20 26Q-19 9-7 4Z" fill="#f2b632" />
        <path d="M-12 28Q-12 14-4 10" stroke="#fff0c0" strokeWidth={4} strokeLinecap="round" fill="none" />
        <rect x={-27} y={34} width={54} height={6} rx={3} fill="#c98a1a" />
      </g>
      {ring > 0 && <path d="M-34 12Q-44 24-36 38M-46 6Q-60 24-48 46M34 12Q44 24 36 38M46 6Q60 24 48 46" stroke={color.sauce} strokeWidth={4.5} strokeLinecap="round" fill="none" opacity={ring} />}
    </g>
  )
}

/** A big notebook on a stand. Every line has a picture, a word and a value. `x` is its middle. */
export function Ledger({ x, y = 100, lines, title, width = 300 }: {
  x: number; y?: number; width?: number; title: string
  lines: readonly { icon: ReactNode; text: string; value: string; glow?: number }[]
}) {
  const row = 48
  const height = 40 + lines.length * row
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={362 - y} rx={84} ry={7} fill="url(#ground)" />
      <path d={`M-9 ${height}H9V${352 - y}H-9Z`} fill={color.woodDark} />
      <rect x={-52} y={350 - y} width={104} height={11} rx={4} fill={color.woodDark} />
      <rect x={-width / 2 - 12} y={-8} width={width + 24} height={height + 18} rx={9} fill="#8f2a1d" />
      <rect x={-width / 2} width={width} height={height} rx={4} fill="#fffdf6" />
      <text y={27} fontSize={fitSize(title, 23, width - 20)} fontWeight={750} textAnchor="middle" fill={color.sauce}>{title}</text>
      {lines.map((line, i) => (
        <g key={i} transform={`translate(0 ${38 + i * row})`}>
          <path d={`M${-width / 2 + 10} 0H${width / 2 - 10}`} stroke="#d6cfb8" strokeWidth={2} />
          {(line.glow ?? 0) > 0 && <rect x={-width / 2 + 6} y={3} width={width - 12} height={row - 6} rx={6} fill={color.cheese} opacity={line.glow} />}
          <g transform={`translate(${-width / 2 + 34} ${row / 2})`}>{line.icon}</g>
          <text x={-width / 2 + 62} y={row / 2 + 8} fontSize={fitSize(line.text, 24, width * 0.47)} fontWeight={650} fill={color.ink}>{line.text}</text>
          <text x={width / 2 - 14} y={row / 2 + 9} fontSize={27} fontWeight={750} textAnchor="end" fill={color.ink}>{line.value}</text>
        </g>
      ))}
    </g>
  )
}

/** A table with two chairs on each side, seen from above. `x`, `y` is its top left corner. */
export function TableFromAbove({ x, y, width, height, tone = color.wood, bad = false, opacity = 1, children }: {
  x: number; y: number; width: number; height: number; tone?: string; bad?: boolean; opacity?: number; children?: ReactNode
}) {
  if (opacity <= 0) return null
  const chair = Math.min(44, width * 0.3)
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {[0.27, 0.73].map((part) => [-15, height + 1].map((cy) => (
        <rect key={`${part}${cy}`} x={width * part - chair / 2} y={cy} width={chair} height={14} rx={6} fill={color.woodDark} />
      )))}
      <rect x={3} y={5} width={width} height={height} rx={10} fill="#0d231e" opacity={0.22} />
      <rect width={width} height={height} rx={10} fill={tone} stroke={bad ? color.sauce : '#7d4e29'} strokeWidth={bad ? 5 : 3} strokeDasharray={bad ? '10 6' : undefined} />
      <rect x={8} y={8} width={width - 16} height={height - 16} rx={6} fill="#fff" opacity={0.14} />
      {children}
    </g>
  )
}

/** A room from above: a wooden floor between four walls. `x`, `y` is the top left corner of the floor. */
export function RoomFromAbove({ x, y, width, height, children }: { x: number; y: number; width: number; height: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x - 14} y={y - 14} width={width + 28} height={height + 28} rx={4} fill={color.counterDark} />
      <rect x={x} y={y} width={width} height={height} fill="#e8cfa2" />
      <path d={Array.from({ length: Math.floor(height / 26) }, (_, i) => `M${x} ${y + (i + 1) * 26}h${width}`).join('')} stroke="#d3b27c" strokeWidth={2} />
      {children}
    </g>
  )
}

/** A rule between two things: a yellow bar with a number of steps on it. */
export function RuleBar({ from, to, y, text, tone = color.cheese, broken = false, opacity = 1 }: {
  from: number; to: number; y: number; text?: string; tone?: string; broken?: boolean; opacity?: number
}) {
  if (opacity <= 0) return null
  const middle = (from + to) / 2
  return (
    <g opacity={opacity}>
      <path d={`M${from} ${y - 13}V${y + 13}M${to} ${y - 13}V${y + 13}M${from} ${y}H${to}`} stroke={color.ink} strokeWidth={9} strokeLinecap="round" />
      <path d={`M${from} ${y - 13}V${y + 13}M${to} ${y - 13}V${y + 13}M${from} ${y}H${to}`} stroke={broken ? color.sauce : tone} strokeWidth={5} strokeLinecap="round" strokeDasharray={broken ? '8 9' : undefined} />
      {text && (
        <g transform={`translate(${middle} ${y})`}>
          <circle r={17} fill={broken ? color.sauce : tone} stroke={color.ink} strokeWidth={2.5} />
          <text y={8} fontSize={24} fontWeight={750} textAnchor="middle" fill={broken ? '#fff' : color.ink}>{text}</text>
        </g>
      )}
    </g>
  )
}

/** A block of cheese, a grater and a heap of grated cheese. `y` is the surface, `done` goes from 0 to 1. */
export function CheeseWork({ x, y, time, done, busy = false }: { x: number; y: number; time: number; done: number; busy?: boolean }) {
  const move = busy ? Math.sin(time * 9) * 9 : 0
  const heap = 0.12 + done * 0.88
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`translate(-62 0) scale(1 ${1 - done * 0.72})`}>
        <path d="M-40 0V-44L36-62V0Z" fill="#f2b632" />
        <path d="M-40-44L36-62V-50L-40-32Z" fill="#ffe08a" />
        <circle cx={-14} cy={-18} r={7} fill="#d9930d" />
        <circle cx={14} cy={-30} r={9} fill="#d9930d" />
      </g>
      <path d={`M${20 - 56 * heap} 0Q${20 - 30 * heap} ${-52 * heap} 20 ${-62 * heap}Q${22 + 34 * heap} ${-50 * heap} ${22 + 58 * heap} 0Z`} fill={color.cheese} />
      <path d={`M${20 - 34 * heap} -6l12-9M${20 - 12 * heap} ${-26 * heap}l10 8M${22 + 12 * heap} ${-34 * heap}l-9 10M${22 + 30 * heap} -7l-10-8M20 ${-46 * heap}l7 7`} stroke="#d9930d" strokeWidth={3.5} strokeLinecap="round" />
      {done < 1 && (
        <g transform={`translate(${18 + move} ${-62 * heap - 6}) rotate(18)`}>
          <path d="M-15 0L-10-46H12L17 0Z" fill="#c9d7d2" stroke="#7f9399" strokeWidth={2.5} />
          <path d="M-7-10H-6M2-10H3M10-10H11M-5-21H-4M3-21H4M9-21H10M-4-32H-3M4-32H5" stroke="#5d7076" strokeWidth={5} strokeLinecap="round" />
          <path d="M-8-46Q1-62 10-46" stroke={color.sauce} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  )
}

/** A card for one order. `x`, `y` is the middle of its bottom. `boxes` is how many of the boxes are filled. */
export function OrderCard({ x, y, number, size = 1, turn = 0, done = false, table, glow = 0, opacity = 1 }: {
  x: number; y: number; number: number | string; size?: number; turn?: number; done?: boolean
  /** A fourth box, added later. */
  table?: string
  glow?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const width = table === undefined ? 118 : 162
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      {glow > 0 && <rect x={-width / 2 - 6} y={-62} width={width + 12} height={68} rx={10} fill={color.cheese} opacity={glow} />}
      <rect x={-width / 2} y={-56} width={width} height={56} rx={6} fill="#fffdf6" stroke={color.ink} strokeWidth={3} />
      <path d={`M${-width / 2 + 42} -56V0M${-width / 2 + 82} -56V0${table === undefined ? '' : `M${-width / 2 + 120} -56V0`}`} stroke="#cdbf98" strokeWidth={2} />
      <text x={-width / 2 + 21} y={-19} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>{number}</text>
      <g transform={`translate(${-width / 2 + 62} -28)`}>
        <TopPizza x={0} y={0} r={14} />
      </g>
      <g transform={`translate(${-width / 2 + 101} -28)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {done
          ? <path d="M-9 0L-3 7L9-7" stroke={color.leaf} strokeWidth={6} />
          : <><circle r={10} stroke={color.ink} strokeWidth={3.5} /><path d="M0-5V0L4 3" stroke={color.ink} strokeWidth={3.5} /></>}
      </g>
      {table !== undefined && <text x={width / 2 - 21} y={-19} fontSize={25} fontWeight={750} textAnchor="middle" fill="#4b6cb0">{table}</text>}
    </g>
  )
}

const LOCKER = { width: 96, height: 76 }

/** The cellar of the building: a dark stone wall and a stone floor. */
export function CellarWall({ children }: { children?: ReactNode }) {
  const joints = Array.from({ length: 7 }, (_, row) => Array.from({ length: 9 }, (_, i) => `M${i * 124 + (row % 2) * 62} ${row * 50}v50`).join('')).join('')
  return (
    <g>
      <rect width={STAGE.width} height={350} fill="#8d9aa3" />
      <path d={`${joints}M0 50H960M0 100H960M0 150H960M0 200H960M0 250H960M0 300H960`} stroke="#7c8992" strokeWidth={3} />
      <rect y={346} width={STAGE.width} height={22} fill="#5b666e" />
      <path d="M0 346H960" stroke="#48525a" strokeWidth={3} />
      {children}
    </g>
  )
}

/** The caretaker's lockers: four next to each other, three rows. Children lie in locker 6, ours, around the middle of its floor. */
export function LockerWall({ x, y, open = 0, glow = 0, children }: { x: number; y: number; open?: number; glow?: number; children?: ReactNode }) {
  const { width, height } = LOCKER
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={width * 2} cy={352 - y} rx={width * 2.1} ry={8} fill="#1b252c" opacity={0.35} />
      <path d={`M14 ${height * 3}H40V${350 - y}H14ZM${width * 4 - 40} ${height * 3}H${width * 4 - 14}V${350 - y}H${width * 4 - 40}Z`} fill="#2c3f5c" />
      <rect x={-10} y={-10} width={width * 4 + 20} height={height * 3 + 20} rx={6} fill="#2c3f5c" />
      {Array.from({ length: 12 }, (_, i) => {
        const ours = i === 5
        const door = ours ? 1 - open * 0.84 : 1
        return (
          <g key={i} transform={`translate(${(i % 4) * width + 3} ${Math.floor(i / 4) * height + 3})`}>
            {ours && open > 0 && (
              <g>
                <rect width={width - 6} height={height - 6} rx={3} fill="#141d2b" />
                <g transform={`translate(${(width - 6) / 2 + 6} ${height - 9})`}>{children}</g>
              </g>
            )}
            <g transform={`scale(${door} 1)`}>
              <rect width={width - 6} height={height - 6} rx={3} fill={ours ? color.sauce : '#6f86a8'} />
              <rect x={5} y={5} width={width - 16} height={height - 16} rx={2} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={2.5} />
              {door > 0.5 && (
                <g>
                  <text x={24} y={42} fontSize={24} fontWeight={750} textAnchor="middle" fill="#fff">{i + 1}</text>
                  {ours && <TopPizza x={51} y={34} r={11} />}
                  <circle cx={width - 24} cy={30} r={5.5} fill="#141d2b" />
                  <path d={`M${width - 24} 32V42`} stroke="#141d2b" strokeWidth={5} strokeLinecap="round" />
                </g>
              )}
            </g>
            {ours && glow > 0 && <rect x={-4} y={-4} width={width + 2} height={height + 2} rx={6} fill="none" stroke={color.cheese} strokeWidth={6} opacity={glow} />}
          </g>
        )
      })}
    </g>
  )
}

/** A sideboard with one wide drawer and no lock. `x` is its middle. */
export function Sideboard({ x, width = 340, open = 0, children }: { x: number; width?: number; open?: number; children?: ReactNode }) {
  return (
    <g>
      <ellipse cx={x} cy={352} rx={width * 0.56} ry={8} fill="url(#ground)" />
      <rect x={x - width / 2} y={196} width={width} height={156} rx={5} fill={color.woodDark} />
      <rect x={x - width / 2 + 14} y={304} width={width / 2 - 20} height={38} rx={3} fill={color.wood} opacity={0.6} />
      <rect x={x + 6} y={304} width={width / 2 - 20} height={38} rx={3} fill={color.wood} opacity={0.6} />
      <rect x={x - width / 2 - 10} y={186} width={width + 20} height={15} rx={4} fill={color.wood} />
      <Drawer x={x - width / 2 + 14} y={210} width={width - 28} height={84} open={open}>{children}</Drawer>
    </g>
  )
}

/** A menu card and two pens, for a drawer. `y` is the floor they stand on. */
export function DrawerStuff({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={-34} y={-50} width={44} height={56} rx={3} fill="#fffdf6" stroke="#cdbf98" strokeWidth={2} transform="rotate(-8)" />
      <path d="M-32-36H-2M-32-26H-8" stroke={color.sauce} strokeWidth={4} transform="rotate(-8)" />
      <path d="M32 0L42-44" stroke="#4b6cb0" strokeWidth={8} strokeLinecap="round" />
      <path d="M54 0L52-46" stroke={color.leaf} strokeWidth={8} strokeLinecap="round" />
    </g>
  )
}

/** A shutter in front of a door. `down` goes from 0 to 1. */
export function DoorShutter({ x, y, width, height, down, lit = 0, children }: { x: number; y: number; width: number; height: number; down: number; lit?: number; children?: ReactNode }) {
  const drop = height * down
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-8} y={-14} width={width + 16} height={height + 14} rx={3} fill="#22303f" />
      <rect width={width} height={height} fill={lit > 0.5 ? '#ffe9b0' : '#26344d'} />
      <rect x={12} y={14} width={width - 24} height={height * 0.42} rx={3} fill={lit > 0.5 ? '#fff7dc' : '#3a4b69'} />
      <circle cx={width - 16} cy={height * 0.6} r={5} fill={color.cheese} />
      <rect width={width} height={drop} fill="#a9b6bd" />
      <path d={Array.from({ length: Math.floor(drop / 14) }, (_, i) => `M0 ${drop - 8 - i * 14}H${width}`).join('')} stroke="#7e8d96" strokeWidth={3} />
      <rect x={-8} y={-14} width={width + 16} height={14} rx={3} fill="#5d6e79" />
      {children}
    </g>
  )
}

/** The switch for the light of our shop. `x`, `y` is its middle. */
export function LightSwitch({ x, y, on }: { x: number; y: number; on: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-19} y={-28} width={38} height={56} rx={6} fill="#f1f5f4" stroke="#1b2a40" strokeWidth={3} />
      <rect x={-7} y={-15} width={14} height={30} rx={4} fill="#1b2a40" />
      <rect x={-11} y={on > 0.5 ? -20 : 4} width={22} height={16} rx={4} fill={on > 0.5 ? color.cheese : '#8b9aa8'} stroke="#1b2a40" strokeWidth={2.5} />
    </g>
  )
}

/** A bolt: something is charging. */
export function Bolt({ x, y, size = 1, opacity = 1 }: { x: number; y: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return <path transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity} d="M4-24L-14 4H-2L-6 24L14-6H1Z" fill={color.cheese} stroke={color.ink} strokeWidth={3} strokeLinejoin="round" />
}

/** A round wax seal with a slice of pizza. `broken` goes from 0 to 1. */
export function Seal({ x, y, r = 24, broken = 0, opacity = 1 }: { x: number; y: number; r?: number; broken?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const crack = 'L-3-13L5-5L-5 4L4 13L0 26'
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 24})`} opacity={opacity}>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * broken * 9} ${broken * 3}) rotate(${side * broken * 16})`}>
          <path d={`M0-26${crack}A26 26 0 0 ${side < 0 ? 1 : 0} 0-26Z`} fill="#b3261e" stroke="#7d1711" strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      ))}
      {broken < 0.05 && (
        <g>
          <circle r={18} fill="none" stroke="#f3a79f" strokeWidth={2.5} />
          <path d="M-10-7Q0-13 10-7L0 12Z" fill={color.cheese} stroke="#7d1711" strokeWidth={2} strokeLinejoin="round" />
          <circle cx={-2} cy={-4} r={2.4} fill="#b3261e" /><circle cx={2} cy={3} r={2.2} fill="#b3261e" />
        </g>
      )}
    </g>
  )
}

/** The stamp that makes the seal. `x`, `y` is the middle of its foot. */
export function Stamp({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d="M-7-20Q-10-34-15-44A17 17 0 1 1 15-44Q10-34 7-20Z" fill={color.wood} stroke={color.woodDark} strokeWidth={3} />
      <rect x={-24} y={-22} width={48} height={14} rx={4} fill={color.woodDark} />
      <rect x={-21} y={-8} width={42} height={8} rx={2} fill="#b3261e" />
    </g>
  )
}

/** The front door of the building, with a lamp above it. `x` is its middle. `open` goes from 0 to 1. */
export function HouseDoor({ x, open = 0 }: { x: number; open?: number }) {
  return (
    <g transform={`translate(${x} 346)`}>
      <rect x={-74} y={-232} width={148} height={232} rx={5} fill="#e8eeec" />
      <rect x={-60} y={-218} width={120} height={218} fill="#ffe9b0" />
      <path d="M-60-30H60V0H-60Z" fill="#c9a86a" />
      <g transform={`translate(-60 0) scale(${1 - open * 0.8} 1)`}>
        <rect y={-218} width={120} height={218} fill="#2c3f5c" />
        <rect x={16} y={-200} width={88} height={84} rx={4} fill="#9fc3d6" />
        <rect x={16} y={-98} width={88} height={80} rx={4} fill="none" stroke="#6f86a8" strokeWidth={4} />
        <circle cx={106} cy={-104} r={6} fill={color.cheese} />
      </g>
      <path d="M-86 0V-8H86V0Z" fill="#9aa8a5" />
    </g>
  )
}
