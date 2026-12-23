import { fill as put } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { BackPerson, RailShelf, SizedPizza } from '../../../shop/AlgorithmParts'
import { Board, RowLabel } from '../../../shop/Board'
import { Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { StreetWindow } from '../../../shop/Machine'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

/** One comparison of two neighbors. */
interface Look<T> { round: number; i: number; swap: boolean; before: T[]; after: T[] }

/** The real thing: every look of a bubble sort that stops after a round without a swap. */
function bubbleSort<T>(items: readonly T[]): Look<T>[] {
  const row = [...items]
  const looks: Look<T>[] = []
  for (let end = row.length - 1, round = 1; end > 0; end--, round++) {
    let swapped = false
    for (let i = 0; i < end; i++) {
      const before = [...row]
      const swap = row[i]! > row[i + 1]!
      if (swap) {
        [row[i], row[i + 1]] = [row[i + 1]!, row[i]!]
        swapped = true
      }
      looks.push({ round, i, swap, before, after: [...row] })
    }
    if (!swapped) break
  }
  return looks
}

const PIZZAS = [2, 5, 1, 4, 3]
const LOOKS = bubbleSort(PIZZAS)
/** Two looks in `compare`, two in `walk`, the other rounds in `rounds`. */
const startOf = (k: number) => (k < 2 ? at('compare') + 1.3 + k * 2 : k < 4 ? at('walk') + 0.2 + (k - 2) * 2 : at('rounds') + 0.1 + (k - 4) * 1.12)
const spanOf = (k: number) => (k < 4 ? 1.7 : 1)
const NAMES = ['Leo', 'Ada', 'Mia', 'Efe']
const NAME_LOOKS = bubbleSort(NAMES)
const nameStart = (k: number) => at('list') + 0.7 + k * 0.85

/** The row at this moment: which look is going on, and how far the swap is. */
function rowAt<T>(looks: Look<T>[], start: (k: number) => number, span: (k: number) => number, time: number) {
  const k = looks.findLastIndex((_, i) => start(i) <= time)
  const p = k < 0 ? 0 : clamp((time - start(k)) / span(k))
  return { k, p, look: looks[k], swapped: ease(clamp((p - 0.4) / 0.6)) }
}

/** Before the plan, the waiter only walks along the row and looks at one pair after the other. */
function tourAt(time: number) {
  const turn = Math.max(0, (time - at('hands') - 0.8) / 1.5)
  const pairs = [0, 1, 2, 3, 2, 1, 0]
  const step = Math.min(pairs.length - 1, Math.floor(turn))
  const pair = pairs[step]!
  return { pair, from: pairs[Math.max(0, step - 1)]!, walked: step === 0 ? 1 : ramp(turn, step, 0.35) }
}

const SHELF = { x: 262, y: 130, width: 664 }
const spotX = (i: number) => 330 + i * 132
const sizeOf = (n: number) => 24 + n * 7

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const { k, p, look, swapped } = rowAt(LOOKS, startOf, spanOf, time)
  const order = look ? look.after : PIZZAS
  const sorted = time >= startOf(LOOKS.length - 1) + 1
  const screen = time >= at('list') && time < at('cost')

  // The waiter stands below the two pizzas of this look.
  const mid = (i: number) => (spotX(i) + spotX(i + 1)) / 2
  const last = k > 0 ? mid(LOOKS[k - 1]!.i) : mid(0)
  const moved = look ? ramp(time, startOf(k) - (k % 2 === 0 && k < 4 ? 0 : 0.12), Math.abs(last - mid(look.i)) > 200 ? 0.4 : 0.3) : 1
  const tour = tourAt(time)
  const x = look ? mix(last, mid(look.i), moved) : mix(mid(tour.from), mid(tour.pair), tour.walked)
  const place = (n: number) => {
    if (!look) return { x: spotX(PIZZAS.indexOf(n)), lift: 0 }
    const [a, b] = [look.before.indexOf(n), look.after.indexOf(n)]
    return { x: mix(spotX(a), spotX(b), swapped), lift: b > a ? Math.sin(swapped * Math.PI) * 78 : 0 }
  }
  const holds = (n: number) => look && !sorted && (look.before[look.i] === n || look.before[look.i + 1] === n)
  /** Pizzas at the end of the row that will not move again. */
  const fixed = sorted ? 5 : look ? look.round - 1 + (look.i === 5 - look.round - 1 && p > 0.95 ? 1 : 0) : 0

  return (
    <>
      <PlainWall tint="#f7dfae" />
      {screen ? <Computer time={time} w={w} /> : (
        <g>
          <StreetWindow x={286} y={20} width={616} height={100} />
          <RailShelf {...SHELF} />
          {[...order].sort((a, b) => place(a).lift - place(b).lift).map((n) => (
            <SizedPizza key={n} n={n} size={sizeOf(n)} {...place(n)} y={SHELF.y}
              fill={order.indexOf(n) >= 5 - fixed ? color.leaf : undefined} stroke={holds(n) ? color.sauce : undefined} />
          ))}
          <BackPerson x={x} look={WAITER} time={time} walking={(moved > 0 && moved < 1 && last !== x) || (!look && tour.walked > 0 && tour.walked < 1)}
            hands={time >= at('hands') && !sorted ? [[x - 62, 184], [x + 62, 184]] : [[x - 34, 314], [x + 34, 314]]} />
        </g>
      )}
      <Person x={118} y={362} look={OWNER} time={time} mood={sorted ? 1 : time < at('compare') ? -0.4 : 0.4} arms={time < at('hands') || (time >= at('limits') && time < at('recap')) ? 'point' : 'down'} />
      <Bubble x={118} y={150} shift={12} text={w.mixed} opacity={show('open', 'hands')} />
      <Bubble x={118} y={150} shift={16} text={w.two} opacity={show('hands', 'compare')} />
      <Bubble x={118} y={150} shift={12} text={w.done} opacity={ramp(time, startOf(LOOKS.length - 1) + 1) * show('rounds', 'name')} />
      <Bubble x={118} y={150} shift={12} text={w.glance} opacity={show('limits', 'recap')} />
      <Plate x={140} y={42} size={32} text="Bubble sort" opacity={show('name', 'cost') + show('recap')} />
      <Plate x={140} y={42} size={34} text="O(n²)" fill={color.sauce} opacity={show('cost', 'limits')} />

      <Board>
        {time < at('compare') ? <Row time={time} w={w} row={PIZZAS} glass={ramp(time, at('hands') + 0.4)} />
          : time < at('name') ? <Now time={time} w={w} k={k} p={p} />
          : time < at('list') ? <Water time={time} />
          : time < at('cost') ? <NameLook time={time} w={w} />
          : time < at('limits') ? <Cost time={time} w={w} />
          : time < at('recap') ? <Limits time={time} w={w} />
          : <Row time={time} w={w} row={LOOKS.at(-1)!.after} glass={0} done />}
      </Board>
      <Cut time={time} at={[at('compare'), at('name'), at('list'), at('cost'), at('limits'), at('recap')]} />
    </>
  )
}

const cellX = (i: number) => 270 + i * 126

/** The numbers of the row. Only two of them can be seen at a time. */
function Row({ time, w, row, glass, done = false }: { time: number; w: Words; row: number[]; glass: number; done?: boolean }) {
  const pair = done ? -1 : tourAt(time).pair
  return (
    <g>
      <text x={186} y={462} fontSize={fitSize(w.small, 25, 130)} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.small}</text>
      <text x={858} y={462} fontSize={fitSize(w.large, 25, 96)} fontWeight={650} fill={color.inkSoft}>{w.large}</text>
      {row.map((n, i) => {
        const seen = glass <= 0 || i === pair || i === pair + 1
        return (
          <g key={n} opacity={ramp(time, (done ? at('recap') : at('open')) + 0.2 + i * 0.2, 0.3)}>
            <Node x={cellX(i)} y={453} width={98} height={72} size={40} text={`${n}`} fill={done ? '#d6ebe0' : '#fff'} stroke={done ? color.leaf : color.muted} opacity={seen ? 1 : 1 - glass * 0.75} />
            {i > 0 && (done ? <path d={`M${cellX(i) - 57} 444L${cellX(i) - 69} 453L${cellX(i) - 57} 462`} stroke={color.leaf} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              : row[i - 1]! > n && glass <= 0 && <Mark x={cellX(i) - 63} y={412} r={16} ok={false} opacity={ramp(time, at('open') + 2.4 + i * 0.4)} />)}
          </g>
        )
      })}
      {glass > 0 && <rect x={cellX(pair) - 60} y={404} width={246} height={98} rx={14} fill="none" stroke={color.sauce} strokeWidth={6} opacity={glass} />}
    </g>
  )
}

/** The look of this moment, and how many looks there have been. */
function Now({ time, w, k, p }: { time: number; w: Words; k: number; p: number }) {
  const look = LOOKS[Math.max(0, k)]!
  const [a, b] = [look.before[look.i]!, look.before[look.i + 1]!]
  const told = k >= 0 ? clamp((p - 0.2) * 6) : 0
  const swaps = (round: number) => LOOKS.filter((l) => l.round === round && l.swap).length
  const finished = time > startOf(LOOKS.length - 1) + 1
  return (
    <g>
      <text x={30} y={430} fontSize={fitSize(put(w.round, { n: look.round }), 27, 150)} fontWeight={700} fill={color.ink}>{put(w.round, { n: look.round })}</text>
      <Node x={250} y={421} width={76} height={62} size={38} text={`${a}`} fill="#fff" stroke={color.sauce} />
      <text x={325} y={435} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={told}>{a > b ? '>' : '<'}</text>
      <Node x={400} y={421} width={76} height={62} size={38} text={`${b}`} fill="#fff" stroke={color.sauce} />
      <Node x={572} y={421} width={190} height={56} size={28} text={look.swap ? w.swap : w.stay} fill={look.swap ? color.cheese : color.track} opacity={told} />
      <g opacity={ramp(time, at('rounds') + 0.2)}>
        <Node x={808} y={421} width={220} height={56} size={26} text={w.none} fill={finished ? color.leaf : color.track} ink={finished ? '#fff' : color.inkSoft} dashed={!finished} stroke={finished ? 'none' : color.muted} />
        <Mark x={918} y={394} r={18} ok opacity={finished && swaps(look.round) === 0 ? ramp(time, startOf(LOOKS.length - 1) + 1) : 0} />
      </g>
      <RowLabel x={30} y={507}>{w.looks}</RowLabel>
      <Tally x={212} y={480} total={LOOKS.length} done={k + (k >= 0 ? clamp(p * 5) : 0)} size={38} gap={12} fill={(i) => [color.sauce, '#d9930d', '#4b6cb0'][LOOKS[i]!.round - 1]!} />
      <text x={690} y={512} fontSize={36} fontWeight={750} fill={color.ink}>{Math.max(0, k + 1)}</text>
    </g>
  )
}

/** Round 1 once more, as bubbles in a tube: the largest one goes to the end. */
function Water({ time }: { time: number }) {
  const first = LOOKS.filter((l) => l.round === 1)
  const from = at('name') + 1.4
  const { look, swapped } = rowAt(first, (k) => from + k * 1.05, () => 1, time)
  const place = (n: number) => (look ? mix(look.before.indexOf(n), look.after.indexOf(n), swapped) : PIZZAS.indexOf(n))
  const up = (n: number) => (look && look.after.indexOf(n) > look.before.indexOf(n) ? -1 : look && look.after.indexOf(n) < look.before.indexOf(n) ? 1 : 0)
  return (
    <g>
      <rect x={110} y={384} width={740} height={142} rx={71} fill="#d8eef6" stroke="#8fc0d4" strokeWidth={5} />
      <path d="M170 402H700" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      {PIZZAS.map((n) => {
        const r = 14 + n * 4
        return (
          <g key={n} transform={`translate(${200 + place(n) * 140} ${455 + up(n) * Math.sin(swapped * Math.PI) * 34 + Math.sin(time * 2 + n) * 2})`}>
            <circle r={r} fill={n === 5 ? '#4aa3c7' : '#fff'} fillOpacity={n === 5 ? 1 : 0.85} stroke="#2f7fa3" strokeWidth={3.5} />
            <text y={9} fontSize={25} fontWeight={750} textAnchor="middle" fill={n === 5 ? '#fff' : color.ink}>{n}</text>
          </g>
        )
      })}
    </g>
  )
}

/** A list of names on a screen, sorted with the same function. */
function Computer({ time, w }: { time: number; w: Words }) {
  const { look, swapped } = rowAt(NAME_LOOKS, nameStart, () => 0.8, time)
  const place = (n: string) => (look ? mix(look.before.indexOf(n), look.after.indexOf(n), swapped) : NAMES.indexOf(n))
  const side = (n: string) => (look && look.swap ? (look.before.indexOf(n) === look.i ? 1 : look.before.indexOf(n) === look.i + 1 ? -1 : 0) * Math.sqrt(Math.max(0, Math.sin(swapped * Math.PI))) * 62 : 0)
  const end = time > nameStart(NAME_LOOKS.length - 1) + 0.8
  return (
    <g>
      <Bench x={330} width={560} />
      <Monitor x={610} y={256} width={440} height={196}>
        <rect width={440} height={36} fill={color.counter} />
        <text x={220} y={26} fontSize={fitSize(w.names, 23, 300)} fontWeight={700} textAnchor="middle" fill="#fff">{w.names}</text>
        {NAMES.map((n) => {
          const now = look && !end && (look.before[look.i] === n || look.before[look.i + 1] === n)
          return (
            <g key={n} transform={`translate(${220 + side(n)} ${57 + place(n) * 38})`}>
              <rect x={-58} y={-17} width={116} height={34} rx={6} fill={end ? '#d6ebe0' : now ? color.cheese : color.track} />
              <text y={8.5} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{n}</text>
            </g>
          )
        })}
        <Mark x={398} y={160} r={20} ok opacity={end ? 1 : 0} />
      </Monitor>
    </g>
  )
}

/** The two names of this moment. */
function NameLook({ time, w }: { time: number; w: Words }) {
  const { k, p, look } = rowAt(NAME_LOOKS, nameStart, () => 0.8, time)
  const now = look ?? NAME_LOOKS[0]!
  const [a, b] = [now.before[now.i]!, now.before[now.i + 1]!]
  const told = k >= 0 ? clamp((p - 0.1) * 6) : 0
  return (
    <g>
      <Node x={150} y={453} width={150} height={66} size={34} text={a} fill="#fff" stroke={color.sauce} />
      <text x={266} y={468} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={told}>{a > b ? '>' : '<'}</text>
      <Node x={382} y={453} width={150} height={66} size={34} text={b} fill="#fff" stroke={color.sauce} />
      <Node x={594} y={453} width={200} height={60} size={29} text={now.swap ? w.swap : w.stay} fill={now.swap ? color.cheese : color.track} opacity={told} />
      <RowLabel x={740} y={462}>{w.looks}</RowLabel>
      <text x={910} y={467} fontSize={38} fontWeight={750} textAnchor="end" fill={color.ink}>{k + 1}</text>
    </g>
  )
}

/** One dot for each look: 9 + 8 + … + 1 for ten pizzas, 19 + 18 + … + 1 for twenty. */
function Cost({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {[10, 20].map((n, i) => {
        const from = at('cost') + 0.6 + i * 2.2
        const rows = clamp((time - from) / 1.6) * (n - 1)
        const total = (n * (n - 1)) / 2
        const x = 236 + i * 440
        let d = ''
        for (let r = 0; r < Math.floor(rows); r++) for (let c = 0; c < n - 1 - r; c++) d += `M${x + c * 13} ${389 + r * 7.4}h6`
        return (
          <g key={n} opacity={ramp(time, from - 0.3)}>
            <path d={d} stroke={i ? color.sauce : color.counter} strokeWidth={5.4} />
            <text x={x - 24} y={430} fontSize={fitSize(put(w.pizzas, { n }), 26, 190)} fontWeight={650} textAnchor="end" fill={color.ink}>{put(w.pizzas, { n })}</text>
            <text x={x - 24} y={480} fontSize={42} fontWeight={750} textAnchor="end" fill={i ? color.sauce : color.counter} opacity={ramp(time, from + 1.4)}>{total}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Five numbers fit into one glance, a long list does not. */
function Limits({ time, w }: { time: number; w: Words }) {
  const step = Math.floor((time - at('limits')) * 5)
  return (
    <g>
      {[1, 2, 3, 4, 5].map((n, i) => <Node key={n} x={74 + i * 60} y={452} width={50} height={54} size={30} text={`${n}`} fill="#d6ebe0" />)}
      <Mark x={380} y={452} r={22} ok opacity={ramp(time, at('limits') + 1)} />
      <g opacity={ramp(time, at('limits') + 2.6)}>
        <text x={684} y={418} fontSize={fitSize(w.slow, 26, 440)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.slow}</text>
        {Array.from({ length: 48 }, (_, i) => <rect key={i} x={446 + i * 10} y={510 - ((i * 37) % 53) - 14} width={7} height={((i * 37) % 53) + 14} rx={2} fill={i === step % 47 || i === (step % 47) + 1 ? color.sauce : color.muted} />)}
      </g>
    </g>
  )
}
