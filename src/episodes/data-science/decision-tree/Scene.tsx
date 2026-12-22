import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, follow, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead, HamPizza } from '../../../shop/Lessons'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Robot } from '../../../shop/Robot'
import { Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { favorite, type Guest, orders, type PizzaName, type Question, sides, wrong, wrongAfter } from './orders'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

/** Topping, color and letter of each pizza. */
const KIND: Record<PizzaName, { order: number; tone: string }> = {
  Margherita: { order: 1, tone: color.leaf },
  Diavola: { order: 0, tone: color.sauce },
  Prosciutto: { order: 2, tone: '#8a5aa8' },
}
const GUEST = 4

const Pie = ({ name, ...rest }: { name: PizzaName; x: number; y: number; size: number; steam?: number }) =>
  name === 'Prosciutto' ? <HamPizza {...rest} /> : <Pizza {...rest} order={KIND[name].order} baked={1} />
const BARK = '#8a5a34'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)

  return (
    <>
      <PlainWall tint={time >= at('machine') && time < at('explain') ? '#b9cfd6' : '#e6cfa0'} />
      {time < at('past') ? <AtTheTable {...part} />
        : time < at('name') ? <OldOrders {...part} />
        : time >= at('machine') && time < at('explain') ? <Trying {...part} />
        : time >= at('deep') && time < at('forest') ? <Deep {...part} />
        : time >= at('forest') && time < at('recap') ? <Forest {...part} />
        : <BigTree {...part} />}
      <Plate x={150} y={40} size={30} text="Decision tree" opacity={show('name', 'machine') + show('recap')} />
      <Plate x={150} y={40} size={30} text="Overfitting" fill={color.sauce} opacity={show('deep', 'forest') * ramp(time, at('deep') + 6)} />
      <Plate x={480} y={34} size={30} text="Random forest" opacity={show('forest', 'recap') * ramp(time, at('forest') + 4)} />

      <Board>
        {time < at('past') ? <SmallTree {...part} />
          : time < at('compare') ? <Letters {...part} />
          : time < at('name') ? <Compare {...part} />
          : time < at('machine') ? <Legend {...part} />
          : time < at('explain') ? <SmallTree {...part} />
          : time < at('deep') ? <Because {...part} />
          : time < at('forest') ? <OnlyOne {...part} />
          : time < at('recap') ? <Votes {...part} />
          : <Because {...part} />}
      </Board>
      <Cut time={time} at={['past', 'name', 'machine', 'explain', 'deep', 'forest', 'recap'].map(at)} />
    </>
  )
}

const NAMES = ['Margherita', 'Diavola', 'Prosciutto'] as const

/** The waiter asks, and pizzas that do not fit fade away. */
function AtTheTable({ time, w }: Part) {
  const [meat, hot] = [at('meat'), at('hot')]
  const yesMeat = ramp(time, hot + 0.3, 0.4)
  const yesHot = ramp(time, hot + 4.4, 0.4)
  const served = ramp(time, hot + 5.4, 1)
  const gone = { Margherita: yesMeat, Prosciutto: yesHot, Diavola: 0 }
  const ask = (from: number, to: number) => ramp(time, from, 0.4) * (1 - ramp(time, to, 0.3))
  return (
    <g>
      <rect x={264} y={184} width={432} height={14} rx={4} fill={color.woodDark} />
      <rect x={264} y={184} width={432} height={5} rx={2} fill={color.wood} />
      {NAMES.map((name, i) => {
        const x = 336 + i * 144
        const go = name === 'Diavola' ? served : 0
        const suggest = name === 'Margherita' && time > meat + 4 && time < hot
        const bob = time < meat ? Math.max(0, Math.sin(time * 3 - i * 1.4)) * 10 : suggest ? Math.abs(Math.sin(time * 4)) * 8 : 0
        return (
          <g key={name}>
            <g opacity={1 - gone[name] * 0.75}>
              <Pie x={mix(x, 812, ease(go))} y={mix(162 - bob, 298, ease(go)) - Math.sin(go * Math.PI) * 60} name={name} size={52} steam={gone[name] < 0.5 && go === 0 ? time + i : undefined} />
              <text x={x} y={230} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
            </g>
            <Mark x={x + 44} y={128} ok={false} r={20} opacity={gone[name]} />
          </g>
        )
      })}
      <Person x={150} y={364} look={WAITER} time={time} mood={0.7} arms={time < meat ? 'down' : served > 0 ? 'point' : 'down'} />
      <Person x={812} y={364} look={GUEST} time={time} facing={-1} mood={served > 0.6 ? 1 : time < meat ? -0.3 : 0.4} arms={served > 0.9 ? 'hold' : 'down'} />
      <Bubble x={812} y={186} text={w.hmm} opacity={ask(0.8, meat - 0.4)} />
      <Bubble x={150} y={186} text={w.askMeat} opacity={ask(meat + 1, hot + 1.4)} />
      <Bubble x={812} y={186} text={w.yesSay} opacity={ask(hot + 0.2, hot + 1.8)} />
      <Bubble x={150} y={186} text={w.askHot} opacity={ask(hot + 2.2, hot + 6)} />
      <Bubble x={812} y={186} text={w.yesSay} opacity={ask(hot + 4.2, hot + 6.8)} />
    </g>
  )
}

interface Spots { root: Spot; hot: Spot; m: Spot; d: Spot; p: Spot }
type Spot = readonly [number, number]
const SMALL: Spots = { root: [560, 402], hot: [330, 458], m: [800, 458], d: [112, 514], p: [548, 514] }
const HALF = 112

/** The tree on the board grows while the waiter asks, and the guest walks down. */
function SmallTree({ time, w }: Part) {
  const [meat, hot, machine] = [at('meat'), at('hot'), at('machine')]
  const again = time >= machine
  const [t1, t2, t3] = again ? [machine + 4.2, machine + 6, machine + 6.8] : [meat + 0.8, hot + 2, hot + 2.8]
  const one = ramp(time, t1)
  const branches = ramp(time, again ? t1 + 0.6 : meat + 2.6)
  const two = ramp(time, t2)
  const leaves = ramp(time, t3)
  const S = SMALL
  const [yes1, yes2] = again ? [0, 0] : [ramp(time, hot + 0.8, 0.9), ramp(time, hot + 5, 0.9)]
  const walk = yes1 + yes2
  const gx = follow([[0, 262], [0.4, S.hot[0]], [1, S.hot[0]], [1.6, S.d[0]], [1.9, S.d[0]], [2, S.d[0] + 118]], walk)
  const gy = follow([[0, S.root[1] + 4], [0.4, S.root[1]], [1, S.hot[1]], [1.6, S.hot[1]], [1.9, S.d[1]], [2, S.d[1]]], walk)
  /** From the side of a question to the top of the next box. The answer is written above the line. */
  const edge = (from: Spot, to: Spot, o: number, text: string, lit: number) => {
    const side = to[0] < from[0] ? -1 : 1
    const d = `M${from[0] + side * HALF} ${from[1]}H${to[0]}V${to[1] - 20}`
    return (
      <g opacity={o} fill="none" strokeLinejoin="round">
        <path d={d} stroke={color.muted} strokeWidth={5} />
        {lit > 0 && <path d={d} stroke={color.sauce} strokeWidth={8} opacity={lit} />}
        <text x={(from[0] + side * HALF + to[0]) / 2} y={from[1] - 8} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
      </g>
    )
  }
  if (!again && time < meat) {
    return (
      <g>
        <GuestHead x={300} y={452} look={GUEST} r={42} />
        <Arrow from={[372, 452]} to={[476, 452]} width={7} grow={ramp(time, 1.4)} />
        <Node x={620} y={452} width={240} height={86} size={52} text="?" dashed stroke={color.muted} fill="#fff" opacity={ramp(time, 2)} />
      </g>
    )
  }
  if (again && time < t1) return <Tried time={time} />
  return (
    <g>
      {edge(S.root, S.hot, branches, w.yes, yes1)}
      {edge(S.root, S.m, branches, w.no, 0)}
      {edge(S.hot, S.d, leaves, w.yes, yes2)}
      {edge(S.hot, S.p, leaves, w.no, 0)}
      {!again && <GuestHead x={gx} y={gy} look={GUEST} r={20} tone={color.cheese} opacity={one} />}
      <Node x={S.root[0]} y={S.root[1]} width={HALF * 2} height={42} size={25} text={w.meat} fill={color.ink} ink="#fff" opacity={one} />
      <Leaf at={S.m} name="Margherita" opacity={branches} />
      <Node x={S.hot[0]} y={S.hot[1]} width={HALF * 2} height={42} size={25} text={two > 0 ? w.hot : '?'} fill={two > 0 ? color.ink : '#fff'} ink={two > 0 ? '#fff' : color.ink} dashed={two === 0} stroke={two > 0 ? 'none' : color.muted} opacity={branches} />
      <Leaf at={S.d} name="Diavola" opacity={leaves} />
      <Leaf at={S.p} name="Prosciutto" opacity={leaves} />
    </g>
  )
}

/** The question that the computer tries right now, and who would get a wrong pizza. */
const turnOf = (time: number) => Math.floor((time - at('machine') - 0.6) / 0.9)
function Tried({ time }: { time: number }) {
  const turn = turnOf(time)
  const question = turn < 0 ? undefined : QUESTIONS[Math.min(turn, 2)]!
  const [yes, no] = question ? sides(orders, question) : [orders, []]
  return (
    <g>
      {[...yes, ...no].map((guest, i) => {
        const group = question && !guest[question] ? no : yes
        const x = 58 + i * 74 + (question && i >= yes.length ? 30 : 0)
        return <Old key={i} x={x} y={440} guest={guest} bad={question && guest.pizza !== favorite(group) ? 1 : 0} />
      })}
      {question && <path d={`M${58 + yes.length * 74 - 22} 396V508`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />}
    </g>
  )
}

const Leaf = ({ at: [x, y], name, opacity }: { at: Spot; name: PizzaName; opacity: number }) => (
  <Node x={x} y={y} width={186} height={42} size={25} text={name} fill={KIND[name].tone} ink="#fff" opacity={opacity} />
)

/** A guest with the pizza they liked. The letter makes it readable without color. */
function Old({ x, y, guest, bad = 0, size = 1 }: { x: number; y: number; guest: Guest; bad?: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <GuestHead x={0} y={0} look={guest.look} r={24} hat={guest.hat} />
      <rect x={-16} y={27} width={32} height={29} rx={6} fill={KIND[guest.pizza].tone} />
      <text y={49} fontSize={22} fontWeight={750} textAnchor="middle" fill="#fff">{guest.pizza[0]}</text>
      <Mark x={24} y={-18} ok={false} r={14} opacity={bad} />
    </g>
  )
}

const HAT_FROM = at('compare') + 3.4
const MEAT_FROM = at('compare') + 6

/** Twelve old orders in one group, then in two, for two different questions. */
function OldOrders({ time, w }: Part) {
  const [past, compare] = [at('past'), at('compare')]
  const question: Question | undefined = time >= MEAT_FROM ? 'meat' : time >= HAT_FROM ? 'hat' : undefined
  const place = (guest: Guest, q?: Question): Spot => {
    if (!q) {
      const i = orders.indexOf(guest)
      return [250 + (i % 6) * 92, 108 + Math.floor(i / 6) * 120]
    }
    const [yes, no] = sides(orders, q)
    const left = guest[q]
    const i = (left ? yes : no).indexOf(guest)
    return [(left ? 112 : 614) + (i % 3) * 116, 130 + Math.floor(i / 3) * 108]
  }
  const go = question === 'meat' ? ramp(time, MEAT_FROM, 0.9) : question === 'hat' ? ramp(time, HAT_FROM, 0.9) : 0
  const from = question === 'meat' ? 'hat' : undefined
  const groups = question ? sides(orders, question) : [orders]
  const judged = question ? ramp(time, (question === 'meat' ? MEAT_FROM : HAT_FROM) + 1, 0.4) : ramp(time, compare + 1.2, 0.5)
  const box = (x: number, width: number, text: string, group: readonly Guest[], o: number) => (
    <g opacity={o}>
      <rect x={x} y={78} width={width} height={256} rx={14} fill="#fffaf0" opacity={0.75} />
      <Plate x={x + 60} y={56} size={24} text={text} fill={color.ink} />
      <Plate x={x + width - 104} y={56} size={23} text={favorite(group)} fill={KIND[favorite(group)].tone} />
    </g>
  )
  return (
    <g>
      {!question && <rect x={176} y={60} width={608} height={256} rx={14} fill="#fffaf0" opacity={0.75} />}
      {!question && <Plate x={480} y={36} size={27} text={time < compare + 0.6 ? w.orders : `${w.all}: ${favorite(orders)}`} fill={time < compare + 0.6 ? color.ink : KIND.Margherita.tone} />}
      {question && box(48, 372, w.yes, groups[0]!, go)}
      {question && box(548, 372, w.no, groups[1]!, go)}
      {orders.map((guest, i) => {
        const [ax, ay] = place(guest, from)
        const [bx, by] = question ? place(guest, question) : [ax, ay]
        const o = ramp(time, past + 0.3 + i * 0.16, 0.3)
        const group = question ? groups[guest[question] ? 0 : 1]! : orders
        const lit = time < compare && Math.floor((time - past - 2.6) / 0.33) === i
        return o > 0 && <Old key={i} x={mix(ax, bx, go)} y={mix(ay, by, go) - Math.sin(go * Math.PI) * 24 - (lit ? 8 : 0)} guest={guest} size={(question ? 1 : mix(1.16, 1.16, go)) * (0.7 + o * 0.3)} bad={guest.pizza !== favorite(group) ? judged : 0} />
      })}
    </g>
  )
}

/** Which letter is which pizza, and how many of each. */
function Letters({ time }: Part) {
  const s = at('past')
  const seen = clamp(Math.floor((time - s - 2.6) / 0.33) + 1, 0, 12)
  return (
    <g>
      {NAMES.map((name, i) => {
        const x = 170 + i * 310
        const count = orders.slice(0, seen).filter((g) => g.pizza === name).length
        return (
          <g key={name}>
            <rect x={x - 142} y={396} width={284} height={118} rx={10} fill={color.track} />
            <rect x={x - 124} y={414} width={42} height={40} rx={8} fill={KIND[name].tone} />
            <text x={x - 103} y={443} fontSize={28} fontWeight={750} textAnchor="middle" fill="#fff">{name[0]}</text>
            <text x={x - 70} y={443} fontSize={27} fontWeight={650} fill={color.ink}>{name}</text>
            <Pie name={name} x={x - 76} y={486} size={30} />
            <text x={x + 112} y={499} fontSize={42} fontWeight={750} textAnchor="end" fill={color.ink}>{count}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Wrong pizzas: without a question, with a useless one and with a good one. */
function Compare({ time, w }: Part) {
  const s = at('compare')
  const rows = [
    [w.before, wrong(orders), s + 1.2],
    [w.hat, wrongAfter(orders, 'hat'), HAT_FROM + 1],
    [w.meat, wrongAfter(orders, 'meat'), MEAT_FROM + 1],
  ] as const
  return (
    <g>
      <text x={924} y={391} fontSize={20} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.wrong}</text>
      {rows.map(([text, count, start], r) => {
        const y = 420 + r * 45
        const o = ramp(time, start - 0.8, 0.4)
        return (
          <g key={r} opacity={o}>
            {r === 2 && <rect x={16} y={y - 21} width={776} height={42} rx={8} fill="#dff1e7" opacity={ramp(time, start + 0.6)} />}
            <RowLabel y={y + 9}>{text}</RowLabel>
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i}>
                <rect x={264 + i * 43} y={y - 17} width={36} height={34} rx={6} fill={color.track} stroke={r === 2 ? '#c2ddcf' : 'none'} />
                {i < count && <Mark x={282 + i * 43} y={y} ok={false} r={14} opacity={ramp(time, start + i * 0.08, 0.2)} />}
              </g>
            ))}
            <text x={872} y={y + 12} fontSize={33} fontWeight={750} textAnchor="end" fill={r === 2 ? color.leaf : color.sauce} opacity={ramp(time, start + 0.4)}>{count}</text>
          </g>
        )
      })}
    </g>
  )
}

const BIG: Spots = { root: [480, 74], hot: [292, 180], m: [724, 180], d: [150, 292], p: [434, 292] }
const bend = (from: Spot, to: Spot) => `M${from[0]} ${from[1]}C${from[0]} ${mix(from[1], to[1], 0.6)} ${to[0]} ${mix(from[1], to[1], 0.4)} ${to[0]} ${to[1]}`
const along = (from: Spot, to: Spot, t: number): Spot => {
  const u = 1 - t
  const y = [from[1], mix(from[1], to[1], 0.6), mix(from[1], to[1], 0.4), to[1]] as const
  return [
    u ** 3 * from[0] + 3 * u * u * t * from[0] + 3 * u * t * t * to[0] + t ** 3 * to[0],
    u ** 3 * y[0] + 3 * u * u * t * y[1] + 3 * u * t * t * y[2] + t ** 3 * y[3],
  ]
}
const leafy = [[-40, -12], [-18, 14], [14, -16], [36, 10], [-30, 4], [24, -4]] as const

/** A tree of wood that grows downwards, with pizzas for fruit. */
function BigTree({ time, w }: Part) {
  const explain = time >= at('explain') && time < at('deep')
  const s = time >= at('recap') ? at('recap') : explain ? at('explain') : at('name')
  const S = BIG
  const single = explain || time >= at('recap')
  const lit1 = single ? ramp(time, s + (explain ? 2.4 : 1.4), 0.7) : 0
  const lit2 = single ? ramp(time, s + (explain ? 3.9 : 3.4), 0.7) : 0
  const edges = [[S.root, S.hot, w.yes, lit1], [S.root, S.m, w.no, 0], [S.hot, S.d, w.yes, lit2], [S.hot, S.p, w.no, 0]] as const
  const path = (guest: Guest): Spot[] => (!guest.meat ? [S.root, S.m] : [S.root, S.hot, guest.hot ? S.d : S.p])
  const step = lit1 + lit2
  const only = single ? (step <= 1 ? along(S.root, S.hot, step) : along(S.hot, S.d, step - 1)) : undefined
  return (
    <g>
      {edges.map(([from, to, , lit], i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={bend(from, to)} stroke={BARK} strokeWidth={i < 2 ? 22 : 15} />
          <path d={bend(from, to)} stroke="#b07a4a" strokeWidth={i < 2 ? 7 : 5} />
          {lit > 0 && <path d={bend(from, to)} stroke={color.cheese} strokeWidth={11} pathLength={1} strokeDasharray={`${lit} 1`} />}
        </g>
      ))}
      {[S.m, S.d, S.p].map(([x, y], i) => leafy.map(([dx, dy], k) => (
        <path key={`${i}${k}`} d="M-17 0Q0-15 17 0Q0 15-17 0Z" fill={k % 2 ? '#4f9a5f' : '#3a8450'} transform={`translate(${x + dx * 1.9} ${y - 6 + dy * 1.4}) rotate(${k * 53 + Math.sin(time * 1.6 + k + i) * 7})`} />
      )))}
      {NAMES.map((name) => {
        const [x, y] = { Margherita: S.m, Diavola: S.d, Prosciutto: S.p }[name]
        const win = name === 'Diavola' ? ramp(time, s + (explain ? 4.8 : 4.4)) * (single ? 1 : 0) : 0
        return (
          <g key={name}>
            <Pie name={name} x={x} y={y} size={46 + win * 8} steam={win > 0.5 ? time : undefined} />
            <Plate x={x} y={y + 44} size={23} text={name} fill={KIND[name].tone} />
          </g>
        )
      })}
      {!single && orders.map((guest, i) => {
        const t = (time - s - 1.6 - i * 0.42) / 1
        if (t < 0) return <GuestHead key={i} x={646 + (i % 6) * 48} y={32 + Math.floor(i / 6) * 50} look={guest.look} r={18} hat={guest.hat} />
        const stops = path(guest)
        const leg = Math.min(Math.floor(t), stops.length - 2)
        const u = ease(clamp(t - leg))
        if (t > stops.length - 1 + 0.2) return null
        const [x, y] = along(stops[leg]!, stops[leg + 1]!, u)
        return <GuestHead key={i} x={x} y={y - 6} look={guest.look} r={20} hat={guest.hat} tone={color.cheese} />
      })}
      <Node x={S.root[0]} y={S.root[1]} width={250} height={50} size={27} text={w.meat} fill="#fffaf0" stroke={BARK} />
      <Node x={S.hot[0]} y={S.hot[1]} width={250} height={50} size={27} text={w.hot} fill="#fffaf0" stroke={BARK} />
      {edges.map(([from, to, text], i) => {
        const [x, y] = along(from, to, 0.5)
        return <Plate key={i} x={x} y={y + 1} size={21} text={text} fill={color.ink} />
      })}
      {only && <GuestHead x={only[0] - (step < 1 ? 146 : mix(146, 74, step - 1))} y={only[1] - 6 * step} look={GUEST} r={25} tone={color.cheese} />}
    </g>
  )
}

function Legend({ time, w }: Part) {
  const s = at('name')
  return (
    <g fontWeight={700} fontSize={28} textAnchor="middle" fill={color.ink}>
      <Node x={170} y={434} width={210} height={62} size={40} text="?" fill="#fffaf0" stroke={BARK} />
      <text x={170} y={508}>{w.question}</text>
      <g opacity={ramp(time, s + 2.6)}>
        <Arrow from={[300, 434]} to={[374, 434]} width={6} stroke={color.muted} />
        <path d="M412 420Q480 420 548 450" stroke={BARK} strokeWidth={20} strokeLinecap="round" fill="none" />
        <Plate x={480} y={428} size={24} text={`${w.yes} / ${w.no}`} />
        <text x={480} y={508}>{w.answer}</text>
      </g>
      <g opacity={ramp(time, s + 4.6)}>
        <Arrow from={[586, 434]} to={[660, 434]} width={6} stroke={color.muted} />
        <Pizza x={790} y={434} size={56} order={0} baked={1} />
        <text x={790} y={508}>{w.pizza}</text>
      </g>
    </g>
  )
}

const QUESTIONS: Question[] = ['hat', 'hot', 'meat']

/** The computer tries each question on the old orders and keeps the best one. */
function Trying({ time, w }: Part) {
  const s = at('machine')
  const turn = turnOf(time)
  const chosen = ramp(time, s + 3.6)
  return (
    <g>
      <rect x={222} y={330} width={500} height={38} fill="url(#front)" />
      <rect x={210} y={320} width={524} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={472} y={322} width={450} height={222}>
        {QUESTIONS.map((q, i) => {
          const y = 12 + i * 68
          const tried = turn > i ? 1 : 0
          const best = q === 'meat'
          return (
            <g key={q}>
              <rect x={14} y={y} width={422} height={60} rx={8} fill={best && chosen > 0 ? '#dff1e7' : turn === i ? '#fff0bf' : color.track} stroke={best && chosen > 0 ? color.leaf : 'none'} strokeWidth={4} />
              <text x={32} y={y + 39} fontSize={26} fontWeight={700} fill={color.ink}>{w[q]}</text>
              {turn === i && <circle cx={376} cy={y + 30} r={13} fill="none" stroke={color.ink} strokeWidth={5} strokeDasharray="56 26" transform={`rotate(${time * 420} 376 ${y + 30})`} />}
              {tried > 0 && <text x={best && chosen > 0 ? 376 : 420} y={y + 39} fontSize={25} fontWeight={700} textAnchor="end" fill={best ? color.leaf : color.sauce}>{fill(w.tries, { n: wrongAfter(orders, q) })}</text>}
              {best && <Mark x={408} y={y + 30} ok r={17} opacity={chosen} />}
            </g>
          )
        })}
      </Monitor>
      <Robot x={846} y={362} time={time} look={-0.9} mood={0.9} arms={chosen > 0.5 ? 'point' : 'work'} size={1.12} />
      {orders.slice(0, 6).map((guest, i) => <Old key={i} x={58 + (i % 2) * 90} y={62 + Math.floor(i / 2) * 104} guest={guest} />)}
    </g>
  )
}

/** The reasons, one after the other. */
function Because({ time, w }: Part) {
  const recap = time >= at('recap')
  const s = recap ? at('recap') : at('explain')
  const t = recap ? [1.4, 3.4, 4.4] : [2.4, 3.9, 4.8]
  const steps = [w.meat, w.hot]
  return (
    <g>
      {steps.map((text, i) => (
        <g key={i} opacity={ramp(time, s + t[i]!)}>
          <Node x={158 + i * 316} y={428} width={248} height={62} size={27} text={text} fill={color.ink} ink="#fff" />
          <Plate x={158 + i * 316} y={492} size={26} text={w.yes} fill={color.cheese} ink={color.ink} />
          <Arrow from={[290 + i * 316, 428]} to={[340 + i * 316, 428]} width={6} />
        </g>
      ))}
      <Node x={788} y={428} width={240} height={62} size={31} text="Diavola" fill={color.sauce} ink="#fff" opacity={ramp(time, s + t[2]!)} />
      <Mark x={788} y={492} ok r={22} opacity={ramp(time, s + t[2]! + 0.6)} />
    </g>
  )
}

/** Too many questions, until only one guest is left. */
function Deep({ time, w }: Part) {
  const s = at('deep')
  const list = [w.meat, w.hot, w.hat, w.shoes, w.day]
  return (
    <g>
      {list.map((text, i) => {
        const [x, y] = [164 + i * 124, 116 + i * 46]
        const o = ramp(time, s + 0.5 + i * 1, 0.5)
        return (
          <g key={i} opacity={o}>
            <path d={`M${x + 60} ${y}Q${x + 124} ${y + 2} ${x + 124} ${y + 46}`} stroke={BARK} strokeWidth={14 - i * 1.6} fill="none" strokeLinecap="round" />
            <path d={`M${x - 60} ${y}Q${x - 96} ${y + 4} ${x - 104} ${y + 34}`} stroke={BARK} strokeWidth={9 - i} fill="none" strokeLinecap="round" />
            {[0, 1, 2].map((k) => <path key={k} d="M-11 0Q0-10 11 0Q0 10-11 0Z" fill="#4f9a5f" transform={`translate(${x - 104 + (k - 1) * 13} ${y + 36 + (k % 2) * 8}) rotate(${k * 60 + Math.sin(time * 2 + k) * 8})`} />)}
            <Node x={x} y={y} width={218} height={42} size={24} text={text} fill="#fffaf0" stroke={i > 1 ? color.sauce : BARK} />
          </g>
        )
      })}
      <g opacity={ramp(time, s + 5.4)}>
        <Person x={850} y={362} look={6} time={time} mood={0.2} facing={-1} />
        <path d="M824 200V178Q826 160 850 160T876 178V200Z" fill="#3a3340" />
        <rect x={812} y={196} width={76} height={11} rx={5} fill="#3a3340" />
        <rect x={824} y={186} width={52} height={9} fill={color.sauce} />
        <path d="M828 354h22v8h-24ZM852 354h20l4 8h-24Z" fill="#4b6cb0" />
        <Plate x={832} y={116} size={24} text={w.one} fill={color.cheese} ink={color.ink} />
      </g>
    </g>
  )
}

/** How many of the old guests are left after each question. */
const LEFT = [orders.length, ...(['meat', 'hot', 'hat'] as const).map((_, i, all) => orders.filter((g) => all.slice(0, i + 1).every((q) => g[q])).length), 1, 1]

function OnlyOne({ time, w }: Part) {
  const s = at('deep')
  if (time < s + 5.8) {
    return (
      <g opacity={1 - ramp(time, s + 5.4, 0.4)}>
        {LEFT.map((count, i) => (
          <g key={i} opacity={ramp(time, s + 0.2 + i, 0.4)}>
            {i > 0 && <Arrow from={[98 + (i - 1) * 156, 452]} to={[166 + (i - 1) * 156, 452]} width={6} stroke={color.muted} />}
            <GuestHead x={56 + i * 156} y={424} look={i} r={24} />
            <text x={56 + i * 156} y={496} fontSize={40} fontWeight={750} textAnchor="middle" fill={count === 1 ? color.sauce : color.ink}>{count}</text>
          </g>
        ))}
      </g>
    )
  }
  return (
    <g>
      {[w.old, w.fresh].map((text, i) => {
        const x = 250 + i * 460
        return (
          <g key={i} opacity={ramp(time, s + 5.8 + i * 0.8, 0.4)}>
            <rect x={x - 210} y={396} width={420} height={118} rx={10} fill={i ? '#ffe9e3' : '#dff1e7'} />
            <text x={x - 186} y={466} fontSize={31} fontWeight={700} fill={color.ink}>{text}</text>
            <Mark x={x + 152} y={455} ok={!i} r={32} opacity={ramp(time, s + 6.2 + i * 0.8)} />
          </g>
        )
      })}
    </g>
  )
}

const BALLOTS: PizzaName[] = ['Diavola', 'Prosciutto', 'Diavola', 'Margherita', 'Diavola']

/** Five trees, each a little different. Every tree has one vote. */
function Forest({ time }: Part) {
  const s = at('forest')
  return (
    <g>
      <rect y={338} width={960} height={30} fill="#7fae6b" />
      {BALLOTS.map((name, i) => {
        const x = 104 + i * 188
        const grown = ramp(time, s + 0.2 + i * 0.35, 0.9)
        const vote = ramp(time, s + 2.6 + i * 0.4, 0.5)
        const height = 210 + ((i * 37) % 50)
        const sway = Math.sin(time * 1.4 + i) * 1.5
        return (
          <g key={i} transform={`translate(${x} 350) scale(${0.2 + grown * 0.8}) rotate(${sway})`} opacity={grown}>
            <ellipse rx={56} ry={9} fill="url(#ground)" />
            <path d={`M-13 0Q-7 ${-height * 0.3} -9 ${-height * 0.55}H9Q7 ${-height * 0.3} 13 0Z`} fill={BARK} />
            {[[-38, -0.52], [38, -0.55], [0, -0.62], [-26, -0.78], [28, -0.8], [0, -0.92]].map(([cx, cy], k) => (
              <circle key={k} cx={cx} cy={cy! * height} r={40 - (k % 3) * 4} fill={['#3a8450', '#4f9a5f', '#5da96b'][(k + i) % 3]} />
            ))}
            <g opacity={vote} transform={`translate(0 ${-height * 0.66})`}>
              <Pie name={name} x={0} y={0} size={40} />
            </g>
            <Plate x={0} y={-34} size={22} text={name} fill={KIND[name].tone} opacity={vote} />
          </g>
        )
      })}
    </g>
  )
}

function Votes({ time }: Part) {
  const s = at('forest')
  return (
    <g>
      {NAMES.map((name, r) => {
        const y = 406 + r * 52
        const votes = BALLOTS.map((b, i) => (b === name ? ramp(time, s + 2.8 + i * 0.4, 0.4) : 0)).filter((v) => v > 0)
        const win = name === 'Diavola' ? ramp(time, s + 5.4) : 0
        return (
          <g key={name}>
            {win > 0 && <rect x={16} y={y - 24} width={900} height={48} rx={9} fill="#fff3cf" opacity={win} />}
            <RowLabel y={y + 9}>{name}</RowLabel>
            {votes.map((v, i) => (
              <g key={i} opacity={v}>
                <rect x={220 + i * 128} y={y - 18} width={118} height={36} rx={7} fill={KIND[name].tone} />
                <path d={`M${267 + i * 128} ${y}l8 8l15-16`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
            <text x={792} y={y + 11} fontSize={30} fontWeight={750} textAnchor="end" fill={color.ink}>{votes.length}</text>
            <Mark x={876} y={y} ok r={18} opacity={win} />
          </g>
        )
      })}
    </g>
  )
}
