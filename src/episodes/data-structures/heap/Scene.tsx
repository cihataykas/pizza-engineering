import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import { CountRow, Link, OrderSlip, trade, type Point } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

/** Puts a slip at the bottom and lets it climb. Returns the places that swap. */
export function add(heap: number[], minutes: number) {
  const swaps: [number, number][] = []
  heap.push(minutes)
  let i = heap.length - 1
  while (i > 0) {
    const above = Math.floor((i - 1) / 2)
    if (heap[above]! <= heap[i]!) break
    ;[heap[i], heap[above]] = [heap[above]!, heap[i]!]
    swaps.push([i, above])
    i = above
  }
  return swaps
}
/** Takes the top one. The last slip goes to the top and sinks. Returns the places that swap. */
export function take(heap: number[]) {
  const swaps: [number, number][] = []
  const last = heap.pop()!
  if (!heap.length) return swaps
  heap[0] = last
  for (let i = 0; ;) {
    let best = i
    for (const below of [2 * i + 1, 2 * i + 2]) if (below < heap.length && heap[below]! < heap[best]!) best = below
    if (best === i) return swaps
    ;[heap[i], heap[best]] = [heap[best]!, heap[i]!]
    swaps.push([i, best])
    i = best
  }
}
export const isHeap = (heap: number[]) => heap.every((n, i) => i === 0 || heap[Math.floor((i - 1) / 2)]! <= n)

export const MIXED = [20, 5, 30, 8, 25, 15]
export const FIRST = [5, 8, 25, 20, 15, 30]
const steps = (() => {
  const heap = [...FIRST]
  const climb = add(heap, 10)
  const full = [...heap]
  const sink = take(heap)
  const taken = [...heap]
  const again = take(heap)
  return { climb, full, sink, taken, again, last: heap }
})()
export const STEPS = steps

/** Everything that happens to the slips, in order. */
type Event = { time: number; seconds: number } & ({ kind: 'swap'; a: number; b: number } | { kind: 'out' } | { kind: 'last' })
const EVENTS: Event[] = [
  ...steps.climb.map(([a, b], i): Event => ({ kind: 'swap', a, b, time: at('add') + 3 + i * 1.8, seconds: 1 })),
  { kind: 'out', time: at('take') + 0.7, seconds: 1.8 },
  { kind: 'last', time: at('take') + 3.2, seconds: 1.5 },
  ...steps.sink.map(([a, b], i): Event => ({ kind: 'swap', a, b, time: at('sink') + 2.2 + i * 2, seconds: 1 })),
]
const AGAIN: Event[] = [
  { kind: 'out', time: at('recap') + 1.2, seconds: 1.6 },
  { kind: 'last', time: at('recap') + 3, seconds: 1.1 },
  ...steps.again.map(([a, b], i): Event => ({ kind: 'swap', a, b, time: at('recap') + 4.6 + i * 1.5, seconds: 1 })),
]
const PLACES: Point[] = [[300, 56], [150, 140], [450, 140], [75, 224], [225, 224], [375, 224], [525, 224]]
const OVEN: Point = [862, 206]

interface Slip { minutes: number; from: number; to: number; way: number; move: 'rest' | 'swap' | 'out' | 'last' }
/** Where every slip is at this moment. */
function slipsAt(time: number): Slip[] {
  const again = time >= at('recap')
  const heap: number[] = again ? [...steps.taken] : [...FIRST, 10]
  let moving: Slip[] = []
  let gone = false
  for (const event of again ? AGAIN : EVENTS) {
    if (time < event.time) break
    const way = clamp((time - event.time) / event.seconds)
    if (event.kind === 'swap') {
      const [a, b] = [heap[event.a]!, heap[event.b]!]
      if (way < 1) moving = [{ minutes: a, from: event.a, to: event.b, way, move: 'swap' }, { minutes: b, from: event.b, to: event.a, way, move: 'swap' }]
      else [heap[event.a], heap[event.b]] = [b, a]
    } else if (event.kind === 'out') {
      if (way < 1) moving = [{ minutes: heap[0]!, from: 0, to: 0, way, move: 'out' }]
      else gone = true
    } else {
      const last = heap.length - 1
      if (way < 1) { moving = [{ minutes: heap[last]!, from: last, to: 0, way, move: 'last' }] } else { heap[0] = heap.pop()!; gone = false }
    }
  }
  const rest = heap.map((minutes, i): Slip => ({ minutes, from: i, to: i, way: 0, move: 'rest' }))
    .filter((slip) => !(gone && slip.from === 0) && !moving.some((other) => other.minutes === slip.minutes))
  return [...rest, ...moving]
}
function pointOf(slip: Slip): Point {
  const [a, b] = [PLACES[slip.from]!, PLACES[slip.to]!]
  const way = ramp(slip.way, 0, 1)
  if (slip.move === 'swap') return trade(a, b, slip.way)[0]
  if (slip.move === 'out') return way < 0.6 ? [mix(a[0], 740, way / 0.6), a[1]] : [mix(740, OVEN[0], (way - 0.6) / 0.4), mix(a[1], OVEN[1], (way - 0.6) / 0.4)]
  if (slip.move === 'last') {
    // Around the outside, so that it covers nobody.
    if (slip.from === 6) return way < 0.5 ? [mix(a[0], 590, way * 2), mix(a[1], b[1], way * 2)] : [mix(590, b[0], way * 2 - 1), b[1]]
    return [mix(a[0], b[0], way), mix(a[1], b[1], way)]
  }
  return a
}

const LOOKS = MIXED.map((_, i) => at('look') + 1.6 + i * 0.55)
const LOOKS_AGAIN = [...MIXED, 10].map((_, i) => at('again') + 1.5 + i * 0.4)
const lookAt = (time: number) => (time >= at('again') ? LOOKS_AGAIN : LOOKS).filter((start) => time >= start).length

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      <Kitchen {...part} />
      <Plate x={118} y={44} size={fitSize('Priority queue', 26, 176)} text="Priority queue" opacity={show('name', 'heap')} />
      <Plate x={110} y={44} size={32} text="Heap" opacity={show('heap', 'rest') + show('recap')} />
      <Plate x={560} y={44} size={29} text="O(log n)" opacity={show('steps', 'rest') * ramp(time, at('steps') + 5.6)} />
      <Board>
        {time < at('rule') ? <Reading {...part} />
          : time < at('add') ? <Rule {...part} />
          : time < at('name') || time >= at('recap') ? <Row {...part} />
          : time < at('heap') ? <Promise {...part} />
          : time < at('steps') ? <Ways {...part} />
          : time < at('rest') ? <Million {...part} />
          : <Rest {...part} />}
      </Board>
      <Cut time={time} at={[at('rule'), at('name'), at('recap')]} />
    </>
  )
}

function Kitchen({ time }: Part) {
  const flat = time < at('rule')
  const read = lookAt(time)
  const taking = (time >= at('take') + 1.8 && time < at('sink')) || time >= at('recap') + 2.2
  const best = time > at('again') + 4.1 || (time > at('look') + 4.7 && time < at('again'))
  return (
    <g>
      <PlainWall />
      <OvenAt x={862} scale={0.74} time={time} heat={taking ? 1 : 0.7} />
      <Cook x={706} time={time} pose="standing" look={-1} mood={flat ? (read > 3 ? -0.5 : 0.3) : 0.8} />
      <Bench x={648} width={116} />
      {time >= at('add') && time < at('take') && <Person x={630} y={362} look={WAITER} time={time} facing={-1} arms={time < at('add') + 1.6 ? 'hold' : 'down'} mood={0.8} />}
      {flat ? <Rail time={time} read={read} best={best} /> : <Pyramid time={time} />}
      {time < at('rule') && time >= at('again') && <Person x={606} y={362} look={WAITER} time={time} facing={-1} arms={time < at('again') + 1.2 ? 'point' : 'down'} mood={0.6} />}
    </g>
  )
}

/** Slips on a rail, in the order in which they came. */
function Rail({ time, read, best }: { time: number; read: number; best: boolean }) {
  const come = ramp(time, at('again') + 0.2, 0.8)
  const list = time >= at('again') ? [...MIXED, 10] : MIXED
  return (
    <g>
      <rect x={24} y={86} width={600} height={12} rx={5} fill="#8aa0a4" />
      <rect x={24} y={86} width={600} height={4} rx={2} fill="#c9d7d2" />
      {list.map((minutes, i) => {
        const fresh = i === MIXED.length
        const x = 68 + i * 84
        return (
          <g key={minutes}>
            <OrderSlip x={fresh ? mix(606, x, come) : x} y={fresh ? mix(250, 136, come) : 136} text={String(minutes)} width={70} height={76} size={34} ring={read === i + 1 && !best ? 1 : minutes === 5 && best ? 1 : 0} />
            {i < read && <circle cx={x} cy={196} r={8} fill={color.sauce} />}
          </g>
        )
      })}
      {time < at('look') && <Mark x={68 + 84 + 32} y={98} r={16} ok opacity={ramp(time, at('open') + 5)} />}
    </g>
  )
}

function Pyramid({ time }: { time: number }) {
  const again = time >= at('recap')
  const before = time < at('add')
  const come = (i: number) => (before ? ramp(time, at('rule') + 1 + i * 0.4, 0.5) : 1)
  const seventh = again ? 0 : ramp(time, at('add') + 0.5, 0.9)
  const slips = slipsAt(time).filter((slip) => !before || slip.minutes !== 10)
  const count = Math.max(...slips.map((slip) => Math.max(slip.from, slip.to))) + 1
  // The one path that a slip can take, from the last place to the top.
  const path = during(script, time, 'steps', 'rest')
  const line = [5, 2, 0]
  const rest = during(script, time, 'rest', 'recap')
  const ring = (slip: Slip) => {
    const { minutes } = slip
    if (time >= at('add') && time < at('take')) return minutes === 10 && time > at('add') + 1.6 ? 1 : 0
    if (time >= at('take') && time < at('name')) return minutes === (time < at('take') + 2.6 ? 5 : 25) ? 1 : 0
    if (time >= at('name') && time < at('heap')) return slip.from === 0 ? 0.5 + Math.sin(time * 5) * 0.5 : 0
    if (time >= at('heap') && time < at('steps')) {
      const level = Math.floor(Math.log2(slip.from + 1))
      return ramp(time, at('heap') + 0.6 + level * 0.7) * (1 - ramp(time, at('heap') + 4.6))
    }
    if (path) return line.includes(slip.from) ? path * ramp(time, at('steps') + 0.6 + line.indexOf(slip.from) * 0.7) : 0
    if (rest) return slip.from === 0 ? rest * ramp(time, at('rest') + 0.4) : slip.from < 3 ? rest * ramp(time, at('rest') + 2.4) : 0
    return again && slip.from === 0 && slip.move !== 'last' ? 1 : 0
  }
  return (
    <g>
      {PLACES.map((p, i) => {
        const above = Math.floor((i - 1) / 2)
        const on = i === 6 ? (before || again ? 0 : seventh) : come(i)
        const hot = path > 0 && line.includes(i) ? ramp(time, at('steps') + 1.1 + line.indexOf(i) * 0.7) : 0
        return i > 0 && i < count && (
          <g key={i}>
            <Link from={PLACES[above]!} to={p} box={[78, 54]} stroke={color.inkSoft} grow={on} />
            {hot > 0 && <Link from={p} to={PLACES[above]!} box={[78, 54]} stroke={color.sauce} width={8} grow={hot} />}
          </g>
        )
      })}
      {PLACES.slice(0, count).map(([x, y], i) => !slips.some((slip) => slip.move === 'rest' && slip.from === i) && come(i) >= 1 && (i < 6 || seventh >= 1) && (
        <rect key={i} x={x - 37} y={y - 25} width={74} height={50} rx={5} fill="none" stroke={color.inkSoft} strokeWidth={2.5} strokeDasharray="6 6" />
      ))}
      {slips.map((slip) => {
        const [x, y] = pointOf(slip)
        const fresh = slip.minutes === 10 && !again && time < at('add') + 1.4
        const on = slip.move === 'out' ? 1 - ramp(slip.way, 0.88, 0.12) : slip.move === 'rest' ? come(slip.from) : 1
        return (
          <OrderSlip key={slip.minutes} x={fresh ? mix(630, x, seventh) : x} y={fresh ? mix(300, y, seventh) : y - (1 - on) * (slip.move === 'out' ? 0 : 24)} width={78} height={54} size={32} text={String(slip.minutes)}
            opacity={on} ring={ring(slip)} fill={(slip.minutes === 10 && time >= at('add') && time < at('take')) || (slip.minutes === 25 && time >= at('take') + 2.6 && time < at('name')) ? '#ffe9a8' : undefined} />
        )
      })}
      {time >= at('add') && time < at('take') && <Mark x={PLACES[2]![0] + 58} y={PLACES[2]![1]} r={17} ok opacity={ramp(time, at('add') + 5.4)} />}
      {time >= at('sink') && time < at('name') && <Mark x={PLACES[4]![0] + 58} y={PLACES[4]![1]} r={17} ok opacity={ramp(time, at('sink') + 5.6)} />}
      {before && [1, 2, 3, 4, 5].map((i) => {
        const above = PLACES[Math.floor((i - 1) / 2)]!
        const p = PLACES[i]!
        return <Mark key={i} x={(above[0] + p[0]) / 2} y={(above[1] + p[1]) / 2} r={12} ok opacity={ramp(time, at('rule') + 4.4 + i * 0.2)} />
      })}
    </g>
  )
}

/** All the numbers in a row, and how many we had to look at. */
function Reading({ time, w }: Part) {
  const again = time >= at('again')
  const read = lookAt(time)
  return (
    <g>
      <CountRow y={418} name={w.looks} total={MIXED.length + (again ? 1 : 0)} done={read} size={44} x={170} />
      <text x={28} y={499} fontSize={fitSize(w.minutes, 25, 130)} fontWeight={650} fill={color.ink}>{w.minutes}</text>
      {[...MIXED, ...(again ? [10] : [])].map((n, i) => <Node key={n} x={192 + i * 53} y={490} width={48} height={48} size={27} text={String(n)} fill={i < read ? '#fbe3df' : color.track} stroke={i < read ? color.sauce : 'none'} />)}
      <g opacity={time < at('look') ? ramp(time, at('open') + 4.6) : again ? ramp(time, at('again') + 4.1) : ramp(time, at('look') + 4.7)}>
        <Arrow from={[610, 454]} to={[690, 454]} width={7} />
        <Node x={776} y={454} width={120} height={84} size={50} text={String(Math.min(...MIXED))} fill="#d5efdf" stroke={color.leaf} />
      </g>
    </g>
  )
}

/** What may hang above what. */
function Rule({ time }: Part) {
  const pair = (x: number, top: number, below: number, on: number) => (
    <g opacity={0.15 + on * 0.85}>
      <Link from={[x, 412]} to={[x, 494]} box={[90, 48]} stroke={color.ink} />
      <Node x={x} y={412} width={90} height={48} size={30} text={String(top)} fill="#fff" stroke={color.ink} />
      <Node x={x} y={494} width={90} height={48} size={30} text={String(below)} fill="#fff" stroke={color.ink} />
      <Mark x={x + 86} y={453} r={22} ok={top <= below} />
    </g>
  )
  return (
    <g>
      {pair(150, 5, 8, ramp(time, at('rule') + 1.6))}
      {pair(410, 8, 20, ramp(time, at('rule') + 2.8))}
      {pair(710, 25, 10, ramp(time, at('rule') + 4))}
    </g>
  )
}

/** The pyramid as the computer keeps it: one row, place after place. */
function Row({ time, w }: Part) {
  const again = time >= at('recap')
  const x = (i: number) => 178 + i * 92
  const slips = slipsAt(time)
  const enter = ramp(time, at('add') + 0.5, 0.9)
  const swaps = again ? AGAIN : EVENTS
  const line = time < at('take') ? 'add' : 'sink'
  const done = swaps.filter((event) => event.kind === 'swap' && time >= event.time + event.seconds * 0.8 && (again || event.time >= at(line))).length
  return (
    <g>
      <text x={28} y={410} fontSize={fitSize(w.place, 25, 104)} fontWeight={650} fill={color.ink}>{w.place}</text>
      <text x={28} y={474} fontSize={fitSize(w.minutes, 25, 104)} fontWeight={650} fill={color.ink}>{w.minutes}</text>
      {PLACES.map((_, i) => (
        <g key={i}>
          <text x={x(i)} y={410} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{i + 1}</text>
          <rect x={x(i) - 41} y={432} width={82} height={64} rx={8} fill={color.track} stroke={color.muted} strokeWidth={2} strokeDasharray="6 5" />
        </g>
      ))}
      {slips.map((slip) => {
        const way = ramp(slip.way, 0, 1)
        // In the row a number fades out in its old place and comes back in its new one.
        const px = slip.move === 'out' || way < 0.5 ? x(slip.from) : x(slip.to)
        const hot = slip.move !== 'rest'
        return <Node key={slip.minutes} x={px} y={464} width={74} height={56} size={31} text={String(slip.minutes)} fill={hot ? '#ffe9a8' : '#fff'} stroke={hot ? color.sauce : color.ink} opacity={slip.move === 'out' ? 1 - way : hot ? Math.abs(1 - way * 2) : slip.minutes === 10 && !again ? enter : 1} />
      })}
      {slips.filter((slip) => slip.move === 'last' || (slip.move === 'swap' && slip.from > slip.to)).map((slip) => {
        const [a, b] = [x(slip.from), x(slip.to)]
        return (
          <g key={slip.minutes} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={`M${a} 502Q${a} 524 ${a - 20} 524H${b + 20}Q${b} 524 ${b} 504`} />
            <path d={`M${b - 8} 512L${b} 503L${b + 8} 512`} />
            {slip.move === 'swap' && <path d={`M${a - 8} 512L${a} 503L${a + 8} 512`} />}
          </g>
        )
      })}
      <text x={866} y={410} fontSize={fitSize(w.swaps, 25, 140)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.swaps}</text>
      <text x={866} y={490} fontSize={58} fontWeight={750} textAnchor="middle" fill={color.leaf}>{done}</text>
    </g>
  )
}

/** In: any order. Out: the most urgent one first. */
function Promise({ time }: Part) {
  const coming = [30, 8, 15]
  const out = [...coming].sort((a, b) => a - b)
  return (
    <g>
      <rect x={350} y={402} width={260} height={104} rx={14} fill={color.ink} />
      <text x={480} y={464} fontSize={fitSize('Priority queue', 30, 236)} fontWeight={700} textAnchor="middle" fill="#fff">Priority queue</text>
      {coming.map((n, i) => <Node key={n} x={236 - i * 88} y={454} width={72} height={60} size={32} text={String(n)} fill="#fff" stroke={color.ink} opacity={ramp(time, at('name') + 0.1 + i * 0.3)} />)}
      <Arrow from={[284, 454]} to={[338, 454]} width={7} />
      <Arrow from={[622, 454]} to={[676, 454]} width={7} />
      {out.map((n, i) => <Node key={n} x={900 - i * 88} y={454} width={72} height={60} size={32} text={String(n)} fill={i ? '#fff' : '#d5efdf'} stroke={i ? color.ink : color.leaf} opacity={ramp(time, at('name') + 1.4 + i * 1)} />)}
      {out.map((n, i) => <text key={n} x={900 - i * 88} y={518} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.leaf} opacity={ramp(time, at('name') + 1.4 + i * 1)}>{i + 1}.</text>)}
    </g>
  )
}

function Ways({ time, w }: Part) {
  const on = ramp(time, at('heap') + 0.8)
  return (
    <g>
      <text x={230} y={408} fontSize={fitSize(w.promise, 25, 320)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.promise}</text>
      <Node x={230} y={462} width={300} height={74} size={34} text="Priority queue" fill="#fff" stroke={color.ink} />
      <Arrow from={[570, 462]} to={[394, 462]} width={7} grow={ramp(time, at('heap') + 2)} />
      <g opacity={0.2 + on * 0.8}>
        <text x={730} y={408} fontSize={fitSize(w.how, 25, 380)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.how}</text>
        <Node x={730} y={462} width={300} height={74} size={36} text="Heap" fill={color.leaf} ink="#fff" />
      </g>
    </g>
  )
}

/** One path, even when there are very many slips. */
function Million({ time, w, lang }: Part) {
  const levels = (count: number) => Math.floor(Math.log2(count)) + 1
  return (
    <g>
      {[w.slips, w.levels, w.most].map((name, i) => <text key={i} x={28} y={414 + i * 50} fontSize={fitSize(name, 25, 230)} fontWeight={650} fill={color.ink}>{name}</text>)}
      {[steps.taken.length, 1_000_000].map((count, c) => {
        const x = 400 + c * 330
        return [count, levels(count), levels(count) - 1].map((value, i) => (
          <Node key={`${c}-${i}`} x={x} y={405 + i * 50} width={c ? 290 : 170} height={42} size={28} text={formatNumber(value, lang)} fill={i === 2 ? '#d5efdf' : color.track} stroke={i === 2 ? color.leaf : 'none'} opacity={ramp(time, at('steps') + (c ? 3.2 : 0.4) + i * 0.6)} />
        ))
      })}
    </g>
  )
}

/** The row is not sorted, and equal slips have no fixed order. */
function Rest({ time, w }: Part) {
  const x = (i: number) => 66 + i * 90
  return (
    <g>
      <text x={28} y={408} fontSize={fitSize(w.order, 25, 300)} fontWeight={650} fill={color.ink}>{w.order}</text>
      {steps.taken.map((n, i) => {
        const wrong = i > 0 && n < steps.taken[i - 1]!
        return (
          <g key={n}>
            <Node x={x(i)} y={466} width={76} height={60} size={32} text={String(n)} fill={i === 0 ? '#d5efdf' : '#fff'} stroke={i === 0 ? color.leaf : color.ink} />
            {wrong && <Mark x={x(i) - 45} y={512} r={15} ok={false} opacity={ramp(time, at('rest') + 2.8)} />}
          </g>
        )
      })}
      <g opacity={ramp(time, at('rest') + 4.8)}>
        <path d="M612 390V522" stroke={color.muted} strokeWidth={3} />
        <text x={640} y={408} fontSize={fitSize(w.same, 25, 290)} fontWeight={650} fill={color.ink}>{w.same}</text>
        {[0, 1].map((i) => <Node key={i} x={690 + i * 180} y={466} width={86} height={60} size={32} text="10" fill="#fff" stroke={color.ink} />)}
        <text x={780} y={482} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text>
      </g>
    </g>
  )
}
