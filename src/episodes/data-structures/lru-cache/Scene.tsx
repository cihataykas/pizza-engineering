import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import { FLOOR, LowJar, TwoFloors, type Point } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

export type Jar = 'basil' | 'corn' | 'olives' | 'tuna' | 'capers' | 'honey' | 'salt'
const JARS: Jar[] = ['basil', 'corn', 'olives', 'tuna', 'capers', 'honey', 'salt']
const TONE: Record<Jar, string> = { basil: '#2f9a58', corn: '#f2b632', olives: '#4d4560', tuna: '#d98a6f', capers: '#7d8f3a', honey: '#d9930d', salt: '#dfe7e6' }
export const ROOM = 3

/** One use: the newest is first. Says what the counter looks like then, and which jar had to go. */
export function use(counter: Jar[], jar: Jar) {
  const hit = counter.includes(jar)
  const next = [jar, ...counter.filter((other) => other !== jar)]
  const out = next.length > ROOM ? next.pop() : undefined
  return { next, hit, out }
}

const PLAN: { jar: Jar; time: number; seconds: number }[] = [
  { jar: 'olives', time: at('front') + 0.6, seconds: 1.7 },
  { jar: 'basil', time: at('front') + 2.9, seconds: 1.7 },
  { jar: 'tuna', time: at('out') + 0.5, seconds: 5.7 },
  { jar: 'olives', time: at('again') + 1.2, seconds: 1.8 },
  { jar: 'basil', time: at('links') + 2.6, seconds: 1.8 },
  { jar: 'capers', time: at('fail') + 0.3, seconds: 1.6 },
  { jar: 'honey', time: at('fail') + 1.95, seconds: 1.6 },
  { jar: 'salt', time: at('fail') + 3.6, seconds: 1.6 },
  { jar: 'olives', time: at('recap') + 1, seconds: 3.6 },
]
const START: Jar[] = ['basil', 'corn', 'olives']
/** Every use with the counter before and after it. */
export const LOG = PLAN.reduce<((typeof PLAN)[number] & { before: Jar[]; after: Jar[]; hit: boolean; out?: Jar })[]>((log, step) => {
  const before = log.at(-1)?.after ?? START
  const { next, hit, out } = use(before, step.jar)
  return [...log, { ...step, before, after: next, hit, out }]
}, [])

const TOP = 160
const LANE = 78
const placeX = (i: number) => 212 + i * 114
const slot = (jar: Jar): Point => [54 + JARS.indexOf(jar) * 93.5, 348]
/** In front of the waiter, at the top of the stairs. */
const HAND: Point = [626, 190]
/** Down the stairs in the arms of the waiter. */
const STAIRS: Point[] = [HAND, [664, 190], [838, 326], [868, 350]]
const cellarLane = (jar: Jar): Point[] => [[790, 350], [790, 280], [slot(jar)[0], 280], slot(jar)]
const downWay = (jar: Jar): Point[] => [[placeX(ROOM - 1), TOP], [560, TOP], [560, 190], ...STAIRS, ...cellarLane(jar)]
const upWay = (jar: Jar): Point[] => [...STAIRS, ...cellarLane(jar)].reverse()

/** A point on a line with corners, from 0 to 1, and the piece of the line it is on. */
function legOf(points: Point[], part: number): { point: Point; leg: number } {
  const legs = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]))
  let far = clamp(part) * legs.reduce((a, b) => a + b, 0)
  for (const [i, leg] of legs.entries()) {
    if (far <= leg || i === legs.length - 1) return { point: [mix(points[i]![0], points[i + 1]![0], clamp(far / (leg || 1))), mix(points[i]![1], points[i + 1]![1], clamp(far / (leg || 1)))], leg: i }
    far -= leg
  }
  return { point: points[0]!, leg: 0 }
}
const onLine = (points: Point[], part: number) => legOf(points, part).point

/** Where every jar is now. */
function jarsAt(time: number) {
  const done = LOG.filter((step) => time >= step.time)
  const step = done.at(-1)
  const spots = new Map<Jar, Point>()
  const list = step ? step.after : START
  for (const jar of JARS) spots.set(jar, list.includes(jar) ? [placeX(list.indexOf(jar)), TOP] : slot(jar))
  const part = step ? clamp((time - step.time) / step.seconds) : 1
  if (!step || part >= 1) return { spots, list, step, part: 1, busy: false }
  // The others move over while the jar in use is up in the air.
  const shift = ease(clamp(((step.hit ? part : (part - 0.76) / 0.24) - 0.3) / 0.4))
  for (const jar of step.before) {
    if (jar === step.jar || jar === step.out) continue
    spots.set(jar, [mix(placeX(step.before.indexOf(jar)), placeX(step.after.indexOf(jar)), step.hit || step.before.includes(jar) ? shift : 1), TOP])
  }
  const front: Point = [placeX(0), TOP]
  if (step.hit) {
    const from: Point = [placeX(step.before.indexOf(step.jar)), TOP]
    spots.set(step.jar, onLine([from, [from[0], LANE], [front[0], LANE], front], ease(part)))
  } else {
    if (step.out) spots.set(step.out, part < 0.38 ? onLine(downWay(step.out), ease(part / 0.38)) : slot(step.out))
    spots.set(step.jar, part < 0.4 ? slot(step.jar)
      : part < 0.76 ? onLine(upWay(step.jar), ease((part - 0.4) / 0.36))
      : onLine([HAND, [560, 190], [560, LANE], [front[0], LANE], front], ease((part - 0.76) / 0.24)))
  }
  return { spots, list, step, part, busy: true }
}

/** The waiter goes with the jar on the stairs. */
function waiterAt(time: number): { x: number; y: number; walking: boolean; facing: 1 | -1; hold: boolean } {
  const stairs = (part: number): Point => onLine([[626, FLOOR.kitchen], [664, FLOOR.kitchen], [838, 336], [870, FLOOR.cellar]], part)
  const visit = time >= at('stairs') && time < at('full')
  if (visit) {
    const go = ramp(time, at('stairs') + 2.4, 1.8) - ramp(time, at('stairs') + 4.8, 1.8)
    const [x, y] = stairs(go)
    return { x, y, walking: go > 0 && go < 1, facing: time > at('stairs') + 4.8 ? -1 : 1, hold: false }
  }
  const { step, part, busy } = jarsAt(time)
  if (busy && step && !step.hit) {
    const down = part < 0.38
    const ride = down ? legOf(downWay(step.out!), ease(part / 0.38)) : legOf(upWay(step.jar), ease(clamp((part - 0.4) / 0.36)))
    // On the stairs the waiter carries the jar. Before and after that, the waiter stands at one end.
    const [first, last] = down ? [3, 5] : [4, 6]
    const carries = ride.leg >= first && ride.leg <= last && part < 0.76
    const below = down ? ride.leg > last : ride.leg < first
    const [x, y] = carries ? [ride.point[0], ride.point[1] + 10] : below ? [868, FLOOR.cellar] : [626, FLOOR.kitchen]
    return { x, y, walking: carries, facing: down ? 1 : -1, hold: carries }
  }
  return { x: 626, y: FLOOR.kitchen, walking: false, facing: -1, hold: false }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time >= at('real') && time < at('fail') ? <Real {...part} /> : <House {...part} />}
      <Plate x={812} y={46} size={33} text="LRU cache" opacity={show('name', 'real') + show('recap')} />
      <Plate x={812} y={112} size={26} text="O(1)" opacity={show('how', 'real') * ramp(time, at('how') + 5.6)} />
      <Board>
        {time < at('full') ? <Distance {...part} />
          : time < at('name') || time >= at('fail') ? <Order {...part} />
          : time < at('how') ? <Letters {...part} />
          : time < at('links') ? <Together {...part} />
          : time < at('real') ? <Relinked {...part} />
          : <NearAndFar {...part} />}
      </Board>
      <Cut time={time} at={[at('real'), at('fail')]} />
    </>
  )
}

/** The kitchen above, the cellar below. */
function House({ time, w }: Part) {
  const { spots, list, busy, step } = jarsAt(time)
  const waiter = waiterAt(time)
  const quick = during(script, time, 'stairs', 'full')
  const full = during(script, time, 'full', 'front')
  const last = list.at(-1)!
  const back = time >= at('front') + 5 && time < at('out') + 0.5 ? ramp(time, at('front') + 5) : 0
  const missing = time >= at('fail') + 5.5 && time < at('recap')
  const ringOf = (jar: Jar) => {
    if (busy && step?.jar === jar) return 1
    if (quick && jar === 'basil') return quick * ramp(time, at('stairs') + 0.5) * (1 - ramp(time, at('stairs') + 2))
    if (full) return list.includes(jar) ? full * ramp(time, at('full') + 3.6 + list.indexOf(jar) * 0.35) * (0.5 + Math.sin(time * 6) * 0.5) : 0
    if (jar === last) return back
    return 0
  }
  const ask = time >= at('full') && time < at('front') ? w.askTuna : time >= at('out') && time < at('again') ? w.askTuna : (time >= at('again') && time < at('name')) || time >= at('fail') + 5.3 ? w.askOlives : ''
  const askFrom = time >= at('recap') ? at('recap') : time >= at('fail') ? at('fail') + 5.3 : time >= at('again') ? at('again') : time >= at('out') ? at('out') : at('full')
  return (
    <TwoFloors>
      {/* The cook behind the counter. */}
      <g transform={`translate(20 ${TOP - 262 * 0.72}) scale(0.72)`}><Cook x={94} time={time} pose="standing" look={1} mood={missing ? -0.8 : 0.7} /></g>
      <rect x={16} y={TOP + 6} width={490} height={FLOOR.kitchen - TOP - 6} fill="url(#front)" />
      <rect x={10} y={TOP} width={502} height={11} rx={4} fill="url(#marble)" />
      {[0, 1, 2].map((i) => <rect key={i} x={placeX(i) - 50} y={TOP - 1} width={100} height={6} rx={3} fill={color.cheese} />)}
      {/* The shelf in the cellar. */}
      <rect x={0} y={348} width={664} height={9} fill={color.wood} />
      <rect x={0} y={348} width={664} height={3} fill="#c78f5a" />
      {JARS.map((jar) => <LowJar key={jar} x={slot(jar)[0]} y={348} text="" tone="" ghost opacity={Math.abs(spots.get(jar)![1] - 348) > 8 ? 1 : 0} />)}
      <Person x={waiter.x} y={waiter.y} scale={0.68} look={WAITER} time={time} walking={waiter.walking} facing={waiter.facing} arms={waiter.hold ? 'hold' : 'down'} mood={missing ? -0.6 : waiter.walking ? -0.1 : 0.7} />
      {JARS.map((jar, i) => (
        <LowJar key={jar} x={spots.get(jar)![0]} y={spots.get(jar)![1]} text={w[jar]} tone={TONE[jar]} ring={ringOf(jar)} opacity={time < at('stairs') ? ramp(time, 0.2 + i * 0.12, 0.3) : 1} />
      ))}
      <Plate x={884} y={166} size={21} fill="#fffdf6" ink={color.ink} text={w.stairs} opacity={quick * ramp(time, at('stairs') + 2.4)} />
      {ask && <Bubble x={118} y={66} shift={34} size={22} text={ask} opacity={ramp(time, askFrom + 0.2) * (busy && step && !step.hit && time < at('fail') ? 1 - ramp(time, step.time + step.seconds * 0.7) : busy && step?.hit ? 1 - ramp(time, step.time) : 1)} />}
      {time >= at('again') && time < at('name') && <Plate x={760} y={120} size={25} fill={color.leaf} text={w.again} opacity={ramp(time, at('again') + 2.4)} />}
      {missing && <Mark x={placeX(2) + 82} y={118} r={24} ok={false} opacity={ramp(time, at('fail') + 5.6)} />}
      {full > 0 && <Plate x={placeX(1)} y={56} size={25} fill={color.sauce} text={w.which} opacity={full * ramp(time, at('full') + 3.2)} />}
    </TwoFloors>
  )
}

/** From the counter at once, from the cellar over the stairs. */
function Distance({ time, w }: Part) {
  const open = time < at('stairs')
  const steps = 14
  const near = open ? 0 : ramp(time, at('stairs') + 0.6)
  const far = open ? 0 : clamp((time - at('stairs') - 2.4) / 3.4) * steps
  return (
    <g>
      <RowLabel y={426}>{w.counter}</RowLabel>
      <RowLabel y={500}>{w.cellar}</RowLabel>
      {open
        ? (
          <g>
            {START.map((jar, i) => <Node key={jar} x={260 + i * 130} y={418} width={118} height={50} size={23} text={w[jar]} fill="#d5efdf" stroke={color.leaf} opacity={ramp(time, 3.4 + i * 0.3)} />)}
            {JARS.filter((jar) => !START.includes(jar)).map((jar, i) => <Node key={jar} x={260 + i * 130} y={492} width={118} height={50} size={23} text={w[jar]} opacity={ramp(time, 0.2 + i * 0.3)} />)}
          </g>
        )
        : (
          <g>
            <circle cx={222} cy={418} r={15} fill={color.leaf} opacity={0.15 + near * 0.85} />
            <text x={252} y={428} fontSize={29} fontWeight={750} fill={color.leaf} opacity={near}>{w.once}</text>
            {Array.from({ length: steps }, (_, i) => <path key={i} d={`M${206 + i * 42} ${i < steps / 2 ? 474 + i * 5 : 474 + (steps - 1 - i) * 5}h30`} stroke={far > i ? color.sauce : color.muted} strokeWidth={10} strokeLinecap="round" />)}
            <text x={932} y={500} fontSize={fitSize(w.stairs, 27, 130)} fontWeight={700} textAnchor="end" fill={color.sauce} opacity={ramp(far, 2, 1)}>{w.stairs}</text>
          </g>
        )}
    </g>
  )
}

/** The counter as a line: just used on the left, longest unused on the right. */
function Order({ time, w }: Part) {
  const { list, step, part, busy } = jarsAt(time)
  const settled = !busy || part > 0.95
  const row = settled ? list : step!.before
  const out = busy && step?.out && part > 0.05 ? step.out : undefined
  const back = time >= at('front')
  const missing = time >= at('fail') + 5.5 && time < at('recap')
  return (
    <g>
      <text x={230} y={412} fontSize={fitSize(w.newest, 25, 330)} fontWeight={650} textAnchor="middle" fill={color.leaf} opacity={back ? 1 : 0.35}>{w.newest}</text>
      <text x={714} y={412} fontSize={fitSize(w.oldest, 25, 330)} fontWeight={650} textAnchor="middle" fill={color.sauce} opacity={back ? 1 : 0.35}>{w.oldest}</text>
      {row.map((jar, i) => {
        const x = 230 + i * 242
        const leaving = jar === out
        return (
          <g key={jar}>
            <Node x={x} y={464} width={180} height={66} size={31} text={w[jar]} fill={leaving || i === ROOM - 1 ? '#fbe3df' : i === 0 ? '#d5efdf' : color.track} stroke={leaving || i === ROOM - 1 ? color.sauce : i === 0 ? color.leaf : 'none'} dashed={leaving} />
            {i > 0 && <Arrow from={[x - 148, 464]} to={[x - 98, 464]} width={6} />}
          </g>
        )
      })}
      {out && <Arrow from={[812, 464]} to={[884, 464]} width={8} stroke={color.sauce} />}
      {missing && <g opacity={ramp(time, at('fail') + 5.6)}><Mark x={866} y={448} r={18} ok={false} /><text x={866} y={494} fontSize={fitSize(w.olives, 23, 110)} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.olives}</text></g>}
    </g>
  )
}

function Letters({ time, w }: Part) {
  const rows = [['L', 'least', w.least], ['R', 'recently', w.recently], ['U', 'used', w.used]] as const
  return (
    <g>
      {rows.map(([letter, english, meaning], i) => {
        const x = 170 + i * 310
        const on = ramp(time, at('name') + 2 + i * 0.6)
        return (
          <g key={letter}>
            <text x={x} y={446} fontSize={62} fontWeight={800} textAnchor="middle" fill={color.sauce}>{letter}</text>
            <text x={x} y={486} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={on}>{english}</text>
            {meaning !== english && <text x={x} y={520} fontSize={fitSize(meaning, 24, 290)} fontWeight={600} textAnchor="middle" fill={color.inkSoft} opacity={on}>{meaning}</text>}
          </g>
        )
      })}
    </g>
  )
}

/** Two arrows between neighbors: each one knows the other. */
function Both({ x, y, tone = color.ink, opacity = 1 }: { x: number; y: number; tone?: string; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <Arrow from={[x - 26, y - 10]} to={[x + 26, y - 10]} width={5} stroke={tone} />
      <Arrow from={[x + 26, y + 10]} to={[x - 26, y + 10]} width={5} stroke={tone} />
    </g>
  )
}

/** The hash map points straight at the jar in the list. */
function Together({ time, w }: Part) {
  const { list } = jarsAt(time)
  const found = 1
  const [map, order] = [ramp(time, at('how') + 1.6), ramp(time, at('how') + 4.8)]
  const x = (i: number) => 400 + i * 206
  return (
    <g>
      <g opacity={0.2 + map * 0.8}>
        <text x={28} y={412} fontSize={26} fontWeight={750} fill={color.ink}>Hash map</text>
        <text x={28} y={438} fontSize={fitSize(w.find, 22, 250)} fontWeight={600} fill={color.inkSoft}>{w.find}</text>
        {list.map((jar, i) => (
          <g key={jar}>
            <Node x={x(i)} y={408} width={136} height={44} size={25} text={w[jar]} fill={i === found && map > 0.5 ? color.cheese : '#fff'} stroke={color.ink} />
            <Arrow from={[x(i), 434]} to={[x(i), 464]} width={i === found ? 7 : 4} stroke={i === found ? color.sauce : color.ink} />
          </g>
        ))}
      </g>
      <g opacity={0.2 + order * 0.8}>
        <text x={28} y={488} fontSize={fitSize('Doubly linked list', 26, 250)} fontWeight={750} fill={color.ink}>Doubly linked list</text>
        <text x={28} y={514} fontSize={fitSize(w.order, 22, 250)} fontWeight={600} fill={color.inkSoft}>{w.order}</text>
        {list.map((jar, i) => (
          <g key={jar}>
            <Node x={x(i)} y={496} width={136} height={52} size={25} text={w[jar]} fill="#d5efdf" stroke={color.leaf} />
            {i > 0 && <Both x={(x(i) + x(i - 1)) / 2} y={496} />}
          </g>
        ))}
      </g>
    </g>
  )
}

/** The list before and after one jar moves to the front. New links are red. */
function Relinked({ time, w }: Part) {
  const step = LOG.find((item) => item.time > at('links'))!
  const near = (list: Jar[], a: Jar, b: Jar) => Math.abs(list.indexOf(a) - list.indexOf(b)) === 1
  const second = ramp(time, step.time + 0.6)
  return (
    <g>
      {[step.before, step.after].map((list, r) => {
        const y = 416 + r * 74
        const other = r ? step.before : step.after
        return (
          <g key={r} opacity={r ? 0.12 + second * 0.88 : 1}>
            <RowLabel y={y + 9}>{r ? w.after : w.before}</RowLabel>
            {list.map((jar, i) => {
              const x = 270 + i * 250
              const same = i > 0 && near(other, list[i - 1]!, jar)
              return (
                <g key={jar}>
                  <Node x={x} y={y} width={164} height={56} size={28} text={w[jar]} fill={jar === step.jar ? color.cheese : '#d5efdf'} stroke={jar === step.jar ? '#a8741a' : color.leaf} />
                  {i > 0 && <Both x={x - 125} y={y} tone={same ? color.ink : r ? color.sauce : color.muted} />}
                  {i > 0 && !same && !r && second > 0 && <Mark x={x - 125} y={y} r={15} ok={false} opacity={second} />}
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

/** A browser that keeps pictures, and a database that keeps pieces of its disk. */
function Real({ time }: Part) {
  const second = ramp(time, at('real') + 1.6)
  return (
    <g>
      <PlainWall tint="#cfdcf0" />
      <rect x={30} y={318} width={900} height={50} fill="url(#front)" />
      <rect x={18} y={306} width={924} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={250} y={308} width={380} height={236}>
        <rect width={380} height={30} fill="#dbe6e3" />
        {[18, 36, 54].map((x) => <circle key={x} cx={x} cy={15} r={5} fill={color.muted} />)}
        {['#8cc7e0', '#ffd66b', '#e7a08f'].map((tone, i) => (
          <g key={tone} transform={`translate(${18 + i * 117} 52)`} opacity={ramp(time, at('real') + 0.3 + i * 0.35)}>
            <rect width={108} height={88} rx={8} fill={tone} />
            <circle cx={80} cy={24} r={11} fill="#fffaf0" />
            <path d="M0 88V66L32 38L62 70L80 54L108 78V88Z" fill={color.leaf} />
          </g>
        ))}
        {[166, 188, 210].map((y, i) => <rect key={y} x={18} y={y} width={[330, 344, 210][i]} height={11} rx={5} fill="#c3d2cd" />)}
      </Monitor>
      <g opacity={second}>
        <rect x={520} y={52} width={380} height={254} rx={14} fill={color.ink} />
        <text x={710} y={92} fontSize={28} fontWeight={700} textAnchor="middle" fill="#fff">Database</text>
        {[0, 1, 2].map((i) => <rect key={i} x={552 + i * 108} y={112} width={98} height={58} rx={8} fill={color.cheese} stroke="#a8741a" strokeWidth={3} opacity={ramp(time, at('real') + 2.1 + i * 0.35)} />)}
        {[0, 1, 2].map((i) => <path key={i} d={`M${568 + i * 108} 132h66M${568 + i * 108} 150h44`} stroke={color.ink} strokeWidth={6} strokeLinecap="round" opacity={ramp(time, at('real') + 2.1 + i * 0.35)} />)}
        <path d="M596 216V278Q596 294 710 294T824 278V216Z" fill="#7d908a" />
        <ellipse cx={710} cy={216} rx={114} ry={16} fill="#b9c9c4" />
        <path d="M596 246Q596 262 710 262T824 246" stroke="#5d7378" strokeWidth={4} fill="none" />
      </g>
    </g>
  )
}

function NearAndFar({ time, w }: Part) {
  const rows = [[w.browser, w.pictures, w.net], ['Database', w.pages, w.disk]] as const
  return (
    <g>
      <text x={420} y={404} fontSize={fitSize(w.near, 25, 260)} fontWeight={650} textAnchor="middle" fill={color.leaf}>{w.near}</text>
      <text x={800} y={404} fontSize={fitSize(w.far, 25, 220)} fontWeight={650} textAnchor="middle" fill={color.sauce}>{w.far}</text>
      {rows.map(([name, near, far], r) => {
        const y = 440 + r * 58
        return (
          <g key={name} opacity={r ? 0.12 + ramp(time, at('real') + 1.8) * 0.88 : 1}>
            <text x={28} y={y + 9} fontSize={fitSize(name, 26, 190)} fontWeight={750} fill={color.ink}>{name}</text>
            <Node x={420} y={y} width={270} height={48} size={26} text={near} fill="#d5efdf" stroke={color.leaf} />
            <Arrow from={[694, y]} to={[570, y]} width={6} />
            <Node x={800} y={y} width={196} height={48} size={26} text={far} fill="#fbe3df" stroke={color.sauce} />
          </g>
        )
      })}
    </g>
  )
}
