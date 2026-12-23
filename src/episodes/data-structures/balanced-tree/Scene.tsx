import { fill, formatNumber, type Lang } from '../../../engine/language'
import { during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import { CountRow, Lantern, Link, Terrace, type Point } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

export interface Knot { number: number; left?: Knot; right?: Knot }
const height = (knot?: Knot): number => (knot ? 1 + Math.max(height(knot.left), height(knot.right)) : 0)
const copy = (knot?: Knot): Knot | undefined => knot && { number: knot.number, left: copy(knot.left), right: copy(knot.right) }

function hang(knot: Knot | undefined, number: number): Knot {
  if (!knot) return { number }
  if (number < knot.number) knot.left = hang(knot.left, number)
  else knot.right = hang(knot.right, number)
  return knot
}
/** The right child goes up, the old top goes down to its left. */
function rotateLeft(top: Knot): Knot {
  const middle = top.right!
  top.right = middle.left
  middle.left = top
  return middle
}
/** Turns the lowest place where the right side is two levels longer than the left. */
function repair(knot: Knot): Knot {
  if (knot.right) knot.right = repair(knot.right)
  return height(knot.right) - height(knot.left) > 1 ? rotateLeft(knot) : knot
}
export const isBalanced = (knot?: Knot): boolean => !knot || (Math.abs(height(knot.left) - height(knot.right)) < 2 && isBalanced(knot.left) && isBalanced(knot.right))

/** A tree as a picture: the level of every number, and what hangs from what. 0 is the beam at the top. */
interface Shape { level: Map<number, number>; links: [number, number][] }
function shapeOf(root: Knot): Shape {
  const shape: Shape = { level: new Map(), links: [] }
  const walk = (knot: Knot | undefined, level: number, from: number) => {
    if (!knot) return
    shape.level.set(knot.number, level)
    shape.links.push([from, knot.number])
    walk(knot.left, level + 1, knot.number)
    walk(knot.right, level + 1, knot.number)
  }
  walk(root, 0, 0)
  return shape
}
/** The tree after every new number: first as it hangs there, then after the turn (if there is one). */
export function record(numbers: number[], turns: boolean) {
  let root: Knot | undefined
  return numbers.map((number) => {
    root = hang(root, number)
    const hung = shapeOf(root)
    if (turns) root = repair(root)
    return { number, hung, turned: shapeOf(root), root: copy(root)! }
  })
}
const NUMBERS = [1, 2, 3, 4, 5, 6, 7]
export const CHAIN = record(NUMBERS, false)
export const TURNED = record(NUMBERS, true)
const levelsOf = (shape: Shape) => Math.max(...shape.level.values()) + 1

const xOf = (number: number) => 480 + (number - 4) * 98

/** Draws the tree while it turns. A link that changes slides along the link between the two lanterns that turn. */
function Lanterns({ before, after = before, turn = 0, step, r = 21, x = xOf, top = 58, come, ring, red = 0 }: {
  before: Shape; after?: Shape; turn?: number; step: number; r?: number; x?: (number: number) => number; top?: number
  come?: (number: number) => number; ring?: (number: number) => number; red?: number
}) {
  const spot = (number: number): Point => [x(number), top + mix(before.level.get(number)!, after.level.get(number)!, turn) * step]
  const same = (a: [number, number], b: [number, number]) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0])
  const stay = before.links.filter((link) => after.links.some((other) => same(link, other)))
  const gone = before.links.filter((link) => !after.links.some((other) => same(link, other)))
  const fresh = after.links.filter((link) => !before.links.some((other) => same(link, other)))
  const end = (number: number, other: Point): Point => (number === 0 ? [other[0], 8 - r] : spot(number))
  const string = (key: string, a: Point, b: Point, on: number, tone = '#e9d3a8', width = 4) => <Link key={key} from={a} to={b} r={r} stroke={tone} width={width} grow={on} />
  return (
    <g>
      {stay.map(([a, b]) => string(`${a}-${b}`, end(a, spot(b)), end(b, spot(a)), come?.(b) ?? 1))}
      {gone.map((link) => {
        // The new link shares one end with the old one. The other end slides over.
        const next = fresh.find((other) => other[0] === link[0] || other[1] === link[1])!
        const [shared, from, to] = next[0] === link[0] ? [link[0], link[1], next[1]] : [link[1], link[0], next[0]]
        const slide: Point = [mix(spot(from)[0], spot(to)[0], turn), mix(spot(from)[1], spot(to)[1], turn)]
        // On the way it holds on to the link itself, not to the edge of a lantern.
        const start: Point = shared === 0 ? [slide[0], 8 - r] : spot(shared)
        const far = Math.hypot(slide[0] - start[0], slide[1] - start[1]) || 1
        const reach = Math.min(1, Math.sin(turn * Math.PI) * 2) * r
        return string(`${link}`, start, [slide[0] + ((slide[0] - start[0]) / far) * reach, slide[1] + ((slide[1] - start[1]) / far) * reach], 1, turn > 0 && turn < 1 ? '#ff6b52' : '#e9d3a8', turn > 0 && turn < 1 ? 6 : 4)
      })}
      {red > 0 && fresh.map(([a, b]) => <g key={`${a}+${b}`} opacity={red}>{string('new', end(a, spot(b)), end(b, spot(a)), 1, '#ff6b52', 6)}</g>)}
      {[...before.level.keys()].map((number) => {
        const on = come?.(number) ?? 1
        const [px, py] = spot(number)
        return <Lantern key={number} x={px} y={py - (1 - on) * 26} r={r} text={String(number)} opacity={on} ring={ring?.(number) ?? 0} />
      })}
    </g>
  )
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('chain') ? <Rule {...part} />
        : time < at('turn') ? <Chain {...part} />
        : time < at('tall') ? <Turning {...part} />
        : time < at('wide') ? <Tall {...part} />
        : time < at('links') ? <Wide {...part} />
        : time < at('recap') ? <Links {...part} />
        : <Turning {...part} />}
      <Plate x={170} y={52} size={29} text="Balanced tree" opacity={show('name', 'wide') * (time < at('tall') ? 1 : 0) + show('recap')} />
      <Plate x={790} y={52} size={29} text="Rotation" opacity={show('name', 'tall') * ramp(time, at('name') + 2.2)} />
      <Plate x={480} y={44} size={31} text="B-tree" opacity={show('wide', 'links') * ramp(time, at('wide') + 3)} />

      <Board>
        {time < at('chain') ? <Sides {...part} />
          : time < at('turn') ? <ChainCount {...part} />
          : time < at('more') || (time >= at('name') && time < at('tall')) ? <BeforeAfter {...part} />
          : time < at('name') || time >= at('recap') ? <LevelCount {...part} />
          : time < at('wide') ? <Million {...part} />
          : time < at('links') ? <BTreeCount {...part} />
          : <Changed {...part} />}
      </Board>
      <Cut time={time} at={[at('chain'), at('turn'), at('tall'), at('wide'), at('links'), at('recap')]} />
    </>
  )
}

const Waiter = ({ time, mood = 0.7, point = true, x = 80 }: { time: number; mood?: number; point?: boolean; x?: number }) => <Person x={x} y={362} look={WAITER} time={time} arms={point ? 'point' : 'down'} mood={mood} />

/** One lantern and its two sides. */
function Rule({ time, w }: Part) {
  const [l, r] = [ramp(time, at('open') + 2.8, 0.7), ramp(time, at('open') + 4.8, 0.7)]
  const p = { 4: [480, 92], 2: [320, 206], 6: [640, 206] } as const
  return (
    <Terrace>
      <Link from={[480, -22]} to={p[4]} r={32} stroke="#e9d3a8" />
      <Link from={p[4]} to={p[2]} r={32} stroke="#e9d3a8" grow={l} />
      <Link from={p[4]} to={p[6]} r={32} stroke="#e9d3a8" grow={r} />
      <Lantern x={480} y={92} r={32} text="4" />
      <Lantern x={320} y={206 - (1 - l) * 30} r={32} text="2" opacity={l} />
      <Lantern x={640} y={206 - (1 - r) * 30} r={32} text="6" opacity={r} />
      <Plate x={208} y={206} size={25} fill="#dbeaf3" ink={color.ink} text={w.smaller} opacity={ramp(time, at('open') + 3.4)} />
      <Plate x={752} y={206} size={25} fill={color.cheese} ink={color.ink} text={w.larger} opacity={ramp(time, at('open') + 5.4)} />
      <Waiter time={time} />
      <Person x={886} y={362} look={3} time={time} facing={-1} mood={0.8} />
    </Terrace>
  )
}

function Sides({ time, w }: Part) {
  const [l, r] = [ramp(time, at('open') + 2.8), ramp(time, at('open') + 4.8)]
  return (
    <g>
      <Node x={480} y={454} width={96} height={72} size={40} text="4" fill="#fff" stroke={color.ink} />
      {[1, 2, 3].map((n) => <Node key={n} x={120 + (n - 1) * 92} y={454} width={74} height={62} size={32} text={String(n)} fill="#dbeaf3" stroke="#1f6390" opacity={0.2 + l * 0.8} />)}
      {[5, 6, 7].map((n) => <Node key={n} x={656 + (n - 5) * 92} y={454} width={74} height={62} size={32} text={String(n)} fill="#ffe9a8" stroke="#a8741a" opacity={0.2 + r * 0.8} />)}
      <Arrow from={[422, 454]} to={[356, 454]} width={7} grow={l} />
      <Arrow from={[538, 454]} to={[604, 454]} width={7} grow={r} />
      <text x={212} y={520} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={l}>{w.smaller}</text>
      <text x={748} y={520} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={r}>{w.larger}</text>
    </g>
  )
}

const chainCome = (number: number) => at('chain') + 0.3 + (number - 1) * 0.85
const chainLook = (number: number) => at('slow') + 0.5 + (number - 1) * 0.5

function Chain({ time }: Part) {
  const shape = CHAIN.at(-1)!.hung
  const read = NUMBERS.filter((n) => time >= chainLook(n)).length
  return (
    <Terrace>
      <Lanterns before={shape} step={42} r={18} top={44} come={(n) => ramp(time, chainCome(n), 0.5)} ring={(n) => (n === read ? 1 : 0)} />
      <Waiter time={time} mood={read > 3 ? -0.6 : 0.5} />
      <Person x={890} y={362} look={3} time={time} facing={-1} mood={read > 3 ? -0.5 : 0.6} />
    </Terrace>
  )
}

function ChainCount({ time, w }: Part) {
  const hung = NUMBERS.filter((n) => time >= chainCome(n) + 0.3).length
  const read = NUMBERS.filter((n) => time >= chainLook(n)).length
  const levels = hung ? levelsOf(CHAIN[hung - 1]!.hung) : 0
  return (
    <g>
      <CountRow y={418} name={w.levels} total={7} done={levels} size={44} x={190} tone="#1f6390" />
      <CountRow y={490} name={w.looks} total={7} done={read} size={44} x={190} />
    </g>
  )
}

/** When each new lantern comes, and when the tree turns. */
const PLAN = [
  { come: at('turn') + 0.6, turn: 0 }, { come: at('turn') + 1.3, turn: 0 }, { come: at('turn') + 2, turn: at('turn') + 3.6 },
  { come: at('more') + 0.2, turn: 0 }, { come: at('more') + 0.8, turn: at('more') + 1.5 },
  { come: at('more') + 2.4, turn: at('more') + 3.1 }, { come: at('more') + 4.1, turn: at('more') + 4.8 },
]
const TURN_TIME = [0, 0, 1.6, 0, 0.75, 0.85, 0.75]
/** In the last line the final turn runs once more, slowly. */
const planAt = (time: number) => (time >= at('recap')
  ? { step: TURNED[6]!, come: at('recap') + 0.6, turn: ramp(time, at('recap') + 2.4, 1.8) }
  : PLAN.map((plan, i) => ({ step: TURNED[i]!, come: plan.come, turn: plan.turn ? ramp(time, plan.turn, TURN_TIME[i]!) : 0 })).filter((plan) => time >= plan.come).at(-1))

function Turning({ time }: Part) {
  const now = planAt(time)
  const rule = during(script, time, 'rule', 'more')
  return (
    <Terrace>
      {now && <Lanterns before={now.step.hung} after={now.step.turned} turn={now.turn} step={76} top={60} r={23} x={(n) => 480 + (n - 4) * 100}
        come={(n) => (n === now.step.number ? ramp(time, now.come, 0.45) : 1)} ring={(n) => (rule > 0 && n < 4 ? rule * ramp(time, at('rule') + 0.4 + [1.2, 0, 2.6][n - 1]!) * (1 - ramp(time, at('rule') + 4.8)) : 0)} />}
      {rule > 0 && (
        <g opacity={rule}>
          <Plate x={180} y={208} size={24} fill="#dbeaf3" ink={color.ink} text="1 < 2" opacity={ramp(time, at('rule') + 1.6)} />
          <Plate x={380} y={208} size={24} fill={color.cheese} ink={color.ink} text="3 > 2" opacity={ramp(time, at('rule') + 3)} />
        </g>
      )}
      <Waiter time={time} x={70} point={time < at('name')} />
      <Person x={898} y={362} look={3} time={time} facing={-1} mood={0.8} />
    </Terrace>
  )
}

/** The same small tree before and after one turn. */
function BeforeAfter({ time, w }: Part) {
  const step = TURNED[2]!
  const named = time >= at('name')
  const small = (shape: Shape, x: number, opacity: number, tone: string) => {
    const spot = (n: number): Point => [x + (n - 2) * 74, 402 + shape.level.get(n)! * 48]
    return (
      <g opacity={opacity}>
        {shape.links.map(([a, b]) => a > 0 && <Link key={b} from={spot(a)} to={spot(b)} r={20} stroke={color.ink} />)}
        {[1, 2, 3].map((n) => (
          <g key={n}>
            <circle cx={spot(n)[0]} cy={spot(n)[1]} r={20} fill="#ffe9a8" stroke={tone} strokeWidth={3} />
            <text x={spot(n)[0]} y={spot(n)[1] + 9} fontSize={25} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
          </g>
        ))}
      </g>
    )
  }
  const first = named ? 1 : 0.3 + ramp(time, at('turn') + 1.8) * 0.7
  const second = ramp(time, named ? at('name') + 2.8 : at('turn') + 5)
  const count = (x: number, shape: Shape, name: string, tone: string, on: number) => (
    <g opacity={on}>
      <text x={x} y={424} fontSize={fitSize(name, 25, 124)} fontWeight={650} fill={color.ink}>{name}</text>
      <text x={x} y={480} fontSize={fitSize(fill(w.many, { n: levelsOf(shape) }), 28, 150)} fontWeight={750} fill={tone}>{fill(w.many, { n: levelsOf(shape) })}</text>
    </g>
  )
  return (
    <g>
      {count(28, step.hung, w.before, color.sauce, first)}
      {small(step.hung, 290, first, color.sauce)}
      <Arrow from={[412, 450]} to={[506, 450]} width={8} grow={ramp(time, named ? at('name') + 2 : at('turn') + 3.8)} />
      {small(step.turned, 620, second, color.leaf)}
      {count(768, step.turned, w.after, color.leaf, second)}
    </g>
  )
}

function LevelCount({ time, w }: Part) {
  const now = planAt(time)!
  const again = time >= at('recap')
  const levels = now ? levelsOf(now.turn > 0.6 ? now.step.turned : now.step.hung) : 3
  return (
    <g>
      <CountRow y={418} name={w.chain} total={7} done={again ? 7 : now.step.number} size={44} x={190} />
      <CountRow y={490} name={w.ours} total={7} done={levels} size={44} x={190} tone={color.leaf} />
      <text x={932} y={464} fontSize={fitSize(w.levels, 27, 180)} fontWeight={650} textAnchor="end" fill={color.ink}>{w.levels}</text>
    </g>
  )
}

const MILLION = 1_000_000
/** The highest that such a tree with a million numbers can get: every side at most one level longer. */
export function tallest(count: number) {
  // The fewest numbers that a tree with this many levels can hold.
  let [less, more, levels] = [0, 1, 1]
  while (less + more + 1 <= count) [less, more, levels] = [more, less + more + 1, levels + 1]
  return levels
}

/** A chain that leaves the picture, and a wide, low tree. */
function Tall({ time, w, lang }: Part) {
  const on = ramp(time, at('tall') + 3.8)
  const fall = ramp(time, at('tall') + 0.3, 2.6)
  const root: Point = [690, 74]
  return (
    <Terrace>
      {Array.from({ length: 13 }, (_, i) => {
        const p: Point = [66 + i * 24, 34 + i * 27]
        const next: Point = [66 + (i + 1) * 24, 34 + (i + 1) * 27]
        const seen = ramp(fall * 13, i, 0.6)
        return (
          <g key={i} opacity={seen}>
            <Link from={p} to={next} r={11} stroke="#e9d3a8" width={3} />
            <circle cx={p[0]} cy={p[1]} r={20} fill="url(#lamp)" opacity={0.5} />
            <circle cx={p[0]} cy={p[1]} r={11} fill="#ffd98a" stroke="#a8741a" strokeWidth={2} />
          </g>
        )
      })}
      <Plate x={286} y={92} size={26} fill={color.sauce} text={fill(w.many, { n: formatNumber(MILLION, lang) })} opacity={ramp(time, at('tall') + 1.6)} />
      <g opacity={on}>
        <path d={`M${root[0]} 8V60`} stroke="#e9d3a8" strokeWidth={4} />
        {[0, 1, 2, 3].map((level) => Array.from({ length: 2 ** level }, (_, i) => {
          const spot = (l: number, k: number): Point => [root[0] + ((k + 0.5) / 2 ** l - 0.5) * 460, root[1] + l * 52]
          const p = spot(level, i)
          return (
            <g key={`${level}-${i}`}>
              {level > 0 && <Link from={spot(level - 1, Math.floor(i / 2))} to={p} r={12} stroke="#e9d3a8" width={3} />}
              {level === 3 && <path d={`M${p[0] - 6} ${p[1] + 12}L${p[0] - 14} ${p[1] + 30}M${p[0] + 6} ${p[1] + 12}L${p[0] + 14} ${p[1] + 30}`} stroke="#e9d3a8" strokeWidth={3} strokeDasharray="4 5" />}
              <circle cx={p[0]} cy={p[1]} r={22} fill="url(#lamp)" opacity={0.5} />
              <circle cx={p[0]} cy={p[1]} r={12} fill="#ffd98a" stroke="#a8741a" strokeWidth={2} />
            </g>
          )
        }))}
        <Plate x={690} y={312} size={26} fill={color.leaf} text={fill(w.few, { n: 30 })} />
      </g>
    </Terrace>
  )
}

function Million({ time, w, lang }: Part) {
  const on = ramp(time, at('tall') + 3.8)
  return (
    <g>
      <text x={28} y={424} fontSize={fitSize(w.chain, 25, 150)} fontWeight={650} fill={color.ink}>{w.chain}</text>
      <rect x={190} y={394} width={mix(20, 560, ramp(time, at('tall') + 0.3, 2.4))} height={44} rx={5} fill={color.sauce} />
      <text x={932} y={427} fontSize={30} fontWeight={750} textAnchor="end" fill={color.sauce}>{formatNumber(MILLION, lang)}</text>
      <text x={28} y={498} fontSize={fitSize(w.low, 25, 150)} fontWeight={650} fill={color.ink}>{w.low}</text>
      <rect x={190} y={468} width={6} height={44} rx={2} fill={color.leaf} opacity={on} />
      <text x={214} y={501} fontSize={30} fontWeight={750} fill={color.leaf} opacity={on}>{'< 30'}</text>
      <text x={932} y={501} fontSize={fitSize(w.levels, 26, 180)} fontWeight={650} textAnchor="end" fill={color.ink}>{w.levels}</text>
    </g>
  )
}

const ROOT = [40, 80, 120]
const BOXES = [[10, 20, 30], [50, 60, 70], [90, 100, 110], [130, 140, 150]]
/** One box holds many numbers. Between two of them hangs the box with everything in between. */
function Wide({ time }: Part) {
  const cell = 62
  const boxX = (i: number) => 480 + (i - 1.5) * 222
  const root = 134
  const kids = 262
  const box = (x: number, y: number, list: number[], lit: number) => (
    <g>
      <rect x={x - 96} y={y - 28} width={192} height={56} rx={9} fill="#ffd98a" stroke={lit ? '#ff6b52' : '#a8741a'} strokeWidth={lit ? 7 : 3} />
      {list.map((n, i) => (
        <g key={n}>
          {i > 0 && <path d={`M${x - 93 + i * cell} ${y - 25}V${y + 25}`} stroke="#a8741a" strokeWidth={2} />}
          <text x={x - 93 + (i + 0.5) * cell} y={y + 10} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
        </g>
      ))}
    </g>
  )
  const [first, second] = [ramp(time, at('wide') + 5, 0.3), ramp(time, at('wide') + 6, 0.3)]
  return (
    <Terrace>
      <path d={`M400 10V${root - 28}M560 10V${root - 28}`} stroke="#e9d3a8" strokeWidth={4} />
      {BOXES.map((list, i) => {
        const on = ramp(time, at('wide') + 1.2 + i * 0.4)
        const hot = i === 2 && second > 0.5
        return (
          <g key={i} opacity={on}>
            <path d={`M${480 - 93 + i * cell} ${root + 28}L${boxX(i)} ${kids - 28}`} stroke={hot ? '#ff6b52' : '#e9d3a8'} strokeWidth={hot ? 7 : 4} />
            {box(boxX(i), kids, list, hot ? 1 : 0)}
          </g>
        )
      })}
      {box(480, root, ROOT, first > 0.5 && second < 0.5 ? 1 : 0)}
      <Plate x={210} y={134} size={26} fill={color.sauce} text="100?" opacity={ramp(time, at('wide') + 4.4)} />
      <Mark x={boxX(2) + 98} y={kids - 30} r={18} ok opacity={ramp(time, at('wide') + 6.3)} />
    </Terrace>
  )
}

function BTreeCount({ time, w }: Part) {
  const count = ROOT.length + BOXES.flat().length
  const binary = Math.ceil(Math.log2(count + 1))
  return (
    <g>
      <CountRow y={418} name={w.two} total={binary} done={ramp(time, at('wide') + 0.8, 1.2) * binary} size={44} x={200} />
      <CountRow y={490} name="B-tree" total={2} done={ramp(time, at('wide') + 3, 0.8) * 2} size={44} x={200} tone={color.leaf} />
      <text x={932} y={426} fontSize={fitSize(fill(w.numbers, { n: count }), 28, 260)} fontWeight={650} textAnchor="end" fill={color.ink}>{fill(w.numbers, { n: count })}</text>
      <text x={932} y={498} fontSize={fitSize(w.levels, 28, 260)} fontWeight={650} textAnchor="end" fill={color.ink}>{w.levels}</text>
    </g>
  )
}

/** In the computer the boxes stay where they are. Only the links change. */
function Links({ time, w }: Part) {
  const after = ramp(time, at('links') + 3.2, 0.7)
  const x = (n: number) => 170 + (n - 1) * 210
  const curve = (a: number, b: number, on: number, tone: string, up: boolean) => {
    const [from, to] = [x(a) + (b > a ? 54 : -54), x(b) + (b > a ? -54 : 54)]
    const y = 130
    const bend = up ? -46 : 46
    return on > 0 && (
      <g opacity={on} stroke={tone} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M${from} ${y + bend * 0.35}Q${(from + to) / 2} ${y + bend * 1.3} ${to} ${y + bend * 0.35}`} />
        <path d={b > a ? 'M-15-10L0 0L-15 10' : 'M15-10L0 0L15 10'} transform={`translate(${to} ${y + bend * 0.35}) rotate(${(b > a ? 1 : -1) * (up ? 26 : -26)})`} />
      </g>
    )
  }
  const topX = mix(x(1), x(2), after)
  return (
    <g>
      <PlainWall tint="#cfdcf0" />
      <rect x={60} y={320} width={840} height={48} fill="url(#front)" />
      <rect x={48} y={308} width={864} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={480} y={310} width={760} height={238}>
        {curve(1, 2, 1 - after, color.ink, true)}
        {curve(2, 3, 1, color.ink, true)}
        {curve(2, 1, after, color.sauce, false)}
        <Plate x={topX} y={34} size={23} fill={after > 0.5 ? color.sauce : color.ink} text={w.first} />
        <Arrow from={[topX, 58]} to={[topX, 88]} width={6} stroke={after > 0.5 ? color.sauce : color.ink} />
        {[1, 2, 3].map((n) => (
          <g key={n}>
            <rect x={x(n) - 50} y={94} width={100} height={76} rx={9} fill="#ffe9a8" stroke={color.ink} strokeWidth={4} />
            <text x={x(n)} y={147} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
          </g>
        ))}
        <Plate x={660} y={206} size={22} fill={color.sauce} text={fill(w.changed, { n: 3 })} opacity={ramp(time, at('links') + 4.4)} />
      </Monitor>
    </g>
  )
}

function Changed({ time, w }: Part) {
  const rows = [[w.first, '1', '2'], [fill(w.right, { n: 1 }), '2', w.none], [fill(w.left, { n: 2 }), w.none, '1']]
  return (
    <g>
      {[w.link, w.before, w.after].map((name, i) => <text key={i} x={28} y={i === 0 ? 414 : 414 + i * 50} fontSize={fitSize(name, 25, 150)} fontWeight={650} fill={i === 2 ? color.sauce : color.ink}>{name}</text>)}
      {rows.map((row, i) => {
        const x = 310 + i * 244
        return (
          <g key={i}>
            <Node x={x} y={405} width={220} height={42} size={24} text={row[0]!} fill={color.ink} ink="#fff" />
            <Node x={x} y={456} width={220} height={42} size={25} text={row[1]!} fill={color.track} />
            <Node x={x} y={506} width={220} height={42} size={25} text={row[2]!} fill="#fbe3df" stroke={color.sauce} opacity={ramp(time, at('links') + 3.2 + i * 0.5)} />
          </g>
        )
      })}
    </g>
  )
}
