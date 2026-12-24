import type { Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { MapText, NumberDisc, PointHand } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import {
  Axes, BLUE, FlatEarth, FloorAbove, Globe, globePlace, GOLD, mapPlace, PersonAbove, Pin, Pixels, pizzaColour, PlantAbove, RoundPizza, TableAbove, Word, type Point,
} from '../../../shop/GeometryParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { AppBar, Phone } from '../../../shop/Phone'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang] }

/** The dining room: one step is 92 units, zero is at the door. */
const STEP = 92
const DOOR: Point = [210, 44]
const KITCHEN = 3
const place = ([x, y]: Point): Point => [DOOR[0] + x * STEP, DOOR[1] + y * STEP]
const TABLES: readonly Point[] = [1, 2, 3].flatMap((y) => [1, 2, 3, 4, 5, 6, 7].map((x): Point => [x, y]))
const PLANTS: readonly Point[] = [[1.5, 1.5], [4.5, 0.62], [2.5, 2.5], [6.5, 2.5], [7.62, 1]]
const isNear = ([x, y]: Point) => PLANTS.some(([px, py]) => Math.hypot(px - x, py - y) < 0.75)
export const NEAR = TABLES.filter(isNear)
const GOAL: Point = [3, 2]
const X = color.sauce

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('third') || time >= at('recap') ? <DiningRoom {...part} />
        : time < at('use1') ? <Height {...part} />
        : time < at('use2') ? <Tap {...part} />
        : time < at('use3') ? <Picture {...part} />
        : time < at('flip') ? <Earth {...part} />
        : <Flip {...part} />}
      <Plate x={102} y={300} size={27} text="Coordinates" opacity={show('name', 'third') + show('recap')} />
      <Board>
        {time < at('count') ? <Many {...part} />
          : time < at('third') || time >= at('recap') ? <Steps {...part} />
          : time < at('use1') ? <Three {...part} />
          : time < at('use2') ? <Inside {...part} />
          : time < at('use3') ? <Paint {...part} />
          : time < at('flip') ? <NorthEast {...part} />
          : <ThreeWays {...part} />}
      </Board>
      <Cut time={time} at={[at('count'), at('third'), at('use1'), at('use2'), at('use3'), at('flip'), at('recap')]} />
    </>
  )
}

/** Which way is being counted now: where it starts, how far, and how much of it is drawn. */
function wayNow(time: number): { from: number; to: Point; start: number } {
  if (time >= at('recap')) return { from: 0, to: GOAL, start: at('recap') + 0.3 }
  if (time >= at('name')) return { from: 0, to: GOAL, start: at('name') - 10 }
  if (time >= at('zero')) return { from: KITCHEN, to: GOAL, start: at('zero') + 2.4 }
  if (time >= at('swap')) return { from: 0, to: [2, 3], start: at('swap') + 1.2 }
  return { from: 0, to: GOAL, start: at('count') + 0.8 }
}
const stepsOf = (time: number) => {
  const way = wayNow(time)
  return { ...way, right: clamp((time - way.start) / 0.5, 0, way.to[0]), down: clamp((time - way.start) / 0.5 - way.to[0], 0, way.to[1]) }
}

function DiningRoom({ time, w }: Part) {
  const counting = time >= at('count')
  const { from, to, right, down } = stepsOf(time)
  const arrived = counting && down >= to[1]
  const axes = time >= at('name') && time < at('third') ? ramp(time, at('name') + 1.4) : 0
  const there: Point = [from + to[0], to[1]]
  // The waiter walks between the tables.
  const walk = clamp((time - at('count') - 3.4) / 1.8)
  const spot: Point = time < at('count') ? [0, 0.5] : time < at('swap') ? (walk < 0.55 ? [mix(0, 2.5, walk / 0.55), 0.42] : [2.5, mix(0.42, 1.98, (walk - 0.55) / 0.45)]) : [2.5, 1.98]
  const served = time >= at('swap') || walk >= 1
  const [wx, wy] = place(spot)
  const good = time < at('swap') || (time >= at('name'))
  const sway = time < at('count') ? Math.sin(time * 1.6) * 40 : 0
  return (
    <>
      <FloorAbove />
      {[[0, w.door], [KITCHEN, w.kitchen]].map(([x, name]) => {
        const [dx] = place([Number(x), 0])
        return (
          <g key={x}>
            <rect x={dx - 52} width={104} height={26} fill={x === 0 ? '#bfe0ec' : '#ffe2a0'} />
            <rect x={dx - 30} y={29} width={60} height={14} rx={3} fill="#b9573f" opacity={0.55} />
            <Word x={dx} y={21} text={String(name)} size={21} room={98} anchor="middle" weight={750} />
          </g>
        )
      })}
      <Axes x={DOOR[0]} y={DOOR[1]} unit={STEP} right={7.55} down={3.35} downwards gridStroke="#a98a5a" opacity={axes} width={5} />
      {TABLES.map((table) => {
        const [x, y] = place(table)
        const near = time < at('count') && isNear(table) ? ramp(time, at('lost') + 1 + NEAR.indexOf(table) * 0.17, 0.3) : 0
        const hit = arrived && table[0] === there[0] && table[1] === there[1]
        const old = time >= at('swap') && time < at('name') && table[0] === GOAL[0] && table[1] === GOAL[1]
        return <TableAbove key={`${table}`} x={x} y={y} r={22} glow={near} tone={hit ? (good ? '#a6d9b4' : '#f5b5a6') : old ? '#a6d9b4' : undefined} stroke={hit ? (good ? color.leaf : color.sauce) : undefined} />
      })}
      {PLANTS.map((plant) => <PlantAbove key={`${plant}`} x={place(plant)[0]} y={place(plant)[1]} size={0.85} />)}
      {time < at('count') && NEAR.map((table, i) => <Word key={i} x={place(table)[0]} y={place(table)[1] + 11} text="?" size={32} anchor="middle" weight={750} opacity={ramp(time, at('lost') + 1 + i * 0.17, 0.3)} />)}

      {served && <RoundPizza x={place(GOAL)[0]} y={place(GOAL)[1]} r={16} />}
      <PersonAbove x={wx} y={wy} look={WAITER} size={0.74} turn={counting ? (walk > 0 && walk < 0.55 ? 0 : walk >= 1 ? 0 : 90) : 60 + sway} holds={!served}>
        {!served && <RoundPizza x={0} y={0} r={18} />}
      </PersonAbove>
      <PersonAbove x={84} y={200} look={OWNER} turn={-40} size={1.05} />
      <Bubble x={86} y={160} shift={12} text={w.near} size={21} opacity={during(script, time, 'open', 'count') * ramp(time, at('open') + 1.6)} />

      {counting && (
        <g>
          <Arrow from={place([from, 0])} to={place([from + right, 0])} stroke={X} width={8} opacity={right > 0.1 ? 1 : 0} />
          <Arrow from={place([from + to[0], 0])} to={place([from + to[0], Math.max(0, down - 0.28)])} stroke={BLUE} width={8} opacity={down > 0.4 ? 1 : 0} />
          {Array.from({ length: to[0] }, (_, i) => <NumberDisc key={i} x={place([from + i + 0.5, 0])[0]} y={DOOR[1] + 6} r={17} text={`${i + 1}`} fill={X} opacity={clamp(right - i)} />)}
          {Array.from({ length: to[1] }, (_, i) => <NumberDisc key={i} x={place([from + to[0], 0])[0]} y={place([0, i + 0.5])[1]} r={17} text={`${i + 1}`} fill={BLUE} opacity={clamp(down - i)} />)}
          <NumberDisc x={place([from, 0])[0]} y={DOOR[1] + 6} r={19} text="0" fill={color.ink} />
          <Mark x={place(there)[0] + 27} y={place(there)[1] - 25} ok={good} opacity={arrived ? ramp(time, wayNow(time).start + 2.6, 0.3) : 0} />
        </g>
      )}
      {axes > 0 && <NumberName x={DOOR[0] + 7.95 * STEP} y={DOOR[1] + 10} text="x" fill={X} opacity={axes} />}
      {axes > 0 && <NumberName x={DOOR[0] - 28} y={DOOR[1] + 3.35 * STEP} text="y" fill={BLUE} opacity={axes} />}
    </>
  )
}

function NumberName({ x, y, text, fill, opacity }: { x: number; y: number; text: string; fill: string; opacity: number }) {
  return <text x={x} y={y} fontSize={42} fontWeight={750} textAnchor="middle" fill={fill} opacity={opacity}>{text}</text>
}

/** How many tables stand near a plant. */
function Many({ time, w }: Part) {
  const done = clamp((time - at('lost') - 1) / 0.17, 0, NEAR.length)
  return (
    <g>
      <g opacity={1 - ramp(time, at('lost') + 0.2)}>
        <PlantAbove x={250} y={452} size={2} />
        <Arrow from={[316, 452]} to={[420, 452]} grow={ramp(time, at('open') + 1.8)} />
        <Node x={560} y={452} width={220} height={70} size={32} text={w.which} fill={color.cheese} opacity={ramp(time, at('open') + 2.6)} />
      </g>
      <g opacity={ramp(time, at('lost') + 0.4)}>
        <Word x={28} y={420} text={w.tables} room={420} />
        <Tally x={28} y={446} total={NEAR.length} done={done} size={46} gap={9} fill={GOLD} />
        <text x={880} y={490} fontSize={70} fontWeight={750} textAnchor="middle" fill={color.ink}>{Math.floor(done)}</text>
      </g>
    </g>
  )
}

/** The two numbers in their boxes. */
function Pair({ x, y, a, b, c, on = [1, 1, 1] }: { x: number; y: number; a: number; b: number; c?: number; on?: readonly number[] }) {
  const all = [a, b, ...(c === undefined ? [] : [c])]
  const tones = [X, BLUE, GOLD]
  const width = all.length * 96
  return (
    <g fontSize={64} fontWeight={750} fill={color.ink} textAnchor="middle">
      <text x={x - width / 2 - 14} y={y + 20}>(</text>
      {all.map((n, i) => (
        <g key={i}>
          <Node x={x - width / 2 + 48 + i * 96} y={y} width={72} height={76} size={50} text={on[i]! > 0.5 ? `${n}` : '?'} fill={on[i]! > 0.5 ? tones[i]! : color.track} ink={on[i]! > 0.5 ? '#fff' : color.muted} />
          {i < all.length - 1 && <text x={x - width / 2 + 97 + i * 96} y={y + 24} fontSize={50}>,</text>}
        </g>
      ))}
      <text x={x + width / 2 + 14} y={y + 20}>)</text>
    </g>
  )
}

function Steps({ time, w }: Part) {
  const { to, right, down } = stepsOf(time)
  const swap = time >= at('swap') && time < at('zero')
  const zero = time >= at('zero') && time < at('name')
  const named = time >= at('name')
  return (
    <g>
      <Arrow from={[58, 424]} to={[138, 424]} stroke={X} width={7} />
      <Word x={156} y={433} text={`${named ? 'x: ' : ''}${w.right}`} size={29} room={150} fill={X} weight={750} />
      <Arrow from={[98, 462]} to={[98, 516]} stroke={BLUE} width={7} />
      <Word x={156} y={500} text={`${named ? 'y: ' : ''}${w.down}`} size={29} room={150} fill={BLUE} weight={750} />
      <Pair x={440} y={453} a={to[0]} b={to[1]} on={[right >= to[0] ? 1 : 0, down >= to[1] ? 1 : 0]} />
      {swap && (
        <g opacity={ramp(time, at('swap') + 3.8)}>
          <text x={616} y={474} fontSize={56} fontWeight={750} textAnchor="middle" fill={color.sauce}>≠</text>
          <Pair x={790} y={453} a={GOAL[0]} b={GOAL[1]} />
        </g>
      )}
      {!swap && (
        <g opacity={down >= to[1] ? ramp(time, zero ? at('zero') + 5 : time < at('swap') ? at('count') + 3.4 : time >= at('recap') ? at('recap') + 3 : 0) : 0}>
          <Arrow from={[590, 453]} to={[668, 453]} />
          <Node x={800} y={453} width={220} height={74} size={30} text={zero ? w.other : w.here} fill={zero ? '#fbe3df' : '#d6ebe0'} stroke={zero ? color.sauce : color.leaf} />
        </g>
      )}
    </g>
  )
}

/** The same table with the room in three directions. */
const solid = ([x, y, z]: readonly [number, number, number]): Point => [490 + x * 88 - y * 180, 112 + x * 12 + y * 46 - z * 66]
function Height({ time }: Part) {
  const [tx, ty] = solid([3, 2, 0])
  const [lx, ly] = solid([3, 2, 2])
  const grow = (d: number) => ramp(time, at('third') + d, 0.7)
  const floor = [[0, 0, 0], [5, 0, 0], [5, 2.7, 0], [0, 2.7, 0]] as const
  const line = (a: readonly [number, number, number], b: readonly [number, number, number]) => `M${solid(a).join(' ')}L${solid(b).join(' ')}`
  return (
    <>
      <PlainWall tint="#cfd6f2" />
      <rect y={112} width={960} height={256} fill="#d8c49a" />
      <path d={`M${floor.map((p) => solid(p).join(' ')).join('L')}Z`} fill="#ecd9b4" stroke="#c9a970" strokeWidth={3} />
      <path d={[...[1, 2, 3, 4].map((x) => line([x, 0, 0], [x, 2.7, 0])), ...[1, 2].map((y) => line([0, y, 0], [5, y, 0]))].join('')} stroke="#c9a970" strokeWidth={2} />
      <Arrow from={solid([0, 0, 0])} to={solid([3, 0, 0])} stroke={X} width={8} grow={grow(0.2)} />
      <Arrow from={solid([3, 0, 0])} to={solid([3, 1.7, 0])} stroke={BLUE} width={8} grow={grow(0.9)} />
      <ellipse cx={tx} cy={ty + 16} rx={48} ry={12} fill="#0d231e" opacity={0.2} />
      <path d={`M${tx} ${ty + 14}V${ty - 14}`} stroke={color.woodDark} strokeWidth={12} />
      <ellipse cx={tx} cy={ty - 14} rx={44} ry={15} fill={color.wood} />
      <ellipse cx={tx} cy={ty - 18} rx={44} ry={15} fill="#fffaf0" stroke="#c99a5b" strokeWidth={3} />
      <path d={`M${lx} 0V${ly - 34}`} stroke={color.ink} strokeWidth={4} />
      <path d={`M${lx - 34} ${ly - 6}Q${lx - 30} ${ly - 36} ${lx} ${ly - 36}T${lx + 34} ${ly - 6}Z`} fill={color.counter} />
      <ellipse cx={lx} cy={ly - 6} rx={34} ry={7} fill="#ffe9b0" />
      <path d={`M${lx - 32} ${ly}L${tx - 60} ${ty - 14}H${tx + 60}L${lx + 32} ${ly}Z`} fill="#ffe9b0" opacity={0.35 * grow(2.6)} />
      <Arrow from={[tx, ty - 18]} to={[lx, ly + 6]} stroke={GOLD} width={8} grow={grow(1.8)} />
      <NumberDisc x={solid([0, 0, 0])[0]} y={solid([0, 0, 0])[1]} r={18} text="0" />
      {[1, 2, 3].map((x) => <NumberDisc key={x} x={solid([x, 0, 0])[0] - 43} y={solid([x, 0, 0])[1] - 8} r={15} text={`${x}`} fill={X} opacity={ramp(time, at('third') + 0.2 + x * 0.2)} />)}
      {[1, 2].map((y) => <NumberDisc key={y} x={solid([3, y - 0.6, 0])[0]} y={solid([3, y - 0.6, 0])[1]} r={15} text={`${y}`} fill={BLUE} opacity={ramp(time, at('third') + 0.9 + y * 0.25)} />)}
      {[1, 2].map((z) => <NumberDisc key={z} x={tx + 24} y={solid([3, 2, z - 0.4])[1]} r={15} text={`${z}`} fill={GOLD} opacity={ramp(time, at('third') + 1.8 + z * 0.4)} />)}
      <Plate x={110} y={56} size={34} text="x, y, z" />
    </>
  )
}
function Three({ time, w }: Part) {
  const on = [0.8, 1.6, 2.8].map((d) => ramp(time, at('third') + d))
  return (
    <g>
      <Pair x={270} y={453} a={3} b={2} c={2} on={on} />
      {[['x', w.right, X], ['y', w.down, BLUE], ['z', w.high, GOLD]].map(([name, text, fill], i) => (
        <Word key={i} x={560} y={414 + i * 48} text={`${name}: ${text}`} size={32} room={360} fill={fill} weight={750} opacity={on[i]} />
      ))}
    </g>
  )
}

/** The phone counts its screen from the top left corner: 400 to the right, 720 down. */
const SCREEN = { x: 180, y: 28, scale: 0.425 }
const BUTTON = { x: 90, y: 460, width: 220, height: 80 }
const FINGER: Point = [200, 500]
function App({ w }: { w: Part['w'] }) {
  return (
    <g>
      <rect width={170} height={306} fill="#fffdf6" />
      <AppBar width={170} title="Pizza" />
      <RoundPizza x={85} y={112} r={46} />
      <rect x={42} y={168} width={86} height={9} rx={4} fill="#d5e2de" />
      <rect x={BUTTON.x * SCREEN.scale} y={BUTTON.y * SCREEN.scale} width={BUTTON.width * SCREEN.scale} height={BUTTON.height * SCREEN.scale} rx={8} fill={color.leaf} />
      <Word x={85} y={220} text={w.button} size={21} room={72} anchor="middle" fill="#fff" weight={750} />
      <rect x={24} y={252} width={122} height={9} rx={4} fill="#d5e2de" />
      <rect x={24} y={272} width={96} height={9} rx={4} fill="#d5e2de" />
    </g>
  )
}
function Tap({ time, w }: Part) {
  const press = ramp(time, at('use1') + 0.3, 0.8)
  const [fx, fy] = [SCREEN.x + FINGER[0] * SCREEN.scale, SCREEN.y + FINGER[1] * SCREEN.scale]
  const lens = ramp(time, at('use1') + 1.2)
  const zoom = 2.7
  const [lx, ly, r] = [660, 184, 158]
  return (
    <>
      <PlainWall tint="#f1cfd8" />
      <Phone x={SCREEN.x} y={SCREEN.y} width={170} height={306}><App w={w} /></Phone>
      <circle cx={fx} cy={fy} r={10 + ((time * 26) % 22)} fill="none" stroke={color.sauce} strokeWidth={4} opacity={press * (1 - ((time * 26) % 22) / 22)} />
      <PointHand x={mix(fx + 60, fx, press)} y={mix(fy + 130, fy, press)} sleeve={color.counter} />
      <g opacity={lens}>
        <path d={`M${fx + 12} ${fy - 14}L${lx - r + 10} ${ly - 70}M${fx + 12} ${fy + 8}L${lx - r + 14} ${ly + 80}`} stroke={color.ink} strokeWidth={3} strokeDasharray="8 8" opacity={0.6} />
        <clipPath id="coordinates-lens"><circle cx={lx} cy={ly} r={r} /></clipPath>
        <circle cx={lx} cy={ly} r={r + 9} fill={color.ink} />
        <g clipPath="url(#coordinates-lens)">
          <rect x={lx - r} y={ly - r} width={r * 2} height={r * 2} fill="#fffdf6" />
          <g transform={`translate(${lx} ${ly}) scale(${zoom}) translate(${-FINGER[0] * SCREEN.scale} ${-FINGER[1] * SCREEN.scale})`}>
            <rect x={BUTTON.x * SCREEN.scale} y={BUTTON.y * SCREEN.scale} width={BUTTON.width * SCREEN.scale} height={BUTTON.height * SCREEN.scale} rx={8} fill={color.leaf} />
            <rect x={42} y={168} width={86} height={9} rx={4} fill="#d5e2de" />
          </g>
          <path d={`M${lx - r} ${ly}H${lx}`} stroke={X} strokeWidth={6} strokeDasharray="14 9" />
          <path d={`M${lx} ${ly - r}V${ly}`} stroke={BLUE} strokeWidth={6} strokeDasharray="14 9" />
          <circle cx={lx} cy={ly} r={13} fill="#fff" stroke={color.ink} strokeWidth={5} />
        </g>
        <MapText x={lx - 96} y={ly + 72} text={`x: ${FINGER[0]}`} size={29} fill={X} />
        <MapText x={lx + 76} y={ly - 86} text={`y: ${FINGER[1]}`} size={29} fill={BLUE} />
      </g>
    </>
  )
}
/** Is the finger inside the button, to the side and down? */
function Inside({ time, w }: Part) {
  const rows = [['x', 400, BUTTON.x, BUTTON.width, FINGER[0], X], ['y', 720, BUTTON.y, BUTTON.height, FINGER[1], BLUE]] as const
  const width = 520
  return (
    <g>
      {rows.map(([name, all, from, size, finger, fill], i) => {
        const y = 418 + i * 72
        const seen = ramp(time, at('use1') + 2.4 + i * 1.1)
        const go = (n: number) => 90 + (n / all) * width
        return (
          <g key={name}>
            <text x={44} y={y + 12} fontSize={36} fontWeight={750} fill={fill}>{name}</text>
            <rect x={90} y={y - 17} width={width} height={34} rx={6} fill={color.track} />
            <rect x={go(from)} y={y - 17} width={(size / all) * width} height={34} fill={color.leaf} opacity={0.75} />
            <g opacity={seen}>
              <path d={`M${go(finger)} ${y - 25}V${y + 25}`} stroke={color.ink} strokeWidth={7} strokeLinecap="round" />
              <text x={go(finger) + 14} y={y + 10} fontSize={27} fontWeight={750} fill={i ? color.ink : '#fff'}>{i && size < 100 ? '' : finger}</text>
              {i === 1 && <text x={go(from) - 12} y={y + 10} fontSize={27} fontWeight={750} textAnchor="end" fill={color.ink}>{finger}</text>}
              <Mark x={652} y={y} ok r={19} />
            </g>
          </g>
        )
      })}
      <g opacity={ramp(time, at('use1') + 4.4)}>
        <Arrow from={[694, 454]} to={[738, 454]} />
        <Node x={844} y={454} width={184} height={70} size={29} text={w.button} fill={color.leaf} ink="#fff" />
      </g>
    </g>
  )
}

/** A picture of 24 by 15 pixels. It is painted line by line. */
const IMAGE = { columns: 24, rows: 15, size: 14.2 }
const tone = (column: number, row: number) => pizzaColour((column - 11.5) / 7, (row - 7) / 7, '#8fc7dc')!
const painted = (time: number) => Math.floor(clamp((time - at('use2') - 0.4) / 4.6) * (IMAGE.columns * IMAGE.rows - 1))
function Picture({ time }: Part) {
  const n = painted(time)
  const [column, row] = [n % IMAGE.columns, Math.floor(n / IMAGE.columns)]
  const { size } = IMAGE
  return (
    <>
      <PlainWall tint="#cfd6f2" />
      <Bench x={250} width={460} />
      <Monitor x={480} y={258} width={IMAGE.columns * size} height={IMAGE.rows * size - 9}>
        <g transform="scale(1 0.96)">
          <rect width={IMAGE.columns * size} height={IMAGE.rows * size} fill="#fff" />
          <Pixels x={0} y={0} columns={IMAGE.columns} rows={IMAGE.rows} size={size} gap={1} paint={(c, r) => (r * IMAGE.columns + c <= n ? tone(c, r) : '#eef3f1')} />
          <path d={`M0 ${(row + 0.5) * size}H${column * size}`} stroke={X} strokeWidth={4} />
          <path d={`M${(column + 0.5) * size} 0V${row * size}`} stroke={BLUE} strokeWidth={4} />
          <rect x={column * size - 2} y={row * size - 2} width={size + 4} height={size + 4} fill={tone(column, row)} stroke={color.ink} strokeWidth={4} />
        </g>
      </Monitor>
      <Person x={138} y={362} look={5} time={time} mood={0.8} arms="point" />
      <Person x={838} y={362} look={3} time={time} mood={0.8} facing={-1} />
    </>
  )
}
function Paint({ time, w }: Part) {
  const n = painted(time)
  const [column, row] = [n % IMAGE.columns, Math.floor(n / IMAGE.columns)]
  return (
    <g>
      <Word x={36} y={464} text={w.pixel} size={32} room={130} />
      <Pair x={330} y={453} a={column} b={row} />
      <Arrow from={[484, 453]} to={[566, 453]} />
      <rect x={596} y={408} width={92} height={92} rx={8} fill={tone(column, row)} stroke={color.ink} strokeWidth={5} />
      <Pixels x={740} y={399} columns={IMAGE.columns} rows={IMAGE.rows} size={7.3} paint={(c, r) => (r * IMAGE.columns + c <= n ? tone(c, r) : '#e4ecea')} />
    </g>
  )
}

const ISTANBUL: Point = [29, 41]
const MAP = { x: 470, y: 226, unit: 2.6 }
function Earth({ time }: Part) {
  const [px, py] = mapPlace(MAP.x, MAP.y, MAP.unit, ISTANBUL)
  const [north, east] = [ramp(time, at('use3') + 1.8, 0.8), ramp(time, at('use3') + 2.8, 0.8)]
  return (
    <>
      <rect width={960} height={368} fill="#cfe8f0" />
      <FlatEarth {...MAP} />
      <path d={[...Array.from({ length: 13 }, (_, i) => `M${MAP.x + (i * 30 - 180) * MAP.unit} 0V368`), ...[-30, 30, 60].map((n) => `M0 ${MAP.y - n * MAP.unit}H960`)].join('')} stroke="#fff" strokeWidth={2} opacity={0.8} />
      <path d={`M0 ${MAP.y}H960M${MAP.x} 0V368`} stroke={color.ink} strokeWidth={4} />
      <path d={`M${px} ${MAP.y}V${mix(MAP.y, py, north)}`} stroke={BLUE} strokeWidth={8} />
      <path d={`M${MAP.x} ${py}H${mix(MAP.x, px, east)}`} stroke={X} strokeWidth={8} opacity={east > 0 ? 1 : 0} />
      <NumberDisc x={MAP.x} y={MAP.y} r={18} text="0" />
      <Pin x={px} y={py} size={1.25} opacity={ramp(time, at('use3') + 0.8)} />
      <MapText x={px + 134} y={py - 54} text="İstanbul" size={28} opacity={ramp(time, at('use3') + 1)} />
      <MapText x={px + 42} y={MAP.y - 46} text="41" size={27} fill={BLUE} opacity={north} />
      <MapText x={MAP.x - 34} y={py} text="29" size={27} fill={X} opacity={east} />
    </>
  )
}
function NorthEast({ time, w }: Part) {
  return (
    <g>
      {[[ISTANBUL[1], w.north, BLUE, 1.8], [ISTANBUL[0], w.east, X, 2.8]].map(([n, text, fill, d], i) => (
        <g key={i} opacity={ramp(time, at('use3') + Number(d))}>
          <Node x={i ? 620 : 160} y={453} width={130} height={82} size={50} text={`${n}°`} fill={String(fill)} ink="#fff" />
          <Word x={i ? 706 : 246} y={466} text={String(text)} size={36} room={200} fill={String(fill)} weight={750} />
        </g>
      ))}
      {time < at('use3') + 1.8 && <Pin x={480} y={500} size={2} opacity={ramp(time, at('use3') + 0.3)} />}
    </g>
  )
}

/** y up, y down, and a ball. */
function Flip({ time }: Part) {
  const seen = (d: number) => ramp(time, at('flip') + d)
  const spot = (x: number, y: number, opacity: number) => <circle cx={x} cy={y} r={12} fill={color.cheese} stroke={color.ink} strokeWidth={4} opacity={opacity} />
  const middle: Point = [20 + time * 6 - at('flip') * 6, 24]
  const { at: pin, front } = globePlace(128, middle, ISTANBUL)
  return (
    <>
      <PlainWall tint="#cfd6f2" />
      <g opacity={seen(0.1)}>
        <rect x={40} y={34} width={270} height={300} rx={10} fill="#22312d" />
        <rect x={50} y={44} width={250} height={280} rx={5} fill="#fbfdfc" />
        <Axes x={86} y={82} unit={52} right={3.5} down={3.6} downwards width={5} names={['', '']} />
        <text x={292} y={68} fontSize={30} fontWeight={750} textAnchor="end" fill={X}>x</text>
        <text x={68} y={312} fontSize={30} fontWeight={750} textAnchor="middle" fill={BLUE}>y</text>
        <NumberDisc x={86} y={82} r={16} text="0" />
        {spot(86 + 3 * 52, 82 + 2 * 52, 1)}
      </g>
      <g opacity={seen(1.8)}>
        <rect x={352} y={34} width={270} height={300} rx={4} fill={color.woodDark} />
        <rect x={362} y={44} width={250} height={280} fill="#2f5d4c" />
        <Axes x={404} y={284} unit={52} right={3.4} up={3.7} stroke="#fff" gridStroke="#4b7a68" width={5} />
        <text x={600} y={266} fontSize={30} fontWeight={750} textAnchor="end" fill="#ffb3a5">x</text>
        <text x={384} y={86} fontSize={30} fontWeight={750} textAnchor="middle" fill="#a9dcf5">y</text>
        <NumberDisc x={404} y={284} r={16} text="0" />
        {spot(404 + 3 * 52, 284 - 2 * 52, 1)}
      </g>
      <g opacity={seen(3.6)}>
        <Globe x={794} y={184} r={128} middle={middle}>
          {front && <Pin x={pin[0]} y={pin[1]} />}
        </Globe>
      </g>
    </>
  )
}
function ThreeWays({ time, w }: Part) {
  const seen = (d: number) => ramp(time, at('flip') + d)
  return (
    <g>
      {[[175, w.screen, 0.1], [487, w.school, 1.8], [794, w.earth, 3.6]].map(([x, text, d], i) => (
        <g key={i} opacity={seen(Number(d))}>
          <Word x={Number(x)} y={414} text={String(text)} size={28} room={270} anchor="middle" />
          {i < 2 ? (
            <g>
              <text x={Number(x) - 34} y={494} fontSize={46} fontWeight={750} textAnchor="middle" fill={BLUE}>y</text>
              <Arrow from={[Number(x) + 22, i ? 516 : 446]} to={[Number(x) + 22, i ? 446 : 516]} stroke={BLUE} width={8} />
            </g>
          ) : (
            <g>
              <rect x={742} y={446} width={104} height={64} rx={4} fill="#cfe8f0" stroke={BLUE} strokeWidth={4} />
              <path d="M768 446V510M794 446V510M820 446V510M742 478H846" stroke="#fff" strokeWidth={3} />
              <Mark x={850} y={448} ok={false} r={19} />
            </g>
          )}
        </g>
      ))}
    </g>
  )
}
