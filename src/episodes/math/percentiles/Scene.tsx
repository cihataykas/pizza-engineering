import { fill, formatNumber, percent, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { NumberDisc } from '../../../shop/AlgorithmParts'
import { Board, RowLabel } from '../../../shop/Board'
import { MaskPizza, ServerBox, WallSheet } from '../../../shop/ChanceParts'
import { chartX, chartY, type ChartArea } from '../../../shop/Charts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const BLUE = '#2f7fb0'
const GOLD = '#b06f00'

/** Minutes that each guest waited, in the order in which they came. */
const WAITS = [5, 3, 40, 6, 2, 7, 4, 5, 10, 3, 6, 30, 4, 8, 2, 5, 7, 3, 6, 4] as const
/** The same evening in another shop. */
const OTHER = [4, 6, 3, 5, 8, 2, 4, 7, 5, 3, 6, 9, 4, 5, 3, 7, 6, 4, 5, 2] as const
const inOrder = (list: readonly number[]) => [...list].sort((a, b) => a - b)
/** The place in the line for p, counted from 1. This is the "nearest rank" rule. */
const rank = (n: number, p: number) => Math.ceil((p / 100) * n)
const percentile = (list: readonly number[], p: number) => inOrder(list)[rank(list.length, p) - 1]!
const mean = (list: readonly number[]) => list.reduce((a, b) => a + b, 0) / list.length
const SORTED = inOrder(WAITS)
/** The place of every guest once they stand in order. */
const PLACE = (() => {
  const order = WAITS.map((wait, i) => [wait, i] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  return WAITS.map((_, i) => order.findIndex(([, who]) => who === i))
})()

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  return (
    <>
      {time < at('rule') ? <Columns time={time} w={w} lang={lang} />
        : time < at('use1') ? <Queue time={time} />
        : time < at('use2') ? <Screen time={time} w={w} />
        : time < at('use3') ? <PageLoad time={time} />
        : time < at('few') ? <OneMore time={time} w={w} />
        : time < at('recap') ? <TwoShops time={time} w={w} />
        : <Columns time={time} w={w} lang={lang} />}
      <Board>
        {time < at('angry') ? <Mean time={time} w={w} />
          : time < at('sort') ? <Hidden time={time} w={w} />
          : time < at('name') ? <Row time={time} w={w} />
          : time < at('rule') ? <Ruler time={time} w={w} start={at('name')} />
          : time < at('use1') ? <Rule time={time} w={w} lang={lang} />
          : time < at('use2') ? <TwoNumbers time={time} w={w} lang={lang} />
          : time < at('use3') ? <Pages time={time} w={w} lang={lang} />
          : time < at('few') ? <Decide time={time} w={w} lang={lang} />
          : time < at('recap') ? <NoAverage time={time} w={w} lang={lang} />
          : <Ruler time={time} w={w} start={at('recap')} />}
      </Board>
      <Cut time={time} at={[at('rule'), at('use1'), at('use2'), at('use3'), at('few'), at('recap')]} />
    </>
  )
}

const FLOOR = 322
const UNIT = 5.1
const columnX = (place: number) => 72 + place * 43

/** Every guest sits on a column as high as the wait. Later the columns change their places. */
function Columns({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const recap = time >= at('recap')
  const sorted = (i: number) => (recap ? 1 : ease(clamp((time - at('sort') - 0.4 - i * 0.08) / 1.8)))
  const average = mean(WAITS)
  const line = recap ? 0 : ramp(time, at('open') + 3.4) * (1 - ramp(time, at('sort')))
  const angry = !recap && time >= at('angry') && time < at('sort')
  const half = during(script, time, 'middle', 'late')
  const late = during(script, time, 'late', 'name')
  const named = during(script, time, 'name', 'rule') + during(script, time, 'recap')
  const start = recap ? at('recap') : at('name')
  const [p50, p95] = [rank(WAITS.length, 50), rank(WAITS.length, 95)]
  return (
    <g>
      <PlainWall tint={recap ? '#d6e6c8' : '#ffe3b0'} />
      <rect x={36} y={FLOOR} width={888} height={14} rx={4} fill={color.woodDark} />
      <rect x={36} y={FLOOR - 2} width={888} height={7} rx={3} fill={color.wood} />
      {half + late > 0 && <rect x={columnX(0) - 22} y={62} width={(columnX((half ? p50 : p95) - 1) - columnX(0) + 43) * ease(ramp(time, at(half ? 'middle' : 'late') + 0.6, 1.4))} height={FLOOR - 64} rx={8} fill="#fffefa" opacity={0.75} />}
      {line > 0 && <path d={`M44 ${FLOOR - average * UNIT}H916`} stroke={color.ink} strokeWidth={4} strokeDasharray="13 9" opacity={line} />}
      {WAITS.map((wait, i) => {
        const x = mix(columnX(i), columnX(PLACE[i]!), sorted(i))
        const grow = recap ? 1 : ease(clamp((time - at('open') - 0.2 - i * 0.1) / 0.7))
        const high = wait * UNIT * grow
        const place = PLACE[i]! + 1
        const picked = (place === p50 && half + named > 0) || (place === p95 && late + named > 0)
        const bad = angry && wait >= 30
        return (
          <g key={i} transform={`translate(${x} ${FLOOR - 2})`}>
            <rect x={-15} y={-high} width={30} height={high} rx={3} fill={bad ? color.sauce : picked ? (place === p50 ? BLUE : color.sauce) : '#7fb79a'} stroke={picked ? color.ink : 'none'} strokeWidth={3} />
            <GuestHead x={0} y={-high - 17} look={i} r={16} />
            <text y={34} fontSize={22} fontWeight={700} textAnchor="middle" fill={bad ? color.sauce : color.ink} stroke="#fffefa" strokeWidth={5} paintOrder="stroke" opacity={grow}>{wait}</text>
          </g>
        )
      })}
      {line > 0 && (
        <g opacity={line}>
          <Plate x={352} y={150} size={27} text={`${w.average}: ${formatNumber(average, lang)} ${w.minutes}`} />
        </g>
      )}
      {angry && [40, 30].map((wait, k) => {
        const i = WAITS.indexOf(wait as 40 | 30)
        return <Bubble key={wait} x={columnX(i) + 22} y={FLOOR - wait * UNIT - 22} shift={52} text={`${wait} ${w.minutes}!`} size={25} opacity={ramp(time, at('angry') + 1.2 + k * 1)} />
      })}
      {(half + late > 0) && <Plate x={columnX((half ? p50 : p95) - 1) - (half ? 0 : 118)} y={half ? 200 : 118} size={27} text={fill(w.place, { n: half ? p50 : p95 })} fill={half ? BLUE : color.sauce} opacity={ramp(time, at(half ? 'middle' : 'late') + 1)} />}
      {named > 0 && (
        <g>
          <Plate x={300} y={56} size={42} text="Percentiles" opacity={ramp(time, start + 0.4)} />
          <g opacity={ramp(time, start + 2.4)}>
            <Plate x={columnX(p50 - 1)} y={190} size={32} text="p50" fill={BLUE} />
            <path d={`M${columnX(p50 - 1)} 220V248`} stroke={BLUE} strokeWidth={5} />
          </g>
          <g opacity={ramp(time, start + 3.6)}>
            <Plate x={columnX(p95 - 1) - 88} y={136} size={32} text="p95" fill={color.sauce} />
          </g>
        </g>
      )}
    </g>
  )
}

function Mean({ time, w }: { time: number; w: Words }) {
  const show = (d: number) => ramp(time, at('open') + d, 0.5)
  const sum = WAITS.reduce((a, b) => a + b, 0)
  return (
    <g direction="ltr" textAnchor="middle" fontWeight={750}>
      <g opacity={show(0.6)}>
        <text x={190} y={466} fontSize={54} fill={color.ink}>{sum} {w.minutes}</text>
        <text x={190} y={514} fontSize={26} fill={color.inkSoft}>{w.all}</text>
      </g>
      <g opacity={show(2.2)}>
        <text x={376} y={466} fontSize={50} fill={color.ink}>÷</text>
        <text x={500} y={466} fontSize={54} fill={color.leaf}>{WAITS.length}</text>
        <text x={500} y={514} fontSize={26} fill={color.leaf}>{w.guests}</text>
      </g>
      <g opacity={show(3.6)}>
        <text x={616} y={466} fontSize={50} fill={color.ink}>=</text>
        <Node x={792} y={450} width={220} height={84} size={48} text={`${mean(WAITS)} ${w.minutes}`} fill={color.ink} ink="#fff" />
      </g>
    </g>
  )
}

function Hidden({ time, w }: { time: number; w: Words }) {
  const x = (m: number) => 190 + m * 15
  const rows = [{ name: w.average, v: mean(WAITS), tone: color.ink, d: 0 }, { name: '', v: 30, tone: color.sauce, d: 1.2 }, { name: '', v: 40, tone: color.sauce, d: 2.2 }]
  return (
    <g>
      {rows.map(({ name, v, tone, d }, i) => (
        <g key={i} opacity={ramp(time, at('angry') + d, 0.4)}>
          {i === 0 ? <RowLabel y={418}>{name}</RowLabel> : <GuestHead x={150} y={409 + i * 48} look={WAITS.indexOf(v as 30 | 40)} r={19} />}
          <rect x={190} y={392 + i * 48} width={(x(v) - 190) * ease(ramp(time, at('angry') + d, 0.8))} height={34} rx={4} fill={tone} />
          <text x={x(v) + 14} y={419 + i * 48} fontSize={30} fontWeight={750} fill={tone}>{v} {w.minutes}</text>
        </g>
      ))}
    </g>
  )
}

/** The twenty numbers in order. */
function Row({ time, w }: { time: number; w: Words }) {
  const shown = clamp((time - at('sort') - 0.6) / 0.17, 0, 20)
  const middle = time >= at('middle')
  const late = time >= at('late')
  const p = late ? 95 : 50
  const n = rank(WAITS.length, p)
  const from = late ? at('late') : at('middle')
  const x = (i: number) => 42 + i * 46.2
  return (
    <g>
      {SORTED.map((wait, i) => i < shown && (
        <g key={i}>
          <rect x={x(i) - 20} y={418} width={40} height={48} rx={5} fill={middle && i === n - 1 ? (late ? color.sauce : BLUE) : middle && i < n ? '#d6ebe0' : color.track} />
          <text x={x(i)} y={451} fontSize={25} fontWeight={750} textAnchor="middle" fill={middle && i === n - 1 ? '#fff' : color.ink}>{wait}</text>
          <text x={x(i)} y={404} fontSize={20} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{i + 1}</text>
        </g>
      ))}
      {middle && (
        <g opacity={ramp(time, from + 1.2)}>
          <path d={`M${x(0) - 18} 478V488H${x(n - 1) + 18}V478`} stroke={late ? color.sauce : BLUE} strokeWidth={4} fill="none" strokeLinejoin="round" />
          <text x={(x(0) + x(n - 1)) / 2} y={522} fontSize={28} fontWeight={750} textAnchor="middle" fill={late ? color.sauce : BLUE}>{late ? w.most : w.half}: ≤ {SORTED[n - 1]} {w.minutes}</text>
        </g>
      )}
    </g>
  )
}

/** From 0% to 100% of the guests, with the two places on it. */
function Ruler({ time, w, start }: { time: number; w: Words; start: number }) {
  const x = (p: number) => 70 + p * 8.2
  return (
    <g>
      <rect x={x(0)} y={446} width={820} height={18} rx={9} fill={color.track} />
      <rect x={x(0)} y={446} width={8.2 * mix(0, 95, ease(clamp((time - start - 0.4) / 3.4)))} height={18} rx={9} fill={color.leaf} />
      {[0, 25, 50, 75, 100].map((p) => <text key={p} x={x(p)} y={508} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{p}</text>)}
      {[{ p: 50, tone: BLUE, d: 2.4 }, { p: 95, tone: color.sauce, d: 3.8 }].map(({ p, tone, d }) => (
        <g key={p} opacity={ramp(time, start + d)}>
          <path d={`M${x(p)} 432V476`} stroke={tone} strokeWidth={7} strokeLinecap="round" />
          <Node x={x(p) - (p === 95 ? 60 : 0)} y={406} width={230} height={50} size={30} text={`p${p}: ${percentile(WAITS, p)} ${w.minutes}`} fill={tone} ink="#fff" />
        </g>
      ))}
    </g>
  )
}

/** All twenty in a line. A light walks along to number 19. */
function Queue({ time }: { time: number }) {
  const n = rank(WAITS.length, 95)
  const now = Math.min(n, 1 + Math.floor(clamp((time - at('rule') - 1.4) / 3) * (n - 1)))
  const mood = (i: number) => (SORTED[i]! >= 30 ? -0.8 : 0.7)
  return (
    <g>
      <PlainWall tint="#cfe6f2" />
      {SORTED.map((_, i) => {
        const place = i + 1
        const back = i % 2 === 1
        const x = 44 + i * 46
        const y = back ? 306 : 358
        return !back ? null : <Person key={i} x={x} y={y} look={WAITS.findIndex((_, who) => PLACE[who] === i) % 7} time={time + i} mood={mood(i)} scale={0.62} opacity={place <= now ? 1 : 0.85} />
      })}
      {SORTED.map((_, i) => (i % 2 ? null : <Person key={i} x={44 + i * 46} y={358} look={WAITS.findIndex((_, who) => PLACE[who] === i) % 7} time={time + i} mood={mood(i)} scale={0.62} />))}
      {SORTED.map((_, i) => {
        const on = i + 1 === now
        return <NumberDisc key={i} x={44 + i * 46} y={on ? 116 : 140} r={on ? 27 : 18} text={`${i + 1}`} fill={on ? color.sauce : i + 1 < now ? color.leaf : '#9fb3ad'} />
      })}
      {now === n && <path d={`M${44 + (n - 1) * 46} 148v26m-11-12l11 12l11-12`} stroke={color.sauce} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  )
}

function Rule({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('rule') + d, 0.5)
  const n = rank(WAITS.length, 95)
  return (
    <g direction="ltr">
      <Node x={128} y={452} width={156} height={80} size={42} text={percent(95, lang)} fill="#fbe3df" ink={color.sauce} opacity={show(0.4)} />
      <text x={238} y={468} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={show(1.4)}>×</text>
      <Node x={328} y={452} width={116} height={80} size={42} text={`${WAITS.length}`} opacity={show(1.4)} />
      <text x={420} y={468} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={show(2.6)}>=</text>
      <Node x={514} y={452} width={116} height={80} size={48} text={`${n}`} fill={color.sauce} ink="#fff" opacity={show(2.6)} />
      <Arrow from={[590, 452]} to={[668, 452]} opacity={show(4.2)} width={7} />
      <Node x={800} y={452} width={220} height={80} size={42} text={`${percentile(WAITS, 95)} ${w.minutes}`} fill="#fff" stroke={color.sauce} ink={color.sauce} opacity={show(4.4)} />
    </g>
  )
}

/** 200 answers of a server in each minute, in milliseconds. From minute 14 on, a few of them hang. */
const noise = (i: number) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1
const answers = (minute: number) => {
  const hang = minute >= 14 ? 0.05 : 0.004
  return Array.from({ length: 200 }, (_, k) => {
    const [a, b] = [noise(minute * 211 + k), noise(minute * 97 + k * 3 + 0.5)]
    return a < hang ? 500 + b * 420 : 45 + b * 50
  })
}
const MINUTES = Array.from({ length: 31 }, (_, m) => answers(m))
const LINES = { p50: MINUTES.map((list) => percentile(list, 50)), p99: MINUTES.map((list) => percentile(list, 99)) }
const minuteAt = (time: number) => clamp((time - at('use1') - 0.4) / 5) * 30
const lineTo = (area: ChartArea, list: readonly number[], to: number) => {
  const end = Math.floor(to)
  const points = list.slice(0, end + 1).map((v, i) => [chartX(area, i), chartY(area, v)] as const)
  if (end < list.length - 1) points.push([chartX(area, to), chartY(area, mix(list[end]!, list[end + 1]!, to - end))])
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
}

function Screen({ time, w }: { time: number; w: Words }) {
  const m = minuteAt(time)
  const area: ChartArea = { x: 84, y: 44, width: 560, height: 130, maxX: 30, maxY: 950 }
  const trouble = m > 16
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      <Bench x={230} width={710} />
      <Person x={118} y={362} look={2} time={time} mood={trouble ? -0.5 : 0.7} arms={trouble ? 'point' : 'down'} />
      <Monitor x={586} y={COUNTER_Y - 2} width={690} height={206}>
        <text x={84} y={30} fontSize={fitSize(`${w.times} (ms)`, 23, 280)} fontWeight={700} fill={color.ink}>{w.times} (ms)</text>
        {[0, 500].map((v) => (
          <g key={v}>
            <path d={`M84 ${chartY(area, v)}H644`} stroke={v ? color.track : color.ink} strokeWidth={v ? 3 : 4} />
            <text x={72} y={chartY(area, v) + 8} fontSize={22} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{v}</text>
          </g>
        ))}
        <path d={lineTo(area, LINES.p99, m)} stroke={color.sauce} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d={lineTo(area, LINES.p50, m)} stroke={BLUE} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <Node x={616} y={24} width={78} height={34} size={25} text="p99" fill={color.sauce} ink="#fff" />
        <Node x={528} y={24} width={78} height={34} size={25} text="p50" fill={BLUE} ink="#fff" />
      </Monitor>
    </g>
  )
}

function TwoNumbers({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const m = Math.floor(minuteAt(time))
  const rows = [{ name: 'p50', v: LINES.p50[m]!, tone: BLUE, note: w.calm }, { name: 'p99', v: LINES.p99[m]!, tone: color.sauce, note: w.trouble }]
  return (
    <g>
      {rows.map(({ name, v, tone, note }, i) => (
        <g key={name}>
          <Node x={78} y={418 + i * 74} width={104} height={50} size={32} text={name} fill={tone} ink="#fff" />
          <rect x={160} y={394 + i * 74} width={420} height={48} rx={5} fill={color.track} />
          <rect x={160} y={394 + i * 74} width={(420 * v) / 950} height={48} rx={5} fill={tone} />
          <text x={602} y={430 + i * 74} fontSize={35} fontWeight={750} fill={tone} direction="ltr">{formatNumber(Math.round(v), lang)} ms</text>
          <text x={932} y={429 + i * 74} fontSize={fitSize(note, 28, 156)} fontWeight={700} textAnchor="end" fill={color.ink} opacity={i ? (v > 400 ? 1 : 0) : ramp(time, at('use1') + 1.6)}>{note}</text>
        </g>
      ))}
    </g>
  )
}

const FARM = 20
const SLOW = 0.01
/** Three loads of the page. In the second one, server 14 is slow. */
const LOADS = [-1, 13, -1] as const

function PageLoad({ time }: { time: number }) {
  const t = clamp((time - at('use2') - 0.4) / 1.9, 0, 2.999)
  const turn = Math.floor(t)
  const part = t - turn
  const slow = LOADS[turn]!
  const got = (i: number) => (i === slow ? clamp((part - 0.82) / 0.1) : clamp((part - 0.1 - noise(i + turn * 31) * 0.3) / 0.1))
  const done = Array.from({ length: FARM }, (_, i) => got(i)).filter((g) => g >= 1).length
  const ready = done === FARM
  return (
    <g>
      <PlainWall tint="#cfe6f2" />
      <Bench x={24} width={350} />
      <Monitor x={198} y={COUNTER_Y - 2} width={290} height={180}>
        <rect width={290} height={32} fill={slow >= 0 && !ready ? '#d9930d' : color.counter} />
        {Array.from({ length: FARM }, (_, i) => {
          const [x, y] = [14 + (i % 5) * 54, 42 + Math.floor(i / 5) * 34]
          return <rect key={i} x={x} y={y} width={46} height={27} rx={4} fill={got(i) >= 1 ? '#8fcbab' : color.track} />
        })}
        {ready && <g><rect x={82} y={48} width={126} height={118} rx={10} fill="#fffefa" /><MaskPizza x={145} y={107} r={50} mask={0b11} /></g>}
      </Monitor>
      {slow >= 0 && part > 0.45 && !ready && (
        <g transform="translate(198 118)">
          <circle r={42} fill="#fffefa" stroke={color.ink} strokeWidth={6} />
          <path d="M0 0V-26" stroke={color.sauce} strokeWidth={6} strokeLinecap="round" transform={`rotate(${part * 900})`} />
          <circle r={5} fill={color.ink} />
        </g>
      )}
      {Array.from({ length: FARM }, (_, i) => {
        const [x, y] = [482 + (i % 5) * 104, 86 + Math.floor(i / 5) * 78]
        const waiting = i === slow && got(i) < 1 && part > 0.4
        return (
          <g key={i}>
            <ServerBox x={x} y={y} width={92} height={62} time={time} tone={waiting ? GOLD : '#33474b'} text={`${i + 1}`} load={got(i) * 0.88} />
            {waiting && <rect x={x - 50} y={y - 66} width={100} height={70} rx={9} fill="none" stroke={color.sauce} strokeWidth={5} />}
          </g>
        )
      })}
    </g>
  )
}

/** 100 pages. About 18 of them hit at least one slow server. */
const SLOW_PAGES = Math.round((1 - (1 - SLOW) ** FARM) * 100)
const PAGE_ORDER = Array.from({ length: 100 }, (_, i) => i).sort((a, b) => noise(a + 7) - noise(b + 7))

function Pages({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = clamp((time - at('use2') - 2.4) / 2.6) * SLOW_PAGES
  const bad = new Set(PAGE_ORDER.slice(0, Math.round(show)))
  return (
    <g>
      {Array.from({ length: 100 }, (_, i) => {
        const [x, y] = [36 + (i % 25) * 21.5, 390 + Math.floor(i / 25) * 35]
        const slow = bad.has(i)
        return (
          <g key={i}>
            <rect x={x} y={y} width={17} height={28} rx={3} fill={slow ? color.sauce : '#b9dcc9'} />
            {slow && <path d={`M${x + 4} ${y + 8}h9l-9 12h9Z`} fill="none" stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />}
          </g>
        )
      })}
      <text x={600} y={422} fontSize={27} fontWeight={650} fill={color.ink}>{w.pages}</text>
      <text x={600} y={490} fontSize={fitSize(`≈ ${Math.round(show)} ${w.slow}`, 52, 330)} fontWeight={750} fill={color.sauce} opacity={show > 0 ? 1 : 0} direction="ltr">≈ {formatNumber(Math.round(show), lang)} {w.slow}</text>
    </g>
  )
}

/** The p95 of the last minutes, in milliseconds. A third server starts when it is over the line. */
const LIMIT = 300
const START_AT = 16
const loadLine = Array.from({ length: 31 }, (_, m) => {
  const climb = 130 + 250 / (1 + Math.exp(-(Math.min(m, START_AT + 1) - 11) / 2.4))
  const after = m > START_AT + 1 ? (climb - 170) * (1 - Math.exp(-(m - START_AT - 1) / 2.2)) : 0
  return climb - after + (noise(m + 3) - 0.5) * 26
})
const decideAt = (time: number) => clamp((time - at('use3') - 0.4) / 4.8) * 30

function OneMore({ time, w }: { time: number; w: Words }) {
  const m = decideAt(time)
  const area: ChartArea = { x: 96, y: 74, width: 420, height: 200, maxX: 30, maxY: 440 }
  const third = ease(clamp((m - START_AT) / 2.5))
  const over = loadLine[Math.floor(m)]! > LIMIT
  return (
    <g>
      <PlainWall tint="#e6dcf2" />
      <WallSheet x={30} y={18} width={520} height={326} />
      <Node x={150} y={48} width={90} height={38} size={27} text="p95" fill={color.sauce} ink="#fff" />
      <path d={`M96 64V274H526`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M96 ${chartY(area, LIMIT)}H526`} stroke={color.ink} strokeWidth={4} strokeDasharray="12 8" />
      <text x={526} y={chartY(area, LIMIT) - 12} fontSize={24} fontWeight={700} textAnchor="end" fill={color.ink}>{w.limit}</text>
      <path d={lineTo(area, loadLine, m)} stroke={color.sauce} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={chartX(area, m)} cy={chartY(area, mix(loadLine[Math.floor(m)]!, loadLine[Math.min(30, Math.floor(m) + 1)]!, m % 1))} r={10} fill={over ? color.sauce : color.leaf} stroke="#fffefa" strokeWidth={3} />
      <text x={311} y={320} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{Math.floor(m)} {w.minutes}</text>
      <Bench x={600} width={340} />
      <ServerBox x={690} y={COUNTER_Y - 2} width={140} height={70} time={time} load={over ? 0.97 : m > START_AT ? 0.55 : 0.4 + m * 0.03} text="1" />
      <ServerBox x={850} y={COUNTER_Y - 2} width={140} height={70} time={time} load={over ? 0.95 : m > START_AT ? 0.52 : 0.38 + m * 0.03} text="2" />
      <g transform={`translate(0 ${(1 - third) * -60})`}><ServerBox x={770} y={COUNTER_Y - 74} width={140} height={70} time={time} load={0.5} text="3" tone={color.counter} opacity={third} /></g>
      <text x={866} y={COUNTER_Y - 96} fontSize={56} fontWeight={750} fill={color.leaf} opacity={third}>+1</text>
    </g>
  )
}

function Decide({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const m = decideAt(time)
  const now = Math.round(loadLine[Math.floor(m)]!)
  const over = now > LIMIT
  const third = m >= START_AT + 1
  return (
    <g>
      <Node x={78} y={456} width={104} height={56} size={34} text="p95" fill={color.sauce} ink="#fff" />
      <text x={158} y={472} fontSize={46} fontWeight={750} fill={over ? color.sauce : color.leaf} direction="ltr">{now} ms</text>
      <text x={392} y={472} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink}>{over ? '>' : '<'}</text>
      <text x={438} y={472} fontSize={fitSize(`${w.limit}: ${LIMIT} ms`, 32, 210)} fontWeight={700} fill={color.ink} direction="ltr">{w.limit}: {formatNumber(LIMIT, lang)} ms</text>
      <Mark x={690} y={458} ok={!over} r={25} />
      <text x={836} y={418} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.servers}</text>
      <Node x={836} y={474} width={130} height={76} size={52} text={third ? '3' : '2'} fill={third ? color.leaf : color.track} ink={third ? '#fff' : color.ink} />
    </g>
  )
}

const BOTH = inOrder([...WAITS, ...OTHER])

/** Two shops with 20 guests each. Then all 40 in one line. */
function TwoShops({ time, w }: { time: number; w: Words }) {
  const start = at('few')
  const join = ease(clamp((time - start - 3.2) / 1.6))
  const groups = [{ list: SORTED, x: 74, name: w.shopA }, { list: inOrder(OTHER), x: 516, name: w.shopB }]
  const unit = 5.6
  const all = groups.flatMap(({ list, x }, g) => list.map((wait, i) => ({ wait, x: x + i * 20, g, i }))).sort((a, b) => a.wait - b.wait || a.g - b.g || a.i - b.i)
  const n = rank(BOTH.length, 95)
  return (
    <g>
      <PlainWall tint="#ffe3b0" />
      <rect x={36} y={FLOOR} width={888} height={14} rx={4} fill={color.woodDark} />
      <rect x={36} y={FLOOR - 2} width={888} height={7} rx={3} fill={color.wood} />
      {all.map(({ wait, x, g, i }, place) => {
        const now = mix(x, 74 + place * 20.9, join)
        const picked = join < 0.5 ? i === rank(20, 95) - 1 : place === n - 1
        return (
          <g key={`${g}${i}`}>
            <rect x={now - 8} y={FLOOR - 2 - wait * unit} width={16} height={wait * unit} rx={2} fill={picked ? color.sauce : g ? '#d9a441' : '#7fb79a'} />
            <circle cx={now} cy={FLOOR - 11 - wait * unit} r={8} fill={picked ? color.sauce : g ? GOLD : color.leaf} />
          </g>
        )
      })}
      {groups.map(({ list, x, name }, g) => (
        <g key={g} opacity={1 - join}>
          <Plate x={x + 130} y={90} size={29} text={name} fill={g ? GOLD : color.leaf} />
          <Plate x={x + 300} y={(g ? FLOOR - 100 : FLOOR - 30 * unit) - 10} size={24} text={`p95: ${percentile(list, 95)}`} fill={color.sauce} />
        </g>
      ))}
      <g opacity={ramp(join, 0.8, 0.2)}>
        <Plate x={300} y={90} size={32} text={w.line} />
        <Plate x={74 + (n - 1) * 20.9 - 72} y={FLOOR - BOTH[n - 1]! * unit - 62} size={26} text={`p95: ${BOTH[n - 1]}`} fill={color.sauce} />
      </g>
    </g>
  )
}

function NoAverage({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('few') + d, 0.5)
  const [a, b] = [percentile(WAITS, 95), percentile(OTHER, 95)]
  return (
    <g direction="ltr">
      <g opacity={show(0.6)}>
        <Node x={250} y={422} width={400} height={64} size={36} text={`(${a} + ${b}) ÷ 2 = ${formatNumber((a + b) / 2, lang)}`} fill="#fbe3df" ink={color.sauce} />
        <Mark x={490} y={422} ok={false} r={23} opacity={show(2)} />
      </g>
      <g opacity={show(4.4)}>
        <Node x={250} y={498} width={400} height={64} size={36} text={`p95 = ${percentile(BOTH, 95)} ${w.minutes}`} fill="#d6ebe0" ink={color.leaf} />
        <Mark x={490} y={498} ok r={23} />
        <text x={540} y={509} fontSize={fitSize(`${w.line}: ${BOTH.length} ${w.guests}`, 29, 380)} fontWeight={700} fill={color.ink}>{w.line}: {BOTH.length} {w.guests}</text>
      </g>
    </g>
  )
}
