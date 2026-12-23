import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { MapHouse, NumberDisc, Scooter } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
type Point = readonly [x: number, y: number]
type House = 'S' | 'A' | 'B' | 'C' | 'G'

/** S is our shop. */
const PLACES: Record<House, Point> = { S: [292, 186], A: [510, 164], B: [392, 292], C: [684, 214], G: [876, 186] }
/** Two houses, the minutes between them, and the bends of the street. */
interface Street { from: House; to: House; minutes: number; bends: readonly Point[]; label: Point }
const STREETS: readonly Street[] = [
  { from: 'S', to: 'B', minutes: 1, bends: [], label: [338, 246] },
  { from: 'S', to: 'A', minutes: 4, bends: [], label: [402, 172] },
  { from: 'S', to: 'G', minutes: 10, bends: [[306, 104], [366, 60], [800, 60], [860, 104]], label: [590, 60] },
  { from: 'B', to: 'A', minutes: 2, bends: [], label: [452, 230] },
  { from: 'B', to: 'C', minutes: 6, bends: [[480, 318], [606, 312]], label: [548, 316] },
  { from: 'A', to: 'C', minutes: 2, bends: [], label: [598, 190] },
  { from: 'C', to: 'G', minutes: 2, bends: [], label: [782, 200] },
]
const HOUSES: readonly Exclude<House, 'S'>[] = ['A', 'B', 'C', 'G']

/** `settle`: the closest open house is certain. `try`: its neighbor may get a better time. */
interface Event { kind: 'settle' | 'try'; house: House; by?: House; minutes: number; better?: boolean }
interface Row { minutes: number; via?: House; before?: number; certain: boolean }
type Table = Partial<Record<House, Row>>

function dijkstra(start: House) {
  const table: Table = { [start]: { minutes: 0, certain: false } }
  const events: Event[] = []
  const tables: Table[] = []
  const note = (event: Event) => {
    events.push(event)
    tables.push(Object.fromEntries(Object.entries(table).map(([house, row]) => [house, { ...row }])))
  }
  for (;;) {
    const open = (Object.keys(table) as House[]).filter((house) => !table[house]!.certain)
    if (open.length === 0) return { events, tables }
    const closest = open.reduce((a, b) => (table[a]!.minutes <= table[b]!.minutes ? a : b))
    table[closest]!.certain = true
    note({ kind: 'settle', house: closest, minutes: table[closest]!.minutes })
    for (const street of STREETS) {
      const next = street.from === closest ? street.to : street.to === closest ? street.from : undefined
      if (!next || table[next]?.certain) continue
      const minutes = table[closest]!.minutes + street.minutes
      const old = table[next]
      const better = !old || minutes < old.minutes
      if (better) table[next] = { minutes, via: closest, before: old?.minutes, certain: false }
      note({ kind: 'try', house: next, by: closest, minutes, better })
    }
  }
}
const { events: EVENTS, tables: TABLES } = dijkstra('S')
const RESULT = TABLES.at(-1)!
/** From the goal back to the shop, over the "via" of each house. */
const WAY = (() => {
  const way: House[] = ['G']
  while (way[0] !== 'S') way.unshift(RESULT[way[0]!]!.via!)
  return way
})()

/** Every way from S to G that visits no house twice. */
function allWays(way: House[] = ['S'], minutes = 0): { way: House[]; minutes: number }[] {
  const here = way.at(-1)!
  if (here === 'G') return [{ way, minutes }]
  return STREETS.flatMap((street) => {
    const next = street.from === here ? street.to : street.to === here ? street.from : undefined
    return next && !way.includes(next) ? allWays([...way, next], minutes + street.minutes) : []
  })
}
const WAYS = allWays()

/** settle S, B, A, G | settle B, A, C | settle A, C | settle C, G | settle G */
const TIMES = [at('start') + 0.2, at('start') + 1.6, at('start') + 2.8, at('start') + 3.6, at('start') + 5.2, at('better') + 0.8, at('better') + 3.4, at('go') + 0.6, at('go') + 1.6, at('go') + 2.7, at('go') + 3.7, at('go') + 4.7]
const REPLAY = EVENTS.map((_, i) => at('name') + 0.3 + i * 0.44)
const RECAP = EVENTS.map((_, i) => at('recap') + 0.1 + i * 0.4)

const line = (points: readonly Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')
const pointsOf = (street: Street): Point[] => [PLACES[street.from], ...street.bends, PLACES[street.to]]
const streetOf = (a: House, b: House) => STREETS.find((street) => (street.from === a && street.to === b) || (street.from === b && street.to === a))!
const along = (a: House, b: House): Point[] => (streetOf(a, b).from === a ? pointsOf(streetOf(a, b)) : pointsOf(streetOf(a, b)).reverse())

/** The place after a part of a line. */
function placeOn(points: readonly Point[], part: number): Point {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i]![0], y - points[i]![1]))
  const target = clamp(part) * lengths.reduce((sum, n) => sum + n, 0)
  const before = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, n) => sum + n, 0))
  const i = Math.max(0, before.findLastIndex((n) => n <= target))
  const go = clamp((target - before[i]!) / lengths[i]!)
  return [mix(points[i]![0], points[i + 1]![0], go), mix(points[i]![1], points[i + 1]![1], go)]
}

/** What is known when B, the closest house, becomes certain. */
const FIRST = TABLES[EVENTS.findIndex((event) => event.kind === 'settle' && event.house === 'B')]!

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  if (time >= at('maps') && time < at('minus')) return <City time={time} w={w} />
  if (time >= at('minus') && time < at('recap')) return <Minus time={time} w={w} />

  const starts = time < at('start') ? undefined : time < at('name') ? TIMES : time < at('certain') ? REPLAY : time >= at('recap') ? RECAP : undefined
  const why = time >= at('certain') && time < at('streets')
  const k = starts ? starts.findLastIndex((start) => start <= time) : -1
  const event = EVENTS[k]
  const table: Table = time < at('start') ? {} : why ? FIRST : starts ? (TABLES[k] ?? {}) : RESULT
  const ride = time >= at('streets') && time < at('maps')
  const wayNow = time >= at('all') && time < at('start') ? WAYS[Math.floor(clamp((time - at('all') - 0.3) / 0.8, 0, WAYS.length - 1))]!.way : undefined
  const active = (street: Street) => {
    const has = (a?: House, b?: House) => (street.from === a && street.to === b) || (street.from === b && street.to === a)
    if (wayNow) return wayNow.some((house, i) => i > 0 && has(wayNow[i - 1], house))
    if (event?.kind === 'try') return has(event.by, event.house)
    if (time < at('map')) return has('S', 'G')
    if (why) return street.from === 'S'
    if (ride || (time >= at('go') + 5 && time < at('name'))) return WAY.some((house, i) => i > 0 && has(WAY[i - 1], house))
    return false
  }
  // One minute on the map takes the same time on every street.
  const minute = clamp((time - at('streets') - 0.6) / 0.72, 0, RESULT.G!.minutes)
  const leg = Math.max(1, WAY.findLastIndex((house, i) => i < WAY.length - 1 && RESULT[house]!.minutes <= minute) + 1)
  const [sx, sy] = placeOn(along(WAY[leg - 1]!, WAY[leg]!), (leg === WAY.length - 1 ? 0.68 : 1) * (minute - RESULT[WAY[leg - 1]!]!.minutes) / streetOf(WAY[leg - 1]!, WAY[leg]!).minutes)

  return (
    <>
      <PlainWall tint="#f1cfd8" />
      <Paper />
      {STREETS.map((street) => {
        const direct = street.to === 'G' && street.from === 'S'
        const seen = direct ? 1 : time < at('map') ? 0.18 : 1
        const on = active(street)
        return (
          <g key={street.from + street.to} opacity={seen} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={line(pointsOf(street))} stroke="#8d9a96" strokeWidth={20} />
            <path d={line(pointsOf(street))} stroke={on ? color.cheese : '#fff'} strokeWidth={on ? 13 : 12} />
          </g>
        )
      })}
      {STREETS.map((street, i) => {
        const direct = street.to === 'G' && street.from === 'S'
        const shown = direct ? ramp(time, at('open') + 2.6) : ramp(time, at('map') + 1.6 + i * 0.45)
        const least = why && street.minutes === 1 && street.from === 'S'
        return <NumberDisc key={i} x={street.label[0]} y={street.label[1] + (ride && active(street) ? 35 : 0)} r={19} text={`${street.minutes}`} fill={active(street) ? (least ? color.leaf : color.sauce) : color.ink} opacity={shown} />
      })}
      {(['S', ...HOUSES] as const).map((house) => {
        const row = table[house]
        const [x, y] = PLACES[house]
        const goal = house === 'G'
        return (
          <g key={house} opacity={time < at('map') && house !== 'S' && !goal ? 0.25 : 1}>
            <MapHouse x={x} y={y} letter={house === 'S' ? undefined : house} glow={event && ((event.kind === 'settle' && event.house === house) || event.by === house) ? 1 : 0} tone={row?.certain && house !== 'S' ? '#a6d9b4' : undefined} size={0.92} />
            {row?.certain && house !== 'S' && <Mark x={x + 32} y={y - 30} ok r={14} />}
          </g>
        )
      })}
      {ride && <Scooter x={sx} y={sy + 6} time={time} size={0.62} moving={minute > 0 && minute < RESULT.G!.minutes} />}
      <Person x={98} y={362} look={WAITER} time={time} mood={time < at('map') ? -0.5 : time < at('start') && time >= at('all') ? -0.3 : 0.7} arms={time < at('map') ? 'hold' : 'point'} />
      {time < at('map') && <Pizza x={98} y={266} size={30} order={0} baked={0.9} />}
      <Bubble x={98} y={164} text={w.cold} opacity={ramp(time, at('open') + 3.6) * show('open', 'map')} />
      <Plate x={99} y={44} size={30} text="Dijkstra" opacity={show('certain', 'streets') + show('recap')} />
      <Plate x={690} y={104} size={22} text="Dijkstra’s algorithm" opacity={show('name', 'certain')} />
      <Plate x={99} y={44} size={30} text="1956" fill={color.sauce} opacity={ramp(time, at('name') + 3.6) * show('name', 'certain')} />

      <Board>
        {time < at('map') ? <Direct time={time} w={w} />
          : time < at('all') ? <StreetList time={time} w={w} />
          : time < at('start') ? <Ways time={time} w={w} />
          : why ? <Why time={time} w={w} />
          : ride ? <Compare minute={minute} w={w} />
          : <TimeTable table={table} event={event} w={w} fresh={event ? ramp(time, starts![k]!, 0.35) : 1} />}
      </Board>
      <Cut time={time} at={[at('start'), at('name'), at('certain'), at('streets'), at('maps'), at('recap')]} />
    </>
  )
}

/** The map: a big sheet on the wall. */
function Paper() {
  return (
    <g>
      <rect x={206} y={22} width={736} height={332} rx={5} fill="#0d231e" opacity={0.2} />
      <rect x={202} y={16} width={736} height={332} rx={5} fill="#e5efd6" />
      <path d="M202 250Q300 330 330 348H207Q202 348 202 343ZM700 348Q760 270 938 262V343Q938 348 933 348ZM560 90Q640 86 700 120T600 134Z" fill="#cfe3b6" />
      <path d="M386 16V348M570 16V348M754 16V348" stroke="#0d231e" strokeOpacity={0.07} strokeWidth={3} />
      {[222, 918].map((x) => <circle key={x} cx={x} cy={34} r={8} fill={color.sauce} />)}
    </g>
  )
}

function Direct({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <MapHouse x={90} y={452} size={1.15} />
      <Tally x={156} y={426} total={10} done={(time - at('open') - 1.6) / 0.3} size={48} gap={10} fill={color.sauce} />
      <MapHouse x={786} y={452} letter="G" size={1.15} />
      <text x={840} y={463} fontSize={fitSize(`10 ${w.min}`, 32, 98)} fontWeight={750} fill={color.sauce} opacity={ramp(time, at('open') + 4.4)}>10 {w.min}</text>
    </g>
  )
}

function StreetList({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <text x={28} y={462} fontSize={fitSize(w.streets, 27, 130)} fontWeight={650} fill={color.ink}>{w.streets}</text>
      {STREETS.map((street, i) => (
        <g key={i} opacity={street.minutes === 10 ? 1 : ramp(time, at('map') + 1.6 + i * 0.45)}>
          <rect x={170 + i * 110} y={392} width={98} height={122} rx={8} fill={color.track} />
          <text x={219 + i * 110} y={430} fontSize={28} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{street.from}–{street.to}</text>
          <text x={219 + i * 110} y={492} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>{street.minutes}</text>
        </g>
      ))}
    </g>
  )
}

function Ways({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {WAYS.map(({ way, minutes }, i) => (
        <g key={i} opacity={ramp(time, at('all') + 0.3 + i * 0.8, 0.3)}>
          <rect x={24 + i * 146} y={390} width={136} height={124} rx={8} fill={color.track} />
          <text x={92 + i * 146} y={430} fontSize={fitSize(way.join('–'), 26, 112)} fontWeight={650} textAnchor="middle" fill={color.ink}>{way.join('–')}</text>
          <text x={92 + i * 146} y={492} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink}>{minutes}</text>
        </g>
      ))}
      <Node x={850} y={452} width={170} height={124} size={26} text={`… ${w.many}`} fill={color.sauce} ink="#fff" opacity={ramp(time, at('all') + 4.4)} />
    </g>
  )
}

const COLUMNS = HOUSES.map((_, i) => 252 + i * 196)

/** What is known so far about each house. */
function TimeTable({ table, event, w, fresh }: { table: Table; event?: Event; w: Words; fresh: number }) {
  return (
    <g>
      <text x={28} y={446} fontSize={fitSize(w.minutes, 26, 130)} fontWeight={650} fill={color.ink}>{w.minutes}</text>
      <text x={28} y={512} fontSize={fitSize(w.via, 26, 130)} fontWeight={650} fill={color.inkSoft}>{w.via}</text>
      {HOUSES.map((house, i) => {
        const row = table[house]
        const x = COLUMNS[i]!
        const now = event?.house === house
        const changed = now && event.kind === 'try' && event.better
        return (
          <g key={house}>
            <rect x={x - 90} y={380} width={180} height={150} rx={9} fill={row?.certain ? '#d6ebe0' : color.track} stroke={now ? '#d9930d' : 'none'} strokeWidth={5} />
            <text x={x - 64} y={418} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{house}</text>
            {row ? (
              <g opacity={changed ? fresh : 1}>
                <text x={x + 14} y={458} fontSize={56} fontWeight={750} textAnchor="middle" fill={row.certain ? color.leaf : color.ink}>{row.minutes}</text>
                <text x={x + 14} y={512} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{row.via}</text>
              </g>
            ) : <text x={x + 14} y={456} fontSize={48} fontWeight={700} textAnchor="middle" fill={color.muted}>?</text>}
            {row?.before !== undefined && (
              <g>
                <text x={x + 67} y={414} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{row.before}</text>
                <path d={`M${x + 48} 414L${x + 86} 396`} stroke={color.sauce} strokeWidth={4.5} strokeLinecap="round" />
              </g>
            )}
            {row?.certain && <Mark x={x + 66} y={502} ok r={16} />}
          </g>
        )
      })}
    </g>
  )
}

/** Three ways to begin. Two of them have used more than one minute already after their first street. */
function Why({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {STREETS.filter((street) => street.from === 'S').map((street, i) => {
        const y = 404 + i * 49
        const seen = ramp(time, at('certain') + 0.6 + i * 0.9)
        const least = street.minutes === 1
        return (
          <g key={street.to} opacity={seen}>
            <text x={104} y={y + 9} fontSize={28} fontWeight={700} textAnchor="end" fill={color.ink}>S–{street.to}</text>
            <rect x={130} y={y - 19} width={street.minutes * 48} height={38} rx={6} fill={least ? color.leaf : '#8d9a96'} />
            <text x={130 + street.minutes * 24} y={y + 10} fontSize={27} fontWeight={750} textAnchor="middle" fill="#fff">{street.minutes}</text>
            {street.to === 'A' && <rect x={134 + street.minutes * 48} y={y - 17} width={70} height={34} rx={6} fill="none" stroke={color.muted} strokeWidth={3} strokeDasharray="7 6" />}
            {street.to === 'A' && <text x={169 + street.minutes * 48} y={y + 9} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>+ …</text>}
          </g>
        )
      })}
      <path d="M178 380V526" stroke={color.leaf} strokeWidth={4} strokeDasharray="8 7" opacity={ramp(time, at('certain') + 3.2)} />
      <Node x={812} y={404} width={210} height={48} size={27} text={`B: ${w.certain}`} fill={color.leaf} ink="#fff" opacity={ramp(time, at('certain') + 3.6)} />
    </g>
  )
}

/** Both ways on the same scale. */
function Compare({ minute, w }: { minute: number; w: Words }) {
  const unit = 58
  return (
    <g>
      <text x={28} y={430} fontSize={fitSize(w.quick, 26, 130)} fontWeight={650} fill={color.ink}>{w.quick}</text>
      {WAY.slice(1).map((house, i) => {
        const [from, to] = [RESULT[WAY[i]!]!.minutes, RESULT[house]!.minutes]
        const filled = clamp(minute - from, 0, to - from)
        return (
          <g key={house}>
            <rect x={168 + from * unit} y={396} width={(to - from) * unit - 5} height={50} rx={7} fill={color.track} />
            {filled > 0 && <rect x={168 + from * unit} y={396} width={Math.max(0, filled * unit - 5)} height={50} rx={7} fill={color.leaf} />}
            <text x={168 + ((from + to) / 2) * unit - 2} y={431} fontSize={29} fontWeight={750} textAnchor="middle" fill={filled > (to - from) / 2 ? '#fff' : color.ink}>{to - from}</text>
          </g>
        )
      })}
      <text x={24 + 168 + 7 * unit} y={432} fontSize={32} fontWeight={750} fill={color.leaf} opacity={ramp(minute, 6.6, 0.4)}>= {RESULT.G!.minutes} {w.min}</text>
      <text x={28} y={504} fontSize={fitSize(w.direct, 26, 130)} fontWeight={650} fill={color.ink}>{w.direct}</text>
      <rect x={168} y={470} width={10 * unit - 5} height={50} rx={7} fill={color.track} />
      <rect x={168} y={470} width={Math.max(0, minute * unit - 5)} height={50} rx={7} fill="#8d9a96" />
      <text x={168 + 5 * unit} y={505} fontSize={29} fontWeight={750} textAnchor="middle" fill={minute > 5.3 ? '#fff' : color.ink}>10</text>
      <text x={24 + 168 + 10 * unit} y={506} fontSize={32} fontWeight={750} fill={color.inkSoft}>= 10 {w.min}</text>
    </g>
  )
}

/** A city with many crossings. Every street has its own minutes, always the same ones. */
const CITY = (() => {
  const [columns, rows] = [30, 11]
  const count = columns * rows
  const minutes = (a: number, b: number) => 1 + ((a * 7 + b * 13 + a * b) % 6)
  const next = (a: number) => [a % columns < columns - 1 ? a + 1 : -1, a % columns > 0 ? a - 1 : -1, a + columns, a - columns].filter((b) => b >= 0 && b < count)
  const [start, goal] = [5 * columns + 8, 3 * columns + 26]
  const best = new Map([[start, 0]])
  const from = new Map<number, number>()
  const order: number[] = []
  while (!order.includes(goal)) {
    const closest = [...best.keys()].filter((a) => !order.includes(a)).reduce((a, b) => (best.get(a)! <= best.get(b)! ? a : b))
    order.push(closest)
    for (const b of next(closest)) {
      const time = best.get(closest)! + minutes(Math.min(closest, b), Math.max(closest, b))
      if (!order.includes(b) && time < (best.get(b) ?? Infinity)) { best.set(b, time); from.set(b, closest) }
    }
  }
  const way = [goal]
  while (way[0] !== start) way.unshift(from.get(way[0]!)!)
  const place = (a: number): Point => [31 + (a % columns) * 31, 28 + Math.floor(a / columns) * 31]
  return { count, order, way, place, start, goal, columns, rows }
})()

function City({ time, w }: { time: number; w: Words }) {
  const done = Math.floor(clamp((time - at('maps') - 0.4) / 3.6) * CITY.order.length)
  const seen = (d: number) => ramp(time, at('maps') + d)
  const [[sx, sy], [gx, gy]] = [CITY.place(CITY.start), CITY.place(CITY.goal)]
  return (
    <>
      <rect width={960} height={368} fill="#dfeacf" />
      <path d={[...Array.from({ length: CITY.columns }, (_, x) => `M${31 + x * 31} 0V368`), ...Array.from({ length: CITY.rows }, (_, y) => `M0 ${28 + y * 31}H960`)].join('')} stroke="#fff" strokeWidth={9} />
      {Array.from({ length: CITY.count }, (_, a) => {
        const [x, y] = CITY.place(a)
        const certain = CITY.order.indexOf(a)
        return <circle key={a} cx={x} cy={y} r={certain >= 0 && certain < done ? 8.5 : 5} fill={certain >= 0 && certain < done ? color.leaf : '#9db2ac'} />
      })}
      <path d={line(CITY.way.map(CITY.place))} pathLength={1} strokeDasharray={`${seen(4.2)} 2`} stroke={color.sauce} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={seen(4.2) > 0 ? 1 : 0} />
      <MapHouse x={sx} y={sy} size={0.8} />
      <MapHouse x={gx} y={gy} letter="G" size={0.8} />
      <Plate x={96} y={44} size={30} text="Dijkstra" />
      <Board>
        <text x={30} y={428} fontSize={fitSize(w.map, 28, 180)} fontWeight={650} fill={color.ink}>{w.map}</text>
        <rect x={230} y={392} width={480} height={50} rx={7} fill={color.track} />
        <rect x={230} y={392} width={(480 * done) / CITY.count} height={50} rx={7} fill={color.leaf} />
        <text x={930} y={429} fontSize={fitSize(`${CITY.count} ${w.crossings}`, 30, 205)} fontWeight={750} textAnchor="end" fill={color.ink}>{CITY.count} {w.crossings}</text>
        <g opacity={seen(3.4)}>
          <text x={30} y={504} fontSize={fitSize(w.country, 28, 180)} fontWeight={650} fill={color.ink}>{w.country}</text>
          <rect x={230} y={468} width={480 * seen(3.6)} height={50} rx={7} fill={color.sauce} />
          <text x={930} y={505} fontSize={fitSize(w.millions, 30, 205)} fontWeight={750} textAnchor="end" fill={color.sauce}>{w.millions}</text>
        </g>
      </Board>
      <Cut time={time} at={[at('maps'), at('minus')]} />
    </>
  )
}

/** Three houses and a "street" of minus two minutes. A is called certain too early. */
const TRAP = { A: 2, B: 3, back: -2 }
function Minus({ time, w }: { time: number; w: Words }) {
  const seen = (d: number) => ramp(time, at('minus') + d)
  const [s, a, b]: Point[] = [[330, 190], [790, 110], [620, 290]]
  const over = TRAP.B + TRAP.back
  return (
    <>
      <PlainWall tint="#f1cfd8" />
      <Paper />
      {[[s!, a!, 1], [s!, b!, 1], [b!, a!, seen(1.8)]].map(([from, to, go], i) => (
        <g key={i} opacity={go as number} strokeLinecap="round">
          <path d={line([from as Point, to as Point])} stroke="#8d9a96" strokeWidth={20} />
          <path d={line([from as Point, to as Point])} stroke={i === 0 && time > at('minus') + 2.6 && time < at('minus') + 4 ? color.cheese : i > 0 && time >= at('minus') + 4 ? color.cheese : '#fff'} strokeWidth={12} />
        </g>
      ))}
      <NumberDisc x={560} y={150} r={21} text={`${TRAP.A}`} />
      <NumberDisc x={475} y={240} r={21} text={`${TRAP.B}`} />
      <NumberDisc x={705} y={200} r={25} text={`−${-TRAP.back}`} fill={color.sauce} opacity={seen(1.8)} />
      <MapHouse x={s![0]} y={s![1]} size={1.05} />
      <MapHouse x={a![0]} y={a![1]} letter="A" size={1.05} tone={time > at('minus') + 2.6 ? '#a6d9b4' : undefined} />
      <MapHouse x={b![0]} y={b![1]} letter="B" size={1.05} />
      <Mark x={a![0] + 38} y={a![1] - 34} ok={time < at('minus') + 4.8} r={17} opacity={seen(2.6)} />
      <Person x={98} y={362} look={WAITER} time={time} mood={time > at('minus') + 4 ? -0.6 : 0.2} arms="point" />
      <Board>
        <Node x={170} y={453} width={250} height={74} size={34} text={`A: ${TRAP.A}${seen(2.6) > 0.5 ? '  ✓' : ''}`} fill={seen(2.6) > 0.5 ? '#d6ebe0' : '#fff'} stroke={seen(2.6) > 0.5 ? color.leaf : color.muted} opacity={seen(0.4)} />
        <Node x={450} y={453} width={190} height={74} size={34} text={`B: ${TRAP.B}`} fill="#fff" stroke={color.muted} opacity={seen(0.9) * (1 - ramp(time, at('minus') + 3.6, 0.4))} />
        <g opacity={seen(4)}>
          <text x={340} y={466} fontSize={40} fontWeight={750} fill={color.ink}>S–B–A: {TRAP.B} − {-TRAP.back} = {over}</text>
        </g>
        <Node x={820} y={453} width={190} height={74} size={34} text={w.wrong} fill={color.sauce} ink="#fff" opacity={seen(4.9)} />
      </Board>
      <Cut time={time} at={[at('minus'), at('recap')]} />
    </>
  )
}
