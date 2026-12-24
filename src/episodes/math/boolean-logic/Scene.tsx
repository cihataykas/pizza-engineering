import type { ReactNode } from 'react'
import type { Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { HangingBell } from '../../../shop/IosParts'
import { STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { type Combo, ComboPizza, COMBOS, DESK_Y, GateWall, Workroom, YesNo } from '../../../shop/NumberParts'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import { Topping } from '../../../shop/StructureParts'
import { Door } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

/** What the guests want, said as a rule. */
const first = (p: Combo) => p.cheese && !p.mushroom
const second = (p: Combo) => p.cheese || p.olive
/** Cheese and mushrooms: only half right. */
const PICKED = COMBOS.findIndex((p) => p.cheese && p.mushroom && !p.olive)

const GOODS = [{ price: 8, sold: true }, { price: 12, sold: false }, { price: 9, sold: false }, { price: 7, sold: false }, { price: 15, sold: false }, { price: 6, sold: true }] as const
const cheap = (g: { price: number }) => g.price < 10
const there = (g: { sold: boolean }) => !g.sold

const NIGHTS = [{ door: true, closed: false }, { door: false, closed: true }, { door: true, closed: true }] as const
const nightAt = (time: number) => (time < at('use2') + 1.7 ? 0 : time < at('use2') + 3.3 ? 1 : 2)

/** Four gates that add two numbers of one digit. */
function adder(a: boolean, b: boolean) {
  const or = a || b
  const and = a && b
  const not = !and
  return { or, and, not, one: or && not, two: and }
}
const SUMS = [[false, false], [false, true], [true, false], [true, true]] as const
const sumAt = (time: number) => (time < at('use3') + 2.6 ? 2 : 3)

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('cheese') || (time >= at('name') && time < at('three')) ? <Rack {...part} />
        : time < at('either') || time >= at('recap') ? <TwoGates {...part} />
        : time < at('name') ? <OneOfTwo {...part} />
        : time < at('use1') ? <Cards time={time} />
        : time < at('use2') ? <Shop {...part} />
        : time < at('use3') ? <Alarm {...part} />
        : time < at('talk') ? <Circuit time={time} />
        : <Drinks {...part} />}
      <Plate x={114} y={40} size={25} text="Boolean logic" opacity={show('name', 'three')} />
      <Board>
        {time < at('wrong') ? <Wish {...part} />
          : time < at('cheese') ? <Picked {...part} />
          : time < at('either') ? <Table {...part} />
          : time < at('name') ? <EitherTable {...part} />
          : time < at('three') ? <TrueFalse {...part} />
          : time < at('use1') ? <Tracks time={time} />
          : time < at('use2') ? <Filter {...part} />
          : time < at('use3') ? <Rule {...part} />
          : time < at('talk') ? <Sums time={time} />
          : time < at('recap') ? <Talk {...part} />
          : <Tracks time={time + 1000} />}
      </Board>
      <Cut time={time} at={[at('cheese'), at('either'), at('name'), at('three'), at('use1'), at('use2'), at('use3'), at('talk'), at('recap')]} />
    </>
  )
}

/** All eight pizzas on the wall, a guest and the waiter. */
function Rack({ time, w }: Part) {
  const picked = time >= at('wrong') + 1 && time < at('cheese')
  const named = time >= at('name')
  const go = named ? 0 : ramp(time, at('wrong') + 1, 0.9)
  const spot = (i: number) => [300 + (i % 4) * 124, 92 + Math.floor(i / 4) * 128] as const
  const [fx, fy] = spot(PICKED)
  return (
    <g>
      <PlainWall tint="#f3cdb8" />
      <rect x={232} y={30} width={508} height={276} rx={10} fill={color.woodDark} />
      <rect x={242} y={40} width={488} height={256} rx={6} fill={color.wood} />
      {[152, 280].map((y) => <rect key={y} x={242} y={y - 8} width={488} height={12} fill={color.woodDark} />)}
      <path d="M270 306V350M702 306V350" stroke={color.woodDark} strokeWidth={16} />
      {COMBOS.map((pizza, i) => {
        const [x, y] = spot(i)
        const seen = ramp(time, at('open') + 0.2 + i * 0.16, 0.3)
        const good = first(pizza)
        return (
          <g key={i}>
            {(i !== PICKED || !picked) && <ComboPizza x={x} y={y} r={46} {...pizza} opacity={named ? 1 : seen} />}
            {named && (
              <g opacity={ramp(time, at('name') + 2.4 + i * 0.25, 0.3)}>
                <rect x={x - 48} y={y + 32} width={96} height={32} rx={7} fill={good ? color.leaf : color.sauce} stroke="#fff" strokeWidth={2} />
                <text x={x} y={y + 56} fontSize={fitSize(good ? w.yes : w.no, 23, 88)} fontWeight={750} textAnchor="middle" fill="#fff">{good ? w.yes : w.no}</text>
              </g>
            )}
          </g>
        )
      })}
      <Person x={104} y={362} look={1} time={time} arms={time < at('wrong') ? 'point' : 'down'} mood={picked && go > 0.6 ? -0.7 : 0.7} />
      <Person x={846} y={362} look={WAITER} time={time} facing={-1} arms={picked ? 'hold' : 'down'} mood={picked && go > 0.6 ? -0.2 : 0.7} />
      {picked && <ComboPizza x={mix(fx, 846, go)} y={mix(fy, 290, go)} r={42} {...COMBOS[PICKED]!} />}
      <Mark x={892} y={258} r={20} ok={false} opacity={picked ? ramp(time, at('wrong') + 3) : 0} />
      <Bubble x={108} y={180} shift={12} size={24} text={w.wish} opacity={named ? 0 : ramp(time, at('open') + 0.6)} />
    </g>
  )
}

/** A wish in two questions. The third thing does not matter. */
function Wish({ time, w }: Part) {
  const items = [['cheese', w.cheese, true], ['mushroom', w.mushroom, false], ['olive', w.olive, undefined]] as const
  return (
    <g>
      {items.map(([kind, name, want], i) => {
        const x = 176 + i * 304
        const seen = ramp(time, at('open') + 0.8 + i * 0.9)
        return (
          <g key={kind} opacity={0.15 + seen * 0.85}>
            <rect x={x - 140} y={390} width={280} height={128} rx={12} fill={want === undefined ? color.track : want ? '#d5efdf' : '#fbe3df'} />
            <Topping kind={kind} x={x - 72} y={436} size={1.1} opacity={want === undefined ? 0.5 : 1} />
            <text x={x} y={502} fontSize={fitSize(want === undefined ? `${name}: ${w.never}` : name, 26, 260)} fontWeight={700} textAnchor="middle" fill={color.ink}>{want === undefined ? `${name}: ${w.never}` : name}</text>
            {want === undefined ? <path d={`M${x + 42} 436H${x + 86}`} stroke={color.muted} strokeWidth={8} strokeLinecap="round" /> : <Mark x={x + 64} y={436} r={28} ok={want} />}
          </g>
        )
      })}
    </g>
  )
}

function Picked({ time, w }: Part) {
  const pizza = COMBOS[PICKED]!
  const rows = [['cheese', w.cheese, true, pizza.cheese], ['mushroom', w.mushroom, false, pizza.mushroom]] as const
  return (
    <g>
      {[w.wanted, w.picked].map((name, i) => <text key={name} x={456 + i * 190} y={404} fontSize={fitSize(name, 25, 170)} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{name}</text>)}
      {rows.map(([kind, name, want, has], i) => {
        const y = 440 + i * 60
        return (
          <g key={kind}>
            <Topping kind={kind} x={90} y={y} size={0.75} />
            <text x={140} y={y + 9} fontSize={fitSize(name, 27, 200)} fontWeight={650} fill={color.ink}>{name}</text>
            <Mark x={456} y={y} r={20} ok={want} />
            <Mark x={646} y={y} r={20} ok={has} opacity={ramp(time, at('wrong') + 1.6 + i * 0.8)} />
            <Node x={820} y={y} width={120} height={46} size={32} text={want === has ? '=' : '≠'} fill={want === has ? '#d5efdf' : color.sauce} ink={want === has ? color.ink : '#fff'} opacity={ramp(time, at('wrong') + 2 + i * 0.8)} />
          </g>
        )
      })}
    </g>
  )
}

/** The counter seen from above. */
function Counter({ children }: { children: ReactNode }) {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#dfe9e6" />
      <path d="M0 122H960M0 246H960M160 0V122M480 0V122M800 0V122M320 122V246M640 122V246M160 246V368M480 246V368M800 246V368" stroke="#c6d6d1" strokeWidth={3} />
      {children}
    </g>
  )
}

function GateSign({ x, y, kind, not = false, word }: { x: number; y: number; kind: 'cheese' | 'mushroom' | 'olive'; not?: boolean; word?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-62} y={-30} width={124} height={60} rx={10} fill={color.ink} />
      <Topping kind={kind} x={-24} y={0} size={0.72} />
      <Mark x={32} y={0} r={18} ok={!not} />
      {word && <Plate x={0} y={56} size={24} text={word} fill={color.leaf} />}
    </g>
  )
}

const START = (i: number) => [66 + (i % 4) * 88, 142 + Math.floor(i / 4) * 128] as const

/** First only cheese, then only without mushrooms. */
function TwoGates({ time }: Part) {
  const recap = time >= at('recap')
  const [one, two] = recap ? [at('recap') + 0.4, at('recap') + 2.4] : [at('cheese') + 1.6, at('not') + 1.2]
  const withCheese = COMBOS.filter((p) => p.cheese)
  const good = COMBOS.filter(first)
  return (
    <Counter>
      <GateWall x={424} gaps={[{ y: 206, open: clamp(ramp(time, one, 0.4) - ramp(time, one + 1.8, 0.4)), sign: <GateSign x={424} y={36} kind="cheese" word={recap ? 'AND' : undefined} /> }]} />
      <GateWall x={712} gaps={[{ y: 206, open: clamp(ramp(time, two, 0.4) - ramp(time, two + 1.4, 0.4)), sign: <GateSign x={712} y={36} kind="mushroom" not word={recap ? 'NOT' : undefined} /> }]} />
      {COMBOS.map((pizza, i) => {
        const [x, y] = START(i)
        const a = withCheese.indexOf(pizza)
        const b = good.indexOf(pizza)
        const go = a < 0 ? 0 : clamp((time - one - 0.2 - a * 0.25) / 1.1)
        const on = b < 0 ? 0 : clamp((time - two - 0.2 - b * 0.3) / 1.1)
        // Through the gap in the wall: first to it, then to a place behind it.
        const mid = [518 + (a % 2) * 104, 142 + Math.floor(a / 2) * 128] as const
        const end = [828, 142 + b * 128] as const
        const path = (from: readonly [number, number], gate: number, to: readonly [number, number], t: number) => (t < 0.5
          ? [mix(from[0], gate, t * 2), mix(from[1], 206, t * 2)] as const
          : [mix(gate, to[0], t * 2 - 1), mix(206, to[1], t * 2 - 1)] as const)
        const [px, py] = on > 0 ? path(mid, 712, end, on) : go > 0 ? path([x, y], 424, mid, go) : [x, y]
        const out = a < 0 ? ramp(time, one + 0.8) : b < 0 ? ramp(time, two + 0.8) : 0
        return (
          <g key={i}>
            <ComboPizza x={px} y={py} r={39} {...pizza} opacity={1 - out * 0.6} />
            <Mark x={px + 27} y={py + 27} r={14} ok={false} opacity={out} />
            <Mark x={px + 32} y={py + 30} r={16} ok opacity={b < 0 ? 0 : ramp(time, two + 1.5)} />
          </g>
        )
      })}
    </Counter>
  )
}

function OneOfTwo({ time, w }: Part) {
  const good = COMBOS.filter(second)
  const start = at('either') + 1.8
  return (
    <Counter>
      <GateWall x={474} gaps={[
        { y: 108, open: clamp(ramp(time, start, 0.4) - ramp(time, start + 2.6, 0.4)), sign: <GateSign x={474} y={30} kind="cheese" /> },
        { y: 290, open: clamp(ramp(time, start, 0.4) - ramp(time, start + 2.6, 0.4)), sign: <GateSign x={474} y={200} kind="olive" /> },
      ]} />
      {COMBOS.map((pizza, i) => {
        const [x, y] = START(i)
        const a = good.indexOf(pizza)
        const gate = pizza.cheese ? 108 : 290
        const t = a < 0 ? 0 : clamp((time - start - 0.2 - a * 0.25) / 1.1)
        const end = [600 + (a % 3) * 112, 110 + Math.floor(a / 3) * 150] as const
        const [px, py] = t < 0.5 ? [mix(x, 474, t * 2), mix(y, gate, t * 2)] : [mix(474, end[0], t * 2 - 1), mix(gate, end[1], t * 2 - 1)]
        const out = a < 0 ? ramp(time, start + 1) : 0
        return (
          <g key={i}>
            <ComboPizza x={px} y={py} r={39} {...pizza} opacity={1 - out * 0.6} />
            <Mark x={px + 27} y={py + 27} r={14} ok={false} opacity={out} />
          </g>
        )
      })}
      <Bubble x={150} y={96} shift={0} size={22} text={w.other} opacity={ramp(time, at('either')) * (1 - ramp(time, start - 0.4, 0.3))} />
    </Counter>
  )
}

const small = (i: number, x: number) => <ComboPizza key={i} x={x} y={4} r={19} {...COMBOS[i]!} />
const cells = (time: number, start: number) => clamp((time - start) / 0.14, 0, 8)

/** The same eight pizzas in a table: two questions, and both answers must be yes. */
function Table({ time, w }: Part) {
  return (
    <YesNo head={small} rows={[
      { name: w.cheese, values: COMBOS.map((p) => p.cheese), seen: cells(time, at('cheese') + 1.8) },
      { name: w.without, values: COMBOS.map((p) => !p.mushroom), seen: cells(time, at('not') + 1) },
      { name: w.all, values: COMBOS.map(first), seen: cells(time, at('not') + 2.4), strong: true },
    ]} />
  )
}

function EitherTable({ time, w }: Part) {
  return (
    <YesNo head={small} rows={[
      { name: w.cheese, values: COMBOS.map((p) => p.cheese), seen: cells(time, at('either') + 0.6) },
      { name: w.olive, values: COMBOS.map((p) => p.olive), seen: cells(time, at('either') + 1.6) },
      { name: w.any, values: COMBOS.map(second), seen: cells(time, at('either') + 3), strong: true },
    ]} />
  )
}

function TrueFalse({ time, w }: Part) {
  const start = at('name')
  return (
    <g>
      <Topping kind="cheese" x={96} y={434} size={0.95} />
      <Mark x={150} y={434} r={19} ok />
      <text x={196} y={446} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
      <Topping kind="mushroom" x={254} y={434} size={0.95} />
      <Mark x={310} y={434} r={19} ok={false} />
      <text x={200} y={504} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.inkSoft}>?</text>
      {[[w.yes, true, 418], [w.no, false, 490]].map(([name, ok, y], i) => (
        <g key={i} opacity={ramp(time, start + 2 + i * 0.9)}>
          <Arrow from={[366, 454]} to={[478, Number(y)]} width={7} stroke={ok ? color.leaf : color.sauce} />
          <Node x={640} y={Number(y)} width={270} height={58} size={34} text={`${name}`} fill={ok ? color.leaf : color.sauce} ink="#fff" />
          <Mark x={818} y={Number(y)} r={22} ok={!!ok} />
        </g>
      ))}
    </g>
  )
}

const COMMANDS = [
  { name: 'AND', rows: [[true, true], [true, false], [false, true], [false, false]], f: (a: boolean, b: boolean) => a && b, tone: color.counter },
  { name: 'OR', rows: [[true, true], [true, false], [false, true], [false, false]], f: (a: boolean, b: boolean) => a || b, tone: '#3f66ad' },
  { name: 'NOT', rows: [[true], [false]], f: (a: boolean) => !a, tone: '#8a5aa8' },
] as const

/** What the three words say, for every pair of answers. */
function Cards({ time }: { time: number }) {
  return (
    <g>
      <PlainWall tint="#f3cdb8" />
      {COMMANDS.map(({ name, rows, f, tone }, k) => {
        const x = 168 + k * 312
        const start = at('three') + 0.2 + k * 1.5
        return (
          <g key={name} transform={`translate(${x} 0)`} opacity={0.35 + ramp(time, start) * 0.65}>
            <rect x={-140} y={24} width={280} height={312} rx={12} fill={color.woodDark} />
            <rect x={-130} y={34} width={260} height={292} rx={6} fill="#24433b" />
            <rect x={-130} y={34} width={260} height={58} rx={6} fill={tone} />
            <text y={77} fontSize={42} fontWeight={750} textAnchor="middle" fill="#fff">{name}</text>
            {rows.map((row, i) => {
              const y = (rows.length === 2 ? 160 : 122) + i * (rows.length === 2 ? 90 : 54)
              const result = f(row[0]!, row[1] ?? false)
              return (
                <g key={i} opacity={ramp(time, start + 0.3 + i * 0.25, 0.3)}>
                  {row.map((value, c) => <Mark key={c} x={(row.length === 1 ? -62 : -92) + c * 58} y={y} r={19} ok={value} />)}
                  <path d={`M${row.length === 1 ? -20 : -2} ${y}H40M30 ${y - 8}L40 ${y}L30 ${y + 8}`} stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <rect x={62} y={y - 24} width={48} height={48} rx={8} fill="#fff" opacity={0.92} />
                  <Mark x={86} y={y} r={19} ok={result} />
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

/** The three words as roads: two gates in a row, two gates side by side, and a turn. */
function Tracks({ time }: { time: number }) {
  const base = time > 900 ? at('recap') + 1000 : at('three')
  const seen = (k: number) => 0.2 + 0.8 * ramp(time, base + 0.4 + k * 1.5)
  const run = (k: number) => clamp(((time - base - 0.8 - k * 1.5) / 1.8) % 1.4)
  const gate = (x: number, y: number) => <path d={`M${x} ${y - 24}V${y - 12}M${x} ${y + 12}V${y + 24}M${x} ${y - 12}L${x + 20} ${y - 26}`} stroke="#d9930d" strokeWidth={7} strokeLinecap="round" />
  const ball = (x: number, y: number) => <circle cx={x} cy={y} r={11} fill={color.sauce} stroke="#fff" strokeWidth={2.5} />
  const [a, b] = [run(0), run(1)]
  return (
    <g>
      {COMMANDS.map(({ name, tone }, k) => <text key={name} x={168 + k * 312} y={524} fontSize={29} fontWeight={750} textAnchor="middle" fill={tone} opacity={seen(k)}>{name}</text>)}
      <g opacity={seen(0)}>
        <path d="M40 440H296" stroke={color.muted} strokeWidth={6} strokeLinecap="round" />
        {gate(120, 440)}{gate(204, 440)}
        {ball(mix(46, 290, a), 440)}
      </g>
      <g opacity={seen(1)}>
        <path d="M352 440H388L416 408H544L572 440H608M388 440L416 472H544L572 440" stroke={color.muted} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {gate(470, 408)}{gate(470, 472)}
        {b < 0.2 ? ball(mix(356, 388, b * 5), 440) : b < 0.35 ? ball(mix(388, 416, (b - 0.2) / 0.15), mix(440, 408, (b - 0.2) / 0.15)) : b < 0.7 ? ball(mix(416, 544, (b - 0.35) / 0.35), 408) : b < 0.85 ? ball(mix(544, 572, (b - 0.7) / 0.15), mix(408, 440, (b - 0.7) / 0.15)) : ball(mix(572, 604, (b - 0.85) / 0.15), 440)}
      </g>
      <g opacity={seen(2)}>
        <Mark x={722} y={440} r={26} ok />
        <path d="M760 424Q792 396 824 424M813 414L825 425L828 408M824 456Q792 484 760 456M771 466L759 455L756 472" stroke="#8a5aa8" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Mark x={862} y={440} r={26} ok={false} />
      </g>
    </g>
  )
}

/** Six pizzas in a shop on the web. The filter leaves only those that pass both questions. */
function Shop({ time, w }: Part) {
  const start = at('use1')
  return (
    <Workroom time={time} person={104} arms="point" desk={[200, 736]}>
      <Monitor x={568} y={DESK_Y} width={600} height={224}>
        <rect width={600} height={224} fill="#eef5f2" />
        {GOODS.map((good, i) => {
          const [x, y] = [12 + (i % 3) * 194, 9 + Math.floor(i / 3) * 106]
          const out = !cheap(good) ? ramp(time, start + 1.8) : !there(good) ? ramp(time, start + 3.2) : 0
          const ok = cheap(good) && there(good) ? ramp(time, start + 4.4) : 0
          return (
            <g key={i} transform={`translate(${x} ${y})`} opacity={1 - out * 0.62}>
              <rect width={186} height={98} rx={9} fill="#fff" stroke={ok ? color.leaf : '#c9d7d2'} strokeWidth={ok ? 5 : 2} />
              <ComboPizza x={48} y={48} r={35} {...COMBOS[[0, 5, 1, 3, 6, 7][i]!]!} />
              <text x={136} y={good.sold ? 42 : 60} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink}>{good.price}</text>
              {good.sold && <g><rect x={90} y={54} width={90} height={32} rx={6} fill={color.sauce} /><text x={135} y={77} fontSize={fitSize(w.sold, 21, 82)} fontWeight={700} textAnchor="middle" fill="#fff">{w.sold}</text></g>}
              <Mark x={168} y={18} r={14} ok={out < 0.5} opacity={Math.max(out, ok)} />
            </g>
          )
        })}
      </Monitor>
    </Workroom>
  )
}

function Filter({ time, w }: Part) {
  const start = at('use1')
  return (
    <YesNo x={300} step={112} head={(i, x) => <text x={x} y={13} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink}>{GOODS[i]!.price}</text>} rows={[
      { name: w.cheap, values: GOODS.map(cheap), seen: clamp((time - start - 1.4) / 0.16, 0, 6) },
      { name: `AND NOT ${w.sold}`, values: GOODS.map(there), seen: clamp((time - start - 2.8) / 0.16, 0, 6) },
      { name: w.shown, values: GOODS.map((g) => cheap(g) && there(g)), seen: clamp((time - start - 4) / 0.16, 0, 6), strong: true },
    ]} />
  )
}

/** The door of the shop, with a bell that knows a rule. */
function Alarm({ time, w }: Part) {
  const state = NIGHTS[nightAt(time)]!
  const ring = state.door && state.closed ? 1 : 0
  const dark = state.closed
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill={dark ? '#4a3a58' : '#d2614b'} />
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#bricks)" />
      <rect y={346} width={STAGE.width} height={22} fill={dark ? '#4a4658' : '#b9c5c2'} />
      {/* The window: light while we work. */}
      <rect x={596} y={112} width={300} height={176} rx={6} fill={color.counterDark} />
      <rect x={608} y={124} width={276} height={152} fill={dark ? '#22324f' : '#fff4d8'} />
      {!dark && <ellipse cx={746} cy={130} rx={130} ry={90} fill="url(#lamp)" />}
      {dark && <path d="M608 200H884M746 124V276" stroke="#3a4c70" strokeWidth={7} />}
      <rect x={664} y={168} width={164} height={62} rx={9} fill={dark ? color.sauce : color.leaf} stroke="#fff" strokeWidth={4} />
      <text x={746} y={210} fontSize={fitSize(dark ? w.closed : w.open, 34, 148)} fontWeight={750} textAnchor="middle" fill="#fff">{dark ? w.closed : w.open}</text>
      <Door x={440} open={state.door ? 1 : 0} light={dark ? '#1b2740' : '#fff0c9'} />
      {!dark && <Person x={280} y={362} look={2} time={time} mood={0.8} />}
      <g transform="translate(196 40)">
        <rect x={-50} y={-20} width={100} height={16} rx={5} fill={color.ink} />
        <HangingBell x={0} y={0} time={time} ring={ring} size={1.5} />
      </g>
      {ring > 0 && (
        <g stroke="#ffd66b" strokeWidth={8} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(time * 14)}>
          <path d="M92 60L62 44M88 104H54M96 146L68 166M300 60L330 44M304 104H338M296 146L324 166" />
        </g>
      )}
    </g>
  )
}

function Rule({ time, w }: Part) {
  const now = nightAt(time)
  const seen = now + 1
  return (
    <g>
      <rect x={340 + now * 200 - 74} y={378} width={148} height={156} rx={14} fill="none" stroke="#d9930d" strokeWidth={5} />
      <YesNo x={340} step={200} y={366} gap={46} r={18} rows={[
        { name: w.door, values: NIGHTS.map((n) => n.door), seen },
        { name: `AND ${w.night}`, values: NIGHTS.map((n) => n.closed), seen },
        { name: w.ring, values: NIGHTS.map((n) => n.door && n.closed), seen: seen === 1 ? 1 : seen, strong: true },
      ]} />
    </g>
  )
}

/** Four gates on a chip. A yellow wire carries a 1. */
function Circuit({ time }: { time: number }) {
  const [a, b] = SUMS[sumAt(time)]!
  const { or, and, not, one, two } = adder(a, b)
  const base = sumAt(time) === 3 ? at('use3') + 2.6 : at('use3') + 0.3
  const step = (i: number) => ramp(time, base + i * 0.4, 0.3)
  const wire = (d: string, on: boolean, i: number) => (
    <g key={d}>
      <path d={d} stroke="#0f3a2e" strokeWidth={13} strokeLinejoin="round" fill="none" />
      <path d={d} stroke={on && step(i) > 0.5 ? '#ffd66b' : '#6d8f84'} strokeWidth={7} strokeLinejoin="round" fill="none" />
    </g>
  )
  const box = (x: number, y: number, name: string, on: boolean, i: number, tone: string) => (
    <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
      <rect x={-58} y={-34} width={116} height={68} rx={12} fill={tone} stroke={on && step(i) > 0.5 ? '#ffd66b' : '#c9d7d2'} strokeWidth={5} />
      <text y={12} fontSize={33} fontWeight={750} textAnchor="middle" fill="#fff">{name}</text>
    </g>
  )
  const pin = (x: number, y: number, on: boolean, i: number, size = 30) => (
    <g key={`p${x}${y}`} transform={`translate(${x} ${y})`} opacity={i ? step(i) : 1}>
      <circle r={size} fill={on ? '#ffe27a' : '#c9d3d6'} stroke={on ? '#d9930d' : '#71808a'} strokeWidth={5} />
      <text y={size * 0.42} fontSize={size * 1.25} fontWeight={750} textAnchor="middle" fill={color.ink}>{on ? 1 : 0}</text>
    </g>
  )
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#1f6b55" />
      {[[40, 30], [920, 30], [40, 338], [920, 338]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={11} fill="#d9a916" />)}
      {wire('M116 110H270', a, 1)}
      {wire('M116 250H200V140H270', b, 1)}
      {wire('M160 110V230H270', a, 1)}
      {wire('M200 250H270', b, 1)}
      <circle cx={160} cy={110} r={8} fill="#ffd66b" /><circle cx={200} cy={250} r={8} fill={b ? '#ffd66b' : '#6d8f84'} />
      {wire('M386 125H620', or, 2)}
      {wire('M386 240H440', and, 2)}
      {wire('M410 240V318H850', and, 2)}
      {wire('M540 240H570V155H620', not, 3)}
      {wire('M736 140H850', one, 4)}
      {box(328, 125, 'OR', or, 2, '#3f66ad')}
      {box(328, 240, 'AND', and, 2, '#174a3c')}
      {box(490, 240, 'NOT', not, 3, '#8a5aa8')}
      {box(678, 140, 'AND', one, 4, '#174a3c')}
      {pin(86, 110, a, 0)}
      {pin(86, 250, b, 0)}
      {pin(872, 140, one, 5, 34)}
      {pin(872, 318, two, 5, 34)}
      <text x={86} y={191} fontSize={44} fontWeight={750} textAnchor="middle" fill="#fff">+</text>
    </g>
  )
}

/** All four sums, from the same gates: 1 + 1 is 10, two lamps for the number 2. */
function Sums({ time }: { time: number }) {
  const now = sumAt(time)
  return (
    <g>
      {SUMS.map(([a, b], i) => {
        const { one, two } = adder(a, b)
        const x = 128 + i * 235
        const seen = i === 2 ? ramp(time, at('use3') + 2) : i === 3 ? ramp(time, at('use3') + 4.6) : 1
        const digit = (value: boolean, dx: number) => (
          <g transform={`translate(${x + dx} 488)`}>
            <rect x={-22} y={-24} width={44} height={48} rx={7} fill={value ? '#ffe27a' : '#dbe3e1'} stroke={value ? '#d9930d' : '#a9bab5'} strokeWidth={3} />
            <text y={11} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{value ? 1 : 0}</text>
          </g>
        )
        return (
          <g key={i} opacity={i === now ? 1 : 0.45}>
            <rect x={x - 108} y={384} width={216} height={142} rx={12} fill={i === now ? '#fff2c4' : color.track} stroke={i === now ? '#d9930d' : 'none'} strokeWidth={4} />
            <text x={x} y={432} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>{a ? 1 : 0} + {b ? 1 : 0}</text>
            <g opacity={seen}>
              {digit(two, -62)}{digit(one, -12)}
              <text x={x + 56} y={501} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.leaf}>= {(two ? 2 : 0) + (one ? 1 : 0)}</text>
            </g>
          </g>
        )
      })}
    </g>
  )
}

function Cup({ x, y, tone, tea = false, size = 1 }: { x: number; y: number; tone: string; tea?: boolean; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cy={-2} rx={34} ry={7} fill="#c9d7d2" />
      <path d="M20-34Q38-36 34-22Q32-12 16-14" stroke="#fff" strokeWidth={7} fill="none" />
      <path d="M-24-40H24Q24-6 8-4H-8Q-24-6-24-40Z" fill="#fffdf6" stroke="#c9d7d2" strokeWidth={2} />
      <ellipse cy={-40} rx={24} ry={7} fill={tone} stroke="#fffdf6" strokeWidth={3} />
      {tea && <path d="M10-40Q14-20 16-24" stroke={color.ink} strokeWidth={2.5} fill="none" />}
      {tea && <rect x={9} y={-26} width={14} height={14} rx={2} fill={color.leaf} />}
    </g>
  )
}
const TEA = '#d98a2b'
const COFFEE = '#4a2a18'

function Drinks({ time, w }: Part) {
  return (
    <g>
      <PlainWall tint="#f3cdb8" />
      <Person x={230} y={362} look={WAITER} time={time} arms="point" mood={0.8} />
      <Person x={742} y={362} look={2} time={time} facing={-1} mood={time > at('talk') + 3 ? 0.9 : 0.4} />
      <path d="M480 262V352M430 354H530" stroke={color.woodDark} strokeWidth={14} strokeLinecap="round" />
      <rect x={356} y={248} width={248} height={16} rx={7} fill={color.wood} />
      <Cup x={420} y={248} tone={TEA} tea size={1.4} />
      <Cup x={536} y={248} tone={COFFEE} size={1.4} />
      <Bubble x={232} y={184} shift={30} size={27} text={w.ask} opacity={ramp(time, at('talk') + 0.2)} />
      <Bubble x={742} y={184} size={27} text={`${w.tea}!`} opacity={ramp(time, at('talk') + 2)} />
    </g>
  )
}

const CUPS = [[false, false], [true, false], [false, true], [true, true]] as const
/** People and programs do not mean the same thing. The last column shows it. */
function Talk({ time, w }: Part) {
  const start = at('talk')
  const last = ramp(time, start + 4.6)
  return (
    <g>
      <rect x={260 + 3 * 180 - 74} y={378} width={148} height={156} rx={14} fill="#fff2c4" stroke="#d9930d" strokeWidth={5} opacity={last} />
      <YesNo x={260} step={180} y={398} gap={52} r={20}
        head={(i, x) => (
          <g>
            {CUPS[i]![0] && <Cup x={x - (CUPS[i]![1] ? 32 : 0)} y={18} tone={TEA} tea size={0.75} />}
            {CUPS[i]![1] && <Cup x={x + (CUPS[i]![0] ? 32 : 0)} y={18} tone={COFFEE} size={0.75} />}
            {!CUPS[i]![0] && !CUPS[i]![1] && <path d={`M${x - 16} 2H${x + 16}`} stroke={color.muted} strokeWidth={7} strokeLinecap="round" />}
          </g>
        )}
        rows={[
          { name: w.talk, values: CUPS.map(([a, b]) => a !== b), seen: clamp((time - start - 2) / 0.3, 0, 4) },
          { name: w.program, values: CUPS.map(([a, b]) => a || b), seen: clamp((time - start - 3.8) / 0.25, 0, 4) },
        ]} />
    </g>
  )
}
