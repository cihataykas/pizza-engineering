import { Fragment, useId } from 'react'
import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { MapText, NumberDisc } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Axes, BLUE, GOLD, nice, radians, trace, Word, type Point } from '../../../shop/GeometryParts'
import { Arrow, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

const RED = color.sauce
type Matrix = readonly [Point, Point]
const TURN: Matrix = [[0, -1], [1, 0]]
const WIDE: Matrix = [[2, 0], [0, 1]]
const MIRROR: Matrix = [[-1, 0], [0, 1]]
const SAME: Matrix = [[1, 0], [0, 1]]
const apply = ([[a, b], [c, d]]: Matrix, [x, y]: Point): Point => [a * x + b * y, c * x + d * y]
/** The sign: an arrow with seven corners. */
const SIGN: readonly Point[] = [[2, 1], [3, 0], [2, -1], [2, -0.4], [0, -0.4], [0, 0.4], [2, 0.4]]
/** A turn that is not finished yet. */
const turnBy = (degrees: number): Matrix => [[Math.cos(radians(degrees)), -Math.sin(radians(degrees))], [Math.sin(radians(degrees)), Math.cos(radians(degrees))]]
const between = (a: Matrix, b: Matrix, t: number): Matrix => [[mix(a[0][0], b[0][0], t), mix(a[0][1], b[0][1], t)], [mix(a[1][0], b[1][0], t), mix(a[1][1], b[1][1], t)]]

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('rule') ? <Street {...part} />
        : time < at('order') || time >= at('recap') ? <Plan {...part} />
        : time < at('use1') ? <Order {...part} />
        : time < at('use2') ? <Picture {...part} />
        : time < at('use3') ? <World {...part} />
        : time < at('shift') ? <Model {...part} />
        : <Shift {...part} />}
      <Plate x={144} y={52} size={34} text="Matrix" opacity={show('name', 'order') + show('recap')} />
      <Board>
        {time < at('rule') ? <Corners {...part} />
          : time < at('table') ? <Rule {...part} />
          : time < at('name') ? <Through {...part} />
          : time < at('order') ? <Rows {...part} />
          : time < at('use1') ? <Orders {...part} />
          : time < at('use2') ? <Pixel {...part} />
          : time < at('use3') ? <Live {...part} />
          : time < at('shift') ? <Large {...part} />
          : time < at('recap') ? <Three {...part} />
          : <Through {...part} />}
      </Board>
      <Cut time={time} at={[at('rule'), at('order'), at('use1'), at('use2'), at('use3'), at('shift'), at('recap')]} />
    </>
  )
}

/** Numbers in square brackets. */
function Grid({ x, y, rows, cell = 66, size = 36, tone, ink, line = 5, height = cell, opacity = 1 }: {
  x: number; y: number; rows: readonly (readonly (string | number)[])[]; cell?: number; height?: number; size?: number
  tone?: (row: number, column: number) => string | undefined; ink?: (row: number, column: number) => string; line?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const [w, h] = [rows[0]!.length * cell, rows.length * height]
  return (
    <g transform={`translate(${x - w / 2} ${y - h / 2})`} opacity={opacity}>
      {rows.map((row, r) => row.map((text, c) => (
        <Fragment key={`${r}-${c}`}>
          {tone?.(r, c) && <rect x={c * cell + 3} y={r * height + 3} width={cell - 6} height={height - 6} rx={7} fill={tone(r, c)} />}
          <text x={(c + 0.5) * cell} y={(r + 0.5) * height + size * 0.35} fontSize={size} fontWeight={750} textAnchor="middle" fill={ink?.(r, c) ?? color.ink}>{`${text}`.replace('-', '−')}</text>
        </Fragment>
      )))}
      <path d={`M4-5h-14v${h + 10}h14M${w - 4}-5h14v${h + 10}h-14`} stroke={color.ink} strokeWidth={line} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

/** A street that goes straight ahead to our shop, and the sign at the corner. */
function Street({ time }: Part) {
  const redo = time >= at('redo')
  const n = redo ? clamp((time - at('redo') - 0.8) / 0.4, 0, 7) : 0
  const place = ([x, y]: Point): Point => [604 + x * 78, 142 - y * 78]
  return (
    <>
      <rect width={960} height={368} fill="#bfe3f2" />
      <path d="M0 190H960V368H0Z" fill="#a9d3a0" />
      <path d="M190 190H270L470 368H-50Z" fill="#8a9795" />
      <path d="M230 200V212M229 226V244M227 262V288M224 312V348" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      <path d="M430 262H960V318H480Z" fill="#8a9795" /><path d="M520 290H560M600 290H650M690 290H740M780 290H830M870 290H920" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <g>
        <rect x={176} y={112} width={108} height={78} fill="#c4523f" /><rect x={170} y={102} width={120} height={14} rx={4} fill={color.counterDark} />
        <path d="M176 134H284V146Q275 156 266 146Q257 156 248 146Q239 156 230 146Q221 156 212 146Q203 156 194 146Q185 156 176 146Z" fill="#fff" />
        <rect x={218} y={154} width={24} height={36} fill="#5b2a1d" /><circle cx={230} cy={84} r={21} fill="#c9853a" /><circle cx={230} cy={84} r={16} fill={color.cheese} /><circle cx={225} cy={80} r={4} fill={RED} /><circle cx={236} cy={86} r={4} fill={RED} />
      </g>
      {[[70, 190, 1], [120, 178, 0.8], [350, 180, 0.8], [410, 200, 1.1]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0V-34" stroke="#7d4e29" strokeWidth={9} /><circle cy={-52} r={29} fill="#5fa86f" /><circle cx={-8} cy={-60} r={13} fill="#7cc08a" /></g>)}
      <path d="M684 176V352" stroke="#7d4e29" strokeWidth={16} strokeLinecap="round" /><ellipse cx={684} cy={354} rx={36} ry={7} fill="#0d231e" opacity={0.2} />
      <path d={trace(SIGN.map(place), true)} fill="#fff4d8" stroke="#7d4e29" strokeWidth={8} strokeLinejoin="round" />
      <text x={680} y={155} fontSize={34} fontWeight={750} textAnchor="middle" fill={RED}>PIZZA</text>
      <Person x={520} y={360} look={OWNER} time={time} facing={redo ? 1 : -1} arms="point" mood={redo ? -0.4 : 0.2} scale={0.98} />
      {!redo && <g><Arrow from={[230, 336]} to={[230, 214]} stroke={color.leaf} width={12} grow={ramp(time, at('open') + 2.8, 1)} /><Mark x={286} y={262} ok r={24} opacity={ramp(time, at('open') + 3.6)} /><Mark x={900} y={142} ok={false} r={26} opacity={ramp(time, at('open') + 1.6)} /></g>}
      {SIGN.map((corner, i) => { const [x, y] = place(corner); return <NumberDisc key={i} x={x} y={y} r={18} text={`${i + 1}`} fill={BLUE} opacity={clamp(n - i)} /> })}
    </>
  )
}
function Corners({ time, w }: Part) {
  const redo = time >= at('redo')
  const small = (x: number, turn: number, opacity = 1) => (
    <g transform={`translate(${x} 454) rotate(${turn}) translate(-52 0)`} opacity={opacity}><path d={trace(SIGN.map(([a, b]) => [a * 30, -b * 30]), true)} fill="#fff4d8" stroke="#7d4e29" strokeWidth={6} strokeLinejoin="round" /></g>
  )
  if (!redo) return <g>{small(300, 0)}<Arrow from={[420, 454]} to={[520, 454]} width={6} opacity={ramp(time, at('open') + 2.8)} />{small(630, -90, ramp(time, at('open') + 3.4))}</g>
  const n = clamp((time - at('redo') - 0.8) / 0.4, 0, 7)
  return (
    <g>
      <Word x={36} y={464} text={w.corners} size={31} room={150} />
      <Tally x={206} y={430} total={7} done={n} size={46} gap={6} fill={BLUE} />
      <g opacity={ramp(time, at('redo') + 4)}>
        <Word x={760} y={444} text={w.again} size={36} room={330} anchor="middle" weight={750} fill={RED} />
      </g>
      {[0, 1, 2].map((i) => <g key={i} opacity={ramp(time, at('redo') + 4.4 + i * 0.5)}><path d={trace(SIGN.map(([a, b]) => [a * 15 - 25, -b * 15]), true)} fill="#fff4d8" stroke={RED} strokeWidth={4} strokeLinejoin="round" transform={`translate(${680 + i * 80} 502) rotate(${[-90, 180, 45][i]})`} /></g>)}
    </g>
  )
}

const UNIT = 62
/** What the table does with the sign right now. */
function tableAt(time: number): { m: Matrix; goal: Matrix; go: number } {
  if (time < at('table')) return { m: SAME, goal: TURN, go: 0 }
  if (time < at('other')) {
    const go = ease(clamp((time - at('table') - 2.6) / 2.2))
    return { m: turnBy(90 * go), goal: TURN, go }
  }
  if (time < at('name')) {
    const flip = time >= at('other') + 3.4
    const go = ease(clamp((time - at('other') - (flip ? 4 : 0.8)) / 1.3))
    const goal = flip ? MIRROR : WIDE
    return { m: between(SAME, goal, go), goal, go }
  }
  if (time < at('recap')) return { m: TURN, goal: TURN, go: 1 }
  const go = ease(clamp((time - at('recap') - 1.2) / 2.4))
  return { m: turnBy(90 * go), goal: TURN, go }
}
function Plan({ time }: Part) {
  const { m } = tableAt(time)
  const one = time < at('table') ? ramp(time, at('rule') + 3.2, 1.4) : 0
  const named = time >= at('name') && time < at('order')
  const zero: Point = [470, 270]
  const place = ([x, y]: Point): Point => [zero[0] + x * UNIT, zero[1] - y * UNIT]
  const corner: Point = SIGN[0]!
  const moved = apply(time < at('table') ? turnBy(90 * one) : m, corner)
  const [cx, cy] = place(moved)
  const [ox, oy] = place(corner)
  const lines = time < at('table') || named
  return (
    <>
      <PlainWall tint="#cfe0ea" />
      <rect x={110} y={12} width={786} height={344} rx={6} fill="#fffdf6" />
      <text x={874} y={278} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>x</text>
      <text x={zero[0] + 26} y={42} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>y</text>
      <Axes x={zero[0]} y={zero[1]} unit={UNIT} left={5} right={6} up={3.7} down={1.2} ticksX={[-4, -3, -2, -1, 1, 2, 3, 4, 5]} gridStroke="#dfe8e4" size={20} />
      {[1, 2, 3].map((n) => <text key={n} x={zero[0] - 16} y={zero[1] - n * UNIT + 24} fontSize={20} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{n}</text>)}
      <path d={trace(SIGN.map(place), true)} fill="#fff4d8" stroke="#b98a5a" strokeWidth={5} strokeDasharray="10 8" strokeLinejoin="round" opacity={0.85} />
      {time >= at('table') && <path d={trace(SIGN.map((p) => place(apply(m, p))), true)} fill={color.cheese} fillOpacity={0.85} stroke={RED} strokeWidth={7} strokeLinejoin="round" />}
      {time >= at('table') && SIGN.map((p, i) => { const [x, y] = place(apply(m, p)); return <circle key={i} cx={x} cy={y} r={9} fill={BLUE} stroke="#fff" strokeWidth={3} /> })}
      {lines && (
        <g>
          <path d={`M${ox} ${oy}A${Math.hypot(...corner) * UNIT} ${Math.hypot(...corner) * UNIT} 0 0 0 ${cx} ${cy}`} stroke={BLUE} strokeWidth={5} strokeDasharray="4 10" strokeLinecap="round" fill="none" />
          <circle cx={ox} cy={oy} r={11} fill="#fff" stroke={BLUE} strokeWidth={6} />
          <circle cx={cx} cy={cy} r={13} fill={BLUE} stroke="#fff" strokeWidth={4} opacity={named ? 1 : ramp(time, at('rule') + 2.6)} />
          <MapText x={ox + 62} y={oy - 20} text="(2, 1)" size={27} opacity={named ? 1 : ramp(time, at('rule') + 1.6)} />
          <MapText x={place([-1, 2])[0] - 70} y={place([-1, 2])[1] - 14} text="(−1, 2)" size={27} fill={BLUE} opacity={named ? 1 : ramp(time, at('rule') + 4.6)} />
        </g>
      )}
    </>
  )
}
function Rule({ time }: Part) {
  const seen = (d: number) => ramp(time, at('rule') + d)
  return (
    <g>
      <Node x={250} y={454} width={230} height={90} size={52} text="(2, 1)" fill="#fff4d8" stroke="#b98a5a" opacity={seen(1.6)} />
      <Arrow from={[392, 454]} to={[546, 454]} width={7} grow={seen(3)} />
      <Node x={690} y={454} width={250} height={90} size={52} text="(−1, 2)" fill="#dcebf3" stroke={BLUE} ink={BLUE} opacity={seen(4.6)} />
    </g>
  )
}
/** The four numbers, and the corners before and after. */
function Through({ time, w }: Part) {
  const { goal, go } = tableAt(time)
  const recap = time >= at('recap')
  const other = time >= at('other') && !recap
  const flip = goal === MIRROR
  const from = recap ? at('recap') : flip ? at('other') + 3.4 : other ? at('other') : at('table')
  const show = (p: Point) => `(${p.map((n) => nice(n, 'en')).join(', ')})`
  return (
    <g>
      {other && <Word x={36} y={466} text={flip ? w.flip : w.wide} size={34} room={150} weight={750} />}
      <Grid x={other ? 300 : 200} y={455} rows={goal} size={38} cell={other ? 84 : 72} height={64} tone={(r, c) => (goal[r]![c] !== SAME[r]![c] ? color.cheese : color.track)} opacity={ramp(time, from + 0.3)} />
      {SIGN.slice(0, 3).map((p, i) => (
        <g key={i} opacity={ramp(time, from + 0.8 + i * 0.2)}>
          <text x={other ? 520 : 440} y={418 + i * 48} fontSize={32} fontWeight={700} textAnchor="middle" fill="#8a5a2b">{show(p)}</text>
          <Arrow from={[other ? 590 : 520, 407 + i * 48]} to={[other ? 646 : 590, 407 + i * 48]} width={5} />
          <text x={other ? 736 : 690} y={418 + i * 48} fontSize={32} fontWeight={750} textAnchor="middle" fill={BLUE} opacity={clamp(go * 4 - i)}>{show(apply(goal, p))}</text>
        </g>
      ))}
      <g opacity={ramp(time, from + 1.4)}>
        <text x={880} y={466} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink}>{`${Math.floor(go * SIGN.length)} / ${SIGN.length}`}</text>
        <Word x={880} y={504} text={w.corners} size={25} room={130} anchor="middle" fill={color.inkSoft} />
      </g>
    </g>
  )
}
/** Each row times the corner. */
function Rows({ time, w }: Part) {
  const row = time < at('name') + 4 ? 0 : 1
  const seen = (d: number) => ramp(time, at('name') + d)
  const [x, y] = SIGN[0]!
  const tone = [RED, BLUE]
  return (
    <g>
      <Grid x={124} y={455} rows={TURN} size={38} cell={74} height={64} tone={(r) => (seen(1.6) > 0.5 && r === row ? '#fff0c4' : undefined)} ink={(r) => tone[r]!} />
      <text x={226} y={467} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>×</text>
      <Grid x={290} y={455} rows={[[x], [y]]} size={38} cell={56} height={64} />
      {TURN.map(([a, b], r) => (
        <g key={r} opacity={seen(r ? 4 : 1.8)}>
          <text x={366} y={436 + r * 64} fontSize={35} fontWeight={750} fill={tone[r]}>{`${a} × ${x} + ${b < 0 ? `(${b})` : b} × ${y} = `.replace('-', '−')}</text>
          <Node x={734} y={424 + r * 64} width={82} height={54} size={36} text={`${a * x + b * y}`.replace('-', '−')} fill={tone[r]} ink="#fff" />
          <Word x={792} y={434 + r * 64} text={r ? w.y : w.x} size={27} room={150} fill={tone[r]} />
        </g>
      ))}
    </g>
  )
}

/** The two orders, one beside the other. */
const LONG: Matrix = [[1.5, 0], [0, 1]]
const WAYS = [[TURN, LONG], [LONG, TURN]] as const
function Order({ time }: Part) {
  const u = 48
  return (
    <>
      <PlainWall tint="#f1e0b8" />
      {WAYS.map((steps, s) => {
        const start = at('order') + 1.2 + s * 1.2
        const [g1, g2] = [ease(clamp((time - start) / 1.2)), ease(clamp((time - start - 1.8) / 1.2))]
        const step = (m: Matrix, go: number) => (m === TURN ? turnBy(90 * go) : between(SAME, m, go))
        const zero: Point = [s ? 700 : 250, 276]
        const shape = SIGN.map((p) => apply(step(steps[1], g2), apply(step(steps[0], g1), p)))
        return (
          <g key={s}>
            <rect x={s ? 494 : 26} y={14} width={440} height={336} rx={6} fill="#fffdf6" />
            <Axes x={zero[0]} y={zero[1]} unit={u} left={s ? 4 : 4} right={4.3} up={5} down={1.3} gridStroke="#dfe8e4" />
            <path d={trace(SIGN.map(([x, y]) => [zero[0] + x * u, zero[1] - y * u]), true)} fill="none" stroke="#b98a5a" strokeWidth={4} strokeDasharray="8 7" />
            <path d={trace(shape.map(([x, y]) => [zero[0] + x * u, zero[1] - y * u]), true)} fill={color.cheese} fillOpacity={0.85} stroke={s ? BLUE : RED} strokeWidth={7} strokeLinejoin="round" />
          </g>
        )
      })}
      <circle cx={480} cy={184} r={36} fill={color.ink} opacity={ramp(time, at('order') + 5.4)} />
      <text x={480} y={201} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.cheese} opacity={ramp(time, at('order') + 5.4)}>≠</text>
    </>
  )
}
function Orders({ time, w }: Part) {
  return (
    <g>
      {WAYS.map((steps, s) => {
        const start = at('order') + 1 + s * 1.2
        return (
          <g key={s}>
            {steps.map((m, i) => (
              <g key={i} opacity={ramp(time, start + i * 1.8)}>
                <Node x={(s ? 494 : 26) + 100 + i * 236} y={454} width={196} height={84} size={34} text={m === TURN ? w.turn : w.stretch} fill={m === TURN ? color.cheese : '#dcebf3'} />
                <NumberDisc x={(s ? 494 : 26) + 12 + i * 236} y={414} r={18} text={`${i + 1}`} />
              </g>
            ))}
            <Arrow from={[(s ? 494 : 26) + 204, 454]} to={[(s ? 494 : 26) + 232, 454]} width={5} opacity={ramp(time, start + 1.6)} />
          </g>
        )
      })}
    </g>
  )
}

/** A small photo made of pixels: our shop under the sun. */
const PHOTO = ['ssssssss', 'sysrrsss', 'ssrrrrss', 'srrrrrrs', 'ssbwwbss', 'ssbdwbss', 'gggdgggg', 'gggdgggg']
const PAINT: Record<string, string> = { s: '#9ad0ea', y: '#ffd66b', r: '#c4523f', b: '#f4dcb0', w: '#fff6e0', d: '#7d4e29', g: '#7cbf7c' }
/** The pixel that we follow: the sun, counted from the middle. */
const SUN: Point = [-2.5, 2.5]
const photoTurn = (time: number) => ease(clamp((time - at('use1') - 1.8) / 2.2))
function Tiles8({ x, y, size, m }: { x: number; y: number; size: number; m: Matrix }) {
  const angle = (-Math.atan2(m[1][0], m[0][0]) * 180) / Math.PI
  return (
    <g>
      {PHOTO.flatMap((row, r) => [...row].map((k, c) => {
        const [px, py] = apply(m, [c - 3.5, 3.5 - r])
        return <rect key={`${r}-${c}`} x={-size / 2 + 0.7} y={-size / 2 + 0.7} width={size - 1.4} height={size - 1.4} rx={2} fill={PAINT[k]} transform={`translate(${x + px * size} ${y - py * size}) rotate(${angle})`} />
      }))}
    </g>
  )
}
function Picture({ time }: Part) {
  const m = turnBy(-90 * photoTurn(time))
  const [x, y, size] = [636, 184, 29]
  const [px, py] = apply(m, SUN)
  return (
    <>
      <PlainWall tint="#d6ead0" />
      <Phone x={150} y={34} width={188} height={300} fill="#121c2b">
        <Tiles8 x={94} y={134} size={19.5} m={m} />
        <circle cx={94} cy={264} r={23} fill={color.cheese} />
        <path d="M84 270A12 12 0 1 1 104 270" stroke={color.ink} strokeWidth={5} fill="none" strokeLinecap="round" /><path d="M98 268L105 274L109 264Z" fill={color.ink} stroke={color.ink} strokeWidth={3} strokeLinejoin="round" />
      </Phone>
      <Arrow from={[386, 184]} to={[448, 184]} width={7} />
      <rect x={x - 170} y={y - 170} width={340} height={340} rx={8} fill="#121c2b" />
      <Tiles8 x={x} y={y} size={size} m={m} />
      <path d={`M${x - 4 * size} ${y}H${x + 4 * size}M${x} ${y - 4 * size}V${y + 4 * size}`} stroke="#fff" strokeOpacity={0.75} strokeWidth={3} />
      <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={3} fill="none" stroke={RED} strokeWidth={7} transform={`translate(${x + px * size} ${y - py * size}) rotate(${90 * photoTurn(time)})`} />
    </>
  )
}
const RIGHT: Matrix = [[0, 1], [-1, 0]]
function Pixel({ time, lang }: Part) {
  const seen = (d: number) => ramp(time, at('use1') + d)
  const show = (p: Point) => p.map((n) => [nice(n, lang)])
  return (
    <g>
      <Grid x={240} y={455} rows={RIGHT} size={38} cell={72} height={64} tone={() => color.cheese} opacity={seen(0.4)} />
      <text x={356} y={468} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(1)}>×</text>
      <Grid x={446} y={455} rows={show(SUN)} size={36} cell={96} height={64} opacity={seen(1)} />
      <text x={556} y={468} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(3)}>=</text>
      <Grid x={666} y={455} rows={show(apply(RIGHT, SUN))} size={36} cell={96} height={64} ink={() => BLUE} opacity={seen(3)} />
      <rect x={790} y={426} width={58} height={58} rx={6} fill={PAINT.y} stroke={RED} strokeWidth={7} />
    </g>
  )
}

/** A small house of points in space, turned by a table of 3 by 3. */
type Solid = readonly [number, number, number]
const spin = (degrees: number): readonly Solid[] => { const [c, s] = [Math.cos(radians(degrees)), Math.sin(radians(degrees))]; return [[c, 0, -s], [0, 1, 0], [s, 0, c]] }
const HOUSE: readonly Solid[] = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1.2, -1], [1, 1.2, -1], [1, 1.2, 1], [-1, 1.2, 1], [0, 2, -1.1], [0, 2, 1.1]]
const WALLS: readonly { corners: readonly number[]; tone: string }[] = [
  { corners: [0, 1, 5, 8, 4], tone: '#f0dcb4' }, { corners: [3, 2, 6, 9, 7], tone: '#f6e6c4' }, { corners: [1, 2, 6, 5], tone: '#dcbf8d' }, { corners: [0, 3, 7, 4], tone: '#dcbf8d' },
  { corners: [5, 6, 9, 8], tone: '#c4523f' }, { corners: [4, 7, 9, 8], tone: '#a83f2e' },
]
const spinAt = (time: number) => (time - at('use2')) * 34 + 20
const times = (m: readonly Solid[], p: Solid): Solid => m.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2]) as unknown as Solid
/** From space to the screen: far things get smaller. */
const flat = ([x, y, z]: Solid): Point => { const f = 5.4 / (5.4 + z); return [480 + x * 104 * f, 196 + (106 - y * 96) * f] }
function World({ time }: Part) {
  const m = spin(spinAt(time))
  const points = HOUSE.map((p) => times(m, p))
  const depth = (corners: readonly number[]) => corners.reduce((sum, c) => sum + points[c]![2], 0) / corners.length
  const lines = [-3, -2, -1, 0, 1, 2, 3]
  const on = ramp(time, at('use2') + 0.4)
  return (
    <>
      <rect width={960} height={368} fill="#8fcbe8" /><rect y={196} width={960} height={172} fill="#8cc48a" />
      <g stroke="#fff" strokeOpacity={0.5} strokeWidth={2.5}>
        {lines.map((n) => <g key={n}><path d={trace([flat(times(m, [n, 0, -3])), flat(times(m, [n, 0, 3]))])} /><path d={trace([flat(times(m, [-3, 0, n])), flat(times(m, [3, 0, n]))])} /></g>)}
      </g>
      {[[-2.8, -2.4], [2.9, -2.6], [2.7, 2.8], [-2.9, 2.6]].map(([x, z]) => ({ p: times(m, [x!, 0, z!]) })).sort((a, b) => b.p[2] - a.p[2]).map(({ p }, i) => p[2] > 0 && <Tree key={i} p={p} />)}
      {[...WALLS].sort((a, b) => depth(b.corners) - depth(a.corners)).map(({ corners, tone }, i) => <path key={i} d={trace(corners.map((c) => flat(points[c]!)), true)} fill={tone} stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />)}
      {[[-2.8, -2.4], [2.9, -2.6], [2.7, 2.8], [-2.9, 2.6]].map(([x, z]) => ({ p: times(m, [x!, 0, z!]) })).sort((a, b) => b.p[2] - a.p[2]).map(({ p }, i) => p[2] <= 0 && <Tree key={i} p={p} />)}
      {points.map((p, i) => { const [x, y] = flat(p); return <circle key={i} cx={x} cy={y} r={9} fill={i === 9 ? RED : BLUE} stroke="#fff" strokeWidth={3} opacity={on * (p[2] > 0.6 && i !== 9 ? 0.4 : 1)} /> })}
    </>
  )
}
function Tree({ p }: { p: Solid }) {
  const [x, y] = flat(p)
  const s = (5.4 / (5.4 + p[2])) * 0.72
  return <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx={26} ry={7} fill="#0d231e" opacity={0.18} /><path d="M0 0V-30" stroke="#7d4e29" strokeWidth={11} /><path d="M0-112L34-26H-34Z" fill="#4e9861" stroke="#2f6b43" strokeWidth={3} strokeLinejoin="round" /></g>
}
function Live({ time, w, lang }: Part) {
  // The numbers change in steps, so that they can be read.
  const m = spin(spinAt(at('use2') + Math.floor((time - at('use2')) * 3) / 3))
  const p = HOUSE[9]!
  const show = (n: number) => nice(n, lang, 1)
  return (
    <g>
      <Grid x={170} y={455} rows={m.map((row) => row.map(show))} cell={84} height={46} size={30} tone={(r, c) => (m[r]![c] === 0 || m[r]![c] === 1 ? undefined : color.cheese)} />
      <text x={322} y={467} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>×</text>
      <Grid x={394} y={455} rows={p.map((n) => [show(n)])} cell={78} height={46} size={30} />
      <text x={470} y={467} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
      <Grid x={556} y={455} rows={times(m, p).map((n) => [show(n)])} cell={96} height={46} size={30} ink={() => RED} />
      <g opacity={ramp(time, at('use2') + 3.4)}>
        <text x={794} y={462} fontSize={62} fontWeight={750} textAnchor="middle" fill={BLUE}>60</text>
        <Word x={794} y={506} text={w.times} size={27} room={270} anchor="middle" fill={BLUE} />
      </g>
    </g>
  )
}

/** Two large tables and what comes out. The numbers are made up, the sums are right. */
const SIZE = 12
const some = (r: number, c: number, k: number) => Math.round(Math.sin(r * 3.7 + c * 1.9 + k * 5.1 + r * c * 0.7) * 9)
const LEFT = Array.from({ length: SIZE }, (_, r) => Array.from({ length: SIZE }, (_, c) => some(r, c, 1)))
const OTHER = Array.from({ length: SIZE }, (_, r) => Array.from({ length: SIZE }, (_, c) => some(r, c, 2)))
const OUT = LEFT.map((row) => OTHER[0]!.map((_, c) => row.reduce((sum, n, k) => sum + n * OTHER[k]![c]!, 0)))
const CARD = 24
const filled = (time: number) => clamp((time - at('use3') - 1.6) / 3.8) * SIZE * SIZE
const heat = (n: number, max: number) => `color-mix(in srgb, ${n > 0 ? '#ff7a5c' : '#4f9fd4'} ${Math.round(clamp(Math.abs(n) / max) * 100)}%, #f7f3ea)`
function Model({ time }: Part) {
  const done = filled(time)
  const cell = 17
  const now = Math.min(SIZE * SIZE - 1, Math.floor(done))
  // The card fills a whole group of cells at once.
  const from = Math.floor(now / CARD) * CARD
  return (
    <>
      <rect width={960} height={368} fill="#1b2b27" />
      <path d={Array.from({ length: 16 }, (_, i) => `M${i * 64 + 20} 0V368`).join('')} stroke="#24382f" strokeWidth={3} />
      {[LEFT, OTHER, OUT].map((table, s) => {
        const [x, y] = [44 + s * 312, 22]
        return (
          <g key={s} transform={`translate(${x} ${y})`}>
            <rect x={-10} y={-10} width={SIZE * cell + 20} height={SIZE * cell + 20} rx={8} fill="#0f1a17" stroke="#5b7a70" strokeWidth={3} />
            {table.map((row, r) => row.map((n, c) => {
              const i = r * SIZE + c
              const seen = s < 2 || i < from + CARD * clamp((done - from) / CARD * 3)
              return seen && <rect key={i} x={c * cell + 1} y={r * cell + 1} width={cell - 2} height={cell - 2} rx={2.5} fill={heat(n, s === 2 ? 260 : 9)} />
            }))}
            {s === 0 && done < SIZE * SIZE && <rect x={-2} y={Math.floor(from / SIZE) * cell - 1} width={SIZE * cell + 4} height={cell * 2 + 2} rx={4} fill="none" stroke={color.cheese} strokeWidth={5} />}
          </g>
        )
      })}
      {['×', '='].map((sign, i) => <text key={sign} x={302 + i * 312} y={142} fontSize={50} fontWeight={750} textAnchor="middle" fill="#fff">{sign}</text>)}
      <g transform="translate(230 262)">
        <rect x={0} y={0} width={500} height={82} rx={10} fill="#39544b" stroke="#8fb0a5" strokeWidth={4} />
        <path d="M40 82V94H200V82" fill={GOLD} />
        {[92, 250, 408].map((x) => <g key={x} transform={`translate(${x} 41)`}><circle r={34} fill="#14211d" stroke="#8fb0a5" strokeWidth={3} /><g transform={`rotate(${(time * 500) % 360})`} stroke="#8fb0a5" strokeWidth={8} strokeLinecap="round">{[0, 60, 120].map((a) => <path key={a} d="M-24 0H24" transform={`rotate(${a})`} />)}</g><circle r={8} fill="#c9d7d2" /></g>)}
      </g>
    </>
  )
}
function Large({ time, w }: Part) {
  const done = filled(time)
  const row = Math.min(SIZE - 1, Math.floor(done / SIZE))
  return (
    <g>
      <Word x={36} y={434} text={w.gpu} size={30} room={250} weight={750} />
      <Tally x={320} y={406} total={CARD} done={done >= SIZE * SIZE ? CARD : ((done % CARD) / CARD) * 3 * CARD} size={18} gap={7} fill={GOLD} />
      <g opacity={ramp(time, at('use3') + 1.2)}>
        <text x={36} y={504} fontSize={31} fontWeight={700} fill={color.ink}>{`${LEFT[row]!.slice(0, 3).map((n, k) => `${n < 0 ? `(${n})` : n} × ${OTHER[k]![0]! < 0 ? `(${OTHER[k]![0]})` : OTHER[k]![0]}`).join(' + ')} + …`.replaceAll('-', '−')}</text>
        <text x={650} y={504} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
        <Node x={756} y={492} width={160} height={58} size={36} text={`${OUT[row]![0]}`.replace('-', '−')} fill={BLUE} ink="#fff" />
      </g>
    </g>
  )
}

/** With one more row and column, the table can also push. */
const PUSH: Point = [3, 1]
function Shift({ time }: Part) {
  const go = ease(clamp((time - at('shift') - 5.4) / 1.4))
  const first = turnBy(24 * Math.sin(clamp((time - at('shift') - 0.8) / 2.8) * Math.PI * 2))
  const u = 58
  const zero: Point = [250, 226]
  const place = ([x, y]: Point): Point => [zero[0] + x * u, zero[1] - y * u]
  const shape = SIGN.map((p) => { const [x, y] = apply(first, p); return place([x + PUSH[0] * go, y + PUSH[1] * go]) })
  const id = useId()
  return (
    <>
      <PlainWall tint="#d9d2f0" />
      <clipPath id={id}><rect x={60} y={12} width={840} height={344} rx={6} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={60} y={12} width={840} height={344} fill="#fffdf6" />
        <Axes x={zero[0]} y={zero[1]} unit={u} left={3} right={10.6} up={3} down={2} gridStroke="#dfe8e4" />
        <path d={trace(SIGN.map(place), true)} fill="none" stroke="#b98a5a" strokeWidth={4} strokeDasharray="8 7" />
        <path d={trace(shape, true)} fill={color.cheese} fillOpacity={0.85} stroke={RED} strokeWidth={7} strokeLinejoin="round" />
        {go > 0 && <Arrow from={zero} to={place(PUSH)} stroke={BLUE} width={9} grow={go} />}
      </g>
      <NumberDisc x={zero[0]} y={zero[1]} r={20} text="0" />
      <Padlock x={zero[0] - 54} y={zero[1] - 40} opacity={1 - ramp(time, at('shift') + 4.6)} />
    </>
  )
}
function Padlock({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  if (opacity <= 0) return null
  return <g transform={`translate(${x} ${y})`} opacity={opacity}><path d="M-12 0V-12A12 12 0 0 1 12-12V0" stroke={color.inkSoft} strokeWidth={7} fill="none" /><rect x={-20} y={-2} width={40} height={32} rx={6} fill={GOLD} stroke={color.ink} strokeWidth={3} /><circle cy={12} r={5} fill={color.ink} /></g>
}
function Three({ time, w }: Part) {
  const seen = (d: number) => ramp(time, at('shift') + d)
  return (
    <g>
      <Grid x={140} y={452} rows={[['a', 'b'], ['c', 'd']]} cell={66} height={60} size={36} tone={() => color.cheese} />
      <text x={238} y={465} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>×</text>
      <Grid x={296} y={452} rows={[[0], [0]]} cell={54} height={60} size={36} />
      <text x={352} y={465} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
      <Grid x={410} y={452} rows={[[0], [0]]} cell={54} height={60} size={36} ink={() => RED} opacity={seen(1.4)} />
      <Word x={466} y={461} text={w.zero} size={28} room={110} fill={RED} opacity={seen(2)} />
      <g opacity={seen(4.8)}>
        <Arrow from={[584, 452]} to={[644, 452]} width={6} />
        <Grid x={786} y={454} rows={[[1, 0, PUSH[0]], [0, 1, PUSH[1]], [0, 0, 1]]} cell={76} height={48} size={33} tone={(r, c) => (r < 2 && c < 2 ? color.cheese : '#bfe3f7')} />
      </g>
    </g>
  )
}
