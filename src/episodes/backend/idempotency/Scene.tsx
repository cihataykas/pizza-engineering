import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Slip } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { hello: 'Hello…?', one: 'I wanted\none!', yay: 'One pizza!', order: 'Order', pizzas: 'Pizzas', bill: 'Bill', book: 'Book', number: 'Number', answer: 'Answer', ready: 'pizza is ready', set: 'Price: 90', add: 'Price: +10', first: '1st time', second: '2nd time', copy: 'Copy', seen: 'seen' },
  tr: { hello: 'Orada\nmısınız?', one: 'Ben bir tane\nistedim!', yay: 'Tek pizza!', order: 'Sipariş', pizzas: 'Pizza', bill: 'Hesap', book: 'Defter', number: 'Numara', answer: 'Cevap', ready: 'pizza hazır', set: 'Fiyat: 90', add: 'Fiyat: +10', first: '1. kez', second: '2. kez', copy: 'Kopya', seen: 'görüldü' },
} satisfies Record<Lang, Record<string, string>>

const [ADA, COOK] = [122, 470] as const
const PRICE = 90
/** The rope hangs a little in the middle. `t` runs from Ada to the cook. */
const rope = (t: number) => ({ x: mix(ADA + 62, COOK - 84, t), y: mix(166, 120, t) + Math.sin(t * Math.PI) * 16 })

interface Trip { start: number; seconds: number; back?: boolean; drop?: boolean; text: 'order' | 'ok' }
const old: Trip[] = [
  { start: at('open') + 0.8, seconds: 1.8, text: 'order' },
  { start: at('lost') + 0.4, seconds: 1.8, back: true, drop: true, text: 'ok' },
  { start: at('again') + 0.6, seconds: 1.6, text: 'order' },
  { start: at('two') + 0.2, seconds: 1.6, back: true, text: 'ok' },
]
const numbered: Trip[] = [
  { start: at('number') + 1.2, seconds: 1.6, text: 'order' },
  { start: at('number') + 5.2, seconds: 1.4, back: true, drop: true, text: 'ok' },
  { start: at('same') + 0.6, seconds: 1.6, text: 'order' },
  { start: at('reply') + 0.6, seconds: 1.8, back: true, text: 'ok' },
  { start: at('name') + 1.6, seconds: 1.4, text: 'order' },
  { start: at('name') + 3.2, seconds: 1.4, back: true, text: 'ok' },
  { start: at('name') + 4.8, seconds: 1.4, text: 'order' },
  { start: at('name') + 6.4, seconds: 1.4, back: true, text: 'ok' },
]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const keyed = time >= at('number')
  const trips = keyed ? numbered : old
  const cookingFrom = keyed ? [at('number') + 2.8] : [at('open') + 2.8, at('again') + 2.4]
  const ready = cookingFrom.filter((start) => time > start + 2.6).length
  const current = cookingFrom.find((start) => time > start && time <= start + 2.6)
  const made = current === undefined ? 0 : clamp((time - current) / 2.4)
  const reading = keyed && time > at('same') + 2.2 && time < at('reply') + 0.6
  const answered = keyed ? time > at('reply') + 2.4 : time > at('two') + 1.8
  const confused = !keyed && time > at('lost') + 2.6 && time < at('again') + 0.6

  return (
    <>
      <Room
        time={time}
        back={<Cook x={COOK} time={time} pose={current !== undefined ? 'making' : 'standing'} look={reading ? 0.9 : -0.5} mood={!keyed && ready > 1 ? 0 : 0.8} />}
        front={
          <>
            {keyed && <OrderBook x={600} y={COUNTER_Y - 8} filled={time > at('number') + 5} glow={reading ? 1 : 0} />}
            {current !== undefined && <Pizza x={COOK} y={COUNTER_Y - 12} size={40} order={0} made={made} />}
            {!answered && Array.from({ length: ready }, (_, i) => <Pizza key={i} x={keyed ? 372 : 372 + i * 210} y={COUNTER_Y - 12} size={36} order={0} baked={1} steam={time} />)}
            <Person x={ADA} y={364} look={6} time={time} mood={answered ? (keyed ? 1 : -0.7) : confused ? -0.8 : 0.3} arms={answered ? 'hold' : trips.some((t) => t.text === 'order' && Math.abs(time - t.start) < 0.5) ? 'wave' : 'down'} />
            {answered && Array.from({ length: keyed ? 1 : 2 }, (_, i) => <Pizza key={i} x={ADA} y={300 - i * 13} size={32} order={0} baked={1} />)}
          </>
        }
      />
      <Rope />
      {trips.map((trip) => <Traveler key={trip.start} trip={trip} time={time} label={trip.text === 'ok' ? 'OK' : keyed ? '7' : '?'} plain={!keyed && trip.text === 'order'} />)}
      <Bubble x={ADA} y={190} shift={-10} text={w.hello} opacity={confused ? ramp(time, at('lost') + 2.8, 0.3) : 0} />
      <Bubble x={ADA} y={190} shift={4} text={w.one} opacity={ramp(time, at('two') + 2.2) * show('two', 'number')} />
      <Bubble x={ADA} y={190} shift={-6} text={w.yay} opacity={ramp(time, at('reply') + 2.8) * show('reply', 'name')} />
      <Plate x={560} y={48} size={34} text="Idempotency" opacity={show('name', 'natural') + show('recap')} />

      <Board>
        {time >= at('natural') && time < at('hard') ? <Natural time={time} w={w} />
          : time >= at('hard') && time < at('recap') ? <Race time={time} w={w} />
          : <Count time={time} w={w} keyed={keyed} />}
      </Board>
      <Cut time={time} at={[at('number')]} />
    </>
  )
}

function Rope() {
  const points = Array.from({ length: 21 }, (_, i) => rope(i / 20))
  const [a, b] = [points[0]!, points[20]!]
  return (
    <g>
      <path d={`M${a.x} ${a.y - 4}V366`} stroke={color.woodDark} strokeWidth={7} strokeLinecap="round" />
      <path d={`M${b.x} ${b.y - 4}V${COUNTER_Y - 6}`} stroke={color.woodDark} strokeWidth={7} strokeLinecap="round" />
      <path d={`M${points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`} stroke="#d9b06a" strokeWidth={4} fill="none" />
      <circle cx={a.x} cy={a.y} r={8} fill={color.ink} />
      <circle cx={b.x} cy={b.y} r={8} fill={color.ink} />
    </g>
  )
}

function Traveler({ trip, time, label, plain }: { trip: Trip; time: number; label: string; plain: boolean }) {
  const t = (time - trip.start) / trip.seconds
  if (t < 0 || (t > 1.15 && !trip.drop) || t > 2.6) return null
  const stop = trip.drop ? Math.min(t, 0.55) : Math.min(t, 1)
  const p = rope(trip.back ? 1 - ease(stop) : ease(stop))
  const fall = trip.drop ? Math.max(0, t - 0.55) : 0
  const y = Math.min(p.y + fall * fall * 420, 306)
  return (
    <g>
      {fall === 0 && <circle cx={p.x} cy={p.y} r={5} fill={color.ink} />}
      <Slip x={p.x - fall * 14} y={y + 4} text={plain ? '' : label} tone={trip.back ? color.leaf : color.sauce} turn={fall ? Math.min(fall * 90, 70) : Math.sin(time * 5) * 4}
        opacity={trip.drop ? 1 - clamp((t - 2) / 0.5) : 1 - clamp((t - 1) / 0.15)} />
    </g>
  )
}

function OrderBook({ x, y, filled, glow }: { x: number; y: number; filled: boolean; glow: number }) {
  return (
    <g>
      {glow > 0 && <rect x={x - 60} y={y - 66} width={120} height={68} rx={8} fill={color.cheese} opacity={0.8} />}
      <Paper x={x - 52} y={y - 58} width={104} height={56}>
        <path d="M52 0V56" stroke="#dbe5e2" strokeWidth={3} />
        <rect width={104} height={5} fill={color.counter} />
        {filled && <text x={26} y={42} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>7</text>}
        {filled && <path d="M66 32L74 41L90 20" stroke={color.leaf} strokeWidth={6} fill="none" strokeLinecap="round" />}
      </Paper>
    </g>
  )
}

/** Orders that came in, and what they led to. */
function Count({ time, w, keyed }: { time: number; w: (typeof words)[Lang]; keyed: boolean }) {
  const arrive = keyed ? [at('number') + 2.8, at('same') + 2.2] : [at('open') + 2.6, at('again') + 2.2]
  const pizzas = keyed ? (time > at('number') + 5.2 ? 1 : 0) : time > at('again') + 5 ? 2 : time > at('open') + 5.4 ? 1 : 0
  const wrong = pizzas > 1
  return (
    <g>
      {arrive.map((moment, i) => {
        const y = 420 + i * 62
        const seen = keyed && i === 1
        return (
          <g key={i} opacity={ramp(time, moment, 0.4)}>
            <RowLabel y={y + 9}>{w.order}</RowLabel>
            {keyed && <Node x={186} y={y} width={56} height={46} size={28} text="7" fill={color.sauce} ink="#fff" />}
            <Arrow from={[230, y]} to={[290, y]} stroke={color.muted} />
            {seen
              ? <Node x={402} y={y} width={200} height={46} size={24} text={`7: ${w.seen}`} fill={color.cheese} />
              : <Pizza x={340} y={y} size={34} order={0} baked={1} made={clamp((time - moment) / 2.4)} />}
            {(seen || keyed) && <Node x={i ? 580 : 460} y={y} width={i ? 116 : 80} height={42} size={24} text="OK" fill={color.leaf} ink="#fff" opacity={ramp(time, i ? at('reply') + 0.6 : at('number') + 5.2)} />}
          </g>
        )
      })}
      <path d="M690 388V516" stroke={color.track} strokeWidth={4} />
      <text x={720} y={429} fontSize={25} fontWeight={650} fill={color.ink}>{w.pizzas}</text>
      <text x={880} y={431} fontSize={34} fontWeight={750} textAnchor="end" fill={wrong ? color.sauce : color.ink}>{pizzas}</text>
      <text x={720} y={491} fontSize={25} fontWeight={650} fill={color.ink}>{w.bill}</text>
      <text x={880} y={493} fontSize={34} fontWeight={750} textAnchor="end" fill={wrong ? color.sauce : color.ink}>{pizzas * PRICE}</text>
      <Mark x={914} y={451} ok={!wrong} opacity={keyed ? ramp(time, at('reply') + 2.4) : ramp(time, at('two') + 0.6)} />
    </g>
  )
}

/** "Set" can be repeated, "add" cannot. */
function Natural({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const once = ramp(time, at('natural') + 1.6)
  const twice = ramp(time, at('natural') + 3.6)
  const row = (y: number, text: string, values: [string, string], ok: boolean) => (
    <g>
      <Node x={150} y={y} width={220} height={48} size={25} text={text} fill={color.ink} ink="#fff" />
      <Arrow from={[272, y]} to={[330, y]} stroke={color.muted} opacity={once} />
      <Node x={420} y={y} width={130} height={48} size={28} text={values[0]} opacity={once} />
      <Arrow from={[498, y]} to={[556, y]} stroke={color.muted} opacity={twice} />
      <Node x={646} y={y} width={130} height={48} size={28} text={values[1]} fill={ok ? color.leaf : color.sauce} ink="#fff" opacity={twice} />
      <Mark x={760} y={y} ok={ok} r={20} opacity={ramp(time, at('natural') + 4.4)} />
    </g>
  )
  return (
    <g>
      <g fontSize={22} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>
        <text x={420} y={402} opacity={once}>{w.first}</text>
        <text x={646} y={402} opacity={twice}>{w.second}</text>
      </g>
      {row(438, w.set, ['90', '90'], true)}
      {row(500, w.add, ['90', '100'], false)}
    </g>
  )
}

/** Two copies of the same key reach the table together. */
function Race({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const move = ease(clamp((time - at('hard') - 1) / 2))
  const judged = ramp(time, at('hard') + 3.4)
  return (
    <g>
      {[0, 1].map((i) => {
        const y = 420 + i * 62
        return (
          <g key={i}>
            <Node x={mix(110, 400, move) + (i ? 0 : 6 * (1 - move))} y={y} width={170} height={48} size={25} text={`${w.copy} ${i + 1}: 7`} fill={color.sauce} ink="#fff" />
            <Mark x={526} y={y} ok={i === 0} r={20} opacity={judged} />
          </g>
        )
      })}
      <rect x={600} y={390} width={320} height={126} rx={8} fill={color.track} />
      <text x={624} y={426} fontSize={24} fontWeight={700} fill={color.ink}>{w.number}</text>
      <text x={764} y={426} fontSize={24} fontWeight={700} fill={color.ink}>{w.answer}</text>
      <path d="M616 440H904" stroke={color.muted} strokeWidth={3} />
      <g opacity={judged} fontSize={27} fontWeight={650} fill={color.ink}>
        <text x={624} y={484}>7</text>
        <text x={764} y={484}>OK</text>
      </g>
    </g>
  )
}
