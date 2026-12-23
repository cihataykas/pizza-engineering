import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { GlassCase, PointHand, PriceTag } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Salad } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { looks, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import { Bread, Cake, Lemonade } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

const PRICES = [1, 3, 4, 7, 9, 13, 15, 18]
const TARGET = 20
const MIXED = [7, 3, 18, 9, 1, 13, 4, 15]
const N = PRICES.length

/** The two places of this look and their sum. The next look moves one of the pointers. */
interface Look { left: number; right: number; sum: number }

function twoPointers(prices: readonly number[], target: number): Look[] {
  const steps: Look[] = []
  let [left, right] = [0, prices.length - 1]
  while (left < right) {
    const sum = prices[left]! + prices[right]!
    steps.push({ left, right, sum })
    if (sum === target) break
    if (sum < target) left++
    else right--
  }
  return steps
}
const LOOKS = twoPointers(PRICES, TARGET)
/** A sum that no pair reaches: the worst case, every step rules out one more thing. */
const WORST_TARGET = 40
const WORST = twoPointers(PRICES, WORST_TARGET)
const LOST = twoPointers(MIXED, TARGET)
const PAIRS = PRICES.flatMap((_, a) => PRICES.map((__, b) => [a, b] as const).filter(([, b]) => b > a))

/** Which looks run when. `starts[k]` is the moment at which the pointers begin to move to look k. */
interface Run { row: readonly number[]; target: number; looks: readonly Look[]; starts: readonly number[] }
const MAIN: Run = { row: PRICES, target: TARGET, looks: LOOKS, starts: LOOKS.map((_, k) => [at('ends') + 0.4, at('drop') + 3.4][k] ?? at('found') + 0.7 + (k - 2) * 1.05) }
const AGAIN: Run = { row: PRICES, target: TARGET, looks: LOOKS, starts: LOOKS.map((_, k) => at('name') + (k === 0 ? 0 : 0.6 + k * 0.85)) }
const LONG: Run = { row: PRICES, target: WORST_TARGET, looks: WORST, starts: WORST.map((_, k) => at('work') + (k === 0 ? 0 : 0.3 + k * 0.6)) }
const MIX: Run = { row: MIXED, target: TARGET, looks: LOST, starts: LOST.map((_, k) => at('order') + (k === 0 ? 0 : 0.8 + k * 1.1)) }
const MOVE = 0.45

const runAt = (time: number) => (time < at('name') ? MAIN : time < at('work') ? AGAIN : time < at('word') ? LONG : time < at('order') ? undefined : time < at('recap') ? MIX : MAIN)

function stateOf(run: Run, time: number) {
  const k = run.starts.findLastIndex((start) => start <= time)
  const look = run.looks[Math.max(0, k)]!
  const before = run.looks[Math.max(0, k - 1)]!
  const go = k < 0 ? 0 : ramp(time, run.starts[k]!, MOVE)
  return { k, look, go, left: mix(before.left, look.left, go), right: mix(before.right, look.right, go), told: k >= 0 && time > run.starts[k]! + (k === 0 && run === MAIN ? 2.6 : MOVE) }
}

const CASE = { x: 222, y: 182, width: 712, height: 146 }
const itemX = (place: number) => 270 + place * 88
const TAG = CASE.y + 27

/** What costs how much. */
function Good({ x, price }: { x: number; price: number }) {
  const y = CASE.y - 3
  switch (price) {
    case 1: return <g transform={`translate(${x} ${y})`}><path d="M0 0V-34" stroke="#c9d7d2" strokeWidth={5} strokeLinecap="round" /><circle cy={-46} r={16} fill={color.sauce} /><path d="M-8-46Q-6-56 3-54Q10-50 5-43Q-1-39-4-44" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" fill="none" /></g>
    case 3: return <Lemonade x={x} y={y} size={0.95} />
    case 4: return <Bread x={x} y={y} size={0.8} />
    case 7: return <g transform={`translate(${x} ${y})`}><rect x={-22} y={-52} width={44} height={52} rx={7} fill="#f2b632" /><rect x={-24} y={-62} width={48} height={14} rx={4} fill={color.woodDark} /><rect x={-22} y={-38} width={44} height={24} fill="#fffdf6" /><circle cy={-26} r={8} fill="#d9930d" /></g>
    case 9: return <g transform={`translate(${x} ${y})`}><path d="M-6-82H6V-60Q17-54 17-42V-5Q17 0 12 0H-12Q-17 0-17-5V-42Q-17-54-6-60Z" fill="#6f8f2f" /><rect x={-7.5} y={-88} width={15} height={9} rx={2} fill="#c99a5b" /><rect x={-17} y={-36} width={34} height={22} fill="#fffdf6" /><ellipse cy={-25} rx={9} ry={6} fill="#6f8f2f" /></g>
    case 13: return <g transform={`translate(${x} ${y})`}><Salad x={0} y={0} /></g>
    case 15: return <g transform={`translate(${x} ${y})`}><rect x={-36} y={-9} width={72} height={9} rx={3} fill={color.woodDark} /><Pizza x={0} y={-22} size={37} order={0} baked={0.9} /></g>
    default: return <g><Cake x={x} y={y - 34} size={0.8} /><Cake x={x} y={y} size={1.02} /></g>
  }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const run = runAt(time)
  const state = run && time >= at('ends') ? stateOf(run, time) : undefined
  const row = run?.row ?? PRICES
  const recap = time >= at('recap')
  const s = recap ? stateOf({ ...MAIN, starts: LOOKS.map((_, k) => at('recap') + (k === 0 ? 0 : 0.2 + k * 0.7)) }, time) : state
  const last = s && run && s.k === run.looks.length - 1 && s.told
  const found = last && s.look.sum === run.target
  const pair = time >= at('many') && time < at('sorted') ? PAIRS[pairCount(time) - 1] : undefined
  const waiter = looks[WAITER]!
  const enter = time < at('name') ? ramp(time, at('ends') + 0.2, 0.7) : 1

  return (
    <>
      <PlainWall tint="#f3cdb8" />
      <Person x={112} y={362} look={3} time={time} mood={found ? 1 : time >= at('order') && !recap ? -0.4 : 0.4} arms={time < at('ends') ? 'hold' : 'down'} />
      {time < at('ends') && <GiftCard x={112} y={270} />}
      <Bubble x={112} y={166} text={w.card} opacity={show('open', 'many')} />
      <GlassCase {...CASE}>
        {run ? row.map((price, i) => {
          const out = s && (i < Math.round(s.left) || i > Math.round(s.right))
          const inPair = pair && (pair[0] === i || pair[1] === i)
          const chosen = found && (i === s.look.left || i === s.look.right)
          return (
            <g key={price}>
              <g opacity={out ? 0.25 : 1}><Good x={itemX(i)} price={price} /></g>
              <PriceTag x={itemX(i)} y={TAG} text={`${price}`} fill={chosen ? color.leaf : inPair ? color.cheese : out ? '#7d958d' : undefined} ink={chosen ? '#fff' : undefined}
                stroke={(time >= at('drop') + 0.2 && s?.k === 0 && i === N - 1) ? color.cheese : run === MIX && (price === 7 || price === 13) && time > at('order') + 4 ? color.sauce : time >= at('sorted') && time < at('ends') && ramp(time, at('sorted') + 1 + i * 0.35, 0.1) > 0 ? color.cheese : undefined} />
              {out && <path d={`M${itemX(i) - 24} ${TAG + 13}L${itemX(i) + 24} ${TAG - 13}`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" />}
            </g>
          )
        }) : <Letters word={w.word} time={time} />}
      </GlassCase>
      {run && s && (
        <g>
          <PointHand x={itemX(s.left)} y={mix(400, TAG + 28, enter)} sleeve={waiter.shirt} skin={waiter.skin} />
          <PointHand x={itemX(s.right)} y={mix(400, TAG + 28, enter)} sleeve={waiter.shirt} skin={waiter.skin} flip />
        </g>
      )}
      {!run && [0, 1].map((side) => {
        const from = wordStep(time)
        const place = side === 0 ? from : w.word.length - 1 - from
        return <PointHand key={side} x={letterX(place)} y={TAG + 6} sleeve={waiter.shirt} skin={waiter.skin} flip={side === 1} opacity={from > 1.9 && side === 1 ? 0 : 1} />
      })}
      <Plate x={114} y={44} size={24} text="Two pointers" opacity={show('name', 'work') + show('word', 'order') + show('recap')} />
      <Plate x={114} y={100} size={24} text="Pointer" fill={color.sauce} opacity={ramp(time, at('name') + 3) * show('name', 'work')} />
      <Plate x={114} y={44} size={34} text="O(n)" fill={color.leaf} opacity={show('work', 'word')} />

      <Board>
        {time < at('many') ? <Wish time={time} w={w} />
          : time < at('sorted') ? <Many time={time} w={w} />
          : time < at('ends') ? <Order time={time} w={w} />
          : time < at('name') ? <Sum run={MAIN} time={time} w={w} />
          : time < at('work') ? <Places time={time} w={w} />
          : time < at('word') ? <Work time={time} w={w} lang={lang} />
          : time < at('order') ? <Same time={time} w={w} />
          : time < at('recap') ? <Lost time={time} w={w} />
          : <Ends time={time} />}
      </Board>
      <Cut time={time} at={[at('name'), at('work'), at('word'), at('order'), at('recap')]} />
    </>
  )
}

function GiftCard({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-34} y={-22} width={68} height={44} rx={6} fill={color.sauce} stroke="#fff" strokeWidth={3} />
      <path d="M-20-22V22" stroke={color.cheese} strokeWidth={7} />
      <text x={9} y={10} fontSize={28} fontWeight={750} textAnchor="middle" fill="#fff">{TARGET}</text>
    </g>
  )
}

function Wish({ time, w }: { time: number; w: Words }) {
  const seen = (k: number) => ramp(time, at('open') + 1 + k * 1)
  return (
    <g>
      {[230, 420].map((x, k) => <Node key={x} x={x} y={453} width={110} height={84} size={46} text="?" fill="#fff" stroke={color.muted} dashed opacity={seen(k + 1)} />)}
      <text x={325} y={469} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(2)}>+</text>
      <text x={522} y={469} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(3)}>=</text>
      <Node x={640} y={453} width={130} height={84} size={50} text={`${TARGET}`} fill={color.sauce} ink="#fff" opacity={seen(0)} />
      <text x={730} y={462} fontSize={fitSize(w.gift, 26, 210)} fontWeight={650} fill={color.inkSoft} opacity={seen(0)}>{w.gift}</text>
    </g>
  )
}

const pairCount = (time: number) => Math.floor(clamp((time - at('many') - 0.5) / 0.17, 0, PAIRS.length))

/** All pairs, in a table: one price from the row, the other from the column. */
function Many({ time, w }: { time: number; w: Words }) {
  const done = pairCount(time)
  const now = PAIRS[done - 1]
  return (
    <g>
      <text x={36} y={424} fontSize={fitSize(w.all, 27, 200)} fontWeight={650} fill={color.ink}>{w.all}</text>
      <Tally x={36} y={452} total={PAIRS.length} done={done} size={22} gap={6} fill={(i) => (PRICES[PAIRS[i]![0]]! + PRICES[PAIRS[i]![1]]! === TARGET ? color.leaf : color.sauce)} />
      {now && <text x={420} y={518} fontSize={30} fontWeight={700} textAnchor="middle" fill={color.ink}>{PRICES[now[0]]} + {PRICES[now[1]]} = {PRICES[now[0]]! + PRICES[now[1]]!}</text>}
      <text x={924} y={476} fontSize={46} fontWeight={750} textAnchor="end" fill={color.sauce}>{done}</text>
    </g>
  )
}

function Order({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {PRICES.map((price, i) => (
        <g key={price} opacity={ramp(time, at('sorted') + 1 + i * 0.35, 0.3)}>
          <rect x={itemX(i) - 30} y={496 - price * 5.6} width={60} height={price * 5.6} rx={4} fill={color.counter} />
          <text x={itemX(i)} y={524} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>{price}</text>
        </g>
      ))}
      <text x={210} y={496} fontSize={fitSize(w.cheap, 26, 160)} fontWeight={650} textAnchor="end" fill={color.inkSoft} opacity={ramp(time, at('sorted') + 2)}>{w.cheap}</text>
      <text x={800} y={398} fontSize={fitSize(w.dear, 26, 160)} fontWeight={650} textAnchor="end" fill={color.inkSoft} opacity={ramp(time, at('sorted') + 4)}>{w.dear}</text>
    </g>
  )
}

/** 1 + 18 = 19: the sum of this look, and which pointer moves next. */
function Sum({ run, time, w }: { run: Run; time: number; w: Words }) {
  const { k, look, told } = stateOf(run, time)
  if (k < 0) return null
  const state = look.sum === run.target ? 'exact' : look.sum < run.target ? 'little' : 'much'
  const fill = { exact: color.leaf, little: '#cfe0f7', much: '#fde0d6' }[state]
  return (
    <g>
      <Node x={102} y={424} width={96} height={68} size={42} text={`${run.row[look.left]}`} fill="#fff" stroke={state === 'exact' ? color.leaf : color.ink} />
      <text x={180} y={439} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
      <Node x={258} y={424} width={96} height={68} size={42} text={`${run.row[look.right]}`} fill="#fff" stroke={state === 'exact' ? color.leaf : color.ink} />
      <text x={338} y={439} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
      <Node x={424} y={424} width={106} height={68} size={44} text={`${look.sum}`} fill={fill} ink={state === 'exact' ? '#fff' : color.ink} opacity={told ? 1 : 0} />
      <Node x={640} y={424} width={230} height={58} size={30} text={state === 'exact' ? w.exact : `${w[state]}`} fill={fill} ink={state === 'exact' ? '#fff' : color.ink} opacity={told ? 1 : 0} />
      {told && (state === 'exact' ? <Mark x={850} y={424} ok r={28} />
        : <Arrow from={state === 'little' ? [800, 424] : [900, 424]} to={state === 'little' ? [900, 424] : [800, 424]} width={8} />)}
      <text x={36} y={511} fontSize={fitSize(w.looks, 27, 150)} fontWeight={650} fill={color.ink}>{w.looks}</text>
      <Tally x={210} y={484} total={N - 1} done={told ? k + 1 : k} size={36} gap={9} fill={color.leaf} />
      <text x={924} y={514} fontSize={42} fontWeight={750} textAnchor="end" fill={color.leaf}>{told ? k + 1 : k}</text>
    </g>
  )
}

/** The same row in a computer: every place has a number, and a pointer is such a number. */
function Places({ time, w }: { time: number; w: Words }) {
  const { left, right, look } = stateOf(AGAIN, time)
  const pointer = (place: number, name: string, value: number, tone: string) => (
    <g>
      <path d={`M${itemX(place)} 474L${itemX(place) - 12} 490H${itemX(place) + 12}Z`} fill={tone} />
      <Node x={clamp(itemX(place), 300, 860)} y={510} width={86} height={38} size={24} text={name} fill={tone} ink="#fff" />
      <text x={104} y={name === w.left ? 424 : 484} fontSize={fitSize(name, 27, 90)} fontWeight={650} textAnchor="end" fill={tone}>{name}</text>
      <text x={118} y={name === w.left ? 424 : 484} fontSize={34} fontWeight={750} fill={color.ink}>= {value}</text>
    </g>
  )
  return (
    <g>
      {PRICES.map((price, i) => (
        <g key={price}>
          <text x={itemX(i)} y={400} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{i}</text>
          <Node x={itemX(i)} y={440} width={78} height={58} size={34} text={`${price}`} fill={i === look.left || i === look.right ? color.cheese : i < look.left || i > look.right ? color.track : '#fff'} stroke={color.muted} ink={i < look.left || i > look.right ? color.muted : color.ink} />
        </g>
      ))}
      {pointer(left, w.left, look.left, color.sauce)}
      {pointer(right, w.right, look.right, '#4b6cb0')}
    </g>
  )
}

/** At most one look less than there are things. */
function Work({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const { k } = stateOf(LONG, time)
  const seen = (d: number) => ramp(time, at('work') + 4.2 + d)
  const all = (1000 * 999) / 2
  return (
    <g>
      <text x={36} y={428} fontSize={fitSize(`8 ${w.things}`, 28, 190)} fontWeight={650} fill={color.ink}>{N} {w.things}</text>
      <Tally x={250} y={398} total={N - 1} done={k + 1} size={40} gap={10} fill={color.leaf} />
      <text x={924} y={432} fontSize={42} fontWeight={750} textAnchor="end" fill={color.leaf}>{k + 1}</text>
      <text x={36} y={504} fontSize={fitSize(`1.000 ${w.things}`, 28, 190)} fontWeight={650} fill={color.ink} opacity={seen(0)}>{formatNumber(1000, lang)} {w.things}</text>
      <Node x={420} y={494} width={340} height={52} size={25} text={`${w.all}: ${formatNumber(all, lang)}`} fill="#fde0d6" opacity={seen(1)} />
      <text x={924} y={508} fontSize={42} fontWeight={750} textAnchor="end" fill={color.leaf} opacity={seen(0.5)}>{formatNumber(999, lang)}</text>
    </g>
  )
}

const letterX = (i: number) => 578 + (i - 2) * 124
/** 0, 1, 2: how far the fingers have come from the ends. */
const wordStep = (time: number) => ramp(time, at('word') + 2.3, 0.5) + ramp(time, at('word') + 3.9, 0.5)

/** The word as five big biscuits. */
function Letters({ word, time }: { word: string; time: number }) {
  const step = wordStep(time)
  return (
    <g>
      {[...word].map((letter, i) => {
        const pair = Math.min(i, word.length - 1 - i)
        const ok = step > pair || (pair === 0 && time > at('word') + 1.7) || (pair === 1 && time > at('word') + 3.3)
        return (
          <g key={i} transform={`translate(${letterX(i)} ${CASE.y - 52})`}>
            <circle r={49} fill="#b8732f" />
            <circle r={44} fill={ok && pair < 2 ? '#a6d9b4' : '#eab566'} />
            <text y={19} fontSize={54} fontWeight={750} textAnchor="middle" fill="#5d3410">{letter}</text>
          </g>
        )
      })}
    </g>
  )
}

function Same({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {[0, 1].map((pair) => {
        const letter = w.word[pair]!
        const seen = ramp(time, at('word') + 1.2 + pair * 1.8)
        const x = 40 + pair * 450
        return (
          <g key={pair} opacity={seen}>
            <Node x={x + 50} y={453} width={84} height={78} size={46} text={letter} fill="#fff" stroke={color.ink} />
            <text x={x + 126} y={469} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
            <Node x={x + 202} y={453} width={84} height={78} size={46} text={w.word[w.word.length - 1 - pair]!} fill="#fff" stroke={color.ink} />
            <Mark x={x + 290} y={453} ok r={24} opacity={ramp(time, at('word') + 1.7 + pair * 1.8)} />
          </g>
        )
      })}
    </g>
  )
}

/** Each step of the mixed row, and what it throws out. 7 is part of the answer. */
function Lost({ time, w }: { time: number; w: Words }) {
  const { k } = stateOf(MIX, time)
  return (
    <g>
      {LOST.slice(0, 2).map((look, i) => {
        const low = look.sum < TARGET
        const out = MIXED[low ? look.left : look.right]
        return (
          <g key={i} opacity={k >= i ? 1 : 0}>
            <text x={40} y={426 + i * 76} fontSize={34} fontWeight={700} fill={color.ink}>{MIXED[look.left]} + {MIXED[look.right]} = {look.sum}</text>
            <Node x={390} y={415 + i * 76} width={190} height={50} size={26} text={low ? w.little : w.much} fill={low ? '#cfe0f7' : '#fde0d6'} />
            <g opacity={k > i ? 1 : 0}>
              <Node x={535} y={415 + i * 76} width={66} height={50} size={32} text={`${out}`} fill="#fff" stroke={color.sauce} />
              <path d={`M506 ${434 + i * 76}L564 ${396 + i * 76}`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" />
            </g>
          </g>
        )
      })}
      <g opacity={ramp(time, at('order') + 4)}>
        <Node x={770} y={426} width={290} height={66} size={36} text={`7 + 13 = ${TARGET}`} fill="#fff" stroke={color.sauce} />
        <text x={770} y={500} fontSize={fitSize(w.lost, 30, 250)} fontWeight={750} textAnchor="middle" fill={color.sauce}>{w.lost}</text>
      </g>
    </g>
  )
}

/** From both ends to the middle. */
function Ends({ time }: { time: number }) {
  const { look, left, right } = stateOf({ ...MAIN, starts: LOOKS.map((_, k) => at('recap') + (k === 0 ? 0 : 0.2 + k * 0.7)) }, time)
  const x = (i: number) => 165 + i * 90
  const done = look.sum === TARGET
  return (
    <g>
      {PRICES.map((price, i) => <Node key={price} x={x(i)} y={424} width={78} height={62} size={36} text={`${price}`} fill={i === look.left || i === look.right ? (done ? color.leaf : color.cheese) : i < look.left || i > look.right ? color.track : '#fff'} ink={(i === look.left || i === look.right) && done ? '#fff' : i < look.left || i > look.right ? color.muted : color.ink} stroke={color.muted} />)}
      <Arrow from={[x(0) - 30, 496]} to={[x(left) + 26, 496]} width={8} stroke={color.sauce} />
      <Arrow from={[x(N - 1) + 30, 496]} to={[x(right) - 26, 496]} width={8} stroke="#4b6cb0" />
    </g>
  )
}
