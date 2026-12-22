import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, follow, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Fog, type Ground, groundX, groundY, OvenKnob, Valley } from '../../../shop/Machine'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import { Dials } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { descend, hillLoss, HILLS, hillSlope, KNOB, loss, RATES, START, tries } from './descent'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

const VALLEY: Ground = { height: loss, from: KNOB.min, to: KNOB.max, left: 90, right: 870, low: 338, unit: 2.75 }
const HILL: Ground = { height: hillLoss, from: HILLS.from, to: HILLS.to, left: 60, right: 900, low: 344, unit: 2.75 }
const WALKER = 0.46

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('fog') ? <Oven {...part} />
        : time >= at('millions') && time < at('try') ? <Millions {...part} />
        : time >= at('try') && time < at('hollow') ? <Oven {...part} />
        : time >= at('hollow') && time < at('recap') ? <Hollow {...part} />
        : <Walk {...part} />}
      {time >= at('name') && <Plate x={480} y={44} size={33} text="Gradient descent" opacity={show('name', 'millions') + show('recap')} />}
      <Board>
        {time < at('score') ? <Settings {...part} />
          : time < at('fog') ? <Score {...part} />
          : time < at('step') ? <Meaning {...part} />
          : time < at('name') ? <Steps {...part} />
          : time < at('millions') ? <Compare {...part} />
          : time < at('try') ? <Turned {...part} />
          : time < at('hollow') ? <Everything {...part} />
          : time < at('recap') ? <HollowSteps {...part} />
          : <Steps {...part} />}
      </Board>
      <Cut time={time} at={[at('fog'), at('step'), at('big'), at('small'), at('name'), at('millions'), at('try'), at('hollow'), at('recap')]} />
    </>
  )
}

/** Pale when the knob is low, golden at the best place, burnt when it is high. */
const bakedAt = (knob: number) => (knob <= KNOB.best ? 0.1 + 0.9 * (knob / KNOB.best) : 1 + (knob - KNOB.best) / (KNOB.max - KNOB.best))

const tryKnob = (time: number) => clamp(Math.floor((time - at('try') - 0.5) / 0.42) + 1, 1, 12)

function Oven({ time, w }: Part) {
  const testing = time >= at('try')
  const t = time - at('open')
  const knob = testing
    ? tryKnob(time)
    : time < at('score') ? follow([[0.4, 0], [2.2, 10], [3.6, 3], [4.8, 8], [6, 1]], t, ease) : START
  const out = testing ? 1 : ramp(time, at('score') + 1, 0.8)
  const pizzaKnob = testing ? knob : START
  return (
    <g>
      <PlainWall tint="#e8c9a0" />
      <Cook x={250} time={time} pose={testing || time < at('score') ? 'reaching' : 'standing'} look={0.9} mood={testing ? 0.2 : time < at('score') ? 0 : out > 0.6 ? -0.8 : 0.4} />
      <Bench x={150} width={430} />
      <rect x={392} y={26} width={196} height={206} rx={14} fill="#0d231e" opacity={0.18} />
      <rect x={386} y={20} width={196} height={206} rx={14} fill="#dbe6e7" stroke="#a9bcc1" strokeWidth={3} />
      <OvenKnob x={484} y={130} r={52} value={knob} max={KNOB.max} />
      <path d="M582 150H640" stroke="#7f959b" strokeWidth={9} />
      <OvenAt x={790} scale={0.92} time={time} heat={0.45 + knob / 14}>
        {!testing && <Pizza x={818} y={252} size={30} order={0} baked={0.2} />}
      </OvenAt>
      {out > 0 && <Pizza x={mix(700, 352, out)} y={COUNTER_Y - 14} size={46} order={0} baked={bakedAt(pizzaKnob)} />}
      <Person x={70} y={364} look={2} time={time} mood={testing ? 0 : out > 0.6 ? -0.8 : 0.4} />
      <Bubble x={250} y={88} text={w.where} opacity={during(script, time, 'open', 'score')} />
    </g>
  )
}

const knobX = (knob: number) => 70 + knob * 62

/** The knob as a line of numbers. */
function KnobLine({ y, w }: { y: number; w: Part['w'] }) {
  return (
    <g>
      <path d={`M${knobX(0)} ${y}H${knobX(12)}`} stroke={color.muted} strokeWidth={5} strokeLinecap="round" />
      {Array.from({ length: 13 }, (_, i) => (
        <g key={i}>
          <circle cx={knobX(i)} cy={y} r={6} fill={color.ink} />
          <text x={knobX(i)} y={y + 34} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{i}</text>
        </g>
      ))}
      <text x={knobX(12) + 26} y={y + 8} fontSize={23} fontWeight={700} fill={color.inkSoft}>{w.knob}</text>
    </g>
  )
}

function Settings({ time, w }: Part) {
  return (
    <g>
      <KnobLine y={476} w={w} />
      {Array.from({ length: 13 }, (_, i) => (
        <text key={i} x={knobX(i)} y={440 + Math.sin(time * 4 + i) * 4} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={i < 12 ? ramp(time, at('open') + 0.6 + i * 0.25) : 0}>?</text>
      ))}
    </g>
  )
}

const BAR = { x: 330, width: 560, max: 75 }
function Score({ time, w }: Part) {
  const value = loss(START)
  const grow = ramp(time, at('score') + 3.4, 1.4)
  const x = BAR.x + (value / BAR.max) * BAR.width * grow
  return (
    <g>
      <Pizza x={96} y={452} size={54} order={0} baked={bakedAt(START)} />
      <text x={176} y={424} fontSize={26} fontWeight={700} fill={color.ink}>{w.bad}</text>
      <rect x={BAR.x} y={442} width={BAR.width} height={34} rx={8} fill={color.track} />
      <rect x={BAR.x} y={442} width={Math.max(0, x - BAR.x)} height={34} rx={8} fill={color.sauce} />
      <text x={BAR.x} y={508} fontSize={23} fontWeight={650} fill={color.inkSoft}>0 {w.perfect}</text>
      <text x={BAR.x + BAR.width} y={508} fontSize={23} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.awful}</text>
      <text x={x} y={428} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={grow}>{Math.round(value * grow)}</text>
    </g>
  )
}

/** Where the cook is during a walk, and which steps are done. */
interface Trip { path: number[]; from: number; seconds: number; hop: boolean }
function trip(time: number): Trip {
  if (time >= at('recap')) return { path: descend(START, RATES.good, 10), from: at('recap') + 0.6, seconds: 0.5, hop: false }
  if (time >= at('name')) return { path: descend(START, RATES.good, 1), from: at('name') + 5.4, seconds: 1.6, hop: false }
  if (time >= at('small')) return { path: descend(START, RATES.small, 10), from: at('small') + 0.4, seconds: 0.45, hop: false }
  if (time >= at('big')) return { path: descend(START, RATES.big, 10), from: at('big') + 0.4, seconds: 0.62, hop: true }
  if (time >= at('step')) return { path: descend(START, RATES.good, 4), from: at('step') + 0.8, seconds: 1.5, hop: false }
  return { path: [START], from: time, seconds: 1, hop: false }
}

function place(trip: Trip, time: number) {
  const t = clamp((time - trip.from) / trip.seconds, 0, trip.path.length - 1)
  const done = Math.floor(t)
  const a = trip.path[done]!
  const b = trip.path[done + 1] ?? a
  // Walk for the first part of each step, then stand still and feel the ground.
  const move = ease(clamp((t - done) / 0.72))
  return { x: mix(a, b, move), done, moving: t > 0 && a !== b && t - done < 0.72, move, from: a, to: b }
}

function Walk({ time, w }: Part) {
  const now = trip(time)
  const p = place(now, time)
  const x = groundX(VALLEY, p.x)
  const [ya, yb] = [groundY(VALLEY, p.from), groundY(VALLEY, p.to)]
  const y = now.hop ? mix(ya, yb, p.move) - Math.sin(p.move * Math.PI) * 70 : groundY(VALLEY, p.x)
  const intro = time < at('feel')
  const feeling = time >= at('feel') && time < at('step')
  const big = now.hop
  const small = time >= at('small') && time < at('name')
  const named = time >= at('name') && time < at('millions')
  const fog = intro ? ramp(time, at('fog') + 5.6, 1.4) : 1
  const finished = p.done === now.path.length - 1
  const tilt = feeling ? Math.sin(time * 3) * 7 : 0
  const goal = groundX(VALLEY, KNOB.best)
  const goalY = groundY(VALLEY, KNOB.best)
  return (
    <g>
      <Valley ground={VALLEY}>
        {now.path.slice(0, p.done + 1).map((v, i) => (now.path.length > 1 ? <Flag key={i} x={groundX(VALLEY, v)} y={groundY(VALLEY, v)} n={i} show={!small || i === 0 || i === 10} /> : null))}
        {intro && (
          <g>
            <Pizza x={goal} y={goalY - 16} size={36} order={0} baked={1} steam={time} />
            <Pizza x={groundX(VALLEY, 0.7)} y={groundY(VALLEY, 0.7) - 14} size={28} order={0} baked={0.1} />
            <Pizza x={groundX(VALLEY, 11.4)} y={groundY(VALLEY, 11.4) - 14} size={28} order={0} baked={1.95} />
          </g>
        )}
        <Walker x={intro ? groundX(VALLEY, 2.4) : x} y={intro ? groundY(VALLEY, 2.4) : y} time={time} walking={p.moving} facing={p.to >= p.from ? 1 : -1} turn={tilt}
          mood={big ? -0.6 : small ? -0.4 : finished ? 1 : 0.5} opacity={intro ? ramp(time, at('fog') + 3.4) : 1} />
        {intro && <Bubble x={goal} y={goalY - 48} text={w.best} opacity={ramp(time, at('fog') + 4.2) * (1 - ramp(time, at('fog') + 6.4, 0.6))} />}
      </Valley>
      <Fog x={intro ? groundX(VALLEY, 2.4) : x} y={(intro ? groundY(VALLEY, 2.4) : y) - 36} r={big ? 170 : 150} time={time} opacity={fog * (named ? 0.55 : big ? 0.8 : 0.95)} />
      {feeling && (
        <g opacity={ramp(time, at('feel') + 1.6)}>
          <Arrow from={[x + 34, y + 34]} to={[x + 84, y + 100]} width={8} stroke={color.leaf} grow={0.75 + 0.25 * Math.sin(time * 4)} />
          <Node x={x + 162} y={y + 74} text={w.down} size={25} fill={color.leaf} ink="#fff" />
          <Mark x={x + 162} y={y + 34} ok r={14} />
        </g>
      )}
      <Bubble x={x} y={y - 88} text={w.again} opacity={big && p.done > 0 && p.done < 10 && !p.moving ? 1 : 0} />
      <Bubble x={x} y={y - 88} shift={40} text={w.slow} opacity={small ? ramp(time, at('small') + 4.6) : 0} />
      <Bubble x={x} y={y - 88} text={w.home} opacity={time >= at('recap') ? ramp(time, at('recap') + 5) : 0} />
      {named && (
        <g>
          <g opacity={ramp(time, at('name') + 2)}>
            <path d={`M${goal + 60} ${goalY}V${y}`} stroke={color.sauce} strokeWidth={6} strokeDasharray="4 11" strokeLinecap="round" />
            <path d={`M${x + 40} ${y}H${goal + 74}`} stroke={color.sauce} strokeWidth={4} strokeDasharray="4 11" strokeLinecap="round" />
            <Plate x={goal + 130} y={(goalY + y) / 2} size={27} text="loss" fill={color.sauce} />
          </g>
          <g opacity={ramp(time, at('name') + 5.6)}>
            <Plate x={152} y={306} size={25} text="learning rate" fill="#2f6f94" />
            <path d={`M${groundX(VALLEY, now.path[0]!)} 262H${groundX(VALLEY, now.path[1]!)}`} stroke="#2f6f94" strokeWidth={7} strokeLinecap="round" />
            <path d={`M${groundX(VALLEY, now.path[0]!)} 250V274M${groundX(VALLEY, now.path[1]!)} 250V274`} stroke="#2f6f94" strokeWidth={5} strokeLinecap="round" />
          </g>
        </g>
      )}
    </g>
  )
}

function Walker({ x, y, time, walking, facing = 1, turn = 0, mood, opacity = 1 }: {
  x: number; y: number; time: number; walking: boolean; facing?: number; turn?: number; mood: number; opacity?: number
}) {
  return (
    <g transform={`translate(${x} ${y + 3}) rotate(${turn})`}>
      <Person x={0} y={0} look={OWNER} time={time} mood={mood} walking={walking} facing={facing} scale={WALKER} opacity={opacity} />
    </g>
  )
}

function Flag({ x, y, n, show }: { x: number; y: number; n: number; show: boolean }) {
  if (!show) return null
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy={17} r={14} fill="#fffdf6" stroke={color.ink} strokeWidth={2.5} />
      <text y={24} fontSize={20} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
    </g>
  )
}

/** Left and right is the knob, high is bad. */
function Meaning({ time, w }: Part) {
  const feel = time >= at('feel')
  const knob = feel ? START + 0.35 * Math.sin((time - at('feel')) * 1.6) : follow([[at('fog') + 0.6, 0], [at('fog') + 3, 12], [at('fog') + 5, 6]], time, ease)
  return (
    <g>
      <KnobLine y={476} w={w} />
      <g transform={`translate(${knobX(knob)} 476)`}>
        <path d="M0-12L-15-38H15Z" fill={color.sauce} />
        <Pizza x={0} y={-62} size={34} order={0} baked={bakedAt(knob)} />
      </g>
      {feel && (
        <g opacity={ramp(time, at('feel') + 2)}>
          <Arrow from={[knobX(2)+ 20, 430]} to={[knobX(5), 430]} width={7} stroke={color.leaf} />
          <text x={knobX(5) + 22} y={438} fontSize={25} fontWeight={700} fill={color.leaf}>{w.down}</text>
        </g>
      )}
      {!feel && <text x={knobX(KNOB.best) + 62} y={424} fontSize={25} fontWeight={700} fill={color.leaf} opacity={ramp(time, at('fog') + 5)}>{w.best}</text>}
    </g>
  )
}

/** One bar for every place on the walk: how bad the pizza was there. */
function Steps({ time, w }: Part) {
  const now = trip(time)
  const { done } = place(now, time)
  const few = now.path.length < 8
  const pitch = few ? 128 : 66
  const width = few ? 84 : 50
  return (
    <g>
      <text x={28} y={414} fontSize={24} fontWeight={650} fill={color.ink}>{w.bad}</text>
      <text x={28} y={531} fontSize={22} fontWeight={650} fill={color.inkSoft}>{few ? w.start : w.step}</text>
      {now.path.map((x, i) => {
        const value = loss(x)
        const height = (value / 53) * 86
        const cx = 252 + i * pitch
        const shown = i <= done ? ramp(time, now.from + i * now.seconds - 0.1, 0.3) : 0
        return (
          <g key={i}>
            <rect x={cx - width / 2} y={506 - 86} width={width} height={86} rx={6} fill={color.track} />
            <g opacity={shown}>
              <rect x={cx - width / 2} y={506 - height * shown} width={width} height={height * shown} rx={5} fill={value > 30 ? color.sauce : value > 8 ? '#d9930d' : color.leaf} />
              <text x={cx} y={506 - height - 8} fontSize={few ? 28 : 23} fontWeight={750} textAnchor="middle" fill={color.ink}>{Math.round(value)}</text>
            </g>
            <text x={cx} y={530} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{i}</text>
          </g>
        )
      })}
    </g>
  )
}

/** The same ten steps with three step sizes. */
function Compare({ time, w }: Part) {
  const rows = [{ name: w.small, rate: RATES.small }, { name: w.good, rate: RATES.good }, { name: w.big, rate: RATES.big }]
  return (
    <g>
      <text x={930} y={395} fontSize={23} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.after}</text>
      {rows.map((row, i) => {
        const path = descend(START, row.rate, 10)
        const y = 426 + i * 44
        const t = clamp((time - at('name') - 1 - i * 0.5) / 5) * 10
        const X = (knob: number) => 236 + knob * 46
        const k = Math.floor(t)
        const x = mix(path[k]!, path[Math.min(10, k + 1)]!, ease(t - k))
        const end = Math.round(loss(path[10]!))
        return (
          <g key={row.name}>
            <text x={28} y={y + 9} fontSize={25} fontWeight={650} fill={color.ink}>{row.name}</text>
            <rect x={X(0)} y={y - 5} width={46 * 12} height={10} rx={5} fill={color.track} />
            <path d={`M${X(KNOB.best)} ${y - 17}V${y + 17}`} stroke={color.leaf} strokeWidth={5} strokeLinecap="round" />
            {path.slice(0, k + 1).map((v, n) => <circle key={n} cx={X(v)} cy={y} r={6} fill={color.ink} opacity={0.35} />)}
            <circle cx={X(x)} cy={y} r={12} fill={i === 1 ? color.leaf : color.sauce} stroke="#fff" strokeWidth={3} />
            <g opacity={ramp(t, 9, 1)}>
              <text x={890} y={y + 11} fontSize={30} fontWeight={750} textAnchor="end" fill={color.ink}>{end}</text>
              <Mark x={917} y={y} ok={i === 1} r={13} />
            </g>
          </g>
        )
      })}
    </g>
  )
}

/** Every dial has its own best place, and all of them move there together. */
const dialAt = (i: number, amount: number) => mix(((i * 97) % 260) - 130, ((i * 61) % 200) - 100, amount)
const rounds = (time: number) => {
  const t = clamp((time - at('millions') - 1.2) / 1.1, 0, 7)
  return Math.floor(t) + ease(clamp((t % 1) / 0.6))
}

function Millions({ time, w }: Part) {
  const amount = 1 - 0.62 ** rounds(time)
  return (
    <g>
      <PlainWall tint="#c5d3e8" />
      <Dials x={246} y={26} columns={15} rows={7} step={44} turn={(i) => dialAt(i, amount)} />
      <Person x={122} y={364} look={OWNER} time={time} mood={0.9} arms="point" />
      <Bubble x={122} y={148} shift={18} text={w.all} opacity={ramp(time, at('millions') + 4.4)} />
    </g>
  )
}

function Turned({ time, w }: Part) {
  const n = rounds(time)
  return (
    <g>
      <text x={28} y={414} fontSize={25} fontWeight={650} fill={color.ink}>{w.bad}</text>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        // How bad it is grows with the square of the distance, like in the valley.
        const height = 100 * (0.06 + 0.94 * 0.62 ** (2 * i))
        const shown = i ? ramp(n, i - 0.4, 0.4) : 1
        return (
          <g key={i}>
            <rect x={250 + i * 84} y={506 - height * shown} width={62} height={height * shown} rx={6} fill={i > 4 ? color.leaf : i > 1 ? '#d9930d' : color.sauce} />
            <text x={281 + i * 84} y={531} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.inkSoft} opacity={shown}>{i}</text>
          </g>
        )
      })}
    </g>
  )
}

function Everything({ time, w, lang }: Part) {
  const knob = tryKnob(time)
  return (
    <g>
      {[1, 2, 6].map((knobs, i) => {
        const y = 406 + i * 50
        const shown = ramp(time, at('try') + [0.2, 4.4, 5.6][i]!)
        const count = tries(knobs)
        return (
          <g key={knobs} opacity={shown}>
            <RowLabel y={y + 9}>{knobs === 1 ? w.one : fill(w.knobs, { n: knobs })}</RowLabel>
            {i === 0
              ? Array.from({ length: 12 }, (_, k) => k + 1).map((k) => (k <= knob ? <Pizza key={k} x={216 + k * 35} y={y} size={16} order={0} baked={bakedAt(k)} /> : <circle key={k} cx={216 + k * 35} cy={y} r={5} fill={color.muted} />))
              : <g>
                <rect x={236} y={y - 15} width={440} height={30} rx={7} fill={color.track} />
                <rect x={236} y={y - 15} width={i === 1 ? 5 : 440 * shown} height={30} rx={3} fill={i === 1 ? '#d9930d' : color.sauce} />
              </g>}
            <text x={932} y={y + 10} fontSize={29} fontWeight={750} textAnchor="end" fill={i === 2 ? color.sauce : color.ink}>{formatNumber(count, lang)} <tspan fontSize={22} fontWeight={650}>{w.pizzas}</tspan></text>
          </g>
        )
      })}
    </g>
  )
}

const hillTrip = (): Trip => ({ path: descend(HILLS.start, HILLS.rate, 7, hillSlope), from: at('hollow') + 0.4, seconds: 0.45, hop: false })

function Hollow({ time, w }: Part) {
  const p = place(hillTrip(), time)
  const [x, y] = [groundX(HILL, p.x), groundY(HILL, p.x)]
  const clear = ramp(time, at('hollow') + 4.6, 1.2)
  const [dx, dy] = [groundX(HILL, 9.1), groundY(HILL, 9.1)]
  return (
    <g>
      <Valley ground={HILL}>
        <Pizza x={dx} y={dy - 14} size={34} order={0} baked={1} steam={time} />
        <Walker x={x} y={y} time={time} walking={p.moving} mood={clear > 0.5 ? -0.4 : 0.6} facing={1} />
      </Valley>
      <Fog x={x} y={y - 36} r={140} time={time} opacity={0.96 - clear * 0.72} />
      <Bubble x={x} y={y - 88} text={w.here} opacity={ramp(time, at('hollow') + 3)} />
      <Bubble x={dx} y={dy - 46} text={w.lower} opacity={clear} />
    </g>
  )
}

function HollowSteps({ time, w }: Part) {
  const clear = ramp(time, at('hollow') + 5)
  const p = place(hillTrip(), time)
  const rows = [{ value: hillLoss(p.x), label: w.here, shown: 1 }, { value: hillLoss(9.1), label: w.lower, shown: clear }]
  return (
    <g>
      {rows.map((row, i) => {
        const y = 420 + i * 66
        const width = (row.value / 64) * 540
        return (
          <g key={i} opacity={row.shown}>
            <RowLabel y={y + 9}>{row.label}</RowLabel>
            <rect x={270} y={y - 22} width={560} height={44} rx={8} fill={color.track} />
            <rect x={270} y={y - 22} width={width * row.shown} height={44} rx={8} fill={i ? color.leaf : '#d9930d'} />
            <text x={900} y={y + 11} fontSize={33} fontWeight={750} textAnchor="end" fill={color.ink}>{Math.round(row.value)}</text>
          </g>
        )
      })}
    </g>
  )
}
