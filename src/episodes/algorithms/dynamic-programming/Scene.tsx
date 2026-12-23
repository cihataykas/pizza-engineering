import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ramp } from '../../../engine/timeline'
import { NumberDisc, ValueCoin } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Bench, PlainWall } from '../../../shop/Station'
import { Garland } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

const COINS = [1, 3, 4]
const AMOUNT = 6

/** One line of the notebook: every coin is tried, and the rest is looked up in the lines above. */
interface Try { coin: number; rest: number; count: number }
interface Line { amount: number; tries: Try[]; best: number; coins: number[]; from: number }

function notebook(amount: number): Line[] {
  const lines: Line[] = [{ amount: 0, tries: [], best: 0, coins: [], from: 0 }]
  for (let a = 1; a <= amount; a++) {
    const tries = COINS.filter((coin) => coin <= a).map((coin) => ({ coin, rest: a - coin, count: lines[a - coin]!.best + 1 }))
    const chosen = tries.reduce((x, y) => (y.count < x.count ? y : x))
    lines.push({ amount: a, tries, best: chosen.count, coins: [chosen.coin, ...lines[chosen.rest]!.coins].sort((x, y) => y - x), from: chosen.rest })
  }
  return lines
}
const LINES = notebook(AMOUNT)

/** One question and the questions that it asks. `known`: with a notebook, the answer stands there already. */
interface Ask { amount: number; depth: number; x: number; parent?: number; known: boolean; under: boolean; first: number; done: number }

/** The questions in the order in which they are asked. `x` counts the ends of the tree from left to right. */
function questions(amount: number): Ask[] {
  const asks: Ask[] = []
  const answered = new Set<number>()
  let ends = 0
  let clock = 0
  const ask = (left: number, depth: number, parent: number | undefined, under: boolean): number => {
    const me = asks.length
    const known = answered.has(left)
    const one: Ask = { amount: left, depth, x: 0, parent, known, under, first: under ? -1 : clock++, done: 0 }
    asks.push(one)
    const children = COINS.filter((coin) => coin <= left).map((coin) => ask(left - coin, depth + 1, me, under || known))
    one.x = children.length ? (children[0]! + children.at(-1)!) / 2 : ends++
    if (!under && !known) answered.add(left)
    one.done = clock
    return one.x
  }
  ask(amount, 0, undefined, false)
  return asks
}
const ASKS = questions(AMOUNT)
const ENDS = ASKS.filter((ask) => ask.amount === 0).length
const MEMO = ASKS.filter((ask) => !ask.under)
const SOLVED = MEMO.filter((ask) => !ask.known)
const LOOKED = MEMO.filter((ask) => ask.known)
const TIMES_ASKED = Array.from({ length: AMOUNT + 1 }, (_, amount) => ASKS.filter((ask) => ask.amount === amount).length)

/** How many questions there are without a notebook, for each amount up to 30. */
const COUNTS = (() => {
  const counts = [1]
  for (let a = 1; a <= 30; a++) counts.push(1 + COINS.filter((coin) => coin <= a).reduce((sum, coin) => sum + counts[a - coin]!, 0))
  return counts
})()

/** When each line of the notebook is worked out. */
const STARTS = [0, at('small') + 0.7, at('small') + 2.5, at('small') + 4.1, at('next') + 0.5, at('next') + 3.1, at('six') + 0.6]
const TRY = 0.5
const doneAt = (amount: number) => STARTS[amount]! + 0.3 + LINES[amount]!.tries.length * TRY
const REPLAY = LINES.map((_, a) => at('name') + 0.4 + a * 0.75)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const tree = (time >= at('tree') && time < at('small')) || (time >= at('memo') && time < at('grow'))
  const book = (time >= at('small') && time < at('memo')) || time >= at('recap')
  const now = time < at('name') ? STARTS.findLastIndex((start, a) => a > 0 && start <= time) : -1
  const written = (a: number) => (time < at('name') ? ramp(time, doneAt(a), 0.35) : time < at('memo') ? ramp(time, REPLAY[a]!, 0.35) : 1)

  return (
    <>
      <PlainWall tint="#e9b9a6" />
      <Garland y={-6} time={time} />
      {time < at('tree') ? <Stall time={time} w={w} />
        : tree ? <Tree time={time} memo={time >= at('memo')} />
        : book ? <Book now={now} written={written} looking={now > 0 ? LINES[now]!.tries[tryOf(now, time)]?.rest : undefined} glow={time >= at('recap') ? Math.floor((time - at('recap') - 0.4) / 0.7) : -1} />
        : time < at('limits') ? <Growth time={time} lang={lang} />
        : <Limits time={time} w={w} />}
      <Person x={100} y={362} look={WAITER} time={time} mood={time >= at('tree') && time < at('small') ? -0.7 : 0.7} arms="point" />
      {time < at('tree') && <Person x={866} y={362} look={6} time={time} facing={-1} mood={0.5} />}
      <Bubble x={866} y={166} text={w.six} size={22} opacity={show('open', 'ask')} />
      <Plate x={102} y={66} size={fitSize('Dynamic', 26, 170)} text="Dynamic" opacity={show('name', 'memo') + show('recap')} />
      <Plate x={102} y={114} size={fitSize('programming', 26, 170)} text="programming" opacity={show('name', 'memo') + show('recap')} />
      <Plate x={102} y={92} size={fitSize('Memoization', 26, 165)} text="Memoization" fill={color.sauce} opacity={show('memo', 'grow')} />

      <Board>
        {time < at('ask') ? <Goal time={time} />
          : time < at('tree') ? <Three time={time} w={w} />
          : time < at('small') ? <Asked time={time} w={w} />
          : time < at('name') ? <Tries time={time} now={Math.max(1, now)} w={w} />
          : time < at('memo') ? <Row w={w} written={written} />
          : time < at('grow') ? <Memo time={time} w={w} />
          : time < at('limits') ? <Numbers time={time} w={w} lang={lang} />
          : time < at('recap') ? <Memory time={time} w={w} />
          : <Row w={w} written={(a) => ramp(time, at('recap') + 0.3 + a * 0.7, 0.4)} arcs />}
      </Board>
      <Cut time={time} at={[at('tree'), at('small'), at('name'), at('memo'), at('grow'), at('limits'), at('recap')]} />
    </>
  )
}

const coinX = (i: number) => 330 + i * 150

/** The three coins of the fair, and what is left when each of them is the last one. */
function Stall({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <Bench x={226} width={508} tone="#5a4bb0" />
      {COINS.map((coin, i) => {
        const seen = ramp(time, at('ask') + 0.4 + i * 1.6)
        return (
          <g key={coin}>
            <ellipse cx={coinX(i)} cy={263} rx={34} ry={5} fill="#0d231e" opacity={0.25} />
            <ValueCoin x={coinX(i)} y={224} value={coin} r={36} />
            <Arrow from={[coinX(i), 178]} to={[coinX(i), 142]} opacity={seen} width={5} />
            <Node x={coinX(i)} y={104} width={96} height={62} size={38} text={`${AMOUNT - coin} ?`} fill="#fffdf6" stroke={color.ink} opacity={seen} />
          </g>
        )
      })}
      <Plate x={480} y={318} size={26} text={time < at('ask') ? w.fair : `${AMOUNT}: ${w.last}`} />
    </g>
  )
}

function Goal({ time }: { time: number }) {
  const seen = (d: number) => ramp(time, at('open') + d)
  return (
    <g>
      <Node x={250} y={453} width={110} height={90} size={56} text={`${AMOUNT}`} fill={color.ink} ink={color.cheese} opacity={seen(0.2)} />
      <text x={344} y={472} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(1)}>=</text>
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={seen(3.6 + i * 0.6)}>
          <circle cx={430 + i * 128} cy={453} r={40} fill="none" stroke={color.muted} strokeWidth={4} strokeDasharray="9 8" />
          <text x={430 + i * 128} y={467} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.inkSoft}>?</text>
          {i > 0 && <text x={366 + i * 128} y={467} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>}
        </g>
      ))}
    </g>
  )
}

/** Three smaller questions. The best answer is one coin more than the smallest of them. */
function Three({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {COINS.map((coin, i) => (
        <g key={coin} opacity={ramp(time, at('ask') + 0.6 + i * 1.6)}>
          <ValueCoin x={90 + i * 250} y={453} value={coin} r={32} />
          <text x={142 + i * 250} y={466} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
          <Node x={206 + i * 250} y={453} width={84} height={66} size={38} text={`${AMOUNT - coin} ?`} fill="#fff" stroke={color.ink} />
        </g>
      ))}
      <Node x={850} y={453} width={176} height={60} size={27} text={w.least} fill={color.leaf} ink="#fff" opacity={ramp(time, at('ask') + 5)} />
    </g>
  )
}

const TREE = { x: 204, y: 34, width: 738, height: 322 }
const askX = (ask: Ask) => TREE.x + 48 + (ask.x * (TREE.width - 96)) / (ENDS - 1)
const askY = (ask: Ask) => TREE.y + 27 + ask.depth * 44.5

/** All questions. With a notebook, the pale ones are never asked. */
function Tree({ time, memo }: { time: number; memo: boolean }) {
  const count = memo ? (time - at('memo') - 0.8) / 0.32 : (time - at('tree') - 0.4) / 0.13
  const mark = !memo && time > at('tree') + 4
  const shown = (ask: Ask, i: number) => (memo ? (ask.under ? 1 : clamp(count - ask.first)) : clamp(count - i))
  return (
    <g>
      <rect x={TREE.x + 4} y={TREE.y + 6} width={TREE.width} height={TREE.height} rx={6} fill="#0d231e" opacity={0.2} />
      <rect {...TREE} rx={6} fill="#fffdf6" />
      {ASKS.map((ask, i) => {
        const parent = ask.parent === undefined ? undefined : ASKS[ask.parent]!
        return parent && <path key={i} d={`M${askX(parent)} ${askY(parent) + 17}L${askX(ask)} ${askY(ask) - 17}`} stroke={color.inkSoft} strokeWidth={3} opacity={shown(ask, i) * (memo && ask.under ? 0.14 : 0.8)} />
      })}
      {ASKS.map((ask, i) => {
        const two = mark && ask.amount === 2
        const pale = memo && ask.under
        const solved = memo && !ask.known && count >= ask.done - 0.2
        const fill = memo ? (ask.known ? color.cheese : solved ? color.leaf : '#d8e4f5') : two ? color.sauce : '#d8e4f5'
        return <NumberDisc key={i} x={askX(ask)} y={askY(ask)} r={two ? 20 : 17} text={`${ask.amount}`} fill={pale ? '#eef1ef' : fill} ink={pale ? '#c3cdc9' : solved || two ? '#fff' : color.ink} stroke={pale ? undefined : memo && ask.known ? '#d9930d' : undefined} opacity={shown(ask, i)} />
      })}
    </g>
  )
}

/** How often each amount has been asked. */
function Asked({ time, w }: { time: number; w: Words }) {
  const count = Math.floor(clamp((time - at('tree') - 0.4) / 0.13, 0, ASKS.length))
  const so = ASKS.slice(0, count)
  return (
    <g>
      <text x={28} y={422} fontSize={fitSize(w.amount, 26, 130)} fontWeight={650} fill={color.inkSoft}>{w.amount}</text>
      <text x={28} y={492} fontSize={fitSize(w.asked, 26, 130)} fontWeight={650} fill={color.ink}>{w.asked}</text>
      {TIMES_ASKED.map((_, i) => {
        const amount = AMOUNT - i
        const two = amount === 2 && time > at('tree') + 4
        return (
          <g key={amount}>
            {two && <rect x={174 + i * 82} y={384} width={74} height={136} rx={9} fill="#fbe3df" stroke={color.sauce} strokeWidth={4} />}
            <text x={211 + i * 82} y={423} fontSize={31} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{amount}</text>
            <text x={211 + i * 82} y={498} fontSize={42} fontWeight={750} textAnchor="middle" fill={two ? color.sauce : color.ink}>{so.filter((ask) => ask.amount === amount).length}×</text>
          </g>
        )
      })}
      <text x={850} y={450} fontSize={62} fontWeight={750} textAnchor="middle" fill={color.sauce}>{count}</text>
      <text x={850} y={492} fontSize={fitSize(w.total, 28, 170)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.total}</text>
    </g>
  )
}

const rowPlace = (amount: number) => ({ x: amount <= 3 ? 222 : 590, y: 58 + ((amount - 1) % 3) * 94 })

/** The open notebook. Every line keeps one amount, its coins and how many there are. */
function Book({ now, written, looking, glow }: { now: number; written: (amount: number) => number; looking?: number; glow: number }) {
  return (
    <g>
      <rect x={198} y={46} width={748} height={312} rx={12} fill="#5a4bb0" />
      <rect x={208} y={40} width={364} height={308} rx={8} fill="#fffdf6" />
      <rect x={572} y={40} width={364} height={308} rx={8} fill="#fffaf0" />
      <path d="M572 40V348" stroke="#d8cdb4" strokeWidth={5} />
      {LINES.slice(1).map(({ amount, coins, best }) => {
        const { x, y } = rowPlace(amount)
        const seen = written(amount)
        const active = now === amount && seen < 1
        const looked = looking === amount && now > amount && written(now) < 1
        return (
          <g key={amount} transform={`translate(${x} ${y})`}>
            <rect x={-4} y={-6} width={340} height={84} rx={9} fill={looked ? '#fff0bf' : active ? '#eef3fb' : 'none'} stroke={looked ? '#d9930d' : active ? '#4b6cb0' : 'none'} strokeWidth={4} />
            <path d="M4 82H328" stroke="#cdd9ea" strokeWidth={3} />
            <text x={34} y={52} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink}>{amount}</text>
            <text x={82} y={49} fontSize={34} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>=</text>
            <g opacity={seen}>
              {coins.map((coin, i) => <ValueCoin key={i} x={136 + i * 64} y={36} value={coin} r={27} />)}
              <rect x={266} y={6} width={62} height={60} rx={8} fill={glow === amount ? color.sauce : color.leaf} />
              <text x={297} y={51} fontSize={42} fontWeight={750} textAnchor="middle" fill="#fff">{best}</text>
            </g>
            {seen < 1 && active && <text x={297} y={51} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.muted}>?</text>}
          </g>
        )
      })}
    </g>
  )
}

const tryOf = (amount: number, time: number) => Math.floor((time - STARTS[amount]! - 0.2) / TRY)

/** Every coin is tried: one coin, and the best answer for the rest from the notebook. */
function Tries({ time, now, w }: { time: number; now: number; w: Words }) {
  const line = LINES[now]!
  const k = tryOf(now, time)
  const done = time >= doneAt(now)
  const chosen = line.tries.findIndex((one) => one.count === line.best)
  return (
    <g>
      <Node x={74} y={453} width={92} height={96} size={58} text={`${now}`} fill={color.ink} ink={color.cheese} opacity={time >= STARTS[1]! ? 1 : 0.001} />
      {line.tries.map((one, i) => {
        const x = 146 + i * 268
        const best = done && i === chosen
        return (
          <g key={one.coin} opacity={k >= i && time >= STARTS[1]! ? 1 : 0}>
            <rect x={x} y={390} width={256} height={126} rx={10} fill={best ? '#d6ebe0' : color.track} stroke={best ? color.leaf : 'none'} strokeWidth={5} />
            <ValueCoin x={x + 40} y={434} value={one.coin} r={28} />
            <text x={x + 82} y={445} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
            <Node x={x + 122} y={434} width={50} height={50} size={32} text={`${one.rest}`} fill="#fff" stroke={color.muted} />
            <text x={x + 168} y={445} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink}>→</text>
            <text x={x + 217} y={450} fontSize={46} fontWeight={750} textAnchor="middle" fill={best ? color.leaf : color.ink}>{one.count}</text>
            <text x={x + 128} y={501} fontSize={fitSize(`${w.coins}: 1 + ${one.count - 1}`, 25, 230)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.coins}: 1 + {one.count - 1}</text>
          </g>
        )
      })}
    </g>
  )
}

/** The whole notebook in one row. With `arcs`, each answer shows on which one it stands. */
function Row({ w, written, arcs = false }: { w: Words; written: (amount: number) => number; arcs?: boolean }) {
  const x = (a: number) => 230 + a * 108
  return (
    <g>
      <text x={28} y={430} fontSize={fitSize(w.amount, 26, 140)} fontWeight={650} fill={color.inkSoft} opacity={arcs ? 0 : 1}>{w.amount}</text>
      <text x={28} y={arcs ? 492 : 492} fontSize={fitSize(w.best, 26, 140)} fontWeight={650} fill={color.ink}>{w.best}</text>
      {LINES.map((line, a) => (
        <g key={a}>
          {!arcs && <text x={x(a)} y={430} fontSize={34} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{a}</text>}
          <Node x={x(a)} y={482} width={78} height={66} size={42} text={written(a) > 0.5 ? `${line.best}` : ''} fill={written(a) > 0.5 ? '#d6ebe0' : color.track} stroke={written(a) > 0.5 ? color.leaf : 'none'} />
          {arcs && a > 0 && <path d={`M${x(line.from) + 8} 445Q${(x(line.from) + x(a)) / 2} ${400 - (a - line.from) * 9} ${x(a) - 8} 445`} pathLength={1} strokeDasharray={`${written(a)} 2`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" fill="none" opacity={written(a) > 0 ? 1 : 0} />}
        </g>
      ))}
    </g>
  )
}

/** From 6 down: each answer is written the first time, and looked up after that. */
function Memo({ time, w }: { time: number; w: Words }) {
  const clock = (time - at('memo') - 0.8) / 0.32
  const count = (list: readonly Ask[]) => list.filter((ask) => (ask.known ? ask.first + 0.5 : ask.done - 0.2) <= clock).length
  return (
    <g>
      <text x={28} y={420} fontSize={fitSize(w.amount, 26, 130)} fontWeight={650} fill={color.inkSoft}>{w.amount}</text>
      <text x={28} y={492} fontSize={fitSize(w.best, 26, 130)} fontWeight={650} fill={color.ink}>{w.best}</text>
      {LINES.map((_, i) => {
        const amount = AMOUNT - i
        const ask = SOLVED.find((one) => one.amount === amount)!
        const written = clock >= ask.done - 0.2
        const asked = clock >= ask.first + 0.5
        return (
          <g key={amount}>
            <text x={204 + i * 74} y={420} fontSize={30} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{amount}</text>
            <Node x={204 + i * 74} y={482} width={62} height={62} size={38} text={written ? `${LINES[amount]!.best}` : asked ? '?' : ''} fill={written ? '#d6ebe0' : color.track} stroke={written ? color.leaf : asked ? color.muted : 'none'} />
          </g>
        )
      })}
      {[[SOLVED, w.solved, color.leaf], [LOOKED, w.looked, color.cheese]].map(([list, name, fill], row) => (
        <g key={row}>
          <circle cx={724} cy={418 + row * 66} r={17} fill={fill as string} stroke={row ? '#d9930d' : 'none'} strokeWidth={3} />
          <text x={756} y={430 + row * 66} fontSize={36} fontWeight={750} fill={color.ink}>{count(list as Ask[])}</text>
          <text x={792} y={428 + row * 66} fontSize={fitSize(name as string, 27, 158)} fontWeight={650} fill={color.ink}>{name as string}</text>
        </g>
      ))}
    </g>
  )
}

const growing = (time: number) => Math.floor(clamp(6 + (time - at('grow') - 0.6) / 0.18, 6, 30))

/** One bar for each amount up to 30, and a notebook with as many lines. */
function Growth({ time, lang }: { time: number; lang: Lang }) {
  const n = growing(time)
  return (
    <g>
      <rect x={208} y={44} width={500} height={312} rx={6} fill="#0d231e" opacity={0.2} />
      <rect x={204} y={38} width={500} height={312} rx={6} fill="#fffdf6" />
      <path d="M224 312H688" stroke={color.muted} strokeWidth={4} strokeLinecap="round" />
      {COUNTS.slice(1, n + 1).map((count, i) => <rect key={i} x={226 + i * 15.4} y={312 - Math.max(2, (count / COUNTS[30]!) * 220)} width={11.5} height={Math.max(2, (count / COUNTS[30]!) * 220)} rx={2} fill={color.sauce} />)}
      {[1, 10, 20, 30].map((a) => <text key={a} x={232 + (a - 1) * 15.4} y={339} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{a}</text>)}
      <text x={424} y={92} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.sauce}>{formatNumber(COUNTS[n]!, lang)}</text>
      <rect x={742} y={44} width={196} height={312} rx={9} fill="#5a4bb0" />
      <rect x={750} y={38} width={180} height={308} rx={7} fill="#fffdf6" />
      {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${i < 15 ? 764 : 846} ${64 + (i % 15) * 18.6}h70`} stroke={i < n ? color.leaf : '#e4eae7'} strokeWidth={8} strokeLinecap="round" />)}
    </g>
  )
}

function Numbers({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const n = growing(time)
  return (
    <g>
      <Node x={100} y={453} width={120} height={100} size={60} text={`${n}`} fill={color.ink} ink={color.cheese} />
      <text x={200} y={428} fontSize={fitSize(w.again, 29, 200)} fontWeight={650} fill={color.ink}>{w.again}</text>
      <text x={924} y={430} fontSize={fitSize(`${formatNumber(COUNTS[n]!, lang)} ${w.total}`, 42, 500)} fontWeight={750} textAnchor="end" fill={color.sauce}>{formatNumber(COUNTS[n]!, lang)} {w.total}</text>
      <text x={200} y={502} fontSize={fitSize(w.notebook, 29, 200)} fontWeight={650} fill={color.ink}>{w.notebook}</text>
      <text x={924} y={504} fontSize={42} fontWeight={750} textAnchor="end" fill={color.leaf}>{n} {w.lines}</text>
    </g>
  )
}

/** The same small questions come back on the left. On the right, a list is split, and no part comes twice. */
const SAME = [['4', 180, 0], ['3', 100, 1, 0], ['1', 214, 1, 0], ['0', 290, 1, 0], ['2', 50, 2, 1], ['0', 150, 2, 1], ['0', 214, 2, 2], ['1', 50, 3, 4], ['0', 50, 4, 7]] as const
const OTHER = [['6 3 8 1', 180, 0], ['6 3', 96, 1, 0], ['8 1', 264, 1, 0], ['6', 56, 2, 1], ['3', 136, 2, 1], ['8', 224, 2, 2], ['1', 304, 2, 2]] as const

function Limits({ time, w }: { time: number; w: Words }) {
  const seen = (d: number) => ramp(time, at('limits') + d)
  return (
    <g>
      {[{ x: 204, nodes: SAME, ok: true, name: w.same, from: 2.8 }, { x: 582, nodes: OTHER, ok: false, name: w.other, from: 4.4 }].map(({ x, nodes, ok, name, from }) => (
        <g key={x} transform={`translate(${x} 38)`} opacity={0.3 + 0.7 * seen(from - 0.6)}>
          <rect x={4} y={6} width={360} height={316} rx={6} fill="#0d231e" opacity={0.2} />
          <rect width={360} height={316} rx={6} fill="#fffdf6" />
          {nodes.map((node, i) => {
            const parent = node[3] === undefined ? undefined : nodes[node[3]]!
            return parent && <path key={i} d={`M${parent[1]} ${42 + parent[2] * 58 + 18}L${node[1]} ${42 + node[2] * 58 - 18}`} stroke={color.muted} strokeWidth={4} />
          })}
          {nodes.map(([text, cx, depth], i) => {
            const twice = nodes.filter((other) => other[0] === text).length > 1
            return <Node key={i} x={cx} y={42 + depth * 58} width={Math.max(42, text.length * 16 + 18)} height={38} size={26} text={text} fill={twice ? color.cheese : '#d8e4f5'} stroke={twice ? '#d9930d' : 'none'} />
          })}
          <Node x={206} y={280} width={210} height={44} size={26} text={name} fill={ok ? color.leaf : '#8d9a96'} ink="#fff" />
          <Mark x={332} y={280} ok={ok} r={19} opacity={seen(from)} />
        </g>
      ))}
    </g>
  )
}

function Memory({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <text x={30} y={463} fontSize={fitSize(w.memory, 29, 140)} fontWeight={650} fill={color.ink}>{w.memory}</text>
      <Tally x={190} y={426} total={12} done={clamp((time - at('limits') - 0.5) / 0.3, 0, AMOUNT + 1)} size={52} gap={9} fill="#5a4bb0" />
      {LINES.map((line, i) => <text key={i} x={216 + i * 61} y={462} fontSize={29} fontWeight={750} textAnchor="middle" fill="#fff" opacity={ramp(time, at('limits') + 0.7 + i * 0.3, 0.2)}>{line.best}</text>)}
    </g>
  )
}
