import { percent, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { MapText, PointHand, Scooter } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { BLUE, GOLD, nice, pair, Pixels, RoundPizza, trace, Word, type Point } from '../../../shop/GeometryParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

const RED = color.sauce
type Four = readonly [Point, Point, Point, Point]
const part2 = ([ax, ay]: Point, [bx, by]: Point, t: number): Point => [mix(ax, bx, t), mix(ay, by, t)]
/** De Casteljau: the points between the points, row by row, until one is left. */
function rowsAt(points: readonly Point[], t: number): Point[][] {
  const rows: Point[][] = [[...points]]
  while (rows.at(-1)!.length > 1) {
    const last = rows.at(-1)!
    rows.push(last.slice(1).map((p, i) => part2(last[i]!, p, t)))
  }
  return rows
}
const onCurve = (points: Four, t: number) => rowsAt(points, t).at(-1)![0]!
const curve = (points: Four, to = 1, steps = 48) => trace(Array.from({ length: steps + 1 }, (_, i) => onCurve(points, (i / steps) * to)))

const FOUR: Four = [[130, 304], [470, 344], [770, 280], [690, 56]]

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('points') ? <Ride {...part} />
        : time < at('name') || (time >= at('pull') && time < at('use1')) || time >= at('recap') ? <Bend {...part} />
        : time < at('pull') ? <Car {...part} />
        : time < at('use2') ? <Letter {...part} />
        : time < at('use3') ? <Icons {...part} />
        : time < at('circle') ? <Windows {...part} />
        : <Round {...part} />}
      <Plate x={176} y={48} size={32} text="Bézier curve" opacity={show('name', 'use1')} />
      <Plate x={176} y={48} size={32} text="Bézier curves" opacity={show('recap')} />
      <Board>
        {time < at('points') ? <Kinds {...part} />
          : time < at('middles') || (time >= at('name') && time < at('use1')) || time >= at('recap') ? <Points {...part} />
          : time < at('name') ? <Steps {...part} />
          : time < at('use2') ? <Sizes {...part} />
          : time < at('use3') ? <Cost {...part} />
          : time < at('circle') ? <Timing {...part} />
          : <Gap {...part} />}
      </Board>
      <Cut time={time} at={[at('points'), at('name'), at('pull'), at('use1'), at('use2'), at('use3'), at('circle'), at('recap')]} />
    </>
  )
}

function Meadow() {
  return (
    <g>
      <rect width={960} height={368} fill="#b5d9a4" />
      <path d="M0 0H330Q260 110 0 130Z" fill="#a6cf98" /><path d="M960 368H820Q850 250 960 230Z" fill="#a6cf98" /><path d="M300 0H560Q500 120 330 150Z" fill="#cfe0a0" />
      {[[70, 60], [120, 100], [250, 60], [360, 210], [410, 170], [880, 60], [920, 120], [860, 320], [50, 200], [540, 60]].map(([x, y]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}><circle cx={4} cy={5} r={17} fill="#0d231e" opacity={0.14} /><circle r={17} fill="#5fa86f" /><circle cx={-5} cy={-5} r={8} fill="#7cc08a" /></g>)}
    </g>
  )
}
function Way({ d, dashes = true }: { d: string; dashes?: boolean }) {
  return (
    <g fill="none" strokeLinejoin="miter" strokeLinecap="round">
      <path d={d} stroke="#f4f0e2" strokeWidth={54} /><path d={d} stroke="#6b7a77" strokeWidth={44} />
      {dashes && <path d={d} stroke="#fff" strokeOpacity={0.8} strokeWidth={3} strokeDasharray="14 14" />}
    </g>
  )
}

/** The same trip twice: with a corner, and with a bend. */
const CORNER: Point = [470, 272]
const [FROM, TO]: [Point, Point] = [[70, 272], [470, 76]]
const BEND: Four = [[250, 272], [400, 272], [470, 200], [470, 110]]
function rideAt(go: number, soft: boolean): Point {
  if (!soft) {
    const first = CORNER[0] - FROM[0]
    const far = go * (first + CORNER[1] - TO[1])
    return far < first ? [FROM[0] + far, FROM[1]] : [CORNER[0], CORNER[1] - (far - first)]
  }
  if (go < 0.36) return part2(FROM, BEND[0], go / 0.36)
  if (go < 0.84) return onCurve(BEND, (go - 0.36) / 0.48)
  return part2(BEND[3], TO, (go - 0.84) / 0.16)
}
function Ride({ time, w }: Part) {
  const soft = time >= at('soft')
  const go = clamp((time - at(soft ? 'soft' : 'open') - 0.4) / 3.6)
  const [x, y] = rideAt(go, soft)
  // At the corner the pizza keeps going straight on, so it ends at one side of the box.
  const slip = soft ? 0 : ease(clamp((go - 0.6) / 0.1))
  const d = soft ? `M${FROM.join(' ')}L${BEND[0].join(' ')}C${BEND.slice(1).map((p) => p.join(' ')).join(' ')}L${TO[0]} -30` : `M${FROM.join(' ')}L${CORNER.join(' ')}V-30`
  return (
    <>
      <Meadow />
      <Way d={d} />
      <Scooter x={x} y={y + 16} time={time} size={0.72} moving={go < 1} />
      <path d={`M${x + 34} ${y - 16}L616 96M${x + 34} ${y + 10}L616 286`} stroke="#fff" strokeOpacity={0.7} strokeWidth={3} strokeDasharray="6 9" />
      <g transform="translate(616 82)">
        <rect x={8} y={10} width={218} height={218} rx={8} fill="#0d231e" opacity={0.2} />
        <rect width={218} height={218} rx={8} fill="#e9cf9d" stroke="#a87a45" strokeWidth={8} />
        <rect x={12} y={12} width={194} height={194} rx={4} fill="#f6e4bf" />
        <RoundPizza x={109 + slip * 26} y={109} r={71} turn={slip * 24} />
        {slip > 0 && <g opacity={slip}><path d="M44 74h-24M38 109h-24M44 144h-24" stroke={RED} strokeWidth={7} strokeLinecap="round" /></g>}
      </g>
      <Mark x={834} y={84} r={27} ok={soft} opacity={soft ? ramp(time, at('soft') + 3) : slip} />
      {soft && time > at('soft') + 3.4 && (
        <g opacity={ramp(time, at('soft') + 3.4)}>
          <Bubble x={892} y={196} shift={-20} text={w.how} size={26} />
          <g transform="translate(898 352)">
            <ellipse rx={40} ry={7} fill="#0d231e" opacity={0.2} />
            <circle cx={-20} cy={-10} r={13} fill={color.ink} /><circle cx={20} cy={-10} r={13} fill={color.ink} />
            <rect x={-34} y={-76} width={68} height={62} rx={10} fill="#c9d7d2" stroke={color.ink} strokeWidth={4} />
            <rect x={-27} y={-124} width={54} height={40} rx={12} fill="#eef4f2" stroke={color.ink} strokeWidth={4} /><path d="M0-84v8M0-124v-14" stroke={color.ink} strokeWidth={5} />
            <circle cx={-10} cy={-105} r={5} fill={color.ink} /><circle cx={10} cy={-105} r={5} fill={color.ink} /><circle cy={-141} r={5} fill={RED} />
          </g>
        </g>
      )}
    </>
  )
}
function Kinds({ time, w }: Part) {
  const soft = time >= at('soft')
  return (
    <g fill="none" strokeWidth={12} strokeLinecap="round">
      <path d="M60 510H180V404" stroke={RED} />
      <Word x={216} y={466} text={w.sharp} size={32} room={150} />
      <Mark x={404} y={454} ok={false} r={24} opacity={ramp(time, at('open') + 3)} />
      {soft && (
        <g opacity={ramp(time, at('soft') + 0.6)}>
          <path d="M520 510C600 510 640 480 640 404" stroke={color.leaf} />
          <Word x={680} y={466} text={w.soft} size={32} room={150} />
          <Mark x={874} y={454} ok r={24} opacity={ramp(time, at('soft') + 3)} />
        </g>
      )}
    </g>
  )
}

const TONES = [color.ink, RED, RED, color.ink]
function Handle({ at: [x, y], n, pulls, opacity = 1 }: { at: Point; n: number; pulls: boolean; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {pulls ? <circle r={20} fill="#fff" stroke={RED} strokeWidth={7} /> : <rect x={-20} y={-20} width={40} height={40} rx={7} fill={color.ink} stroke="#fff" strokeWidth={4} />}
      <text y={9} fontSize={26} fontWeight={750} textAnchor="middle" fill={pulls ? RED : '#fff'}>{n + 1}</text>
    </g>
  )
}
/** Where the four points are now. In "pull" a hand moves the third one. */
function pointsAt(time: number): Four {
  if (time < at('pull') || time >= at('use1')) return FOUR
  const steps: readonly Point[] = [FOUR[2], [880, 330], [420, 110], [770, 200]]
  const go = clamp((time - at('pull') - 0.8) / 1.5, 0, 2.999)
  const k = Math.floor(go)
  return [FOUR[0], FOUR[1], part2(steps[k]!, steps[k + 1]!, ease(clamp((go - k) * 1.15))), FOUR[3]]
}
/** How far along the way we are. */
function shareAt(time: number) {
  if (time < at('slide')) return 0.5
  if (time < at('name')) return clamp((time - at('slide') - 0.8) / 4.8)
  if (time >= at('recap')) return clamp((time - at('recap') - 1.4) / 3)
  return 1
}
function Bend({ time, w }: Part) {
  const four = pointsAt(time)
  const t = shareAt(time)
  const first = time < at('middles')
  const pull = time >= at('pull') && time < at('use1')
  const recap = time >= at('recap')
  const steps = time >= at('middles') && time < at('name')
  const rows = rowsAt(four, t)
  const stage = (k: number) => (time >= at('slide') ? 1 : ramp(time, at('middles') + 0.6 + (k - 1) * 1.7))
  const seen = (i: number) => (first ? ramp(time, at('points') + [0.4, 2.8, 3.6, 1.4][i]!) : 1)
  const [px, py] = recap ? onCurve(four, t * 0.8) : rows[3]![0]!
  const strokes = ['#fff', GOLD, BLUE]
  return (
    <>
      <Meadow />
      {pull || recap || time >= at('slide') ? <Way d={curve(four, pull ? 1 : Math.max(0.001, t))} dashes={false} /> : null}
      <path d={trace(four)} stroke="#fff" strokeWidth={5} strokeDasharray="4 11" strokeLinecap="round" fill="none" opacity={first ? ramp(time, at('points') + 4.4) : 1} />
      {steps && [1, 2, 3].map((k) => (
        <g key={k} opacity={stage(k)}>
          {k < 3 && rows[k]!.slice(1).map((p, i) => <path key={i} d={trace([rows[k]![i]!, p])} stroke={strokes[k]} strokeWidth={6} strokeLinecap="round" />)}
          {k < 3 && rows[k]!.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill={strokes[k]} stroke="#fff" strokeWidth={3} />)}
        </g>
      ))}
      {steps && <circle cx={px} cy={py} r={17} fill={color.cheese} stroke={color.ink} strokeWidth={6} opacity={stage(3)} />}
      {recap && <Scooter x={px} y={py + 6} time={time} size={0.6} moving={t > 0 && t < 1} />}
      {four.map((p, i) => <Handle key={i} at={p} n={i} pulls={i === 1 || i === 2} opacity={seen(i)} />)}
      {first && [w.start, w.pulls, w.pulls, w.end].map((text, i) => <MapText key={i} x={four[i]![0] + [14, 0, 20, 88][i]!} y={four[i]![1] + [-42, -42, 44, 0][i]!} text={text} size={25} fill={TONES[i]} opacity={seen(i)} />)}
      {pull && <PointHand x={four[2][0] + 6} y={four[2][1] + 14} sleeve={color.sauce} />}
    </>
  )
}
/** The two numbers of every point: all that has to be saved. */
function Points({ time, w }: Part) {
  const four = time >= at('name') && time < at('pull') ? BODY[1]! : pointsAt(time)
  const first = time < at('middles')
  const from = first ? at('points') : at('name')
  return (
    <g>
      <Word x={30} y={466} text={first ? `4 ${w.points}` : w.saved} size={30} room={150} />
      {four.map((p, i) => {
        const x = 280 + i * 192
        const pulls = i === 1 || i === 2
        return (
          <g key={i} opacity={first ? ramp(time, from + [0.4, 2.8, 3.6, 1.4][i]!) : 1}>
            <rect x={x - 88} y={394} width={176} height={122} rx={10} fill={i === 2 && time >= at('pull') && time < at('use1') ? '#fff0c4' : color.track} stroke={i === 2 && time >= at('pull') && time < at('use1') ? GOLD : 'none'} strokeWidth={5} />
            <Handle at={[x, 424]} n={i} pulls={pulls} />
            <text x={x} y={496} fontSize={29} fontWeight={750} textAnchor="middle" fill={pulls ? RED : color.ink}>{pair(Math.round(p[0] / 10), Math.round((368 - p[1]) / 10))}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Four points, three middles, two, one. */
function Steps({ time, w, lang }: Part) {
  const slide = time >= at('slide')
  const t = shareAt(time)
  const stage = (k: number) => (k === 0 || slide ? 1 : ramp(time, at('middles') + 0.6 + (k - 1) * 1.7))
  const fills = ['#fff', GOLD, BLUE, color.cheese]
  return (
    <g>
      {[4, 3, 2, 1].map((n, k) => (
        <g key={n} opacity={stage(k)}>
          {Array.from({ length: n }, (_, i) => <circle key={i} cx={52 + k * 160 + i * 28} cy={430} r={12} fill={fills[k]} stroke={k ? color.ink : RED} strokeWidth={4} />)}
          <text x={52 + k * 160 + (n - 1) * 14} y={504} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
          {k > 0 && <Arrow from={[k * 160 + [0, 0, -30, -56][k]!, 430]} to={[k * 160 + 26, 430]} width={5} />}
        </g>
      ))}
      <Word x={776} y={414} text={slide ? w.way : w.step} size={26} room={240} anchor="middle" />
      <rect x={640} y={438} width={272} height={26} rx={13} fill={color.track} />
      <rect x={640} y={438} width={272 * t} height={26} rx={13} fill={color.cheese} stroke={GOLD} strokeWidth={3} />
      <text x={776} y={514} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{percent(Math.round(t * 100), lang)}</text>
    </g>
  )
}

/** The side of a car, made of curves. Each row is one curve. */
const BODY: readonly Four[] = [
  [[220, 268], [214, 214], [240, 196], [316, 186]],
  [[316, 186], [372, 112], [430, 96], [520, 98]],
  [[520, 98], [610, 100], [642, 132], [690, 178]],
  [[690, 178], [772, 188], [800, 214], [792, 268]],
]
function Car({ time }: Part) {
  const shown = clamp((time - at('name') - 0.8) / 1, 0, 4)
  const paint = ramp(time, at('name') + 5)
  return (
    <>
      <rect width={960} height={368} fill="#1f5a78" />
      <path d={Array.from({ length: 24 }, (_, i) => `M${i * 42} 0V368`).join('') + Array.from({ length: 9 }, (_, i) => `M0 ${i * 42 + 10}H960`).join('')} stroke="#2f7093" strokeWidth={2} />
      <path d="M120 316H900" stroke="#cfe6f2" strokeWidth={5} strokeLinecap="round" />
      <path d={`M220 268${BODY.map((b) => `C${b.slice(1).map((p) => p.join(' ')).join(' ')}`).join('')}Z`} fill="#ffd66b" opacity={paint} />
      <path d="M352 184Q400 124 440 118H492V184ZM510 118H540Q600 122 640 180L510 184Z" fill="#cfe6f2" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" opacity={paint} />
      <path d="M220 268H792" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={shown > 3.5 ? 1 : 0} />
      {BODY.map((b, i) => shown > i && (
        <g key={i}>
          <path d={`M${b[0].join(' ')}L${b[1].join(' ')}M${b[3].join(' ')}L${b[2].join(' ')}`} stroke="#ff9c8d" strokeWidth={4} strokeDasharray="6 6" />
          <path d={curve(b, clamp(shown - i))} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
          {i !== 1 && b.map(([x, y], k) => k === 1 || k === 2 ? <circle key={k} cx={x} cy={y} r={9} fill="#fff" stroke={RED} strokeWidth={5} /> : <rect key={k} x={x - 9} y={y - 9} width={18} height={18} rx={3} fill={color.ink} stroke="#fff" strokeWidth={3} />)}
        </g>
      ))}
      {shown > 1 && BODY[1]!.map((p, k) => <Handle key={k} at={p} n={k} pulls={k === 1 || k === 2} />)}
      {[338, 676].map((x) => <g key={x}><circle cx={x} cy={270} r={44} fill={color.ink} stroke="#cfe6f2" strokeWidth={5} /><circle cx={x} cy={270} r={17} fill="#cfe6f2" /></g>)}
    </>
  )
}

/** A letter "B" as its outline: straight lines have two points, curves have four. */
type Piece = readonly [Point, Point] | Four
const LETTER: readonly (readonly Piece[])[] = [
  [[[0, 0], [0, 100]], [[0, 100], [40, 100]], [[40, 100], [62, 100], [74, 91], [74, 75]], [[74, 75], [74, 64], [68, 57], [58, 53]], [[58, 53], [71, 50], [80, 42], [80, 28]], [[80, 28], [80, 10], [66, 0], [43, 0]], [[43, 0], [0, 0]]],
  [[[22, 60], [22, 82]], [[22, 82], [37, 82]], [[37, 82], [47, 82], [52, 79], [52, 71]], [[52, 71], [52, 63], [47, 60], [37, 60]], [[37, 60], [22, 60]]],
  [[[22, 18], [22, 43]], [[22, 43], [39, 43]], [[39, 43], [51, 43], [57, 39], [57, 31]], [[57, 31], [57, 22], [51, 18], [39, 18]], [[39, 18], [22, 18]]],
]
const letterPath = (x: number, y: number, size: number) => LETTER.map((contour) => contour.map((piece, i) => {
  const [first, ...rest] = piece.map(([px, py]) => `${(x + px * size).toFixed(1)} ${(y - py * size).toFixed(1)}`)
  return `${i ? '' : `M${first}`}${rest.length === 1 ? 'L' : 'C'}${rest.join(' ')}`
}).join('') + 'Z').join('')
const SIZES = [0.24, 0.5, 1, 1.9]
function Letter({ time }: Part) {
  const s = 3
  const [x, y] = [120, 334]
  const place = ([px, py]: Point): Point => [x + px * s, y - py * s]
  const seen = (d: number) => ramp(time, at('use1') + d)
  return (
    <>
      <PlainWall tint="#cfe0ea" />
      <rect x={64} y={12} width={370} height={342} rx={6} fill="#fffdf6" />
      <path d={letterPath(x, y, s)} fill="#f0c95a" fillRule="evenodd" opacity={0.35 + 0.65 * seen(2.6)} />
      <path d={letterPath(x, y, s)} fill="none" stroke={color.ink} strokeWidth={5} strokeLinejoin="round" />
      {LETTER.flat().map((piece, i) => {
        const on = clamp((time - at('use1') - 0.3 - i * 0.11) / 0.3)
        const ends = piece.length === 4 ? [piece[0], piece[3]] : [piece[0]]
        return (
          <g key={i} opacity={on}>
            {piece.length === 4 && <path d={`${trace([place(piece[0]), place(piece[1])])}${trace([place(piece[3]), place(piece[2])])}`} stroke={RED} strokeWidth={3} />}
            {piece.length === 4 && [piece[1], piece[2]].map((p, k) => <circle key={k} cx={place(p)[0]} cy={place(p)[1]} r={7} fill="#fff" stroke={RED} strokeWidth={4} />)}
            {ends.map((p, k) => <rect key={k} x={place(p)[0] - 7} y={place(p)[1] - 7} width={14} height={14} rx={2} fill={color.ink} stroke="#fff" strokeWidth={2} />)}
          </g>
        )
      })}
      <rect x={470} y={12} width={440} height={342} rx={6} fill="#fffdf6" />
      <path d="M496 300H884" stroke={color.muted} strokeWidth={3} />
      {SIZES.map((size, i) => <path key={size} d={letterPath([500, 548, 624, 734][i]!, 300, size)} fill={color.ink} fillRule="evenodd" opacity={seen(2.8 + i * 0.5)} />)}
    </>
  )
}
function Sizes({ time, w }: Part) {
  const all = LETTER.flat()
  const count = all.length + all.filter((p) => p.length === 4).length * 2
  return (
    <g>
      <text x={250} y={466} fontSize={64} fontWeight={750} textAnchor="middle" fill={color.ink}>{Math.round(count * clamp((time - at('use1') - 0.3) / 1.8))}</text>
      <Word x={250} y={512} text={w.points} size={29} room={260} anchor="middle" fill={color.inkSoft} />
      {SIZES.map((size, i) => (
        <g key={size} opacity={ramp(time, at('use1') + 2.8 + i * 0.5)}>
          <Node x={530 + i * 108} y={438} width={98} height={56} size={27} text={`${Math.round(size * 100)}`} fill={color.track} />
          <Mark x={530 + i * 108} y={496} ok r={18} />
        </g>
      ))}
    </g>
  )
}

/** A heart of four curves, between −1 and 1. */
const HEART: readonly Four[] = [
  [[0, -0.45], [-0.2, -0.95], [-0.98, -0.95], [-0.98, -0.25]],
  [[-0.98, -0.25], [-0.98, 0.25], [-0.4, 0.55], [0, 0.95]],
  [[0, 0.95], [0.4, 0.55], [0.98, 0.25], [0.98, -0.25]],
  [[0.98, -0.25], [0.98, -0.95], [0.2, -0.95], [0, -0.45]],
]
const EDGE = HEART.flatMap((b) => Array.from({ length: 16 }, (_, i) => onCurve(b, i / 16)))
const inHeart = (x: number, y: number) => EDGE.reduce((inside, [ax, ay], i) => {
  const [bx, by] = EDGE[(i + 1) % EDGE.length]!
  return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !inside : inside
}, false)
const GRID = 14
const DOTTED = Array.from({ length: GRID * GRID }, (_, i) =>
  // A pixel is on when about half of it is covered.
  [0.2, 0.5, 0.8].flatMap((a) => [0.2, 0.5, 0.8].map((b) => inHeart((((i % GRID) + a) / GRID) * 2 - 1, ((Math.floor(i / GRID) + b) / GRID) * 2 - 1))).filter(Boolean).length > 3)
function Icons({ time }: Part) {
  const grow = mix(0.24, 1, ease(clamp((time - at('use2') - 1.4) / 3)))
  const r = 140 * grow
  const cell = (r * 2) / GRID
  const heart = (x: number, y: number) => `M${x + HEART[0]![0][0] * r} ${y + HEART[0]![0][1] * r}${HEART.map((b) => `C${b.slice(1).map(([px, py]) => `${x + px * r} ${y + py * r}`).join(' ')}`).join('')}Z`
  return (
    <>
      <PlainWall tint="#f1cfd8" />
      {[250, 710].map((x, i) => (
        <g key={x}>
          <rect x={x - 176} y={10} width={352} height={344} rx={26} fill="#fffdf6" stroke={color.ink} strokeWidth={6} />
          {i === 0
            ? <Pixels x={x - r} y={186 - r} columns={GRID} rows={GRID} size={cell} gap={grow > 0.6 ? 1 : 0} paint={(c, row) => (DOTTED[row * GRID + c] ? RED : undefined)} />
            : (
              <g>
                <path d={heart(x, 186)} fill={RED} />
                {grow > 0.6 && HEART.map((b, k) => (
                  <g key={k} opacity={clamp((grow - 0.6) * 4)}>
                    <path d={`${trace([b[0], b[1]].map(([px, py]) => [x + px * r, 186 + py * r]))}${trace([b[3], b[2]].map(([px, py]) => [x + px * r, 186 + py * r]))}`} stroke={color.ink} strokeWidth={3} strokeDasharray="6 5" />
                    {b.map(([px, py], n) => n === 1 || n === 2 ? <circle key={n} cx={x + px * r} cy={186 + py * r} r={8} fill="#fff" stroke={color.ink} strokeWidth={4} /> : <rect key={n} x={x + px * r - 8} y={186 + py * r - 8} width={16} height={16} rx={3} fill={color.ink} stroke="#fff" strokeWidth={2.5} />)}
                  </g>
                ))}
              </g>
            )}
        </g>
      ))}
    </>
  )
}
function Cost({ time, w }: Part) {
  const values = [[w.pixels, GRID * GRID, w.pixels, 250], [w.curves, HEART.length * 3, w.points, 710]] as const
  return (
    <g>
      {values.map(([text, n, unit, x], i) => (
        <g key={i}>
          <Word x={x - 60} y={464} text={text} size={32} room={210} anchor="end" weight={750} />
          <g opacity={ramp(time, at('use2') + 2.4 + i * 0.8)}>
            <text x={x + 40} y={468} fontSize={58} fontWeight={750} textAnchor="middle" fill={i ? color.leaf : RED}>{n}</text>
            {i === 1 && <Word x={x + 40} y={508} text={unit} size={26} room={170} anchor="middle" fill={color.inkSoft} />}
          </g>
          <Mark x={x + 142} y={450} ok={i === 1} r={24} opacity={ramp(time, at('use2') + 4.4 + i * 0.5)} />
        </g>
      ))}
    </g>
  )
}

/** How far the window has come after a part of the time: x of the curve is time, y is the way. */
const EASE: Four = [[0, 0], [0.42, 0], [0.58, 1], [1, 1]]
function eased(x: number) {
  let [low, high] = [0, 1]
  for (let i = 0; i < 24; i++) {
    const t = (low + high) / 2
    if (onCurve(EASE, t)[0] < x) low = t
    else high = t
  }
  return onCurve(EASE, (low + high) / 2)[1]
}
const playAt = (time: number) => clamp((((time - at('use3') - 0.6) % 3) - 0.1) / 2.2)
function Windows({ time, w }: Part) {
  const go = time < at('use3') + 0.6 ? 0 : playAt(time)
  return (
    <>
      <PlainWall tint="#d6ead0" />
      <Monitor x={480} y={366} width={800} height={304}>
        <rect width={800} height={304} fill="#294d6b" />
        {[[w.even, go, (x: number) => x, 12], [w.curves, eased(go), eased, 158]].map(([text, way, f, y], i) => (
          <g key={i} transform={`translate(0 ${Number(y)})`}>
            <Word x={24} y={28} text={String(text)} size={24} room={200} fill="#fff" weight={750} />
            <path d="M24 134H776" stroke="#fff" strokeOpacity={0.4} strokeWidth={3} />
            {Array.from({ length: 11 }, (_, k) => k / 10).map((k) => k <= go + 0.001 && <path key={k} d={`M${24 + 76 + (f as (x: number) => number)(k) * 600} 126V142`} stroke={i ? color.cheese : '#fff'} strokeWidth={5} strokeLinecap="round" />)}
            <g transform={`translate(${24 + Number(way) * 600} 36)`}>
              <rect width={152} height={86} rx={8} fill="#fffdf6" stroke={color.ink} strokeWidth={3} /><path d="M0 24V8Q0 0 8 0H144Q152 0 152 8V24Z" fill={i ? GOLD : '#8aa0a4'} />
              <circle cx={14} cy={12} r={5} fill="#fff" /><circle cx={30} cy={12} r={5} fill="#fff" />
              <RoundPizza x={38} y={55} r={21} /><path d="M72 44H134M72 58H134M72 72H110" stroke={color.muted} strokeWidth={6} strokeLinecap="round" />
            </g>
          </g>
        ))}
      </Monitor>
    </>
  )
}
function Timing({ time, w }: Part) {
  const go = time < at('use3') + 0.6 ? 0 : playAt(time)
  const place = ([x, y]: Point): Point => [370 + x * 250, 516 - y * 122]
  const [x, y] = place([go, eased(go)])
  return (
    <g>
      <path d="M370 384V516H646" stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Word x={350} y={410} text={w.way} size={27} room={220} anchor="end" />
      <Word x={664} y={524} text={w.time} size={27} room={220} />
      <path d={trace([place([0, 0]), place([1, 1])])} stroke={color.muted} strokeWidth={5} strokeDasharray="9 8" />
      <path d={trace([place(EASE[0]), place(EASE[1])]) + trace([place(EASE[3]), place(EASE[2])])} stroke={RED} strokeWidth={4} strokeDasharray="6 6" />
      <path d={trace(Array.from({ length: 41 }, (_, i) => place(onCurve(EASE, i / 40))))} stroke={GOLD} strokeWidth={8} fill="none" strokeLinecap="round" />
      {[EASE[1], EASE[2]].map((p, i) => <circle key={i} cx={place(p)[0]} cy={place(p)[1]} r={9} fill="#fff" stroke={RED} strokeWidth={5} />)}
      <path d={`M${x} 516V${y}`} stroke={color.ink} strokeWidth={3} strokeDasharray="4 5" />
      <circle cx={x} cy={y} r={11} fill={color.cheese} stroke={color.ink} strokeWidth={5} />
    </g>
  )
}

/** A quarter of a circle as a curve, as close as it gets with the usual number. */
const K = 0.5522847
const QUARTER: Four = [[1, 0], [1, K], [K, 1], [0, 1]]
const OFF = Math.max(...Array.from({ length: 400 }, (_, i) => Math.abs(Math.hypot(...onCurve(QUARTER, i / 400)) - 1)))
const turned = (points: Four, n: number) => points.map(([x, y]) => [[x, y], [-y, x], [-x, -y], [y, -x]][n] as unknown as Point) as unknown as Four
function Round({ time }: Part) {
  const [cx, cy, r] = [270, 184, 146]
  const go = clamp((time - at('circle') - 0.6) / 0.6, 0, 4)
  const seen = (d: number) => ramp(time, at('circle') + d)
  const place = ([x, y]: Point): Point => [cx + x * r, cy - y * r]
  // The view through the glass: the gap is drawn much larger than it is, so that it can be seen.
  const zoom = Array.from({ length: 61 }, (_, i) => { const p = onCurve(QUARTER, i / 60); return [Math.atan2(p[1], p[0]), Math.hypot(...p) - 1] as const })
  const large = (f: (gap: number) => number) => trace(zoom.map(([a, gap]) => { const far = 330 + f(gap) * 90000; return [Math.cos(a) * far + 481, 417 - Math.sin(a) * far] as Point }))
  return (
    <>
      <PlainWall tint="#d9d2f0" />
      <rect x={60} y={10} width={420} height={346} rx={6} fill="#fffdf6" />
      <circle cx={cx} cy={cy} r={r} fill="#fff4d8" stroke={BLUE} strokeWidth={4} />
      {[0, 1, 2, 3].map((n) => {
        const b = turned(QUARTER, n)
        return go > n && (
          <g key={n}>
            <path d={trace([place(b[0]), place(b[1])]) + trace([place(b[3]), place(b[2])])} stroke={RED} strokeWidth={3.5} strokeDasharray="6 6" />
            <path d={trace(Array.from({ length: 31 }, (_, i) => place(onCurve(b, (i / 30) * clamp(go - n)))))} stroke={GOLD} strokeWidth={8} fill="none" strokeLinecap="round" />
            {[b[1], b[2]].map((p, i) => <circle key={i} cx={place(p)[0]} cy={place(p)[1]} r={10} fill="#fff" stroke={RED} strokeWidth={6} />)}
            <rect x={place(b[0])[0] - 10} y={place(b[0])[1] - 10} width={20} height={20} rx={4} fill={color.ink} stroke="#fff" strokeWidth={3} />
          </g>
        )
      })}
      <g opacity={seen(3.8)}>
        <path d={`M${place([0.707, 0.707]).join(' ')}L560 184`} stroke={color.ink} strokeWidth={4} strokeDasharray="7 7" />
        <clipPath id="bezier-glass"><circle cx={714} cy={184} r={144} /></clipPath>
        <circle cx={714} cy={184} r={150} fill="#fffdf6" stroke={color.ink} strokeWidth={12} />
        <g clipPath="url(#bezier-glass)">
          <path d={large(() => 0)} stroke={BLUE} strokeWidth={7} fill="none" />
          <path d={large((gap) => gap)} stroke={GOLD} strokeWidth={7} strokeDasharray="16 8" fill="none" />
        </g>
      </g>
    </>
  )
}
function Gap({ time, w, lang }: Part) {
  const seen = (d: number) => ramp(time, at('circle') + d)
  return (
    <g>
      <path d="M50 432H112" stroke={BLUE} strokeWidth={8} strokeLinecap="round" /><Word x={134} y={442} text={w.circle} size={29} room={190} />
      <path d="M50 492H112" stroke={GOLD} strokeWidth={9} strokeDasharray="16 8" /><Word x={134} y={502} text="Bézier" size={29} room={190} />
      <g opacity={seen(4.4)}>
        <Word x={560} y={466} text={w.off} size={32} room={190} anchor="end" />
        <Node x={690} y={454} width={210} height={86} size={46} text={percent(9, lang).replace(/\p{Nd}/u, nice(OFF * 100, lang, 2))} fill={color.cheese} />
        <Mark x={846} y={454} ok={false} r={26} />
      </g>
    </g>
  )
}
