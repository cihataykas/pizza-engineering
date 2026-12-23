import { fill, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { PlainWall } from '../../../shop/Station'
import { Link, MapGround, MapHouse, Scooter, type Point } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

export type Place = 'shop' | 'Ada' | 'Leo' | 'Mia' | 'Can' | 'Zoe'
export const PLACES: Place[] = ['shop', 'Ada', 'Leo', 'Mia', 'Can', 'Zoe']
export interface Street { a: Place; b: Place; minutes: number; oneWay?: boolean }
export const STREETS: Street[] = [
  { a: 'shop', b: 'Ada', minutes: 3 }, { a: 'shop', b: 'Leo', minutes: 4 }, { a: 'Ada', b: 'Leo', minutes: 2, oneWay: true },
  { a: 'Ada', b: 'Mia', minutes: 5 }, { a: 'Leo', b: 'Can', minutes: 3 }, { a: 'Mia', b: 'Zoe', minutes: 4 }, { a: 'Can', b: 'Zoe', minutes: 6 },
]
/** Where you can go from a place. */
export const nextTo = (place: Place, streets = STREETS) => streets.flatMap((street) => (street.a === place ? [street.b] : street.b === place && !street.oneWay ? [street.a] : []))
/** Every way from one place to another that visits no place twice. */
export function waysBetween(from: Place, to: Place, streets = STREETS, seen: Place[] = []): Place[][] {
  const way = [...seen, from]
  if (from === to) return [way]
  return nextTo(from, streets).filter((place) => !way.includes(place)).flatMap((place) => waysBetween(place, to, streets, way))
}
/** Before anyone knows about the one-way street. */
const OPEN = STREETS.map((street) => ({ ...street, oneWay: false }))
export const WAYS = waysBetween('shop', 'Zoe', OPEN)

const MAP: Record<Place, Point> = { shop: [140, 180], Ada: [330, 82], Leo: [330, 276], Mia: [570, 82], Can: [570, 276], Zoe: [800, 180] }
/** The same graph, drawn in another way. */
const OTHER: Record<Place, Point> = { shop: [170, 300], Ada: [190, 76], Leo: [420, 236], Mia: [460, 64], Can: [660, 304], Zoe: [830, 110] }
const TONE: Record<Place, string> = { shop: color.sauce, Ada: '#2b8a57', Leo: '#d9930d', Mia: '#1f6390', Can: '#8a4376', Zoe: '#b8552a' }
const R = 46
const nameOf = (place: Place, w: Words) => (place === 'shop' ? w.shop : place)
const isOn = (way: Place[], street: Street) => way.some((place, i) => i > 0 && ((way[i - 1] === street.a && place === street.b) || (way[i - 1] === street.b && place === street.a)))

const WAY_TIME = 1.15
const wayStart = (i: number) => at('ways') + 0.7 + i * WAY_TIME
const RIDE: Place[] = ['shop', 'Ada', 'Leo', 'shop']

/** A point on a way, from 0 (start) to 1 (end), and the direction. */
function along(way: Place[], part: number, map = MAP) {
  const legs = way.slice(1).map((place, i) => Math.hypot(map[place][0] - map[way[i]!][0], map[place][1] - map[way[i]!][1]))
  let far = clamp(part) * legs.reduce((sum, leg) => sum + leg, 0)
  for (const [i, leg] of legs.entries()) {
    if (far <= leg || i === legs.length - 1) {
      const [a, b] = [map[way[i]!], map[way[i + 1]!]]
      const t = clamp(far / leg)
      return { x: mix(a[0], b[0], t), y: mix(a[1], b[1], t), facing: b[0] < a[0] ? -1 : 1 }
    }
    far -= leg
  }
  return { x: map[way[0]!][0], y: map[way[0]!][1], facing: 1 }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('draw') ? <Town {...part} />
        : time >= at('use') && time < at('place') ? <Uses {...part} />
        : <Drawing {...part} />}
      <Plate x={800} y={48} size={33} text="Graph" opacity={show('name', 'kinds') + show('recap')} />
      <Plate x={816} y={44} size={25} text="Directed graph" opacity={show('kinds', 'use') * ramp(time, at('kinds') + 0.6)} />
      <Plate x={816} y={324} size={25} text="Weighted graph" opacity={show('kinds', 'use') * ramp(time, at('kinds') + 3.8)} />
      <Board>
        {time < at('draw') ? <Orders {...part} />
          : time < at('ways') ? <Counting {...part} start={at('draw')} />
          : time < at('more') ? <FourWays {...part} />
          : time < at('name') ? <Extras {...part} />
          : time < at('kinds') ? <Counting {...part} start={at('name')} />
          : time < at('use') ? <Kinds {...part} />
          : time < at('place') ? <Meaning {...part} />
          : <Neighbours {...part} />}
      </Board>
      <Cut time={time} at={[at('draw'), at('use'), at('place'), at('recap')]} />
    </>
  )
}

/** The houses, but nothing that says how to get from one to the next. */
function Town({ time, w }: Part) {
  const lost = time >= at('lost')
  const go = lost ? ramp(time, at('lost') + 0.6, 1.5) - ramp(time, at('lost') + 4, 1.4) : 0
  const start: Point = lost ? [388, 262] : [56, 206]
  const end: Point = [424, 252]
  const back = lost && time > at('lost') + 3.7
  const ask = during(script, time, 'list', 'lost')
  return (
    <MapGround>
      {ask > 0 && [[235, 130], [235, 232], [330, 180], [450, 82], [450, 276], [690, 130], [690, 232]].map(([x, y], i) => (
        <text key={i} x={x} y={y! + 14} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ask * ramp(time, at('list') + 1.4 + i * 0.3)}>?</text>
      ))}
      {lost && <path d={`M376 266L754 190`} stroke={color.sauce} strokeWidth={6} strokeDasharray="4 13" strokeLinecap="round" opacity={ramp(time, at('lost') + 0.2)} />}
      {PLACES.map((place, i) => <MapHouse key={place} x={MAP[place][0]} y={MAP[place][1]} name={nameOf(place, w)} tone={TONE[place]} shop={place === 'shop'} opacity={place === 'shop' ? 1 : ramp(time, at('open') + 1.6 + i * 0.5)} />)}
      <Scooter x={mix(start[0], end[0], go)} y={mix(start[1], end[1], go) + 10} time={time} moving={go > 0 && go < 1} facing={back ? -1 : 1} size={0.95} />
      {lost && <Mark x={650} y={211} r={25} ok={false} opacity={ramp(time, at('lost') + 2.1)} />}
    </MapGround>
  )
}

/** The names in a row. The list says nothing about the streets. */
function Orders({ time, w }: Part) {
  const lost = time >= at('lost')
  const list = time >= at('list')
  return (
    <g>
      <RowLabel y={406}>{w.list}</RowLabel>
      {PLACES.slice(1).map((place, i) => {
        const hot = lost && (place === 'Leo' || place === 'Zoe')
        return (
          <g key={place} opacity={i ? ramp(time, at('open') + 2.1 + i * 0.5) : 1}>
            <Node x={110 + i * 184} y={466} width={124} height={66} size={31} text={place} fill={hot ? '#fbe3df' : color.track} stroke={hot ? color.sauce : 'none'} />
            {i > 0 && list && !lost && <text x={18 + i * 184} y={480} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('list') + 1.4 + i * 0.3)}>?</text>}
          </g>
        )
      })}
      {lost && (
        <g opacity={ramp(time, at('lost') + 2.1)}>
          <text x={800} y={408} fontSize={fitSize(w.none, 26, 250)} fontWeight={700} textAnchor="end" fill={color.sauce}>Leo – Zoe: {w.none}</text>
          <Mark x={828} y={399} r={16} ok={false} />
        </g>
      )}
    </g>
  )
}

/** The circles and lines. */
function Drawing({ time, w }: Part) {
  const drawing = time < at('ways')
  const roads = drawing ? ramp(time, at('draw') + 0.2, 0.8) : 1
  const round = drawing ? ramp(time, at('draw') + 1.6, 1.2) : 1
  const lines = drawing ? ramp(time, at('draw') + 3.2, 1.2) : 1
  const placing = time >= at('place')
  const move = placing && time < at('recap') ? ramp(time, at('place') + 4.4, 2) : 0
  const flat = placing ? (time >= at('recap') ? 1 : ramp(time, at('place') + 2.2, 1)) : time >= at('name') ? 0.55 : 0
  const where = (place: Place): Point => [mix(MAP[place][0], OTHER[place][0], move), mix(MAP[place][1], OTHER[place][1], move)]
  const ways = time >= at('ways') && time < at('more')
  const now = ways ? Math.floor((time - wayStart(0)) / WAY_TIME) : -1
  const way = ways && now >= 0 && now < WAYS.length ? WAYS[now]! : null
  const ride = ways && time >= wayStart(WAYS.length) + 0.1 ? clamp((time - wayStart(WAYS.length) - 0.1) / 1.7) : -1
  const more = time >= at('more')
  const oneWay = more ? (time < at('name') ? ramp(time, at('more') + 0.9) : 1) : 0
  const minutes = more ? (time < at('name') ? ramp(time, at('more') + 3.6) : 1) : 0
  const named = during(script, time, 'name', 'kinds')
  const kinds = during(script, time, 'kinds', 'use')
  const nodesLit = named * ramp(time, at('name') + 2) * (1 - ramp(time, at('name') + 3.4))
  const edgesLit = named * ramp(time, at('name') + 3.6)
  const recap = time >= at('recap')
  const courier = way ? along(way, ramp(time, wayStart(now), WAY_TIME * 0.85)) : ride >= 0 ? along(RIDE, ride) : null
  return (
    <g>
      <MapGround />
      <rect width={960} height={368} fill="#fdfbf4" opacity={flat} />
      {/* The streets of the town. */}
      {flat < 1 && STREETS.map((street) => (
        <g key={`${street.a}${street.b}`} opacity={(1 - flat) * (1 - lines * 0.55)}>
          <path d={`M${MAP[street.a]}L${mix(MAP[street.a][0], MAP[street.b][0], roads)} ${mix(MAP[street.a][1], MAP[street.b][1], roads)}`} stroke="#9aa5a3" strokeWidth={26} strokeLinecap="round" />
          <path d={`M${MAP[street.a]}L${mix(MAP[street.a][0], MAP[street.b][0], roads)} ${mix(MAP[street.a][1], MAP[street.b][1], roads)}`} stroke="#fff" strokeWidth={2.5} strokeDasharray="9 9" />
        </g>
      ))}
      {STREETS.map((street, i) => {
        const [a, b] = [where(street.a), where(street.b)]
        const hot = (way && isOn(way, street)) || (ride >= 0 && isOn(RIDE, street)) || (oneWay > 0 && street.oneWay && time < at('name')) || (kinds > 0 && street.oneWay && time < at('kinds') + 3.6)
        const lit = edgesLit > 0.5 || (recap && time > at('recap') + 2.4 + i * 0.2)
        const middle: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
        return (
          <g key={`${street.a}-${street.b}`}>
            <Link from={a} to={b} r={R + 3} stroke={hot || lit ? color.sauce : color.ink} width={hot || lit ? 10 : 6} grow={lines} arrow={!!street.oneWay && oneWay > 0.5} />
            {minutes > 0 && <Node x={middle[0]} y={middle[1]} width={42} height={36} size={25} text={String(street.minutes)} fill={kinds > 0 && time >= at('kinds') + 3.6 ? color.cheese : '#fff'} stroke={color.ink} opacity={minutes} />}
          </g>
        )
      })}
      {/* The courier rides through the places, behind their names. */}
      {courier && <Scooter x={courier.x} y={courier.y + 14} time={time} moving facing={courier.facing} size={0.9} />}
      {PLACES.map((place, i) => {
        const [x, y] = where(place)
        const lit = nodesLit > 0.5 || (recap && time > at('recap') + 0.6 + i * 0.25)
        return (
          <g key={place}>
            {round < 1 && <MapHouse x={x} y={y} name={nameOf(place, w)} tone={TONE[place]} shop={place === 'shop'} opacity={1 - round} />}
            <g opacity={round}>
              <circle cx={x} cy={y} r={R} fill={lit ? color.cheese : '#fff'} stroke={place === 'shop' ? color.sauce : color.ink} strokeWidth={lit ? 8 : 6} />
              <text x={x} y={y + 9} fontSize={fitSize(nameOf(place, w), 26, 74)} fontWeight={750} textAnchor="middle" fill={color.ink}>{nameOf(place, w)}</text>
            </g>
          </g>
        )
      })}
      {named > 0 && <Plate x={424} y={42} size={22} fill={color.sauce} text="Node" opacity={named * ramp(time, at('name') + 2)} />}
      {named > 0 && <Plate x={450} y={124} size={22} fill={color.sauce} text="Edge" opacity={named * ramp(time, at('name') + 3.6)} />}
      {time >= at('more') && time < at('name') && <Plate x={440} y={180} size={23} fill={color.sauce} text={w.oneway} opacity={oneWay} />}
      {ways && <Plate x={800} y={50} size={31} fill={color.sauce} text={fill(w.ways, { n: clamp(now + 1, 0, WAYS.length) })} opacity={ramp(time, wayStart(0))} />}
    </g>
  )
}

function Counting({ time, w, start }: Part & { start: number }) {
  const first = start === at('draw')
  const [n, e] = first ? [start + 1.8, start + 3.4] : [start + 2, start + 3.6]
  return (
    <g>
      {[[first ? '' : w.nodes, PLACES.length, n], [first ? '' : w.edges, STREETS.length, e]].map(([name, count, begin], r) => {
        const y = 418 + r * 72
        const x = first ? 130 : 210
        return (
          <g key={r}>
            {name !== '' && <text x={28} y={y + 9} fontSize={fitSize(String(name), 26, 150)} fontWeight={700} fill={color.ink}>{String(name)}</text>}
            {first && (r ? <path d="M30 490H88" stroke={color.ink} strokeWidth={8} strokeLinecap="round" /> : <circle cx={58} cy={418} r={24} fill="#fff" stroke={color.ink} strokeWidth={5} />)}
            {Array.from({ length: Number(count) }, (_, i) => {
              const on = ramp(time, Number(begin) + i * 0.15, 0.3)
              const cx = x + 30 + i * 84
              return r
                ? <path key={i} d={`M${cx - 26} ${y + 8}L${cx + 26} ${y - 8}`} stroke={on > 0.5 ? color.sauce : color.muted} strokeWidth={8} strokeLinecap="round" />
                : <circle key={i} cx={cx} cy={y} r={22} fill={on > 0.5 ? color.cheese : '#fff'} stroke={on > 0.5 ? color.ink : color.muted} strokeWidth={5} />
            })}
            <text x={890} y={y + 13} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, Number(begin) + 1)}>{Number(count)}</text>
          </g>
        )
      })}
    </g>
  )
}

/** All four ways, written out. */
function FourWays({ time, w }: Part) {
  return (
    <g>
      {WAYS.map((way, i) => {
        const on = ramp(time, wayStart(i), 0.3)
        const [x, y] = [18 + (i % 2) * 474, 414 + Math.floor(i / 2) * 76]
        const step = 91
        return (
          <g key={i} opacity={0.12 + on * 0.88}>
            {way.map((place, p) => (
              <g key={place}>
                {p > 0 && <path d={`M${x + p * step - 5} ${y}h3`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />}
                <Node x={x + p * step + 40} y={y} width={78} height={50} size={w.shop.length > 5 ? 20.5 : 24} text={nameOf(place, w)} fill={place === 'shop' || place === 'Zoe' ? color.cheese : color.track} />
              </g>
            ))}
          </g>
        )
      })}
    </g>
  )
}

/** One street in one direction, and one street with its minutes. */
function Extras({ time, w }: Part) {
  const [first, second] = [ramp(time, at('more') + 0.9), ramp(time, at('more') + 3.6)]
  const pair = (x: number, y: number, a: string, b: string) => (
    <g>
      <Node x={x} y={y} width={92} height={52} size={27} text={a} fill="#fff" stroke={color.ink} />
      <Node x={x + 226} y={y} width={92} height={52} size={27} text={b} fill="#fff" stroke={color.ink} />
    </g>
  )
  return (
    <g>
      <g opacity={0.15 + first * 0.85}>
        {pair(80, 418, 'Ada', 'Leo')}
        <Arrow from={[134, 418]} to={[250, 418]} width={8} />
        <Mark x={390} y={418} r={20} ok />
        {pair(80, 490, 'Leo', 'Ada')}
        <Arrow from={[134, 490]} to={[250, 490]} width={8} stroke={color.muted} />
        <Mark x={390} y={490} r={20} ok={false} />
      </g>
      <path d="M470 392V518" stroke={color.muted} strokeWidth={3} />
      <g opacity={0.15 + second * 0.85}>
        <Node x={574} y={454} width={104} height={58} size={28} text={w.shop} fill="#fff" stroke={color.ink} />
        <path d="M630 454H836" stroke={color.ink} strokeWidth={8} />
        <Node x={890} y={454} width={92} height={58} size={28} text="Ada" fill="#fff" stroke={color.ink} />
        <text x={734} y={434} fontSize={fitSize(fill(w.minutes, { n: 3 }), 27, 190)} fontWeight={750} textAnchor="middle" fill={color.ink}>{fill(w.minutes, { n: 3 })}</text>
      </g>
    </g>
  )
}

/** The same three circles: with arrows, and with numbers. */
function Kinds({ time }: Part) {
  const mini = (x: number, name: string, on: number, directed: boolean, weighted: boolean) => {
    const p: Point[] = [[x, 408], [x - 66, 496], [x + 66, 496]]
    const lines: [number, number, number][] = [[0, 1, 3], [1, 2, 2], [0, 2, 5]]
    return (
      <g opacity={0.12 + on * 0.88}>
        {lines.map(([a, b, n]) => (
          <g key={`${a}${b}`}>
            <Link from={p[a]!} to={p[b]!} r={21} stroke={color.ink} arrow={directed} />
            {weighted && <Node x={(p[a]![0] + p[b]![0]) / 2} y={(p[a]![1] + p[b]![1]) / 2} width={30} height={30} size={24} text={String(n)} fill={color.cheese} />}
          </g>
        ))}
        {p.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={19} fill="#fff" stroke={color.ink} strokeWidth={5} />)}
        <text x={x + 116} y={450} fontSize={fitSize(name, 28, 230)} fontWeight={750} fill={color.ink}>{name}</text>
      </g>
    )
  }
  return (
    <g>
      {mini(120, 'Directed graph', ramp(time, at('kinds') + 0.6), true, false)}
      {mini(590, 'Weighted graph', ramp(time, at('kinds') + 3.8), false, true)}
    </g>
  )
}

/** Friends on the left, pages on the right. */
function Uses({ time, w }: Part) {
  const heads: Point[] = [[110, 110], [270, 76], [390, 168], [230, 220], [90, 268], [366, 292]]
  const friends = [[0, 1], [1, 2], [0, 3], [3, 2], [3, 4], [2, 5]] as const
  const pages: Point[] = [[570, 120], [740, 84], [890, 150], [630, 270], [826, 288]]
  const links = [[0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [4, 1]] as const
  const second = at('use') + 2.8
  return (
    <g>
      <PlainWall tint="#cfdcf0" />
      <rect x={24} y={18} width={440} height={338} rx={14} fill="#fffdf6" stroke={color.ink} strokeWidth={5} />
      <rect x={496} y={18} width={440} height={338} rx={14} fill="#fffdf6" stroke={color.ink} strokeWidth={5} />
      <text x={244} y={344} fontSize={fitSize(w.friends, 26, 180)} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.friends}</text>
      <text x={690} y={344} fontSize={fitSize(w.pages, 26, 190)} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, second)}>{w.pages}</text>
      {friends.map(([a, b], i) => <Link key={i} from={heads[a]!} to={heads[b]!} r={34} stroke={color.ink} width={6} grow={ramp(time, at('use') + 0.4 + i * 0.25)} />)}
      {heads.map(([x, y], i) => <GuestHead key={i} x={x} y={y} look={i} r={29} />)}
      <g opacity={ramp(time, second - 0.4)}>
        {links.map(([a, b], i) => <Link key={i} from={pages[a]!} to={pages[b]!} box={[74, 84]} stroke={color.sauce} width={6} arrow grow={ramp(time, second + 0.4 + i * 0.4)} />)}
        {pages.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-32} y={-37} width={64} height={74} rx={6} fill="#fff" stroke={color.ink} strokeWidth={4} />
            <rect x={-30} y={-35} width={60} height={14} fill={['#b8321f', '#1f6390', '#2b8a57', '#8a4376', '#d9930d'][i]} />
            <path d="M-20-8H20M-20 6H12" stroke={color.muted} strokeWidth={5} strokeLinecap="round" />
            <path d="M-20 22H4" stroke="#1f6390" strokeWidth={5} strokeLinecap="round" />
          </g>
        ))}
      </g>
    </g>
  )
}

function Meaning({ time, w }: Part) {
  const second = ramp(time, at('use') + 2.8)
  return (
    <g>
      {['Node', 'Edge'].map((name, r) => (
        <g key={name}>
          <text x={28} y={430 + r * 70} fontSize={27} fontWeight={750} fill={color.ink}>{name}</text>
          <Node x={320} y={420 + r * 70} width={320} height={52} size={27} text={r ? w.friendship : w.person} fill={color.track} />
          <Node x={740} y={420 + r * 70} width={320} height={52} size={27} text={r ? w.link : w.page} fill={r ? '#fbe3df' : color.track} opacity={0.12 + second * 0.88} />
        </g>
      ))}
    </g>
  )
}

/** Who is next to whom. It does not change when the circles move. */
function Neighbours({ time, w }: Part) {
  const check = time < at('recap') ? ramp(time, at('place') + 6.6) : 0
  return (
    <g>
      <RowLabel y={404}>{w.next}</RowLabel>
      {PLACES.map((place, i) => {
        const list = nextTo(place)
        const x = 104 + i * 150
        return (
          <g key={place}>
            <Node x={x} y={438} width={138} height={40} size={25} text={nameOf(place, w)} fill={color.ink} ink="#fff" />
            <text x={x} y={490} fontSize={fitSize(list.slice(0, 2).map((name) => nameOf(name, w)).join(', '), 23, 138)} fontWeight={650} textAnchor="middle" fill={color.ink}>{list.slice(0, 2).map((name) => nameOf(name, w)).join(', ')}{list.length > 2 ? ',' : ''}</text>
            {list.length > 2 && <text x={x} y={518} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>{list.slice(2).map((name) => nameOf(name, w)).join(', ')}</text>}
          </g>
        )
      })}
      <Mark x={900} y={396} r={18} ok opacity={check} />
    </g>
  )
}
