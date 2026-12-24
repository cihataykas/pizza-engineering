import type { ReactNode } from 'react'
import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Safe } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Chip, ComboPizza, DESK_Y, Formula, Workroom } from '../../../shop/NumberParts'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const isPrime = (n: number) => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) }, (_, i) => i + 2).every((d) => d * d > n || n % d !== 0)
/** The primes that make a number, smallest first. */
function factors(n: number): number[] {
  const first = Array.from({ length: n - 1 }, (_, i) => i + 2).find((d) => n % d === 0) ?? n
  return first === n ? [n] : [first, ...factors(n / first)]
}
const [P, Q] = [53, 61]
const N = P * Q
/** One prime after the other, up to the first that divides N. */
const TRIES = Array.from({ length: P + 1 }, (_, i) => i).filter(isPrime)

/** A book number of ten digits: the first counts 10 times, the next 9 times ... The sum must fit 11. */
const BOOK = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const
const WRONG_AT = 4
const TYPED = BOOK.map((digit, i) => (i === WRONG_AT ? 7 : digit))
const bookSum = (digits: readonly number[]) => digits.reduce<number>((sum, digit, i) => sum + digit * (10 - i), 0)

/** Twelve numbers, each 4 more than the last. */
const THINGS = Array.from({ length: 12 }, (_, i) => i * 4)
/** RSA with 2,048 bits: the longest prime and the longest product in digits. */
const digitsOf = (bits: number) => Math.floor(bits * Math.log10(2)) + 1
const PRIME_DIGITS = digitsOf(1024)
const KEY_DIGITS = digitsOf(2048)

export function Scene({ time, lang }: SceneProps) {
  const part = { time, lang, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('times') || time >= at('recap') ? <FromAbove time={time} />
        : time < at('safe') ? <Times {...part} />
        : time < at('name') ? <Vault {...part} />
        : time < at('build') ? <NumberWall time={time} />
        : time < at('use1') ? <Bricks time={time} />
        : time < at('use2') ? <Site time={time} />
        : time < at('use3') ? <BookDesk {...part} />
        : time < at('hard') ? <Tables time={time} />
        : <Future {...part} />}
      <Plate x={128} y={40} size={26} text="Prime number" opacity={show('name', 'build') + show('recap')} />
      <Board>
        {time < at('thirteen') ? <Twelve time={time} />
          : time < at('times') ? <Thirteen {...part} />
          : time < at('safe') ? <Multiply {...part} />
          : time < at('back') ? <TwoKeys {...part} />
          : time < at('name') ? <Attempts time={time} />
          : time < at('build') ? <OnlyTwo time={time} />
          : time < at('use1') ? <Built time={time} />
          : time < at('use2') ? <LongPrimes {...part} />
          : time < at('use3') ? <CheckSum {...part} />
          : time < at('hard') ? <Spread {...part} />
          : time < at('recap') ? <OneWay {...part} />
          : <Row time={time} />}
      </Board>
      <Cut time={time} at={[at('times'), at('safe'), at('name'), at('build'), at('use1'), at('use2'), at('use3'), at('hard'), at('recap')]} />
    </>
  )
}

interface Layout { columns: number; rows: number; step: number; r: number }
const LAYOUTS = {
  four: { columns: 4, rows: 3, step: 98, r: 42 }, six: { columns: 6, rows: 2, step: 98, r: 42 },
  sixGaps: { columns: 6, rows: 3, step: 98, r: 42 }, fourGaps: { columns: 4, rows: 4, step: 78, r: 34 }, row: { columns: 13, rows: 1, step: 66, r: 29 },
} satisfies Record<string, Layout>
const place = ({ columns, rows, step }: Layout, i: number) => [480 + (i % columns - (columns - 1) / 2) * step, 184 + (Math.floor(i / columns) - (rows - 1) / 2) * step] as const

/** Which rows we try, and how far we are on the way from the last one. */
function layoutAt(time: number): [Layout, Layout, number] {
  if (time >= at('recap')) return [LAYOUTS.fourGaps, LAYOUTS.row, ramp(time, at('recap') + 1.6, 1)]
  if (time >= at('thirteen')) {
    const start = at('thirteen')
    if (time < start + 2.4) return [LAYOUTS.six, LAYOUTS.sixGaps, ramp(time, start + 0.1, 0.5)]
    if (time < start + 4.2) return [LAYOUTS.sixGaps, LAYOUTS.fourGaps, ramp(time, start + 2.4)]
    return [LAYOUTS.fourGaps, LAYOUTS.row, ramp(time, start + 4.2, 0.9)]
  }
  return [LAYOUTS.four, LAYOUTS.six, ramp(time, at('open') + 3, 0.8)]
}

/** The tray on the steel table, seen from above, with two oven gloves. */
function FromAbove({ time }: { time: number }) {
  const [a, b, t] = layoutAt(time)
  const count = time >= at('thirteen') ? 13 : 12
  const size = (l: Layout) => [l.columns * l.step + 20, l.rows * l.step + 20] as const
  const [wide, high] = [mix(size(a)[0], size(b)[0], t), mix(size(a)[1], size(b)[1], t)]
  const now = t < 0.5 ? a : b
  const settled = t < 0.5 ? 1 - t * 2 : t * 2 - 1
  const glove = (side: -1 | 1) => (
    <g transform={`translate(${480 + side * (wide / 2 + 12)} 184) scale(${side} 1)`}>
      <path d="M6-26Q-18-30-20-8T-4 26H70V-26Z" fill={color.sauce} />
      <path d="M-4-22Q-26-46-4-52T30-24Z" fill="#c03623" />
      <rect x={56} y={-30} width={260} height={60} rx={8} fill="#fff" />
      <rect x={52} y={-32} width={16} height={64} rx={5} fill="#f3d9c0" />
    </g>
  )
  return (
    <g>
      <rect width={960} height={368} fill="#c7d3d4" />
      <path d="M0 60L960 20M0 150L960 110M0 250L960 210M0 350L960 310" stroke="#d6e0e0" strokeWidth={16} />
      {glove(-1)}{glove(1)}
      <rect x={480 - wide / 2 + 5} y={184 - high / 2 + 8} width={wide} height={high} rx={18} fill="#0d231e" opacity={0.22} />
      <rect x={480 - wide / 2} y={184 - high / 2} width={wide} height={high} rx={18} fill="#46525a" />
      <rect x={480 - wide / 2 + 7} y={184 - high / 2 + 7} width={wide - 14} height={high - 14} rx={13} fill="#5d6c74" />
      {Array.from({ length: now.columns * now.rows - count }, (_, i) => {
        const [x, y] = place(now, count + i)
        return (
          <g key={i} opacity={clamp(settled)}>
            <circle cx={x} cy={y} r={now.r - 2} fill="none" stroke="#ffb9a8" strokeWidth={4} strokeDasharray="9 8" />
            <Mark x={x} y={y} r={14} ok={false} />
          </g>
        )
      })}
      {Array.from({ length: count }, (_, i) => {
        const [from, to] = [place(a, i), place(b, i)]
        const fresh = i === 12 && time < at('recap') ? ramp(time, at('thirteen') + 0.4) : 1
        return <ComboPizza key={i} x={mix(from[0], to[0], t)} y={mix(from[1], to[1], t) - (1 - fresh) * 90} r={mix(a.r, b.r, t)} cheese mushroom={false} olive={i === 12} opacity={fresh} />
      })}
    </g>
  )
}

function Dots({ x, y, columns, count, step = 20, r = 7.5, gaps = true }: { x: number; y: number; columns: number; count: number; step?: number; r?: number; gaps?: boolean }) {
  const rows = Math.ceil(count / columns)
  return (
    <g>
      {Array.from({ length: gaps ? rows * columns : count }, (_, i) => {
        const [cx, cy] = [x + (i % columns) * step, y + Math.floor(i / columns) * step]
        return i < count ? <circle key={i} cx={cx} cy={cy} r={r} fill={color.counter} /> : <circle key={i} cx={cx} cy={cy} r={r - 1} fill="none" stroke={color.sauce} strokeWidth={2.5} />
      })}
    </g>
  )
}

function Twelve({ time }: { time: number }) {
  return (
    <g>
      {[[4, 3, 60, 0.4], [6, 2, 520, 3]].map(([columns, rows, x, from]) => (
        <g key={columns} opacity={ramp(time, at('open') + from!)}>
          <Dots x={x! + 14} y={rows === 3 ? 418 : 434} columns={columns!} count={12} step={34} r={13} />
          <text x={x! + (columns === 4 ? 256 : 312)} y={466} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{rows} × {columns}</text>
          <Mark x={x! + (columns === 4 ? 344 : 400)} y={452} r={20} ok />
        </g>
      ))}
    </g>
  )
}

/** Rows of 2, 3, 4, 5 and 6: there is always a gap. */
function Thirteen({ time, w }: Part) {
  const start = at('thirteen')
  const sizes = [2, 3, 4, 5, 6]
  const xs = [36, 124, 230, 358, 504]
  return (
    <g>
      {sizes.map((columns, i) => (
        <g key={columns} opacity={ramp(time, start + 0.9 + i * 0.5)}>
          <Dots x={xs[i]! + 8} y={388} columns={columns} count={13} step={18.5} r={7} />
          <Mark x={xs[i]! + columns * 18.5 + 14} y={394} r={12} ok={false} />
        </g>
      ))}
      <text x={400} y={518} fontSize={fitSize(w.gaps, 27, 300)} fontWeight={650} textAnchor="middle" fill={color.sauce} opacity={ramp(time, start + 3)}>{w.gaps}</text>
      <g opacity={ramp(time, start + 4.6)}>
        <rect x={656} y={380} width={290} height={148} rx={12} fill="#d5efdf" />
        <Dots x={682} y={408} columns={13} count={13} step={19.8} r={8} />
        <text x={760} y={476} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>1 × 13</text>
        <Mark x={876} y={464} r={20} ok />
        <text x={801} y={516} fontSize={fitSize(w.full, 25, 260)} fontWeight={700} textAnchor="middle" fill={color.leaf}>{w.full}</text>
      </g>
    </g>
  )
}

function NumberCard({ x, y, text, tone = color.cheese, width = 130, size = 60, opacity = 1 }: { x: number; y: number; text: string; tone?: string; width?: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2 + 4} y={-size * 0.75 + 6} width={width} height={size * 1.5} rx={12} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} y={-size * 0.75} width={width} height={size * 1.5} rx={12} fill={tone} stroke={color.ink} strokeWidth={4} />
      <text y={size * 0.35} fontSize={fitSize(text, size, width - 16)} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>
    </g>
  )
}

/** Two numbers go into the machine, one comes out. */
function Times({ time, lang }: Part) {
  const start = at('times')
  const inside = ramp(time, start + 2, 1)
  const out = ramp(time, start + 3.4, 0.8)
  const busy = time > start + 2.8 && time < start + 3.6 ? 1 : 0
  return (
    <g>
      <PlainWall tint="#cfc3e6" />
      <Person x={104} y={362} look={OWNER} time={time} arms="point" mood={0.8} />
      <rect x={186} y={286} width={758} height={15} rx={5} fill={color.wood} />
      <path d="M230 301V358M900 301V358" stroke={color.woodDark} strokeWidth={16} strokeLinecap="round" />
      <NumberCard x={mix(270, 480, inside)} y={240} text={`${P}`} opacity={1 - clamp(inside * 2 - 1)} />
      <text x={362} y={258} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={1 - inside}>×</text>
      <NumberCard x={mix(452, 520, inside)} y={240} text={`${Q}`} opacity={1 - clamp(inside * 2 - 1)} />
      <NumberCard x={mix(660, 838, out)} y={238} text={formatNumber(N, lang)} width={186} size={58} tone="#9fdcb4" opacity={clamp(out * 3)} />
      <g transform={`translate(${busy * Math.sin(time * 50) * 2} 0)`}>
        <rect x={546} y={96} width={180} height={190} rx={14} fill={color.counter} />
        <rect x={546} y={96} width={180} height={12} rx={6} fill="#fff" opacity={0.25} />
        <rect x={538} y={190} width={16} height={92} rx={4} fill={color.ink} /><rect x={718} y={190} width={16} height={92} rx={4} fill={color.ink} />
        <circle cx={636} cy={186} r={56} fill={color.ink} />
        <text x={636} y={216} fontSize={90} fontWeight={750} textAnchor="middle" fill={color.cheese} transform={`rotate(${busy * time * 200} 636 186)`}>×</text>
        <path d="M600 96V64H672V96Z" fill="#8aa0a4" />
      </g>
    </g>
  )
}

/** The way we do it on paper: 50 times and 3 times. */
function Multiply({ time, w, lang }: Part) {
  const start = at('times')
  const f = (n: number) => formatNumber(n, lang)
  const parts = [[50, 50 * Q], [3, 3 * Q]] as const
  return (
    <g>
      {parts.map(([a, product], i) => (
        <g key={a} opacity={ramp(time, start + 1 + i * 0.9)}>
          <text x={56} y={432 + i * 62} fontSize={36} fontWeight={700} fill={color.ink}>{a} × {Q}</text>
          <text x={266} y={432 + i * 62} fontSize={36} fontWeight={700} textAnchor="middle" fill={color.ink}>=</text>
          <text x={424} y={432 + i * 62} fontSize={38} fontWeight={750} textAnchor="end" fill={color.ink}>{f(product)}</text>
        </g>
      ))}
      <path d="M452 400Q474 400 474 432T492 452Q474 452 474 474T452 506" stroke={color.inkSoft} strokeWidth={5} fill="none" opacity={ramp(time, start + 2.8)} />
      <Node x={620} y={452} width={210} height={90} size={54} text={f(N)} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 3.2)} />
      <Chip x={842} y={452} size={30} text={w.quick} fill="#d5efdf" stroke={color.leaf} width={170} opacity={ramp(time, start + 3.8)} />
    </g>
  )
}

const tryAt = (time: number) => clamp(Math.floor((time - at('back') - 0.6) / 0.36), -1, TRIES.length - 1)
/** The safe with the number that all may see. */
function Vault({ time, w, lang }: Part) {
  const trying = time >= at('back')
  const start = at('safe')
  const now = tryAt(time)
  const found = trying && now === TRIES.length - 1
  const open = trying ? (found ? ramp(time, at('back') + 6.6, 0.5) : 0) : ramp(time, start + 5, 0.8)
  const [one, two] = trying ? [now < 0 ? '?' : `${TRIES[now]}`, found ? `${Q}` : '?'] : [time > start + 3.4 ? `${P}` : '?', time > start + 4.2 ? `${Q}` : '?']
  return (
    <g>
      <PlainWall tint={trying ? '#8f8bb0' : '#cfc3e6'} />
      <g transform="translate(470 356) scale(1.85)">
        <Safe x={0} y={0} open={open}>
          <ComboPizza x={0} y={-66} r={26} cheese mushroom={false} olive />
        </Safe>
      </g>
      <Plate x={470} y={62} size={44} text={formatNumber(N, lang)} fill={color.ink} />
      <rect x={640} y={132} width={280} height={130} rx={14} fill="#33474b" />
      <path d="M582 210H640" stroke="#33474b" strokeWidth={14} />
      {[one, two].map((text, i) => (
        <g key={i}>
          <rect x={656 + i * 142} y={150} width={106} height={94} rx={9} fill={text === '?' ? '#fffdf6' : trying && !found ? '#ffd9d0' : '#bfe6cc'} stroke={color.ink} strokeWidth={4} />
          <text x={709 + i * 142} y={215} fontSize={text === '?' ? 50 : 54} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>
        </g>
      ))}
      <text x={780} y={212} fontSize={40} fontWeight={750} textAnchor="middle" fill="#fff">×</text>
      <Mark x={920} y={132} r={24} ok={trying ? found : true} opacity={trying ? (now >= 0 ? 1 : 0) : ramp(time, start + 4.6)} />
      <Person x={170} y={362} look={trying ? 2 : OWNER} time={time} arms="point" mood={trying && !found ? -0.4 : 0.8} />
      {trying && now >= 0 && <Plate x={780} y={308} size={28} text={`${w.attempt} ${now + 1}`} fill={found ? color.leaf : color.sauce} />}
    </g>
  )
}

function TwoKeys({ time, w, lang }: Part) {
  const start = at('safe')
  return (
    <g>
      <Node x={200} y={440} width={250} height={92} size={54} text={formatNumber(N, lang)} fill={color.ink} ink="#fff" opacity={ramp(time, start + 0.6)} />
      <text x={200} y={520} fontSize={fitSize(w.open, 27, 250)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 0.6)}>{w.open}</text>
      <text x={380} y={456} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 2.8)}>=</text>
      {[P, Q].map((n, i) => (
        <g key={n} opacity={ramp(time, start + 3.4 + i * 0.8)}>
          <Node x={510 + i * 230} y={440} width={150} height={92} size={54} text={`${n}`} fill={color.cheese} stroke="#d9930d" />
        </g>
      ))}
      <text x={625} y={456} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 2.8)}>×</text>
      <text x={625} y={520} fontSize={fitSize(w.secret, 27, 300)} fontWeight={700} textAnchor="middle" fill="#8a5a00" opacity={ramp(time, start + 3.4)}>{w.secret}</text>
      <g transform="translate(884 452)" opacity={ramp(time, start + 3.4)}>
        <path d="M-17-10V-26Q-17-46 0-46T17-26V-10" stroke={color.inkSoft} strokeWidth={8} fill="none" />
        <rect x={-30} y={-12} width={60} height={48} rx={8} fill="#d9930d" /><circle cy={8} r={6} fill={color.ink} /><path d="M0 8V22" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  )
}

/** All the tries: only the last one fits. */
function Attempts({ time }: { time: number }) {
  const now = tryAt(time)
  return (
    <g>
      {TRIES.map((n, i) => {
        const x = 68 + (i % 8) * 118
        const y = 414 + Math.floor(i / 8) * 74
        const seen = i <= now
        const ok = N % n === 0
        return (
          <g key={n} opacity={seen ? 1 : 0.3}>
            <rect x={x - 52} y={y - 30} width={104} height={60} rx={9} fill={seen && ok ? '#bfe6cc' : color.track} stroke={i === now ? color.ink : 'none'} strokeWidth={4} />
            <text x={x - 16} y={y + 12} fontSize={33} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
            {seen && <Mark x={x + 30} y={y} r={15} ok={ok} />}
          </g>
        )
      })}
    </g>
  )
}

/** The numbers 1 to 40 on the wall. The primes are gold and have a ring. */
function NumberWall({ time }: { time: number }) {
  const start = at('name')
  return (
    <g>
      <PlainWall tint="#cfc3e6" />
      <Person x={120} y={362} look={OWNER} time={time} arms="point" mood={0.8} />
      <rect x={236} y={16} width={700} height={312} rx={12} fill={color.woodDark} />
      <rect x={245} y={25} width={682} height={294} rx={7} fill="#24433b" />
      {Array.from({ length: 40 }, (_, i) => {
        const n = i + 1
        const [x, y] = [283 + (i % 10) * 67.5, 63 + Math.floor(i / 10) * 72]
        const lit = isPrime(n) ? ramp(time, start + 0.8 + i * 0.07, 0.3) : 0
        return (
          <g key={n}>
            {lit > 0 && <circle cx={x} cy={y} r={28} fill="#ffe27a" stroke="#fff" strokeWidth={n === 13 ? 7 : 3} opacity={lit} />}
            <text x={x} y={y + 10} fontSize={29} fontWeight={lit > 0.5 ? 750 : 600} textAnchor="middle" fill={lit > 0.5 ? color.ink : '#9fc0b4'}>{n}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Who divides 13? Only the first and the last. */
function OnlyTwo({ time }: { time: number }) {
  return (
    <g>
      {Array.from({ length: 13 }, (_, i) => {
        const n = i + 1
        const ok = 13 % n === 0
        const x = 60 + i * 70
        const seen = ramp(time, at('name') + 1.6 + i * 0.22, 0.25)
        return (
          <g key={n}>
            <Node x={x} y={428} width={60} height={62} size={33} text={`${n}`} fill={ok && seen > 0.5 ? '#ffe27a' : color.track} stroke={ok && seen > 0.5 ? '#d9930d' : 'none'} ink={ok || seen < 0.5 ? color.ink : color.muted} />
            <Mark x={x} y={494} r={18} ok={ok} opacity={seen} />
          </g>
        )
      })}
    </g>
  )
}

const TONES: Record<number, string> = { 2: '#f0b429', 3: '#e8775f', 5: '#6fb98f', 7: '#7fa6e0' }
function Brick({ x, y, n, width = 100, height = 64, opacity = 1 }: { x: number; y: number; n: number; width?: number; height?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {[-0.25, 0.25].map((k) => <rect key={k} x={k * width - width * 0.13} y={-height / 2 - 8} width={width * 0.26} height={12} rx={3} fill={TONES[n]} stroke={color.ink} strokeWidth={2.5} />)}
      <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={6} fill={TONES[n]} stroke={color.ink} strokeWidth={3} />
      <text y={height * 0.2} fontSize={height * 0.62} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
    </g>
  )
}

/** 12 falls apart into 2 and 6, and 6 into 2 and 3. */
function Bricks({ time }: { time: number }) {
  const start = at('build')
  const [one, two] = [ramp(time, start + 1.6, 0.8), ramp(time, start + 3, 0.8)]
  const line = (from: readonly [number, number], to: readonly [number, number], t: number) => <path d={`M${from.join(' ')}L${mix(from[0], to[0], t)} ${mix(from[1], to[1], t)}`} stroke={color.ink} strokeWidth={6} strokeLinecap="round" opacity={t > 0 ? 1 : 0} />
  return (
    <g>
      <PlainWall tint="#cfc3e6" />
      <rect x={236} y={318} width={690} height={14} rx={5} fill={color.wood} />
      <path d="M280 332V360M882 332V360" stroke={color.woodDark} strokeWidth={14} strokeLinecap="round" />
      <Person x={120} y={362} look={OWNER} time={time} arms="point" mood={0.8} />
      {line([580, 78], [420, 278], one)}{line([580, 78], [700, 150], one)}{line([700, 190], [600, 278], two)}{line([700, 190], [800, 278], two)}
      <NumberCard x={580} y={62} text="12" tone="#fffdf6" size={56} width={130} />
      <NumberCard x={700} y={176} text="6" tone="#fffdf6" size={50} width={104} opacity={one} />
      <Brick x={420} y={284} n={2} width={120} height={66} opacity={one} />
      <Brick x={600} y={284} n={2} width={120} height={66} opacity={two} />
      <Brick x={800} y={284} n={3} width={120} height={66} opacity={two} />
    </g>
  )
}

function Built({ time }: { time: number }) {
  const start = at('build')
  return (
    <g>
      {[12, 10, 21, 28].map((n, i) => {
        const [x, y] = [30 + (i % 2) * 470, 416 + Math.floor(i / 2) * 78]
        const bricks = factors(n)
        return (
          <g key={n} opacity={ramp(time, i ? start + 4 + i * 0.6 : start + 0.3)}>
            <text x={x + 36} y={y + 15} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
            <text x={x + 90} y={y + 13} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
            {bricks.map((b, k) => (
              <g key={k} opacity={i ? 1 : ramp(time, start + 1.8 + k * 1.2)}>
                <Brick x={x + 152 + k * 112} y={y + 3} n={b} width={74} height={50} />
                {k > 0 && <text x={x + 96 + k * 112} y={y + 14} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>×</text>}
              </g>
            ))}
          </g>
        )
      })}
    </g>
  )
}

/** A web page with a lock in its address line. */
function Site({ time }: { time: number }) {
  const start = at('use1')
  const lit = ramp(time, start + 0.8)
  const lock = (x: number, y: number, size: number) => (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-9-4V-14Q-9-25 0-25T9-14V-4" stroke={color.leaf} strokeWidth={5} fill="none" />
      <rect x={-16} y={-6} width={32} height={26} rx={5} fill={color.leaf} /><circle cy={5} r={3.4} fill="#fff" /><path d="M0 5V13" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
    </g>
  )
  return (
    <Workroom time={time} person={110} arms="point" desk={[200, 740]}>
      <Monitor x={450} y={DESK_Y} width={400} height={216}>
        <rect width={400} height={44} fill="#dfe9e6" />
        <rect x={12} y={7} width={376} height={30} rx={15} fill="#fff" stroke={color.leaf} strokeWidth={2 + lit * 2} />
        {lock(34, 24, 0.62)}
        <text x={56} y={30} fontSize={21} fontWeight={650} fill={color.ink}>pizza.example</text>
        <rect y={44} width={400} height={172} fill="#fff6e4" />
        <ComboPizza x={92} y={130} r={62} cheese mushroom olive />
        <rect x={184} y={76} width={190} height={20} rx={8} fill={color.ink} /><rect x={184} y={110} width={160} height={12} rx={6} fill="#c9b890" /><rect x={184} y={132} width={176} height={12} rx={6} fill="#c9b890" />
        <rect x={184} y={162} width={120} height={36} rx={9} fill={color.sauce} />
      </Monitor>
      <path d="M644 80Q684 82 714 118" stroke={color.leaf} strokeWidth={4} strokeDasharray="9 8" fill="none" opacity={lit} />
      <g opacity={lit}>
        <circle cx={806} cy={170} r={104} fill="#fffdf6" stroke={color.leaf} strokeWidth={7} />
        {lock(806, 126, 2)}
        <Formula x={806} y={222} size={36} pieces={[{ text: 'p × q' }]} />
      </g>
    </Workroom>
  )
}

/** Every line is one digit. That is how long the numbers are. */
function LongPrimes({ time, w }: Part) {
  const start = at('use1')
  const strip = (x: number, y: number, digits: number, width: number, tone: string, opacity: number) => {
    const per = Math.floor(width / 5)
    const rows = Math.ceil(digits / per)
    return (
      <g opacity={opacity}>
        <path d={Array.from({ length: digits }, (_, i) => `M${x + (i % per) * 5} ${y + Math.floor(i / per) * 10}v7`).join('')} stroke={tone} strokeWidth={2.8} />
        <text x={x + width / 2} y={y + rows * 10 + 26} fontSize={fitSize(fill(w.digits, { n: digits }), 26, width)} fontWeight={700} textAnchor="middle" fill={color.ink}>{fill(w.digits, { n: digits })}</text>
      </g>
    )
  }
  return (
    <g>
      <text x={141} y={400} fontSize={26} fontWeight={750} textAnchor="middle" fill="#8a5a00">p</text>
      <text x={421} y={400} fontSize={26} fontWeight={750} textAnchor="middle" fill="#8a5a00">q</text>
      {strip(36, 410, PRIME_DIGITS, 210, '#d9930d', ramp(time, start + 2.6))}
      <text x={281} y={460} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>×</text>
      {strip(316, 410, PRIME_DIGITS, 210, '#d9930d', ramp(time, start + 3.4))}
      <text x={564} y={460} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
      {strip(604, 392, KEY_DIGITS, 330, color.leaf, ramp(time, start + 4.4))}
    </g>
  )
}

/** The number on the back of a book, and what someone typed. */
function BookDesk({ time, w }: Part) {
  const start = at('use2')
  const wrong = time >= start + 3.6
  const digits = wrong ? TYPED : BOOK
  return (
    <Workroom time={time} person={110} arms="point" desk={[200, 740]}>
      <g transform="translate(250 66)">
        <path d="M0 10Q0 0 12 0H196V240H12Q0 240 0 230Z" fill="#c8513d" />
        <path d="M0 10Q0 0 12 0H22V240H12Q0 240 0 230Z" fill="#96301f" />
        <ComboPizza x={112} y={72} r={46} cheese mushroom olive />
        <rect x={36} y={138} width={148} height={88} rx={5} fill="#fff" />
        <path d={Array.from({ length: 24 }, (_, i) => `M${46 + i * 5.5} 146V194`).filter((_, i) => i % 7 !== 3 && i % 5 !== 1).join('')} stroke={color.ink} strokeWidth={3.4} />
        <text x={110} y={218} fontSize={20} fontWeight={700} textAnchor="middle" fill={color.ink}>{BOOK.join('')}</text>
      </g>
      <Monitor x={716} y={DESK_Y} width={400} height={200}>
        <rect width={400} height={44} fill={color.counter} />
        <text x={18} y={31} fontSize={fitSize(w.book, 25, 340)} fontWeight={700} fill="#fff">{w.book}</text>
        <rect x={14} y={62} width={372} height={62} rx={9} fill="#fff" stroke={wrong ? color.sauce : color.leaf} strokeWidth={5} />
        {digits.map((digit, i) => <text key={i} x={40 + i * 35.5} y={105} fontSize={36} fontWeight={750} textAnchor="middle" fill={wrong && i === WRONG_AT ? color.sauce : color.ink} opacity={ramp(time, start + 0.4 + i * 0.12, 0.1)}>{digit}</text>)}
        {wrong && <circle cx={40 + WRONG_AT * 35.5} cy={92} r={23} fill="none" stroke={color.sauce} strokeWidth={4} />}
        <Mark x={46} y={162} r={22} ok={!wrong} opacity={time > start + 2.4 ? 1 : 0} />
        {wrong && <text x={82} y={171} fontSize={fitSize(w.typo, 25, 300)} fontWeight={700} fill={color.sauce}>{w.typo}</text>}
      </Monitor>
    </Workroom>
  )
}

function CheckSum({ time, w }: Part) {
  const start = at('use2')
  const wrong = time >= start + 3.6
  const digits = wrong ? TYPED : BOOK
  const sum = bookSum(digits)
  const rest = sum % 11
  return (
    <g>
      {digits.map((digit, i) => {
        const x = 46 + i * 54
        const bad = wrong && i === WRONG_AT
        return (
          <g key={i} opacity={ramp(time, start + 0.6 + i * 0.13, 0.2)}>
            {bad && <rect x={x - 26} y={378} width={52} height={152} rx={8} fill="#fbe3df" />}
            <text x={x} y={412} fontSize={33} fontWeight={750} textAnchor="middle" fill={bad ? color.sauce : color.ink}>{digit}</text>
            <text x={x} y={446} fontSize={24} fontWeight={600} textAnchor="middle" fill={color.inkSoft}>×{10 - i}</text>
            <path d={`M${x - 20} 458H${x + 20}`} stroke={color.muted} strokeWidth={3} />
            <text x={x} y={496} fontSize={29} fontWeight={750} textAnchor="middle" fill={bad ? color.sauce : color.ink}>{digit * (10 - i)}</text>
          </g>
        )
      })}
      <g opacity={ramp(time, start + 2)}>
        <Arrow from={[572, 450]} to={[618, 450]} width={6} />
        <text x={782} y={428} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>{sum} = {Math.floor(sum / 11)} × 11{rest ? ` + ${rest}` : ''}</text>
        <Mark x={652} y={488} r={22} ok={!rest} />
        <text x={690} y={498} fontSize={fitSize(rest ? w.left : w.fits, 30, 240)} fontWeight={700} fill={rest ? color.sauce : color.leaf}>{rest ? fill(w.left, { n: rest }) : w.fits}</text>
      </g>
    </g>
  )
}

const dropAt = (i: number) => at('use3') + 1 + i * 0.32
/** The same twelve things, once in 12 places and once in 13. */
function Tables({ time }: { time: number }) {
  const shelf = (count: number, y: number): ReactNode => (
    <g key={count}>
      <rect x={228} y={y} width={708} height={136} rx={9} fill={color.woodDark} />
      {Array.from({ length: count }, (_, i) => <rect key={i} x={236 + (i * 692) / count} y={y + 8} width={692 / count - 5} height={88} rx={4} fill="#4a2f1a" />)}
      {Array.from({ length: count }, (_, i) => <text key={i} x={236 + ((i + 0.5) * 692) / count - 2} y={y + 124} fontSize={24} fontWeight={700} textAnchor="middle" fill="#fff">{i}</text>)}
      {THINGS.map((n, i) => {
        const spot = n % count
        const height = THINGS.slice(0, i).filter((m) => m % count === spot).length
        const t = ramp(time, dropAt(i), 0.25)
        return <rect key={n} x={236 + ((spot + 0.5) * 692) / count - 24} y={y + 74 - height * 21 - (1 - t) * 24} width={44} height={19} rx={4} fill={height > 0 ? '#ff9a8a' : '#ffe27a'} stroke={color.ink} strokeWidth={2} opacity={t} />
      })}
    </g>
  )
  return (
    <Workroom time={time} person={110} arms="point" desk={[196, 748]}>
      {shelf(12, 18)}{shelf(13, 168)}
    </Workroom>
  )
}

function Spread({ time, w }: Part) {
  const done = THINGS.filter((_, i) => time >= dropAt(i) + 0.2)
  return (
    <g>
      {[12, 13].map((count, k) => {
        const used = new Set(done.map((n) => n % count)).size
        const y = 418 + k * 72
        return (
          <g key={count}>
            <text x={28} y={y + 10} fontSize={fitSize(fill(w.places, { n: count }), 28, 180)} fontWeight={700} fill={color.ink}>{fill(w.places, { n: count })}</text>
            {Array.from({ length: count }, (_, i) => {
              const here = done.filter((n) => n % count === i).length
              return (
                <g key={i}>
                  <rect x={226 + i * 38} y={y - 24} width={33} height={48} rx={6} fill={here > 1 ? '#ffb9a8' : here ? '#ffe27a' : color.track} />
                  {here > 0 && <text x={242.5 + i * 38} y={y + 10} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>{here}</text>}
                </g>
              )
            })}
            <text x={740} y={y + 10} fontSize={fitSize(fill(w.used, { n: 12 }), 28, 140)} fontWeight={700} fill={color.ink}>{fill(w.used, { n: used })}</text>
            <Mark x={912} y={y} r={20} ok={count === 13} opacity={ramp(time, at('use3') + 5.2)} />
          </g>
        )
      })}
    </g>
  )
}

/** The gold lamp of a quantum computer, the old safe, and a new lock. */
function Future({ time, w, lang }: Part) {
  const start = at('hard')
  const come = ramp(time, start + 2.8, 1)
  const lock = ramp(time, start + 5.4, 0.9)
  return (
    <g>
      <PlainWall tint="#8f8bb0" />
      <g transform="translate(380 356) scale(1.55)"><Safe x={0} y={0} open={0} /></g>
      <Plate x={380} y={108} size={36} text={formatNumber(N, lang)} />
      <g transform={`translate(${mix(1120, 780, come)} 0)`}>
        <rect x={-120} y={0} width={240} height={26} fill="#5d7378" />
        {[[104, 26, 70], [82, 104, 56], [58, 168, 48], [36, 224, 40]].map(([r, y, h], i) => (
          <g key={i}>
            <path d={Array.from({ length: 5 }, (_, k) => `M${(k - 2) * r! * 0.42} ${y! + 12}V${y! + h! + 14}`).join('')} stroke="#c98a1a" strokeWidth={5} />
            <rect x={-r!} y={y} width={r! * 2} height={15} rx={5} fill="#f2c14e" stroke="#a8741a" strokeWidth={2.5} />
          </g>
        ))}
        <rect x={-22} y={272} width={44} height={36} rx={5} fill="#f2c14e" stroke="#a8741a" strokeWidth={3} />
        <circle cy={290} r={9} fill={color.ink} />
        <Chip x={0} y={338} size={23} text={w.quantum} width={250} />
      </g>
      <g transform={`translate(${mix(140, 380, lock)} ${mix(330, 270, lock)})`} opacity={clamp(lock * 3)}>
        <path d="M-26-20V-48Q-26-76 0-76T26-48V-20" stroke="#dfe8ea" strokeWidth={13} fill="none" />
        <rect x={-46} y={-24} width={92} height={76} rx={11} fill="#4f7fd0" stroke="#fff" strokeWidth={4} />
        <path d="M-22-4H22M-22 14H22M-22 32H22M-11-10V38M11-10V38" stroke="#fff" strokeWidth={3.5} />
      </g>
      <Person x={126} y={362} look={OWNER} time={time} arms={lock > 0.4 ? 'point' : 'down'} mood={come > 0.5 && lock < 0.5 ? -0.5 : 0.5} />
    </g>
  )
}

function OneWay({ time, w, lang }: Part) {
  const start = at('hard')
  return (
    <g>
      <Node x={120} y={450} width={190} height={80} size={42} text={`${P} × ${Q}`} fill={color.cheese} stroke="#d9930d" />
      <Node x={490} y={450} width={170} height={80} size={42} text={formatNumber(N, lang)} fill={color.ink} ink="#fff" />
      <Arrow from={[230, 428]} to={[390, 428]} width={9} stroke={color.leaf} />
      <text x={310} y={412} fontSize={fitSize(w.quick, 24, 150)} fontWeight={700} textAnchor="middle" fill={color.leaf}>{w.quick}</text>
      <Arrow from={[390, 474]} to={[230, 474]} width={5} stroke={color.sauce} />
      <text x={310} y={508} fontSize={fitSize(w.slow, 24, 150)} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.slow}</text>
      <g opacity={ramp(time, start + 0.8)}>
        <text x={612} y={434} fontSize={fitSize(w.proof, 27, 250)} fontWeight={700} fill={color.ink}>{w.proof}</text>
        <Mark x={904} y={425} r={20} ok={false} />
      </g>
      <g opacity={ramp(time, start + 5.8)}>
        <text x={612} y={500} fontSize={fitSize(w.lock, 27, 250)} fontWeight={700} fill={color.ink}>{w.lock}</text>
        <Mark x={904} y={491} r={20} ok />
      </g>
    </g>
  )
}

function Row({ time }: { time: number }) {
  const start = at('recap')
  return (
    <g>
      {[2, 3, 5, 7, 11, 13].map((n, i) => (
        <g key={n} opacity={ramp(time, start + 0.4 + i * 0.5)}>
          <text x={34 + (i % 2) * 480} y={416 + Math.floor(i / 2) * 48} fontSize={31} fontWeight={750} fill={color.ink}>{n}</text>
          <Dots x={104 + (i % 2) * 480} y={406 + Math.floor(i / 2) * 48} columns={n} count={n} step={26} r={10} />
        </g>
      ))}
    </g>
  )
}
