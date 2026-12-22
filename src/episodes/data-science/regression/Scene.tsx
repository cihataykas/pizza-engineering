import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, follow, type Keyframe, mix, ramp } from '../../../engine/timeline'
import { Telephone } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { type ChartArea, ChartAxes, ChartDot, ChartLine, ChartMiss, chartX, chartY, Easel } from '../../../shop/Charts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { best, evenings, flat, type Line, misses, read, SEATS, squared, steep, TOMORROW } from './line'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const GUESS = Math.round(read(best, TOMORROW))
const FAR = 100
const near: ChartArea = { x: 66, y: 50, width: 486, height: 188, maxX: 35, maxY: 80 }
const BLUE = '#3f6fa8'
/** What we read from the line. */
const READ = color.ink

/** The line that is being tried at this moment. It swings from one try to the next. */
const tries = [flat, steep, best] as const
const swing = (moments: readonly [number, number, number], time: number): Line => {
  const [a, b, c] = moments
  const one = (key: keyof Line) => {
    const frames: Keyframe[] = [[a, flat[key]], [b, flat[key]], [b + 0.8, steep[key]], [c, steep[key]], [c + 0.8, best[key]]]
    return follow(frames, time, ease)
  }
  return { start: one('start'), slope: one('slope') }
}
const DRAWING = [at('line') + 2.4, at('line') + 3.8, at('line') + 5.2] as const
const JUDGING = [at('best'), at('best') + 3, at('best') + 5.6] as const
const lineAt = (time: number) => (time < at('misses') ? swing(DRAWING, time) : time >= at('best') && time < at('read') ? swing(JUDGING, time) : best)
const tryAt = (time: number) => (time >= JUDGING[2] ? 2 : time >= JUDGING[1] ? 1 : 0)

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('dough') ? <Bookings {...part} />
        : time < at('dots') ? <TwoMistakes {...part} />
        : time >= at('computer') && time < at('far') ? <Screen {...part} />
        : <Chart {...part} />}
      <Plate x={160} y={56} size={33} text="Regression" opacity={show('name', 'computer') + show('recap')} />
      <Board>
        {time < at('dough') ? <Question {...part} />
          : time < at('dots') ? <Mistakes {...part} />
          : time < at('misses') ? <Table {...part} />
          : time < at('best') ? <Misses {...part} />
          : time < at('read') ? <Squares {...part} />
          : time < at('name') ? <Answer {...part} />
          : time < at('computer') || time >= at('recap') ? <Steps {...part} />
          : time < at('far') ? <Clues {...part} />
          : time < at('curve') ? <Seats {...part} />
          : <Shapes {...part} />}
      </Board>
      <Cut time={time} at={[at('dough'), at('dots'), at('computer'), at('far'), at('curve'), at('recap')]} />
    </>
  )
}

function DoughBall({ x, y, r = 15 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={r * 0.25} rx={r} ry={r * 0.9} fill="#c99a5c" />
      <circle r={r * 0.97} fill={color.dough} />
      <path d={`M${-r * 0.45} ${-r * 0.4}Q${-r * 0.1} ${-r * 0.75} ${r * 0.3} ${-r * 0.55}`} stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** The book for tomorrow fills up while the telephone rings. */
function Bookings({ time, w }: Part) {
  const start = at('open')
  const count = Math.round(clamp((time - start - 0.4) / 2.6) * TOMORROW)
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <Cook x={744} time={time} pose="standing" look={-0.6} mood={0.2} />
      <Bench x={250} width={660} />
      <Paper x={300} y={36} width={330} height={212}>
        <rect width={330} height={42} rx={4} fill={color.sauce} />
        <text x={165} y={30} fontSize={26} fontWeight={700} textAnchor="middle" fill="#fff">{w.tomorrow}</text>
        {Array.from({ length: TOMORROW }, (_, i) => {
          const [x, y] = [18 + (i % 6) * 50, 56 + Math.floor(i / 6) * 38]
          return (
            <g key={i}>
              <rect x={x} y={y} width={43} height={30} rx={5} fill={i < count ? color.cheese : color.track} />
              {i < count && <path d={`M${x + 12} ${y + 15}l7 7l12-14`} stroke={color.counter} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
            </g>
          )
        })}
        <text x={274} y={197} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{count}</text>
      </Paper>
      <Telephone x={860} y={254} time={time} ring={count < TOMORROW ? 1 : 0} />
      <Person x={150} y={364} look={OWNER} time={time} mood={0.7} arms="point" />
      <Bubble x={150} y={146} text={w.howMany} opacity={ramp(time, start + 3)} />
    </g>
  )
}

function Question({ time, w }: Part) {
  const start = at('open')
  return (
    <g>
      <Node x={222} y={452} width={350} height={84} size={34} text={`${TOMORROW} ${w.bookings}`} fill={color.cheese} opacity={ramp(time, start + 1)} />
      <Arrow from={[414, 452]} to={[530, 452]} grow={ramp(time, start + 3)} width={7} />
      <Node x={730} y={452} width={350} height={84} size={34} text={`? ${w.pizzas}`} dashed stroke={color.muted} fill="#fff" opacity={ramp(time, start + 3.4)} />
    </g>
  )
}

function TwoMistakes({ time, w }: Part) {
  const start = at('dough')
  const heap = [6, 5, 4, 3].flatMap((n, row) => Array.from({ length: n }, (_, i) => [i * 33 - ((n - 1) * 33) / 2, -row * 25] as const))
  const second = ramp(time, start + 3)
  return (
    <g>
      <PlainWall width={478} tint="#c9d6e2" />
      <PlainWall x={482} width={478} tint="#f0c9a0" />
      <Bench x={24} width={150} />
      <ellipse cx={98} cy={250} rx={54} ry={12} fill="#fffdf6" stroke="#a9c4bc" strokeWidth={3} />
      <path d="M72 249l4 2M96 254l4-1M118 247l5 1" stroke={color.dough} strokeWidth={5} strokeLinecap="round" />
      {[0, 1, 2].map((i) => <Person key={i} x={232 + i * 86} y={i % 2 ? 354 : 364} look={[1, 2, 6][i]!} time={time} facing={-1} mood={mix(0.2, -0.8, ramp(time, start + 0.8 + i * 0.3))} />)}
      <Bubble x={318} y={168} text={w.noPizza} opacity={ramp(time, start + 1.2)} />
      <g opacity={second}>
        <Bench x={506} width={230} />
        {heap.map(([x, y], i) => <DoughBall key={i} x={620 + x} y={240 + y} r={17} />)}
        <path d="M798 236H902L890 360H810Z" fill="#8aa0a4" />
        <path d="M824 250L830 346M850 250V346M876 250L870 346" stroke="#5d7378" strokeWidth={5} strokeLinecap="round" />
        <rect x={788} y={226} width={124} height={14} rx={6} fill="#5d7378" />
        {second > 0.9 && [0, 1, 2].map((i) => {
          const t = (time * 0.6 + i / 3) % 1
          return <DoughBall key={i} x={mix(700, 850, t)} y={mix(170, 220, t) - Math.sin(t * Math.PI) * 96} r={16} />
        })}
      </g>
      {[w.little, w.much].map((text, i) => <Node key={i} x={128 + i * 482} y={40} width={200} height={46} size={27} text={text} fill={color.ink} ink="#fff" opacity={i ? second : 1} />)}
      <rect x={477} width={6} height={368} fill="#fff" />
    </g>
  )
}

function Mistakes({ time, w }: Part) {
  const start = at('dough')
  return (
    <g>
      {[[w.little, w.hungry], [w.much, w.waste]].map(([amount, result], i) => {
        const y = 418 + i * 70
        const shown = ramp(time, start + 0.5 + i * 2.8)
        return (
          <g key={i} opacity={shown}>
            {Array.from({ length: i ? 7 : 1 }, (_, k) => <DoughBall key={k} x={54 + k * 30} y={y} r={17} />)}
            <Node x={390} y={y} width={220} height={54} size={27} text={amount!} />
            <Arrow from={[512, y]} to={[584, y]} width={6} />
            <Node x={734} y={y} width={280} height={54} size={27} text={result!} fill={color.sauce} ink="#fff" />
            <Mark x={908} y={y} ok={false} r={20} />
          </g>
        )
      })}
    </g>
  )
}

const shownDots = (time: number) => (time < at('line') ? clamp((time - at('dots') - 1.2) / 4) * evenings.length : evenings.length)
/** What selling looks like when the shop can be full. */
const curved = (x: number) => 82 * (1 - Math.exp(-x / 17))
const later = [[4, 20], [9, 30], [14, 49], [19, 53], [25, 66], [31, 66], [38, 76], [45, 73], [52, 81], [58, 77]] as const

/** The chart on the easel, from the first dot to the limits of the line. */
function Chart({ time, w }: Part) {
  const cue = (id: string, to: string) => time >= at(id) && time < at(to)
  const [far, curve, reading, judging] = [cue('far', 'curve'), cue('curve', 'recap'), cue('read', 'name'), cue('best', 'read')]
  const zoom = far ? ramp(time, at('far') + 0.8, 1.6) : 0
  const area: ChartArea = curve ? { ...near, maxX: 60, maxY: 125 } : { ...near, maxX: mix(35, 112, zoom), maxY: mix(80, 235, zoom) }
  const [xTicks, yTicks] = curve ? [[0, 20, 40, 60], [0, 40, 80, 120]] : zoom > 0.5 ? [[0, 20, 40, 60, 80, 100], [0, 50, 100, 150, 200]] : [[0, 10, 20, 30], [0, 20, 40, 60, 80]]
  const line = lineAt(time)
  const drawn = time < at('line') ? 0 : time < at('misses') ? ramp(time, at('line') + 1, 1.2) : 1
  const missing = cue('misses', 'read') ? (judging ? 1 : clamp((time - at('misses') - 1) / 3)) : 0
  const [ax, ay] = [chartX(area, TOMORROW), chartY(area, GUESS)]
  const floor = area.y + area.height
  const answer = reading || time >= at('recap') || cue('name', 'computer')
  const read0 = reading ? at('read') : -99
  const [up, across] = [ramp(time, read0 + 1.2, 1.2), ramp(time, read0 + 3, 1.2)]
  const upset = far ? ramp(time, at('far') + 4) : 0
  const now = tryAt(time)
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <Easel x={334} width={590}>
        <ChartAxes area={area} xTicks={xTicks} yTicks={yTicks} xLabel={w.xName} yLabel={w.yName} />
        {!curve && <ChartLine area={area} {...line} from={1} to={Math.min(35, (93 - line.start) / line.slope)} grow={drawn} width={mix(7, 5, zoom)} />}
        {far && <ChartLine area={area} {...best} from={31} to={FAR} grow={ramp(time, at('far') + 2.4, 1.6)} stroke={color.sauce} dashed width={5} />}
        {curve && (
          <g>
            <ChartLine area={area} {...best} from={1} to={57} stroke={color.muted} dashed width={5} grow={ramp(time, at('curve') + 0.6, 1.2)} />
            <path d={`M${Array.from({ length: 30 }, (_, i) => { const x = 1 + i * 2; return `${chartX(area, x).toFixed(1)} ${chartY(area, curved(x)).toFixed(1)}` }).join('L')}`} stroke={color.leaf} strokeWidth={7} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={`${ramp(time, at('curve') + 2.6, 2)} 2`} opacity={time > at('curve') + 2.6 ? 1 : 0} />
            {later.map(([x, y], i) => <ChartDot key={i} area={area} at={[x, y]} fill={BLUE} opacity={ramp(time, at('curve') + 0.2 + i * 0.12, 0.3)} />)}
          </g>
        )}
        {missing > 0 && evenings.map(([x, y], i) => <ChartMiss key={x} area={area} at={[x, y]} line={read(line, x)} grow={clamp(missing * 6 - i)} />)}
        {!curve && evenings.map(([x, y], i) => <ChartDot key={x} area={area} at={[x, y]} r={mix(missing > 0 ? 8 : 10, 7, zoom)} fill={BLUE} opacity={clamp(shownDots(time) - i)} ring={time < at('line') && Math.floor(shownDots(time)) === i + 1 ? 0.9 : 0} />)}
        {missing > 0 && !judging && misses(evenings, best).map((miss, i) => (
          <text key={i} x={chartX(area, evenings[i]![0]) + (miss < 0 ? 13 : -13)} y={chartY(area, evenings[i]![1]) + (miss > 0 ? 3 : 14)} fontSize={24} fontWeight={750} textAnchor={miss < 0 ? 'start' : 'end'} fill={color.sauce} opacity={clamp(missing * 6 - i - 0.5)}>{Math.round(Math.abs(miss))}</text>
        ))}
        {answer && (
          <g>
            <path d={`M${ax} ${floor}V${mix(floor, ay, up)}`} stroke={READ} strokeWidth={5} strokeLinecap="round" />
            {up > 0 && <Node x={ax + 32} y={floor - 24} width={46} height={34} size={26} text={String(TOMORROW)} fill={READ} ink="#fff" opacity={up} />}
            {across > 0 && <Arrow from={[ax, ay]} to={[mix(ax, area.x + 68, across), ay]} stroke={READ} width={5} />}
            <circle cx={ax} cy={ay} r={11} fill={color.cheese} stroke={color.ink} strokeWidth={4} opacity={up} />
            <Node x={area.x + 34} y={ay} width={50} height={38} size={28} text={String(GUESS)} fill={READ} ink="#fff" opacity={ramp(time, read0 + 3.8)} />
          </g>
        )}
        {far && (
          <g>
            <path d={`M${chartX(area, 32)} ${area.y + 6}V${floor}`} stroke={color.inkSoft} strokeWidth={3} strokeDasharray="7 7" opacity={zoom} />
            <circle cx={chartX(area, FAR)} cy={chartY(area, read(best, FAR))} r={11} fill="#fff" stroke={color.sauce} strokeWidth={4} opacity={ramp(time, at('far') + 3.8)} />
            <Mark x={chartX(area, FAR) - 34} y={chartY(area, read(best, FAR)) - 6} ok={false} r={18} opacity={ramp(time, at('far') + 4.6)} />
          </g>
        )}
        {curve && <text x={chartX(area, 45)} y={chartY(area, 46)} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.leaf} opacity={ramp(time, at('curve') + 4)}>{w.full}</text>}
      </Easel>
      {judging && tries.map((line_, i) => {
        const known = time >= JUDGING[i]! + (i ? 1 : 2.6)
        const winner = i === 2 && time > JUDGING[2] + 1.6
        return known && (
          <g key={i}>
            <Node x={134} y={28 + i * 43} width={224} height={37} size={24} text={`${fill(w.line, { n: i + 1 })}: ${Math.round(squared(evenings, line_))}`} fill={winner ? color.leaf : i === now ? color.cheese : '#fff'} ink={winner ? '#fff' : color.ink} />
            <Mark x={266} y={28 + i * 43} ok r={16} opacity={winner ? 1 : 0} />
          </g>
        )
      })}
      <Person x={150} y={364} look={OWNER} time={time} mood={far ? mix(0.4, -0.5, upset) : 0.8} arms={far ? 'down' : 'point'} />
      <Bubble x={150} y={146} text={w.silly} opacity={ramp(time, at('far') + 4) * during(script, time, 'far', 'curve')} />
      <Bubble x={150} y={146} shift={6} text={w.dough} opacity={ramp(time, at('read') + 4.8) * during(script, time, 'read', 'name')} />
    </g>
  )
}

/** The same dots as numbers. */
function Table({ time, w }: Part) {
  const shown = shownDots(time)
  const lined = time >= at('line')
  return (
    <g>
      <RowLabel y={432}>{w.xName}</RowLabel>
      <RowLabel y={492}>{w.pizzas.charAt(0).toUpperCase() + w.pizzas.slice(1)}</RowLabel>
      {evenings.map(([x, y], i) => (
        <g key={x} opacity={clamp(shown - i)}>
          <Node x={248 + i * 104} y={423} width={90} height={50} size={29} text={String(x)} fill={color.cheese} />
          <Node x={248 + i * 104} y={483} width={90} height={50} size={29} text={String(y)} fill={color.sauce} ink="#fff" />
        </g>
      ))}
      {[423, 483].map((y) => <Arrow key={y} from={[846, y + 18]} to={[906, y - 18]} grow={lined ? ramp(time, at('line') + 0.4) : 0} stroke={color.leaf} width={8} />)}
    </g>
  )
}

function Misses({ time, w }: Part) {
  const shown = clamp((time - at('misses') - 1) / 3) * evenings.length
  return (
    <g>
      <RowLabel y={462}>{w.miss}</RowLabel>
      {misses(evenings, best).map((miss, i) => {
        const size = Math.abs(miss) * 7.5
        const x = 220 + i * 126
        const grow = clamp(shown - i)
        return (
          <g key={i}>
            <path d={`M${x - 34} 498H${x + 34}`} stroke={color.counter} strokeWidth={6} strokeLinecap="round" />
            <path d={`M${x} 494V${494 - size * grow}`} stroke={color.sauce} strokeWidth={8} strokeDasharray="10 5" />
            {grow > 0.5 && <circle cx={x} cy={494 - size} r={9} fill={color.sauce} />}
            <text x={x + 20} y={494 - size / 2 + 6} fontSize={28} fontWeight={750} fill={color.ink} opacity={grow}>{Math.round(Math.abs(miss))}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Every miss becomes a real square. Its area is what counts. */
function Squares({ time, w }: Part) {
  const line = lineAt(time)
  const grow = ramp(time, at('best') + 0.6, 1.4)
  const settled = [JUDGING[0] + 2.2, JUDGING[1] + 0.8, JUDGING[2] + 0.8][tryAt(time)]!
  const SIZE = 4.6
  return (
    <g>
      {misses(evenings, line).map((miss, i) => {
        const side = Math.abs(miss) * SIZE
        const x = 74 + i * 112
        const value = Math.round(miss * miss)
        return (
          <g key={i}>
            <rect x={x - side / 2} y={492 - side * grow} width={side} height={side * grow} rx={2} fill={color.sauce} opacity={0.85} />
            <text x={x} y={520} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={grow}>{value}</text>
          </g>
        )
      })}
      <path d="M20 494H694" stroke={color.counter} strokeWidth={5} strokeLinecap="round" />
      <path d="M720 388V524" stroke={color.track} strokeWidth={4} />
      <text x={836} y={414} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.total}</text>
      <text x={836} y={472} fontSize={56} fontWeight={750} textAnchor="middle" fill={tryAt(time) === 2 && time > settled ? color.leaf : color.ink} opacity={grow}>{Math.round(squared(evenings, line))}</text>
      <text x={836} y={514} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={ramp(time, JUDGING[2] + 1.6)}>{w.wins}</text>
    </g>
  )
}

function Answer({ time, w }: Part) {
  const start = at('read')
  return (
    <g>
      <Node x={186} y={452} width={300} height={78} size={30} text={`${TOMORROW} ${w.bookings}`} fill={READ} ink="#fff" opacity={ramp(time, start + 0.6)} />
      <Arrow from={[352, 452]} to={[506, 452]} grow={ramp(time, start + 2.4, 1.4)} width={8} />
      <g opacity={ramp(time, start + 4)}>
        <Pizza x={586} y={452} size={50} order={0} baked={1} steam={time} />
        <text x={660} y={468} fontSize={44} fontWeight={750} fill={color.ink}>{fill(w.roughly, { n: GUESS })}</text>
      </g>
    </g>
  )
}

/** Dots, line, guess. */
function Steps({ time, w }: Part) {
  const start = at(time >= at('recap') ? 'recap' : 'name')
  const dots = [[-62, 20], [-38, 14], [-14, 0], [12, -4], [36, -20], [60, -22]] as const
  return (
    <g>
      {[w.old, w.drawn, w.guess].map((text, i) => {
        const x = 160 + i * 320
        const shown = ramp(time, start + 0.8 + i * 1.6)
        return (
          <g key={i} opacity={shown}>
            <rect x={x - 118} y={388} width={236} height={136} rx={10} fill={color.track} />
            <g transform={`translate(${x} 430)`}>
              {i < 2 && dots.map(([dx, dy]) => <circle key={dx} cx={dx} cy={dy} r={7} fill={BLUE} opacity={i ? 0.5 : 1} />)}
              {i === 1 && <path d="M-76 26L76-28" stroke={color.counter} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${ramp(time, start + 2.6, 1)} 2`} />}
              {i === 2 && <text y={18} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.ink}>≈ {GUESS}</text>}
            </g>
            <text x={x} y={506} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
            {i < 2 && <Arrow from={[x + 130, 456]} to={[x + 186, 456]} grow={ramp(time, start + 1.8 + i * 1.6)} width={7} />}
          </g>
        )
      })}
    </g>
  )
}

/** Looks random, but is the same in every frame. */
const scatter = (i: number) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1

/** Hundreds of dots on a screen, and the line that the computer finds. */
function Screen({ time }: Part) {
  const start = at('computer')
  const many = clamp((time - start - 0.4) / 3) * 260
  const grow = ramp(time, start + 3.4, 1.2)
  return (
    <g>
      <PlainWall tint="#c9d6e2" />
      <Bench x={210} width={560} />
      <Monitor x={490} y={258} width={540} height={210}>
        <path d="M22 14V190H522" stroke={color.inkSoft} strokeWidth={4} fill="none" strokeLinecap="round" />
        {Array.from({ length: Math.floor(many) }, (_, i) => {
          const x = scatter(i) * 480
          const noise = (scatter(i + 500) + scatter(i + 900) - 1) * 46
          return <circle key={i} cx={34 + x} cy={164 - x * 0.27 + noise} r={4} fill={[color.sauce, BLUE, '#d9930d'][i % 3]} opacity={0.75} />
        })}
        {grow > 0 && <path d={`M34 164L${34 + 480 * grow} ${164 - 480 * 0.27 * grow}`} stroke={color.ink} strokeWidth={7} strokeLinecap="round" />}
      </Monitor>
      <Person x={118} y={364} look={2} time={time} mood={0.9} arms="point" />
    </g>
  )
}

function Clues({ time, w }: Part) {
  const start = at('computer')
  return (
    <g>
      {[w.xName, w.weather, w.weekday].map((clue, i) => {
        const y = 404 + i * 49
        const shown = ramp(time, start + 3.6 + i * 0.7)
        return (
          <g key={i} opacity={shown}>
            <Node x={150} y={y} width={228} height={42} size={26} text={clue} fill={color.cheese} />
            <Arrow from={[272, y]} to={[372, mix(y, 453, 0.72)]} width={5} />
          </g>
        )
      })}
      <g opacity={ramp(time, start + 2.6)}>
        <rect x={392} y={400} width={190} height={106} rx={12} fill={color.counter} />
        {[[420, 482], [446, 470], [472, 462], [500, 446], [528, 440], [552, 422]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5.5} fill={color.cheese} />)}
        <path d="M412 488L562 420" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </g>
      <Arrow from={[598, 453]} to={[676, 453]} grow={ramp(time, start + 5.8)} width={7} />
      <Node x={800} y={453} width={220} height={72} size={31} text={w.guess} fill={BLUE} ink="#fff" opacity={ramp(time, start + 6.2)} />
    </g>
  )
}

/** Forty chairs, and a hundred bookings. */
function Seats({ time, w }: Part) {
  const start = at('far')
  const filled = clamp((time - start - 4) / 2) * SEATS
  return (
    <g>
      <Node x={150} y={420} width={232} height={58} size={27} text={`${FAR} ${w.bookings}`} fill={color.sauce} ink="#fff" opacity={ramp(time, start + 2)} />
      <Node x={150} y={490} width={232} height={58} size={27} text={fill(w.seats, { n: SEATS })} fill={color.ink} ink="#fff" opacity={ramp(time, start + 4)} />
      {Array.from({ length: SEATS }, (_, i) => {
        const [x, y] = [306 + (i % 20) * 27, 446 + Math.floor(i / 20) * 66]
        const on = i < filled
        return (
          <g key={i} transform={`translate(${x} ${y})`} opacity={ramp(time, start + 3.4)}>
            <path d="M-8-34V0M-8-14H8V0" stroke={color.wood} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {on && <path d="M-3-15V-23Q-3-31 4-31T11-23V-15ZM4-49a7.500 7.500 0 1 1 0 15a7.500 7.500 0 1 1 0-15Z" fill={color.counter} />}
          </g>
        )
      })}
      <Mark x={894} y={454} ok={false} r={26} opacity={ramp(time, start + 6)} />
    </g>
  )
}

function Shapes({ time, w }: Part) {
  const start = at('curve')
  return (
    <g>
      {[0, 1].map((i) => {
        const x = 250 + i * 460
        return (
          <g key={i} opacity={ramp(time, start + 1 + i * 2)}>
            <rect x={x - 200} y={388} width={400} height={134} rx={10} fill={color.track} />
            <path d={`M${x - 172} 410V500H${x - 32}`} stroke={color.inkSoft} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d={i ? `M${x - 160} 490Q${x - 130} 430 ${x - 40} 426` : `M${x - 160} 490L${x - 44} 408`} stroke={i ? color.leaf : color.muted} strokeWidth={8} strokeLinecap="round" fill="none" />
            {[[-154, 478], [-134, 458], [-108, 440], [-80, 430], [-50, 428]].map(([dx, y]) => <circle key={dx} cx={x + dx!} cy={y} r={6} fill={BLUE} />)}
            <text x={x + 76} y={442} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{i ? w.curve : w.straight}</text>
            <Mark x={x + 76} y={482} ok={i === 1} r={20} opacity={ramp(time, start + 2 + i * 2)} />
          </g>
        )
      })}
    </g>
  )
}
