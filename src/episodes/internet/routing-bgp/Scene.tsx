import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { MapHouse } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { along, Barrier, Carton, Meadow, NET, RouterBox, StepRow, Way, type Spot } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const START: Spot = [70, 196]
const GOAL: Spot = [886, 206]
const HUB = { A: [246, 126], B: [246, 292], C: [450, 206], D: [662, 104], E: [662, 300] } as const satisfies Record<string, Spot>
type Name = keyof typeof HUB
const NAMES = Object.keys(HUB) as Name[]
const WAYS: [Spot, Spot][] = [[START, HUB.A], [START, HUB.B], [HUB.A, HUB.C], [HUB.B, HUB.C], [HUB.A, HUB.D], [HUB.B, HUB.E], [HUB.C, HUB.D], [HUB.C, HUB.E], [HUB.D, GOAL], [HUB.E, GOAL]]
const NETS = [{ x: 170, y: 206, r: 118, tone: '#9cc4ff', name: 1 }, { x: 452, y: 96, r: 88, tone: '#ffd66b', name: 2 }, { x: 470, y: 276, r: 86, tone: '#f3a6cf', name: 3 }, { x: 790, y: 206, r: 128, tone: '#a9d99f', name: 4 }] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const nets = time >= at('bgp') && time < at('recap')
  return (
    <>
      {nets ? <Networks {...part} /> : <Town {...part} />}
      <Plate x={480} y={42} size={34} text="Router" opacity={show('name', 'bgp')} />
      <Plate x={170} y={42} size={34} text="BGP" opacity={show('bgp', 'money')} />
      <Plate x={480} y={42} size={34} text="Routing" opacity={show('recap')} />
      <Board>
        {time < at('ask') ? <Unknown time={time} />
          : time < at('hop') ? <Table {...part} hub="A" />
          : time < at('broken') ? <Chain time={time} />
          : time < at('name') ? <Table {...part} hub="C" />
          : time < at('bgp') || time >= at('recap') ? <StepRow y={420} steps={['A', 'C', 'D', 'M']} now={time >= at('recap') ? 4 : clamp((time - at('name') - 1.4) / 4) * 4} notes={['hop 1', 'hop 2', 'hop 3', 'hop 4']} />
          : time < at('money') ? <Tell {...part} />
          : time < at('trust') ? <Price {...part} />
          : <Lie {...part} />}
      </Board>
      <Cut time={time} at={[at('bgp'), at('recap')]} />
    </>
  )
}

/** Where the box is now. It waits at every crossing until someone has read the address. */
function boxAt(time: number): Spot {
  const go = (from: string, delay: number, seconds: number) => ease(clamp((time - at(from) - delay) / seconds))
  if (time < at('ask')) return along([START, HUB.A], go('open', 2.4, 1.5) * 0.4)
  if (time < at('table')) return along([START, HUB.A], 0.4 + go('ask', 0.3, 1.4) * 0.6)
  if (time < at('hop')) return along([HUB.A, HUB.C], go('table', 4.2, 1.6))
  if (time < at('broken')) return time < at('hop') + 3.4 ? along([HUB.C, HUB.E], go('hop', 0.8, 1.8)) : along([HUB.E, GOAL], go('hop', 3.6, 1.8))
  if (time < at('name')) return along([HUB.C, HUB.D, GOAL], go('broken', 3.4, 2.4))
  return along([START, HUB.A, HUB.C, HUB.D, GOAL], time >= at('recap') ? go('recap', 0.4, 4) : clamp((time - at('name') - 1.4) / 4))
}

function Town({ time, w }: Part) {
  const routers = time >= at('name')
  const closed = time >= at('broken')
  const [x, y] = boxAt(time)
  const active: Name | undefined = time < at('ask') || routers ? undefined : time < at('hop') ? 'A' : time < at('broken') ? (time < at('hop') + 2.6 ? 'C' : 'E') : 'C'
  return (
    <g>
      <Meadow />
      {WAYS.map(([from, to], i) => <Way key={i} points={[from, to]} width={22} closed={closed && i === 7} />)}
      {closed && <Barrier x={556} y={254} />}
      <MapHouse x={START[0]} y={START[1]} size={1.25} />
      <MapHouse x={GOAL[0]} y={GOAL[1]} size={1.25} letter="M" />
      {NAMES.map((name) => {
        const [hx, hy] = HUB[name]
        return (
          <g key={name}>
            <circle cx={hx} cy={hy} r={39} fill="#6b7a77" stroke="#eef4ec" strokeWidth={5} />
            {active === name && <circle cx={hx} cy={hy} r={45} fill="none" stroke={color.cheese} strokeWidth={7} />}
            {routers ? <RouterBox x={hx} y={hy + 22} size={0.58} time={time} /> : <Person x={hx} y={hy + 30} look={WAITER} time={time} scale={0.46} arms={active === name ? 'point' : 'down'} mood={0.6} />}
            <g transform={`translate(${hx - 40} ${hy - 32})`}><circle r={16} fill={NET} /><text y={8} fontSize={22} fontWeight={800} textAnchor="middle" fill="#fff">{name}</text></g>
          </g>
        )
      })}
      <Carton x={x} y={y + 32} n="M" size={0.95} />
      <Bubble x={HUB.A[0] + 6} y={HUB.A[1] - 44} shift={90} text={w.way} opacity={during(script, time, 'ask', 'table') * ramp(time, at('ask') + 2.4)} />
      <Bubble x={140} y={150} size={30} text="?" opacity={during(script, time, 'open', 'ask') * ramp(time, 3.6)} />
    </g>
  )
}

function Unknown({ time }: { time: number }) {
  return (
    <g>
      <Carton x={130} y={490} size={1.5} n="M" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} opacity={ramp(time, 1.6 + i * 0.5)}>
          <Arrow from={[200 + i * 150, 456]} to={[258 + i * 150, 456]} stroke={color.muted} />
          <Node x={306 + i * 150} y={456} width={76} height={62} size={34} text="?" stroke={color.muted} dashed />
        </g>
      ))}
      <g transform="translate(862 478) scale(1.1)"><MapHouse x={0} y={-20} letter="M" /></g>
    </g>
  )
}

/** The small table of one crossing: which place, which road next. */
function Table({ time, w, hub }: Part & { hub: 'A' | 'C' }) {
  const change = hub === 'C' ? ramp(time, at('broken') + 2.2) : 0
  const rows = hub === 'A' ? [[w.hill, 'D'], [w.harbor, 'C'], [w.old, 'B']] : [[w.hill, 'D'], [w.harbor, change > 0.5 ? 'D' : 'E'], [w.old, 'B']]
  const lit = hub === 'A' ? ramp(time, at('ask') + 1.8) : 1
  return (
    <g>
      <circle cx={92} cy={456} r={46} fill={NET} />
      <text x={92} y={475} fontSize={54} fontWeight={800} textAnchor="middle" fill="#fff">{hub}</text>
      {rows.map(([place, next], i) => {
        const y = 404 + i * 51
        const mine = i === 1
        return (
          <g key={i}>
            <rect x={180} y={y - 23} width={560} height={46} rx={8} fill={mine && lit > 0.5 ? color.cheese : color.track} />
            <Word x={204} y={y + 9} text={place!} size={27} room={300} />
            <Arrow from={[520, y]} to={[590, y]} stroke={mine ? color.ink : color.muted} />
            <Node x={666} y={y} width={76} height={38} size={27} text={next!} fill={mine && change > 0.5 ? color.leaf : NET} ink="#fff" />
          </g>
        )
      })}
      {hub === 'C' ? <Plate x={844} y={456} size={24} text={change > 0.5 ? 'E → D' : `E: ${w.closed}`} fill={change > 0.5 ? color.leaf : color.sauce} opacity={ramp(time, at('broken') + 0.8)} />
        : <g opacity={lit}><Carton x={844} y={486} size={1.4} n="M" /></g>}
    </g>
  )
}

function Chain({ time }: { time: number }) {
  return (
    <g>
      {[['A', 'C'], ['C', 'E'], ['E', 'M']].map(([hub, next], i) => {
        const on = i === 0 ? 1 : ramp(time, at('hop') + 0.4 + (i - 1) * 2.8)
        const x = 60 + i * 300
        return (
          <g key={i} opacity={0.2 + on * 0.8}>
            <rect x={x} y={400} width={256} height={108} rx={12} fill={on > 0.5 ? '#dfe9fb' : color.track} />
            <circle cx={x + 56} cy={454} r={34} fill={NET} />
            <text x={x + 56} y={468} fontSize={40} fontWeight={800} textAnchor="middle" fill="#fff">{hub}</text>
            <Arrow from={[x + 102, 454]} to={[x + 160, 454]} grow={on} />
            <Node x={x + 208} y={454} width={66} height={60} size={36} text={next!} fill={color.cheese} opacity={on} />
          </g>
        )
      })}
    </g>
  )
}

function Networks({ time, w }: Part) {
  const lie = time >= at('trust')
  const cheap = time >= at('money') && !lie
  const wrong = lie ? ramp(time, at('trust') + 2) * (1 - ramp(time, at('trust') + 7)) : 0
  const p = (time * 0.24) % 1
  const good: Spot[] = [[170, 206], [470, 276], [790, 206]]
  const [x, y] = along(lie && wrong > 0.5 ? [[170, 206], [470, 276]] : good, p)
  return (
    <g>
      <rect width={960} height={368} fill="#e8f0ee" />
      <Way points={[[170, 206], [452, 96], [790, 206]]} width={20} />
      <Way points={good} width={20} />
      {NETS.map((net) => (
        <g key={net.name}>
          <circle cx={net.x} cy={net.y} r={net.r} fill={net.tone} stroke={color.ink} strokeWidth={4} opacity={0.93} />
          {[0, 1, 2, 3, 4].map((i) => {
            const a = i * 1.257 + net.name
            const [rx, ry] = [net.x + Math.cos(a) * net.r * 0.64, net.y + Math.sin(a) * net.r * 0.64]
            return <g key={i}><path d={`M${net.x} ${net.y}L${rx} ${ry}`} stroke={color.ink} strokeOpacity={0.3} strokeWidth={4} /><circle cx={rx} cy={ry} r={10} fill="#33474b" /><circle cx={rx - 3} cy={ry} r={2.6} fill="#7be0a0" /></g>
          })}
          <Node x={net.x} y={net.y} height={40} size={25} text={`${w.network} ${net.name}`} fill="#fffdf6" />
        </g>
      ))}
      {!lie && !cheap && <Bubble x={780} y={106} shift={-30} text={w.reach} opacity={ramp(time, at('bgp') + 3.4)} />}
      {cheap && <g><Node x={452} y={144} height={38} size={24} text="$ $ $" fill={color.sauce} ink="#fff" /><Node x={470} y={324} height={38} size={24} text="$" fill={color.leaf} ink="#fff" /></g>}
      {lie && <Bubble x={470} y={246} shift={0} text={w.lie} opacity={ramp(time, at('trust') + 1.4)} />}
      <Carton x={x} y={y + 18} size={0.95} opacity={time >= at('money') ? 1 : 0} />
      {wrong > 0 && <Mark x={666} y={236} ok={false} r={26} opacity={wrong} />}
    </g>
  )
}

function Tell({ time, w }: Part) {
  return (
    <g>
      {[4, 3, 1].map((n, i) => (
        <g key={n}>
          <Node x={810 - i * 330} y={440} width={196} height={60} size={27} text={`${w.network} ${n}`} fill={NETS[n - 1]!.tone} opacity={ramp(time, at('bgp') + 2.6 + i * 1.8)} />
          {i > 0 && <Arrow from={[704 - (i - 1) * 330, 440]} to={[590 - (i - 1) * 330, 440]} grow={ramp(time, at('bgp') + 3.4 + (i - 1) * 1.8, 1)} />}
          {i > 0 && <text className="code" x={647 - (i - 1) * 330} y={498} fontSize={25} fontWeight={700} textAnchor="middle" fill={NET} opacity={ramp(time, at('bgp') + 3.6 + (i - 1) * 1.8)}>203.0.113</text>}
        </g>
      ))}
    </g>
  )
}

function Price({ time, w }: Part) {
  return (
    <g>
      {[[w.short, w.dear, 300, '$ $ $'], [w.long, w.cheap, 430, '$']].map(([name, price, width, money], i) => {
        const y = 420 + i * 72
        return (
          <g key={i} opacity={ramp(time, at('money') + 0.8 + i * 1.8)}>
            <Word x={36} y={y + 10} text={name as string} size={27} room={190} />
            <rect x={236} y={y - 21} width={width as number} height={42} rx={8} fill={i ? color.leaf : '#d9930d'} />
            <text x={256} y={y + 10} fontSize={28} fontWeight={800} fill="#fff">{money}</text>
            <Word x={692} y={y + 10} text={price as string} size={26} room={190} />
            {i === 1 && <Mark x={914} y={y} ok />}
          </g>
        )
      })}
    </g>
  )
}

function Lie({ time, w }: Part) {
  const grow = clamp((time - at('trust') - 3) / 3.4)
  return (
    <g>
      <Node x={150} y={456} width={210} height={64} size={30} text="YouTube" fill={color.ink} ink="#fff" />
      <rect x={290} y={430} width={440} height={52} rx={8} fill={color.track} />
      <rect x={290} y={430} width={mix(0, 440, grow)} height={52} rx={8} fill={color.sauce} />
      <Word x={510} y={465} anchor="middle" text={w.gone} size={27} room={410} fill="#fff" opacity={ramp(grow, 0.75, 0.2)} />
      <Word x={758} y={466} text={w.hours} size={32} room={180} weight={750} opacity={ramp(grow, 0.8, 0.2)} />
    </g>
  )
}
