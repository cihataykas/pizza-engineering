import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Drawer, DrawerThing, type Thing } from '../../../shop/Drawers'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { spoon: 'One spoon…', whoa: 'Not all\nof them!', where: 'Where is\nit?', neat: 'Found it!', which: 'Which one?', low: 'low', high: 'high', ties: 'tied', tidy: 'tidy', spoons: 'spoons', spices: 'spices', receipts: 'receipts', towels: 'towels', menu: 'menu', orders: 'orders', delivery: 'delivery', payments: 'payments', price: 'price?' },
  tr: { spoon: 'Bir kaşık…', whoa: 'Hepsi\ndeğil!', where: 'Kaşık\nnerede?', neat: 'Buldum!', which: 'Hangisi?', low: 'düşük', high: 'yüksek', ties: 'bağlı', tidy: 'düzenli', spoons: 'kaşık', spices: 'baharat', receipts: 'fiş', towels: 'bez', menu: 'menü', orders: 'sipariş', delivery: 'teslimat', payments: 'ödeme', price: 'fiyat?' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const SIZE = { width: 238, height: 124 }
const spots = [{ x: 392, y: 50 }, { x: 640, y: 50 }, { x: 392, y: 188 }, { x: 640, y: 188 }] as const
const kinds: Thing[] = ['spoon', 'spice', 'towel', 'receipt']
const pairs = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3]] as const
const CUTS = at('cut') + 1.4
const SORT = at('sort') + 1.2

/** Open for a while, then closed again. */
const pull = (time: number, from: number, to: number) => ramp(time, from, 0.35) * (1 - ramp(time, to, 0.4))

function openness(i: number, time: number) {
  const late = i * 0.12
  const together = pull(time, at('open') + 2.4 + late, at('strings') - 0.5) + pull(time, at('strings') + 1.6 + late, at('strings') + 3) + pull(time, at('strings') + 3.8 + late, at('cut') - 0.1)
  const all = pull(time, at('sort') + 0.2, at('coupling') - 0.5) + pull(time, at('cohesion') + 0.4 + late, at('code') - 0.4)
  const alone = i === 0 ? pull(time, at('cut') + 3.4, at('cut') + 5.4) + pull(time, at('coupling') + 1.2, at('coupling') + 3) + pull(time, at('recap') + 1, at('recap') + 9)
    : i === 3 ? pull(time, at('coupling') + 3.6, at('coupling') + 5.6) : 0
  return clamp(together + all + alone)
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const modules = time >= at('code') && time < at('tiny')
  const tiny = time >= at('tiny') && time < at('recap')
  const broken = time >= at('code') + 4.6 && time < at('few')
  const upset = (time > at('open') + 2.5 && time < at('cut')) || broken || (tiny && time > at('tiny') + 1.5)

  return (
    <>
      <PlainWall tint="#a9c7dd" />
      {tiny ? <TinyCabinet time={time} /> : <Cabinet time={time} w={w} modules={modules} />}
      <Person x={252} y={364} look={OWNER} time={time} mood={upset ? -0.8 : 0.9}
        arms={(time > at('open') + 1.6 && time < at('open') + 3.4) || (time > at('cut') + 2.8 && time < at('cut') + 5.4) || time > at('recap') + 0.6 ? 'point' : 'down'} />

      <Bubble x={252} y={146} shift={-62} text={w.spoon} opacity={ramp(time, at('open') + 0.2) * (1 - ramp(time, at('open') + 2.3, 0.3))} />
      <Bubble x={252} y={146} shift={-62} text={w.whoa} opacity={ramp(time, at('open') + 3) * show('open', 'strings')} />
      <Bubble x={252} y={146} shift={-62} text={w.where} opacity={ramp(time, at('mixed') + 1.6) * show('mixed', 'cut')} />
      <Bubble x={252} y={146} shift={-62} text={w.neat} opacity={ramp(time, at('recap') + 2) * show('recap')} />
      <Bubble x={252} y={146} shift={-62} text={w.which} opacity={ramp(time, at('tiny') + 1.6) * show('tiny', 'recap')} />
      <Plate x={136} y={44} size={34} text="Coupling" opacity={show('coupling', 'cohesion')} />
      <Plate x={136} y={44} size={34} text="Cohesion" opacity={show('cohesion', 'code')} />

      <Board>
        {modules ? <Modules time={time} w={w} /> : tiny ? <TooMany time={time} /> : <Gauges time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('code'), at('few'), at('tiny'), at('recap')]} />
    </>
  )
}

const middle = (i: number, open: number) => spots[i]!.y + SIZE.height * (0.62 * open + (1 - open * 0.36) / 2)
const handle = (i: number, open: number, raised: boolean) => [spots[i]!.x + SIZE.width / 2, middle(i, open) + (raised ? -10 : 6)] as const

/** Three things per drawer. First mixed, then each kind in its own drawer. */
const things = kinds.flatMap((kind, k) => [0, 1, 2].map((slot) => ({ kind, slot, from: (k + slot) % 4, to: k })))

function Frame() {
  return (
    <g>
      <ellipse cx={635} cy={362} rx={270} ry={9} fill="url(#ground)" />
      <path d="M390 322H414V360H398ZM856 322H880L872 360H856Z" fill={color.woodDark} />
      <rect x={378} y={38} width={514} height={290} rx={8} fill={color.woodDark} />
      <rect x={370} y={28} width={530} height={16} rx={5} fill={color.wood} />
    </g>
  )
}

function Cabinet({ time, w, modules }: { time: number; w: Words; modules: boolean }) {
  const bad = modules && time < at('few')
  const jolt = bad ? ramp(time, at('code') + 3.6, 0.2) * Math.max(0, 1 - (time - at('code') - 3.6) / 3) : 0
  const tied = time < CUTS + 0.1 || bad
  const sorted = time >= at('sort')
  const labels = modules ? [w.menu, w.orders, w.delivery, w.payments] : time >= at('sort') + 4.4 ? [w.spoons, w.spices, w.towels, w.receipts] : []
  const pays = modules ? (bad ? pull(time, at('code') + 3.4, at('few') - 0.2) : pull(time, at('few') + 2, at('few') + 6.8)) : 0
  const opening = (i: number) => (modules ? (i === 3 ? pays * 0.55 : 0) : openness(i, time))
  const shaking = (i: number) => jolt * Math.sin(time * 38 + i * 2) * 5 + (tied && !modules && opening(i) > 0 && opening(i) < 1 ? Math.sin(time * 40 + i) * 3 : 0)
  return (
    <g>
      <Frame />
      {[2, 3, 0, 1].map((i) => {
        const spot = spots[i]!
        const open = opening(i)
        const shake = shaking(i)
        return (
          <g key={i} transform={`translate(${shake} 0)`}>
            <Drawer {...spot} {...SIZE} open={open} tone={i % 3 ? '#b07a47' : color.wood} raised={modules || time >= at('sort') + 4.4}>
              {!modules && things.filter((t) => (sorted ? flight(t, time) >= 1 ? t.to : flight(t, time) <= 0 ? t.from : -1 : t.from) === i).map((t) => (
                <DrawerThing key={`${t.kind}${t.slot}`} kind={t.kind} x={-66 + t.slot * 66} y={0} turn={sorted && flight(t, time) >= 1 ? 0 : (t.slot - 1) * 12 + (t.kind === 'spoon' ? 10 : -6)} />
              ))}
            </Drawer>
            {bad && i !== 3 && <Mark x={spot.x + SIZE.width - 26} y={spot.y + 26} ok={false} r={i === 0 ? 24 : 17} opacity={ramp(time, at('code') + 4.4 + (3 - i) * 0.3)} />}
          </g>
        )
      })}
      {sorted && !modules && things.map((t) => {
        const part = flight(t, time)
        if (part <= 0 || part >= 1) return null
        const a = spots[t.from]!
        const b = spots[t.to]!
        const go = ease(part)
        return <DrawerThing key={`${t.kind}${t.slot}`} kind={t.kind} x={mix(a.x, b.x, go) + SIZE.width / 2 - 66 + t.slot * 66} y={mix(a.y, b.y, go) + 82 - Math.sin(part * Math.PI) * 40} turn={part * 360} />
      })}
      {(tied || time < CUTS + 1.2) && pairs.map(([a, b], n) => {
        const p = handle(a, opening(a), modules)
        const q = handle(b, opening(b), modules)
        return <String key={n} from={p} to={q} cut={bad ? 0 : ramp(time, CUTS + n * 0.12, 0.7)} />
      })}
      {labels.map((label, i) => {
        const y = middle(i, opening(i)) + 20
        return (
          <g key={label} transform={`translate(${spots[i]!.x + SIZE.width / 2 + shaking(i)} ${y})`} opacity={modules ? 1 : ramp(time, at('sort') + 4.4)}>
            <rect x={-66} y={-15} width={132} height={31} rx={4} fill="#fffdf6" stroke="#5e3817" strokeOpacity={0.4} strokeWidth={2} />
            <text y={8} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{label}</text>
          </g>
        )
      })}
      {modules && !bad && (
        <g opacity={ramp(time, at('few') + 0.8)}>
          <Arrow from={[859, 226]} to={[859, 122]} stroke={color.leaf} width={7} />
        </g>
      )}
      {time > at('cut') && time < CUTS + 0.9 && <Scissors x={mix(960, 636, ramp(time, at('cut') + 0.2, 1))} y={176} close={ramp(time, CUTS - 0.15, 0.2)} opacity={1 - ramp(time, CUTS + 0.5, 0.4)} />}
    </g>
  )
}

const flight = (t: (typeof things)[number], time: number) =>
  t.from === t.to ? (time >= SORT ? 1 : 0) : clamp((time - SORT - t.slot * 0.5 - kinds.indexOf(t.kind) * 0.35) / 1)

function String({ from, to, cut }: { from: readonly [number, number]; to: readonly [number, number]; cut: number }) {
  if (cut >= 1) return null
  const [x, y] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 22]
  const line = { stroke: '#e0503c', strokeWidth: 7, strokeLinecap: 'round', fill: 'none' } as const
  if (cut <= 0) return <path d={`M${from[0]} ${from[1]}Q${x} ${y} ${to[0]} ${to[1]}`} {...line} />
  const drop = cut * 70
  return (
    <g opacity={1 - cut}>
      <path d={`M${from[0]} ${from[1]}Q${from[0]} ${from[1] + 30} ${mix(x, from[0], cut)} ${y + drop}`} {...line} />
      <path d={`M${to[0]} ${to[1]}Q${to[0]} ${to[1] + 30} ${mix(x, to[0], cut)} ${y + drop}`} {...line} />
    </g>
  )
}

function Scissors({ x, y, close, opacity }: { x: number; y: number; close: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {[1, -1].map((side) => (
        <g key={side} transform={`rotate(${side * (24 - close * 20)})`}>
          <path d="M-86 0L10-8V8Z" fill="#dfe8ea" stroke="#8fa3a8" strokeWidth={2.5} />
          <circle cx={42} cy={side * 5} r={20} fill="none" stroke={color.ink} strokeWidth={10} />
        </g>
      ))}
      <circle r={6} fill={color.ink} />
    </g>
  )
}

const TINY = { columns: 10, rows: 6 }

function TinyCabinet({ time }: { time: number }) {
  const look = Math.floor((time - at('tiny')) * 2.2)
  return (
    <g>
      <Frame />
      {Array.from({ length: TINY.columns * TINY.rows }, (_, i) => {
        const [column, row] = [i % TINY.columns, Math.floor(i / TINY.columns)]
        const open = i === (look * 23 + 7) % 60
        return (
          <g key={i} transform={`translate(${390 + column * 49.4} ${50 + row * 45.6})`}>
            <rect width={45} height={41} rx={4} fill={open ? '#3c2412' : i % 3 ? '#b07a47' : color.wood} />
            {open ? <DrawerThing kind={kinds[i % 4]!} x={22} y={40} /> : <circle cx={22} cy={22} r={5} fill="#e4ecea" />}
          </g>
        )
      })}
    </g>
  )
}

/** Two dials that tell whether the drawers are in good shape. */
function Gauges({ time, w }: { time: number; w: Words }) {
  const ties = mix(0.93, 0.08, ramp(time, CUTS, 1.2))
  const tidy = mix(0.1, 0.93, ramp(time, SORT, 3.4))
  const rows = [
    { name: time >= at('coupling') ? 'coupling' : w.ties, value: ties, good: ties < 0.5, focus: time >= at('coupling') && time < at('cohesion') },
    { name: time >= at('cohesion') ? 'cohesion' : w.tidy, value: tidy, good: tidy > 0.5, focus: time >= at('cohesion') && time < at('code') },
  ]
  return (
    <g>
      {rows.map(({ name, value, good, focus }, i) => {
        const y = 420 + i * 68
        return (
          <g key={i}>
            {focus && <rect x={14} y={y - 31} width={932} height={62} rx={10} fill="#fff1c9" />}
            <RowLabel y={y + 9}>{name}</RowLabel>
            <text x={270} y={y + 9} fontSize={23} textAnchor="end" fill={color.inkSoft}>{w.low}</text>
            <rect x={288} y={y - 13} width={470} height={26} rx={13} fill="#dfe8e5" />
            <rect x={288} y={y - 13} width={Math.max(26, 470 * value)} height={26} rx={13} fill={good ? color.leaf : color.sauce} />
            <circle cx={288 + 470 * value} cy={y} r={20} fill="#fff" stroke={good ? color.leaf : color.sauce} strokeWidth={7} />
            <text x={790} y={y + 9} fontSize={23} fill={color.inkSoft}>{w.high}</text>
            <Mark x={912} y={y} ok={good} />
          </g>
        )
      })}
    </g>
  )
}

const nodeX = [128, 364, 832, 598] as const

/** Which part of the program knows which other part. */
function Modules({ time, w }: { time: number; w: Words }) {
  const bad = time < at('few')
  const names = [w.menu, w.orders, w.delivery, w.payments]
  const hit = (i: number) => (bad ? ramp(time, at('code') + (i === 3 ? 3.2 : 4.4 + (3 - i) * 0.3), 0.3) : 0)
  const ask = bad ? 0 : ramp(time, at('few') + 2)
  const y = 456
  return (
    <g>
      {bad && [[0, 1, -1], [1, 3, 0], [3, 2, 1], [0, 3, -1], [1, 2, 1], [0, 2, 1]].map(([a, b, bend]) => (
        <path key={`${a}${b}`} d={`M${nodeX[a!]} ${y}Q${(nodeX[a!]! + nodeX[b!]!) / 2} ${y + (bend || 0) * (Math.abs(nodeX[a!]! - nodeX[b!]!) > 300 ? 130 : 0)} ${nodeX[b!]} ${y}`} stroke="#e0503c" strokeWidth={5} fill="none" />
      ))}
      {!bad && <Arrow from={[nodeX[3] - 84, y]} to={[nodeX[1] + 84, y]} stroke={color.leaf} width={6} />}
      {names.map((name, i) => {
        const on = hit(i)
        return (
          <g key={name}>
            <Node x={nodeX[i]!} y={y} width={156} height={56} size={26} text={name} fill={on > 0.5 ? (i === 3 ? color.cheese : color.sauce) : '#dbe7e3'} ink={on > 0.5 && i !== 3 ? '#fff' : color.ink} />
            {i !== 3 && <Mark x={nodeX[i]! + 74} y={y - 30} ok={false} r={16} opacity={on} />}
            {!bad && <Mark x={nodeX[i]! + 74} y={y - 30} ok r={16} opacity={ramp(time, at('few') + 4 + i * 0.2)} />}
          </g>
        )
      })}
      <text x={(nodeX[1] + nodeX[3]) / 2} y={y + 42} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.leaf} opacity={ask}>{w.price}</text>
    </g>
  )
}

function TooMany({ time }: { time: number }) {
  const start = at('tiny')
  const spot = (i: number) => [60 + (i % 15) * 60, 404 + Math.floor(i / 15) * 50] as const
  return (
    <g>
      {Array.from({ length: 44 }, (_, i) => {
        const [x, y] = spot(i)
        const [a, b] = spot((i * 17 + 11) % 45)
        return <path key={i} d={`M${x} ${y}L${a} ${b}`} stroke={color.muted} strokeWidth={2.5} opacity={ramp(time, start + 1.6 + i * 0.06, 0.3) * 0.7} />
      })}
      {Array.from({ length: 45 }, (_, i) => {
        const [x, y] = spot(i)
        return <rect key={i} x={x - 17} y={y - 14} width={34} height={28} rx={5} fill={i % 4 ? '#b9cfc8' : color.counter} opacity={ramp(time, start + i * 0.03, 0.3)} />
      })}
    </g>
  )
}
