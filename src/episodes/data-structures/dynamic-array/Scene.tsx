import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, follow, mix, ramp, type Keyframe } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Cut, Mark, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { DiningWall } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Bench, PlainWall } from '../../../shop/Station'
import { NumberBox, PlaceBench } from '../../../shop/StructureParts'
import { Fridge } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

/** How many pizzas are carried over for every pizza that is added, when the counter starts with `start` places. */
export function carries(adds: number, start: number, grow: (places: number) => number) {
  let places = start
  return Array.from({ length: adds }, (_, before) => {
    if (before < places) return 0
    places = grow(places)
    return before
  })
}
const DOUBLE = carries(16, 4, (places) => places * 2)
const PLUS_ONE = carries(8, 4, (places) => places + 1)
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)

  return (
    <>
      {time < at('why') ? <Shop {...part} />
        : time < at('name') ? <OneMore {...part} />
        : time < at('grow') ? <Eight {...part} />
        : time < at('empty') ? <Carry time={time} start={at('grow') + 0.4} from={8} to={16} step={36} left={24} right={356} each={0.42} next={[at('grow') + 5.2, ...Array.from({ length: 7 }, (_, i) => at('rare') + 0.5 + i * 0.6)]} />
        : time < at('recap') ? <Carry time={time} start={-99} from={8} to={16} step={36} left={24} right={356} each={0.1} next={[-9]} blink />
        : <Carry time={time} start={at('recap') + 0.6} from={4} to={8} step={60} left={90} right={400} each={0.6} next={[at('recap') + 4.2]} />}
      <Plate x={480} y={40} size={33} text="Dynamic array" opacity={show('name', 'rare') + show('recap')} />
      <Plate x={480} y={40} size={33} text="O(1)" opacity={show('rare', 'empty') * ramp(time, at('rare') + 3.4)} />

      <Board>
        {time < at('why') ? <Places {...part} />
          : time < at('name') ? <Compare {...part} />
          : time < at('grow') ? <Memory {...part} />
          : time < at('rare') ? <Copies {...part} lang={lang} />
          : time < at('empty') ? <Bars {...part} lang={lang} />
          : time < at('recap') ? <Empty {...part} />
          : <Doubles {...part} />}
      </Board>
      <Cut time={time} at={[at('move'), at('why'), at('name'), at('grow'), at('empty'), at('recap')]} />
    </>
  )
}

const STEP = 56
const [SMALL, BIG] = [112, 490]
const HAND = 56
/** The waiter does not walk behind the cook, but reaches over. */
const NEAR = 148
const small = (n: number) => SMALL + (n - 0.5) * STEP
const big = (n: number) => BIG + (n - 0.5) * STEP

/** Everything the waiter carries before the lesson: one box at a time, from one place to another. */
const JOBS = [
  { n: 4, from: HAND, to: small(4), start: at('open') + 1.4, seconds: 1.4 },
  ...[1, 2, 3, 4].map((n) => ({ n, from: small(n), to: big(n), start: at('move') + 1.5 + (n - 1) * 0.95, seconds: 0.62 })),
  ...[5, 6, 7].map((n, i) => ({ n, from: HAND, to: big(n), start: at('easy') + 0.5 + i * 1.7, seconds: 0.95 })),
]
const trip = (job: (typeof JOBS)[number]): Keyframe[] => [[job.start, Math.max(NEAR, job.from)], [job.start + job.seconds, job.to]]
const WALK: Keyframe[] = [
  [0, NEAR], ...trip(JOBS[0]!), [at('open') + 4.4, 230], [at('move') + 0.9, 230], ...JOBS.slice(1).flatMap(trip),
]
/** When a new box stands at the left, ready to be carried. */
const READY: Record<number, number> = { 4: 0, 5: at('full') + 0.4, 6: at('easy') + 1.4, 7: at('easy') + 3.1 }

function Shop({ time }: Part) {
  const moved = time >= at('move')
  const come = moved ? ramp(time, at('move') + 0.2, 1) : 0
  const x = follow(WALK, time)
  const speed = Math.abs(follow(WALK, time + 0.05) - x)
  const blocked = during(script, time, 'wall', 'move')
  const push = blocked > 0 ? Math.max(0, Math.sin((time - at('wall') - 0.8) * 3.4)) * blocked : 0
  const boxes = [1, 2, 3, 4, 5, 6, 7].map((n) => {
    const done = JOBS.filter((job) => job.n === n && time >= job.start)
    const last = done.at(-1)
    const ready = READY[n]
    if (!last) return n < 4 ? { n, x: small(n), y: 255, carried: false } : ready !== undefined && time >= ready ? { n, x: HAND, y: 255, carried: false } : null
    const way = (time - last.start) / last.seconds
    if (way >= 1) return { n, x: last.to, y: 255, carried: false }
    return { n, x: mix(last.from, x, clamp(way * 5)), y: 255 - Math.min(1, way * 5, (1 - way) * 5) * 46, carried: true }
  })
  const box = (carried: boolean) => boxes.map((b) => b && b.carried === carried && <NumberBox key={b.n} x={b.x} y={b.y} n={b.n} width={48} opacity={b.n > 3 && !b.carried ? ramp(time, READY[b.n]!, 0.3) : 1} />)
  return (
    <g>
      <DiningWall pictures={moved ? [] : [600, 780]} />
      {!moved && [[640, 2], [780, 1], [890, 4]].map(([gx, look]) => <Person key={gx} x={gx!} y={362} look={look!} time={time} facing={-1} mood={time >= at('full') ? -0.3 : 0.7} />)}
      <Cook x={HAND - 4} time={time} pose="standing" look={1} mood={blocked > 0 ? -0.4 : 0.8} />
      <Person x={x} y={290} look={WAITER} time={time} walking={speed > 0.6} facing={1} mood={blocked > 0 || (time >= at('full') + 1 && !moved) ? -0.7 : 0.6} arms={boxes.some((b) => b?.carried) ? 'hold' : 'down'} />
      {box(true)}
      <g transform={`translate(${push * 3} 0)`}><Fridge x={412} y={364} /></g>
      <Bench x={12} width={84} tone="#5d7378" />
      <PlaceBench x={SMALL} places={4} step={STEP} />
      {moved && <g transform={`translate(${(1 - come) * 480} 0)`}><PlaceBench x={BIG} places={8} step={STEP} tone="#2f6f94" lit={(i) => time >= at('easy') && !boxes.some((b) => b && !b.carried && b.x === big(i + 1))} /></g>}
      {box(false)}
      {blocked > 0 && (
        <g opacity={blocked * ramp(time, at('wall') + 0.8)}>
          <path d={`M${SMALL + 4 * STEP + 6} 255V222H${SMALL + 5 * STEP}V346H${SMALL + 4 * STEP + 6}`} fill={color.sauce} fillOpacity={0.18} stroke={color.sauce} strokeWidth={4} strokeDasharray="8 6" />
          <Mark x={412} y={170} r={27} ok={false} opacity={ramp(time, at('wall') + 1.8)} />
        </g>
      )}
    </g>
  )
}

/** The same counters as rows of cells, and what was carried. */
function Places({ time, w }: Part) {
  const moved = time >= at('move')
  const landed = (n: number) => JOBS.filter((job) => job.n === n && time >= job.start + job.seconds * 0.9)
  const carried = [1, 2, 3, 4].filter((n) => landed(n).some((job) => job.to === big(n))).length
  const cells = (y: number, count: number, has: (n: number) => boolean, opacity = 1) => (
    <g opacity={opacity}>
      <text x={28} y={y + 35} fontSize={fitSize(fill(w.places, { n: count }), 26, 160)} fontWeight={650} fill={color.ink}>{fill(w.places, { n: count })}</text>
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${200 + i * 60} ${y})`}>
          <rect width={54} height={52} rx={6} fill={has(i + 1) ? '#e9c48d' : color.track} stroke={has(i + 1) ? 'none' : color.muted} strokeWidth={2} strokeDasharray="5 5" />
          {has(i + 1) && <text x={27} y={36} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>{i + 1}</text>}
        </g>
      ))}
    </g>
  )
  const inBig = (n: number) => landed(n).some((job) => job.to === big(n))
  const five = !moved && time >= at('full') + 0.4
  return (
    <g>
      {cells(moved ? 390 : 428, 4, (n) => (n < 4 || landed(4).length > 0) && !inBig(n))}
      {moved && cells(462, 8, inBig, ramp(time, at('move') + 0.4))}
      {five && (
        <g opacity={ramp(time, at('full') + 0.4)}>
          <rect x={478} y={428} width={54} height={52} rx={6} fill="#fbe3df" stroke={color.sauce} strokeWidth={4} />
          <text x={505} y={464} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>5</text>
          <Mark x={574} y={454} r={21} ok={false} opacity={ramp(time, at('full') + 2)} />
        </g>
      )}
      {moved && <text x={932} y={424} fontSize={fitSize(fill(w.carried, { n: carried }), 30, 260)} fontWeight={750} textAnchor="end" fill={color.sauce} opacity={ramp(time, at('move') + 1)}>{fill(w.carried, { n: carried })}</text>}
    </g>
  )
}

/** A counter that gets only one more place each time: all boxes move, again and again. */
const TURN = 1.25
const turnsAt = (time: number) => clamp((time - at('why') - 0.4) / TURN, 0, 4)
const hopOf = (way: number, i: number) => clamp((way - 0.12 - i * 0.03) / 0.45)
/** How many boxes have been carried so far. */
function carriedAt(time: number) {
  const turns = turnsAt(time)
  const turn = Math.min(3, Math.floor(turns))
  const landed = Array.from({ length: PLUS_ONE[4 + turn]! }, (_, i) => hopOf(turns >= 4 ? 1 : turns - turn, i)).filter((hop) => hop >= 1).length
  return sum(PLUS_ONE.slice(4, 4 + turn)) + landed
}
function OneMore({ time, w }: Part) {
  const turns = turnsAt(time)
  const turn = Math.min(3, Math.floor(turns))
  const way = turns >= 4 ? 1 : turns - turn
  const places = 5 + turn
  const x = (n: number) => 130 + (n - 0.5) * 66
  return (
    <g>
      <PlainWall tint="#ffd9a0" />
      <PlaceBench x={130} places={places - 1} step={66} opacity={1 - ramp(way, 0, 0.3)} />
      <PlaceBench x={130} places={places} step={66} tone="#2f6f94" opacity={ramp(way, 0, 0.3)} />
      {Array.from({ length: places - 1 }, (_, i) => {
        const hop = hopOf(way, i)
        return <NumberBox key={i} x={x(i + 1)} y={255 - Math.sin(hop * Math.PI) * 74} n={i + 1} width={54} />
      })}
      <NumberBox x={mix(770, x(places), ramp(way, 0.72, 0.2))} y={mix(300, 255, ramp(way, 0.72, 0.2))} n={places} width={54} opacity={turns > 0 ? 1 : 0} />
      <Person x={798} y={362} look={WAITER} time={time} facing={-1} arms="hold" mood={-0.3 - turn * 0.2} />
      {turns > 1 && [0, 1, 2].map((i) => {
        const fall = (time * 0.9 + i * 0.33) % 1
        return <path key={i} d="M0 0Q-6 9 0 12Q6 9 0 0Z" fill="#5aa9d6" transform={`translate(${768 + i * 30} ${182 + fall * 26 + (i % 2) * 6})`} opacity={1 - fall} />
      })}
      <Plate x={390} y={56} size={30} fill={color.sauce} text={fill(w.carried, { n: carriedAt(time) })} />
    </g>
  )
}

function Compare({ time, w }: Part) {
  const carried = carriedAt(time)
  const now = [carried, Math.min(sum(DOUBLE.slice(0, 8)), carried)]
  return (
    <g>
      {[w.one, w.twice].map((name, i) => (
        <g key={i}>
          <text x={28} y={430 + i * 68} fontSize={fitSize(name, 25, 196)} fontWeight={650} fill={color.ink}>{name}</text>
          <Tally x={236} y={409 + i * 68} total={sum(PLUS_ONE)} done={now[i]!} size={22} gap={5} fill={i ? color.leaf : color.sauce} />
          <text x={932} y={432 + i * 68} fontSize={32} fontWeight={750} textAnchor="end" fill={i ? color.leaf : color.sauce}>{now[i]}</text>
        </g>
      ))}
    </g>
  )
}

/** One counter with eight places, and the last one is filled. */
function Eight({ time }: Part) {
  const put = ramp(time, at('name') + 3.4, 0.9)
  const x = (n: number) => 150 + (n - 0.5) * 72
  return (
    <g>
      <PlainWall tint="#ffd9a0" />
      <PlaceBench x={150} places={8} step={72} tone="#2f6f94" />
      {[1, 2, 3, 4, 5, 6, 7].map((n) => <NumberBox key={n} x={x(n)} y={255} n={n} width={60} />)}
      <Person x={822} y={362} look={WAITER} time={time} facing={-1} arms={put < 1 ? 'hold' : 'down'} mood={0.9} />
      <NumberBox x={mix(822, x(8), put)} y={mix(306, 255, put) - Math.sin(put * Math.PI) * 46} n={8} width={60} />
    </g>
  )
}

/** The computer's memory: the items sit side by side, between other things. */
function Memory({ time, w }: Part) {
  const cell = 44
  const x = (i: number) => 40 + i * cell
  const filled = time >= at('name') + 4 ? 8 : 7
  return (
    <g>
      <RowLabel x={40} y={410}>{w.memory}</RowLabel>
      {Array.from({ length: 20 }, (_, i) => {
        const mine = i >= 6 && i < 14
        const n = i - 5
        const shown = ramp(time, at('name') + 0.5 + Math.max(0, n) * 0.18, 0.3)
        return (
          <g key={i}>
            {mine && <rect x={x(i) + 1.5} y={430} width={cell - 3} height={50} rx={5} fill={n <= filled ? '#e9c48d' : '#fff'} stroke="#c99c5c" strokeWidth={2.5} opacity={shown} />}
            {mine && n <= filled && <text x={x(i) + cell / 2} y={464} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={shown}>{n}</text>}
          </g>
        )
      })}
      <path d={`M${x(6)} 490v10H${x(14)}v-10`} stroke={color.ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" fill="none" opacity={ramp(time, at('name') + 2)} />
      <text x={x(10)} y={528} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('name') + 2)}>Dynamic array</text>
      {[0, 14].map((i) => <rect key={i} x={x(i) + 1.5} y={430} width={6 * cell - 3} height={50} rx={5} fill="#cfdcd8" />)}
      {[3, 17].map((i) => <text key={i} x={x(i)} y={463} fontSize={fitSize(w.other, 22, 240)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.other}</text>)}
    </g>
  )
}

/** A full counter and the larger one next to it. The boxes go over one by one, then new ones come. */
function Carry({ time, start, from, to, step, left, right, each, next, blink = false }: {
  time: number; start: number; from: number; to: number; step: number; left: number; right: number; each: number; next: number[]; blink?: boolean
}) {
  const come = ramp(time, start, 0.8)
  const width = step > 50 ? 52 : 33
  const a = (n: number) => left + (n - 0.5) * step
  const b = (n: number) => right + (n - 0.5) * step
  const wayOf = (n: number) => (n <= from ? clamp((time - start - 0.9 - (n - 1) * each) / (each * 1.5)) : clamp((time - next[n - from - 1]!) / 0.5))
  const count = from + next.length
  const home = left + from * step
  const landed = Array.from({ length: count }, (_, i) => i + 1).filter((n) => wayOf(n) >= 1)
  return (
    <g>
      <PlainWall tint="#ffd9a0" />
      <Person x={blink ? 180 : left + 42} y={blink ? 362 : 290} look={WAITER} time={time} mood={0.8} arms={blink || landed.length < count ? 'point' : 'down'} />
      {!blink && <PlaceBench x={left} places={from} step={step} />}
      <g transform={`translate(${(1 - come) * 620} 0)`}>
        <PlaceBench x={right} places={to} step={step} tone="#2f6f94" lit={blink ? (i) => i >= count && Math.sin(time * 5) > -0.5 : undefined} />
      </g>
      {Array.from({ length: count }, (_, i) => {
        const n = i + 1
        const way = wayOf(n)
        const fresh = n > from
        if (fresh && way <= 0) return null
        const e = way * way * (3 - 2 * way)
        return <NumberBox key={n} x={mix(fresh ? home : a(n), b(n), e)} y={255 - Math.min(1, way * 6, (1 - way) * 6) * 45} n={n} width={width} />
      })}
    </g>
  )
}

/** Full, then a piece that is 1.5 or 2 times as long. */
function Copies({ time, lang }: Part & { lang: Lang }) {
  const copied = clamp((time - at('grow') - 1.3) / 3.6) * 8
  return (
    <g>
      {[1.5, 2].map((times, r) => {
        const y = 392 + r * 72
        return (
          <g key={times}>
            <text x={30} y={y + 35} fontSize={30} fontWeight={750} fill={color.ink}>× {formatNumber(times, lang)}</text>
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={122 + i * 27} y={y} width={24} height={50} rx={4} fill="#e9c48d" opacity={copied > i + 0.5 ? 0.45 : 1} />)}
            <Arrow from={[352, y + 25]} to={[414, y + 25]} width={6} grow={ramp(time, at('grow') + 0.6)} />
            {Array.from({ length: 8 * times }, (_, i) => (
              <rect key={i} x={434 + i * 30} y={y} width={27} height={50} rx={4} fill={copied > i + 0.5 ? '#e9c48d' : '#fff'} stroke={copied > i + 0.5 ? '#c99c5c' : color.muted} strokeWidth={2} strokeDasharray={copied > i + 0.5 ? undefined : '4 4'} opacity={ramp(time, at('grow') + 0.8)} />
            ))}
          </g>
        )
      })}
    </g>
  )
}

/** The work for each of 16 pizzas: one move, plus everything that had to be carried. */
function Bars({ time, w, lang }: Part & { lang: Lang }) {
  const shown = clamp((time - at('rare') + 0.4) / 4.6) * 7 + 9
  const costs = DOUBLE.map((carried) => carried + 1)
  const average = sum(costs) / costs.length
  const unit = 10.5
  const base = 510
  const mean = ramp(time, at('rare') + 4)
  return (
    <g>
      <text x={28} y={400} fontSize={fitSize(w.work, 24, 360)} fontWeight={650} fill={color.ink}>{w.work}</text>
      {costs.map((cost, i) => {
        const x = 40 + i * 44
        const on = clamp(shown - i)
        return on > 0 && (
          <g key={i} opacity={on}>
            <rect x={x} y={base - cost * unit} width={36} height={cost * unit} rx={3} fill={cost > 1 ? color.sauce : color.leaf} />
            <text x={x + 18} y={532} fontSize={20} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{i + 1}</text>
            {cost > 1 && <text x={x + 18} y={base - cost * unit - 6} fontSize={22} fontWeight={750} textAnchor="middle" fill={color.sauce}>{cost}</text>}
          </g>
        )
      })}
      <g opacity={mean}>
        <path d={`M36 ${base - average * unit}H742`} stroke={color.ink} strokeWidth={4} strokeDasharray="10 7" />
        <text x={756} y={base - average * unit + 8} fontSize={fitSize(fill(w.average, { n: formatNumber(average, lang) }), 24, 190)} fontWeight={700} fill={color.ink}>{fill(w.average, { n: formatNumber(average, lang) })}</text>
      </g>
    </g>
  )
}

function Empty({ time, w }: Part) {
  const x = (i: number) => 40 + i * 55
  const glow = 0.5 + Math.sin(time * 5) * 0.5
  return (
    <g>
      <RowLabel x={40} y={410}>{w.memory}</RowLabel>
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i}>
          <rect x={x(i) + 2} y={428} width={51} height={50} rx={5} fill={i < 9 ? '#e9c48d' : '#fbe3df'} stroke={i < 9 ? '#c99c5c' : color.sauce} strokeWidth={i < 9 ? 2 : 2 + glow * 2} strokeDasharray={i < 9 ? undefined : '6 5'} />
          {i < 9 && <text x={x(i) + 27} y={463} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>{i + 1}</text>}
        </g>
      ))}
      <g opacity={ramp(time, at('empty') + 2.4)}>
        <path d={`M${x(9) + 2} 488v9H${x(16) - 2}v-9`} stroke={color.sauce} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <text x={x(12.5)} y={526} fontSize={fitSize(w.empty, 25, 380)} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.empty}</text>
      </g>
    </g>
  )
}

/** 4 places, 8 places, 16 places. */
function Doubles({ time, w }: Part) {
  const cell = 24
  const starts = [40, 210, 476]
  return (
    <g>
      {[4, 8, 16].map((count, i) => {
        const on = ramp(time, at('recap') + 0.3 + i * 1.3)
        return (
          <g key={count} opacity={i ? on : 1}>
            {Array.from({ length: count }, (_, c) => <rect key={c} x={starts[i]! + c * (cell + 3.4)} y={424} width={cell} height={50} rx={4} fill={c < count / 2 || i < 2 ? '#e9c48d' : '#fff'} stroke={c < count / 2 || i < 2 ? '#c99c5c' : color.muted} strokeWidth={2} />)}
            <text x={starts[i]! + (count * (cell + 3.4)) / 2} y={512} fontSize={fitSize(fill(w.places, { n: count }), 25, count * 28)} fontWeight={700} textAnchor="middle" fill={color.ink}>{fill(w.places, { n: count })}</text>
            {i > 0 && <Arrow from={[starts[i]! - 48, 449]} to={[starts[i]! - 10, 449]} width={6} />}
          </g>
        )
      })}
    </g>
  )
}
