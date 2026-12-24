import { percent, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { MapText, NumberDisc } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { BLUE, GOLD, nice, PersonAbove, plot, radians, trace, Word, type Point } from '../../../shop/GeometryParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

/** The corners of the terrace in metres. The second one points inwards, so the strings start there. */
const CORNERS: readonly Point[] = [[1, 0], [6, 1], [9, 0], [10, 4], [5, 5], [0, 4]]
const FAN = 1
type Triangle = readonly [Point, Point, Point]
const cutUp = (corners: readonly Point[], from: number): Triangle[] =>
  Array.from({ length: corners.length - 2 }, (_, i) => {
    const pick = (k: number) => corners[(from + k) % corners.length]!
    return [pick(0), pick(i + 1), pick(i + 2)]
  })
const areaOf = ([[ax, ay], [bx, by], [cx, cy]]: Triangle) => Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2
const PARTS = [...cutUp(CORNERS, FAN)].reverse()
const AREA = PARTS.reduce((sum, part) => sum + areaOf(part), 0)
const TONES = ['#e58a78', '#8fbbd6', '#f2c265', '#93c9a4']
const middleOf = (points: readonly Point[]): Point => [points.reduce((sum, [x]) => sum + x, 0) / points.length, points.reduce((sum, [, y]) => sum + y, 0) / points.length]
const M = 60
const terrace = ([x, y]: Point): Point => [290 + x * M, 36 + y * M]

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('name') || time >= at('recap') ? <Terrace {...part} />
        : time < at('legs') ? <Shapes {...part} />
        : time < at('use1') ? <Tables {...part} />
        : time < at('use2') ? <Pepper {...part} />
        : time < at('use3') ? <Raster {...part} />
        : time < at('round') ? <Hills {...part} />
        : <Rounds {...part} />}
      <Plate x={150} y={46} size={29} text="Triangulation" opacity={show('name', 'legs')} />
      <Plate x={120} y={46} size={31} text="Triangles" opacity={show('recap')} />
      <Board>
        {time < at('odd') ? <HowMany {...part} />
          : time < at('cut') ? <Easy {...part} />
          : time < at('half') ? <Four {...part} />
          : time < at('sum') ? <Half {...part} />
          : time < at('name') || time >= at('recap') ? <Sum {...part} />
          : time < at('legs') ? <Rule {...part} />
          : time < at('use1') ? <Points {...part} />
          : time < at('use2') ? <Count {...part} />
          : time < at('use3') ? <Asked {...part} />
          : time < at('round') ? <Profile {...part} />
          : <Close {...part} />}
      </Board>
      <Cut time={time} at={[at('name'), at('legs'), at('use1'), at('use2'), at('use3'), at('round'), at('recap')]} />
    </>
  )
}

/** The side and the height of the third triangle, for the sum on the board. */
const SAMPLE = 2
const [TOP, BASE1, BASE2] = PARTS[SAMPLE]!
const base = Math.hypot(BASE2[0] - BASE1[0], BASE2[1] - BASE1[1])
const high = (areaOf(PARTS[SAMPLE]!) * 2) / base
const FOOT: Point = (() => {
  const t = ((TOP[0] - BASE1[0]) * (BASE2[0] - BASE1[0]) + (TOP[1] - BASE1[1]) * (BASE2[1] - BASE1[1])) / base ** 2
  return [mix(BASE1[0], BASE2[0], t), mix(BASE1[1], BASE2[1], t)]
})()

function Terrace({ time, w, lang }: Part) {
  const recap = time >= at('recap')
  const string = (i: number) => (recap ? 1 : ramp(time, at('cut') + 0.9 + i * 0.7))
  const tinted = (i: number) => (recap ? ramp(time, at('recap') + 0.3 + i * 0.5) : ramp(time, at('cut') + 3.2 + i * 0.3))
  const half = time >= at('half') && time < at('sum') ? 1 : 0
  const go = (d: number) => ramp(time, at('half') + d)
  const outline = trace(CORNERS.map(terrace), true)
  const asked = time < at('odd')
  return (
    <>
      <rect width={960} height={368} fill="#a9d3a0" />
      <path d="M0 0H240Q180 90 60 110T0 170ZM960 368H760Q800 300 900 296T960 240Z" fill="#97c68e" />
      {[[70, 60], [120, 110], [60, 190], [930, 40], [940, 130], [900, 340], [232, 340], [40, 320]].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}><circle cx={3} cy={5} r={21} fill="#0d231e" opacity={0.15} /><circle r={21} fill="#5fa86f" /><circle cx={-6} cy={-6} r={10} fill="#7cc08a" /></g>
      ))}
      <path d={outline} fill="#0d231e" opacity={0.2} transform="translate(5 8)" />
      <path d={outline} fill="#e9dcc3" stroke="#8a7a62" strokeWidth={7} strokeLinejoin="round" />
      <clipPath id="terrace"><path d={outline} /></clipPath>
      <g clipPath="url(#terrace)">
        <path d={Array.from({ length: 11 }, (_, i) => `M${terrace([i, 0])[0]} 0V368`).join('') + Array.from({ length: 6 }, (_, i) => `M0 ${terrace([0, i])[1]}H960`).join('')} stroke="#cbb994" strokeWidth={2} />
        {PARTS.map((part, i) => <path key={i} d={trace(part.map(terrace), true)} fill={TONES[i]} opacity={tinted(i) * (half && i !== SAMPLE ? 0.35 : 0.9)} />)}
      </g>
      {[0, 1, 2].map((i) => {
        const [from, to] = [terrace(CORNERS[FAN]!), terrace(PARTS[i]![1])]
        const go1 = string(i)
        return go1 > 0 && <path key={i} d={`M${from[0]} ${from[1]}L${mix(from[0], to[0], go1)} ${mix(from[1], to[1], go1)}`} stroke="#fffdf6" strokeWidth={6} strokeDasharray="13 7" strokeLinecap="round" opacity={half ? 0.4 : 1} />
      })}
      {half > 0 && (
        <g strokeLinecap="round" strokeWidth={9}>
          <path d={trace([terrace(BASE1), terrace(BASE2)])} stroke={BLUE} opacity={go(0.6)} />
          <path d={trace([terrace(TOP), terrace(FOOT)])} stroke={color.sauce} strokeDasharray="14 12" opacity={go(1.4)} />
          <MapText x={(terrace(BASE1)[0] + terrace(BASE2)[0]) / 2 - 70} y={(terrace(BASE1)[1] + terrace(BASE2)[1]) / 2 + 2} text={`${nice(base, lang)} m`} size={25} fill={BLUE} opacity={go(0.8)} />
          <MapText x={(terrace(TOP)[0] + terrace(FOOT)[0]) / 2 - 6} y={(terrace(TOP)[1] + terrace(FOOT)[1]) / 2 + 18} text={`${nice(high, lang)} m`} size={25} fill={color.sauce} opacity={go(1.6)} />
        </g>
      )}
      {!half && time >= at('odd') && CORNERS.map((corner, i) => {
        const [x, y] = terrace(corner)
        return <NumberDisc key={i} x={x} y={y} r={18} text={`${i + 1}`} opacity={recap ? 0 : ramp(time, at('odd') + 3 + i * 0.3, 0.3)} />
      })}
      {(recap || time >= at('sum')) && PARTS.map((part, i) => {
        const [x, y] = terrace(middleOf(part))
        return <MapText key={i} x={x} y={y} text={nice(areaOf(part), lang)} size={28} opacity={recap ? tinted(i) : ramp(time, at('sum') + 0.3 + i * 0.5)} />
      })}
      {asked && <text x={terrace([5, 2.7])[0]} y={terrace([5, 2.7])[1] + 40} fontSize={120} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('open') + 2.2)}>?</text>}
      <PersonAbove x={164} y={250} look={OWNER} turn={-20} size={1.15} />
      <Bubble x={166} y={204} shift={0} text={`? ${w.m2}`} size={30} opacity={during(script, time, 'open', 'odd') * ramp(time, at('open') + 2.4)} />
    </>
  )
}

function FloorTile({ x, y, size = 52 }: { x: number; y: number; size?: number }) {
  return <g><rect x={x} y={y} width={size} height={size} rx={4} fill="#e9dcc3" stroke="#8a7a62" strokeWidth={4} /><path d={`M${x + 10} ${y + 12}h${size - 24}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" /></g>
}
function HowMany({ time, w }: Part) {
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => <g key={i} opacity={ramp(time, at('open') + 0.2 + i * 0.3)}><FloorTile x={60 + i * 74} y={420} size={62} /></g>)}
      <text x={464} y={468} fontSize={50} fontWeight={750} fill={color.ink}>…</text>
      <Arrow from={[560, 452]} to={[640, 452]} opacity={ramp(time, at('open') + 1.8)} />
      <Node x={770} y={452} width={180} height={84} size={50} text={`? ${w.m2}`} fill={color.cheese} opacity={ramp(time, at('open') + 2.2)} />
    </g>
  )
}
function Easy({ time, w }: Part) {
  const seen = (d: number) => ramp(time, at('odd') + d)
  return (
    <g>
      <rect x={190} y={398} width={186} height={92} fill="#e9dcc3" stroke="#8a7a62" strokeWidth={5} />
      <Word x={283} y={520} text={w.length} size={25} room={220} anchor="middle" fill={BLUE} weight={750} />
      <Word x={176} y={452} text={w.width} size={25} room={140} anchor="end" fill={color.sauce} weight={750} />
      <text x={283} y={456} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(1)}>6 × 3 = 18</text>
      <Mark x={414} y={444} ok r={24} opacity={seen(1.8)} />
      <g opacity={seen(3)}>
        <path d={trace(CORNERS.map(([x, y]) => [590 + x * 20, 396 + y * 21]), true)} fill="#e9dcc3" stroke="#8a7a62" strokeWidth={5} strokeLinejoin="round" />
        <text x={690} y={470} fontSize={52} fontWeight={750} textAnchor="middle" fill={color.ink}>?</text>
        <Mark x={842} y={444} ok={false} r={24} />
      </g>
    </g>
  )
}
function Four({ time, w }: Part) {
  const done = clamp((time - at('cut') - 3.2) / 0.3, 0, PARTS.length)
  return (
    <g>
      <Word x={40} y={466} text={w.triangles} size={34} room={220} />
      {PARTS.map((part, i) => {
        const [mx, my] = middleOf(part)
        return <path key={i} d={trace(part.map(([x, y]) => [340 + i * 134 + (x - mx) * 17, 452 + (y - my) * 19]), true)} fill={TONES[i]} stroke={color.ink} strokeWidth={3.5} strokeLinejoin="round" opacity={clamp(done - i)} />
      })}
      <text x={890} y={474} fontSize={64} fontWeight={750} textAnchor="middle" fill={color.ink}>{Math.floor(done)}</text>
    </g>
  )
}
/** A triangle and its copy make a box with slanted sides, which has the area base times height. */
function Half({ time, w, lang }: Part) {
  const seen = (d: number) => ramp(time, at('half') + d)
  const u = 19
  const foot = Math.hypot(FOOT[0] - BASE1[0], FOOT[1] - BASE1[1])
  const spot = ([x, y]: Point): Point => [70 + x * u, 498 - y * u]
  const [a, b, c]: Triangle = [[0, 0], [base, 0], [foot, high]]
  const turn = seen(2) * 180
  const [mx, my] = spot([(b[0] + c[0]) / 2, (b[1] + c[1]) / 2])
  return (
    <g>
      <path d={trace([a, b, c].map(spot), true)} fill={TONES[SAMPLE]} stroke={color.ink} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${turn} ${mx} ${my})`} opacity={0.5} />
      <path d={trace([a, b, c].map(spot), true)} fill={TONES[SAMPLE]} stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
      <g textAnchor="middle" fontWeight={750} fontSize={40}>
        <text x={400} y={446} fill={BLUE}>{nice(base, lang)}</text>
        <text x={468} y={446} fill={color.ink}>×</text>
        <text x={536} y={446} fill={color.sauce}>{nice(high, lang)}</text>
        <g opacity={seen(3)}>
          <text x={634} y={446} fill={color.ink}>÷ 2</text>
          <text x={704} y={446} fill={color.ink}>≈</text>
        </g>
      </g>
      <Word x={400} y={502} text={w.base} size={26} room={130} anchor="middle" fill={BLUE} />
      <Word x={544} y={502} text={w.height} size={26} room={140} anchor="middle" fill={color.sauce} />
      <Node x={826} y={434} width={180} height={76} size={42} text={`${nice(areaOf(PARTS[SAMPLE]!), lang)} ${w.m2}`} fill={TONES[SAMPLE]} opacity={seen(3.6)} />
    </g>
  )
}
function Sum({ time, w, lang }: Part) {
  const from = time >= at('recap') ? at('recap') + 0.3 : at('sum') + 0.4
  return (
    <g>
      {PARTS.map((part, i) => (
        <g key={i} opacity={ramp(time, from + i * 0.5)}>
          <Node x={90 + i * 148} y={453} width={112} height={74} size={38} text={nice(areaOf(part), lang)} fill={TONES[i]} />
          <text x={164 + i * 148} y={467} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.ink}>{i < 3 ? '+' : '='}</text>
        </g>
      ))}
      <Node x={788} y={453} width={236} height={90} size={52} text={`${nice(AREA, lang)} ${w.m2}`} fill={color.leaf} ink="#fff" opacity={ramp(time, from + 2.3)} />
    </g>
  )
}

/** Three shapes with 4, 6 and 10 corners. */
const SHAPES: readonly (readonly Point[])[] = [4, 6, 10].map((n) => Array.from({ length: n }, (_, i): Point => {
  const a = (i / n) * Math.PI * 2 - 2.1
  const r = 104 + Math.sin(i * 2.4 + n) * 13
  return [Math.cos(a) * r * 1.16, Math.sin(a) * r]
}))
function Shapes({ time }: Part) {
  return (
    <>
      <PlainWall tint="#d9d2f0" />
      {SHAPES.map((shape, s) => {
        const start = at('name') + 0.5 + s * 1.3
        const cut = cutUp(shape, 0)
        return (
          <g key={s} transform={`translate(${168 + s * 312} 208)`}>
            <path d={trace(shape, true)} fill="#fffdf6" stroke={color.ink} strokeWidth={7} strokeLinejoin="round" />
            {cut.map((part, i) => {
              const [x, y] = middleOf(part)
              const seen = ramp(time, start + i * 0.16, 0.3)
              return (
                <g key={i} opacity={seen}>
                  <path d={trace(part, true)} fill={TONES[i % 4]} stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
                  <text x={x} y={y + 9} fontSize={s === 2 ? 21 : 32} fontWeight={750} textAnchor="middle" fill={color.ink}>{i + 1}</text>
                </g>
              )
            })}
            {shape.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill={color.ink} />)}
          </g>
        )
      })}
    </>
  )
}
function Rule({ time, w }: Part) {
  return (
    <g>
      {SHAPES.map((shape, s) => {
        const x = 168 + s * 312
        const seen = ramp(time, at('name') + 0.9 + s * 1.3)
        return (
          <g key={s}>
            <Word x={x - 72} y={412} text={w.corners} size={24} room={130} anchor="middle" fill={color.inkSoft} />
            <Word x={x + 72} y={412} text={w.triangles} size={24} room={130} anchor="middle" fill={color.inkSoft} opacity={seen} />
            <text x={x - 72} y={490} fontSize={60} fontWeight={750} textAnchor="middle" fill={color.ink}>{shape.length}</text>
            <g opacity={seen}>
              <text x={x} y={484} fontSize={32} fontWeight={700} textAnchor="middle" fill={color.sauce}>− 2</text>
              <text x={x + 72} y={490} fontSize={60} fontWeight={750} textAnchor="middle" fill={color.leaf}>{shape.length - 2}</text>
            </g>
          </g>
        )
      })}
    </g>
  )
}

/** A floor with bumps, a table with four legs, and one with three. */
const bump = (x: number) => 334 - 9 * Math.sin(x / 47) - 5 * Math.sin(x / 19 + 1)
function Tables({ time, w }: Part) {
  const rock = Math.sin(time * 5) > 0 ? 1 : -1
  const sway = rock * Math.min(1, Math.abs(Math.sin(time * 5)) * 1.8)
  const table = (x: number, legs: readonly number[], tilt: number) => {
    const top = 178
    return (
      <g transform={`rotate(${tilt} ${x} 330)`}>
        {legs.map((dx, i) => <path key={i} d={`M${x + dx * 0.72} ${top + 8}L${x + dx} ${bump(x + dx) - (legs.length === 4 && i === 2 ? 11 : 0)}`} stroke={i % 2 ? color.woodDark : color.wood} strokeWidth={15} strokeLinecap="round" />)}
        <ellipse cx={x} cy={top + 6} rx={132} ry={27} fill={color.woodDark} />
        <ellipse cx={x} cy={top - 3} rx={132} ry={27} fill="#c98f56" />
        <g transform={`translate(${x + 40} ${top - 2})`}>
          <path d="M-16-48H16L12 0Q0 5-12 0Z" fill="#fff" opacity={0.75} />
          <path d={`M-14.5 ${-32 - tilt * 2}L14.5 ${-32 + tilt * 2}L12-1Q0 4-12-1Z`} fill="#e2583e" opacity={0.8} />
        </g>
        <ellipse cx={x - 46} cy={top - 5} rx={42} ry={14} fill="#dc9f51" /><ellipse cx={x - 46} cy={top - 7} rx={34} ry={10} fill={color.cheese} />
        {tilt !== 0 && <path d={`M${x + 62} ${top - 62}l10-12M${x + 74} ${top - 48}l16-6`} stroke="#e2583e" strokeWidth={6} strokeLinecap="round" opacity={0.8} />}
      </g>
    )
  }
  return (
    <>
      <PlainWall tint="#cfd6f2" />
      <path d={`${trace(plot(bump, 0, 960, 96))}V368H0Z`} fill="#8fae7c" />
      <path d={trace(plot(bump, 0, 960, 96))} stroke="#6f9160" strokeWidth={6} fill="none" />
      {table(250, [-106, -44, 44, 106], sway * 2.6)}
      <g opacity={ramp(time, at('legs') + 1.4)}>{table(710, [-100, 6, 100], 0)}</g>
      <Plate x={250} y={62} size={28} text={w.wobbles} fill={color.sauce} opacity={ramp(time, at('legs') + 0.6)} />
      <Plate x={710} y={62} size={28} text={w.still} fill={color.leaf} opacity={ramp(time, at('legs') + 3)} />
    </>
  )
}
function Points({ time }: Part) {
  const seen = (d: number) => ramp(time, at('legs') + d)
  const four: readonly Point[] = [[130, 500], [310, 516], [392, 430], [214, 416]]
  const three: readonly Point[] = [[590, 502], [830, 512], [720, 408]]
  const lift = 12 + Math.sin(time * 5) * 7
  return (
    <g strokeLinejoin="round">
      <path d={trace([four[0]!, four[1]!, four[3]!], true)} fill={TONES[1]} stroke={color.ink} strokeWidth={4} />
      <path d={trace([four[1]!, [four[2]![0], four[2]![1] - lift], four[3]!], true)} fill="#fbe3df" stroke={color.sauce} strokeWidth={4} strokeDasharray="10 7" />
      {four.map(([x, y], i) => <NumberDisc key={i} x={x} y={i === 2 ? y - lift : y} r={18} text={`${i + 1}`} fill={i === 2 ? color.sauce : color.ink} />)}
      <Mark x={462} y={456} ok={false} r={24} opacity={seen(1)} />
      <g opacity={seen(1.8)}>
        <path d={trace(three, true)} fill={TONES[3]} stroke={color.ink} strokeWidth={4} />
        {three.map(([x, y], i) => <NumberDisc key={i} x={x} y={y} r={18} text={`${i + 1}`} />)}
        <Mark x={896} y={456} ok r={24} opacity={seen(3)} />
      </g>
    </g>
  )
}

/** A pepper as a net: rings of points around its middle, then two triangles for every gap, and a stem. */
type Solid = readonly [number, number, number]
interface Face { points: readonly [Solid, Solid, Solid]; tone: 'body' | 'stem' }
const SIDES = 12
const RINGS: readonly Point[] = [[-104, 40], [-62, 84], [0, 100], [58, 98], [96, 62]]
const PEPPER: readonly Face[] = (() => {
  const ring = ([y, r]: Point) => Array.from({ length: SIDES }, (_, i): Solid => {
    const a = (i / SIDES) * Math.PI * 2
    const wide = r * (1 + 0.1 * Math.cos(a * 4))
    return [Math.cos(a) * wide, y, Math.sin(a) * wide]
  })
  const rings = RINGS.map(ring)
  const faces: Face[] = []
  const face = (a: Solid, b: Solid, c: Solid, tone: Face['tone'] = 'body') => faces.push({ points: [a, b, c], tone })
  for (let i = 0; i < SIDES; i++) {
    const next = (i + 1) % SIDES
    face([0, -112, 0], rings[0]![i]!, rings[0]![next]!)
    for (let k = 0; k < rings.length - 1; k++) {
      face(rings[k]![i]!, rings[k + 1]![i]!, rings[k]![next]!)
      face(rings[k]![next]!, rings[k + 1]![i]!, rings[k + 1]![next]!)
    }
    face(rings.at(-1)![next]!, rings.at(-1)![i]!, [0, 82, 0])
  }
  const stem = (y: number, r: number, shift: number) => [0, 1, 2, 3].map((i): Solid => [Math.cos(i * 1.571) * r + shift, y, Math.sin(i * 1.571) * r])
  const [low, top] = [stem(80, 19, 0), stem(134, 13, 16)]
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4
    face(low[i]!, top[i]!, low[next]!, 'stem')
    face(low[next]!, top[i]!, top[next]!, 'stem')
  }
  return faces
})()
/** The faces that look at us, turned, from back to front, with their light. */
function facesAt(turn: number) {
  const [c, s, ct, st] = [Math.cos(turn), Math.sin(turn), Math.cos(0.3), Math.sin(0.3)]
  const spin = ([x, y, z]: Solid): Solid => {
    const [x1, z1] = [x * c - z * s, x * s + z * c]
    return [x1, y * ct - z1 * st, y * st + z1 * ct]
  }
  return PEPPER.map(({ points, tone }, i) => {
    const p = points.map(spin) as [Solid, Solid, Solid]
    const [a, b] = [[p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]]] as [Solid, Solid]
    let n: Solid = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
    const far = Math.hypot(...n) || 1
    n = [n[0] / far, n[1] / far, n[2] / far]
    return { i, p, tone, front: n[2] > 0, depth: p[0][2] + p[1][2] + p[2][2], light: clamp(0.35 + 0.65 * (n[0] * -0.45 + n[1] * 0.6 + n[2] * 0.66)) }
  }).filter((f) => f.front).sort((a, b) => a.depth - b.depth)
}
function Pepper({ time }: Part) {
  const faces = facesAt(time * 0.7)
  const shown = clamp((time - at('use1') - 1) / 2.6) * PEPPER.length
  const flat = (p: Solid, x: number): Point => [x + p[0] * 1.18, 196 - p[1] * 1.18]
  return (
    <>
      <rect width={960} height={368} fill="#22304a" />
      <path d={Array.from({ length: 21 }, (_, i) => `M${i * 48} 0V368`).join('')} stroke="#2c3d5e" strokeWidth={2} />
      <ellipse cx={270} cy={336} rx={130} ry={14} fill="#0d1626" /><ellipse cx={690} cy={336} rx={130} ry={14} fill="#0d1626" />
      {faces.map(({ i, p, tone }) => <path key={i} d={trace(p.map((q) => flat(q, 270)), true)} fill={tone === 'body' ? '#d8412f' : '#4e9861'} fillOpacity={i < shown ? 0.22 : 0} stroke={tone === 'body' ? '#ff9c8d' : '#9fdcb0'} strokeWidth={2.6} strokeLinejoin="round" opacity={i < shown ? 1 : 0.15} />)}
      <g opacity={ramp(time, at('use1') + 3)}>
        {faces.map(({ i, p, tone, light }) => {
          const fill = `color-mix(in srgb, ${tone === 'body' ? '#ff6a4d' : '#7ccf8a'} ${Math.round(light * 100)}%, ${tone === 'body' ? '#5c0f12' : '#173d25'})`
          return <path key={i} d={trace(p.map((q) => flat(q, 690)), true)} fill={fill} stroke={fill} strokeWidth={1.5} strokeLinejoin="round" />
        })}
      </g>
      <Arrow from={[446, 190]} to={[512, 190]} stroke="#fff" width={8} opacity={ramp(time, at('use1') + 3)} />
    </>
  )
}
function Count({ time, w }: Part) {
  const shown = Math.floor(clamp((time - at('use1') - 1) / 2.6) * PEPPER.length)
  return (
    <g>
      <Word x={36} y={420} text={w.triangles} size={28} room={260} />
      {PEPPER.map((_, i) => {
        const [x, y] = [36 + (i % 32) * 21, 438 + Math.floor(i / 32) * 22]
        return <path key={i} d={`M${x} ${y + 17}L${x + 9} ${y}L${x + 18} ${y + 17}Z`} fill={i < shown ? (PEPPER[i]!.tone === 'body' ? color.sauce : color.leaf) : '#e1eae7'} />
      })}
      <text x={844} y={490} fontSize={78} fontWeight={750} textAnchor="middle" fill={color.ink}>{shown}</text>
    </g>
  )
}

/** Big pixels. Each one asks whether its middle lies in the triangle. */
const GRID = { columns: 26, rows: 11, size: 32, x: 64, y: 8 }
const SHOWN: Triangle = [[3.2, 9.8], [21.6, 7.4], [12.4, 0.6]]
const isInside = ([x, y]: Point, [a, b, c]: Triangle) => {
  const side = (p: Point, q: Point) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])
  const sides = [side(a, b), side(b, c), side(c, a)]
  return sides.every((s) => s >= 0) || sides.every((s) => s <= 0)
}
const PIXELS = Array.from({ length: GRID.columns * GRID.rows }, (_, i) => isInside([(i % GRID.columns) + 0.5, Math.floor(i / GRID.columns) + 0.5], SHOWN))
const asked = (time: number) => Math.floor(clamp((time - at('use2') - 0.5) / 4.2) * (PIXELS.length - 1))
function Raster({ time }: Part) {
  const n = asked(time)
  const { columns, size, x, y } = GRID
  return (
    <>
      <rect width={960} height={368} fill="#22304a" />
      {PIXELS.map((inside, i) => <rect key={i} x={x + (i % columns) * size + 1} y={y + Math.floor(i / columns) * size + 1} width={size - 2} height={size - 2} rx={3} fill={i <= n && inside ? '#ff8a5c' : i <= n ? '#41547a' : '#2c3d5e'} />)}
      <path d={trace(SHOWN.map(([px, py]) => [x + px * size, y + py * size]), true)} stroke="#fff" strokeWidth={6} strokeLinejoin="round" fill="none" />
      <rect x={x + (n % columns) * size - 2} y={y + Math.floor(n / columns) * size - 2} width={size + 4} height={size + 4} rx={5} fill="none" stroke={color.cheese} strokeWidth={6} />
    </>
  )
}
function Asked({ time, w }: Part) {
  const n = asked(time)
  const count = PIXELS.slice(0, n + 1).filter(Boolean).length
  return (
    <g>
      {[[w.inside, count, true, '#ff8a5c', 40], [w.outside, n + 1 - count, false, '#41547a', 500]].map(([text, value, ok, fill, x]) => {
        const now = PIXELS[n] === ok
        const left = Number(x)
        return (
          <g key={String(text)}>
            <rect x={left} y={396} width={420} height={118} rx={12} fill={now ? '#fff3cf' : color.track} stroke={now ? GOLD : 'none'} strokeWidth={5} />
            <rect x={left + 26} y={424} width={62} height={62} rx={6} fill={String(fill)} />
            <Mark x={left + 88} y={424} ok={Boolean(ok)} r={17} />
            <Word x={left + 122} y={466} text={String(text)} size={32} room={160} />
            <text x={left + 392} y={472} fontSize={50} fontWeight={750} textAnchor="end" fill={color.ink}>{String(value)}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Hills as a net over a map. The way goes from the front left to the back right. */
const [WIDE, DEEP] = [20, 9]
const hill = (x: number, y: number) => 2.7 * Math.exp(-((x - 12.5) ** 2) / 9 - ((y - 4) ** 2) / 8) + 1.3 * Math.exp(-((x - 4) ** 2) / 8 - ((y - 6.5) ** 2) / 7) + 0.12 * Math.sin(x * 1.7 + y)
const view = (x: number, y: number, z: number): Point => [106 + x * 40.5 - y * 6, 150 + y * 24 - z * 48]
const WAY: readonly Point[] = Array.from({ length: 41 }, (_, i) => [1 + i * 0.44, 7 - i * 0.075])
const wayHeight = WAY.map(([x, y]) => hill(x, y))
/** Metres up for each metre ahead, between two points of the way. */
const slope = (i: number) => (wayHeight[i + 1]! - wayHeight[i]!) / Math.hypot(WAY[i + 1]![0] - WAY[i]![0], WAY[i + 1]![1] - WAY[i]![1])
const isSteep = (i: number) => slope(i) > 0.4
const onWay = (time: number) => clamp((time - at('use3') - 1.4) / 3.4) * (WAY.length - 1)
function Hills({ time }: Part) {
  const gone = onWay(time)
  const k = Math.min(WAY.length - 2, Math.floor(gone))
  const spot = (i: number) => view(WAY[i]![0], WAY[i]![1], wayHeight[i]! + 0.06)
  const here: Point = [mix(spot(k)[0], spot(k + 1)[0], gone - k), mix(spot(k)[1], spot(k + 1)[1], gone - k)]
  const net = ramp(time, at('use3') + 0.1, 1)
  return (
    <>
      <rect width={960} height={368} fill="url(#day)" />
      {Array.from({ length: WIDE * DEEP * 2 }, (_, i) => {
        const cell = Math.floor(i / 2)
        const [x, y] = [cell % WIDE, Math.floor(cell / WIDE)]
        const corners: readonly Point[] = i % 2 ? [[x + 1, y], [x + 1, y + 1], [x, y + 1]] : [[x, y], [x + 1, y], [x, y + 1]]
        const [a, b, c] = corners.map(([px, py]) => hill(px, py)) as [number, number, number]
        const light = clamp(0.62 + (i % 2 ? c - b : a - b) * -0.42 + (i % 2 ? a - b : a - c) * -0.2)
        const fill = `color-mix(in srgb, #cfeab8 ${Math.round(light * 100)}%, #3e7a4c)`
        return <path key={i} d={trace(corners.map(([px, py]) => view(px, py, hill(px, py))), true)} fill={fill} stroke="#fff" strokeOpacity={0.55 * net} strokeWidth={1.8} strokeLinejoin="round" />
      })}
      {WAY.slice(0, -1).map((_, i) => i < gone && <path key={i} d={trace([spot(i), i === k ? here : spot(i + 1)])} stroke={isSteep(i) ? color.sauce : BLUE} strokeWidth={9} strokeLinecap="round" />)}
      <circle cx={here[0]} cy={here[1]} r={13} fill="#fff" stroke={color.ink} strokeWidth={5} />
    </>
  )
}
function Profile({ time, w }: Part) {
  const gone = onWay(time)
  const spot = (i: number): Point => [40 + i * 15.6, 512 - wayHeight[i]! * 40]
  return (
    <g>
      <path d="M36 516H668" stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
      {WAY.slice(0, -1).map((_, i) => i < gone && (
        <g key={i}>
          <path d={trace([[spot(i)[0], 514], spot(i), spot(i + 1), [spot(i + 1)[0], 514]], true)} fill={isSteep(i) ? '#fbe3df' : '#dcebf3'} />
          <path d={trace([spot(i), spot(i + 1)])} stroke={isSteep(i) ? color.sauce : BLUE} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      {[[w.steep, color.sauce, '/'], [w.flat, BLUE, '-']].map(([text, fill, kind], i) => (
        <g key={i}>
          <path d={kind === '/' ? 'M716 436L752 402' : 'M714 490H754'} stroke={fill} strokeWidth={9} strokeLinecap="round" />
          <Word x={776} y={430 + i * 70} text={String(text)} size={30} room={160} />
        </g>
      ))}
    </g>
  )
}

const ROUNDS = [8, 16, 64] as const
/** The part of the circle that lies under a shape with n equal sides. */
const share = (n: number) => ((n / 2) * Math.sin((2 * Math.PI) / n)) / Math.PI
function Rounds({ time }: Part) {
  const r = 138
  return (
    <>
      <PlainWall tint="#f1cfd8" />
      {ROUNDS.map((n, s) => {
        const seen = ramp(time, at('round') + 0.3 + s * 1.3)
        const points = Array.from({ length: n }, (_, i): Point => [Math.cos(radians((i / n) * 360 - 90)) * r, Math.sin(radians((i / n) * 360 - 90)) * r])
        return (
          <g key={n} transform={`translate(${168 + s * 312} 180)`}>
            <circle r={r} fill="#fff" stroke={color.sauce} strokeWidth={5} />
            <g opacity={seen}>
              {cutUp(points, 0).map((part, i) => <path key={i} d={trace(part, true)} fill={i % 2 ? '#f2b14a' : '#ffd98a'} stroke="#8a4f1f" strokeWidth={n > 20 ? 0.8 : 2.5} strokeLinejoin="round" />)}
              <circle r={r} fill="none" stroke={color.sauce} strokeWidth={4} />
            </g>
          </g>
        )
      })}
    </>
  )
}
function Close({ time, w, lang }: Part) {
  return (
    <g>
      {ROUNDS.map((n, s) => {
        const x = 168 + s * 312
        const seen = ramp(time, at('round') + 0.6 + s * 1.3)
        return (
          <g key={n} opacity={seen}>
            <text x={x} y={428} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.leaf}>{percent(share(n) * 100, lang)}</text>
            <Word x={x} y={460} text={w.covered} size={24} room={220} anchor="middle" fill={color.inkSoft} />
            <rect x={x - 124} y={482} width={((n - 2) / 62) * 186} height={34} rx={5} fill={GOLD} />
            <text x={x - 112 + ((n - 2) / 62) * 186} y={509} fontSize={28} fontWeight={750} fill={color.ink}>{n - 2} ▲</text>
          </g>
        )
      })}
    </g>
  )
}
