import { activeAt, clamp, during, mix, ramp, type Keyframe } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Sink } from '../../../shop/Dishes'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { BrokenPlate, Paddle, ThickPlate, walk } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TOP = COUNTER_Y - 6
const ROOM = 10
const FAR = 90
const NEAR = 318
const STOP = 226

/** One stretch of work. Every arrival brings two plates, every wash takes one away. Seconds count from `from`. */
interface Shift { from: number; start: number; arrive: number[]; wash: number[] }
const every = (from: number, step: number, count: number) => Array.from({ length: count }, (_, i) => from + i * step)

const early: Shift = { from: 0, start: 0, arrive: every(1.1, 1.75, 10), wash: [...every(1.4, 2.4, 5), 15, 18.6] }
const agreed: Shift = {
  from: at('stop'), start: 7,
  arrive: [1, 2.6, ...every(at('go') - at('stop') + 1.5, 1.7, 3)],
  wash: [1.7, ...every(4.6, 0.68, 10), ...every(at('go') - at('stop') + 2.4, 1.3, 3)],
}
const shifts: Record<string, Shift> = {
  name: { from: at('name'), start: 10, arrive: [], wash: [2, 3.6, 5.2] },
  buffer: { from: at('buffer'), start: 4, arrive: [1.2, 3, 4.8], wash: every(0.8, 1.2, 6) },
  signs: { from: at('signs'), start: 9, arrive: [0.9], wash: [0.6, ...every(2.2, 0.26, 10)] },
  pipeline: { from: at('pipeline'), start: 4, arrive: [1, 2.8, 4.6], wash: every(0.8, 1.1, 5) },
  ignore: { from: at('ignore'), start: 10, arrive: [1.2, 2.9, 4.6], wash: [] },
  recap: { from: at('recap'), start: 9, arrive: [0.9, 5], wash: [0.6, ...every(1.7, 0.27, 10)] },
}

function look(shift: Shift, time: number) {
  const now = time - shift.from
  const events = [...shift.arrive.map((t) => ({ t, n: 2 })), ...shift.wash.map((t) => ({ t, n: -1 }))].sort((a, b) => a.t - b.t)
  let count = shift.start
  let clean = 0
  let wait = count >= ROOM
  const broken: number[] = []
  let washed = -9
  for (const { t, n } of events) {
    if (t > now) break
    if (n < 0 && count > 0) { count -= 1; clean += 1; washed = t }
    for (let i = 0; i < n; i++) if (count < ROOM) count += 1; else broken.push(t + i * 0.25)
    if (count >= ROOM) wait = true
    if (count === 0) wait = false
  }
  const next = shift.arrive.find((t) => t > now)
  const last = shift.arrive.filter((t) => t <= now).at(-1)
  const stops: Keyframe[] = []
  shift.arrive.forEach((t, i) => {
    const gap = i ? t - shift.arrive[i - 1]! : 1
    const from = gap > 2.4 ? STOP : FAR
    const walkIn = from === STOP ? 0.45 : 0.72
    stops.push([Math.max(t - walkIn, stops.at(-1)?.[0] ?? -9), from], [t, NEAR], [t + 0.72, FAR])
    if ((shift.arrive[i + 1] ?? 99) - t > 2.4) stops.push([t + 1.3, STOP])
  })
  if (!stops.length) stops.push([0, STOP])
  return { now, count, clean, wait, broken, washed, walker: walk(stops, now), carries: next === undefined && !wait && last !== undefined && now < last + 0.72 ? false : last === undefined || now > last + 0.72 }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const cue = activeAt(script.cues, time)
  const shift = time < at('stop') ? early : time < at('name') ? agreed : shifts[cue.id]!
  const state = look(shift, time)
  const { now, count, clean, wait, broken, walker } = state
  const signed = time >= at('stop') + 0.5
  const since = time - cue.start
  const sad = broken.length > 0

  return (
    <>
      <PlainWall />
      <Cook x={712} time={time} pose="making" mood={sad ? -0.8 : count > 8 && !signed ? -0.4 : 0.6} look={-0.4} />
      <Sink x={600} width={236} time={time} water={1}>
        <ThickPlate x={756} y={248 + Math.sin(time * 7) * 3} turn={Math.sin(time * 5) * 12} clean={now - state.washed > 0.5} />
      </Sink>
      <Bench x={842} width={110} />
      {Array.from({ length: 2 + Math.min(12, clean) }, (_, i) => <ThickPlate key={i} x={897} y={TOP - i * 9} clean />)}

      <Person x={walker.x} y={364} look={WAITER} time={time} walking={walker.walking} facing={walker.facing || 1} mood={sad ? -0.8 : 0.6} arms={state.carries ? 'hold' : 'down'} />
      {state.carries && <g><ThickPlate x={walker.x} y={306} /><ThickPlate x={walker.x} y={296} /></g>}

      <Table x={372} width={196} />
      {show('buffer', 'signs') > 0 && <rect x={376} y={168} width={170} height={92} rx={12} fill="none" stroke="#d9930d" strokeWidth={5} strokeDasharray="12 8" opacity={show('buffer', 'signs')} />}
      {Array.from({ length: count }, (_, i) => <ThickPlate key={i} x={i % 2 ? 504 : 418} y={TOP - Math.floor(i / 2) * 12} />)}
      {broken.map((t, i) => {
        const fall = clamp((now - t) / 0.5)
        const x = 380 + ((i * 74) % 200) + Math.floor(i / 3) * 12
        const y = 340 + (i % 3) * 9
        return fall < 1
          ? <ThickPlate key={i} x={mix(470, x, fall)} y={mix(188, y, fall * fall)} turn={fall * 80} />
          : <BrokenPlate key={i} x={x} y={y} />
      })}
      {signed && <Paddle x={622} y={248} go={!wait} text={wait ? w.wait : w.go} opacity={ramp(time, at('stop') + 0.5, 0.4)} />}
      <Plate x={250} y={48} size={32} text="Backpressure" opacity={show('name', 'buffer') + show('recap')} />
      <Plate x={461} y={132} size={30} text="Buffer" opacity={show('buffer', 'signs')} />
      <Plate x={250} y={48} size={32} text={wait ? 'write: false' : 'drain'} fill={wait ? color.sauce : color.leaf} opacity={show('signs', 'pipeline')} />
      <Plate x={250} y={48} size={32} text="Pipeline" opacity={show('pipeline', 'ignore')} />

      <Board>
        <g opacity={show('open', 'name')}>
          <RowLabel y={430}>{w.table}</RowLabel>
          <Cells x={206} y={396} count={count} size={52} />
          <text x={866} y={431} fontSize={29} fontWeight={750} textAnchor="middle" fill={count >= ROOM ? color.sauce : color.ink}>{count} / {ROOM}</text>
          <RowLabel y={500}>{w.broken}</RowLabel>
          <text x={226} y={503} fontSize={34} fontWeight={750} textAnchor="middle" fill={sad ? color.sauce : color.leaf}>{broken.length}</text>
          <Mark x={272} y={491} r={18} ok={!sad} />
          {signed && (
            <g>
              <text x={500} y={500} fontSize={fitSize(w.sign, 25, 130)} fontWeight={650} textAnchor="end" fill={color.ink}>{w.sign}</text>
              <Node x={610} y={491} width={180} height={52} size={27} text={wait ? w.wait : w.go} fill={wait ? color.sauce : color.leaf} ink="#fff" />
            </g>
          )}
        </g>

        <g opacity={show('name', 'buffer')}>
          <Side x={190} name={w.waiter} speed={w.fast} fast />
          <Side x={770} name={w.washer} speed={w.slow} />
          <g opacity={ramp(time, at('name') + 2, 0.6)}>
            <Arrow from={[646, 456]} to={[314, 456]} grow={ramp(time, at('name') + 2, 1.2)} stroke={color.sauce} width={7} />
            <Node x={480} y={456} width={170} height={56} size={28} text={w.wait} fill={color.sauce} ink="#fff" />
          </g>
        </g>

        <g opacity={show('buffer', 'signs')}>
          <Node x={104} y={456} width={150} height={72} size={28} text={w.fast} fill={color.counter} ink="#fff" />
          <Node x={856} y={456} width={150} height={72} size={28} text={w.slow} fill="#4b6cb0" ink="#fff" />
          {[0, 1, 2].map((i) => <rect key={i} x={186 + ((time * 80 + i * 24) % 72)} y={446} width={13} height={20} rx={3} fill="#d9930d" />)}
          <rect x={736 + ((time * 18) % 34)} y={446} width={13} height={20} rx={3} fill="#d9930d" />
          <rect x={272} y={402} width={452} height={108} rx={14} fill="none" stroke="#d9930d" strokeWidth={5} strokeDasharray="12 8" />
          <Cells x={286} y={416} count={count} size={34} />
          <text x={498} y={496} fontSize={26} fontWeight={750} textAnchor="middle" fill="#8a5a00">buffer</text>
        </g>

        <g opacity={show('signs', 'pipeline')}>
          {([[w.full, 'write', 'false', w.wait, true], [w.empty, 'drain', '', w.go, false]] as const).map(([name, call, value, sign, full], row) => (
            <g key={row} transform={`translate(0 ${422 + row * 70})`} opacity={ramp(time, at('signs') + 1 + row * 3.8, 0.4)}>
              <rect x={28} y={-24} width={150} height={48} rx={7} fill={full ? '#d9930d' : color.track} stroke="#d9930d" strokeWidth={3} strokeDasharray={full ? undefined : '8 6'} />
              <text x={103} y={9} fontSize={fitSize(name, 26, 130)} fontWeight={700} textAnchor="middle" fill={full ? '#fff' : color.ink}>{name}</text>
              <Arrow from={[192, 0]} to={[238, 0]} />
              <Node x={340} y={0} width={180} height={52} size={27} text={call} mono fill="#fff" stroke={color.ink} />
              {value && <text className="code" x={446} y={9} fontSize={27} fontWeight={700} fill={color.sauce}>{value}</text>}
              <Arrow from={[566, 0]} to={[626, 0]} />
              <Node x={736} y={0} width={190} height={52} size={27} text={sign} fill={full ? color.sauce : color.leaf} ink="#fff" />
            </g>
          ))}
        </g>

        <g opacity={show('pipeline', 'ignore')}>
          <rect x={60} y={392} width={840} height={128} rx={16} fill={color.track} stroke={color.counter} strokeWidth={5} opacity={ramp(time, at('pipeline') + 0.8)} />
          <Node x={210} y={456} width={210} height={76} size={30} text={w.read} fill={color.counter} ink="#fff" />
          <Node x={750} y={456} width={210} height={76} size={30} text={w.write} fill="#4b6cb0" ink="#fff" />
          <Arrow from={[330, 432]} to={[630, 432]} grow={ramp(time, at('pipeline') + 0.5, 0.8)} width={6} />
          <g opacity={ramp(time, at('pipeline') + 1.6, 0.4)}>
            <path d="M630 484H338" stroke={color.sauce} strokeWidth={6} strokeDasharray="14 9" strokeDashoffset={-time * 24} />
            <Arrow from={[352, 484]} to={[330, 484]} stroke={color.sauce} width={6} />
            <rect x={400} y={461} width={170} height={46} rx={8} fill="#fff" />
            <text x={485} y={493} fontSize={fitSize(w.self, 25, 156)} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.self}</text>
          </g>
        </g>

        <Memory time={time} w={w} opacity={show('ignore', 'recap')} />

        <g opacity={show('recap')}>
          {([[w.fast, [[0, 0.9, 1], [0.9, 4.4, 0], [4.4, 6, 1]]], [w.slow, [[0, 6, 1]]]] as const).map(([name, parts], row) => (
            <g key={row}>
              <RowLabel y={432 + row * 66}>{name}</RowLabel>
              <Track x={170} y={398 + row * 66} width={760} height={50} />
              {parts.map(([from, to, runs]) => {
                const width = (Math.min(to, since) - from) * 126
                return width > 2 && (
                  <g key={from}>
                    <rect x={170 + from * 126} y={398 + row * 66} width={width - 2} height={50} rx={6} fill={runs ? (row ? '#4b6cb0' : color.leaf) : '#fbe3df'} stroke={runs ? 'none' : color.sauce} strokeWidth={3} />
                    {!runs && width > 200 && <text x={170 + from * 126 + 24} y={432} fontSize={26} fontWeight={700} fill={color.sauce}>{w.wait}</text>}
                  </g>
                )
              })}
            </g>
          ))}
          {since > 4.4 && <Arrow from={[724, 474]} to={[724, 446]} stroke={color.ink} width={5} />}
        </g>
      </Board>
      <Cut time={time} at={[at('stop'), at('name'), at('buffer'), at('signs'), at('pipeline'), at('ignore'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** Room for ten plates. */
function Cells({ x, y, count, size }: { x: number; y: number; count: number; size: number }) {
  return (
    <g>
      {Array.from({ length: ROOM }, (_, i) => (
        <g key={i} transform={`translate(${x + i * (size + 8)} ${y})`}>
          <rect width={size} height={size} rx={6} fill={i < count ? (count >= ROOM ? color.sauce : '#d9930d') : color.track} stroke={i < count ? 'none' : color.muted} strokeWidth={2} strokeDasharray="5 4" />
          {i < count && <ellipse cx={size / 2} cy={size / 2} rx={size * 0.32} ry={size * 0.16} fill="#fff" />}
        </g>
      ))}
    </g>
  )
}

function Side({ x, name, speed, fast = false }: { x: number; name: string; speed: string; fast?: boolean }) {
  return (
    <g>
      <rect x={x - 118} y={404} width={236} height={104} rx={12} fill={fast ? color.counter : '#4b6cb0'} />
      <text x={x} y={448} fontSize={fitSize(name, 28, 210)} fontWeight={750} textAnchor="middle" fill="#fff">{name}</text>
      <text x={x} y={488} fontSize={fitSize(speed, 25, 130)} fontWeight={650} textAnchor="middle" fill="#fff">{speed}</text>
      <path d={fast ? `M${x + 56} 472l8 8l-8 8M${x + 70} 472l8 8l-8 8M${x + 84} 472l8 8l-8 8` : `M${x + 64} 472l8 8l-8 8`} stroke={color.cheese} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  )
}

/** The buffer has a mark, not an edge: whoever goes on fills up the whole memory. */
function Memory({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const count = Math.min(29, 10 + Math.max(0, Math.floor((time - at('ignore') - 1.8) * 5.4)))
  return (
    <g opacity={opacity}>
      <RowLabel y={452}>{w.memory}</RowLabel>
      <Track x={166} y={418} width={704} height={56} />
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${170 + i * 24} 422)`}>
          <rect width={21} height={48} rx={4} fill={i < ROOM ? '#d9930d' : color.sauce} />
          {i >= ROOM && <path d="M4 40L17 8" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.6} />}
        </g>
      ))}
      <path d="M409 396V500" stroke={color.ink} strokeWidth={5} strokeDasharray="10 7" strokeLinecap="round" />
      <text x={396} y={510} fontSize={26} fontWeight={750} textAnchor="end" fill={color.ink}>buffer</text>
      <Mark x={908} y={446} r={24} ok={false} opacity={ramp(time, at('ignore') + 5.3, 0.3)} />
    </g>
  )
}
