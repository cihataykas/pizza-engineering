import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, orderColor } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { MainKitchen, OrderBook, Park, Truck } from '../../../shop/Truck'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { book: 'Truck’s book', kitchen: 'Main kitchen', wait: 'waiting', sent: 'sent', truck: 'Truck', large: 'large', small: 'small', wins: 'wins', noBook: 'no book' },
  tr: { book: 'Kamyonun defteri', kitchen: 'Ana mutfak', wait: 'bekliyor', sent: 'gitti', truck: 'Kamyon', large: 'büyük', small: 'küçük', wins: 'kazandı', noBook: 'defter yok' },
} satisfies Record<Lang, Record<string, string>>

const [TRUCK, KITCHEN] = [214, 838]
const MAST = [78, 96] as const
const ROOF = [774, 130] as const
const orders = [0, 1, 2] as const

/** When each order is written in the book, and when it reaches the kitchen. */
const written = [at('book') + 2.4, at('work') + 0.8, at('work') + 2.8] as const
const sent = [at('sync') + 1.6, at('sync') + 2.8, at('sync') + 4] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const hasBook = time >= at('book')
  const split = time >= at('conflict')
  const storm = Math.max(show('cut', 'sync'), time >= at('conflict') ? 1 - ramp(time, at('rule') + 1) : 0) * (time < at('sync') ? 1 : split ? 1 : 0)
  const signal = 1 - ramp(storm, 0.3, 0.4)
  const gone = ramp(time, at('leaves') + 2, 2.4)
  const served = (i: number) => hasBook && time > written[i]! + 0.9

  return (
    <>
      <Park grey={storm}>
        <MainKitchen x={KITCHEN} scale={0.92} time={time} signal={signal} />
        <Truck x={TRUCK} time={time} scale={0.86} signal={signal} mood={storm > 0.5 && !hasBook ? -0.8 : 1}
          pose={storm > 0.5 && !hasBook ? 'waiting' : hasBook && time < at('sync') ? 'making' : 'standing'}>
          {hasBook && !split && <OrderBook x={72} y={-32} scale={0.95} filled={orders.filter((i) => time > written[i]!).length} />}
        </Truck>
        {split ? (
          <Truck x={560} time={time} scale={0.56} tone="#2f8f94" seed={3} skin="#8a5a3c" signal={signal}>
            <OrderBook x={72} y={-32} scale={0.95} filled={2} />
          </Truck>
        ) : (
          orders.map((i) => {
            const alone = !hasBook && i > 0
            const x = 440 + i * 74 + (!hasBook && i === 0 ? gone * 300 : 0)
            return alone ? null : (
              <g key={i}>
                <Person x={x} y={358 + i * 2} look={i} time={time} scale={0.88} facing={gone > 0 && !hasBook ? 1 : -1} walking={!hasBook && gone > 0 && gone < 1}
                  mood={served(i) ? 1 : !hasBook && time > at('cut') + 1 ? -0.8 : 0.2} arms={served(i) ? 'hold' : 'down'} opacity={hasBook ? 1 : 1 - ramp(gone, 0.8, 0.2)} />
                {served(i) && <Pizza x={x} y={303} size={26} order={i} baked={1} />}
              </g>
            )
          })
        )}
        <Storm time={time} amount={storm} />
        {!hasBook && <Flight from={at('open') + 1.6} time={time} order={0} />}
        {!hasBook && <Flight from={at('cut') + 2} time={time} order={1} broken />}
        {orders.map((i) => <Flight key={i} from={sent[i]! - 1.1} time={time} order={i} />)}
        <Plate x={452} y={44} size={32} text="Offline first" opacity={show('name', 'word') + show('recap')} />
        <Plate x={452} y={44} size={32} text="sync" fill={color.leaf} opacity={show('word', 'conflict')} />
      </Park>

      <Board>
        {split && time < at('recap') ? <Conflict time={time} w={w} /> : <Books time={time} w={w} hasBook={hasBook} />}
      </Board>
      <Cut time={time} at={[at('book'), at('conflict')]} />
    </>
  )
}

/** One order on its way to the kitchen. In a storm it falls down. */
function Flight({ from, time, order, broken = false }: { from: number; time: number; order: number; broken?: boolean }) {
  const p = clamp((time - from) / 1.4)
  if (p <= 0 || p >= 1) return null
  const t = broken ? Math.min(p, 0.42) : ease(p)
  const x = mix(MAST[0], ROOF[0], t)
  const y = mix(MAST[1], ROOF[1], t) - Math.sin(t * Math.PI) * 34 + (broken ? Math.max(0, p - 0.42) * 260 : 0)
  return (
    <g transform={`translate(${x} ${y}) rotate(${broken ? Math.max(0, p - 0.42) * 160 : 0})`} opacity={broken ? 1 - ramp(p, 0.8, 0.2) : 1}>
      <rect x={-19} y={-23} width={42} height={50} rx={4} fill="#0d231e" opacity={0.2} />
      <rect x={-21} y={-26} width={42} height={50} rx={4} fill="#fffdf6" />
      <rect x={-21} y={-26} width={42} height={10} rx={4} fill={orderColor[order]} />
      <text y={14} fontSize={26} fontWeight={750} textAnchor="middle" fill={orderColor[order]}>{order + 1}</text>
    </g>
  )
}

function Storm({ time, amount }: { time: number; amount: number }) {
  if (amount <= 0) return null
  const flash = Math.sin(time * 5) > 0.7 ? 1 : 0.25
  return (
    <g opacity={amount} transform={`translate(${Math.sin(time * 0.8) * 8} 0)`}>
      <path d="M398 144L378 176H394L382 208L418 168H401L416 144Z" fill="#ffd66b" opacity={flash} />
      <path d="M366 150Q340 150 342 122Q346 98 374 102Q384 66 424 74Q452 50 486 74Q528 66 536 102Q570 100 570 128Q570 150 544 150Z" fill="#55677a" />
      <path d="M374 102Q384 66 424 74Q452 50 486 74Q440 72 424 100Q400 92 374 102Z" fill="#7b8da0" />
      <g stroke="#cfe0ee" strokeWidth={4} strokeLinecap="round">
        {Array.from({ length: 7 }, (_, i) => {
          const fall = (time * 1.3 + i * 0.37) % 1
          return <path key={i} d={`M${368 + i * 29 - fall * 12} ${158 + fall * 60}l-5 15`} opacity={1 - fall} />
        })}
      </g>
    </g>
  )
}

/** What is written in the truck, and what the kitchen knows. */
function Books({ time, w, hasBook }: { time: number; w: (typeof words)[Lang]; hasBook: boolean }) {
  return (
    <g>
      <text x={34} y={402} fontSize={24} fontWeight={700} fill={color.ink}>{w.book}</text>
      <text x={606} y={402} fontSize={24} fontWeight={700} fill={color.ink}>{w.kitchen}</text>
      {!hasBook && <Node x={192} y={462} width={320} height={86} text={w.noBook} size={26} dashed fill="#fff" stroke={color.muted} ink={color.inkSoft} />}
      {orders.map((i) => {
        const inBook = hasBook ? ramp(time, written[i]!, 0.4) : 0
        const known = hasBook ? ramp(time, sent[i]! + 0.2, 0.4) : i === 0 ? ramp(time, at('open') + 3) : 0
        const x = 82 + i * 116
        const far = 660 + i * 100
        return (
          <g key={i}>
            {hasBook && (
              <g>
                <Node x={x} y={446} width={100} height={52} text="" dashed fill="#fff" stroke={color.muted} />
                <g opacity={inBook}>
                  <Node x={x} y={446} width={100} height={52} text={String(i + 1)} size={29} fill={orderColor[i]} ink="#fff" />
                  <text x={x} y={502} fontSize={22} fontWeight={650} textAnchor="middle" fill={known > 0.5 ? color.leaf : color.inkSoft}>{known > 0.5 ? w.sent : w.wait}</text>
                </g>
              </g>
            )}
            <Node x={far} y={446} width={84} height={52} text="" dashed fill="#fff" stroke={color.muted} />
            <Node x={far} y={446} width={84} height={52} text={String(i + 1)} size={29} fill={orderColor[i]} ink="#fff" opacity={known} />
          </g>
        )
      })}
      <Link time={time} />
    </g>
  )
}

/** The line between the two: open, or cut. */
function Link({ time }: { time: number }) {
  const cut = during(script, time, 'cut', 'sync')
  const busy = time > at('sync') + 0.5 && time < at('sync') + 4.4
  return (
    <g>
      <Arrow from={[416, 446]} to={[572, 446]} stroke={cut > 0.5 ? color.muted : color.counter} />
      {busy && <circle cx={mix(420, 556, ((time - at('sync') - 0.5) / 1.2) % 1)} cy={446} r={10} fill={color.leaf} />}
      <Mark x={490} y={446} ok={false} r={20} opacity={cut} />
    </g>
  )
}

function Conflict({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const solved = ramp(time, at('rule') + 2.4)
  const rows = [[`${w.truck} 1`, w.large, '12:05', color.sauce], [`${w.truck} 2`, w.small, '12:07', '#2f8f94']] as const
  return (
    <g>
      {rows.map(([truck, size, clock, fill], i) => {
        const y = 412 + i * 80
        const on = ramp(time, at('conflict') + 1.2 + i * 1.6)
        return (
          <g key={truck}>
            <text x={28} y={y + 9} fontSize={25} fontWeight={650} fill={color.ink}>{truck}</text>
            <g opacity={on}>
              <Node x={284} y={y} width={228} height={56} text={`2 → ${size}`} size={27} fill={fill} ink="#fff" />
              <Node x={458} y={y} width={96} height={46} text={clock} size={25} stroke={i === 1 ? color.leaf : 'none'} opacity={ramp(time, at('rule') + 0.8)} />
              <Arrow from={[mix(412, 526, ramp(time, at('rule') + 0.6)), y]} to={[632, 452 + (i ? 12 : -12)]} stroke={i === 0 && solved > 0.5 ? color.muted : color.ink} />
            </g>
          </g>
        )
      })}
      <Node x={770} y={452} width={240} height={76} text="2 → ?" size={32} fill="#fff" stroke={color.sauce} opacity={(1 - solved) * ramp(time, at('conflict') + 3)} />
      <Node x={770} y={452} width={240} height={76} text={`2 → ${w.small}`} size={32} fill={color.leaf} ink="#fff" opacity={solved} />
      <text x={770} y={518} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.leaf} opacity={solved}>12:07 {w.wins}</text>
      <text x={770} y={400} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.kitchen}</text>
    </g>
  )
}
