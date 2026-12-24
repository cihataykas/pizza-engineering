import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { MapHouse, MapText, NumberDisc, Scooter } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { BLUE, Globe, globePlace, GOLD, nice, Pin, radians, trace, Word, type Point } from '../../../shop/GeometryParts'
import { Arrow, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

const [A, B] = [3, 4]
const C = Math.hypot(A, B)
const RED = color.sauce
/** The town: one block is 62 units. */
const BLOCK = 62
const SHOP: Point = [330, 332]
const town = ([x, y]: Point): Point => [SHOP[0] + x * BLOCK, SHOP[1] - y * BLOCK]
const HOUSE: Point = [A, B]
const REACH = 5
const OTHERS: readonly Point[] = [[-4, 2], [-2, 4], [1, 2], [6, 1], [7, 4]]

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const tiles = time >= at('tiles') && time < at('use1')
  return (
    <>
      {time < at('tiles') || time >= at('recap') ? <Town {...part} />
        : tiles ? <Tiles {...part} />
        : time < at('use2') ? <MapApp {...part} />
        : time < at('use3') ? <Game {...part} />
        : time < at('limits') ? <Songs {...part} />
        : <Limits {...part} />}
      <Plate x={186} y={50} size={25} text="Pythagorean theorem" opacity={show('name', 'use1')} />
      <Plate x={770} y={50} size={27} text="Pythagorean theorem" opacity={show('recap')} />
      <Board>
        {time < at('house') ? <Reach {...part} />
          : time < at('tiles') ? <Ways {...part} />
          : time < at('name') ? <TileSum {...part} />
          : time < at('root') || time >= at('recap') ? <Formula {...part} />
          : time < at('use1') ? <Root {...part} />
          : time < at('use2') ? <Nearest {...part} />
          : time < at('use3') ? <Touch {...part} />
          : time < at('limits') ? <SongSums {...part} />
          : <LimitNotes {...part} />}
      </Board>
      <Cut time={time} at={[at('tiles'), at('use1'), at('use2'), at('use3'), at('limits'), at('recap')]} />
    </>
  )
}

/** Blocks of houses with streets between them. Every block gets its own roofs, always the same ones. */
function Blocks({ zero = SHOP, block = BLOCK }: { zero?: Point; block?: number }) {
  const [left, top] = [Math.ceil(zero[0] / block), Math.ceil(zero[1] / block)]
  const roofs = ['#d99a86', '#c9b08d', '#b8c4b0', '#d6b38f', '#a9bcc6']
  return (
    <g>
      <rect width={960} height={368} fill="#e9eee9" />
      {Array.from({ length: Math.ceil(960 / block) + 1 }, (_, i) => Array.from({ length: Math.ceil(368 / block) + 1 }, (_, k) => {
        const [x, y] = [zero[0] + (i - left) * block + 9, zero[1] + (k - top) * block + 9]
        const n = (i * 7 + k * 11 + i * k) % 13
        const s = block - 18
        if (n === 3 || n === 9) return <g key={`${i}-${k}`}><rect x={x} y={y} width={s} height={s} rx={5} fill="#a9d3a0" /><circle cx={x + 14} cy={y + 14} r={8} fill="#5fa86f" /><circle cx={x + s - 13} cy={y + s - 15} r={9} fill="#5fa86f" /></g>
        return (
          <g key={`${i}-${k}`}>
            <rect x={x} y={y} width={s} height={s} rx={4} fill="#cfd9d3" />
            {[0, 1, 2, 3].map((r) => {
              const [w, h] = [s / 2 - 4, s / 2 - 4]
              const [rx, ry] = [x + 2 + (r % 2) * (s / 2), y + 2 + Math.floor(r / 2) * (s / 2)]
              return <g key={r}><rect x={rx} y={ry} width={w} height={h} rx={2} fill={roofs[(n + r) % 5]} /><path d={`M${rx} ${ry + h / 2}h${w}`} stroke="#0d231e" strokeOpacity={0.18} strokeWidth={2} /></g>
            })}
          </g>
        )
      }))}
      <rect width={960} height={368} fill="#f4f7f3" opacity={0.42} />
    </g>
  )
}

function Town({ time, w, lang }: Part) {
  const recap = time >= at('recap')
  const reach = ramp(time, at('open') + 1, 1.6)
  const start = recap ? at('recap') + 0.3 : at('house') + 0.6
  const right = clamp((time - start) / 0.42, 0, A)
  const up = clamp((time - start) / 0.42 - A, 0, B)
  const [sx, sy] = town([0, 0])
  const [hx, hy] = town(HOUSE)
  const across = recap ? ramp(time, at('recap') + 3.4, 1) : ramp(time, at('straight') + 0.4, 1)
  const [cx, cy] = town([right, up])
  return (
    <>
      <Blocks />
      {!recap && <circle cx={sx} cy={sy} r={REACH * BLOCK * reach} fill={color.cheese} fillOpacity={0.22} stroke={GOLD} strokeWidth={6} strokeDasharray="16 10" />}
      {right > 0 && <path d={`M${sx} ${sy}H${cx}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />}
      {up > 0 && <path d={`M${hx} ${sy}V${cy}`} stroke={BLUE} strokeWidth={12} strokeLinecap="round" />}
      {across > 0 && <path d={`M${sx} ${sy}L${mix(sx, hx, across)} ${mix(sy, hy, across)}`} stroke={color.ink} strokeWidth={9} strokeDasharray={recap ? undefined : '18 12'} strokeLinecap="round" />}
      {OTHERS.map((house, i) => {
        const [x, y] = town(house)
        const near = Math.hypot(...house) <= REACH
        return (
          <g key={i} opacity={recap ? 0.35 : time >= at('house') ? 0.5 : 1}>
            <MapHouse x={x} y={y} letter=" " size={0.62} />
            <Mark x={x + 24} y={y - 18} r={13} ok={near} opacity={recap ? 0 : ramp(time, at('open') + 2.6 + i * 0.35)} />
          </g>
        )
      })}
      <MapHouse x={sx} y={sy - 4} size={0.85} />
      {(time >= at('house') || recap) && <MapHouse x={hx} y={hy} letter="?" size={0.92} glow={recap ? 0 : 1} />}
      {Array.from({ length: A }, (_, i) => <NumberDisc key={i} x={town([i + 0.5, 0])[0]} y={sy} r={16} text={`${i + 1}`} fill={RED} opacity={clamp(right - i)} />)}
      {Array.from({ length: B }, (_, i) => <NumberDisc key={i} x={hx} y={town([0, i + 0.42])[1]} r={16} text={`${i + 1}`} fill={BLUE} opacity={clamp(up - i)} />)}
      {!recap && time >= at('house') && up < B && <Scooter x={cx} y={cy + 12} time={time} size={0.5} moving />}
      <MapText x={mix(sx, hx, 0.5) - 34} y={mix(sy, hy, 0.5) - 10} text={recap ? nice(C, lang) : '?'} size={36} opacity={recap ? ramp(time, at('recap') + 4.2) : ramp(time, at('straight') + 1.2)} />
      <g opacity={during(script, time, 'open', 'house') * ramp(time, at('open') + 1.8)}><MapText x={sx + 96} y={56} text={`${w.limit} ${w.blocks}`} size={26} /></g>
    </>
  )
}

/** A straight ruler of five blocks. */
function Reach({ time, w }: Part) {
  const grow = clamp((time - at('open') - 1) / 0.32, 0, REACH)
  return (
    <g>
      <MapHouse x={90} y={452} size={1.1} />
      <Tally x={170} y={426} total={REACH} done={grow} size={56} gap={8} fill={GOLD} />
      {Array.from({ length: REACH }, (_, i) => <text key={i} x={198 + i * 64} y={466} fontSize={34} fontWeight={750} textAnchor="middle" fill="#fff" opacity={clamp(grow - i)}>{i + 1}</text>)}
      <Word x={520} y={466} text={`${w.limit} ${w.blocks}`} size={34} room={400} weight={750} opacity={ramp(time, at('open') + 2.4)} />
    </g>
  )
}

function Ways({ time, w }: Part) {
  const done = clamp((time - at('house') - 0.6) / 0.42, 0, A + B)
  return (
    <g>
      <Word x={28} y={428} text={w.street} room={150} size={27} />
      <Tally x={196} y={396} total={A + B} done={done} size={48} gap={8} fill={(i) => (i < A ? RED : BLUE)} />
      {Array.from({ length: A + B }, (_, i) => <text key={i} x={220 + i * 56} y={430} fontSize={28} fontWeight={750} textAnchor="middle" fill="#fff" opacity={clamp(done - i)}>{i < A ? i + 1 : i - A + 1}</text>)}
      <Word x={620} y={433} text={`${A} + ${B} = ${A + B}`} size={38} room={300} weight={750} opacity={ramp(time, at('house') + 4)} />
      <g opacity={ramp(time, at('straight') + 0.5)}>
        <Word x={28} y={504} text={w.straight} room={150} size={27} />
        <path d="M200 494H580" stroke={color.ink} strokeWidth={9} strokeDasharray="18 12" strokeLinecap="round" />
        <Node x={660} y={494} width={84} height={56} size={40} text="?" fill={color.cheese} />
      </g>
    </g>
  )
}

/** The triangle on the floor: one step is 34 units. */
const UNIT = 34
const ZERO: Point = [440, 252]
const floor = ([x, y]: Point): Point => [ZERO[0] + x * UNIT, ZERO[1] - y * UNIT]
interface Tile { from: Point; to: Point; own: 'a' | 'b' }
/** Nine tiles below the short side, sixteen beside the other one, and the place of each in the large square. */
const TILES: readonly Tile[] = Array.from({ length: A * A + B * B }, (_, i) => {
  const own = i < A * A ? 'a' : 'b'
  const k = own === 'a' ? i : i - A * A
  const side = own === 'a' ? A : B
  const from: Point = own === 'a' ? [(k % side) + 0.5, -Math.floor(k / side) - 0.5] : [A + Math.floor(k / side) + 0.5, (k % side) + 0.5]
  const [along, out] = [(i % C) + 0.5, Math.floor(i / C) + 0.5]
  return { own, from, to: [(along * A - out * B) / C, (along * B + out * A) / C] }
})
const TILT = -(Math.atan2(B, A) * 180) / Math.PI

function FloorTile({ x, y, turn, fill }: { x: number; y: number; turn: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect x={-UNIT / 2 + 1} y={-UNIT / 2 + 1} width={UNIT - 2} height={UNIT - 2} rx={3} fill={fill} />
      <path d={`M${-UNIT / 2 + 6} ${-UNIT / 2 + 6}h${UNIT - 14}`} stroke="#fff" strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

function Tiles({ time, lang }: Part) {
  const moved = (i: number) => (time < at('sum') ? 0 : clamp((time - at('sum') - 0.5 - i * 0.12) / 0.8))
  const laid = (i: number) => clamp((time - at('tiles') - (i < A * A ? 1.2 + i * 0.13 : 4.4 + (i - A * A) * 0.09)) / 0.25)
  const frame = (points: Point[], stroke: string) => <path d={trace(points.map(floor), true)} fill="#fff" fillOpacity={0.35} stroke={stroke} strokeWidth={4} strokeDasharray="9 7" strokeLinejoin="round" />
  const named = time >= at('name')
  const root = time >= at('root')
  const label = (spot: Point, text: string, fill: string) => <MapText x={floor(spot)[0]} y={floor(spot)[1]} text={text} size={28} fill={fill} />
  return (
    <>
      <rect width={960} height={368} fill="#d9e6e1" />
      <path d={Array.from({ length: 21 }, (_, i) => `M${i * 48} 0V368M0 ${i * 48}H960`).join('')} stroke="#c6d8d1" strokeWidth={2} />
      {frame([[0, 0], [A, 0], [A, -A], [0, -A]], RED)}
      {frame([[A, 0], [A + B, 0], [A + B, B], [A, B]], BLUE)}
      {(time >= at('sum') || named) && frame([[0, 0], [A, B], [A - B, B + A], [-B, A]], color.ink)}
      <path d={trace([floor([0, 0]), floor([A, 0]), floor([A, B])], true)} fill="#fffdf6" stroke={color.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${floor([A, 0])[0] - 16} ${floor([A, 0])[1]}v-16h16`} stroke={color.ink} strokeWidth={4} fill="none" />
      {TILES.map(({ from, to, own }, i) => {
        const go = ease(named ? 1 : moved(i))
        const [a, b] = [floor(from), floor(to)]
        const seen = named ? 1 : laid(i)
        const tile = (key: string, [x, y]: Point, turn: number, opacity: number) => <g key={key} opacity={opacity}><FloorTile x={x} y={y} turn={turn} fill={own === 'a' ? RED : BLUE} /></g>
        return seen > 0 && (
          <g key={i}>
            {named && tile('old', a, 0, 0.4)}
            {tile('new', [mix(a[0], b[0], go), mix(a[1], b[1], go) - Math.sin(go * Math.PI) * 36], TILT * go, seen)}
          </g>
        )
      })}
      {named && !root
        ? <g>{label([A / 2, -0.62], 'a', RED)}{label([A + 0.62, B / 2], 'b', BLUE)}{label([A / 2 - 0.5, B / 2 + 0.38], 'c', color.ink)}</g>
        : (
          <g>
            {!root && label([A / 2, 0.02], `${A}`, RED)}
            {!root && label([A, B / 2], `${B}`, BLUE)}
            <g opacity={root ? 1 : ramp(time, at('sum') + 5.2)}>{label([A / 2, B / 2], nice(C, lang), color.ink)}</g>
            {root && <g opacity={ramp(time, at('root') + 1)}>{label([-B / 2, (A) / 2], nice(C, lang), color.ink)}</g>}
          </g>
        )}
      <MapHouse x={floor([-0.42, -0.62])[0] - 18} y={floor([0, -0.6])[1]} size={0.7} />
      <MapHouse x={floor([A, B])[0] + 6} y={floor([A, B])[1] - 32} letter="?" size={0.7} />
    </>
  )
}

function TileSum({ time }: Part) {
  const seen = (d: number) => ramp(time, at('tiles') + d)
  const sum = (d: number) => (time < at('sum') ? 0 : ramp(time, at('sum') + d))
  return (
    <g>
      <Node x={128} y={418} width={200} height={62} size={34} text={`${A} × ${A} = ${A * A}`} fill={RED} ink="#fff" opacity={seen(2.6)} />
      <Node x={128} y={492} width={200} height={62} size={34} text={`${B} × ${B} = ${B * B}`} fill={BLUE} ink="#fff" opacity={seen(5.6)} />
      {time < at('sum') && (
        <g opacity={seen(0.4)}>
          <Tally x={280} y={402} total={A * A} done={clamp((time - at('tiles') - 1.2) / 0.13, 0, A * A)} size={32} gap={6} fill={RED} />
          <Tally x={280} y={476} total={B * B} done={clamp((time - at('tiles') - 4.4) / 0.09, 0, B * B)} size={32} gap={6} fill={BLUE} />
        </g>
      )}
      <g opacity={sum(3.8)}>
        <text x={384} y={471} fontSize={45} fontWeight={750} textAnchor="middle" fill={color.ink}>{A * A} + {B * B} = {A * A + B * B}</text>
      </g>
      <g opacity={sum(4.6)}>
        <Arrow from={[532, 455]} to={[584, 455]} />
        <Node x={698} y={455} width={196} height={76} size={42} text={`${C} × ${C}`} fill={color.ink} ink="#fff" />
        <Mark x={832} y={455} ok r={24} />
      </g>
    </g>
  )
}

/** a² + b² = c², in the colours of the tiles. */
function Formula({ time, lang }: Part) {
  const from = time >= at('recap') ? at('recap') + 0.4 : at('name') + 1.6
  const seen = (d: number) => ramp(time, from + d)
  const parts = [['a²', `${A * A}`, RED, 250], ['+', '+', color.ink, 340], ['b²', `${B * B}`, BLUE, 430], ['=', '=', color.ink, 526], ['c²', nice(C * C, lang), color.ink, 622]] as const
  return (
    <g textAnchor="middle" fontWeight={750}>
      {parts.map(([sign, n, fill, x], i) => (
        <g key={i} opacity={seen(i * 0.35)}>
          <text x={x} y={446} fontSize={62} fill={fill}>{sign}</text>
          <text x={x} y={512} fontSize={40} fill={fill} opacity={0.85}>{n}</text>
        </g>
      ))}
      <g opacity={seen(2.2)}>
        <Arrow from={[676, 454]} to={[732, 454]} />
        <Node x={824} y={454} width={150} height={80} size={48} text={`c = ${nice(C, lang)}`} fill={color.leaf} ink="#fff" />
      </g>
    </g>
  )
}

function Root({ time, w }: Part) {
  const goal = A * A + B * B
  const seen = (d: number) => ramp(time, at('root') + d)
  return (
    <g>
      <text x={124} y={432} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink}>? × ? = {goal}</text>
      <Word x={124} y={490} text={w.times} size={26} room={220} anchor="middle" fill={color.inkSoft} />
      {[4, 6, 5].map((n, i) => (
        <g key={n} opacity={seen(1 + i * 0.7)}>
          <Node x={330 + i * 152} y={440} width={140} height={64} size={31} text={`${n} × ${n} = ${n * n}`} fill={n * n === goal ? '#d6ebe0' : color.track} stroke={n * n === goal ? color.leaf : 'none'} />
          <Mark x={330 + i * 152} y={502} ok={n * n === goal} r={20} />
        </g>
      ))}
      <g opacity={seen(3.6)}>
        <text x={838} y={468} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.leaf}>√{goal} = {Math.sqrt(goal)}</text>
      </g>
    </g>
  )
}

/** Three pizza shops around you. */
const ME: Point = [430, 204]
const SHOPS: readonly { name: string; step: Point }[] = [{ name: 'A', step: [5, 1] }, { name: 'B', step: [4, 2] }, { name: 'C', step: [-3, -2] }]
const nearest = SHOPS.reduce((a, b) => (Math.hypot(...a.step) <= Math.hypot(...b.step) ? a : b))
function MapApp({ time, lang }: Part) {
  const seen = (d: number) => ramp(time, at('use1') + d)
  const spot = ([x, y]: Point): Point => [ME[0] + x * BLOCK, ME[1] - y * BLOCK]
  return (
    <>
      <Blocks zero={ME} />
      <path d="M0 40Q180 80 250 0H330Q220 130 0 100Z" fill="#a9d6e8" />
      {SHOPS.map(({ name, step }, i) => {
        const [x, y] = spot(step)
        const on = seen(1 + i * 0.9)
        const best = name === nearest.name && time >= at('use1') + 4.4
        return (
          <g key={name} opacity={on}>
            <path d={`M${ME[0]} ${ME[1]}H${x}V${y}`} stroke={color.inkSoft} strokeWidth={5} strokeDasharray="4 10" strokeLinecap="round" fill="none" />
            <path d={`M${ME[0]} ${ME[1]}L${mix(ME[0], x, on)} ${mix(ME[1], y, on)}`} stroke={best ? color.leaf : color.ink} strokeWidth={best ? 11 : 7} strokeLinecap="round" />
            <Pin x={x} y={y} text={name} size={1.35} fill={best ? color.leaf : RED} />
            <MapText x={mix(ME[0], x, 0.52)} y={mix(ME[1], y, 0.52) + (step[1] > 0 ? -4 : 0)} text={nice(Math.hypot(...step), lang)} size={26} fill={best ? color.leaf : color.ink} opacity={seen(1.6 + i * 0.9)} />
          </g>
        )
      })}
      <circle cx={ME[0]} cy={ME[1]} r={24 + Math.sin(time * 3) * 4} fill="#3b82c4" opacity={0.25} />
      <circle cx={ME[0]} cy={ME[1]} r={14} fill="#3b82c4" stroke="#fff" strokeWidth={5} />
    </>
  )
}
function Nearest({ time, w, lang }: Part) {
  return (
    <g>
      {SHOPS.map(({ name, step: [x, y] }, i) => {
        const best = name === nearest.name && time >= at('use1') + 4.4
        return (
          <g key={name} transform={`translate(${20 + i * 312} 384)`} opacity={ramp(time, at('use1') + 1.2 + i * 0.9)}>
            <rect width={296} height={142} rx={10} fill={best ? '#d6ebe0' : color.track} stroke={best ? color.leaf : 'none'} strokeWidth={5} />
            <NumberDisc x={34} y={36} r={21} text={name} fill={best ? color.leaf : RED} />
            <text x={166} y={48} fontSize={32} fontWeight={700} textAnchor="middle" fill={color.ink}>{Math.abs(x)}² + {Math.abs(y)}² = {x * x + y * y}</text>
            <text x={best ? 92 : 148} y={114} fontSize={48} fontWeight={750} textAnchor="middle" fill={best ? color.leaf : color.ink}>{nice(Math.hypot(x, y), lang)}</text>
            {best && <Word x={146} y={112} text={w.closest} size={28} room={140} fill={color.leaf} weight={750} />}
          </g>
        )
      })}
    </g>
  )
}

/** Two round things in a game. The left one rolls until they touch. */
const BALLS = { goal: [640, 206] as Point, r1: 78, r2: 58, from: [150, 90] as Point }
const TOUCH = (() => {
  const { goal, from, r1, r2 } = BALLS
  const far = Math.hypot(goal[0] - from[0], goal[1] - from[1])
  return (far - r1 - r2 + 5) / far // They overlap a little, as in a real game.
})()
function ballsAt(time: number) {
  const go = ease(clamp((time - at('use2') - 0.6) / 4)) * TOUCH
  const [x, y] = [mix(BALLS.from[0], BALLS.goal[0], go), mix(BALLS.from[1], BALLS.goal[1], go)]
  const far = Math.hypot(BALLS.goal[0] - x, BALLS.goal[1] - y)
  return { x, y, far, touch: far <= BALLS.r1 + BALLS.r2 + 0.01 }
}
function Game({ time }: Part) {
  const { x, y, touch } = ballsAt(time)
  const [gx, gy] = BALLS.goal
  const burst = touch ? ramp(time, at('use2') + 4.6, 0.4) : 0
  return (
    <>
      <rect width={960} height={368} fill="#25324f" />
      <path d={Array.from({ length: 20 }, (_, i) => `M${i * 52} 0V368M0 ${i * 52}H960`).join('')} stroke="#33436a" strokeWidth={2} />
      <g transform={`translate(${gx} ${gy})`}>
        <circle r={BALLS.r1} fill="#d8412f" />
        <path d="M0-60L14-76L-2-72L-14-84L-14-68L-32-66L-12-58Z" fill="#5fa86f" />
        <ellipse cx={-28} cy={-28} rx={16} ry={10} fill="#fff" opacity={0.35} transform="rotate(-40 -28 -28)" />
      </g>
      <g transform={`translate(${x} ${y}) rotate(${(x - BALLS.from[0]) * 0.9})`}>
        <circle r={BALLS.r2} fill="#ffd66b" />
        {[[0, -26], [24, 12], [-22, 16], [4, 34], [-32, -14], [26, -24]].map(([cx, cy]) => <circle key={`${cx}`} cx={cx} cy={cy} r={9} fill={GOLD} />)}
      </g>
      <path d={`M${x} ${y}H${gx}`} stroke="#ff8f7d" strokeWidth={6} strokeDasharray="4 11" strokeLinecap="round" />
      <path d={`M${gx} ${y}V${gy}`} stroke="#8ccbef" strokeWidth={6} strokeDasharray="4 11" strokeLinecap="round" />
      <path d={`M${x} ${y}L${gx} ${gy}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      <circle cx={x} cy={y} r={8} fill="#fff" /><circle cx={gx} cy={gy} r={8} fill="#fff" />
      {burst > 0 && (() => {
        const a = Math.atan2(gy - y, gx - x)
        const [px, py] = [x + Math.cos(a) * BALLS.r2, y + Math.sin(a) * BALLS.r2]
        return <g stroke="#fff" strokeWidth={6} strokeLinecap="round">{[-2.2, -1.9, -1.55, -1.2, -0.9, 0.9, 1.2, 1.55, 1.9, 2.2].map((d) => <path key={d} d={`M${px + Math.cos(a + d) * 62} ${py + Math.sin(a + d) * 62}l${Math.cos(a + d) * 24 * burst} ${Math.sin(a + d) * 24 * burst}`} />)}</g>
      })()}
    </>
  )
}
function Touch({ time, w }: Part) {
  const { far, touch } = ballsAt(time)
  const long = Math.hypot(BALLS.goal[0] - BALLS.from[0], BALLS.goal[1] - BALLS.from[1])
  const width = (n: number) => (n / long) * 400
  return (
    <g>
      <Word x={28} y={426} text={w.gap} size={27} room={170} />
      <rect x={210} y={398} width={400} height={42} rx={6} fill={color.track} />
      <rect x={210} y={398} width={width(far)} height={42} rx={6} fill={color.ink} />
      <text x={624} y={430} fontSize={32} fontWeight={750} fill={color.ink}>{Math.round(far)}</text>
      <Word x={28} y={502} text={w.radii} size={27} room={170} />
      <rect x={210} y={474} width={width(BALLS.r2)} height={42} rx={6} fill={GOLD} />
      <rect x={210 + width(BALLS.r2)} y={474} width={width(BALLS.r1)} height={42} rx={6} fill={RED} />
      <text x={624} y={506} fontSize={32} fontWeight={750} fill={color.ink}>{BALLS.r1 + BALLS.r2}</text>
      <path d={`M${210 + width(BALLS.r1 + BALLS.r2)} 390V524`} stroke={color.ink} strokeWidth={4} strokeDasharray="7 6" />
      <Node x={820} y={454} width={220} height={74} size={29} text={touch ? w.touch : w.no} fill={touch ? color.leaf : color.track} ink={touch ? '#fff' : color.ink} />
    </g>
  )
}

/** Songs as three numbers: fast, loud, happy. */
const SONGS: readonly (readonly [number, number, number])[] = [[8, 3, 6], [2, 9, 3], [7, 4, 6]]
const gaps = (i: number) => SONGS[i]!.map((n, k) => Math.abs(n - SONGS[0]![k]!))
const farOf = (i: number) => Math.sqrt(gaps(i).reduce((sum, n) => sum + n * n, 0))
function Songs({ time, w }: Part) {
  return (
    <>
      <PlainWall tint="#e4d3f0" />
      {SONGS.map((song, s) => {
        const x = 30 + s * 310
        const best = s === 2 && time >= at('use3') + 4.6
        return (
          <g key={s} opacity={ramp(time, at('use3') + (s === 0 ? 0 : 0.8 + s * 0.5))} transform={`translate(${x} 30)`}>
            <rect x={5} y={7} width={280} height={292} rx={14} fill="#0d231e" opacity={0.2} />
            <rect width={280} height={292} rx={14} fill="#22312d" stroke={best ? color.cheese : 'none'} strokeWidth={8} />
            <circle cx={48} cy={50} r={28} fill={[RED, BLUE, color.leaf][s]} />
            <path d="M42 62V38L60 33V57" stroke="#fff" strokeWidth={5} fill="none" strokeLinejoin="round" />
            <circle cx={37} cy={62} r={6} fill="#fff" /><circle cx={55} cy={57} r={6} fill="#fff" />
            <Word x={92} y={60} text={`${w.song} ${s + 1}`} size={30} room={130} fill="#fff" weight={750} />
            {s === 0 && <path d="M238 60q-16-12-16-22a9 9 0 0 1 16-5a9 9 0 0 1 16 5q0 10-16 22Z" fill="#ff8f7d" />}
            {[w.fast, w.loud, w.happy].map((name, k) => (
              <g key={k} transform={`translate(20 ${106 + k * 62})`}>
                <Word x={0} y={16} text={name} size={24} room={190} fill="#d5e2de" />
                <text x={240} y={17} fontSize={28} fontWeight={750} textAnchor="end" fill="#fff">{song[k]}</text>
                <rect y={27} width={240} height={14} rx={7} fill="#3c4f49" />
                <rect y={27} width={24 * song[k]! * ramp(time, at('use3') + 0.3 + s * 0.8 + k * 0.15)} height={14} rx={7} fill={[RED, GOLD, color.leaf][k]} />
              </g>
            ))}
          </g>
        )
      })}
    </>
  )
}
function SongSums({ time, w, lang }: Part) {
  return (
    <g>
      <Word x={170} y={426} text={`${w.song} 1`} size={27} room={250} anchor="middle" />
      <text x={170} y={482} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>{`(${SONGS[0]!.join(', ')})`}</text>
      {[1, 2].map((i) => {
        const x = 480 + (i - 1) * 310
        const best = i === 2 && time >= at('use3') + 4.6
        return (
          <g key={i} opacity={ramp(time, at('use3') + 2.4 + (i - 1) * 1)}>
            <rect x={x - 146} y={384} width={292} height={142} rx={10} fill={best ? '#d6ebe0' : color.track} stroke={best ? color.leaf : 'none'} strokeWidth={5} />
            <text x={x} y={428} fontSize={31} fontWeight={700} textAnchor="middle" fill={color.ink}>{gaps(i).map((n) => `${n}²`).join(' + ')} = {gaps(i).reduce((sum, n) => sum + n * n, 0)}</text>
            <text x={best ? x - 76 : x} y={500} fontSize={50} fontWeight={750} textAnchor="middle" fill={best ? color.leaf : color.ink}>{nice(farOf(i), lang)}</text>
            {best && <Word x={x - 24} y={496} text={w.alike} size={28} room={160} fill={color.leaf} weight={750} />}
          </g>
        )
      })}
    </g>
  )
}

/** The same two sides, but with 60 degrees between them. */
const BENT = Math.sqrt(A * A + B * B - 2 * A * B * Math.cos(radians(60)))
const [ISTANBUL, NEW_YORK]: [Point, Point] = [[29, 41], [-74, 40.7]]
const VIEW: Point = [-22, 45]
/** The shortest way over the ball. */
const ROUTE = (() => {
  const to3 = ([l, p]: Point) => [Math.cos(radians(p)) * Math.cos(radians(l)), Math.cos(radians(p)) * Math.sin(radians(l)), Math.sin(radians(p))]
  const [a, b] = [to3(ISTANBUL), to3(NEW_YORK)]
  return Array.from({ length: 41 }, (_, i): Point => {
    const [x, y, z] = a.map((n, k) => mix(n, b[k]!, i / 40)) as [number, number, number]
    return [(Math.atan2(y, x) * 180) / Math.PI, (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI]
  })
})()
function Limits({ time, lang }: Part) {
  const u = 62
  const zero: Point = [110, 306]
  const right: Point = [zero[0] + A * u, zero[1]]
  const top: Point = [right[0] + Math.cos(radians(120)) * B * u, right[1] - Math.sin(radians(120)) * B * u]
  const go = ramp(time, at('limits') + 3.4, 1.6)
  const places = ROUTE.map((p) => globePlace(148, VIEW, p).at)
  return (
    <>
      <PlainWall tint="#cfd6f2" />
      <rect x={34} y={24} width={420} height={320} rx={5} fill="#fffdf6" />
      <path d={trace([zero, right, top], true)} fill="#fbe3df" stroke={color.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${zero[0]} ${zero[1]}H${right[0]}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
      <path d={`M${right[0]} ${right[1]}L${top[0]} ${top[1]}`} stroke={BLUE} strokeWidth={10} strokeLinecap="round" />
      <path d={`M${right[0] - 40} ${right[1]}A40 40 0 0 1 ${right[0] - 20} ${right[1] - 34.6}`} stroke={color.ink} strokeWidth={5} fill="none" />
      <MapText x={(zero[0] + right[0]) / 2} y={zero[1]} text={`${A}`} size={28} fill={RED} />
      <MapText x={(right[0] + top[0]) / 2 + 8} y={(right[1] + top[1]) / 2} text={`${B}`} size={28} fill={BLUE} />
      <MapText x={(zero[0] + top[0]) / 2 - 22} y={(zero[1] + top[1]) / 2} text={nice(BENT, lang)} size={28} opacity={ramp(time, at('limits') + 1.2)} />
      <text x={right[0] + 40} y={right[1] - 14} fontSize={30} fontWeight={750} fill={color.ink}>60°</text>
      <g opacity={ramp(time, at('limits') + 2.4)}>
        <Globe x={700} y={180} r={148} middle={VIEW}>
          <path d={trace(places)} pathLength={1} strokeDasharray={`${go} 2`} stroke={RED} strokeWidth={8} strokeLinecap="round" fill="none" opacity={go > 0 ? 1 : 0} />
          <Pin x={places[0]![0]} y={places[0]![1]} size={0.9} />
          <Pin x={places.at(-1)![0]} y={places.at(-1)![1]} size={0.9} fill={BLUE} opacity={ramp(time, at('limits') + 4.6)} />
        </Globe>
      </g>
    </>
  )
}
function LimitNotes({ time, w, lang }: Part) {
  return (
    <g>
      <g opacity={ramp(time, at('limits') + 0.8)}>
        <Word x={244} y={416} text={w.angle} size={28} room={420} anchor="middle" />
        <text x={150} y={492} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>{A}² + {B}²</text>
        <text x={258} y={492} fontSize={42} fontWeight={750} textAnchor="middle" fill={RED}>≠</text>
        <text x={332} y={492} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>{nice(BENT, lang)}²</text>
        <Mark x={416} y={479} ok={false} r={22} />
      </g>
      <g opacity={ramp(time, at('limits') + 3)}>
        <Word x={700} y={416} text={w.earth} size={28} room={420} anchor="middle" />
        <text x={684} y={492} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>a² + b² = c²</text>
        <Mark x={826} y={479} ok={false} r={22} />
      </g>
    </g>
  )
}
