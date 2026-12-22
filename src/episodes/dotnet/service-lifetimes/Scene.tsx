import { fill } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { CuttingBoard, Fish, Gloves, Smell, TeamCook } from '../../../shop/DotnetParts'
import { CartOven } from '../../../shop/Drawers'
import { Sink } from '../../../shop/Dishes'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color, orderColor } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TOP = COUNTER_Y - 12
/** Every pair of gloves has its own color and its own number. */
const pairs = ['#7fb3e0', '#f2a6c0', '#a8d08d', '#f3cf6b', '#c3a6e0', '#f0a878'] as const
const ONE = '#d9930d'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const old = time < at('oven')
  return (
    <>
      <PlainWall />
      {old ? <Before time={time} w={w} /> : <Kitchen time={time} w={w} />}
      <Plate x={806} y={44} size={31} text="Singleton" opacity={show('single', 'scoped') + show('hold')} />
      <Plate x={204} y={112} size={29} text="Scoped" opacity={show('scoped', 'trans') + show('hold', 'recap') + show('recap')} />
      <Plate x={640} y={112} size={29} text="Transient" opacity={show('trans', 'hold') + show('recap')} />
      <Board>
        <Compare time={time} w={w} opacity={old ? 1 : 0} />
        <Life time={time} w={w} opacity={old ? 0 : time < at('hold') ? 1 : show('recap')} />
        <Stuck time={time} w={w} opacity={show('hold', 'recap')} />
      </Board>
      <Cut time={time} at={[at('oven'), at('hold'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']
interface PartProps { time: number; w: Words }

/** An order card with its number. */
function Order({ x, y, n, text, opacity = 1 }: { x: number; y: number; n: number; text: string; opacity?: number }) {
  if (opacity <= 0) return null
  return <Node x={x} y={y} width={136} height={40} size={fitSize(text, 24, 104)} text={text} fill={orderColor[(n - 1) % 3]!} ink="#fff" opacity={opacity} />
}

/** First part: one board for every order, then something new for everything. */
function Before({ time, w }: PartProps) {
  const second = time >= at('smell')
  const many = time >= at('new')
  const t = time - at('new')
  const come = second ? ramp(time, at('smell') + 0.2, 1) : 1
  return (
    <g>
      <OvenAt x={852} scale={0.76} time={time} heat={1} />
      <TeamCook x={562} y={312} n={1} time={time} mood={many ? -0.4 : second ? -0.3 : 0.8} facing={many ? 1 : -1} pose={second ? 'down' : 'make'} />
      <Bench x={250} width={480} />
      {!many && (
        <g>
          <CuttingBoard x={430} y={TOP} size={1.3} />
          <Fish x={430} y={TOP - 32} size={1.25} opacity={second ? 0 : ramp(time, 1.4)} />
          <Smell x={430} y={TOP - 34} time={time} opacity={ramp(time, at('smell') + 1.6)} />
          {second && <g fill={color.leaf} opacity={ramp(time, at('smell') + 1)}><circle cx={300} cy={TOP - 10} r={15} /><circle cx={318} cy={TOP - 16} r={14} /><circle cx={330} cy={TOP - 7} r={13} /><path d="M308 254h12v-10h-12z" fill="#7fbf8d" /></g>}
          <Pizza x={668} y={TOP - 2} size={40} order={0} made={0.6} />
        </g>
      )}
      {many && [0, 1].map((i) => (
        <g key={i} transform={`translate(${316 + i * 144} ${TOP + 4 - (1 - ramp(t, 1 + i * 1.3, 0.7)) * 60}) scale(0.62)`} opacity={ramp(t, 1 + i * 1.3, 0.4)}>
          <CartOven kind="brick" x={0} y={0} time={time} cart={false} />
        </g>
      ))}
      {!second && <Person x={104} y={360} look={0} time={time} mood={0.7} arms="point" />}
      {second && <Person x={mix(-60, 104, come)} y={360} look={1} time={time} mood={time > at('smell') + 2.4 ? -0.8 : 0.6} walking={come < 1} />}
      <Bubble x={108} y={180} shift={18} text={w.yuck} size={27} opacity={during(script, time, 'smell', 'new') * ramp(time, at('smell') + 2.6)} />
      <Order x={104} y={74} n={many ? 3 : second ? 2 : 1} text={fill(w.order, { n: many ? 3 : second ? 2 : 1 })} />
      {many && <Mark x={852} y={84} ok={false} r={24} opacity={ramp(t, 3.6)} />}
    </g>
  )
}

/** The story of two ideas: one for everything, or new for everything. */
function Compare({ time, w, opacity }: PartProps & { opacity: number }) {
  const many = time >= at('new')
  const t = time - at('new')
  return (
    <g opacity={opacity}>
      {[1, 2, 3].map((n) => <Order key={n} x={330 + (n - 1) * 220} y={402} n={n} text={fill(w.order, { n })} opacity={many || n === 1 || (n === 2 && time >= at('smell')) ? 1 : 0.18} />)}
      <text x={36} y={484} fontSize={fitSize(many ? w.oven : w.board, 27, 170)} fontWeight={700} fill={color.ink}>{many ? w.oven : w.board}</text>
      {!many && (
        <g>
          <rect x={222} y={438} width={216 + 222 * ramp(time, at('smell'), 0.8)} height={80} rx={10} fill="#f0dcc0" stroke="#8a5a2f" strokeWidth={3} />
          <CuttingBoard x={330} y={490} size={0.86} />
          <Fish x={330} y={466} size={0.9} opacity={ramp(time, 1.4)} />
          {time >= at('smell') && <><CuttingBoard x={550} y={490} size={0.86} opacity={ramp(time, at('smell') + 0.6)} /><Smell x={550} y={478} time={time} opacity={ramp(time, at('smell') + 1.6)} /><Mark x={630} y={478} ok={false} r={20} opacity={ramp(time, at('smell') + 2.4)} /></>}
        </g>
      )}
      {many && [0, 1, 2].map((i) => (
        <g key={i} opacity={ramp(t, 0.5 + i * 1.3)}>
          <g transform={`translate(${330 + i * 220} 520) scale(0.46)`}><CartOven kind="brick" x={0} y={0} time={time} cart={false} /></g>
          {i > 0 && <Mark x={400 + i * 220} y={478} ok={false} r={20} opacity={ramp(t, 3.6)} />}
        </g>
      ))}
    </g>
  )
}

/** One order passes every five seconds. The things around it live longer or shorter. */
const CYCLE = 5
function cycleAt(time: number) {
  const chapter = time >= at('recap') ? at('recap') : at('oven')
  const seconds = time >= at('recap') ? 2 : CYCLE
  const passed = Math.max(0, time - chapter) / seconds
  return { n: Math.floor(passed), p: passed % 1 }
}

function Kitchen({ time, w }: PartProps) {
  const holding = time >= at('hold') && time < at('recap')
  const { n, p } = cycleAt(time)
  const order = (n % 3) + 1
  // Gloves are asked for twice in every order.
  const pair = (n * 2 + (p > 0.5 ? 1 : 0)) % pairs.length
  const leaves = holding ? 0 : ramp(p, 0.84, 0.14)
  const comes = holding ? 1 : ramp(p, 0, 0.1)
  const show = (from: string, to?: string) => during(script, time, from, to)
  const focus = time < at('board') || (time >= at('single') && time < at('scoped')) ? 'oven' : time < at('gloves') || (time >= at('scoped') && time < at('trans')) ? 'board' : time < at('single') || (time >= at('trans') && time < at('hold')) ? 'gloves' : ''
  const shared = show('scoped', 'trans')
  const see = holding && time >= at('see')
  const t = time - at('hold')
  const boardN = holding ? Math.min(3, 1 + Math.floor(Math.max(0, t - 2.6) / 1.6)) : order
  return (
    <g>
      <OvenAt x={806} scale={0.86} time={time} heat={1}>
        {!holding && <Pizza x={818} y={258} size={42} order={order - 1} baked={p} />}
        {holding && <g opacity={ramp(t, 1.6)}><CuttingBoard x={818} y={258} text="1" size={0.96} /></g>}
      </OvenAt>
      {focus === 'oven' && <Ring x={806} y={228} rx={122} ry={112} time={time} />}
      <Sink x={24} width={150} time={time} water={holding ? 0 : 1}>
        {!holding && p < 0.3 && n > 0 && <CuttingBoard x={88} y={248} text={`${((n + 2) % 3) + 1}`} size={0.8} turn={-14} opacity={1 - ramp(p, 0.18, 0.12)} />}
      </Sink>
      <Plate x={98} y={320} size={24} text={w.wash} fill="#4f7f86" />
      <TeamCook x={330} y={312} n={1} time={time} mood={holding ? -0.5 : 0.8} pose={holding ? 'down' : 'make'} facing={holding ? 1 : 0} />
      {shared > 0 && <TeamCook x={462} y={312} n={2} time={time} mood={0.8} pose="down" facing={-1} opacity={shared} />}
      <Bench x={222} width={466} />
      {!holding && (
        <g>
          <CuttingBoard x={mix(330, 92, leaves)} y={mix(TOP, 246, leaves) - Math.sin(leaves * Math.PI) * 70} text={`${order}`} size={1.2} tone="#d7a56c" opacity={comes} />
          {leaves < 0.1 && <Pizza x={330} y={TOP - 34} size={34} order={order - 1} made={clamp(p * 2)} />}
          <rect x={572} y={TOP - 22} width={96} height={26} rx={5} fill="#4b7fae" />
          <rect x={572} y={TOP - 22} width={96} height={8} rx={4} fill="#2c4d6b" />
          <Gloves x={620} y={TOP - 44} tone={pairs[pair]!} size={1.15} opacity={ramp((p * 2) % 1, 0, 0.14) * (1 - ramp((p * 2) % 1, 0.9, 0.1))} />
        </g>
      )}
      {holding && [1, 2, 3].map((k) => boardN >= k && (
        <g key={k} opacity={ramp(t, 2.6 + (k - 2) * 1.6, 0.4)}>
          {k > 1 && <g transform={`translate(${460 + (k - 2) * 130} ${TOP - 4})`}><Pizza x={0} y={0} size={42} order={k - 1} made={1} /><Smell x={0} y={-20} time={time + k} /></g>}
        </g>
      ))}
      {focus === 'board' && <Ring x={330} y={TOP - 14} rx={98} ry={46} time={time} />}
      {focus === 'gloves' && <Ring x={620} y={TOP - 32} rx={66} ry={54} time={time} />}
      {!holding && <Order x={330} y={48} n={order} text={fill(w.order, { n: order })} opacity={comes * (1 - leaves)} />}
      {holding && !see && <Mark x={908} y={196} ok={false} r={24} opacity={ramp(t, 2.4)} />}
      {see && <Plate x={545} y={48} size={27} text={w.warn} fill={color.sauce} opacity={ramp(time, at('see') + 2.6)} />}
    </g>
  )
}

/** A soft yellow ring around the thing we talk about. */
function Ring({ x, y, rx, ry, time }: { x: number; y: number; rx: number; ry: number; time: number }) {
  return <ellipse cx={x} cy={y} rx={rx + Math.sin(time * 4) * 3} ry={ry + Math.sin(time * 4) * 3} fill="none" stroke={color.cheese} strokeWidth={7} />
}

const LANE = { x: 216, width: 540 }

/** How long each thing lives while three orders pass. */
function Life({ time, w, opacity }: PartProps & { opacity: number }) {
  const last = time >= at('recap')
  const part = LANE.width / 3
  const grown = (cue: string, seconds: number) => (last ? 1 : clamp((time - at(cue) - 0.6) / seconds))
  const rows = [
    { name: w.oven, real: 'Singleton', when: 'single', how: w.all, count: 1, p: grown('oven', 4.4), fill: color.brick },
    { name: w.board, real: 'Scoped', when: 'scoped', how: w.one, count: 3, p: last || time >= at('board') ? grown('board', 4) : 0, fill: ONE },
    { name: w.gloves, real: 'Transient', when: 'trans', how: w.each, count: 6, p: last || time >= at('gloves') ? grown('gloves', 4.4) : 0, fill: '#4b7fae' },
  ]
  return (
    <g opacity={opacity}>
      {[1, 2, 3].map((n) => <text key={n} x={LANE.x + (n - 0.5) * part} y={397} fontSize={fitSize(fill(w.order, { n }), 23, part - 20)} fontWeight={750} textAnchor="middle" fill={orderColor[n - 1]}>{fill(w.order, { n })}</text>)}
      {[1, 2].map((n) => <path key={n} d={`M${LANE.x + n * part} 382V530`} stroke="#c9d7d2" strokeWidth={2.5} strokeDasharray="5 5" />)}
      {rows.map((row, i) => {
        const y = 406 + i * 42
        const named = last || time >= at(row.when) + 0.6
        const slot = LANE.width / row.count
        return (
          <g key={i}>
            <text x={28} y={y + 26} fontSize={fitSize(row.name, 25, 170)} fontWeight={700} fill={color.ink}>{row.name}</text>
            <rect x={LANE.x} y={y} width={LANE.width} height={35} rx={6} fill={color.track} />
            {Array.from({ length: row.count }, (_, k) => {
              const size = clamp(row.p * row.count - k) * (slot - 6)
              return size > 0 && (
                <g key={k}>
                  <rect x={LANE.x + k * slot + 3} y={y} width={size} height={35} rx={6} fill={row.count === 6 ? pairs[k] : row.fill} />
                  {size > slot * 0.6 && <text x={LANE.x + (k + 0.5) * slot} y={y + 26} fontSize={24} fontWeight={800} textAnchor="middle" fill={row.count === 6 ? color.ink : '#fff'}>{k + 1}</text>}
                </g>
              )
            })}
            {row.p > 0.9 && (named
              ? <text x={776} y={y + 27} fontSize={27} fontWeight={800} fill={color.ink}>{row.real}</text>
              : <text x={776} y={y + 26} fontSize={fitSize(row.how, 25, 170)} fontWeight={650} fill={color.inkSoft}>{row.how}</text>)}
          </g>
        )
      })}
    </g>
  )
}

/** The oven keeps board 1, so orders 2 and 3 get board 1 as well. */
function Stuck({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('hold')
  const see = ramp(time, at('see') + 2.6)
  return (
    <g opacity={opacity}>
      <rect x={36} y={392} width={250} height={130} rx={10} fill="#f6dcd2" stroke={color.brick} strokeWidth={3} />
      <text x={161} y={426} fontSize={fitSize('Singleton', 27, 200)} fontWeight={800} textAnchor="middle" fill={color.ink}>Singleton</text>
      <g opacity={ramp(t, 1.4)}>
        <Node x={161} y={476} width={190} height={56} size={27} text={`Scoped 1`} fill={ONE} ink="#fff" />
      </g>
      {[1, 2, 3].map((n) => {
        const seen = ramp(t, 2 + n * 0.8)
        const x = 400 + (n - 1) * 190
        return (
          <g key={n} opacity={seen}>
            <Order x={x} y={414} n={n} text={fill(w.order, { n })} />
            <CuttingBoard x={x} y={490} text="1" size={1} tone="#d7a56c" />
            <Mark x={x + 66} y={502} ok={n === 1} r={18} />
          </g>
        )
      })}
      <g opacity={see} transform="translate(908 458)">
        <path d="M0-38L40 32H-40Z" fill={color.cheese} stroke={color.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M0-14V8M0 20V21" stroke={color.ink} strokeWidth={7} strokeLinecap="round" />
      </g>
    </g>
  )
}
