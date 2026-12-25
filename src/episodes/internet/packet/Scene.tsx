import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { MapHouse } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { PizzaPart } from '../../../shop/ChanceParts'
import { Word } from '../../../shop/GeometryParts'
import { along, Barrier, Carton, Courier, Meadow, NET, PaperSlip, Way, type Spot } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
const { at } = script
const SHOP: Spot = [92, 190]
const MIA: Spot = [868, 190]
const ROADS: Spot[][] = [
  [SHOP, [230, 72], [520, 60], [740, 76], MIA],
  [SHOP, [330, 190], [640, 190], MIA],
  [SHOP, [220, 308], [470, 316], [720, 304], MIA],
]
/** Which road each box takes, when it leaves and how long it needs. The middle road is full after box 2. */
const TRIPS = [
  { n: 1, road: 0, start: 0.9, takes: 4.2 },
  { n: 2, road: 1, start: 0.3, takes: 2.2 },
  { n: 3, road: 0, start: 1.8, takes: 4.6 },
  { n: 4, road: 2, start: 2.4, takes: 3.4 },
  { n: 5, road: 0, start: 3.2, takes: 4.4 },
  { n: 6, road: 2, start: 3.7, takes: 3.4 },
]
const ARRIVED = [...TRIPS].sort((a, b) => a.start + a.takes - (b.start + b.takes))
const SENDERS = [['A', '#d6a566'], ['B', '#9cc4ff'], ['C', '#a9d99f']] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('ways') ? <Kitchen time={time} w={w} /> : <Map time={time} w={w} />}
      <Plate x={480} y={44} size={36} text="Packet" opacity={show('name', 'size') + show('recap')} />
      <Board>
        {time < at('label') ? <Row y={476} label="" boxes={[1, 2, 3, 4, 5, 6].map((n) => ({ n, on: ramp(time, at('cut') + 2.4 + n * 0.45, 0.4) }))} x={226} step={102} size={1.3} />
          : time < at('ways') ? <Label time={time} w={w} />
          : time < at('name') || time >= at('recap') ? <Sorting time={time} w={w} />
          : time < at('size') ? <Kinds time={time} w={w} />
          : time < at('share') ? <Many time={time} w={w} />
          : time < at('copy') ? <Shared time={time} />
          : time < at('alone') ? <Copies time={time} w={w} />
          : <Views time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('ways')]} />
    </>
  )
}

/** One giant pizza is cut, and every part moves into its own box. */
function Kitchen({ time, w }: { time: number; w: W }) {
  const cut = ramp(time, at('cut') + 0.6, 0.8)
  const label = ramp(time, at('label'), 0.7)
  return (
    <g>
      <PlainWall />
      <rect y={318} width={960} height={50} fill="url(#wood)" />
      <Person x={96} y={362} look={OWNER} time={time} mood={0.8} arms={cut > 0 ? 'point' : 'down'} />
      <Courier x={820 + label * 300} y={350} time={time} size={1.15} empty />
      <Bubble x={800} y={214} text={w.big} opacity={ramp(time, at('open') + 2.6) * (1 - ramp(time, at('cut'), 0.4))} />
      {cut <= 0 && <PizzaPart x={330} y={176} r={136} />}
      {cut > 0 && [0, 1, 2, 3, 4, 5].map((i) => {
        const away = ease(clamp((time - at('cut') - 2.1 - i * 0.45) / 0.9))
        const angle = ((i + 0.5) / 6) * Math.PI * 2
        const from: Spot = [330 + Math.sin(angle) * cut * 14, 176 - Math.cos(angle) * cut * 14]
        const to: Spot = [560 + (i % 3) * 96, i < 3 ? 160 : 270]
        const packed = clamp((away - 0.8) / 0.2)
        return (
          <g key={i} opacity={1 - label}>
            {packed < 1 && <g transform={`translate(${mix(from[0], to[0], away)} ${mix(from[1], to[1] - 20, away)}) scale(${1 - away * 0.7})`}><PizzaPart x={0} y={0} r={136} from={i / 6} to={(i + 1) / 6} /></g>}
            <Carton x={to[0]} y={to[1]} n={i + 1} size={1.35} opacity={Math.max(cut * 0.35, packed)} />
          </g>
        )
      })}
      {label > 0 && (
        <g opacity={label}>
          <rect x={300} y={76} width={420} height={250} rx={12} fill="#d6a566" stroke="#a87a3e" strokeWidth={5} />
          <rect x={300} y={76} width={420} height={34} rx={12} fill="#e9c48d" />
          <rect x={478} y={76} width={64} height={62} fill="#f3e3b8" />
          <PaperSlip x={510} y={146} width={310} size={27} head="Pizza" rows={[w.to, w.from, w.number]} />
        </g>
      )}
    </g>
  )
}

function Map({ time, w }: { time: number; w: W }) {
  const start = at('ways')
  const jam = time >= at('ways') + 2.6 && time < at('name')
  const lost = time >= at('copy') && time < at('alone')
  const flow = time >= at('name') && !lost
  return (
    <g>
      <Meadow />
      {ROADS.map((points, i) => <Way key={i} points={points} />)}
      {jam && (
        <g opacity={ramp(time, at('ways') + 2.6)}>
          {[0, 1, 2, 3].map((i) => <Carton key={i} x={430 + i * 66} y={206} size={0.9} tone="#c9b9b4" />)}
          <Barrier x={376} y={190} size={0.9} />
        </g>
      )}
      {time < at('name') && TRIPS.map((trip) => {
        const p = clamp((time - start - trip.start) / trip.takes)
        if (p <= 0 || p >= 1) return null
        const [x, y] = along(ROADS[trip.road]!, p)
        return <Carton key={trip.n} x={x} y={y + 18} n={trip.n} size={1.05} />
      })}
      {flow && Array.from({ length: 15 }, (_, i) => {
        const shared = time >= at('share')
        const p = (time * 0.09 + i / 15) % 1
        const [x, y] = along(ROADS[shared ? 1 : i % 3]!, p)
        const sender = SENDERS[i % 3]!
        return p > 0.03 && p < 0.97 ? <Carton key={i} x={x} y={y + 14} size={0.82} n={shared ? sender[0] : undefined} tone={shared ? sender[1] : '#d6a566'} /> : null
      })}
      {lost && <Lost time={time} w={w} />}
      <MapHouse x={SHOP[0]} y={SHOP[1]} size={1.4} />
      <MapHouse x={MIA[0]} y={MIA[1]} size={1.4} letter="M" />
    </g>
  )
}

/** Box 3 falls off the road, and the shop sends the same box again. */
function Lost({ time, w }: { time: number; w: W }) {
  const first = clamp((time - at('copy') - 0.4) / 2)
  const gone = ramp(time, at('copy') + 2.4, 0.5)
  const second = ease(clamp((time - at('copy') - 4.2) / 2.6))
  const [x, y] = along(ROADS[1]!, first * 0.5)
  const [x2, y2] = along(ROADS[1]!, second)
  return (
    <g>
      <g transform={`rotate(${gone * 38} ${x} ${y + 40})`}><Carton x={x} y={y + 16 + gone * 64} n={3} size={1.1} opacity={1 - gone * 0.45} /></g>
      {gone > 0 && <Plate x={x + 80} y={y + 62} size={22} text={w.lost} fill={color.sauce} opacity={gone} />}
      {second > 0 && second < 1 && <Carton x={x2} y={y2 + 16} n={3} size={1.1} />}
      <Plate x={x2} y={y2 - 48} size={21} text={w.again} fill={color.leaf} opacity={second > 0 && second < 1 ? 1 : 0} />
    </g>
  )
}

function Row({ y, label, boxes, x = 232, step = 108, size = 1.05 }: { y: number; label: string; boxes: readonly { n: number; on: number }[]; x?: number; step?: number; size?: number }) {
  return (
    <g>
      <Word x={28} y={y - 14} text={label} room={170} />
      {boxes.map(({ n, on }, i) => (
        <g key={i}>
          <Carton x={x + i * step} y={y} size={size} ghost />
          <Carton x={x + i * step} y={y} size={size} n={n} opacity={on} />
        </g>
      ))}
    </g>
  )
}

function Label({ time, w }: { time: number; w: W }) {
  return <g>{[w.to, w.from, w.number].map((text, i) => <Node key={i} x={170 + i * 310} y={454} width={286} height={66} size={28} text={text} fill={[NET, color.counter, '#fbe3b0'][i]} ink={i === 2 ? color.ink : '#fff'} opacity={ramp(time, at('label') + 0.8 + i * 1.3)} />)}</g>
}

/** First as they arrived, then in the right order. */
function Sorting({ time, w }: { time: number; w: W }) {
  const sort = ramp(time, at('order') + 2.4, 0.4)
  return (
    <g>
      <Row y={440} label={w.arrived} boxes={ARRIVED.map((trip) => ({ n: trip.n, on: ramp(time, at('ways') + trip.start + trip.takes, 0.3) }))} />
      <g opacity={ramp(time, at('order') + 0.8)}>
        <Row y={518} label={w.sorted} boxes={[1, 2, 3, 4, 5, 6].map((n) => ({ n, on: ramp(time, at('order') + 2 + n * 0.4, 0.3) }))} />
        <Mark x={900} y={496} ok opacity={sort > 0 ? ramp(time, at('order') + 5, 0.4) : 0} />
      </g>
    </g>
  )
}

function Kinds({ time, w }: { time: number; w: W }) {
  return (
    <g>
      {[w.photo, w.song, w.message].map((text, i) => {
        const y = 402 + i * 52
        const count = [9, 7, 1][i]!
        return (
          <g key={text}>
            <Node x={130} y={y} width={200} height={42} size={25} text={text} fill={color.counter} ink="#fff" />
            <Arrow from={[244, y]} to={[306, y]} stroke={color.muted} />
            {Array.from({ length: count }, (_, n) => <Carton key={n} x={350 + n * 62} y={y + 19} size={0.86} n={n + 1} opacity={ramp(time, at('name') + 1.2 + i * 0.9 + n * 0.14, 0.3)} />)}
            {count > 1 && <Word x={352 + count * 62 - 20} y={y + 6} text="…" size={30} opacity={ramp(time, at('name') + 3)} />}
          </g>
        )
      })}
    </g>
  )
}

/** 2,055 small squares: 137 in a row, 15 rows. */
function Many({ time, w }: { time: number; w: W }) {
  const grow = ease(clamp((time - at('size') - 3) / 2.6))
  const squares = (columns: number, rows: number) => Array.from({ length: rows }, (_, r) => `M0 ${r * 6.2 + 2.2}H${columns * 6.2}`).join('')
  return (
    <g>
      <Carton x={60} y={424} size={0.9} />
      <Word x={104} y={416} text={`${w.one} = ${w.bytes}`} room={420} opacity={ramp(time, at('size') + 0.6)} />
      <Word x={930} y={416} anchor="end" text={w.all} room={260} opacity={grow} />
      <g transform="translate(55 436)">
        <clipPath id="packet-many"><rect width={850 * grow} height={96} /></clipPath>
        <path clipPath="url(#packet-many)" d={squares(137, 15)} stroke="#c08d4c" strokeWidth={4.4} strokeDasharray="4.6 1.6" />
      </g>
    </g>
  )
}

function Shared({ time }: { time: number }) {
  return (
    <g>
      <rect x={30} y={420} width={900} height={74} rx={10} fill="#6b7a77" />
      <path d="M40 457H920" stroke="#fff" strokeWidth={4} strokeDasharray="22 18" opacity={0.7} />
      <clipPath id="packet-lane"><rect x={30} y={380} width={900} height={150} rx={10} /></clipPath>
      <g clipPath="url(#packet-lane)">
        {Array.from({ length: 13 }, (_, i) => {
          const sender = SENDERS[(i * 2 + Math.floor(i / 4)) % 3]!
          return <Carton key={i} x={((time * 90 + i * 80) % 1040) - 40} y={482} size={1.15} n={sender[0]} tone={sender[1]} />
        })}
      </g>
    </g>
  )
}

function Copies({ time, w }: { time: number; w: W }) {
  return (
    <g>
      <Row y={490} label={w.copy} boxes={[1, 2, 3, 4, 5, 6].map((n) => ({ n, on: 1 }))} />
      <rect x={448 - 42} y={428} width={84} height={72} rx={9} fill="none" stroke={color.leaf} strokeWidth={6} opacity={ramp(time, at('copy') + 3.2)} />
      <Mark x={900} y={466} ok opacity={ramp(time, at('copy') + 6.6)} />
    </g>
  )
}

function Views({ time, w }: { time: number; w: W }) {
  return (
    <g>
      <Word x={28} y={426} text={w.road} room={210} />
      <Word x={28} y={500} text={w.ends} room={210} opacity={ramp(time, at('alone') + 3)} />
      {[4, 1, 3, 2].map((_, i) => <Carton key={i} x={300 + i * 100} y={440} n="?" />)}
      <g opacity={ramp(time, at('alone') + 3)}>
        {[1, 2, 3, 4].map((n, i) => <Carton key={n} x={300 + i * 100} y={514} n={n} />)}
        <path d="M256 466V520H652V466" fill="none" stroke={color.leaf} strokeWidth={5} strokeLinejoin="round" />
        <Mark x={700} y={494} ok />
      </g>
    </g>
  )
}
