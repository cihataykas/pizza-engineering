import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { PinBoard } from '../../../shop/AndroidParts'
import { Slip } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

const SLIPS = [6, 3, 8, 1, 7, 2, 5, 4]
const COUNT = SLIPS.length

/** One slip moves up into the joined pile. `looked` is false when the other pile is empty: nothing to compare. */
interface Take { size: number; group: number; slot: number; slip: number; left?: number; right?: number; looked: boolean }

/** The real thing, from single slips up. `size` is the size of the piles that are being made. */
function mergeSort(slips: readonly number[]) {
  const takes: Take[] = []
  let piles = slips.map((slip) => [slip])
  while (piles.length > 1) {
    const next: number[][] = []
    for (let group = 0; group < piles.length / 2; group++) {
      const [left, right] = [[...piles[group * 2]!], [...piles[group * 2 + 1]!]]
      const size = left.length + right.length
      const joined: number[] = []
      while (left.length + right.length > 0) {
        const [a, b] = [left[0], right[0]]
        const fromLeft = b === undefined || (a !== undefined && a <= b)
        joined.push(fromLeft ? left.shift()! : right.shift()!)
        takes.push({ size, group, slot: group * size + joined.length - 1, slip: joined.at(-1)!, left: a, right: b, looked: a !== undefined && b !== undefined })
      }
      next.push(joined)
    }
    piles = next
  }
  return { takes, sorted: piles[0]! }
}
const { takes: TAKES, sorted: SORTED } = mergeSort(SLIPS)
const MERGE_LOOKS = TAKES.filter((take) => take.looked).length
/** Looking for the smallest again and again: 7 looks, then 6, 5, … */
const SIMPLE_LOOKS = SLIPS.reduce((sum, _, i) => sum + i, 0)

/** When each take starts. All pairs are joined at once, the bigger piles one after the other. */
const startOf = (take: Take, i: number) => {
  if (take.size === 2) return at('merge') + 1 + (i % 2) * 0.7
  if (take.size === 4) return take.group === 0 ? at('merge') + 2.7 + (i - 8) * 0.75 : at('last') + 0.05 + (i - 12) * 0.36
  return at('last') + 1.6 + (i - 16) * 0.43
}
const STARTS = TAKES.map(startOf)
const TAKE = 0.42

const BOARD = { x: 206, y: 20, width: 732, height: 330 }
/** Row 0 is one pile of eight, row 3 is eight piles of one. */
const rowY = (row: number) => 34 + row * 80
const slotX = (row: number, slot: number) => {
  const size = COUNT / 2 ** row
  const gap = [0, 40, 22, 14][row]!
  const groups = COUNT / size
  const step = (700 - gap * (groups - 1)) / COUNT
  return BOARD.x + 16 + step * (slot + 0.5) + Math.floor(slot / size) * gap
}
const rowOf = (size: number) => Math.log2(COUNT / size)
const splitAt = (row: number) => at('split') + 0.6 + (row - 1) * 1.7

interface Place { x: number; y: number; scale: number }

/** A slip gets small, slips through the gap below its new row, and is big again. So it never covers another one. */
function climb(from: Place, x: number, row: number, go: number): Place {
  if (go <= 0) return from
  const gap = rowY(row) + 56
  const down = ramp(go, 0, 0.35)
  const up = ramp(go, 0.68, 0.32)
  return { x: mix(from.x, x, ramp(go, 0.25, 0.5)), y: mix(mix(from.y, gap, down), rowY(row), up), scale: 1 - 0.58 * down + 0.58 * up }
}

/** Where a slip hangs. */
function placeOf(slip: number, time: number): Place {
  const slot = SLIPS.indexOf(slip)
  let [x, y] = [slotX(0, slot), rowY(0)]
  for (let row = 1; row <= 3; row++) {
    const go = ramp(time, splitAt(row), 1)
    x = mix(x, slotX(row, slot), go)
    y = mix(y, rowY(row), go)
  }
  return TAKES.reduce<Place>((place, take, i) => (
    take.slip === slip ? climb(place, slotX(rowOf(take.size), take.slot), rowOf(take.size), clamp((time - STARTS[i]! - 0.1) / TAKE)) : place
  ), { x, y, scale: 1 })
}

/** The way up once more, one level at a time: every slip moves once on each level. */
function levelPlace(slip: number, time: number) {
  return [2, 4, 8].reduce<Place>((place, size, i) => {
    const take = TAKES.find((one) => one.size === size && one.slip === slip)!
    return climb(place, slotX(rowOf(size), take.slot), rowOf(size), clamp((time - at('levels') - 1 - i * 1.5 - take.slot * 0.11) / 0.5))
  }, { x: slotX(3, SLIPS.indexOf(slip)), y: rowY(3), scale: 1 })
}

/** The simple way: the row in the middle of the board, and the slips that have been found below it. */
const FOUND_AT = [8.6, 15.6]
function simplePlace(slip: number, time: number): Place {
  const found = SORTED.indexOf(slip)
  const go = found < 2 && time >= at('hard') ? ramp((time - at('hard') - 0.8) / LENS, FOUND_AT[found]!, 1.4) : 0
  return { x: mix(slotX(0, SLIPS.indexOf(slip)), slotX(0, found), go), y: mix(92, 226, go), scale: 1 }
}

/** The slip that the simple way is looking at: eight in the first round, then the seven others. */
const LENS = 0.33
const TOUR = [...SLIPS, ...SLIPS.filter((slip) => slip !== SORTED[0])]
const searchAt = (time: number) => Math.floor((time - at('hard') - 0.8) / LENS)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const replay = time >= at('space') && time < at('recap')
  const searching = time >= at('hard') && time < at('easy')
  const search = searchAt(time)
  const i = STARTS.reduce((best, start, k) => (start <= time && (best < 0 || start >= STARTS[best]!) ? k : best), -1)
  const now = i >= 0 && time < at('name') ? TAKES[i] : undefined
  const done = time >= STARTS.at(-1)! + 0.7

  return (
    <>
      <PlainWall tint="#c8d8f0" />
      <PinBoard {...BOARD}>
        {time >= at('split') && [0, 1, 2, 3].map((row) => (
          Array.from({ length: 2 ** row }, (_, g) => {
            const size = COUNT / 2 ** row
            const left = slotX(row, g * size) - BOARD.x - 33
            const right = slotX(row, g * size + size - 1) - BOARD.x + 33
            return <rect key={`${row}-${g}`} x={left} y={rowY(row) - BOARD.y - 5} width={right - left} height={66} rx={8} fill="#b98448" opacity={0.4 * (row === 0 ? 1 : ramp(time, splitAt(row) - 0.2))} />
          })
        ))}
      </PinBoard>
      {replay ? <Extra time={time} /> : SLIPS.map((slip) => {
        const levels = time >= at('levels') && time < at('grow')
        const { x, y, scale } = time < at('split') ? simplePlace(slip, time) : levels ? levelPlace(slip, time) : placeOf(slip, time)
        const seen = searching && TOUR[search] === slip
        const first = now?.looked && time < STARTS[i]! + TAKE && (now.left === slip || now.right === slip)
        const pairs = time >= at('merge') + 0.3 && time < at('merge') + 2.4
        return (
          <g key={slip} transform={`translate(${x} ${y}) scale(${scale})`} opacity={time >= at('easy') && time < at('split') ? 0.3 : 1}>
            {(seen || first || (pairs && time < at('merge') + 1)) && <rect x={-32} y={-6} width={64} height={67} rx={8} fill={color.cheese} stroke={color.sauce} strokeWidth={4} />}
            <Slip x={0} y={0} text={`${slip}`} width={54} tone={done && !levels ? color.leaf : color.sauce} />
          </g>
        )
      })}
      {time >= at('easy') && time < at('split') && (
        <g opacity={show('easy', 'split')}>
          <Slip x={slotX(0, 6) - (slotX(0, 6) - 572) * ramp(time, at('easy') + 0.4, 0.8)} y={mix(92, 216, ramp(time, at('easy') + 0.4, 0.8))} text="5" width={54} tone={color.leaf} />
          <Mark x={630} y={243} ok r={20} opacity={ramp(time, at('easy') + 1.8)} />
        </g>
      )}
      {searching && search < TOUR.length && <Lens x={slotX(0, SLIPS.indexOf(TOUR[Math.max(0, search)]!))} y={176} />}
      <Person x={100} y={362} look={WAITER} time={time} mood={searching ? -0.6 : done || (time >= at('easy') && time < at('split')) ? 1 : 0.4} arms="point" />
      <Bubble x={100} y={164} shift={8} text={w.mixed} size={21} opacity={show('open', 'hard')} />
      <Bubble x={100} y={164} shift={0} text={w.again} opacity={ramp(time, at('hard') + 3.6) * show('hard', 'easy')} />
      <Bubble x={100} y={164} text={w.easy} opacity={show('easy', 'split')} />
      <Plate x={101} y={42} size={26} text="Merge sort" opacity={show('name', 'levels') + show('recap')} />
      <Plate x={101} y={42} size={25} text="O(n log n)" fill={color.leaf} opacity={show('levels', 'space')} />

      <Board>
        {time < at('hard') ? <Wish time={time} />
          : time < at('easy') ? <Simple time={time} w={w} />
          : time < at('split') ? <Single time={time} w={w} />
          : time < at('merge') ? <Splits time={time} w={w} />
          : time < at('name') ? <Joining time={time} w={w} now={now} i={i} done={done} />
          : time < at('levels') ? <Join time={time} w={w} />
          : time < at('grow') ? <Levels time={time} w={w} lang={lang} />
          : time < at('space') ? <Grow time={time} w={w} lang={lang} />
          : time < at('recap') ? <Memory time={time} w={w} />
          : <Shape time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('easy'), at('split'), at('name'), at('levels'), at('grow'), at('space'), at('recap')]} />
    </>
  )
}

function Lens({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M12 12L30 34" stroke={color.woodDark} strokeWidth={10} strokeLinecap="round" />
      <circle r={17} fill="#dff3f7" fillOpacity={0.8} stroke={color.ink} strokeWidth={5} />
      <path d="M0-26V-36M-8-30L0-38L8-30" stroke={color.sauce} strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** What hangs there, and how it should be. */
function Wish({ time }: { time: number }) {
  return (
    <g>
      {[SLIPS, SORTED].map((row, r) => row.map((n, i) => (
        <Node key={`${r}-${n}`} x={246 + i * 68} y={414 + r * 80} width={56} height={56} size={32} text={`${n}`} fill={r ? '#d6ebe0' : '#fff'} stroke={r ? color.leaf : color.muted}
          opacity={ramp(time, at('open') + (r ? 3.2 : 0.2) + i * 0.15, 0.3)} />
      )))}
      <Arrow from={[150, 408]} to={[150, 500]} grow={ramp(time, at('open') + 2.8)} width={6} />
      <Mark x={786} y={494} r={20} ok opacity={ramp(time, at('open') + 4.6)} />
    </g>
  )
}

/** The simple way: 7 looks for the smallest slip, 6 for the next, and so on. */
function Simple({ time, w }: { time: number; w: Words }) {
  const rows = SLIPS.length - 1
  const s = time < at('hard') ? 0 : clamp(searchAt(time) + 1, 0, TOUR.length)
  // The first slip of each round is only picked up. Every other one is a look.
  const done = s <= 8 ? Math.max(0, s - 1) : 7 + Math.max(0, s - 9)
  const before = (r: number) => Array.from({ length: r }, (_, i) => rows - i).reduce((sum, n) => sum + n, 0)
  return (
    <g>
      <text x={30} y={424} fontSize={fitSize(w.simple, 26, 180)} fontWeight={700} fill={color.ink}>{w.simple}</text>
      <text x={30} y={476} fontSize={fitSize(w.looks, 25, 110)} fontWeight={650} fill={color.inkSoft}>{w.looks}</text>
      <text x={204} y={480} fontSize={40} fontWeight={750} textAnchor="end" fill={color.sauce}>{done}</text>
      {Array.from({ length: rows }, (_, r) => (
        <g key={r} opacity={ramp(time, at('hard') - 0.2 + r * 0.05)}>
          <Tally x={262} y={384 + r * 20.5} total={rows - r} done={clamp(done - before(r), 0, rows - r)} size={17} gap={5} fill={color.sauce} />
          <text x={262 + (rows - r) * 22 + 10} y={399 + r * 20.5} fontSize={20} fontWeight={650} fill={color.inkSoft}>{rows - r}</text>
        </g>
      ))}
      <g opacity={ramp(time, at('hard') + 5.4)}>
        <text x={560} y={472} fontSize={40} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>=</text>
        <Node x={690} y={458} width={150} height={84} size={50} text={`${SIMPLE_LOOKS}`} fill="#fbe3df" stroke={color.sauce} ink={color.sauce} />
      </g>
    </g>
  )
}

function Single({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <Node x={300} y={453} width={92} height={78} size={44} text="5" fill="#d6ebe0" stroke={color.leaf} />
      <Arrow from={[366, 453]} to={[430, 453]} grow={ramp(time, at('easy') + 1)} />
      <Node x={612} y={453} width={330} height={70} size={30} text={w.alone} fill={color.leaf} ink="#fff" opacity={ramp(time, at('easy') + 1.4)} />
    </g>
  )
}

/** Eight, then four and four, then twos, then single slips. */
function Splits({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <RowLabel x={30} y={462}>{w.split}</RowLabel>
      {[0, 1, 2, 3].map((row) => (
        <g key={row} opacity={row === 0 ? 1 : ramp(time, splitAt(row) + 0.4)}>
          {Array.from({ length: 2 ** row }, (_, g) => {
            const width = 700 / 2 ** row
            return <Node key={g} x={216 + width * (g + 0.5)} y={396 + row * 38} width={width - 8} height={32} size={24} text={`${COUNT / 2 ** row}`} fill={row === 3 ? color.leaf : ['#d5e6df', '#b9d8cb', '#8fc3ac'][row]!} ink={row === 3 ? '#fff' : color.ink} />
          })}
        </g>
      ))}
    </g>
  )
}

/** The two first slips of this moment, and how many looks there have been. */
function Joining({ time, w, now, i, done }: { time: number; w: Words; now?: Take; i: number; done: boolean }) {
  const looks = TAKES.filter((take, k) => take.looked && STARTS[k]! <= time).length
  const pairs = i < 8
  const told = i >= 0 ? clamp((time - STARTS[i]!) / 0.15) : 0
  if (done) return (
    <g opacity={ramp(time, STARTS.at(-1)! + 0.7)}>
      {[[w.simple, SIMPLE_LOOKS, color.sauce], [w.merge, MERGE_LOOKS, color.leaf]].map(([name, count, fill], row) => (
        <g key={row}>
          <text x={250} y={428 + row * 72} fontSize={fitSize(`${name}`, 26, 215)} fontWeight={650} textAnchor="end" fill={color.ink}>{name}</text>
          <Tally x={274} y={405 + row * 72} total={SIMPLE_LOOKS} done={Number(count)} size={16} gap={4} fill={`${fill}`} />
          <text x={910} y={430 + row * 72} fontSize={38} fontWeight={750} textAnchor="end" fill={`${fill}`}>{count}</text>
        </g>
      ))}
    </g>
  )
  return (
    <g>
      <text x={30} y={428} fontSize={fitSize(w.first, 26, 190)} fontWeight={650} fill={color.ink}>{w.first}</text>
      {!pairs && now && (
        <g>
          <Node x={300} y={418} width={74} height={60} size={36} text={now.left === undefined ? '–' : `${now.left}`} fill={now.slip === now.left ? color.cheese : '#fff'} stroke={color.muted} />
          <text x={368} y={431} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={now.looked ? 1 : 0}>{now.left !== undefined && now.right !== undefined ? (now.left < now.right ? '<' : '>') : ''}</text>
          <Node x={436} y={418} width={74} height={60} size={36} text={now.right === undefined ? '–' : `${now.right}`} fill={now.slip === now.right ? color.cheese : '#fff'} stroke={color.muted} />
          <Arrow from={[490, 418]} to={[546, 418]} opacity={told} />
          <Node x={600} y={418} width={74} height={60} size={36} text={`${now.slip}`} fill={color.leaf} ink="#fff" opacity={told} />
        </g>
      )}
      {pairs && [0, 1, 2, 3].map((g) => {
        const [a, b] = [SLIPS[g * 2]!, SLIPS[g * 2 + 1]!]
        return (
          <g key={g} opacity={ramp(time, at('merge') + 0.3 + g * 0.1)}>
            <text x={290 + g * 160} y={431} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>{a} {a < b ? '<' : '>'} {b}</text>
          </g>
        )
      })}
      <text x={30} y={501} fontSize={fitSize(w.looks, 26, 150)} fontWeight={650} fill={color.ink}>{w.looks}</text>
      <Tally x={206} y={476} total={MERGE_LOOKS} done={looks} size={30} gap={7} fill={color.leaf} />
      <text x={910} y={504} fontSize={38} fontWeight={750} textAnchor="end" fill={color.leaf}>{looks}</text>
    </g>
  )
}

/** Two sorted lists into one, once more in a slow way. The front of each list is on its left. */
function Join({ time, w }: { time: number; w: Words }) {
  const from = at('name') + 1.6
  const lists = [0, 1].map((side) => SORTED.filter((n) => SLIPS.indexOf(n) < 4 === (side === 0)))
  return (
    <g>
      {[0, 1].map((side) => (
        <text key={side} x={928} y={424 + side * 76} fontSize={fitSize(`${w.list} ${side + 1}`, 25, 100)} fontWeight={650} textAnchor="end" fill={color.ink}>{w.list} {side + 1}</text>
      ))}
      <rect x={32} y={416} width={472} height={74} rx={10} fill={color.track} />
      {SORTED.map((n, k) => {
        const side = lists[0]!.includes(n) ? 0 : 1
        const go = ease(clamp((time - from - k * 0.45) / 0.45))
        return <Node key={n} x={mix(596 + lists[side]!.indexOf(n) * 60, 65 + k * 58, go)} y={mix(side ? 491 : 415, 453, go)} width={50} height={54} size={30} text={`${n}`} fill={side ? '#cfe0f7' : '#fde6b8'} stroke={side ? '#4b6cb0' : '#d9930d'} />
      })}
    </g>
  )
}

const LEVELS = (n: number) => Math.ceil(Math.log2(n))

/** 1,000 slips are halved about ten times until each one is alone. */
function Levels({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const halves = [1000]
  while (halves.at(-1)! > 1) halves.push(Math.ceil(halves.at(-1)! / 2))
  return (
    <g>
      {halves.map((n, i) => {
        const height = Math.max(4, 82 * (n / 1000))
        const shown = ramp(time, at('levels') + 0.3 + i * 0.36, 0.3)
        return (
          <g key={i} opacity={shown} transform={`translate(${72 + i * 82} 0)`}>
            <rect x={-26} y={492 - height} width={52} height={height} rx={4} fill={i === halves.length - 1 ? color.leaf : '#4b6cb0'} />
            <text y={484 - height} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>{formatNumber(n, lang)}</text>
            {i > 0 && <text y={520} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{i}</text>}
          </g>
        )
      })}
      <text x={72} y={520} fontSize={fitSize(w.levels, 22, 90)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.levels}</text>
    </g>
  )
}

/** slips x levels = moves, for 1,000 and for 2,000. */
function Grow({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      {[1000, 2000].map((n, row) => {
        const y = 418 + row * 70
        const seen = (k: number) => ramp(time, at('grow') + 0.3 + row * 1.7 + k * 0.4)
        const moves = n * LEVELS(n)
        return (
          <g key={n}>
            <text x={232} y={y + 10} fontSize={fitSize(`${formatNumber(n, lang)} ${w.slips}`, 29, 210)} fontWeight={700} textAnchor="end" fill={color.ink} opacity={seen(0)}>{formatNumber(n, lang)} {w.slips}</text>
            <text x={268} y={y + 10} fontSize={29} fontWeight={700} textAnchor="middle" fill={color.inkSoft} opacity={seen(1)}>×</text>
            <text x={300} y={y + 10} fontSize={fitSize(`${LEVELS(n)} ${w.levels}`, 29, 150)} fontWeight={700} fill={color.ink} opacity={seen(1)}>{LEVELS(n)} {w.levels}</text>
            <rect x={470} y={y - 24} width={440} height={48} rx={7} fill={color.track} />
            <rect x={470} y={y - 24} width={(440 * moves) / 22000 * seen(2)} height={48} rx={7} fill={row ? '#d9930d' : color.leaf} />
            <text x={486} y={y + 10} fontSize={fitSize(`${formatNumber(moves, lang)} ${w.moves}`, 26, 166)} fontWeight={750} fill="#fff" opacity={seen(3)}>{formatNumber(moves, lang)} {w.moves}</text>
          </g>
        )
      })}
    </g>
  )
}

/** The second copy: the joined list needs a place of its own. */
function Extra({ time }: { time: number }) {
  const final = TAKES.filter((take) => take.size === COUNT)
  return (
    <g>
      {[1, 0].map((row) => final.map((take, k) => {
        const slot = TAKES.find((one) => one.size === COUNT / 2 && one.slip === take.slip)!.slot
        const go = clamp((time - at('space') - 0.8 - k * 0.45) / 0.5)
        const { x, y, scale } = climb({ x: slotX(1, slot), y: rowY(1), scale: 1 }, slotX(0, take.slot), 0, go)
        return row === 0
          ? go > 0 && <g key={`${row}${k}`} transform={`translate(${x} ${y}) scale(${scale})`}><Slip x={0} y={0} text={`${take.slip}`} width={54} tone={color.leaf} /></g>
          : <Slip key={`${row}${k}`} x={slotX(1, slot)} y={rowY(1)} text={`${take.slip}`} width={54} opacity={1 - go * 0.7} />
      }))}
    </g>
  )
}

function Memory({ time, w }: { time: number; w: Words }) {
  const full = Math.min(8, Math.max(0, (time - at('space') - 1) / 0.45))
  return (
    <g>
      {[w.list, w.extra].map((name, row) => (
        <g key={name}>
          <text x={260} y={428 + row * 70} fontSize={fitSize(name, 27, 230)} fontWeight={650} textAnchor="end" fill={color.ink}>{name}</text>
          <Tally x={290} y={394 + row * 70} total={8} done={row ? full : 8} size={48} gap={10} fill={row ? '#d9930d' : color.counter} />
        </g>
      ))}
      <text x={776} y={502} fontSize={34} fontWeight={750} fill="#b5760a" opacity={ramp(full, 7.5, 0.5)}>+ 8</text>
    </g>
  )
}

/** Down to single slips, and up again in order. */
function Shape({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {[8, 4, 2, 1, 2, 4, 8].map((size, i) => {
        const x = 96 + i * 128
        const count = COUNT / size
        return (
          <g key={i} opacity={ramp(time, at('recap') + 0.3 + i * 0.4)}>
            {Array.from({ length: count }, (_, g) => <rect key={g} x={x - 44} y={384 + (g * 112) / count} width={88} height={112 / count - 4} rx={3} fill={i < 3 ? '#b9c9c4' : i === 3 ? color.cheese : color.leaf} />)}
            {i > 0 && <path d={`M${x - 70} 432L${x - 60} 440L${x - 70} 448`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          </g>
        )
      })}
      <text x={224} y={525} fontSize={fitSize(w.split, 25, 300)} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{w.split}</text>
      <text x={736} y={525} fontSize={fitSize(w.join, 25, 300)} fontWeight={700} textAnchor="middle" fill={color.leaf}>{w.join}</text>
    </g>
  )
}
