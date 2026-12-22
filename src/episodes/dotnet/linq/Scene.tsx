import { fill } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Belt, Wedge } from '../../../shop/DotnetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script

const pizzas = [
  { name: 'Napoli', price: 95, cheese: true, order: 0 },
  { name: 'Funghi', price: 80, cheese: true, order: 2 },
  { name: 'Marina', price: 70, cheese: false, order: 0 },
  { name: 'Bufala', price: 85, cheese: true, order: 1 },
  { name: 'Diavola', price: 90, cheese: true, order: 0 },
  { name: 'Orto', price: 75, cheese: true, order: 1 },
] as const
type Item = (typeof pizzas)[number]
const kept = pizzas.filter((p) => p.cheese && p.price < 90)
const sorted = [...kept].sort((a, b) => a.price - b.price)

const STEP = 56
const BELT = 296
const GATES = [378, 612, 842] as const

/** How far the line is, from 0 (all cards wait) to 3 (the names are on the list). */
function progress(time: number) {
  const run = (from: number, seconds: number) => clamp((time - from) / seconds) * 3
  if (time < at('sort')) return Math.min(1, run(at('where') + 1.4, 12))
  if (time < at('idle')) return 1 + clamp((time - at('sort') - 0.6) / 4.6) * 2
  if (time < at('name')) return 0
  if (time < at('what')) return run(at('name') + 1, 5)
  if (time < at('deferred')) return run(at('what') + 0.6, 5)
  if (time < at('twice')) return run(at('deferred') + 3.4, 2.6)
  if (time < at('recap')) return run(at('twice') + 1, 2.2) < 3 || time < at('twice') + 3.8 ? run(at('twice') + 1, 2.2) : run(at('twice') + 3.8, 2.2)
  return run(at('recap') + 0.6, 3.4)
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const byHand = time < at('where')
  const named = time >= at('name')
  const p = progress(time)
  return (
    <>
      <PlainWall />
      {byHand ? <ByHand time={time} w={w} /> : <Line time={time} w={w} p={p} named={named} />}
      <Plate x={480} y={34} size={34} text="LINQ" opacity={show('name', 'what') + show('recap')} />
      <Plate x={480} y={34} size={32} text="ToList" opacity={show('deferred', 'twice') * ramp(time, at('deferred') + 2.4)} />
      <Board>
        <Lists time={time} w={w} opacity={byHand ? 1 : 0} />
        <Flow p={p} w={w} named={named} opacity={show('where', 'what') + show('deferred', 'twice') + show('recap')} />
        <Same time={time} w={w} opacity={show('what', 'deferred')} />
        <Again time={time} w={w} opacity={show('twice', 'recap')} />
      </Board>
      <Cut time={time} at={[at('where'), at('idle')]} />
    </>
  )
}

type Words = (typeof words)['en']
interface PartProps { time: number; w: Words }

/** A menu card on the wall: name, price, and cheese or no cheese. */
function WallCard({ x, y, item, lit }: { x: number; y: number; item: Item; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-45} y={4} width={96} height={124} rx={7} fill="#0d231e" opacity={0.16} />
      <rect x={-48} width={96} height={124} rx={7} fill={lit ? '#fff0b8' : '#fffdf6'} stroke={lit ? '#d9930d' : '#e6d9bb'} strokeWidth={lit ? 4 : 2} />
      <Pizza x={0} y={32} size={34} order={item.order} made={item.cheese ? 1 : 0.5} baked={0.7} />
      <text y={80} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>{item.name}</text>
      <Wedge x={-20} y={102} none={!item.cheese} />
      <text x={20} y={110} fontSize={23} fontWeight={750} textAnchor="middle" fill={color.counter}>{item.price}</text>
    </g>
  )
}

/** The order in which the waiter writes and crosses out. */
const attempts = [
  { names: [['Napoli', true], ['Funghi', false], ['Marina', true]], from: at('steps') + 0.4 },
  { names: [['Funghi', false], ['Bufala', false], ['Diavola', true]], from: at('steps') + 2.4 },
  { names: [['Orto', false], ['Funghi', false], ['Bufala', false]], from: at('steps') + 4.4 },
] as const

function ByHand({ time, w }: PartProps) {
  const t = time - at('steps')
  const card = t < 0 ? -1 : Math.floor(t * 2.1) % 6
  const lost = time >= at('lost')
  const x = t < 0 ? 250 : 334 + (Math.floor(t * 2.1) % 6) * 106
  const smooth = t < 0 ? x : lost ? mix(334, 196, ramp(time, at('lost'), 0.8)) : mix(334 + (Math.max(0, Math.floor(t * 2.1) - 1) % 6) * 106, x, ramp((t * 2.1) % 1, 0, 0.5))
  return (
    <g>
      {pizzas.map((item, i) => <WallCard key={item.name} x={334 + i * 106} y={20} item={item} lit={i === card && !lost} />)}
      <Person x={88} y={360} look={1} time={time} mood={lost ? -0.4 : 0.6} arms={t < 0 ? 'point' : 'down'} />
      <Bubble x={92} y={184} shift={52} text={w.ask} size={21} opacity={during(script, time, 'open', 'steps')} />
      <Person x={smooth} y={364} look={WAITER} time={time} mood={lost ? -0.5 : 0.4} arms="hold" walking={t > 0 && !lost && (t * 2.1) % 1 < 0.5} />
      <Note x={smooth} y={280} width={56} height={52} tone={color.sauce}>
        <path d="M-19 22H19M-19 32H10M-19 42H15" stroke={color.inkSoft} strokeWidth={3.5} strokeLinecap="round" />
      </Note>
      <Bubble x={196} y={176} shift={-30} text={w.what} size={24} opacity={lost ? ramp(time, at('lost') + 1.4) : 0} />
    </g>
  )
}

function Lists({ time, w, opacity }: PartProps & { opacity: number }) {
  const steps = time < at('steps') ? 0 : Math.min(26, Math.floor((time - at('steps')) * 3.4))
  const lost = time >= at('lost')
  return (
    <g opacity={opacity}>
      {attempts.map((list, i) => {
        const title = fill(w.list, { n: i + 1 })
        const old = i < 2 && time > attempts[i + 1]!.from
        return (
          <g key={i} transform={`translate(${36 + i * 212} 384)`} opacity={old ? 0.6 : 1}>
            <rect width={196} height={146} rx={8} fill="#fffdf6" stroke={i === 2 && lost ? color.leaf : '#e6d9bb'} strokeWidth={i === 2 && lost ? 4 : 2} />
            <text x={16} y={30} fontSize={fitSize(title, 23, 130)} fontWeight={750} fill={color.inkSoft}>{title}</text>
            {list.names.map(([name, crossed], k) => {
              const seen = ramp(time, list.from + k * 0.6, 0.3)
              return seen > 0 && (
                <g key={k} opacity={seen}>
                  <text x={16} y={62 + k * 33} fontSize={25} fontWeight={650} fill={color.ink}>{name}</text>
                  {crossed && <path d={`M10 ${54 + k * 33}H${24 + name.length * 13}`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" opacity={ramp(time, list.from + k * 0.6 + 0.6, 0.3)} />}
                </g>
              )
            })}
            {old && <Mark x={172} y={24} ok={false} r={15} />}
            {i === 2 && <Mark x={172} y={24} ok r={15} opacity={lost ? 1 : 0} />}
          </g>
        )
      })}
      <text x={700} y={412} fontSize={fitSize(w.steps, 25, 150)} fontWeight={700} fill={color.ink}>{w.steps}</text>
      <text x={922} y={412} fontSize={27} fontWeight={800} textAnchor="end" fill={color.sauce}>{steps}</text>
      {Array.from({ length: 27 }, (_, i) => (
        <rect key={i} x={700 + (i % 9) * 25} y={428 + Math.floor(i / 9) * 32} width={20} height={24} rx={4} fill={i < steps ? color.sauce : color.track} />
      ))}
    </g>
  )
}

/** A small card on the belt. Its foot is at `y`. */
function BeltCard({ x, y, item, opacity = 1, turn = 0 }: { x: number; y: number; item: Item; opacity?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      <rect x={-26} y={-86} width={52} height={86} rx={6} fill="#fffdf6" stroke="#cdbf98" strokeWidth={2} />
      <Pizza x={0} y={-66} size={21} order={item.order} made={item.cheese ? 1 : 0.5} baked={0.7} />
      <Wedge x={0} y={-39} size={0.86} none={!item.cheese} />
      <text y={-7} fontSize={23} fontWeight={750} textAnchor="middle" fill={color.ink}>{item.price}</text>
    </g>
  )
}

/** Where the cards wait: before gate 1, between the gates, and in front of gate 3. */
const queueX = (i: number) => 318 - i * STEP
const middleX = (i: number) => 554 - i * STEP
const orderedX = (i: number) => 784 - i * STEP

function Line({ time, w, p, named }: PartProps & { p: number; named: boolean }) {
  const moving = p > 0 && p < 3
  const signs = named ? ['Where', 'OrderBy', 'Select'] : [w.cheese, w.sort, w.pick]
  const waiting = time >= at('idle') && time < at('name')
  const asked = (time >= at('idle') + 3.9 && waiting) || (time >= at('deferred') + 2.2 && time < at('twice')) || (time >= at('twice') + 0.4 && time < at('recap'))
  const listed = clamp((p - 2.1) / 0.8) * 3
  return (
    <g>
      <Person x={500} y={312} look={WAITER} time={time} mood={0.7} />
      <Person x={728} y={312} look={1} time={time} mood={asked ? 0.9 : 0.4} arms={asked ? 'wave' : 'down'} />
      <Belt x={10} width={880} y={BELT} shift={p * 180} />
      {pizzas.map((item, i) => {
        // Each card has its own turn at gate 1.
        const turn = clamp((p * 1.15 - i * 0.15) / 0.4)
        const k = kept.indexOf(item)
        const rank = sorted.indexOf(item)
        if (k < 0) {
          const before = Math.min(1, turn * 1.6)
          const fall = clamp((turn - 0.55) / 0.45)
          return fall < 1 && <BeltCard key={item.name} x={mix(queueX(i), 344, before)} y={BELT + fall * 86} item={item} turn={fall * -50} opacity={1 - fall * fall} />
        }
        const second = clamp((p - 1.05 - rank * 0.16) / 0.5)
        const third = clamp((p - 2.05 - rank * 0.24) / 0.4)
        if (third >= 0.9) return null
        const x = p < 1.05 ? mix(queueX(i), middleX(k), turn) : p < 2.05 ? mix(middleX(k), orderedX(rank), second) : mix(orderedX(rank), GATES[2], third)
        return <BeltCard key={item.name} x={x} y={BELT} item={item} />
      })}
      {GATES.map((x, i) => (
        <g key={x}>
          <path d={`M${x - 25} 344V196Q${x - 25} 172 ${x} 172T${x + 25} 196V344Z`} fill={[color.leaf, '#d9930d', '#4b6cb0'][i]} />
          <path d={`M${x - 17} ${BELT + 6}V200Q${x - 17} 181 ${x} 181T${x + 17} 200V${BELT + 6}Z`} fill="#fff" opacity={0.18} />
          <circle cx={x} cy={214} r={19} fill="#fff" />
          <text x={x} y={222} fontSize={24} fontWeight={800} textAnchor="middle" fill={color.ink}>{i + 1}</text>
          {i === 0 && !named && <Wedge x={x} y={258} size={1.1} />}
          {i === 1 && !named && <path d={`M${x - 11} 272V262M${x} 272V252M${x + 11} 272V242`} stroke="#fff" strokeWidth={8} />}
          {i === 2 && !named && <path d={`M${x - 11} 246H${x + 11}M${x - 11} 258H${x + 11}M${x - 11} 270H${x + 4}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />}
          <Plate x={x} y={147} size={fitSize(signs[i]!, 24, 130)} text={signs[i]!} fill={named ? color.ink : [color.leaf, '#a86a00', '#4b6cb0'][i]!} />
        </g>
      ))}
      <Note x={910} y={176} width={92} height={118} tone="#4b6cb0">
        {sorted.map((item, i) => listed > i && <text key={item.name} y={42 + i * 31} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={clamp(listed - i)}>{item.name}</text>)}
      </Note>
      {!moving && waiting && (
        <g transform="translate(74 150)">
          <circle r={30} fill={color.ink} />
          <path d="M-9-12V12M9-12V12" stroke={color.cheese} strokeWidth={9} strokeLinecap="round" />
          <Plate x={112} y={0} size={25} text={w.waits} />
        </g>
      )}
      <Bubble x={728} y={134} shift={-2} text={w.please} size={23} opacity={asked ? (waiting ? ramp(time, at('idle') + 3.9) : 1) * (p >= 3 ? 0 : 1) : 0} />
    </g>
  )
}

/** The same cards as small numbers, after every station. */
function Flow({ p, w, named, opacity }: { w: Words; p: number; named: boolean; opacity: number }) {
  const heads = [w.all, named ? 'Where' : w.cheese, named ? 'OrderBy' : w.sort, named ? 'Select' : w.result]
  const columns = [pizzas.map((x) => `${x.price}`), kept.map((x) => `${x.price}`), sorted.map((x) => `${x.price}`), sorted.map((x) => x.name)]
  const starts = [36, 330, 548, 766]
  return (
    <g opacity={opacity}>
      {heads.map((head, c) => {
        const wide = [214, 158, 158, 158][c]!
        const seen = c === 0 ? 1 : clamp((p - (c - 1) - 0.35) / 0.4)
        const items = columns[c]!
        return (
          <g key={c} transform={`translate(${starts[c]} 0)`}>
            <text x={wide / 2} y={410} fontSize={fitSize(head, 24, wide + 10)} fontWeight={700} textAnchor="middle" fill={color.ink}>{head}</text>
            {c > 0 && <Arrow from={[-64, 474]} to={[-22, 474]} opacity={0.25 + seen * 0.75} />}
            {items.map((text, i) => {
              const good = c > 0 || kept.some((item) => `${item.price}` === text)
              const x = c === 0 ? 34 + (i % 3) * 73 : wide / 2
              const y = c === 0 ? 450 + Math.floor(i / 3) * 48 : 440 + i * 36
              const out = c === 0 && !good && p > 0.4
              const width = c === 0 ? 64 : c === 3 ? 130 : 84
              return (
                <g key={i}>
                  <rect x={x - width / 2} y={y - 16} width={width} height={32} rx={6} fill="none" stroke={color.muted} strokeWidth={2} strokeDasharray="5 5" opacity={c && seen < 1 ? 0.7 : 0} />
                  <Node x={x} y={y} width={width} height={32} size={23} text={text} fill={out ? '#fbe3df' : [color.track, '#e2f3e8', '#fff0c4', '#dfe7f6'][c]!} ink={out ? color.sauce : color.ink} opacity={c === 0 ? 1 : seen} />
                  {out && <path d={`M${x - 24} ${y}H${x + 24}`} stroke={color.sauce} strokeWidth={4} strokeLinecap="round" />}
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

/** The same three words, for a list and for a database. */
function Same({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('what')
  return (
    <g opacity={opacity}>
      {['Where', 'OrderBy', 'Select'].map((name, i) => (
        <g key={name}>
          <Node x={118 + i * 176} y={454} width={138} height={58} size={27} text={name} fill={[color.leaf, '#d9930d', '#4b6cb0'][i]!} ink="#fff" />
          {i < 2 && <Arrow from={[192 + i * 176, 454]} to={[218 + i * 176, 454]} />}
        </g>
      ))}
      {[[w.array, 418], [w.data, 492]].map(([name, y], i) => (
        <g key={i} opacity={ramp(t, 2.6 + i * 1)}>
          <Arrow from={[552, 454]} to={[626, Number(y)]} />
          {i === 0
            ? <g transform={`translate(666 ${y})`}><rect x={-22} y={-26} width={44} height={52} rx={5} fill="#fffdf6" stroke={color.ink} strokeWidth={3} /><path d="M-12-12H12M-12 0H12M-12 12H6" stroke={color.ink} strokeWidth={4} strokeLinecap="round" /></g>
            : <g transform={`translate(666 ${y})`}><path d="M-24-18V18Q-24 28 0 28T24 18V-18Z" fill="#dfe7f6" stroke={color.ink} strokeWidth={3} /><ellipse cy={-18} rx={24} ry={9} fill="#fff" stroke={color.ink} strokeWidth={3} /></g>}
          <text x={708} y={Number(y) + 9} fontSize={fitSize(String(name), 27, 170)} fontWeight={700} fill={color.ink}>{name}</text>
          <Mark x={900} y={Number(y)} ok r={21} />
        </g>
      ))}
    </g>
  )
}

/** A list on paper is made once. The chain works every time. */
function Again({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('twice')
  const runs = (t > 3.2 ? 1 : 0) + (t > 5.7 ? 1 : 0)
  return (
    <g opacity={opacity}>
      {[w.paper, w.chain].map((name, i) => {
        const count = i ? runs : t > 0.6 ? 1 : 0
        return (
          <g key={name} transform={`translate(0 ${418 + i * 72})`}>
            <text x={40} y={9} fontSize={fitSize(name, 27, 150)} fontWeight={700} fill={color.ink}>{name}</text>
            {[0, 1].map((k) => {
              const on = count > k
              const reuse = i === 0 && k === 1 && t > 3.8
              return (
                <g key={k}>
                  <Node x={330 + k * 250} y={0} width={220} height={54} size={25} text={reuse ? w.result : on ? '1 → 2 → 3' : ''} fill={reuse ? '#e2f3e8' : on ? (i ? '#d9930d' : color.leaf) : color.track} ink={reuse ? color.ink : '#fff'} stroke={reuse ? color.leaf : 'none'} />
                </g>
              )
            })}
            <Node x={810} y={0} width={104} height={54} size={32} text={`${count}×`} fill={i && count > 1 ? color.sauce : color.track} ink={i && count > 1 ? '#fff' : color.ink} />
          </g>
        )
      })}
    </g>
  )
}
