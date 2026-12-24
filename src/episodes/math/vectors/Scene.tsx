import { percent, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { MapHouse, MapText } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Axes, BLUE, GOLD, nice, pair, RoundPizza, Word, type Point } from '../../../shop/GeometryParts'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

const add = (a: readonly number[], b: readonly number[]) => a.map((n, i) => n + b[i]!)
const dot = (a: readonly number[], b: readonly number[]) => a.reduce((sum, n, i) => sum + n * b[i]!, 0)
const long = (a: readonly number[]) => Math.sqrt(dot(a, a))
const alike = (a: readonly number[], b: readonly number[]) => dot(a, b) / (long(a) * long(b))

const RED = color.sauce
const FLIGHT: Point = [6, 1]
const WIND: Point = [-1, 1]
const REAL = add(FLIGHT, WIND) as unknown as Point
/** Aiming so that flight and wind together end at the house. */
const AIM: Point = [FLIGHT[0] - WIND[0], FLIGHT[1] - WIND[1]]
const UNIT = 100
const START: Point = [118, 296]
const spot = ([x, y]: Point): Point => [START[0] + x * UNIT, START[1] - y * UNIT]

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('taste') || time >= at('recap') ? <Fields {...part} />
        : time < at('use1') ? <Tastes {...part} />
        : time < at('use2') ? <Game {...part} />
        : time < at('use3') ? <Films {...part} />
        : time < at('many') ? <Meanings {...part} />
        : <Many {...part} />}
      <Plate x={150} y={46} size={33} text="Vector" opacity={show('name', 'use1')} />
      <Plate x={150} y={46} size={33} text="Vectors" opacity={show('recap')} />
      <Board>
        {time < at('arrows') ? <Goal {...part} />
          : time < at('add') ? <Two {...part} />
          : time < at('name') || time >= at('recap') ? <Sum {...part} />
          : time < at('taste') ? <Pair {...part} />
          : time < at('use1') ? <TasteSums {...part} />
          : time < at('use2') ? <Place {...part} />
          : time < at('use3') ? <Closest {...part} />
          : time < at('many') ? <Words {...part} />
          : <ManySums {...part} />}
      </Board>
      <Cut time={time} at={[at('taste'), at('use1'), at('use2'), at('use3'), at('many'), at('recap')]} />
    </>
  )
}

/** A drone from above, with a pizza box under it. */
function Drone({ x, y, time, turn = 0 }: { x: number; y: number; time: number; turn?: number }) {
  return (
    <g>
      <g transform={`translate(${x + 10} ${y + 22}) rotate(${turn})`} opacity={0.18} fill="#0d231e"><rect x={-26} y={-26} width={52} height={52} rx={5} />{[-1, 1].map((a) => [-1, 1].map((b) => <circle key={`${a}${b}`} cx={a * 38} cy={b * 38} r={20} />))}</g>
      <g transform={`translate(${x} ${y}) rotate(${turn})`}>
        <path d="M-38-38L38 38M38-38L-38 38" stroke={color.ink} strokeWidth={9} strokeLinecap="round" />
        <rect x={-25} y={-25} width={50} height={50} rx={5} fill="#f0dcb4" stroke="#b98a5a" strokeWidth={4} />
        <RoundPizza x={0} y={0} r={17} />
        {[-1, 1].map((a) => [-1, 1].map((b) => (
          <g key={`${a}${b}`} transform={`translate(${a * 38} ${b * 38})`}>
            <circle r={20} fill="#fff" fillOpacity={0.55} stroke={color.ink} strokeOpacity={0.5} strokeWidth={2.5} />
            <path d="M-18 0H18" stroke={color.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(time * 900 * a * b) % 360})`} />
          </g>
        )))}
        <path d="M26 0L40-8V8Z" fill={RED} />
      </g>
    </g>
  )
}

/** Fields and houses from above. The wind blows to the upper left. */
function Ground({ time, wind }: { time: number; wind: number }) {
  return (
    <g>
      <rect width={960} height={368} fill="#b5d9a4" />
      <path d="M0 0H250L190 120L0 160Z" fill="#cfe0a0" /><path d="M250 0H470L440 110L190 120Z" fill="#a6cf98" /><path d="M960 260L800 280L760 368H960Z" fill="#cfe0a0" /><path d="M250 368L330 250L560 270L590 368Z" fill="#c3dc9c" />
      <path d="M960 40Q850 60 860 140T960 220Z" fill="#a9d6e8" />
      <path d="M0 200Q300 190 420 368" stroke="#eadfc0" strokeWidth={16} fill="none" />
      {[[60, 40], [330, 50], [300, 100], [470, 330], [520, 300], [700, 330], [900, 320], [860, 20], [30, 250], [240, 330]].map(([x, y]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}><circle cx={4} cy={5} r={15} fill="#0d231e" opacity={0.14} /><circle r={15} fill="#5fa86f" /><circle cx={-4} cy={-4} r={7} fill="#7cc08a" /></g>)}
      <g stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={wind}>
        {Array.from({ length: 16 }, (_, i) => {
          const go = (time * 0.42 + i * 0.37) % 1
          const [x, y] = [90 + ((i * 263) % 860) + 60 - go * 120, 60 + ((i * 149) % 300) + 60 - go * 120]
          return <path key={i} d={`M${x} ${y}q-14-2-20-20t-20-20`} opacity={Math.sin(go * Math.PI) * 0.85} />
        })}
      </g>
    </g>
  )
}

function Fields({ time, w, lang }: Part) {
  const recap = time >= at('recap')
  const intro = time < at('arrows')
  const aim = time >= at('aim') && time < at('name')
  const named = time >= at('name') && !recap
  const own: Point = aim ? AIM : FLIGHT
  const from = recap ? at('recap') : aim ? at('aim') : at('add')
  const tail = recap || aim ? 1 : ease(clamp((time - at('add') - 0.8) / 1.4))
  const real = recap ? ramp(time, from + 2.2, 1.2) : aim ? ramp(time, from + 2, 0.8) : time < at('add') ? 0 : ramp(time, from + 3.2, 1.2)
  const end = add(own, WIND) as unknown as Point
  const go = time < at('wind') ? ease(clamp((time - at('open') - 0.6) / 4.4)) : intro ? 1 : aim ? ease(clamp((time - at('aim') - 2.6) / 3)) : recap ? ease(clamp((time - at('recap') - 3) / 2.4)) : 0
  const [dx, dy] = spot([end[0] * go, end[1] * go])
  const [a, b] = [spot(own), spot(REAL)]
  const flightGrow = recap ? ramp(time, from + 0.2, 0.8) : aim ? ramp(time, from + 0.2, 0.9) : time < at('add') ? ramp(time, at('arrows') + 0.6, 1) : 1
  const windGrow = recap ? ramp(time, from + 1.2, 0.8) : aim ? ramp(time, from + 1.2, 0.7) : time < at('add') ? ramp(time, at('arrows') + 2.2, 0.8) : 1
  const windFrom: Point = [mix(START[0], a[0], tail), mix(START[1], a[1], tail)]
  const windTo: Point = [windFrom[0] + WIND[0] * UNIT, windFrom[1] - WIND[1] * UNIT]
  const label = (p: Point, q: Point, side = 0): Point => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + side]
  const goal = spot(FLIGHT)
  const missed = !aim
  return (
    <>
      <Ground time={time} wind={time < at('wind') ? 0.35 : named ? 0 : intro ? 1 : 0.4} />
      <circle cx={START[0]} cy={START[1]} r={32} fill="#fffdf6" stroke={color.ink} strokeWidth={5} /><MapHouse x={START[0] - 74} y={START[1] + 38} size={0.85} />
      <MapHouse x={goal[0] + 84} y={goal[1] - 14} letter=" " roof={RED} size={1.15} glow={aim && go === 1 ? 1 : 0} />
      <MapHouse x={b[0] + 88} y={b[1] - 36} letter=" " roof={BLUE} size={1} />
      {intro && <path d={`M${START[0]} ${START[1]}L${goal[0]} ${goal[1]}`} stroke={color.ink} strokeOpacity={0.55} strokeWidth={5} strokeDasharray="12 12" />}
      {intro && go > 0 && <path d={`M${START[0]} ${START[1]}L${dx} ${dy}`} stroke="#fff" strokeWidth={6} strokeDasharray="4 10" strokeLinecap="round" />}
      {intro && time >= at('wind') && [1, 2, 3, 4].map((i) => {
        const p = spot([(REAL[0] * i) / 5, (REAL[1] * i) / 5])
        return <Arrow key={i} from={[p[0] + 34, p[1] + 34]} to={[p[0] - 24, p[1] - 24]} stroke={GOLD} width={8} grow={ramp(time, at('wind') + 0.5 + i * 0.35)} />
      })}
      {!intro && (
        <g>
          {named && (
            <g>
              {Array.from({ length: FLIGHT[0] }, (_, i) => <path key={i} d={`M${spot([i + 0.04, 0])[0]} ${START[1]}H${spot([i + 0.96, 0])[0]}`} stroke={RED} strokeWidth={10} opacity={ramp(time, at('name') + 2.6 + i * 0.2)} />)}
              <path d={`M${a[0]} ${START[1]}V${a[1]}`} stroke={BLUE} strokeWidth={10} opacity={ramp(time, at('name') + 4)} />
              <MapText x={START[0] + 300} y={START[1] + 26} text={`${FLIGHT[0]} ${w.right}`} size={26} fill={RED} opacity={ramp(time, at('name') + 2.8)} />
              <MapText x={a[0] - 58} y={START[1] - 40} text={`${FLIGHT[1]} ${w.up}`} size={26} fill={BLUE} opacity={ramp(time, at('name') + 4)} />
            </g>
          )}
          <Arrow from={START} to={a} stroke={color.ink} width={10} grow={flightGrow} />
          {!named && <Arrow from={windFrom} to={windTo} stroke={GOLD} width={10} grow={windGrow} />}
          {!named && real > 0 && <Arrow from={START} to={spot(end)} stroke={color.leaf} width={12} grow={real} />}
          <MapText x={label(START, a)[0]} y={label(START, a)[1] + (aim ? 26 : named ? -8 : 20)} text={named ? nice(long(own), lang) : w.flight} size={25} opacity={flightGrow} />
          {!named && <MapText x={label(windFrom, windTo)[0] + (tail < 0.5 ? 40 : aim || recap ? 58 : -62)} y={label(windFrom, windTo)[1] + (tail < 0.5 ? -14 : 14)} text={w.wind} size={25} fill="#9c6606" opacity={windGrow} />}
          {!named && <MapText x={label(START, spot(end))[0] - 20} y={label(START, spot(end))[1] - 24} text={w.real} size={25} fill={color.leaf} opacity={real} />}
        </g>
      )}
      {(intro || aim || recap) && <Drone x={dx} y={dy} time={time} turn={(-Math.atan2(own[1], own[0]) * 180) / Math.PI} />}
      <Mark x={goal[0] + 134} y={goal[1] - 52} ok={!missed} r={24} opacity={aim ? (go === 1 ? 1 : 0) : intro ? ramp(time, at('open') + 5) : 0} />
    </>
  )
}

function Goal({ time, w }: Part) {
  const seen = (d: number) => ramp(time, at('wind') + d)
  if (time < at('wind')) {
    return (
      <g>
        <Word x={60} y={466} text={w.goal} size={34} room={180} />
        <MapHouse x={320} y={460} letter=" " roof={RED} size={1.4} />
        <text x={470} y={476} fontSize={56} fontWeight={750} textAnchor="middle" fill={RED} opacity={ramp(time, at('open') + 4.6)}>≠</text>
        <g opacity={ramp(time, at('open') + 4.6)}><MapHouse x={620} y={460} letter=" " roof={BLUE} size={1.4} /><Mark x={746} y={454} ok={false} r={28} /></g>
      </g>
    )
  }
  return (
    <g>
      <Node x={180} y={454} width={230} height={84} size={34} text={w.flight} fill={color.ink} ink="#fff" />
      <text x={334} y={470} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
      <Node x={480} y={454} width={220} height={84} size={34} text={w.wind} fill={color.cheese} stroke={GOLD} opacity={seen(0.6)} />
      <text x={634} y={470} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(3)}>=</text>
      <Node x={760} y={454} width={170} height={84} size={54} text="?" fill="#d6ebe0" stroke={color.leaf} opacity={seen(3)} />
    </g>
  )
}

/** How long the two arrows are. */
function Two({ time, w, lang }: Part) {
  const unit = 72
  return (
    <g>
      {[[w.flight, FLIGHT, color.ink, 0.8], [w.wind, WIND, GOLD, 2.4]].map(([text, v, stroke, d], i) => {
        const size = long(v as Point)
        const grow = ramp(time, at('arrows') + Number(d), 1)
        return (
          <g key={i} opacity={clamp(grow * 3)}>
            <Word x={36} y={428 + i * 76} text={String(text)} size={30} room={170} />
            <Arrow from={[230, 418 + i * 76]} to={[230 + size * unit, 418 + i * 76]} stroke={String(stroke)} width={11} grow={grow} />
            <text x={260 + size * unit} y={430 + i * 76} fontSize={36} fontWeight={750} fill={String(stroke)} opacity={clamp(grow * 3 - 2)}>{nice(size, lang)}</text>
          </g>
        )
      })}
    </g>
  )
}

/** The numbers of two arrows are added, place by place. */
function Sum({ time, w, lang }: Part) {
  const aim = time >= at('aim') && time < at('name')
  const recap = time >= at('recap')
  const from = recap ? at('recap') : aim ? at('aim') : at('add')
  const own = aim ? AIM : FLIGHT
  const end = add(own, WIND)
  const seen = (d: number) => ramp(time, from + d)
  const columns = [[w.flight, own, color.ink, 330, 0.2], [w.wind, WIND, '#9c6606', 540, 1.2], [w.real, end, color.leaf, 770, recap ? 2.2 : aim ? 2 : 3.6]] as const
  return (
    <g>
      {[w.right, w.up].map((text, i) => <Word key={i} x={40} y={464 + i * 54} text={text} size={28} room={150} fill={i ? BLUE : RED} />)}
      {columns.map(([text, v, fill, x, d], i) => (
        <g key={i} opacity={seen(d)}>
          <Word x={x} y={412} text={text} size={27} room={200} anchor="middle" fill={fill} />
          <rect x={x - 66} y={426} width={132} height={106} rx={9} fill={i === 2 ? '#d6ebe0' : color.track} />
          {v.map((n, k) => <text key={k} x={x} y={467 + k * 52} fontSize={40} fontWeight={750} textAnchor="middle" fill={fill}>{nice(n, lang)}</text>)}
        </g>
      ))}
      <text x={435} y={494} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(columns[1][4])}>+</text>
      <text x={652} y={494} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(columns[2][4])}>=</text>
      <Mark x={880} y={478} ok r={24} opacity={aim ? seen(4.8) : 0} />
    </g>
  )
}

function Bracket({ x, y, text, width = 170, fill = color.ink }: { x: number; y: number; text: string; width?: number; fill?: string }) {
  return (
    <g>
      <path d={`M${x - width / 2 + 16} ${y - 40}h-16v80h16M${x + width / 2 - 16} ${y - 40}h16v80h-16`} stroke={fill} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <Word x={x} y={y + 16} text={text} size={48} room={width - 24} anchor="middle" weight={750} fill={fill} />
    </g>
  )
}
function Pair({ time }: Part) {
  const seen = (d: number) => ramp(time, at('name') + d)
  return (
    <g>
      <Arrow from={[90, 488]} to={[340, 446]} width={12} />
      <Arrow from={[410, 456]} to={[500, 456]} width={6} opacity={seen(2)} />
      <g opacity={seen(2.4)}><Bracket x={690} y={456} width={210} text={FLIGHT.join(', ')} /></g>
    </g>
  )
}

/** Pizzas as arrows: how sweet and how spicy. */
const TASTES = [{ v: [8, 2], order: 0, tone: RED }, { v: [4, 1], order: 1, tone: color.leaf }, { v: [1, 6], order: 2, tone: BLUE }] as const
const TASTE0: Point = [350, 318]
function Tastes({ time, w }: Part) {
  const u = 40
  const seen = (d: number) => ramp(time, at('taste') + d)
  const place = ([x, y]: readonly [number, number]): Point => [TASTE0[0] + x * u, TASTE0[1] - y * u]
  return (
    <>
      <PlainWall tint="#f1e0b8" />
      <rect x={278} y={14} width={520} height={340} rx={6} fill="#fffdf6" />
      <Axes x={TASTE0[0]} y={TASTE0[1]} unit={u} right={9} up={6} gridStroke="#e4ebe8" />
      <Word x={TASTE0[0] + 9 * u} y={TASTE0[1] + 28} text={w.sweet} size={26} room={200} anchor="end" weight={750} />
      <Word x={TASTE0[0] + 90} y={48} text={w.spicy} size={26} room={200} weight={750} />
      {TASTES.map(({ v, order, tone }, i) => {
        const grow = seen(0.8 + i * 1.3)
        const [x, y] = place(v)
        const size = Math.hypot(x - TASTE0[0], y - TASTE0[1])
        const far = 1 + 34 / size
        return (
          <g key={i} opacity={clamp(grow * 3)}>
            <Arrow from={i === 1 ? [TASTE0[0], TASTE0[1]] : TASTE0} to={[x, y]} stroke={tone} width={i ? 11 : 9} grow={grow} />
            <RoundPizza x={i === 1 ? x - 6 : TASTE0[0] + (x - TASTE0[0]) * far} y={i === 1 ? y - 40 : TASTE0[1] + (y - TASTE0[1]) * far} r={27} order={order} />
            <text x={i === 1 ? x + 30 : i === 0 ? x - 30 : x + 30} y={i === 1 ? y - 32 : i === 0 ? y - 44 : y + 14} fontSize={27} fontWeight={750} fill={tone}>{`(${v.join(', ')})`}</text>
          </g>
        )
      })}
    </>
  )
}
/** One is the same direction, zero is a right angle. */
function Likeness({ x, y, value, text, width = 250, lang, opacity = 1, best = false }: { x: number; y: number; value: number; text: string; width?: number; lang: Lang; opacity?: number; best?: boolean }) {
  return (
    <g opacity={opacity}>
      <rect x={x} y={y} width={width} height={28} rx={14} fill={color.track} />
      <rect x={x} y={y} width={Math.max(0, value) * width} height={28} rx={14} fill={best ? color.leaf : color.muted} />
      <text x={x + width + 18} y={y + 25} fontSize={34} fontWeight={750} fill={best ? color.leaf : color.ink}>{percent(Math.round(value * 100), lang)}</text>
      {text && <Word x={x} y={y - 12} text={text} size={25} room={width} />}
    </g>
  )
}
function TasteSums({ time, w, lang }: Part) {
  return (
    <g>
      <Word x={36} y={466} text={w.alike} size={31} room={130} />
      {[1, 2].map((i) => (
        <g key={i} opacity={ramp(time, at('taste') + (i === 1 ? 3 : 4.6))}>
          <RoundPizza x={230} y={418 + (i - 1) * 76} r={29} order={TASTES[0].order} />
          <text x={280} y={430 + (i - 1) * 76} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>↔</text>
          <RoundPizza x={330} y={418 + (i - 1) * 76} r={29} order={TASTES[i]!.order} />
          <Likeness x={390} y={404 + (i - 1) * 76} width={380} value={alike(TASTES[0].v, TASTES[i]!.v)} text="" lang={lang} best={i === 1} />
        </g>
      ))}
    </g>
  )
}

/** The place of the ball in the game, picture by picture. */
const FIRST: Point = [1, 0]
const PUSH: Point = [2, 1]
const frame = (time: number) => Math.floor(clamp((time - at('use1') - 1.6) / 1.2, 0, 3))
function Game({ time }: Part) {
  const n = frame(time)
  const u = 72
  const place = ([x, y]: Point): Point => [70 + x * u, 310 - y * u]
  const spots = Array.from({ length: n + 1 }, (_, i): Point => place([FIRST[0] + PUSH[0] * i, FIRST[1] + PUSH[1] * i]))
  const [x, y] = spots.at(-1)!
  const to = place([FIRST[0] + PUSH[0] * (n + 1), FIRST[1] + PUSH[1] * (n + 1)])
  return (
    <>
      <rect width={960} height={368} fill="#25324f" />
      {[...Array(26)].map((_, i) => <circle key={i} cx={(i * 211) % 950} cy={(i * 97) % 300} r={2 + (i % 3)} fill="#fff" opacity={0.5} />)}
      <circle cx={840} cy={300} r={120} fill="#3d5179" />
      <circle cx={800} cy={260} r={16} fill="#33456b" /><circle cx={870} cy={310} r={26} fill="#33456b" />
      <path d={Array.from({ length: 12 }, (_, i) => `M${70 + i * u} 0V368`).join('') + [1, 2, 3].map((i) => `M0 ${310 - i * u}H960`).join('')} stroke="#fff" strokeOpacity={0.12} strokeWidth={2} />
      <path d={`M70 0V368M0 310H960`} stroke="#fff" strokeOpacity={0.5} strokeWidth={4} />
      {spots.slice(0, -1).map(([sx, sy], i) => <g key={i} opacity={0.4}><Rocket x={sx} y={sy} /></g>)}
      <Arrow from={[x, y]} to={to} stroke={color.cheese} width={10} grow={ramp(time, at('use1') + 0.6)} />
      <Rocket x={x} y={y} flame={0.7 + Math.sin(time * 20) * 0.3} />
    </>
  )
}
function Rocket({ x, y, flame = 0 }: { x: number; y: number; flame?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${(-Math.atan2(PUSH[1], PUSH[0]) * 180) / Math.PI})`}>
      {flame > 0 && <path d={`M-36-9L${-46 - flame * 22} 0L-36 9Z`} fill="#ff9d3c" />}
      <path d="M-30-14L-46-28H-26ZM-30 14L-46 28H-26Z" fill={RED} />
      <path d="M-36-16H12Q38-10 46 0Q38 10 12 16H-36Z" fill="#f4f8f7" stroke={color.ink} strokeWidth={3} />
      <circle cx={8} r={8} fill="#57a9dc" stroke={color.ink} strokeWidth={3} />
    </g>
  )
}
function Place({ time, w }: Part) {
  const n = frame(time)
  const now = [FIRST[0] + PUSH[0] * n, FIRST[1] + PUSH[1] * n]
  const boxes = [[w.place, now, color.track, 170], [w.speed, PUSH, color.cheese, 480], [w.place, add(now, PUSH), '#d6ebe0', 790]] as const
  return (
    <g>
      {boxes.map(([text, v, fill, x], i) => (
        <g key={i} opacity={i === 2 ? ramp(time, at('use1') + 1.1) : 1}>
          <Word x={x} y={416} text={text} size={28} room={220} anchor="middle" />
          <Node x={x} y={476} width={226} height={82} size={44} text={pair(v[0]!, v[1]!)} fill={fill} />
        </g>
      ))}
      <text x={325} y={492} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
      <text x={635} y={492} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
    </g>
  )
}

/** You and three films: how much action, how funny. */
const YOU: Point = [6, 3]
const FILMS = [{ v: [3, 6], tone: BLUE }, { v: [8, 2], tone: color.leaf }, { v: [1, 4], tone: '#7a5ba6' }] as const
const best = FILMS.reduce((top, { v }, i) => (alike(YOU, v) > alike(YOU, FILMS[top]!.v) ? i : top), 0)
function Films({ time, w }: Part) {
  const u = 44
  const zero: Point = [448, 316]
  const seen = (d: number) => ramp(time, at('use2') + d)
  const place = ([x, y]: readonly [number, number]): Point => [zero[0] + x * u, zero[1] - y * u]
  const picked = seen(5)
  return (
    <>
      <PlainWall tint="#cfd6f2" />
      <rect x={28} y={16} width={336} height={318} rx={14} fill="#22312d" />
      <rect x={42} y={30} width={308} height={290} rx={6} fill="#121c2b" />
      <Word x={196} y={64} text={w.like} size={26} room={280} anchor="middle" fill="#fff" weight={750} />
      {FILMS.map(({ tone }, i) => {
        const on = i === best ? picked : 0
        return (
          <g key={i} transform={`translate(${58 + i * 96} 92)`}>
            {on > 0 && <rect x={-7} y={-7} width={98} height={194} rx={10} fill={color.cheese} opacity={on} />}
            <rect width={84} height={132} rx={6} fill={tone} />
            {i === 0 && <g fill="#fff"><circle cx={42} cy={58} r={24} /><path d="M30 62Q42 78 54 62" stroke={tone} strokeWidth={5} fill="none" strokeLinecap="round" /><circle cx={34} cy={52} r={4} fill={tone} /><circle cx={50} cy={52} r={4} fill={tone} /></g>}
            {i === 1 && <path d="M46 22L22 66H38L32 104L62 54H45Z" fill="#fff" />}
            {i === 2 && <path d="M42 90Q14 66 14 48A14 14 0 0 1 42 42A14 14 0 0 1 70 48Q70 66 42 90Z" fill="#fff" />}
            <text x={42} y={168} fontSize={26} fontWeight={750} textAnchor="middle" fill={on ? color.ink : '#fff'}>{'ABC'[i]}</text>
          </g>
        )
      })}
      <rect x={392} y={16} width={536} height={330} rx={6} fill="#fffdf6" />
      <Axes x={zero[0]} y={zero[1]} unit={u} right={9.6} up={6} gridStroke="#e4ebe8" />
      <Word x={zero[0] + 9.6 * u} y={zero[1] + 25} text={w.action} size={24} room={220} anchor="end" weight={750} />
      <Word x={zero[0] + 20} y={42} text={w.funny} size={24} room={220} weight={750} />
      {FILMS.map(({ v, tone }, i) => {
        const [x, y] = place(v)
        return (
          <g key={i} opacity={seen(1.8 + i * 0.5)}>
            <Arrow from={zero} to={[x, y]} stroke={tone} width={9} grow={seen(1.8 + i * 0.5)} />
            <g transform={`translate(${x + (i === 2 ? -4 : 20)} ${y - (i === 2 ? 24 : 12)})`}><rect x={-15} y={-18} width={30} height={34} rx={5} fill={tone} /><text y={8} fontSize={24} fontWeight={750} textAnchor="middle" fill="#fff">{'ABC'[i]}</text></g>
          </g>
        )
      })}
      <Arrow from={zero} to={place(YOU)} stroke={RED} width={12} grow={seen(0.6)} />
      <MapText x={place(YOU)[0] - 4} y={place(YOU)[1] - 18} text={w.you} size={25} fill={RED} opacity={seen(0.9)} />
    </>
  )
}
function Closest({ time, w, lang }: Part) {
  return (
    <g>
      {FILMS.map(({ v, tone }, i) => (
        <g key={i} opacity={ramp(time, at('use2') + 3 + i * 0.6)}>
          <Node x={62 + i * 312} y={454} width={48} height={58} size={32} text={'ABC'[i]!} fill={tone} ink="#fff" />
          <Likeness x={98 + i * 312} y={452} width={118} value={alike(YOU, v)} text={w.alike} lang={lang} best={i === best} />
        </g>
      ))}
    </g>
  )
}

/** Made-up numbers for three words. Dog and puppy get nearly the same ones, the oven gets its own. */
const wavy = (i: number, k: number) => {
  const n = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return (n - Math.floor(n)) * 1.7 - 0.85
}
const COUNT = 300
const exact = (n: number) => Math.round(n * 100) / 100
const DOG = Array.from({ length: COUNT }, (_, i) => exact(wavy(i, 1)))
const PUPPY = DOG.map((n, i) => exact(n * 0.92 + wavy(i, 2) * 0.32))
const OVEN = Array.from({ length: COUNT }, (_, i) => exact(wavy(i, 3) * 0.95 + DOG[i]! * 0.12))
const tint = (n: number) => `color-mix(in srgb, ${n > 0 ? '#d8412f' : '#2f6f94'} ${Math.round(clamp(Math.abs(n)) * 100)}%, #fffaf0)`

function Dog({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M34-30Q56-40 52-60" stroke="#a8703f" strokeWidth={10} strokeLinecap="round" fill="none" />
      <path d="M-30-46H28Q42-44 42-28V0H28V-18H-16V0H-30Z" fill="#c58a50" />
      <path d="M-52-84H-14Q-6-84-6-74V-44H-34Q-60-44-60-58Q-60-66-52-68Z" fill="#c58a50" />
      <path d="M-24-88Q-2-92-2-58Q-14-52-22-62Z" fill="#7d4e29" />
      <circle cx={-36} cy={-70} r={4} fill={color.ink} /><ellipse cx={-58} cy={-62} rx={6} ry={5} fill={color.ink} />
      <path d="M-28-44H-8V-36H-28Z" fill={RED} />
    </g>
  )
}
function Meanings({ time, w }: Part) {
  const rows = [[w.dog, DOG, RED], [w.puppy, PUPPY, GOLD], [w.oven, OVEN, BLUE]] as const
  const seen = (d: number) => ramp(time, at('use3') + d)
  const zero: Point = [716, 300]
  // The angle between two arrows comes from how alike they are.
  const angles = [24, 24 + (Math.acos(alike(DOG, PUPPY)) * 180) / Math.PI, 24 + (Math.acos(alike(DOG, OVEN)) * 180) / Math.PI]
  return (
    <>
      <PlainWall tint="#d6ead0" />
      {rows.map(([text, v], r) => {
        const y = 18 + r * 110
        return (
          <g key={r} opacity={seen(r * 0.5)}>
            <rect x={24} y={y} width={620} height={102} rx={10} fill="#fffdf6" />
            {r === 2
              ? <g transform={`translate(88 ${y + 48})`}><path d="M-38 36V-4Q-38-36 0-36T38-4V36Z" fill="#c4523f" /><path d="M-22 36V4Q-22-16 0-16T22 4V36Z" fill="#2b1613" /><path d="M-12 36Q-16 18 0 4Q16 18 12 36Z" fill="#ff9d3c" /></g>
              : <Dog x={92} y={y + (r ? 78 : 90)} size={r ? 0.62 : 0.88} />}
            <Word x={156} y={y + 38} text={text} size={27} room={320} weight={750} />
            {v.slice(0, 26).map((n, i) => <rect key={i} x={156 + i * 17} y={y + 52} width={15} height={34} rx={2} fill={tint(n)} opacity={clamp((time - at('use3') - 1 - r * 0.5 - i * 0.05) / 0.2)} />)}
            <text x={612} y={y + 74} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(2.4)}>…</text>
          </g>
        )
      })}
      <rect x={664} y={18} width={276} height={322} rx={10} fill="#fffdf6" />
      {rows.map(([text, , tone], r) => {
        const a = (angles[r]! * Math.PI) / 180
        const size = r === 2 ? 190 : r ? 176 : 196
        const tip: Point = [zero[0] + Math.cos(a) * size, zero[1] - Math.sin(a) * size]
        const place: Point = [[tip[0] - 26, tip[1] + 44], [tip[0] - 6, tip[1] - 28], [tip[0] + 30, tip[1] - 26]][r] as unknown as Point
        return <g key={r} opacity={seen(3 + r * 0.5)}><Arrow from={zero} to={tip} stroke={tone} width={11} grow={seen(3 + r * 0.5)} /><Word x={place[0]} y={place[1]} text={text} size={25} room={r === 2 ? 130 : 120} anchor="middle" fill={r === 1 ? '#9c6606' : tone} weight={750} /></g>
      })}
      <circle cx={zero[0]} cy={zero[1]} r={8} fill={color.ink} />
    </>
  )
}
function Words({ time, w, lang }: Part) {
  return (
    <g>
      {[[PUPPY, w.puppy], [OVEN, w.oven]].map(([v, text], i) => (
        <g key={i} opacity={ramp(time, at('use3') + 4 + i * 0.9)}>
          <Likeness x={60 + i * 460} y={464} width={290} value={alike(DOG, v as number[])} text={`${w.dog} ↔ ${String(text)}`} lang={lang} best={i === 0} />
        </g>
      ))}
      {time < at('use3') + 4.2 && (
        <g opacity={1 - ramp(time, at('use3') + 3.6)}>
          {DOG.slice(0, 7).map((n, i) => <Node key={i} x={86 + i * 118} y={456} width={106} height={70} size={32} text={nice(n, lang, 2)} fill={color.track} opacity={ramp(time, at('use3') + 0.8 + i * 0.25)} />)}
          <text x={914} y={466} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>…</text>
        </g>
      )}
    </g>
  )
}

/** All 300 numbers of two arrows, and what comes out when they are added. */
const TOTAL = add(DOG, OVEN)
function Many({ time, w }: Part) {
  const go = clamp((time - at('many') - 2.6) / 2.6) * COUNT
  const [columns, cell] = [20, 13]
  return (
    <>
      <PlainWall tint="#d9d2f0" />
      {[DOG, OVEN, TOTAL].map((v, s) => {
        const x = 26 + s * 324
        return (
          <g key={s}>
            <rect x={x} y={64} width={columns * cell + 20} height={15 * cell + 20} rx={8} fill="#fffdf6" />
            {v.map((n, i) => {
              const seen = s === 2 ? (i < go ? 1 : 0) : clamp((time - at('many') + 0.2 - (i % columns) * 0.03) / 0.3)
              return seen > 0 && <rect key={i} x={x + 10 + (i % columns) * cell} y={74 + Math.floor(i / columns) * cell} width={cell - 1.5} height={cell - 1.5} rx={2} fill={tint(s === 2 ? n / 1.6 : n)} opacity={seen} />
            })}
            <Plate x={x + 140} y={36} size={24} text={`${COUNT} ${w.numbers}`} opacity={s === 2 ? ramp(time, at('many') + 5) : 1} />
          </g>
        )
      })}
      {['+', '='].map((sign, i) => <text key={sign} x={328 + i * 324} y={190} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink}>{sign}</text>)}
    </>
  )
}
function ManySums({ time, lang }: Part) {
  const n = Math.min(COUNT - 1, Math.floor(clamp((time - at('many') - 2.6) / 2.6) * COUNT))
  return (
    <g>
      <g opacity={ramp(time, at('many') + 0.6)}>
        <Arrow from={[70, 510]} to={[190, 410]} width={9} />
        <text x={226} y={476} fontSize={54} fontWeight={750} textAnchor="middle" fill={color.ink}>?</text>
        <Mark x={286} y={456} ok={false} r={25} />
      </g>
      <g opacity={ramp(time, at('many') + 2.6)}>
        <text x={596} y={446} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>{`${nice(DOG[n]!, lang, 2)} + ${nice(OVEN[n]!, lang, 2).replace(/^−(.*)$/, '(−$1)')} = ${nice(DOG[n]! + OVEN[n]!, lang, 2)}`}</text>
        <Word x={596} y={508} text={`${n + 1} / ${COUNT}`} size={32} room={260} anchor="middle" fill={color.inkSoft} />
        <Mark x={892} y={456} ok r={25} opacity={ramp(time, at('many') + 5.2)} />
      </g>
    </g>
  )
}
