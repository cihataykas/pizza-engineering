import { memo } from 'react'
import { formatNumber, lower, percent, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { bigPower, CandleCake, Curve, dayPlace, Fraction, WallSheet, YearSheet } from '../../../shop/ChanceParts'
import { chartX, chartY, type ChartArea } from '../../../shop/Charts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const GUESTS = 23
const BLUE = '#2f7fb0'

/** The chance that all of them are different, and that at least two are the same. */
const different = (guests: number, days = 365) => Array.from({ length: guests }).reduce<number>((all, _, i) => all * ((days - i) / days), 1)
const double = (guests: number, days = 365) => 1 - different(guests, days)
const pairs = (n: number) => (n * (n - 1)) / 2
const nice = (chance: number, lang: Lang) => percent(Math.round(chance * 1000) / 10, lang)

/** The birthdays of our guests. Guest 5 and guest 18 share a day. */
const TWINS = [4, 17] as const
const BIRTHDAYS = Array.from({ length: GUESTS }, (_, i) => (i === TWINS[1] ? TWINS[0] : i)).map((i) => (i * 226 + 29) % 365)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  return (
    <>
      {time < at('guess') ? <Shop time={time} w={w} />
        : time < at('pairs') ? <Year time={time} w={w} />
        : time < at('all') ? <Few time={time} />
        : time < at('write') ? <Ring time={time} />
        : time < at('fifty') ? <OneByOne time={time} />
        : time < at('use1') ? <Growth time={time} lang={lang} />
        : time < at('use2') ? <Codes time={time} w={w} />
        : time < at('use3') ? <Ids time={time} />
        : time < at('yours') ? <Drawers time={time} />
        : <Ring time={time} w={w} />}
      <Board>
        {time < at('guess') ? <Heads time={time} w={w} />
          : time < at('truth') ? <Compare time={time} w={w} />
          : time < at('pairs') ? <Split time={time} w={w} lang={lang} />
          : time < at('all') ? <Table time={time} w={w} />
          : time < at('name') ? <Count time={time} w={w} />
          : time < at('write') ? <Feeling time={time} w={w} lang={lang} />
          : time < at('fifty') ? <Formula time={time} w={w} lang={lang} />
          : time < at('use1') ? <Steps time={time} w={w} lang={lang} />
          : time < at('use2') ? <OrderChance time={time} w={w} lang={lang} />
          : time < at('use3') ? <Long time={time} w={w} lang={lang} />
          : time < at('yours') ? <Full time={time} w={w} lang={lang} />
          : time < at('recap') ? <Yours time={time} w={w} lang={lang} />
          : <Count time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('guess'), at('pairs'), at('all'), at('write'), at('fifty'), at('use1'), at('use2'), at('use3'), at('yours')]} />
    </>
  )
}

/** Twenty-three guests in two rows, and a cake with two candles. */
function Shop({ time, w }: { time: number; w: Words }) {
  const rows = [{ n: 11, y: 312, x: 96 }, { n: 12, y: 360, x: 58 }]
  return (
    <g>
      <PlainWall tint="#ffd9c9" />
      <rect x={386} y={132} width={188} height={14} rx={4} fill={color.woodDark} />
      <rect x={386} y={128} width={188} height={9} rx={4} fill={color.wood} />
      <CandleCake x={480} y={126} candles={2} time={time} />
      <Bubble x={640} y={120} shift={76} text={w.same} size={28} opacity={ramp(time, at('open') + 2.2)} />
      {rows.map(({ n, y, x }, row) => Array.from({ length: n }, (_, i) => (
        <Person key={`${row}${i}`} x={x + i * 76.5} y={y} look={(i * 3 + row * 2) % 7} time={time + i * 0.7} mood={0.8} scale={0.62} opacity={ramp(time, at('open') + 0.1 + ((i * 5 + row * 3) % 12) * 0.12, 0.3)} />
      )))}
    </g>
  )
}

function Heads({ time, w }: { time: number; w: Words }) {
  const n = Math.floor(clamp((time - at('open') - 0.2) / 2.6) * GUESTS)
  return (
    <g>
      <RowLabel y={462}>{w.guests}</RowLabel>
      {Array.from({ length: GUESTS }, (_, i) => <GuestHead key={i} x={186 + (i % 12) * 50} y={424 + Math.floor(i / 12) * 60} look={i} r={19} opacity={i < n ? 1 : 0.15} />)}
      <text x={862} y={478} fontSize={76} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
    </g>
  )
}

/** The year on the wall. Every guest marks a day. */
function Year({ time, w }: { time: number; w: Words }) {
  const cell = 13.4
  const [x, y] = [258, 104]
  const shown = clamp((time - at('guess') - 0.8) / 3.6) * GUESTS
  const [dx, dy] = dayPlace(BIRTHDAYS[TWINS[0]]!, cell)
  const spot = [x + dx + cell * 0.41, y + dy + cell * 0.41] as const
  const found = ramp(time, at('truth') + 0.6)
  return (
    <g>
      <PlainWall tint="#ffd9c9" />
      <Person x={112} y={362} look={WAITER} time={time} mood={found > 0.5 ? -0.3 : 0.8} arms={found > 0.5 ? 'down' : 'point'} />
      <Bubble x={112} y={160} shift={10} text={found > 0.5 ? '!!' : w.no} size={24} opacity={ramp(time, at('guess') + 4.2) * (1 - found) + ramp(time, at('truth') + 1)} />
      <YearSheet x={x} y={y} cell={cell} days={BIRTHDAYS} shown={shown} />
      {found > 0 && (
        <g opacity={found}>
          <circle cx={spot[0]} cy={spot[1]} r={17} fill="none" stroke={color.sauce} strokeWidth={5} />
          <rect x={spot[0] - cell * 0.41} y={spot[1] - cell * 0.41} width={cell * 0.82} height={cell * 0.82} fill={color.sauce} />
          <path d={`M${spot[0]} ${spot[1] - 17}L${spot[0]} 62`} stroke={color.sauce} strokeWidth={5} />
          <g transform={`translate(${spot[0]} 42)`}>
            <rect x={-54} y={-33} width={108} height={66} rx={33} fill="#fffefa" stroke={color.sauce} strokeWidth={5} />
            <GuestHead x={-24} y={2} look={TWINS[0]} r={20} />
            <GuestHead x={24} y={2} look={TWINS[1]} r={20} />
          </g>
        </g>
      )}
    </g>
  )
}

function Compare({ time, w }: { time: number; w: Words }) {
  const show = ramp(time, at('guess') + 0.3)
  const grow = ease(clamp((time - at('guess') - 1.6) / 1.2))
  return (
    <g opacity={show}>
      {[{ name: w.days, n: 365, tone: '#b9c9c3' }, { name: w.guests, n: GUESTS, tone: color.leaf }].map(({ name, n, tone }, i) => (
        <g key={i}>
          <RowLabel y={426 + i * 74}>{name}</RowLabel>
          <rect x={186} y={394 + i * 74} width={(n / 365) * 620 * (i ? grow : 1)} height={46} rx={5} fill={tone} />
          <text x={186 + (n / 365) * 620 + 18} y={430 + i * 74} fontSize={36} fontWeight={750} fill={i ? color.leaf : color.ink} opacity={i ? grow : 1}>{n}</text>
        </g>
      ))}
    </g>
  )
}

function Split({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const chance = double(GUESTS)
  const grow = ease(clamp((time - at('truth') - 0.6) / 1.4))
  const middle = 60 + 840 * chance * grow
  return (
    <g>
      <rect x={60} y={410} width={840} height={62} rx={7} fill="#c9d9d2" />
      <rect x={60} y={410} width={middle - 60} height={62} rx={7} fill={color.sauce} />
      <path d="M480 392V490" stroke={color.ink} strokeWidth={4} strokeDasharray="8 6" />
      <g opacity={ramp(time, at('truth') + 1.8)}>
        <text x={260} y={454} fontSize={38} fontWeight={750} textAnchor="middle" fill="#fff">{nice(chance, lang)}</text>
        <text x={700} y={454} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>{nice(1 - chance, lang)}</text>
        <text x={260} y={518} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.double}</text>
        <text x={700} y={518} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.different}</text>
      </g>
    </g>
  )
}

const circle = (n: number, x: number, y: number, rx: number, ry = rx) =>
  Array.from({ length: n }, (_, i) => [x + Math.sin((i / n) * 2 * Math.PI) * rx, y - Math.cos((i / n) * 2 * Math.PI) * ry] as const)
const links = (n: number) => Array.from({ length: n }, (_, b) => Array.from({ length: b }, (_, a) => [a, b] as const)).flat()

/** Three guests, then five. A line between every two. */
function Few({ time }: { time: number }) {
  return (
    <g>
      <PlainWall tint="#d6e6c8" />
      <WallSheet x={50} y={20} width={400} height={320} />
      <WallSheet x={510} y={20} width={400} height={320} />
      {[{ n: 3, x: 250, y: 200, start: at('pairs') + 1.6 }, { n: 5, x: 710, y: 188, start: at('pairs') + 3.6 }].map(({ n, x, y, start }) => {
        const places = circle(n, x, y, 116)
        return (
          <g key={n}>
            {links(n).map(([a, b], i) => {
              const grow = ramp(time, start + i * 0.16, 0.3)
              const [p, q] = [places[a]!, places[b]!]
              return <path key={i} d={`M${p[0]} ${p[1]}L${mix(p[0], q[0], grow)} ${mix(p[1], q[1], grow)}`} stroke={color.sauce} strokeWidth={6} strokeLinecap="round" opacity={grow > 0 ? 1 : 0} />
            })}
            {places.map(([px, py], i) => <GuestHead key={i} x={px} y={py} look={i + n} r={32} />)}
          </g>
        )
      })}
    </g>
  )
}

function Table({ time, w }: { time: number; w: Words }) {
  const starts = [at('pairs') + 0.6, at('pairs') + 1.6, at('pairs') + 2.8, at('pairs') + 4]
  return (
    <g>
      <RowLabel y={422}>{w.guests}</RowLabel>
      <RowLabel y={500}>{w.pairs}</RowLabel>
      {[2, 3, 4, 5].map((n, i) => (
        <g key={n} opacity={ramp(time, starts[i]!, 0.4)}>
          {Array.from({ length: n }, (_, k) => <GuestHead key={k} x={262 + i * 178 + (k - (n - 1) / 2) * 32} y={412} look={k + n} r={14} />)}
          <Node x={262 + i * 178} y={488} width={116} height={66} size={42} text={`${pairs(n)}`} fill={n === 3 || n === 5 ? color.sauce : color.track} ink={n === 3 || n === 5 ? '#fff' : color.ink} />
        </g>
      ))}
    </g>
  )
}

const RING = circle(GUESTS, 480, 184, 404, 146)
const ALL = links(GUESTS)
const linePath = (list: readonly (readonly [number, number])[]) => list.map(([a, b]) => `M${RING[a]![0].toFixed(1)} ${RING[a]![1].toFixed(1)}L${RING[b]![0].toFixed(1)} ${RING[b]![1].toFixed(1)}`).join('')
const Web = memo(function Web({ upTo }: { upTo: number }) {
  return <path d={linePath(ALL.slice(0, upTo))} stroke={color.sauce} strokeWidth={1.8} fill="none" opacity={0.75} />
})
const drawn = (time: number) => (time >= at('name') ? ALL.length : Math.floor(ease(clamp((time - at('all') - 0.3) / 2.8)) * ALL.length))

/** All guests in a ring, with all 253 lines. In "yours" only the lines of one guest count. */
function Ring({ time, w }: { time: number; w?: Words }) {
  const mine = during(script, time, 'yours', 'recap')
  const own = ease(clamp((time - at('yours') - 2.4) / 1.4))
  return (
    <g>
      <PlainWall tint="#d6e6c8" />
      <ellipse cx={480} cy={184} rx={436} ry={176} fill="#fffefa" />
      <g opacity={1 - mine * own * 0.82}><Web upTo={drawn(time)} /></g>
      {mine > 0 && <path d={linePath(ALL.filter(([a]) => a === 0).slice(0, Math.round(own * (GUESTS - 1))))} stroke={BLUE} strokeWidth={5} strokeLinecap="round" />}
      {RING.map(([x, y], i) => <GuestHead key={i} x={x} y={y} look={i} r={23} />)}
      {mine > 0 && w && (
        <g opacity={ramp(time, at('yours') + 2)}>
          <circle cx={RING[0]![0]} cy={RING[0]![1]} r={27} fill="none" stroke={BLUE} strokeWidth={6} />
          <Plate x={RING[0]![0]} y={RING[0]![1] + 48} size={26} text={w.you} fill={BLUE} />
        </g>
      )}
      <Plate x={480} y={186} size={44} text="Birthday paradox" opacity={during(script, time, 'name', 'write') * ramp(time, at('name') + 0.4) + during(script, time, 'recap')} />
    </g>
  )
}

function Count({ time, w }: { time: number; w: Words }) {
  const recap = time >= at('recap')
  const from = recap ? at('recap') : at('all')
  const show = (d: number) => ramp(time, from + d, 0.5)
  return (
    <g>
      <text x={150} y={474} fontSize={76} fontWeight={750} textAnchor="middle" fill={color.leaf}>{GUESTS}</text>
      <text x={150} y={518} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.leaf}>{w.guests}</text>
      <g opacity={show(1)} direction="ltr">
        <text x={478} y={436} fontSize={33} fontWeight={700} textAnchor="middle" fill={color.ink}>{GUESTS} × {GUESTS - 1} ÷ 2</text>
        <Arrow from={[300, 470]} to={[650, 470]} width={7} />
      </g>
      <text x={806} y={474} fontSize={92} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={show(1.6)}>{recap ? pairs(GUESTS) : Math.max(1, drawn(time))}</text>
      <text x={806} y={518} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.sauce} opacity={show(1.6)}>{w.pairs}</text>
    </g>
  )
}

function Feeling({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const rows = [{ name: w.feels, v: GUESTS / 365, tone: '#b9c9c3', d: 0.6 }, { name: w.is, v: double(GUESTS), tone: color.sauce, d: 2.6 }]
  return (
    <g>
      {rows.map(({ name, v, tone, d }, i) => {
        const grow = ease(clamp((time - at('name') - d) / 1.2))
        return (
          <g key={i}>
            <RowLabel y={426 + i * 74}>{name}</RowLabel>
            <rect x={186} y={394 + i * 74} width={560} height={46} rx={5} fill={color.track} />
            <rect x={186} y={394 + i * 74} width={560 * v * grow} height={46} rx={5} fill={tone} />
            <text x={770} y={431 + i * 74} fontSize={38} fontWeight={750} fill={i ? color.sauce : color.ink} opacity={grow}>{nice(v, lang)}</text>
          </g>
        )
      })}
      <path d="M466 384V524" stroke={color.ink} strokeWidth={3} strokeDasharray="8 6" />
    </g>
  )
}

/** Guests come one by one. Each one still has to find a free day. */
function OneByOne({ time }: { time: number }) {
  return (
    <g>
      <PlainWall tint="#ffd9c9" />
      <rect x={40} y={196} width={880} height={16} rx={5} fill={color.woodDark} />
      <rect x={40} y={192} width={880} height={9} rx={4} fill={color.wood} />
      {[0, 1, 2, 3, null, GUESTS - 1].map((i, k) => {
        const x = 112 + k * 147
        const seen = ramp(time, at('write') + 0.3 + k * 0.6, 0.4)
        return i === null ? (
          <text key={k} x={x} y={176} fontSize={60} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen}>…</text>
        ) : (
          <g key={k} opacity={seen}>
            <GuestHead x={x} y={138} look={i} r={48} />
            <circle cx={x + 42} cy={98} r={21} fill={color.ink} />
            <text x={x + 42} y={106} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{i + 1}</text>
            <rect x={x - 58} y={224} width={116} height={112} rx={8} fill="#fffefa" stroke={color.ink} strokeWidth={3} />
            <Fraction x={x} y={280} top={`${365 - i}`} bottom="365" size={35} fill={i ? color.leaf : color.ink} />
          </g>
        )
      })}
    </g>
  )
}

function Formula({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('write') + d, 0.5)
  const all = different(GUESTS)
  const three = (v: number) => formatNumber(Math.round(v * 1000) / 1000, lang)
  return (
    <g direction="ltr" fontWeight={750} textAnchor="middle">
      <g opacity={show(0.5)}>
        <text x={258} y={432} fontSize={30} fill={color.leaf}>1 × 364/365 × … × 343/365</text>
        <text x={258} y={514} fontSize={26} fill={color.inkSoft}>{w.different}</text>
        <text x={258} y={482} fontSize={42} fill={color.leaf} opacity={show(3)}>{three(all)}</text>
      </g>
      <path d="M500 392V520" stroke={color.track} strokeWidth={4} />
      <g opacity={show(4.4)}>
        <text x={644} y={456} fontSize={42} fill={color.ink}>1 − {three(all)}</text>
        <text x={770} y={456} fontSize={42} fill={color.ink}>=</text>
        <text x={860} y={456} fontSize={46} fill={color.sauce}>{three(1 - all)}</text>
        <text x={730} y={514} fontSize={26} fill={color.sauce}>{w.double}</text>
      </g>
    </g>
  )
}

const CURVE: ChartArea = { x: 170, y: 46, width: 640, height: 236, maxX: 60, maxY: 1 }
const smooth = (n: number) => mix(double(Math.floor(n)), double(Math.floor(n) + 1), n % 1)

function Growth({ time, lang }: { time: number; lang: Lang }) {
  const n = ease(clamp((time - at('fifty') - 0.3) / 2.6)) * 60
  return (
    <g>
      <PlainWall tint="#d6e6c8" />
      <WallSheet x={60} y={14} width={840} height={330} />
      {[0, 0.5, 1].map((v) => (
        <g key={v}>
          <path d={`M170 ${chartY(CURVE, v)}H810`} stroke={color.track} strokeWidth={3} />
          <text x={156} y={chartY(CURVE, v) + 8} fontSize={24} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{percent(v * 100, lang)}</text>
        </g>
      ))}
      <path d="M170 38V282H820" stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Curve area={CURVE} f={smooth} from={0} to={60} grow={n / 60} stroke={color.sauce} width={8} />
      {[10, 23, 50].map((g) => (
        <g key={g} opacity={clamp((n - g) / 3)}>
          <path d={`M${chartX(CURVE, g)} 282V${chartY(CURVE, double(g))}`} stroke={color.ink} strokeWidth={3} strokeDasharray="7 7" />
          <circle cx={chartX(CURVE, g)} cy={chartY(CURVE, double(g))} r={11} fill={color.ink} stroke="#fffefa" strokeWidth={3} />
          <text x={chartX(CURVE, g)} y={318} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>{g}</text>
        </g>
      ))}
    </g>
  )
}

function Steps({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      <RowLabel y={414}>{w.guests}</RowLabel>
      <text x={28} y={492} fontSize={fitSize(w.double, 26, 130)} fontWeight={650} fill={color.sauce}>{w.double}</text>
      {[10, GUESTS, 30, 50].map((n, i) => (
        <g key={n} opacity={ramp(time, at('fifty') + 0.4 + i * 0.75, 0.4)}>
          <text x={266 + i * 180} y={416} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
          <Node x={266 + i * 180} y={482} width={158} height={72} size={40} text={percent(Math.round(double(n) * 100), lang)} fill={n === 50 ? color.sauce : color.track} ink={n === 50 ? '#fff' : color.ink} />
        </g>
      ))}
    </g>
  )
}

/** Random codes for the orders. Order 119 gets a code that is already gone. */
const LAST = 119
const FIRST = 37
const code = (i: number) => {
  const n = i === LAST - 1 ? FIRST : i
  return Math.floor((Math.abs(Math.sin(n * 91.7 + 3.1) * 43758.5453) % 1) * 10000)
}
const CODES = Array.from({ length: LAST }, (_, i) => code(i))
const ordersAt = (time: number) => Math.floor(clamp((time - at('use1') - 1) / 4.4) * LAST)
const digits = (n: number) => String(n).padStart(4, '0')

/** All 10,000 codes as a field of 200 by 50. Every order takes one. */
function Codes({ time, w }: { time: number; w: Words }) {
  const n = ordersAt(time)
  const cell = 3.4
  const spot = (c: number) => [250 + (c % 200) * cell, 116 + Math.floor(c / 200) * cell] as const
  const now = CODES[Math.max(0, n - 1)]!
  const hit = n >= LAST
  const [hx, hy] = spot(now)
  return (
    <g>
      <PlainWall tint="#cfe6f2" />
      <g>
        <path d="M36 70H214V300l-15-12l-15 12l-15-12l-15 12l-15-12l-15 12l-15-12l-15 12l-15-12l-15 12l-13-12Z" fill="#fffefa" stroke={color.ink} strokeWidth={3} strokeLinejoin="round" />
        <text x={125} y={112} fontSize={fitSize(`${w.orders} ${n}`, 26, 156)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.orders} {n}</text>
        <text className="code" x={125} y={190} fontSize={56} fontWeight={750} textAnchor="middle" fill={hit ? color.sauce : color.ink}>{digits(now)}</text>
        <path d="M58 224H192M58 246H160" stroke={color.track} strokeWidth={9} strokeLinecap="round" />
      </g>
      <rect x={238} y={104} width={704} height={194} rx={6} fill="#fffefa" stroke={color.ink} strokeWidth={4} />
      <path d={Array.from({ length: 25 }, (_, r) => `M250 ${116 + r * 2 * cell}H${250 + 200 * cell}`).join('')} stroke="#dbe6e1" strokeWidth={2.4} strokeDasharray="2.4 4.4" />
      <path d={CODES.slice(0, n).map((c) => `M${spot(c)[0]} ${spot(c)[1]}h0`).join('')} stroke={color.leaf} strokeWidth={9} strokeLinecap="round" />
      <Plate x={590} y={68} size={28} text={w.codes} />
      {n > 0 && <circle cx={hx} cy={hy} r={hit ? 17 : 11} fill="none" stroke={color.sauce} strokeWidth={5} />}
      {hit && <Plate x={hx + (hx > 600 ? -110 : 110)} y={hy} size={26} text={`2 × ${digits(now)}`} fill={color.sauce} />}
      <text x={590} y={336} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink} direction="ltr">0000 … 9999</text>
    </g>
  )
}

function OrderChance({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const n = ordersAt(time)
  const chance = double(n, 10000)
  return (
    <g>
      <RowLabel y={426}>{w.orders}</RowLabel>
      <rect x={186} y={394} width={560} height={46} rx={5} fill={color.track} />
      <rect x={186} y={394} width={(560 * n) / 10000} height={46} rx={3} fill={color.leaf} />
      <text x={770} y={431} fontSize={36} fontWeight={750} fill={color.leaf}>{n}</text>
      <RowLabel y={500}>{w.chance}</RowLabel>
      <rect x={186} y={468} width={560} height={46} rx={5} fill={color.track} />
      <rect x={186} y={468} width={560 * chance} height={46} rx={5} fill={color.sauce} />
      <text x={770} y={505} fontSize={36} fontWeight={750} fill={color.sauce}>{nice(chance, lang)}</text>
      <path d="M466 460V524" stroke={color.ink} strokeWidth={3} strokeDasharray="8 6" />
    </g>
  )
}

/** Three devices. Each makes its own long id, and none has to ask another. */
const IDS = ['3f9a1c7e-5b2d-4e80-9a6f-c41d7720be58', 'b07d42e9-18ac-4f36-8c5b-9e20f6a3d714', '6ec85a03-d971-42bf-a14e-05b38fc9762d'] as const

function Ids({ time }: { time: number }) {
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      <Bench x={30} width={250} />
      <Monitor x={150} y={COUNTER_Y} width={150} height={96}><rect x={14} y={16} width={122} height={12} rx={4} fill={BLUE} /><rect x={14} y={42} width={86} height={12} rx={4} fill={color.track} /><rect x={14} y={66} width={104} height={12} rx={4} fill={color.track} /></Monitor>
      {IDS.map((id, i) => {
        const typed = Math.floor(clamp((time - at('use2') - 0.6 - i * 0.9) / 1.6) * id.length)
        const y = 82 + i * 98
        return (
          <g key={id}>
            {i === 0 && <Phone x={316} y={42} width={44} height={74} fill="#cfe6f2">{null}</Phone>}
            {i === 1 && <path d="M248 180H352" stroke={color.ink} strokeWidth={5} strokeLinecap="round" strokeDasharray="4 12" />}
            {i === 2 && <g><rect x={300} y={246} width={76} height={68} rx={7} fill="#33474b" stroke={color.ink} strokeWidth={3} /><path d="M312 264h40M312 282h40M312 300h40" stroke="#5d7378" strokeWidth={7} strokeLinecap="round" /><circle cx={365} cy={264} r={4} fill="#6fd39a" /></g>}
            <rect x={396} y={y - 34} width={540} height={68} rx={9} fill="#fffefa" stroke={typed >= id.length ? color.leaf : color.ink} strokeWidth={4} />
            <text className="code" x={410} y={y + 8} fontSize={21} fontWeight={700} fill={color.ink}>{id.slice(0, typed)}</text>
            <Mark x={912} y={y} ok r={15} opacity={typed >= id.length ? 1 : 0} />
          </g>
        )
      })}
    </g>
  )
}

/** 122 of the 128 bits of such an id are random. */
const BITS = 122

function Long({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('use2') + d, 0.5)
  const chance = (1e9 * 1e9) / 2 / 2 ** BITS
  // The next power of ten above the chance in percent, with all its zeros.
  const zeros = Math.floor(-Math.log10(chance * 100)) - 1
  const tiny = `${formatNumber(0.1, lang).slice(0, 2)}${'0'.repeat(zeros)}1`
  return (
    <g>
      <g opacity={show(0.4)}>
        <text x={28} y={414} fontSize={25} fontWeight={650} fill={color.inkSoft}>{w.possible}</text>
        <text x={932} y={414} fontSize={fitSize(bigPower(2, BITS, lang), 31, 650)} fontWeight={750} textAnchor="end" fill={color.ink} direction="ltr">{bigPower(2, BITS, lang)}</text>
      </g>
      <g opacity={show(3)}>
        <text x={28} y={492} fontSize={fitSize(w.billion, 28, 220)} fontWeight={700} fill={BLUE}>{w.billion}</text>
        <Arrow from={[262, 482]} to={[326, 482]} />
        <text x={350} y={492} fontSize={27} fontWeight={650} fill={color.ink}>{w.chance}</text>
      </g>
      <Node x={716} y={483} width={420} height={68} size={27} text={`< ${percent(1, lang).replace('1', tiny)}`} fill={color.leaf} ink="#fff" opacity={show(4)} />
    </g>
  )
}

/** Eight drawers. The hash of a name says into which one it goes. */
const PLACES = 8
const NAMES = ['Ada', 'Eva', 'Mia', 'Cem', 'Ben', 'Tom'] as const
const hash = (name: string) => [...name].reduce((sum, sign) => (sum * 31 + sign.charCodeAt(0)) >>> 0, 7) % PLACES
const SLOTS = NAMES.map(hash)
/** The first name that finds its drawer taken. */
const CRASH = SLOTS.findIndex((slot, i) => SLOTS.indexOf(slot) < i)

function Drawers({ time }: { time: number }) {
  const x = (slot: number) => 95 + slot * 110
  return (
    <g>
      <PlainWall tint="#cfe6f2" />
      <rect x={130} y={98} width={700} height={14} rx={4} fill={color.woodDark} />
      <rect x={130} y={95} width={700} height={8} rx={4} fill={color.wood} />
      <rect x={30} y={190} width={900} height={172} rx={8} fill={color.woodDark} />
      {Array.from({ length: PLACES }, (_, slot) => (
        <g key={slot}>
          <rect x={x(slot) - 48} y={204} width={96} height={146} rx={6} fill="#f3e3c0" stroke={color.wood} strokeWidth={4} />
          <text x={x(slot)} y={342} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.woodDark}>{slot}</text>
        </g>
      ))}
      {NAMES.map((name, i) => {
        // The last name stays on the shelf.
        const t = i > CRASH ? 0 : ease(clamp((time - at('use3') - 0.5 - i * (3.6 / CRASH)) / 0.8))
        const slot = SLOTS[i]!
        const crash = i === CRASH
        return (
          <g key={name}>
            <Node x={mix(205 + i * 110, x(slot), t)} y={mix(74, crash ? 238 : 288, t)} width={86} height={42} size={26} text={name} fill={crash ? color.sauce : color.leaf} ink="#fff" />
          </g>
        )
      })}
      <g opacity={ramp(time, at('use3') + 5)}>
        <rect x={x(SLOTS[CRASH]!) - 54} y={198} width={108} height={158} rx={9} fill="none" stroke={color.sauce} strokeWidth={6} />
        <text x={x(SLOTS[CRASH]!)} y={178} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.sauce}>2!</text>
      </g>
    </g>
  )
}

function Full({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      <text x={28} y={414} fontSize={fitSize(w.names, 26, 130)} fontWeight={650} fill={color.ink}>{w.names}</text>
      <text x={28} y={492} fontSize={fitSize(w.chance, 26, 130)} fontWeight={650} fill={color.sauce}>{w.chance}</text>
      {Array.from({ length: 6 }, (_, i) => {
        const chance = double(i + 1, PLACES)
        return (
          <g key={i} opacity={ramp(time, at('use3') + 0.4 + i * 0.7, 0.4)}>
            <text x={226 + i * 130} y={414} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink}>{i + 1}</text>
            <Node x={226 + i * 130} y={482} width={112} height={68} size={34} text={percent(Math.round(chance * 100), lang)} fill={chance > 0.5 ? color.sauce : color.track} ink={chance > 0.5 ? '#fff' : color.ink} />
          </g>
        )
      })}
    </g>
  )
}

function Yours({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const others = GUESTS - 1
  const rows = [
    { name: w.any, n: pairs(GUESTS), v: double(GUESTS), tone: color.sauce, d: 0.4 },
    { name: w.yours, n: others, v: 1 - (364 / 365) ** others, tone: BLUE, d: 3.2 },
  ]
  return (
    <g>
      {rows.map(({ name, n, v, tone, d }, i) => {
        const grow = ease(clamp((time - at('yours') - d) / 1))
        return (
          <g key={i} opacity={ramp(time, at('yours') + d, 0.4)}>
            <text x={28} y={426 + i * 74} fontSize={fitSize(name, 27, 176)} fontWeight={700} fill={tone}>{name}</text>
            <text x={318} y={427 + i * 74} fontSize={fitSize(`${n} ${w.pairs}`, 28, 170)} fontWeight={700} textAnchor="middle" fill={color.ink}>{n} {lower(w.pairs, lang)}</text>
            <rect x={420} y={394 + i * 74} width={360} height={46} rx={5} fill={color.track} />
            <rect x={420} y={394 + i * 74} width={360 * v * grow} height={46} rx={5} fill={tone} />
            <text x={800} y={430 + i * 74} fontSize={36} fontWeight={750} fill={tone}>{nice(v, lang)}</text>
          </g>
        )
      })}
    </g>
  )
}
