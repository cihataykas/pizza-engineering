import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { PlateFromAbove } from '../../../shop/AndroidParts'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { Carton, NET, StepRow, Way } from '../../../shop/InternetParts'
import { Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
type Kind = 0 | 1 | 2
const { at } = script
const TONES = ['#e8b04a', '#a9d99f', '#f0a08c']
const TOTAL = [6, 2, 1]
const [LEFT, RIGHT] = [176, 770]

/** How the nine boxes drive: their order, the time between them and how long each one needs. */
interface Plan { order: readonly Kind[]; gap: number; takes: number; lanes: boolean; lost?: number; hold: number }
const MIXED: readonly Kind[] = [0, 1, 2, 0, 1, 0, 0, 0, 0]
const PLANS: Record<'slow' | 'mix' | 'jam' | 'lanes', Plan> = {
  slow: { order: [0, 0, 0, 0, 0, 0, 1, 1, 2], gap: 0.52, takes: 1.9, lanes: false, hold: 0 },
  mix: { order: MIXED, gap: 0.55, takes: 2, lanes: false, hold: 0 },
  jam: { order: MIXED, gap: 0.4, takes: 1.7, lanes: false, lost: 3, hold: 2.4 },
  lanes: { order: MIXED, gap: 0.4, takes: 1.7, lanes: true, lost: 3, hold: 2.4 },
}

/** Where box `i` is: 0 in the kitchen, 1 on the table. A lost box stops the boxes behind it. */
function progress(plan: Plan, i: number, t: number) {
  const start = 0.3 + i * plan.gap
  if (plan.lost === undefined) return clamp((t - start) / plan.takes)
  const lostAt = 0.3 + plan.lost * plan.gap + plan.takes * 0.55
  if (i === plan.lost) return t < lostAt ? clamp((t - start) / plan.takes) : clamp((t - lostAt - plan.hold + 1.2) / 1.2)
  const waits = i > plan.lost && (!plan.lanes || plan.order[i] === plan.order[plan.lost])
  return clamp((t - start - (waits ? clamp(t - lostAt, 0, plan.hold) : 0)) / plan.takes)
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const two = time >= at('name') && time < at('train')
  const name = time < at('mix') ? 'slow' : time < at('jam') ? 'mix' : time < at('lanes') ? 'jam' : 'lanes'
  const start = name === 'slow' ? at('slow') : at(name)
  const more = time >= at('more') && time < at('mix')
  const t = time >= at('recap') ? time - at('recap') : more ? 99 : time - start
  return (
    <>
      {time >= at('train') && time < at('recap') ? <Train {...part} />
        : two ? <Compare {...part} />
        : <Roads {...part} plan={PLANS[name]} t={t} more={more ? clamp((time - at('more') - 0.4) / 4) : undefined} />}
      <Plate x={473} y={342} size={28} text="HTTP/3" opacity={show('recap')} />
      <Board>
        {time < at('more') || (time >= at('mix') && time < at('name')) || time >= at('recap') ? <Arrivals plan={PLANS[name]} t={t} w={w} />
          : more ? <Setup {...part} />
          : time < at('quic') ? <Stacks {...part} />
          : time < at('same') ? <Steps {...part} />
          : time < at('train') ? <Same {...part} />
          : <Lines {...part} />}
      </Board>
      <Cut time={time} at={[at('more'), at('mix'), at('jam'), at('lanes'), at('name'), at('train'), at('recap')]} />
    </>
  )
}

const letter = (w: W, kind: Kind) => [w.p, w.s, w.j][kind]!

/** What is on the table, from above: the pizza, a bowl of salad, a glass of juice. */
function Dish({ x, y, kind, size = 1, opacity = 1 }: { x: number; y: number; kind: Kind; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  if (kind === 0) return <PlateFromAbove x={x} y={y} r={42 * size} kind={0} opacity={opacity} />
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      {kind === 1
        ? <g><circle cx={2} cy={4} r={34} fill="#0d231e" opacity={0.2} /><circle r={34} fill="#fffdf6" /><circle r={28} fill="#5fa86f" /><path d="M-20-8Q-8-24 2-10T22-10M-22 10Q-10-2 0 10T20 12" stroke="#a9d99f" strokeWidth={6} strokeLinecap="round" fill="none" /><circle cx={-10} cy={0} r={6.5} fill={color.sauce} /><circle cx={11} cy={-2} r={6.5} fill={color.sauce} /><circle cx={2} cy={17} r={6.5} fill={color.sauce} /></g>
        : <g><circle cx={2} cy={4} r={26} fill="#0d231e" opacity={0.2} /><circle r={26} fill="#e8f4f8" stroke="#9db3b8" strokeWidth={3} /><circle r={19} fill="#f0823c" /><path d="M-9-7A12 12 0 0 1 3-11" stroke="#ffd2ac" strokeWidth={4} strokeLinecap="round" fill="none" /><path d="M4 4L26-24" stroke={color.leaf} strokeWidth={6} strokeLinecap="round" /></g>}
    </g>
  )
}

function Ground({ w, children }: { w: W; children: React.ReactNode }) {
  return (
    <g>
      <rect width={960} height={368} fill="#cfe6c4" />
      {children}
      <rect x={-10} y={30} width={160} height={308} rx={10} fill={color.brick} /><rect x={-10} y={42} width={148} height={284} rx={6} fill="#f3e3c4" />
      {([0, 1, 2] as const).map((kind) => <Dish key={kind} x={70} y={[96, 194, 284][kind]!} kind={kind} />)}
      <Plate x={72} y={30} size={22} text={w.kitchen} />
      <rect x={796} y={48} width={150} height={272} rx={24} fill={color.wood} stroke={color.woodDark} strokeWidth={6} />
    </g>
  )
}

/** One road or three, seen from above. */
function Roads({ time, w, plan, t, more }: Part & { plan: Plan; t: number; more?: number }) {
  const laneY = (kind: Kind) => plan.lanes ? 92 + kind * 92 : 184
  const lostAt = plan.lost === undefined ? 99 : 0.3 + plan.lost * plan.gap + plan.takes * 0.55
  const off = clamp((t - lostAt) / 0.5)
  const arrived = ([0, 1, 2] as const).map((kind) => plan.order.filter((k, i) => k === kind && progress(plan, i, t) >= 1).length / TOTAL[kind]!)
  const people = [[0, 0], [1, 1], [2, 2]] as const
  return (
    <Ground w={w}>
      {plan.lanes ? ([0, 1, 2] as const).map((kind) => <Way key={kind} points={[[140, laneY(kind)], [810, laneY(kind)]]} width={62} />) : <Way points={[[140, 184], [810, 184]]} width={76} />}
      {more !== undefined && [76, 292].map((y, i) => <g key={y}><path d={`M150 ${y}H800`} stroke="#b9a67c" strokeWidth={62} strokeDasharray="20 10" opacity={0.6} /><Way points={[[140, y], [Math.max(141, mix(140, 810, clamp(more * 1.5 - i * 0.4))), y]]} width={62} /></g>)}
      {more === undefined && plan.order.map((kind, i) => {
        const p = progress(plan, i, t)
        return p > 0 && p < 1 ? <Carton key={i} x={mix(LEFT, RIGHT, p)} y={laneY(kind) + 24} size={1.12} n={letter(w, kind)} tone={TONES[kind]} /> : null
      })}
      {off > 0 && plan.lost !== undefined && t < lostAt + plan.hold + 0.6 && (
        <g><g transform={`rotate(${off * 34} ${mix(LEFT, RIGHT, 0.55)} ${laneY(0) + 50})`}><Carton x={mix(LEFT, RIGHT, 0.55)} y={laneY(0) + 24 - off * (plan.lanes ? 52 : 76)} size={1} n={letter(w, 0)} tone={TONES[0]} opacity={1 - off * 0.35} /></g><Plate x={mix(LEFT, RIGHT, 0.55) + 142} y={laneY(0) - (plan.lanes ? 46 : 62)} size={22} text={w.lost} fill={color.sauce} opacity={off} /></g>
      )}
      <g>{people.map(([kind]) => <Dish key={kind} x={871} y={[100, 194, 276][kind]!} kind={kind} opacity={more !== undefined || time < at('slow') ? 0 : arrived[kind]! >= 1 ? 1 : 0} />)}</g>
      {people.map(([kind]) => <circle key={kind} cx={871} cy={[100, 194, 276][kind]!} r={[44, 36, 30][kind]} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="8 7" opacity={0.6} />)}
    </Ground>
  )
}

/** HTTP/2 with its one road above, HTTP/3 with its lanes below. */
function Compare({ time, w }: Part) {
  const t = (time - at('name')) % 9
  const box = (kind: Kind, x: number, y: number, key: number) => <Carton key={key} x={x} y={y + 17} size={0.82} n={letter(w, kind)} tone={TONES[kind]} />
  return (
    <Ground w={w}>
      <Way points={[[140, 82], [810, 82]]} width={54} />
      {[188, 240, 292].map((y) => <Way key={y} points={[[140, y], [810, y]]} width={42} />)}
      {MIXED.map((kind, i) => { const p = ((t * 0.16 + i / 9) % 1); return box(kind, mix(170, 776, p), 82, i) })}
      {([0, 1, 2] as const).map((kind) => Array.from({ length: [6, 3, 2][kind]! }, (_, i) => { const p = ((t * 0.16 + i / [6, 3, 2][kind]!) % 1); return box(kind, mix(170, 776, p), 188 + kind * 52, i) }))}
      <Plate x={473} y={30} size={25} text="HTTP/2" fill={NET} /><Plate x={473} y={138} size={25} text="HTTP/3" fill={color.leaf} />
    </Ground>
  )
}

/** Three rows, one for each thing on the table. */
function Arrivals({ plan, t, w }: { plan: Plan; t: number; w: W }) {
  return (
    <g>
      {([0, 1, 2] as const).map((kind) => {
        const y = 402 + kind * 52
        const total = TOTAL[kind]!
        const here = plan.order.filter((k, i) => k === kind && progress(plan, i, t) >= 1).length
        return (
          <g key={kind}>
            <Word x={32} y={y + 10} text={[w.pizza, w.salad, w.juice][kind]!} size={27} room={186} weight={700} />
            {Array.from({ length: total }, (_, i) => <g key={i}><Carton x={260 + i * 66} y={y + 20} size={0.94} ghost /><Carton x={260 + i * 66} y={y + 20} size={0.94} n={letter(w, kind)} tone={TONES[kind]} opacity={i < here ? 1 : 0} /></g>)}
            {here >= total ? <Mark x={714} y={y} ok r={20} /> : t > 0 && <Word x={690} y={y + 10} text={w.waits} size={26} room={230} fill={color.inkSoft} />}
          </g>
        )
      })}
    </g>
  )
}

function Setup({ time, w }: Part) {
  const t = time - at('more') - 0.6
  return (
    <g>
      {[0, 1, 2].map((i) => <g key={i}><Carton x={64} y={420 + i * 52} size={0.94} n={letter(w, i as Kind)} tone={TONES[i]} /><StepRow x={110} y={382 + i * 52} width={800} height={42} steps={['TCP', 'TLS', [w.pizza, w.salad, w.juice][i]!]} now={clamp(t / 4.6) * 2.6} /></g>)}
    </g>
  )
}

function Stacks({ time }: Part) {
  return (
    <g>
      {[['HTTP/2', 'TLS', 'TCP'], ['HTTP/3', 'QUIC', 'UDP']].map((layers, i) => (
        <g key={i} opacity={ramp(time, at('name') + 0.4 + i * 3.6)}>
          {layers.map((layer, k) => <Node key={layer} x={250 + i * 460} y={402 + k * 50} width={320 + k * 40} height={44} size={29} text={layer} fill={k === 0 ? (i ? color.leaf : NET) : k === 1 ? '#c9dafa' : color.track} ink={k === 0 ? '#fff' : color.ink} />)}
        </g>
      ))}
    </g>
  )
}

/** Two steps before the first box, or only one. */
function Steps({ time, w }: Part) {
  const t = clamp((time - at('quic') - 1) / 4.4) * 3
  return (
    <g>
      <text x={32} y={432} fontSize={29} fontWeight={800} fill={color.ink}>HTTP/2</text><StepRow x={170} y={394} width={760} steps={[w.hello, w.lock, 'HTTP']} now={t} />
      <text x={32} y={504} fontSize={29} fontWeight={800} fill={color.ink}>HTTP/3</text><StepRow x={170} y={466} width={760 * (2 / 3)} steps={[w.both, 'HTTP']} now={Math.min(2, t)} tone={color.leaf} /><Mark x={706} y={493} ok r={21} opacity={ramp(t, 2, 0.2)} />
    </g>
  )
}

function Same({ time }: Part) {
  return (
    <g>
      {['HTTP/2', 'HTTP/3'].map((name, i) => (
        <g key={name}>
          <text x={60} y={432 + i * 72} fontSize={31} fontWeight={800} fill={i ? color.leaf : NET}>{name}</text>
          {[['GET', '#dfe9fb'], ['200', '#dcefe4'], ['404', '#fbe3b0']].map(([text, tone], k) => <Node key={text} x={350 + k * 210} y={420 + i * 72} width={180} height={56} size={33} mono text={text!} fill={tone!} opacity={ramp(time, at('same') + 0.4 + k * 0.6)} />)}
        </g>
      ))}
      <text x={888} y={474} fontSize={56} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('same') + 2.4)}>=</text>
    </g>
  )
}

function Train({ time }: Part) {
  const move = time * 260
  const dark = (time * 0.5) % 1 < 0.35 ? 1 : 0
  return (
    <g>
      <rect width={960} height={368} fill="#e6dcc8" />
      <clipPath id="train-window"><rect x={60} y={44} width={470} height={196} rx={22} /></clipPath>
      <g clipPath="url(#train-window)">
        <rect width={960} height={368} fill="#bfe3f5" /><rect y={170} width={960} height={100} fill="#8cc48f" />
        {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${((i * 190 - move) % 950 + 950) % 950 - 120} 178)`}><rect x={-6} y={-24} width={12} height={34} fill={color.woodDark} /><circle cy={-52} r={36} fill="#5fa86f" /></g>)}
        <rect width={960} height={368} fill={color.ink} opacity={dark * 0.86} />
      </g>
      <rect x={60} y={44} width={470} height={196} rx={22} fill="none" stroke="#8fa3a8" strokeWidth={12} />
      <rect y={272} width={960} height={96} fill="#b9574a" /><rect y={264} width={960} height={14} fill="#8e3f34" />
      <Person x={620} y={356} look={1} time={time} scale={1.1} mood={dark ? -0.2 : 0.7} arms="hold" />
      <Phone x={740} y={56} width={150} height={236}>
        <rect width={150} height={236} fill="#fffdf6" /><g transform="translate(34 40)">{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 22} y={26 - i * 8} width={15} height={12 + i * 8} rx={2} fill={dark && i > 0 ? color.track : color.leaf} />)}</g>
        {([0, 1, 2] as const).map((kind) => <Dish key={kind} x={[48, 106, 76][kind]!} y={[126, 126, 186][kind]!} size={0.62} kind={kind} />)}
      </Phone>
    </g>
  )
}

function Lines({ time, w }: Part) {
  const grow = ease(clamp((time - at('train') - 0.4) / 1.6))
  const later = ease(clamp((time - at('train') - 2.8) / 1.8))
  return (
    <g>
      {[[w.good, [210, 196], grow], [w.train, [590, 340], later]].map(([name, sizes, on], i) => (
        <g key={i}>
          <Word x={32} y={434 + i * 74} text={name as string} size={27} room={190} weight={700} />
          {(sizes as number[]).map((size, k) => <g key={k}><rect x={240} y={394 + i * 74 + k * 30} width={size * (on as number)} height={26} rx={5} fill={k ? color.leaf : NET} /><text x={252 + size} y={415 + i * 74 + k * 30} fontSize={22} fontWeight={700} fill={k ? color.leaf : NET} opacity={ramp(on as number, 0.8, 0.2)}>{k ? 'HTTP/3' : 'HTTP/2'}</text></g>)}
        </g>
      ))}
    </g>
  )
}
