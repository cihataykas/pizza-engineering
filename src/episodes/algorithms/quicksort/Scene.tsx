import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { bottleHeight, OilBottle, Plank } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Branch } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

/** One bottle finds its side of the pivot, or the pivot itself (or a bottle that is alone) finds its final place. */
interface Move { kind: 'pivot' | 'side' | 'alone'; bottle: number; pivot: number; slot: number; depth: number; smaller?: boolean }

/** The real thing, with the first bottle of each group as the pivot. Bottles keep their order inside a group. */
function quicksort(group: readonly number[], from = 0, depth = 0): Move[] {
  if (group.length === 0) return []
  const [pivot, ...rest] = group as [number, ...number[]]
  if (rest.length === 0) return [{ kind: 'alone', bottle: pivot, pivot, slot: from, depth }]
  const smaller = rest.filter((n) => n < pivot)
  const larger = rest.filter((n) => n >= pivot)
  const middle = from + smaller.length
  return [
    { kind: 'pivot', bottle: pivot, pivot, slot: middle, depth },
    ...rest.map((n): Move => ({ kind: 'side', bottle: n, pivot, depth, smaller: n < pivot, slot: n < pivot ? from + smaller.indexOf(n) : middle + 1 + larger.indexOf(n) })),
    ...quicksort(smaller, from, depth + 1),
    ...quicksort(larger, middle + 1, depth + 1),
  ]
}

const BOTTLES = [4, 2, 6, 1, 7, 3, 5]
const MOVES = quicksort(BOTTLES)
const SORTED = [...BOTTLES].sort((a, b) => a - b)
/** Every bottle that goes to a side costs one look. */
const looksOf = (moves: readonly Move[]) => moves.filter((move) => move.kind === 'side').length
const GOOD = looksOf(MOVES)
/** The same rule on a row that is in order already: the first one is always the smallest. */
const BAD_MOVES = quicksort(SORTED)
const BAD = looksOf(BAD_MOVES)
const PAIRS = (BOTTLES.length * (BOTTLES.length - 1)) / 2
/** How many looks each round takes: every pivot is one round. */
const rounds = (moves: readonly Move[]) => moves.filter((m) => m.kind === 'pivot').map((m) => moves.filter((s) => s.kind === 'side' && s.pivot === m.pivot).length)

/** The first round in `pick`, the two sides in `again`. */
const FIRST = 1 + BOTTLES.length - 1
const STARTS = MOVES.map((_, i) => (i === 0 ? at('pick') + 1.2 : i < FIRST ? at('pick') + 2.3 + (i - 1) * 0.52 : at('again') + 0.3 + (i - FIRST) * 0.54))
const BAD_STARTS = BAD_MOVES.filter((m) => m.kind !== 'side').map((_, i) => at('bad') + 1 + i * 0.62)

const SHELVES = [112, 226, 340] as const
const slotX = (slot: number) => 324 + slot * 92

/** Where a bottle stands. Sides go to the middle shelf, a bottle in its final place stands on the lowest one. */
function placeOf(bottle: number, time: number) {
  let x = slotX(BOTTLES.indexOf(bottle))
  let y: number = SHELVES[0]
  MOVES.forEach((move, i) => {
    if (move.bottle !== bottle) return
    const go = clamp((time - STARTS[i]!) / 0.5)
    if (go <= 0) return
    const to = move.kind === 'side' ? SHELVES[1] : SHELVES[2]
    // In front of the shelf, a little arc, then down to the new place.
    x = mix(x, slotX(move.slot), ease(go))
    y = mix(y, to, ease(go))
  })
  return { x, y }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const bad = time >= at('bad') && time < at('random')
  const wondering = time >= at('random') && time < at('recap')
  const i = STARTS.findLastIndex((start) => start <= time)
  const move = time < at('name') ? MOVES[i] : undefined
  const inPlace = (n: number) => MOVES.some((m, k) => m.kind !== 'side' && m.bottle === n && STARTS[k]! + 0.45 <= time)
  // The pair that the slow way compares right now.
  const pair = time >= at('slow') && time < at('ask') ? pairAt(time) : undefined
  const pick = Math.floor((time - at('random') - 2.2) / 0.28)

  return (
    <>
      <PlainWall tint="#d9e4c0" />
      <g>
        <path d="M262 20V368M938 20V368" stroke={color.woodDark} strokeWidth={14} />
        {SHELVES.map((y, s) => (
          <g key={y}>
            <rect x={268} y={y - 92} width={664} height={92} fill="#0d231e" opacity={0.09} />
            <Plank x={262} y={y} width={676} />
            {s === 2 && SORTED.map((_, slot) => <ellipse key={slot} cx={slotX(slot)} cy={y - 1} rx={30} ry={5} fill={color.leaf} opacity={0.4} />)}
          </g>
        ))}
      </g>
      {bad ? SORTED.map((n, k) => {
        const go = ease(clamp((time - BAD_STARTS[k]!) / 0.5))
        const next = time < BAD_STARTS[k]! && (k === 0 || time > BAD_STARTS[k - 1]! + 0.3)
        return <OilBottle key={n} n={n} x={slotX(k)} y={mix(SHELVES[0], SHELVES[2], go)} glow={next ? 1 : 0} />
      }) : wondering ? BOTTLES.map((n, k) => <OilBottle key={n} n={n} x={slotX(k)} y={SHELVES[0]} glow={pick >= 0 && [2, 5, 0, 6, 3, 1, 4, 4][Math.min(7, pick)] === k ? 1 : 0} />)
        : BOTTLES.map((n) => {
          const { x, y } = placeOf(n, time)
          const pivot = move && move.kind !== 'alone' && move.pivot === n && !(i === FIRST - 1 && time > STARTS[i]! + 0.8)
          return <OilBottle key={n} n={n} x={x} y={y} glow={pivot || pair?.includes(n) ? 1 : 0} tone={inPlace(n) ? '#2b8a57' : undefined} />
        })}
      {time >= at('pick') + 1.8 && time < at('again') && (
        <g>
          <Zone x={slotX(1)} text={w.smaller} opacity={show('pick', 'again')} left />
          <Zone x={slotX(5)} text={w.larger} opacity={show('pick', 'again')} />
        </g>
      )}
      <Mark x={slotX(3) + 40} y={SHELVES[2] - 70} ok r={18} opacity={time >= at('place') ? ramp(time, at('place') + 0.6) * show('place', 'again') : 0} />
      <Person x={124} y={362} look={WAITER} time={time} mood={bad ? -0.8 : time < at('pick') ? -0.1 : time >= at('name') || i === MOVES.length - 1 ? 1 : 0.5} arms={time >= at('slow') && !wondering ? 'point' : 'down'} />
      <Bubble x={124} y={164} text={w.which} opacity={show('ask', 'pick')} size={22} />
      <Bubble x={124} y={164} text={w.guess} size={34} opacity={show('random', 'recap')} />
      <Plate x={126} y={44} size={32} text="Quicksort" opacity={show('name', 'fast') + show('recap')} />
      <Plate x={126} y={112} size={30} text="Pivot" fill={color.sauce} opacity={ramp(time, at('name') + 2) * show('name', 'fast')} />
      <Plate x={126} y={44} size={30} text="O(n log n)" fill={color.leaf} opacity={show('fast', 'bad')} />
      <Plate x={126} y={44} size={34} text="O(n²)" fill={color.sauce} opacity={show('bad', 'random')} />

      <Board>
        {time < at('slow') ? <Want time={time} w={w} />
          : time < at('pick') ? <Pairs time={time} w={w} />
          : time < at('name') ? <Question time={time} w={w} i={i} />
          : time < at('fast') ? <Family time={time} />
          : time < at('random') ? <Rounds time={time} w={w} />
          : time < at('recap') ? <Dice time={time} w={w} pick={pick} />
          : <Family time={time} recap w={w} />}
      </Board>
      <Cut time={time} at={[at('pick'), at('name'), at('bad'), at('random'), at('recap')]} />
    </>
  )
}

/** All 21 pairs of seven bottles, one after the other. */
const ALL_PAIRS = BOTTLES.flatMap((a, i) => BOTTLES.slice(i + 1).map((b) => [a, b]))
const pairCount = (time: number) => clamp((time - at('slow') - 0.6) / 0.22, 0, PAIRS)
const pairAt = (time: number) => (pairCount(time) >= PAIRS || pairCount(time) <= 0 ? undefined : ALL_PAIRS[Math.floor(pairCount(time))])

function Zone({ x, text, opacity, left = false }: { x: number; text: string; opacity: number; left?: boolean }) {
  return (
    <g transform={`translate(${x} 254)`} opacity={opacity}>
      <rect x={-126} y={-14} width={252} height={30} rx={8} fill={color.ink} />
      <path d={left ? 'M-108 1H-84M-108 1L-98-7M-108 1L-98 9' : 'M108 1H84M108 1L98-7M108 1L98 9'} stroke={color.cheese} strokeWidth={4} strokeLinecap="round" fill="none" />
      <text y={9} fontSize={fitSize(text, 23, 160)} fontWeight={700} textAnchor="middle" fill={color.cheese}>{text}</text>
    </g>
  )
}

/** A bottle as a bar, for the board. */
function Bar({ x, n, fill = color.track, ink = color.ink, opacity = 1, scale = 1 }: { x: number; n: number; fill?: string; ink?: string; opacity?: number; scale?: number }) {
  const h = bottleHeight(n) * 1.1 * scale
  return (
    <g opacity={opacity}>
      <rect x={x - 24} y={516 - h} width={48} height={h} rx={5} fill={fill} />
      <text x={x} y={506} fontSize={27} fontWeight={750} textAnchor="middle" fill={ink}>{n}</text>
    </g>
  )
}

function Want({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <text x={210} y={506} fontSize={fitSize(w.small, 26, 160)} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.small}</text>
      <text x={750} y={506} fontSize={fitSize(w.large, 26, 160)} fontWeight={650} fill={color.inkSoft}>{w.large}</text>
      {SORTED.map((n, i) => <Bar key={n} x={268 + i * 71} n={n} fill="#b9d8cb" opacity={ramp(time, at('open') + 0.3 + i * 0.4)} />)}
    </g>
  )
}

function Pairs({ time, w }: { time: number; w: Words }) {
  const done = pairCount(time)
  return (
    <g>
      <text x={30} y={430} fontSize={fitSize(w.all, 27, 200)} fontWeight={650} fill={color.ink}>{w.all}</text>
      <Tally x={30} y={456} total={PAIRS} done={Math.floor(done)} size={32} gap={6} fill={color.sauce} />
      <text x={918} y={486} fontSize={44} fontWeight={750} textAnchor="end" fill={color.sauce}>{Math.floor(done)}</text>
    </g>
  )
}

/** "Smaller or larger than the pivot?", for the bottle of this moment, and the looks so far. */
function Question({ time, w, i }: { time: number; w: Words; i: number }) {
  const move = MOVES[Math.max(0, i)]!
  const side = move.kind === 'side'
  const looks = looksOf(MOVES.slice(0, i + 1))
  return (
    <g>
      {side ? (
        <g>
          <Node x={236} y={418} width={84} height={62} size={38} text={`${move.bottle}`} fill="#fff" stroke={color.muted} />
          <text x={318} y={432} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{move.smaller ? '<' : '>'}</text>
          <Node x={400} y={418} width={84} height={62} size={38} text={`${move.pivot}`} fill={color.cheese} stroke="#d9930d" />
          <Node x={640} y={418} width={260} height={56} size={28} text={move.smaller ? `← ${w.smaller}` : `${w.larger} →`} fill={move.smaller ? '#cfe0f7' : '#fde0d6'} />
        </g>
      ) : (
        <g>
          <Node x={400} y={418} width={84} height={62} size={38} text={`${move.bottle}`} fill={i < 0 ? '#fff' : move.kind === 'alone' ? '#d6ebe0' : color.cheese} stroke={color.leaf} opacity={i < 0 ? 0 : 1} />
          <Node x={640} y={418} width={260} height={56} size={28} text={w.place} fill={color.leaf} ink="#fff" opacity={i < 0 ? 0 : 1} />
        </g>
      )}
      <text x={30} y={502} fontSize={fitSize(w.looks, 27, 150)} fontWeight={650} fill={color.ink}>{w.looks}</text>
      <Tally x={194} y={474} total={GOOD} done={looks} size={38} gap={10} fill={color.leaf} />
      <text x={918} y={506} fontSize={42} fontWeight={750} textAnchor="end" fill={color.leaf} opacity={time > at('pick') + 0.4 ? 1 : 0}>{looks}</text>
    </g>
  )
}

/** Each pivot with its two sides. */
function Family({ time, recap = false, w }: { time: number; recap?: boolean; w?: Words }) {
  const from = recap ? at('recap') : at('name')
  const box = (n: number) => ({ x: 480 + (n - 4) * 100, y: n === 4 ? 404 : n % 2 === 0 ? 456 : 508 })
  return (
    <g>
      {MOVES.map((m) => {
        const parent = MOVES.filter((p) => p.kind === 'side' && p.bottle === m.bottle).at(-1)?.pivot
        if (m.kind === 'side') return null
        const shown = ramp(time, from + 0.5 + m.depth * 0.9)
        const [a, b] = [box(m.bottle), parent ? box(parent) : undefined]
        return (
          <g key={m.bottle} opacity={shown}>
            {b && <Branch from={[b.x + (a.x < b.x ? -33 : 33), b.y]} to={[a.x, a.y - 18]} stroke={color.inkSoft} />}
            <Node x={a.x} y={a.y} width={66} height={38} size={27} text={`${m.bottle}`} fill={m.kind === 'pivot' ? color.sauce : color.leaf} ink="#fff" />
          </g>
        )
      })}
      {recap && w && (
        <g opacity={ramp(time, at('recap') + 1)}>
          <text x={150} y={412} fontSize={fitSize(`← ${w.smaller}`, 27, 230)} fontWeight={700} textAnchor="middle" fill={color.ink}>← {w.smaller}</text>
          <text x={810} y={412} fontSize={fitSize(`${w.larger} →`, 27, 230)} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.larger} →</text>
        </g>
      )}
    </g>
  )
}

/** The looks of every round: with a good pivot, and with the smallest one each time. */
function Rounds({ time, w }: { time: number; w: Words }) {
  const rows = [
    { name: w.good, counts: rounds(MOVES), total: GOOD, fill: color.leaf, from: at('fast') + 0.6, step: 0.9 },
    { name: w.bad, counts: rounds(BAD_MOVES), total: BAD, fill: color.sauce, from: at('bad') + 1, step: 0.62 },
  ]
  return (
    <g>
      {rows.map((row, r) => {
        let x = 240
        const y = 418 + r * 72
        if (r === 1 && time < at('bad')) {
          return (
            <g key={r} opacity={ramp(time, at('fast') + 4)}>
              <text x={30} y={y + 10} fontSize={fitSize(w.all, 26, 190)} fontWeight={650} fill={color.ink}>{w.all}</text>
              <rect x={240} y={y - 26} width={PAIRS * 28} height={52} rx={6} fill="#a9b8b3" />
              <text x={918} y={y + 14} fontSize={42} fontWeight={750} textAnchor="end" fill={color.inkSoft}>{PAIRS}</text>
            </g>
          )
        }
        return (
          <g key={r}>
            <text x={30} y={y + 10} fontSize={fitSize(row.name, 26, 190)} fontWeight={650} fill={color.ink}>{row.name}</text>
            {row.counts.map((count, k) => {
              const left = x
              x += count * 28
              return (
                <g key={k} opacity={r === 0 && time >= at('bad') ? 1 : ramp(time, row.from + k * row.step, 0.4)}>
                  <rect x={left} y={y - 26} width={count * 28 - 4} height={52} rx={6} fill={row.fill} />
                  <text x={left + count * 14 - 2} y={y + 9} fontSize={26} fontWeight={750} textAnchor="middle" fill="#fff">{count}</text>
                </g>
              )
            })}
            <text x={918} y={y + 14} fontSize={42} fontWeight={750} textAnchor="end" fill={row.fill} opacity={ramp(time, row.from + row.counts.length * row.step)}>{row.total}</text>
          </g>
        )
      })}
    </g>
  )
}

/** The program sees numbers one by one and lets chance decide. */
function Dice({ time, w, pick }: { time: number; w: Words; pick: number }) {
  const chosen = pick < 0 ? -1 : [2, 5, 0, 6, 3, 1, 4, 4][Math.min(7, pick)]!
  return (
    <g>
      {BOTTLES.map((n, k) => <Node key={k} x={100 + k * 80} y={453} width={66} height={72} size={36} text={k === chosen && pick >= 7 ? `${n}` : '?'} fill={k === chosen ? color.cheese : color.track} stroke={k === chosen ? '#d9930d' : 'none'} />)}
      <Node x={792} y={453} width={250} height={66} size={30} text={w.lucky} fill={color.ink} ink={color.cheese} opacity={ramp(time, at('random') + 2.6)} />
    </g>
  )
}
