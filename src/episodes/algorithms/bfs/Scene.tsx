import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Lane, MapHouse, NumberDisc, Road, TownGround } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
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

/** S is our shop. */
const PLACES = {
  S: [110, 190], A: [290, 84], B: [290, 296], C: [470, 78], D: [470, 190], E: [470, 304], F: [650, 84], G: [650, 254], H: [836, 170],
} as const
type House = keyof typeof PLACES
const HOUSES = Object.keys(PLACES) as House[]
const STREETS: readonly (readonly [House, House])[] = [
  ['S', 'A'], ['S', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['E', 'G'], ['D', 'G'], ['F', 'H'], ['G', 'H'],
]
const neighbors = (house: House) => HOUSES.filter((other) => STREETS.some(([a, b]) => (a === house && b === other) || (b === house && a === other)))

/** `take`: the front house leaves the line. `mark`: a new house gets its number and goes to the end. `known`: it has a mark already. */
interface Event { kind: 'take' | 'mark' | 'known'; house: House; by?: House; line: readonly House[] }

function bfs(start: House) {
  const distance = new Map<House, number>([[start, 0]])
  const cameFrom = new Map<House, House>()
  const events: Event[] = []
  const line: House[] = [start]
  while (line.length > 0) {
    const house = line.shift()!
    events.push({ kind: 'take', house, line: [...line] })
    for (const next of neighbors(house)) {
      const known = distance.has(next)
      if (!known) {
        distance.set(next, distance.get(house)! + 1)
        cameFrom.set(next, house)
        line.push(next)
      }
      if (next !== cameFrom.get(house)) events.push({ kind: known ? 'known' : 'mark', house: next, by: house, line: [...line] })
    }
  }
  return { distance, cameFrom, events }
}
const { distance: DISTANCE, cameFrom: CAME_FROM, events: ALL_EVENTS } = bfs('S')
/** A look back at a house that has been served already tells nothing new. */
const EVENTS = ALL_EVENTS.filter((event, i) => event.kind !== 'known' || !ALL_EVENTS.slice(0, i).some((e) => e.kind === 'take' && e.house === event.house))
const ORDER = EVENTS.filter((event) => event.kind === 'take').map((event) => event.house)
const RINGS = [0, 1, 2, 3, 4].map((far) => ORDER.filter((house) => DISTANCE.get(house) === far))

/** The way back from a house to `start`, by the houses each one was found from. */
function wayTo(start: House, goal: House): House[] {
  const { cameFrom } = start === 'S' ? { cameFrom: CAME_FROM } : bfs(start)
  const way = [goal]
  while (way[0] !== start) way.unshift(cameFrom.get(way[0]!)!)
  return way
}
const WAY = wayTo('S', 'H')

/** The rounds of the plan: which house is taken when. Its neighbors follow right after. */
const TAKES: Record<House, number> = {
  S: at('one') + 0.2, A: at('one') + 2.5, B: at('one') + 4.6, C: at('two') + 0.5, D: at('two') + 2.4, E: at('two') + 4.3,
  F: at('line') + 0.5, G: at('line') + 2.3, H: at('line') + 4.1,
}
const startsFrom = (takes: (house: House) => number, gap: number) => {
  let last = 0
  let step = 0
  return EVENTS.map((event) => {
    if (event.kind === 'take') { last = takes(event.house); step = 0; return last }
    step++
    return last + 0.15 + step * gap
  })
}
const STARTS = startsFrom((house) => TAKES[house], 0.55)
const REPLAY = startsFrom((house) => at('name') + 0.3 + ORDER.indexOf(house) * 0.62, 0.17)
const RECAP = startsFrom((house) => at('recap') + 0.2 + (DISTANCE.get(house)! * 0.75), 0.02)

const TONES = ['#fffdf6', '#ffd66b', '#9fd9bb', '#a9c8f2', '#ecbce8']
const tone = (house: House) => TONES[DISTANCE.get(house)!]!

type Point = readonly [number, number]
/** A walk through houses that are next to each other. `starts[i]` is when the step to house i begins. */
function walk(houses: readonly House[], starts: readonly number[], seconds: number, time: number): Point {
  let [x, y]: Point = PLACES[houses[0]!]
  for (let i = 1; i < houses.length; i++) {
    const go = ramp(time, starts[i]!, seconds)
    const [nx, ny] = PLACES[houses[i]!]
    x = mix(x, nx, go)
    y = mix(y, ny, go)
  }
  return [x, y]
}

const FAR: House[] = WAY
const FAR_STARTS = FAR.map((_, i) => at('far') + 0.3 + (i - 1) * 1.1)
/** From the far house back through G and D to A, where the bell has been rung before. */
const TWICE: House[] = ['H', 'G', 'D', 'A']
const TWICE_STARTS = TWICE.map((_, i) => at('twice') + 0.2 + (i - 1) * 0.95)

/** From the last house to the one that is next in the line, along the streets. */
function serving(time: number, starts: readonly number[]): Point {
  const takes = EVENTS.map((event, i) => ({ event, start: starts[i]! })).filter(({ event }) => event.kind === 'take')
  const k = takes.findLastIndex(({ start }) => start <= time)
  if (k <= 0) return PLACES.S
  const way = wayTo(takes[k - 1]!.event.house, takes[k]!.event.house)
  const step = 0.6 / (way.length - 1)
  return walk(way, way.map((_, i) => takes[k]!.start - 0.25 + (i - 1) * step), step, time)
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const starts = time < at('name') ? STARTS : time < at('path') ? REPLAY : time >= at('recap') ? RECAP : undefined
  const plan = time >= at('one')
  const before = (i: number) => (starts ? starts[i]! <= time : plan)
  const last = starts && plan ? EVENTS.findLastIndex((_, i) => before(i)) : EVENTS.length - 1
  const event = plan && last >= 0 ? EVENTS[last] : undefined
  const marked = (house: House) => plan && (house === 'S' || EVENTS.some((e, i) => e.kind === 'mark' && e.house === house && before(i)))
  const served = (house: House) => {
    if (time >= at('recap')) return marked(house)
    if (plan) return EVENTS.some((e, i) => e.kind === 'take' && e.house === house && before(i))
    const [i, k] = [FAR.indexOf(house), TWICE.indexOf(house)]
    return (i > 0 && time > FAR_STARTS[i]! + 0.8) || (k > 0 && time > TWICE_STARTS[k]! + 0.7)
  }
  const current = starts && event ? (event.kind === 'take' ? event.house : event.by) : undefined
  const known = starts === STARTS && event?.kind === 'known' ? event.house : undefined
  const onWay = time >= at('path') && time < at('real')
  const jump = time >= at('jump') && time < at('recap')
  const wayGo = onWay ? clamp((time - at('path') - 1) / 0.8, 0, WAY.length - 1) : 0
  const [px, py] = !plan ? (time < at('twice') ? walk(FAR, FAR_STARTS, 0.95, time) : walk(TWICE, TWICE_STARTS, 0.85, time))
    : time < at('path') ? serving(time, starts!)
    : onWay ? walk(WAY, WAY.map((_, i) => at('path') + 1 + (i - 1) * 0.8), 0.8, time)
    : jump ? serving(time, JUMPS) : PLACES.S
  const ring = time >= at('twice') && time < at('one') ? ramp(time, TWICE_STARTS.at(-1)! + 0.9, 0.3) : 0

  if (time >= at('real') && time < at('jump')) return <Friends time={time} w={w} />
  return (
    <>
      <TownGround />
      {STREETS.map(([a, b]) => <Road key={a + b} from={PLACES[a]} to={PLACES[b]} />)}
      {onWay && WAY.slice(1).map((house, i) => {
        const [[ax, ay], [bx, by]] = [PLACES[WAY[i]!], PLACES[house]]
        const go = clamp(wayGo - i)
        return go > 0 && <path key={house} d={`M${ax} ${ay}L${mix(ax, bx, go)} ${mix(ay, by, go)}`} stroke={color.cheese} strokeWidth={15} strokeLinecap="round" />
      })}
      {jump && ORDER.slice(1, 6).map((house, i) => {
        const [[ax, ay], [bx, by]] = [PLACES[ORDER[i]!], PLACES[house]]
        const go = ramp(time, JUMPS_AT(i + 1), 0.6)
        const [mx, my] = [(ax + bx) / 2 + (ax === bx ? 86 : 0), (ay + by) / 2 - (ax === bx ? 0 : 46)]
        return <path key={house} d={`M${ax} ${ay}Q${mx} ${my} ${bx} ${by}`} pathLength={1} strokeDasharray={`${go} 2`} stroke={color.sauce} strokeWidth={7} strokeLinecap="round" fill="none" opacity={go > 0 ? 1 : 0} />
      })}
      {HOUSES.map((house) => {
        const [x, y] = PLACES[house]
        const shop = house === 'S'
        const inFar = !plan && time >= at('far') && house === 'B'
        return (
          <g key={house}>
            <MapHouse x={x} y={y} letter={shop ? undefined : house} tone={marked(house) && !shop ? tone(house) : undefined} glow={current === house && time < at('path') ? 1 : 0} size={0.94} />
            {marked(house) && !shop && <NumberDisc x={x + 37} y={y - 33} r={17} text={`${DISTANCE.get(house)}`} />}
            {served(house) && !shop && <Leaflet x={x + 38} y={y + 20} />}
            {inFar && <NumberDisc x={x + 37} y={y - 33} r={17 + Math.sin(time * 6) * 1.5} text="?" fill={color.sauce} />}
          </g>
        )
      })}
      {known && <Bubble x={PLACES[known][0]} y={PLACES[known][1] - 34} text={w.marked} size={22} opacity={ramp(time, starts![last]!, 0.25)} />}
      <Person x={px - 58} y={py + 38} look={WAITER} time={time} scale={0.5} mood={ring > 0 ? -0.8 : 0.8} arms={plan || time < at('far') ? 'hold' : 'point'} walking={moving(time, px, py)} />
      {time < at('far') && <Leaflet x={52} y={186} />}
      <Mark x={PLACES.A[0] - 4} y={PLACES.A[1] - 52} ok={false} r={20} opacity={ring} />
      <Plate x={108} y={40} size={32} text="BFS" opacity={show('name', 'jump') + show('recap')} />
      <Plate x={700} y={335} size={25} text="Breadth-first search" opacity={ramp(time, at('name') + 1.2) * show('name', 'path')} />
      <Plate x={108} y={98} size={28} text="Queue" fill={color.sauce} opacity={ramp(time, at('name') + 4) * show('name', 'path')} />

      <Board>
        {time < at('far') ? <NearFar time={time} w={w} />
          : time < at('one') ? <Unplanned time={time} w={w} />
          : time < at('path') ? <Line time={time} w={w} event={event} start={starts![Math.max(0, last)]!} served={served} marked={marked} />
          : time < at('real') ? <Way w={w} go={wayGo} />
          : time < at('recap') ? <StreetsNotMinutes time={time} w={w} />
          : <Rings w={w} seen={(far) => ramp(time, at('recap') + 0.2 + far * 0.75)} />}
      </Board>
      <Cut time={time} at={[at('one'), at('name'), at('path'), at('real'), at('jump'), at('recap')]} />
    </>
  )
}

const JUMPS_AT = (i: number) => at('jump') + 0.1 + i * 0.6
const JUMPS = EVENTS.map((event) => (event.kind === 'take' ? (ORDER.indexOf(event.house) < 6 ? JUMPS_AT(ORDER.indexOf(event.house)) : Infinity) : 0))

/** The waiter walks while the place changes. */
function moving(time: number, x: number, y: number) {
  return time < at('real') && !HOUSES.some((house) => Math.hypot(PLACES[house][0] - x, PLACES[house][1] - y) < 2)
}

function Leaflet({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(8)`} opacity={opacity}>
      <rect x={-12} y={-15} width={24} height={30} rx={2} fill="#fff" stroke={color.ink} strokeWidth={2.5} />
      <circle cy={-4} r={6.5} fill={color.cheese} stroke={color.crust} strokeWidth={2.5} />
      <path d="M-7 8H7" stroke={color.sauce} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

/** The wish: near houses on the left, far ones on the right. */
function NearFar({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {ORDER.map((house, i) => (
        <g key={house} opacity={ramp(time, at('open') + 1 + i * 0.45)}>
          <MapHouse x={86 + i * 98} y={432} letter={house === 'S' ? undefined : house} size={0.9} />
        </g>
      ))}
      <text x={86} y={519} fontSize={fitSize(w.near, 27, 130)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.near}</text>
      <Arrow from={[160, 510]} to={[790, 510]} grow={ramp(time, at('open') + 1, 3.6)} width={6} />
      <text x={870} y={519} fontSize={fitSize(w.far, 27, 130)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.far}</text>
    </g>
  )
}

/** Where the waiter has been when nobody plans the walk. */
function Unplanned({ time, w }: { time: number; w: Words }) {
  const steps = [...FAR.slice(1).map((house, i) => ({ house, start: FAR_STARTS[i + 1]! })), ...TWICE.slice(1).map((house, i) => ({ house, start: TWICE_STARTS[i + 1]! }))]
  const again = time > TWICE_STARTS.at(-1)! + 0.8
  return (
    <g>
      <text x={30} y={440} fontSize={fitSize(w.order, 27, 110)} fontWeight={650} fill={color.ink}>{w.order}</text>
      {steps.map(({ house, start }, i) => {
        const twice = again && house === 'A'
        return <Node key={i} x={196 + i * 84} y={431} width={66} height={62} size={36} text={house} fill={twice ? '#fbe3df' : '#fff'} stroke={twice ? color.sauce : color.muted} opacity={ramp(time, start + 0.75, 0.3)} />
      })}
      {again
        ? <text x={858} y={441} fontSize={fitSize(w.twice, 30, 140)} fontWeight={750} textAnchor="middle" fill={color.sauce}>{w.twice}</text>
        : <Node x={858} y={431} width={160} height={56} size={27} text={w.waits} fill={color.sauce} ink="#fff" opacity={ramp(time, at('far') + 3)} />}
      {again && <path d="M196 474V500H700V474" stroke={color.sauce} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" fill="none" />}
    </g>
  )
}

/** The line of houses, and below it the rings that come out of it. */
function Line({ time, w, event, start, served, marked }: { time: number; w: Words; event?: Event; start: number; served: (house: House) => boolean; marked: (house: House) => boolean }) {
  if (!event) return null
  const go = ramp(time, start, 0.35)
  const taken = event.kind === 'take'
  return (
    <g>
      <text x={30} y={431} fontSize={fitSize(w.line, 27, 130)} fontWeight={650} fill={color.ink}>{w.line}</text>
      <Lane x={262} y={422} width={440} />
      <text x={250} y={431} fontSize={22} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.front} ▸</text>
      {event.line.map((house, i) => {
        const fresh = event.kind === 'mark' && i === event.line.length - 1
        const x = 306 + i * 84 + (taken ? (1 - go) * 84 : 0) + (fresh ? (1 - go) * 110 : 0)
        return <Node key={house} x={x} y={422} width={68} height={48} size={33} text={house} fill={tone(house)} stroke={color.ink} opacity={fresh ? go : 1} />
      })}
      <Rings w={w} seen={() => 1} has={marked} done={served} />
    </g>
  )
}

/** The houses by their distance from the shop. */
function Rings({ w, seen, has, done }: { w: Words; seen: (far: number) => number; has?: (house: House) => boolean; done?: (house: House) => boolean }) {
  const tall = !has
  const groups = RINGS.slice(1).map((houses, i) => ({
    houses, left: 190 + RINGS.slice(1, i + 1).reduce((sum, ring) => sum + ring.length * 62 + 62, 0),
  }))
  const y = tall ? 446 : 501
  return (
    <g>
      <text x={30} y={y + 9} fontSize={fitSize(w.streets, 27, 130)} fontWeight={650} fill={color.ink}>{w.streets}</text>
      {groups.map(({ houses, left }, i) => (
        <g key={i} opacity={seen(i + 1)}>
          <NumberDisc x={left} y={y} r={19} text={`${i + 1}`} />
          {houses.map((house, k) => <Node key={house} x={left + 54 + k * 62} y={y} width={54} height={tall ? 70 : 46} size={30} text={has && !has(house) ? '' : house} fill={has && !has(house) ? color.track : tone(house)} stroke={done?.(house) || tall ? color.ink : 'none'} />)}
        </g>
      ))}
    </g>
  )
}

function Way({ w, go }: { w: Words; go: number }) {
  return (
    <g>
      {WAY.map((house, i) => (
        <g key={house} opacity={i === 0 ? 1 : ramp(go, i - 0.5, 0.4)}>
          {house === 'S' ? <MapHouse x={100} y={440} size={1.1} /> : <Node x={100 + i * 150} y={440} width={78} height={70} size={42} text={house} fill={tone(house)} stroke={color.ink} />}
          {i > 0 && (
            <g>
              <Arrow from={[-3 + i * 150, 440]} to={[55 + i * 150, 440]} width={6} />
              <NumberDisc x={i * 150 + 25} y={492} r={18} text={`${i}`} />
            </g>
          )}
        </g>
      ))}
      <Node x={850} y={440} width={160} height={64} size={30} text={`${WAY.length - 1} ${w.street}`} fill={color.leaf} ink="#fff" opacity={ramp(go, WAY.length - 1.3, 0.3)} />
    </g>
  )
}

/** Two ways: fewer streets is not always less time. */
const TRIPS = [[4, 5], [2, 1, 2]] as const
function StreetsNotMinutes({ time, w }: { time: number; w: Words }) {
  const minutes = TRIPS.map((trip) => trip.reduce((sum: number, m) => sum + m, 0))
  if (time < at('jump') + 3.7) return (
    <g>
      <text x={30} y={462} fontSize={fitSize(w.order, 27, 110)} fontWeight={650} fill={color.ink}>{w.order}</text>
      {ORDER.slice(1).map((house, i) => (
        <g key={house} opacity={ramp(time, i < 5 ? JUMPS_AT(i + 1) : JUMPS_AT(5) + (i - 4) * 0.15, 0.2)}>
          <Node x={196 + i * 100} y={453} width={72} height={68} size={38} text={house} fill={tone(house)} stroke={color.ink} opacity={i < 5 ? 1 : 0.45} />
          {i > 0 && <Arrow from={[136 + i * 100, 453]} to={[196 + i * 100 - 42, 453]} width={4} />}
        </g>
      ))}
    </g>
  )
  return (
    <g>
      {TRIPS.map((trip, row) => {
        let x = 40
        return (
          <g key={row} opacity={ramp(time, at('jump') + 3.7 + row * 0.7)}>
            {trip.map((m, i) => {
              const left = x
              x += m * 50 + 10
              return (
                <g key={i}>
                  <rect x={left} y={392 + row * 74} width={m * 50} height={48} rx={8} fill="#6b7a77" />
                  <text x={left + m * 25} y={425 + row * 74} fontSize={26} fontWeight={700} textAnchor="middle" fill="#fff">{m}</text>
                </g>
              )
            })}
            <text x={636} y={426 + row * 74} fontSize={fitSize(`2 ${w.street}, ${minutes[row]} ${w.min}`, 27, 250)} fontWeight={650} textAnchor="middle" fill={color.ink}>{trip.length} {w.street}, {minutes[row]} {w.min}</text>
            <Node x={852} y={416 + row * 74} width={180} height={48} size={25} text={row === 0 ? w.fewest : w.fastest} fill={row === 0 ? color.ink : color.leaf} ink="#fff" />
          </g>
        )
      })}
    </g>
  )
}

/** People who know each other: you, your friends, and their friends. */
const PEOPLE: readonly (readonly [number, number, number])[] = [[320, 112, 0], [180, 56, 1], [190, 170, 1], [440, 60, 1], [70, 44, 2], [70, 124, 2], [84, 196, 2], [556, 40, 2], [560, 120, 2]]
const KNOWS: readonly (readonly [number, number])[] = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 6], [3, 7], [3, 8]]

/** The eight tiles, two moves before the end. */
const PUZZLE = [[1, 2, 3, 4, 5, 6, 0, 7, 8], [1, 2, 3, 4, 5, 6, 7, 0, 8], [1, 2, 3, 4, 5, 6, 7, 8, 0]]

function Friends({ time, w }: { time: number; w: Words }) {
  const seen = (ring: number) => (ring === 0 ? 1 : ramp(time, at('real') + 0.4 + ring * 0.9))
  const names = [w.you, w.friends, w.theirs]
  return (
    <>
      <PlainWall tint="#d5d0ee" />
      <Bench x={170} width={760} />
      <Monitor x={550} y={262} width={640} height={214}>
        {KNOWS.map(([a, b]) => <path key={`${a}-${b}`} d={`M${PEOPLE[a]![0]} ${PEOPLE[a]![1]}L${PEOPLE[b]![0]} ${PEOPLE[b]![1]}`} stroke={color.muted} strokeWidth={5} opacity={seen(PEOPLE[b]![2])} />)}
        {PEOPLE.map(([x, y, ring], i) => (
          <g key={i} opacity={ring === 0 ? 1 : 0.25 + 0.75 * seen(ring)}>
            <GuestHead x={x} y={y} look={i} r={23} tone={seen(ring) > 0.5 ? (ring === 0 ? color.sauce : TONES[ring]) : '#e3ebe8'} />
            {ring > 0 && seen(ring) > 0.5 && <NumberDisc x={x + 25} y={y - 18} r={13.5} text={`${ring}`} />}
          </g>
        ))}
        <text x={320} y={166} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.you}</text>
      </Monitor>
      {[1, 2].map((ring) => <Plate key={ring} x={400 + (ring - 1) * 290} y={318} size={fitSize(names[ring]!, 23, 190)} text={`${ring}  ${names[ring]}`} fill={TONES[ring]} ink={color.ink} opacity={seen(ring)} />)}
      <Person x={92} y={362} look={WAITER} time={time} mood={0.8} arms="point" />
      <Plate x={92} y={44} size={32} text="BFS" />
      <Board>
        <text x={30} y={462} fontSize={fitSize(w.puzzle, 27, 150)} fontWeight={650} fill={color.ink}>{w.puzzle}</text>
        {PUZZLE.map((tiles, k) => (
          <g key={k} opacity={ramp(time, at('real') + 1.2 + k * 1.1)}>
            {k > 0 && (
              <g>
                <Arrow from={[150 + k * 210, 453]} to={[206 + k * 210, 453]} width={6} />
                <NumberDisc x={176 + k * 210} y={416} r={17} text={`${k}`} />
              </g>
            )}
            <rect x={218 + k * 210} y={384} width={138} height={138} rx={8} fill={k === 2 ? color.leaf : color.woodDark} />
            {tiles.map((tile, i) => tile > 0 && (
              <g key={i}>
                <rect x={223 + k * 210 + (i % 3) * 43.5} y={389 + Math.floor(i / 3) * 43.5} width={41} height={41} rx={5} fill={k < 2 && tile === PUZZLE[k + 1]![tiles.indexOf(0)] ? color.cheese : '#fffdf6'} />
                <text x={243.5 + k * 210 + (i % 3) * 43.5} y={418 + Math.floor(i / 3) * 43.5} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{tile}</text>
              </g>
            ))}
          </g>
        ))}
        <Node x={860} y={453} width={150} height={60} size={30} text={`2 ${w.moves}`} fill={color.leaf} ink="#fff" opacity={ramp(time, at('real') + 4.2)} />
      </Board>
      <Cut time={time} at={[at('real'), at('jump')]} />
    </>
  )
}
