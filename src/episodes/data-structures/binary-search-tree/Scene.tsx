import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { PinBoard } from '../../../shop/AndroidParts'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import { CountRow, Link, OrderSlip, type Point } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

export interface Slip { number: number; left?: Slip; right?: Slip }
/** Puts a number in its place and returns every slip that was looked at on the way. */
export function insert(root: Slip, number: number): number[] {
  const way: number[] = []
  let slip = root
  for (;;) {
    way.push(slip.number)
    const side = number < slip.number ? 'left' : 'right'
    const next = slip[side]
    if (!next) { slip[side] = { number }; return way }
    slip = next
  }
}
/** Every slip that is looked at until the number is found. */
export function find(root: Slip | undefined, number: number): number[] {
  const way: number[] = []
  let slip = root
  while (slip) {
    way.push(slip.number)
    if (slip.number === number) break
    slip = number < slip.number ? slip.left : slip.right
  }
  return way
}
export function grow(numbers: number[]) {
  const root: Slip = { number: numbers[0]! }
  const ways = new Map<number, number[]>([[numbers[0]!, []]])
  for (const number of numbers.slice(1)) ways.set(number, insert(root, number))
  return { root, ways }
}

export const MIXED = [40, 70, 20, 80, 50, 30, 60]
export const ARRIVE = [50, 70, 30, 40, 20, 60, 80]
const SORTED = [...ARRIVE].sort((a, b) => a - b)
const TREE = grow(ARRIVE)
const CHAIN = grow(SORTED)
const FIND = find(TREE.root, 60)

const xOf = (number: number) => 480 + (SORTED.indexOf(number) - 3) * 104
const place = (number: number): Point => [xOf(number), 66 + TREE.ways.get(number)!.length * 96]
const parentOf = (number: number) => TREE.ways.get(number)!.at(-1)

/** When each slip sets off, and how long one step takes. */
const START: Record<number, [number, number]> = {
  50: [at('rule') + 1.9, 0.6], 70: [at('rule') + 4.8, 0.55], 30: [at('rule') + 3.2, 0.55],
  40: [at('build') + 0.2, 1.05], 20: [at('build') + 4.4, 0.3], 60: [at('build') + 5, 0.3], 80: [at('build') + 5.6, 0.3],
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      <PlainWall />
      {time < at('rule') ? <Mixed {...part} />
        : time >= at('chain') && time < at('recap') ? <Chain {...part} />
        : <Tree {...part} />}
      <Plate x={192} y={42} size={24} text="Binary search tree" opacity={show('name', 'sorted') * (time < at('levels') ? 1 : 0) + show('recap')} />
      <Plate x={780} y={42} size={28} text="O(log n)" opacity={show('levels', 'sorted') * ramp(time, at('levels') + 5.2)} />

      <Board>
        {time < at('rule') ? <Row {...part} />
          : time < at('build') ? <Rule {...part} />
          : time < at('find') ? <Steps {...part} number={40} way={TREE.ways.get(40)!} start={at('build') + 0.6} step={1.9} />
          : time < at('name') || time >= at('recap') ? <Steps {...part} number={60} way={FIND} start={time >= at('recap') ? at('recap') + 1 : at('find') + 1.4} step={1.5} />
          : time < at('levels') ? <Ways {...part} />
          : time < at('sorted') ? <Levels {...part} />
          : time < at('chain') ? <Sorted {...part} />
          : <ChainLooks {...part} />}
      </Board>
      <Cut time={time} at={[at('rule'), at('chain'), at('recap')]} />
    </>
  )
}

const LOOK_AT = [0, 1, 2, 3].map((i) => at('ask') + 1.8 + i * 1).concat([0, 1, 2].map((i) => at('slow') + 0.2 + i * 0.7))
const readSoFar = (time: number) => LOOK_AT.filter((start) => time >= start).length

/** Seven slips in no order. */
function Mixed({ time, w }: Part) {
  const read = readSoFar(time)
  const spot = (i: number): Point => [462 + (i - 3) * 94, i % 2 ? 214 : 106]
  return (
    <g>
      <PinBoard x={130} y={24} width={700} height={270} />
      {MIXED.map((number, i) => {
        const [x, y] = spot(i)
        return (
          <g key={number}>
            <OrderSlip x={x} y={y} text={String(number)} turn={[-7, 5, 8, -5, 4, -8, 6][i]} ring={read === i + 1 ? 1 : 0} />
            {i < read && <Mark x={x + 34} y={y + 28} r={14} ok={i === MIXED.length - 1} />}
          </g>
        )
      })}
      <Person x={70} y={362} look={WAITER} time={time} arms={read ? 'point' : 'down'} mood={read > 4 && read < 7 ? -0.4 : 0.6} />
      <Guest time={time} w={w} say={ramp(time, at('ask') + 0.2)} />
    </g>
  )
}

function Guest({ time, w, say = 0, mood = 0.6 }: { time: number; w: Words; say?: number; mood?: number }) {
  return (
    <g>
      <Person x={898} y={362} look={0} time={time} facing={-1} mood={mood} />
      <Bubble x={890} y={186} shift={-8} size={22} text={w.want} opacity={say} />
    </g>
  )
}

/** The slips on their strings. A new slip stops next to each slip it is compared with. */
function Tree({ time, w }: Part) {
  const again = time >= at('recap')
  const finding = during(script, time, 'find', 'name')
  const named = during(script, time, 'name', 'levels')
  const levels = during(script, time, 'levels', 'sorted')
  const sorted = during(script, time, 'sorted', 'chain')
  const lookStart = again ? at('recap') + 1 : at('find') + 1.4
  const looking = again || finding > 0
  const seen = looking ? FIND.filter((_, i) => time >= lookStart + i * 1.5) : []

  const where = (number: number): { at: Point; way: number; compare?: number } | null => {
    const [start, step] = START[number]!
    if (time < start) return null
    const way = TREE.ways.get(number)!
    const goal = place(number)
    const wait: Point = [number < 50 ? 160 : 800, 66]
    const stops: Point[] = [wait, ...way.map((other): Point => [place(other)[0] + (number < other ? -82 : 82), place(other)[1]]), goal]
    // At each slip it waits for a moment before it goes on.
    const pace = (time - start) / step
    const leg = Math.min(stops.length - 2, Math.floor(pace / 1.7))
    const t = ramp(pace, leg * 1.7, 1)
    const done = pace >= (stops.length - 2) * 1.7 + 1
    const [a, b] = [stops[leg]!, stops[leg + 1]!]
    return { at: done ? goal : [mix(a[0], b[0], t), mix(a[1], b[1], t)], way: done ? 1 : 0, compare: !done && t >= 1 ? way[leg] : undefined }
  }
  const slips = ARRIVE.map((number) => ({ number, spot: time >= at('find') ? { at: place(number), way: 1, compare: undefined } : where(number) }))
  const below = (number: number, top: number) => TREE.ways.get(number)!.includes(top) || number === top
  const dim = (number: number) => {
    if (!looking) return 1
    // After a look, the other side is skipped.
    const gone = FIND.slice(0, -1).some((top, i) => time >= lookStart + (i + 1) * 1.5 && number !== top && below(number, top) && !below(number, FIND[i + 1]!))
    return gone ? 0.28 : 1
  }
  const compared = slips.map(({ spot }) => spot?.compare)
  return (
    <g>
      <PinBoard x={130} y={14} width={700} height={286} />
      {[0, 1, 2].map((level) => (
        <g key={level} opacity={levels * ramp(time, at('levels') + 0.3 + level * 0.8)}>
          <rect x={138} y={66 + level * 96 - 38} width={684} height={76} rx={8} fill="#fff2c4" opacity={0.55} />
          <text x={level ? 480 : 590} y={74 + level * 96} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.level} {level + 1}</text>
        </g>
      ))}
      {slips.map(({ number, spot }) => {
        const parent = parentOf(number)
        return parent !== undefined && spot?.way === 1 && (
          <Link key={number} from={place(parent)} to={place(number)} opacity={dim(number)} width={seen.includes(number) ? 7 : 4} stroke={seen.includes(number) ? color.sauce : '#7a3f1a'}
            grow={time >= at('find') ? 1 : ramp(time, START[number]![0] + START[number]![1] * (TREE.ways.get(number)!.length * 1.7 + 1), 0.3)} />
        )
      })}
      {sorted > 0 && SORTED.map((number, i) => {
        const [x, y] = place(number)
        const down = ramp(time, at('sorted') + 1.8 + i * 0.5, 0.4)
        return <path key={number} d={`M${x} ${y + 30}V${mix(y + 30, 366, down)}`} stroke={color.sauce} strokeWidth={4} strokeDasharray="8 7" opacity={down * sorted} />
      })}
      {slips.map(({ number, spot }) => spot && (
        <OrderSlip key={number} x={spot.at[0]} y={spot.at[1]} text={String(number)} opacity={dim(number)} fill={spot.way === 1 ? undefined : '#ffe9a8'}
          ring={compared.includes(number) || (looking && seen.at(-1) === number) ? 1 : named > 0 && number === 50 ? named * ramp(time, at('name') + 2.4) : 0} />
      ))}
      {looking && seen.length === FIND.length && <Mark x={place(60)[0] + 42} y={place(60)[1] - 26} r={17} ok opacity={ramp(time, lookStart + 3.1)} />}
      {sorted > 0 && <path d={`M${mix(150, 812, ramp(time, at('sorted') + 1.6, 4))} 18V296`} stroke={color.sauce} strokeWidth={5} opacity={sorted * (1 - ramp(time, at('sorted') + 5.8))} />}
      <Person x={66} y={362} look={WAITER} time={time} arms={time < at('name') ? 'point' : 'down'} mood={0.8} />
      <Guest time={time} w={w} say={looking ? 1 - ramp(time, lookStart + 3.4) : 0} mood={looking && seen.length > 2 ? 1 : 0.6} />
    </g>
  )
}

/** The seven slips as they hang on the wall, and the looks so far. */
function Row({ time, w }: Part) {
  const read = readSoFar(time)
  return (
    <g>
      <RowLabel y={462}>{w.looks}</RowLabel>
      {MIXED.map((number, i) => <Node key={number} x={210 + i * 88} y={454} width={76} height={62} size={30} text={String(number)} fill={i >= read ? color.track : i === 6 ? '#d5efdf' : '#fbe3df'} stroke={i >= read ? 'none' : i === 6 ? color.leaf : color.sauce} />)}
      <text x={862} y={470} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.sauce}>{read}</text>
    </g>
  )
}

function Rule({ time, w }: Part) {
  const [l, r] = [ramp(time, at('rule') + 3), ramp(time, at('rule') + 4.6)]
  return (
    <g>
      <Node x={480} y={454} width={110} height={74} size={38} text="50" fill="#fff" stroke={color.ink} />
      <g opacity={0.2 + l * 0.8}>
        <Arrow from={[404, 454]} to={[330, 454]} width={7} />
        <Node x={226} y={454} width={184} height={66} size={29} text={w.smaller} fill="#dbeaf3" stroke="#1f6390" />
      </g>
      <g opacity={0.2 + r * 0.8}>
        <Arrow from={[556, 454]} to={[630, 454]} width={7} />
        <Node x={734} y={454} width={184} height={66} size={29} text={w.larger} fill="#ffe9a8" stroke="#a8741a" />
      </g>
    </g>
  )
}

/** Every comparison on the way, written down. */
function Steps({ time, w, number, way, start, step }: Part & { number: number; way: number[]; start: number; step: number }) {
  return (
    <g>
      {way.map((other, i) => {
        const on = ramp(time, start + i * step, 0.35)
        const same = other === number
        const small = number < other
        return (
          <g key={other} transform={`translate(${170 + i * 250} 0)`} opacity={0.12 + on * 0.88}>
            <rect x={-112} y={388} width={224} height={132} rx={12} fill={same ? '#d5efdf' : small ? '#dbeaf3' : '#fff2c4'} />
            <text y={440} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={on}>{number} {same ? '=' : small ? '<' : '>'} {other}</text>
            <g opacity={on}>
              {same ? <Mark x={-52} y={486} r={17} ok /> : <Arrow from={[small ? -26 : -74, 486]} to={[small ? -74 : -26, 486]} width={7} />}
              <text x={-10} y={495} fontSize={fitSize(same ? w.found : small ? w.left : w.right, 27, 112)} fontWeight={700} fill={color.ink}>{same ? w.found : small ? w.left : w.right}</text>
            </g>
          </g>
        )
      })}
      {number === 60 && (
        <g>
          <text x={866} y={424} fontSize={fitSize(w.looks, 26, 130)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.looks}</text>
          <text x={866} y={500} fontSize={62} fontWeight={750} textAnchor="middle" fill={color.leaf}>{way.filter((_, i) => time >= start + i * step).length}</text>
        </g>
      )}
    </g>
  )
}

/** Two ways down, one, or none. Three is too many. */
function Ways({ time, w }: Part) {
  return (
    <g>
      <text x={28} y={462} fontSize={fitSize(w.ways, 25, 150)} fontWeight={650} fill={color.ink}>{w.ways}</text>
      {[2, 1, 0, 3].map((count, c) => {
        const x = 250 + c * 190
        const on = ramp(time, at('name') + 2 + c * 0.9)
        const kids = Array.from({ length: count }, (_, i) => (count === 1 ? 34 : (i - (count - 1) / 2) * (count === 3 ? 48 : 68)))
        return (
          <g key={count} opacity={on}>
            {kids.map((dx) => <Link key={dx} from={[x, 412]} to={[x + dx, 482]} box={[42, 34]} stroke={count > 2 ? color.sauce : color.ink} />)}
            <Node x={x} y={412} width={50} height={36} text="" fill="#fff" stroke={count > 2 ? color.sauce : color.ink} />
            {kids.map((dx) => <Node key={dx} x={x + dx} y={482} width={40} height={34} text="" fill={color.track} stroke={count > 2 ? color.sauce : color.ink} />)}
            <text x={x + 40} y={421} fontSize={28} fontWeight={750} fill={count > 2 ? color.sauce : color.ink}>{count}</text>
            <Mark x={x + 86} y={412} r={15} ok={count < 3} />
          </g>
        )
      })}
    </g>
  )
}

/** Every level has room for twice as many. */
function Levels({ time, w, lang }: Part) {
  const cols = [1, 2, 3, 4, 5, 6, 20]
  const all = (level: number) => 2 ** level - 1
  return (
    <g>
      <text x={28} y={422} fontSize={fitSize(w.level, 25, 110)} fontWeight={650} fill={color.ink}>{w.level}</text>
      <text x={28} y={482} fontSize={fitSize(w.slips, 25, 110)} fontWeight={650} fill={color.ink}>{w.slips}</text>
      {cols.map((level, i) => {
        const last = level === 20
        const x = last ? 820 : 176 + i * 80
        const on = ramp(time, last ? at('levels') + 4.4 : at('levels') + 0.3 + i * 0.6)
        return (
          <g key={level} opacity={on}>
            <Node x={x} y={413} width={last ? 200 : 68} height={48} size={26} text={String(level)} fill={last ? color.leaf : color.track} ink={last ? '#fff' : color.ink} />
            <Node x={x} y={473} width={last ? 200 : 68} height={52} size={last ? 32 : 27} text={formatNumber(all(level), lang)} fill="#fff" stroke={last ? color.leaf : color.muted} />
          </g>
        )
      })}
      <text x={662} y={424} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('levels') + 4)}>…</text>
      <text x={662} y={484} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('levels') + 4)}>…</text>
      <text x={920} y={526} fontSize={22} fontWeight={650} textAnchor="end" fill={color.inkSoft} opacity={ramp(time, at('levels') + 4.8)}>{w.full}</text>
    </g>
  )
}

/** The slips fall straight down, and there they are in order. */
function Sorted({ time, w }: Part) {
  return (
    <g>
      <text x={28} y={440} fontSize={fitSize(w.sorted, 25, 90)} fontWeight={650} fill={color.ink}>{w.sorted}</text>
      {SORTED.map((number, i) => {
        const on = ramp(time, at('sorted') + 2.2 + i * 0.5, 0.35)
        return (
          <g key={number}>
            <rect x={xOf(number) - 43} y={398} width={86} height={66} rx={8} fill="none" stroke={color.muted} strokeWidth={2.5} strokeDasharray="7 6" />
            <Node x={xOf(number)} y={431} width={86} height={66} size={33} text={String(number)} fill="#d5efdf" stroke={color.leaf} opacity={on} />
          </g>
        )
      })}
      <Arrow from={[150, 500]} to={[812, 500]} width={6} grow={ramp(time, at('sorted') + 2, 3.6)} />
    </g>
  )
}

/** The same numbers in order: every slip goes to the right. */
function Chain({ time, w }: Part) {
  const spot = (i: number): Point => [480 + (i - 3) * 100, 44 + CHAIN.ways.get(SORTED[i]!)!.length * 41]
  const come = (i: number) => ramp(time, at('chain') + 0.5 + i * 0.5, 0.4)
  const read = SORTED.filter((_, i) => time >= at('chain') + 4.4 + i * 0.3).length
  return (
    <g>
      <PinBoard x={130} y={14} width={700} height={312} />
      {SORTED.map((number, i) => i > 0 && <Link key={number} from={spot(i - 1)} to={spot(i)} box={[66, 34]} grow={come(i)} width={i < read ? 6 : 4} stroke={i < read ? color.sauce : '#7a3f1a'} />)}
      {SORTED.map((number, i) => <OrderSlip key={number} x={spot(i)[0]} y={spot(i)[1]} width={66} height={35} size={23} text={String(number)} opacity={come(i)} ring={read === i + 1 ? 1 : 0} />)}
      <Person x={66} y={362} look={WAITER} time={time} arms="point" mood={read > 3 ? -0.6 : 0.3} />
      <Guest time={time} w={w} mood={read > 3 ? -0.5 : 0.4} />
    </g>
  )
}

function ChainLooks({ time, w }: Part) {
  const read = SORTED.filter((_, i) => time >= at('chain') + 4.4 + i * 0.3).length
  return (
    <g>
      <CountRow y={418} name={w.chain} total={find(CHAIN.root, 80).length} done={read} size={44} x={190} />
      <CountRow y={490} name={w.low} total={find(TREE.root, 80).length} done={clamp(read, 0, 3)} size={44} x={190} tone={color.leaf} />
      <text x={932} y={464} fontSize={fitSize(w.looks, 27, 180)} fontWeight={650} textAnchor="end" fill={color.ink}>{w.looks}</text>
    </g>
  )
}
