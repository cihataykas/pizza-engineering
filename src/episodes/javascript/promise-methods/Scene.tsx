import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { Home, OpenLock } from '../../../shop/InternetParts'
import { COUNTER_Y, Smoke } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Gadget } from '../../../shop/Library'
import { Buzzer } from '../../../shop/NodeParts'
import { color, minutes } from '../../../shop/palette'
import { Cook, OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { ADA, Cards, Leads, LEO, MIA, MiniOven } from '../../../shop/ScriptParts'
import { Bench, PlainWall } from '../../../shop/Station'
import { Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
type State = 'pending' | 'fulfilled' | 'rejected'
interface Way { ends: readonly { at: number; ok: boolean }[]; stop: number; until: number }
interface Part { time: number; w: W; lang: Lang }
const { at } = script
const NAMES = ['Promise.all', 'allSettled', 'race', 'any'] as const
/** When each buzzer rings, in minutes, and when we stop waiting. */
const WAYS = {
  all: { ends: [{ at: 5, ok: true }, { at: 8, ok: true }, { at: 3, ok: true }], stop: 8, until: 9 },
  burnt: { ends: [{ at: 5, ok: true }, { at: 8, ok: true }, { at: 3, ok: false }], stop: 3, until: 3 },
  settled: { ends: [{ at: 5, ok: true }, { at: 8, ok: true }, { at: 3, ok: false }], stop: 8, until: 9 },
  race: { ends: [{ at: 12, ok: true }, { at: 10, ok: false }], stop: 10, until: 10 },
  any: { ends: [{ at: 2, ok: false }, { at: 5, ok: true }, { at: 9, ok: true }], stop: 5, until: 5 },
  cancel: { ends: [{ at: 3, ok: true }, { at: 9, ok: true }], stop: 3, until: 9 },
} as const satisfies Record<string, Way>
type WayName = keyof typeof WAYS
const ORDER: readonly WayName[] = ['all', 'burnt', 'settled', 'race', 'any', 'cancel']

/** How many minutes have passed in the way that is shown now. */
const minuteOf = (name: WayName, time: number) => clamp((time - at(name) - 1) * 1.9, 0, WAYS[name].until)
const stateOf = (end: { at: number; ok: boolean }, now: number): State => (now < end.at ? 'pending' : end.ok ? 'fulfilled' : 'rejected')

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const way = ORDER.find((name) => time >= at(name) && time < script.cues.find((cue) => cue.id === name)!.end)
  return (
    <>
      {way === 'any' ? <Neighbors {...part} />
        : way === 'race' ? <Alarm {...part} />
        : time >= at('name') && time < at('four') ? <States {...part} />
        : (time >= at('four') && time < at('start')) || time >= at('recap') ? <Four time={time} start={time >= at('recap') ? at('recap') - 3 : at('four')} />
        : <Ovens {...part} way={way} />}
      <Plate x={210} y={58} size={33} text="Promise" opacity={show('name', 'four')} />
      <Board>
        {way ? <Lanes {...part} way={way} />
          : time < at('all') ? (
            <g>{[w.allOf, w.oneOf].map((text, i) => <Node key={i} x={260 + i * 440} y={452} width={400} height={84} size={34} text={text} fill={i ? '#fff3cf' : '#dfe9fb'} opacity={ramp(time, 4.6 + i * 1.6)} />)}</g>
          ) : time < at('four') ? <StateNames {...part} />
          : time < at('start') ? <Cards items={NAMES.map((title) => ({ title, body: <Memory name={title} time={time} /> }))} shown={(i) => ramp(time, at('four') + 1.2 + i * 0.8)} />
          : time < at('recap') ? (
            <g>
              <Leads y={418} x={[270, 690]} from="all · any · race" to={w.wait} ok opacity={ramp(time, at('start') + 4)} />
              <Leads y={488} x={[270, 690]} from="all · any · race" to={w.light} ok={false} opacity={ramp(time, at('start') + 1)} />
            </g>
          ) : <Cards height={140} items={NAMES.map((title, i) => ({ title, body: <g>{[w.everyone, w.hears, w.first, w.good][i]!.split('\n').map((line, k) => <Word key={k} x={0} y={-6 + k * 32} anchor="middle" text={line} size={27} room={196} weight={650} />)}</g>, fill: ['#dcefe4', '#dfe9fb', '#fff0bd', '#f1e3f3'][i] }))} shown={(i) => ramp(time, at('recap') + 1 + i * 2)} />}
      </Board>
      <Cut time={time} at={[at('settled'), at('race'), at('any'), at('name'), at('four'), at('start'), at('recap')]} />
    </>
  )
}

/** One lane for each buzzer, and a line where we stop waiting. */
function Lanes({ time, w, lang, way }: Part & { way: WayName }) {
  const { ends, stop } = WAYS[way]
  const now = minuteOf(way, time)
  const unit = 620 / 12
  const names = way === 'race' ? ['Pizza', w.alarm] : way === 'any' ? [1, 2, 3].map((n) => fill(w.neighbor, { n })) : ends.map((_, i) => `Pizza ${i + 1}`)
  const height = ends.length > 2 ? 34 : 44
  const y = (i: number) => 380 + i * (height + 11) + (ends.length > 2 ? 4 : 18)
  const result = { all: w.here, burnt: w.off, settled: w.known, race: w.up, any: w.basil, cancel: w.over }[way]
  const done = now >= stop
  const good = way !== 'burnt' && way !== 'race'
  return (
    <g>
      {ends.map((end, i) => {
        const gone = way !== 'cancel' && done && end.at > stop
        const state = stateOf(end, now)
        const width = Math.min(now, end.at) * unit
        return (
          <g key={i}>
            <Word x={26} y={y(i) + height / 2 + 9} text={names[i]!} size={25} room={142} weight={700} />
            <rect x={178} y={y(i)} width={end.at * unit} height={height} rx={7} fill="none" stroke={color.muted} strokeWidth={2.5} strokeDasharray="6 6" />
            {width > 0 && <rect x={178} y={y(i)} width={width} height={height} rx={7} fill={state === 'pending' ? (gone ? color.muted : '#4b6cb0') : end.ok ? color.leaf : color.sauce} />}
            {state !== 'pending' && <Mark x={178 + end.at * unit} y={y(i) + height / 2} ok={end.ok} r={17} />}
            {now > 1.6 && <Word x={190} y={y(i) + height / 2 + 8} text={`${end.at} ${minutes[lang]}`} size={22} room={74} fill="#fff" weight={700} />}
            {way === 'cancel' && i === 1 && now > 7.6 && <Word x={352} y={y(i) + height / 2 + 8} text={w.goes} size={22} room={250} fill="#fff" weight={700} />}
          </g>
        )
      })}
      <g opacity={ramp(time, at(way) + 1 + stop / 1.9, 0.3)}>
        <path d={`M${178 + stop * unit} 374V528`} stroke={color.ink} strokeWidth={5} strokeDasharray="10 7" />
        <Node x={858} y={way === 'race' || way === 'cancel' ? 486 : 452} width={176} height={way === 'race' || way === 'cancel' ? 70 : 100} size={25} text={result} fill={good ? '#dcefe4' : '#fbe3de'} />
      </g>
    </g>
  )
}

const PLACES = [120, 316, 512] as const

/** Three ovens on a counter, each with its buzzer, and the people who wait. */
function Ovens({ time, w, way }: Part & { way?: WayName }) {
  const ends: Way['ends'] = way ? WAYS[way].ends : WAYS.all.ends
  const now = way ? minuteOf(way, time) : 0
  const stopped = way && now >= WAYS[way].stop
  const friends = time < at('settled')
  const bad = way === 'burnt' && stopped
  return (
    <g>
      <PlainWall tint={way === 'settled' ? '#4d5f9c' : undefined} />
      <Bench x={24} width={600} />
      {PLACES.slice(0, ends.length).map((x, i) => {
        const end = ends[i]!
        const state = way ? stateOf(end, now) : 'pending'
        return (
          <g key={x}>
            <MiniOven x={x} time={time} size={1.1} heat={state === 'pending' ? 1 : 0.25} />
            {state === 'fulfilled' && <Pizza x={x + 90} y={246} size={34} order={i as 0 | 1 | 2} baked={0.9} />}
            {state === 'rejected' && <g><Smoke time={time} amount={1} x={x + 90} y={236} /><Pizza x={x + 90} y={246} size={34} order={i as 0 | 1 | 2} baked={1.9} /></g>}
            <Buzzer x={x} y={78} state={state} time={time} size={0.92} opacity={ramp(time, 1 + i * 0.6)} />
          </g>
        )
      })}
      {friends ? (
        <g>
          {[ADA, LEO, MIA].map((look, i) => <Person key={look} x={712 + i * 92} y={362} look={look} time={time} scale={0.92} facing={-1} mood={bad ? -0.7 : stopped ? 1 : 0.4} arms={stopped && !bad ? 'wave' : 'down'} />)}
          {bad && <Mark x={804} y={110} ok={false} r={34} opacity={ramp(time, at('burnt') + 3)} />}
        </g>
      ) : way === 'settled' ? (
        <g>
          <Person x={712} y={362} look={OWNER} time={time} facing={1} mood={0.5} arms="point" />
          <g transform="translate(856 92)">
            <rect x={-80} y={0} width={160} height={176} rx={8} fill={color.woodDark} /><rect x={-70} y={8} width={140} height={160} rx={4} fill="#fffdf6" />
            <Word x={0} y={38} anchor="middle" text={w.book} size={25} room={128} weight={750} />
            {ends.map((end, i) => <g key={i}><Word x={-56} y={78 + i * 36} text={`Pizza ${i + 1}`} size={23} room={84} />{now >= end.at && <Mark x={48} y={70 + i * 36} ok={end.ok} r={14} />}</g>)}
          </g>
        </g>
      ) : <Person x={760} y={362} look={WAITER} time={time} facing={-1} mood={0.7} arms={way === 'cancel' ? 'hold' : 'point'} />}
      {way === 'cancel' && stopped && <Pizza x={760} y={292} size={34} order={0} baked={0.9} />}
    </g>
  )
}

function Alarm({ time }: Part) {
  const now = minuteOf('race', time)
  const ring = now >= 10
  return (
    <g>
      <PlainWall />
      <Bench x={60} width={540} />
      <MiniOven x={180} time={time} size={1.25} />
      <Buzzer x={180} y={74} state="pending" time={time} size={0.95} />
      <g transform={`translate(${ring ? Math.sin(time * 50) * 3 : 0} 0)`}><Gadget kind="clock" x={450} y={256} time={time} size={1.7} /></g>
      <Buzzer x={450} y={62} state={ring ? 'rejected' : 'pending'} time={time} size={0.95} />
      <Person x={780} y={362} look={WAITER} time={time} facing={-1} mood={ring ? -0.2 : 0.5} arms={ring ? 'wave' : 'down'} />
    </g>
  )
}

function Neighbors({ time, w }: Part) {
  const now = minuteOf('any', time)
  const found = now >= 5
  return (
    <g>
      <Street />
      {WAYS.any.ends.map((end, i) => {
        const state = stateOf(end, now)
        return (
          <g key={i}>
            <Home x={120 + i * 216} sign={fill(w.neighbor, { n: i + 1 })} tone={['#f0d9a8', '#e6c3b4', '#c9dbe6'][i]} />
            {state === 'pending' ? <Buzzer x={120 + i * 216} y={66} state="pending" time={time} size={0.8} /> : <Bubble x={120 + i * 216} y={104} text={end.ok ? w.yes : w.no} size={29} />}
          </g>
        )
      })}
      <Cook x={800} time={time} pose="standing" mood={found ? 1 : 0.1} />
      <rect x={708} y={COUNTER_Y} width={184} height={106} fill={color.counter} /><rect x={696} y={COUNTER_Y - 8} width={208} height={16} rx={4} fill="#eef4f2" />
      <Basil x={876} y={254} opacity={ramp(time, at('any') + 1 + 5 / 1.9)} />
    </g>
  )
}

function Basil({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d="M-15 0L-19-24H19L15 0Z" fill="#c4623f" /><path d="M0-24V-44" stroke={color.leaf} strokeWidth={5} />
      {[[-15, -46, -30], [15, -46, 30], [-9, -64, -12], [10, -65, 14]].map(([cx, cy, turn]) => <ellipse key={`${cx}${cy}`} cx={cx} cy={cy} rx={14} ry={10} transform={`rotate(${turn} ${cx} ${cy})`} fill={color.leaf} />)}
    </g>
  )
}

/** What each way was good for in the story. */
function Memory({ name, time }: { name: (typeof NAMES)[number]; time: number }) {
  if (name === 'Promise.all') return <g>{[0, 1, 2].map((i) => <Pizza key={i} x={(i - 1) * 58} y={12} size={26} order={i as 0 | 1 | 2} baked={0.9} />)}</g>
  if (name === 'allSettled') return <g transform="translate(0 2)"><rect x={-60} y={-36} width={120} height={72} rx={6} fill="#fffdf6" stroke={color.woodDark} strokeWidth={5} />{[0, 1, 2].map((i) => <Mark key={i} x={(i - 1) * 36} y={0} ok={i < 2} r={14} />)}</g>
  if (name === 'race') return <Gadget kind="clock" x={0} y={42} time={time} size={0.92} />
  return <Basil x={0} y={42} />
}

/** One buzzer has three faces. It leaves the first one only once. */
function States({ time }: Part) {
  const go = ramp(time, at('name') + 2.8, 0.8)
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      <Buzzer x={210} y={204} state="pending" time={time} size={1.8} />
      <Arrow from={[310, 176]} to={[430, 134]} width={7} grow={go} />
      <Arrow from={[310, 232]} to={[430, 274]} width={7} grow={go} />
      <Buzzer x={500} y={126} state="fulfilled" time={0} size={1.3} opacity={go} />
      <Buzzer x={500} y={284} state="rejected" time={0} size={1.3} opacity={go} />
      <OpenLock x={760} y={226} size={3} open={1 - ramp(time, at('name') + 5.8, 0.6)} opacity={ramp(time, at('name') + 5)} />
    </g>
  )
}

function StateNames({ time, w }: Part) {
  const start = at('name')
  return (
    <g>
      <Node x={150} y={452} width={210} height={76} size={31} text="pending" fill="#e3e8e6" opacity={ramp(time, start + 1.8)} />
      <Node x={430} y={416} width={230} height={56} size={30} text="fulfilled" fill="#dcefe4" stroke={color.leaf} opacity={ramp(time, start + 3)} />
      <Node x={430} y={488} width={230} height={56} size={30} text="rejected" fill="#fbe3de" stroke={color.sauce} opacity={ramp(time, start + 3.8)} />
      <Arrow from={[264, 440]} to={[304, 422]} opacity={ramp(time, start + 3)} /><Arrow from={[264, 464]} to={[304, 482]} opacity={ramp(time, start + 3.8)} />
      <Node x={756} y={452} width={330} height={76} size={29} text={w.once} fill="#fff3cf" opacity={ramp(time, start + 5.4)} />
    </g>
  )
}

/** How three buzzers look at the moment each way stops waiting. */
function Trio({ name, time, size, step }: { name: (typeof NAMES)[number]; time: number; size: number; step: number }) {
  const states: readonly State[] = { 'Promise.all': ['fulfilled', 'fulfilled', 'fulfilled'], allSettled: ['fulfilled', 'rejected', 'fulfilled'], race: ['pending', 'rejected', 'pending'], any: ['rejected', 'fulfilled', 'pending'] }[name] as State[]
  return <g>{states.map((state, i) => <g key={i} opacity={state === 'pending' ? 0.45 : 1}><Buzzer x={(i - 1) * step} y={0} state={state} time={state === 'pending' ? time : 0} size={size} /></g>)}</g>
}

function Four({ time, start }: { time: number; start: number }) {
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      {NAMES.map((name, i) => (
        <g key={name} transform={`translate(${140 + i * 227} 0)`} opacity={ramp(time, start + 0.4 + i * 0.8)}>
          <rect x={-104} y={70} width={208} height={226} rx={16} fill="#fff" fillOpacity={0.55} />
          <g transform="translate(0 206)"><Trio name={name} time={time} size={0.72} step={66} /></g>
          <Plate x={0} y={114} size={27} text={name} />
          {i > 1 && <path d="M0 250V274M-12 262L0 250L12 262" stroke={color.ink} strokeWidth={6} strokeLinecap="round" fill="none" />}
        </g>
      ))}
    </g>
  )
}
