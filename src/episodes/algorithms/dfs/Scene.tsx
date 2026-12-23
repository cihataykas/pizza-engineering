import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { CellarFloor, Chalk, CopperPan, MapText, NumberDisc } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
type Point = readonly [x: number, y: number]

/** Place 0 is the door. The others are the crossings. The pan lies at 9. */
const PLACES: readonly Point[] = [[84, 196], [250, 196], [250, 74], [420, 74], [600, 74], [420, 196], [600, 196], [790, 196], [250, 312], [600, 312]]
const PAN = 9
const CORRIDORS: readonly (readonly [number, number])[] = [[0, 1], [1, 2], [1, 5], [1, 8], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [6, 9]]

/** At each crossing the waiter tries up, right, down and left, in this order. */
const direction = ([x, y]: Point, [nx, ny]: Point) => (ny < y ? 0 : nx > x ? 1 : ny > y ? 2 : 3)
const neighbors = (place: number) => PLACES.map((_, other) => other)
  .filter((other) => CORRIDORS.some(([a, b]) => (a === place && b === other) || (b === place && a === other)))
  .sort((a, b) => direction(PLACES[place]!, PLACES[a]!) - direction(PLACES[place]!, PLACES[b]!))

/** The thread after each step, from the door to the place where the waiter stands. */
interface Step { thread: readonly number[]; from: number; place: number; back: boolean; marked: readonly number[] }

function dfs(start: number, goal: number): Step[] {
  const steps: Step[] = []
  const marked: number[] = []
  const thread: number[] = []
  const visit = (place: number): boolean => {
    const from = thread.at(-1) ?? place
    marked.push(place)
    thread.push(place)
    steps.push({ thread: [...thread], from, place, back: false, marked: [...marked] })
    if (place === goal) return true
    for (const next of neighbors(place)) {
      if (marked.includes(next)) continue
      if (visit(next)) return true
      thread.pop()
      steps.push({ thread: [...thread], from: next, place, back: true, marked: [...marked] })
    }
    return false
  }
  visit(start)
  return steps
}
const STEPS = dfs(0, PAN)
const FOUND = STEPS.at(-1)!.thread

/** The way with the fewest corridors, to compare. */
function shortest(start: number, goal: number): number[] {
  const line = [[start]]
  const marked = new Set([start])
  while (line.length > 0) {
    const way = line.shift()!
    if (way.at(-1) === goal) return way
    for (const next of neighbors(way.at(-1)!)) if (!marked.has(next)) { marked.add(next); line.push([...way, next]) }
  }
  return []
}
const SHORT = shortest(0, PAN)

/** When the walk to each place begins. */
const FIRST_BACK = STEPS.findIndex((step) => step.back)
const STARTS = STEPS.map((_, i) => (i < FIRST_BACK ? at('thread') + 0.3 + i * 1.05 : [at('back') + 1, at('back') + 3.6][i - FIRST_BACK] ?? at('found') + 0.3 + (i - FIRST_BACK - 2) * 1.15))
const REPLAY = STEPS.map((_, i) => at('name') + 0.3 + i * 0.55)
const CALLS = STEPS.map((_, i) => at('call') + 0.3 + i * 0.55)
const RECAP = STEPS.map((_, i) => at('recap') + 0.1 + i * 0.42)

/** Without a plan the waiter comes back to crossing 1. */
const LOOP = [1, 2, 3, 5, 1]
const LOOP_STARTS = LOOP.map((_, i) => at('loop') + 0.2 + (i - 1) * 1.05)

const between = (a: number, b: number, go: number): Point => [mix(PLACES[a]![0], PLACES[b]![0], go), mix(PLACES[a]![1], PLACES[b]![1], go)]
const path = (points: readonly Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')

/** The stones of a corridor, from almost black to bright. */
const floor = (light: number) => `rgb(${mix(48, 205, light)} ${mix(27, 182, light)} ${mix(24, 152, light)})`

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  if (time >= at('real') && time < at('longer')) return <Folders time={time} w={w} />

  const starts = time < at('name') ? STARTS : time < at('call') ? REPLAY : time < at('real') ? CALLS : time < at('recap') ? undefined : RECAP
  const plan = time >= at('thread')
  const seconds = starts === STARTS ? 0.8 : 0.36
  const k = !plan ? -1 : starts ? Math.max(0, STEPS.findLastIndex((_, i) => starts[i]! <= time)) : STEPS.length - 1
  const step = STEPS[k]
  const go = step ? (starts ? ramp(time, starts[k]!, seconds) : 1) : 0
  const loop = Math.max(0, LOOP_STARTS.findLastIndex((start) => start <= time))
  const here = step ? between(step.from, step.place, go)
    : time < at('light') ? PLACES[0]!
    : time < at('loop') ? between(0, 1, ramp(time, at('light') + 0.4, 1.2))
    : between(LOOP[Math.max(0, loop - 1)]!, LOOP[loop]!, loop === 0 ? 1 : ramp(time, LOOP_STARTS[loop]!, 0.9))
  const longer = time >= at('longer') && time < at('recap')
  const near = (place: number) => Math.hypot(PLACES[place]![0] - here[0], PLACES[place]![1] - here[1])
  /** How well a corridor can be seen: the lamp, and the places that have been visited. */
  const lit = (a: number, b: number) => {
    if (time < at('light')) return 0.35 + 0.35 * ramp(time, at('open') + 1 + a * 0.4)
    if (longer) return 0.85
    const lamp = Math.max(near(a), near(b)) < 200 && Math.min(near(a), near(b)) < 60 ? 0.85 : 0
    const been = step ? (step.marked.includes(a) && step.marked.includes(b) ? 0.7 : 0) : time >= at('loop') && LOOP.slice(0, loop + 1).includes(a) && LOOP.slice(0, loop + 1).includes(b) ? 0.6 : 0
    return Math.max(0.16, lamp, been)
  }
  const seen = (place: number) => place === 0 || time < at('light') || longer || near(place) < 60 || (step ? step.marked.slice(0, go < 0.7 && !step.back ? -1 : undefined).includes(place) : time >= at('loop') && LOOP.slice(0, loop).includes(place))
  const thread = step ? (step.back ? [...step.thread.map((p) => PLACES[p]!), here] : [...step.thread.slice(0, -1).map((p) => PLACES[p]!), here]) : []
  const dead = step?.back && !STEPS[k - 1]!.back && starts === STARTS
  const atPan = plan && step?.place === PAN && go > 0.9
  const deadSoon = starts === STARTS && step && !step.back && step.place !== PAN && neighbors(step.place).length === 1 && step.place !== 0 && go > 0.9
  const again = !plan && time > LOOP_STARTS.at(-1)! + 0.8

  return (
    <>
      <CellarFloor />
      {CORRIDORS.map(([a, b]) => <path key={`${a}-${b}`} d={path([PLACES[a]!, PLACES[b]!])} stroke="#2a1512" strokeWidth={62} strokeLinecap="round" />)}
      {[...CORRIDORS].sort(([a, b], [c, d]) => lit(a, b) - lit(c, d)).map(([a, b]) => <path key={`${a}-${b}`} d={path([PLACES[a]!, PLACES[b]!])} stroke={floor(lit(a, b))} strokeWidth={50} strokeLinecap="round" />)}
      <Glow at={here} on={time < at('light') || longer ? 0.5 : 1} />
      {CORRIDORS.map(([a, b]) => lit(a, b) > 0.5 && <path key={`${a}-${b}`} d={path([PLACES[a]!, PLACES[b]!])} stroke="#a78f72" strokeWidth={3} strokeDasharray="5 22" opacity={0.7} />)}
      {longer && <path d={path(SHORT.map((p) => [PLACES[p]![0] + 9, PLACES[p]![1] + 9]))} pathLength={1} strokeDasharray={`${ramp(time, at('longer') + 3.6, 1.4)} 2`} stroke={color.leaf} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={time > at('longer') + 3.6 ? 1 : 0} />}
      {thread.length > 1 && <path d={path(longer ? thread.map(([x, y]) => [x - 5, y - 5]) : thread)} stroke={color.sauce} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      <Hatch />
      {PLACES.map(([x, y], place) => {
        if (place === 0 || place === PAN) return null
        const visible = seen(place) ? 1 : 0
        const marked = plan && (step!.marked.includes(place) && visible)
        const twice = again && place === 1
        return (
          <g key={place} opacity={visible}>
            <NumberDisc x={x} y={y} r={19} text={`${place}`} fill={twice ? color.sauce : marked ? '#fff' : '#f3e6cf'} ink={twice ? '#fff' : color.ink} stroke={color.ink} />
            {marked && <Chalk x={x + 33} y={y - 13} />}
          </g>
        )
      })}
      {(atPan || longer) && <CopperPan x={PLACES[PAN]![0]} y={PLACES[PAN]![1]} size={1.05} />}
      <Person x={here[0] - 42} y={here[1] + 32} look={WAITER} time={time} scale={0.5} mood={atPan || longer ? 1 : again || deadSoon ? -0.8 : 0.3} arms="point" walking={go > 0.02 && go < 0.98 || (!plan && time >= at('light') && !PLACES.some((_, p) => near(p) < 2))} />
      <Bubble x={PLACES[0]![0] - 42 + 14} y={130} shift={26} text={w.where} size={22} opacity={show('open', 'light')} />
      <MapText x={here[0] + 96} y={here[1] + 60} text={w.again} size={23} fill={color.sauce} opacity={again ? ramp(time, LOOP_STARTS.at(-1)! + 0.8, 0.3) * show('loop', 'thread') : 0} />
      <MapText x={here[0] + (here[0] > 700 ? 30 : 116)} y={here[1] - (here[0] > 700 ? 58 : 0)} text={w.dead} size={23} fill={color.sauce} opacity={deadSoon ? ramp(time, starts![k]! + 0.75, 0.25) : 0} />
      <MapText x={here[0] + 116} y={here[1] - 14} text={w.got} size={23} fill={color.leaf} opacity={atPan && starts === STARTS ? ramp(time, STARTS.at(-1)! + 0.75, 0.3) : 0} />
      <Plate x={840} y={50} size={34} text="DFS" opacity={show('name', 'longer') + show('recap')} />
      <Plate x={796} y={112} size={24} text="Depth-first search" opacity={ramp(time, at('name') + 1.2) * show('name', 'call')} />
      <Plate x={840} y={112} size={28} text="Stack" fill={color.sauce} opacity={show('call', 'real')} />
      <Plate x={840} y={300} size={28} text="Stack" fill={color.sauce} opacity={ramp(time, at('name') + 4) * show('name', 'call')} />

      <Board>
        {time < at('light') ? <Lost time={time} />
          : time < at('loop') ? <Which time={time} />
          : time < at('thread') ? <Round loop={loop} time={time} />
          : time < at('call') ? <Thread w={w} step={step!} go={go} dead={Boolean(dead)} />
          : time < at('real') ? <Nested w={w} step={step!} go={go} />
          : time < at('recap') ? <Compare time={time} w={w} />
          : <Deep w={w} step={step!} />}
      </Board>
      <Cut time={time} at={[at('thread'), at('name'), at('call'), at('real'), at('longer'), at('recap')]} />
    </>
  )
}

/** The light of the lamp. */
function Glow({ at: [x, y], on }: { at: Point; on: number }) {
  return (
    <g opacity={on}>
      <circle cx={x} cy={y} r={120} fill="url(#lamp)" />
      <circle cx={x} cy={y} r={66} fill="#ffe7a8" opacity={0.22} />
    </g>
  )
}

/** The way out of the cellar, where the thread is tied. */
function Hatch() {
  const [x, y] = PLACES[0]!
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-24} y={-26} width={50} height={52} rx={4} fill={color.woodDark} stroke={color.ink} strokeWidth={3} />
      <rect x={-16} y={-19} width={34} height={38} rx={2} fill="#fff0c9" />
      <path d="M-16-8H18M-16 3H18M-16 14H18" stroke={color.wood} strokeWidth={4} />
    </g>
  )
}

function Lost({ time }: { time: number }) {
  return (
    <g>
      <CopperPan x={160} y={448} size={1.9} opacity={ramp(time, at('open') + 0.4)} />
      <Arrow from={[260, 453]} to={[330, 453]} grow={ramp(time, at('open') + 1.4)} width={6} />
      {PLACES.slice(1).map((_, i) => <Node key={i} x={390 + i * 62} y={453} width={52} height={62} size={34} text="?" fill={color.track} opacity={ramp(time, at('open') + 1.8 + i * 0.35)} />)}
    </g>
  )
}

/** At crossing 1 there are three ways, and nobody knows what comes after them. */
function Which({ time }: { time: number }) {
  return (
    <g opacity={ramp(time, at('light') + 1.6)}>
      <NumberDisc x={400} y={453} r={30} text="1" fill="#f3e6cf" ink={color.ink} stroke={color.ink} />
      <path d="M440 453H470V410H500M470 453H500M470 453V496H500" stroke={color.ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" fill="none" />
      {['↑', '→', '↓'].map((sign, i) => (
        <g key={sign} opacity={ramp(time, at('light') + 1.9 + i * 0.4)}>
          <Node x={540} y={410 + i * 43} width={66} height={36} size={26} text={sign} fill={color.cheese} />
          <text x={596} y={420 + i * 43} fontSize={28} fontWeight={750} fill={color.ink}>?</text>
        </g>
      ))}
    </g>
  )
}

function Round({ loop, time }: { loop: number; time: number }) {
  return (
    <g>
      {LOOP.map((place, i) => {
        const shown = i === 0 ? 1 : i <= loop ? ramp(time, LOOP_STARTS[i]! + 0.7, 0.3) : 0
        return (
          <g key={i} opacity={shown}>
            {i > 0 && <Arrow from={[90 + i * 150, 440]} to={[146 + i * 150, 440]} width={6} />}
            <NumberDisc x={190 + i * 150} y={440} r={34} text={`${place}`} fill={place === 1 ? color.sauce : '#f3e6cf'} ink={place === 1 ? '#fff' : color.ink} stroke={color.ink} />
          </g>
        )
      })}
      <path d="M790 484V512H190V484" stroke={color.sauce} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" fill="none" opacity={ramp(time, LOOP_STARTS.at(-1)! + 0.9, 0.3)} />
    </g>
  )
}

const nameOf = (place: number, w: Words) => (place === 0 ? w.door : `${place}`)

/** The thread as a chain. A new place comes to the end, and only the last one can go away again. */
function Thread({ w, step, go, dead }: { w: Words; step: Step; go: number; dead: boolean }) {
  const chain = step.back ? [...step.thread, step.from] : step.thread
  return (
    <g>
      <text x={30} y={462} fontSize={fitSize(w.thread, 28, 110)} fontWeight={650} fill={color.ink}>{w.thread}</text>
      {chain.map((place, i) => {
        const last = i === chain.length - 1
        const x = i === 0 ? 210 : 220 + i * 106
        const shown = !last || i === 0 ? 1 : step.back ? 1 - go : ramp(go, 0.4, 0.5)
        const top = step.back ? i === chain.length - 2 : last
        return (
          <g key={place} opacity={shown}>
            {i > 0 && <path d={`M${x - (i === 1 ? 73 : 70)} 453H${x - 36}`} stroke={color.sauce} strokeWidth={7} strokeLinecap="round" />}
            {place === PAN
              ? <g><rect x={x - 36} y={417} width={72} height={72} rx={8} fill="#d6ebe0" stroke={color.leaf} strokeWidth={4} /><CopperPan x={x - 6} y={449} size={0.8} /></g>
              : <Node x={x} y={453 + (step.back && last ? go * 40 : 0)} width={i === 0 ? 90 : 70} height={70} size={i === 0 ? 28 : 38} text={nameOf(place, w)} fill={top ? color.cheese : '#fff'} stroke={top ? '#d9930d' : color.muted} />}
          </g>
        )
      })}
      {dead && <text x={220 + (chain.length - 1) * 106} y={405} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.sauce}>← {w.back}</text>}
    </g>
  )
}

/** A search inside a search: each place opens a new box in the box before. */
function Nested({ w, step, go }: { w: Words; step: Step; go: number }) {
  const chain = step.back ? [...step.thread, step.from] : step.thread
  return (
    <g>
      {chain.map((place, i) => {
        const last = i === chain.length - 1 && i > 0
        const shown = last ? (step.back ? 1 - go : go) : 1
        const left = 30 + i * 118
        const tones = ['#e3eef8', '#cfe0f4', '#bbd2f0', '#a7c4eb', '#93b6e6', '#7fa8e0', '#6b9adb']
        return (
          <g key={place} opacity={shown}>
            <rect x={left} y={384 + i * 6} width={900 - i * 126} height={142 - i * 12} rx={8} fill={tones[i]} stroke="#4b6cb0" strokeWidth={3} />
            {place === PAN
              ? <CopperPan x={left + 52} y={450} size={0.9} />
              : <text x={left + 58} y={464} fontSize={i === 0 ? 27 : 36} fontWeight={750} textAnchor="middle" fill={color.ink}>{nameOf(place, w)}</text>}
          </g>
        )
      })}
    </g>
  )
}

function Compare({ time, w }: { time: number; w: Words }) {
  const rows = [
    { name: w.found, way: FOUND, fill: color.sauce, from: at('longer') + 0.8 },
    { name: w.shortest, way: SHORT, fill: color.leaf, from: at('longer') + 3.6 },
  ]
  return (
    <g>
      {rows.map(({ name, way, fill, from }, row) => (
        <g key={name} opacity={ramp(time, from)}>
          <text x={30} y={426 + row * 74} fontSize={fitSize(name, 28, 150)} fontWeight={650} fill={color.ink}>{name}</text>
          <Tally x={200} y={394 + row * 74} total={FOUND.length - 1} done={clamp((time - from) / 0.25, 0, way.length - 1)} size={46} gap={12} fill={fill} />
          <text x={590} y={428 + row * 74} fontSize={fitSize(`${way.length - 1} ${w.corridors}`, 32, 330)} fontWeight={750} fill={fill}>{way.length - 1} {w.corridors}</text>
        </g>
      ))}
    </g>
  )
}

/** How deep the waiter is at each step: down with a new place, up on the way back. */
function Deep({ w, step }: { w: Words; step: Step }) {
  const now = STEPS.indexOf(step)
  const x = (i: number) => 230 + i * 66
  const y = (i: number) => 392 + (STEPS[i]!.thread.length - 1) * 18
  return (
    <g>
      <text x={30} y={500} fontSize={fitSize(w.deep, 27, 110)} fontWeight={650} fill={color.ink}>{w.deep}</text>
      <Arrow from={[166, 396]} to={[166, 506]} width={6} />
      {STEPS.slice(1, now + 1).map((s, i) => <path key={i} d={`M${x(i)} ${y(i)}L${x(i + 1)} ${y(i + 1)}`} stroke={s.back ? '#4b6cb0' : color.sauce} strokeWidth={6} strokeDasharray={s.back ? '7 8' : undefined} />)}
      {STEPS.slice(0, now + 1).map((s, i) => (s.place === PAN ? <CopperPan key={i} x={x(i)} y={y(i) - 4} size={0.85} /> : <NumberDisc key={i} x={x(i)} y={y(i)} r={15.5} text={s.place === 0 ? '•' : `${s.place}`} fill={s.back ? '#4b6cb0' : color.ink} />))}
      <text x={890} y={440} fontSize={fitSize(`← ${w.back}`, 27, 110)} fontWeight={650} textAnchor="middle" fill="#4b6cb0" opacity={now >= FIRST_BACK ? 1 : 0}>↑ {w.back}</text>
    </g>
  )
}

/** Folders in folders, as [name, depth]. They are listed in the order of a depth-first search. */
const FOLDERS = [['shop', 0], ['recipes', 1], ['pizza', 2], ['bread', 2], ['photos', 1], ['bills', 1]] as const

function Folders({ time, w }: { time: number; w: Words }) {
  const now = Math.floor((time - at('real') - 0.3) / 0.52)
  const seen = (d: number) => ramp(time, at('real') + d)
  // The folders that are open right now: the last one of each depth.
  const list = FOLDERS.slice(0, clamp(now, 0, FOLDERS.length - 1) + 1)
  const open = Array.from({ length: list.at(-1)![1] + 1 }, (_, depth) => list.findLast(([, d]) => d === depth)!)
  return (
    <>
      <PlainWall tint="#e6cfa9" />
      <Bench x={250} width={640} />
      <Monitor x={570} y={262} width={520} height={214}>
        {FOLDERS.map(([name, depth], i) => {
          const y = 22 + i * 34
          const x = 60 + depth * 78
          return (
            <g key={name}>
              {depth > 0 && <path d={`M${x - 58} ${y - (i === 1 || i === 2 ? 20 : i === 3 ? 54 : i === 4 ? 122 : 156)}V${y}H${x - 20}`} stroke={color.muted} strokeWidth={3} fill="none" />}
              <rect x={x - 22} y={y - 15} width={300} height={31} rx={6} fill={now === i ? color.cheese : now > i ? '#d6ebe0' : 'none'} />
              <path d={`M${x - 14} ${y - 10}H${x - 2}L${x + 2} ${y - 6}H${x + 16}V${y + 11}H${x - 14}Z`} fill="#f2b632" stroke="#a8741a" strokeWidth={2} />
              <text x={x + 28} y={y + 8} fontSize={23} fontWeight={650} fill={color.ink}>{w[name]}</text>
              {now >= i && <NumberDisc x={x + 256} y={y} r={13.5} text={`${i + 1}`} />}
            </g>
          )
        })}
      </Monitor>
      <Person x={130} y={362} look={WAITER} time={time} mood={0.8} arms="point" />
      <Plate x={130} y={50} size={34} text="DFS" />
      <Board>
        {time < at('real') + 3.6 && open.map(([name], i) => (
          <g key={name}>
            {i > 0 && <path d={`M${-6 + i * 250} 446H${46 + i * 250}`} stroke={color.sauce} strokeWidth={7} strokeLinecap="round" />}
            <Node x={150 + i * 250} y={446} width={200} height={70} size={30} text={w[name]} fill={i === open.length - 1 ? color.cheese : '#fff'} stroke={i === open.length - 1 ? '#d9930d' : color.muted} />
          </g>
        ))}
        <Node x={300} y={440} width={190} height={70} size={32} text={w.oven} fill="#fff" stroke={color.ink} opacity={seen(3.6)} />
        <Node x={660} y={440} width={190} height={70} size={32} text={w.dough} fill="#fff" stroke={color.ink} opacity={seen(3.6)} />
        <Arrow from={[404, 424]} to={[552, 424]} grow={seen(4.2)} width={6} stroke={color.sauce} />
        <Arrow from={[556, 456]} to={[408, 456]} grow={seen(4.9)} width={6} stroke={color.sauce} />
        <text x={480} y={406} fontSize={fitSize(w.waits, 24, 150)} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={seen(4.2)}>{w.waits}</text>
        <text x={480} y={494} fontSize={fitSize(w.waits, 24, 150)} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={seen(4.9)}>{w.waits}</text>
        <Mark x={820} y={440} ok={false} r={26} opacity={seen(5.6)} />
      </Board>
      <Cut time={time} at={[at('real'), at('longer')]} />
    </>
  )
}
