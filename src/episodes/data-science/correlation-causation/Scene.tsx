import type { ReactNode } from 'react'
import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { type ChartArea, ChartAxes, ChartDot, ChartLine, chartX, chartY, Easel, Thermometer } from '../../../shop/Charts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import { Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { compared, evenings, experiment, guess, ices, pizzas, trend } from './evenings'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const BLUE = '#4b8fc4'
const [START, SLOPE] = trend(ices, pizzas)
const ASK = 30
const area: ChartArea = { x: 66, y: 50, width: 486, height: 188, maxX: 50, maxY: 70 }
/** Blue when cold, red when warm. The degrees are always written too. */
const heat = (value: number) => `color-mix(in srgb, #d8412f ${Math.round(clamp((value - 8) / 20) * 100)}%, #3f7fb5)`

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('dots') ? <Counting {...part} />
        : time < at('truck') || (time >= at('nothing') && time < at('hidden')) || (time >= at('name') && time < at('computer')) || (time >= at('useful') && time < at('reasons')) || time >= at('recap') ? <Chart {...part} />
        : time < at('nothing') ? <ColdDay {...part} />
        : time < at('name') ? <TwoEvenings {...part} />
        : time < at('test') ? <Screen {...part} />
        : time < at('useful') ? <Compare {...part} />
        : <Reasons {...part} />}
      <Plate x={158} y={42} size={31} text="Correlation" fill={color.counter} opacity={show('name', 'computer') + show('recap')} />
      <Plate x={158} y={106} size={31} text="Causation" opacity={ramp(time, at('name') + 4) * show('name', 'computer') + show('recap')} />
      <Board>
        {time < at('idea') ? <Pairs {...part} />
          : time < at('hidden') ? <Wish {...part} />
          : time < at('name') ? <Cause {...part} />
          : time < at('computer') ? <Two {...part} />
          : time < at('test') ? <Machine {...part} />
          : time < at('useful') ? <Result {...part} />
          : time < at('reasons') ? <Guess {...part} />
          : time < at('recap') ? <Many {...part} />
          : <Recap {...part} />}
      </Board>
      <Cut time={time} at={[at('dots'), at('truck'), at('nothing'), at('hidden'), at('name'), at('computer'), at('test'), at('useful'), at('reasons'), at('recap')]} />
    </>
  )
}

/** An ice cream cone. `y` is its tip. */
function Cone({ x, y, scale = 1, opacity = 1 }: { x: number; y: number; scale?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <path d="M-13-34H13L0 0Z" fill="#dba45c" />
      <path d="M-8-32L5-13M0-33L8-20M8-32L-5-13M0-33L-8-20" stroke="#a8703f" strokeWidth={1.8} />
      <circle cx={-6} cy={-39} r={10} fill="#f7b8c9" />
      <circle cx={7} cy={-39} r={10} fill="#fff4dc" stroke="#e6d3a8" strokeWidth={1} />
      <circle cy={-51} r={10.5} fill="#8a5a3c" />
      <circle cx={-3} cy={-55} r={3} fill="#fff" opacity={0.35} />
    </g>
  )
}

/** Which evening we are writing down. */
const counted = (time: number) => clamp((time - at('open') - 0.8) / 5) * evenings.length

function Counting({ time, w }: Part) {
  const n = Math.min(evenings.length - 1, Math.floor(counted(time)))
  const tonight = evenings[n]!
  const crowd = Math.round(tonight.degrees / 6)
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <rect x={216} y={30} width={196} height={132} rx={6} fill={color.woodDark} />
      <rect x={225} y={39} width={178} height={114} fill={`color-mix(in srgb, #ffb36b ${Math.round(clamp((tonight.degrees - 8) / 20) * 100)}%, #8fb3cc)`} />
      {Array.from({ length: crowd }, (_, i) => (
        <g key={i} transform={`translate(${242 + ((i * 41 + n * 23) % 146)} 153)`} fill="#17302b" opacity={0.75}>
          <circle cy={-37} r={8} /><path d="M-11 0V-17Q-11-28 0-28T11-17V0Z" />
        </g>
      ))}
      <path d="M314 39V153" stroke={color.woodDark} strokeWidth={6} />
      <rect x={208} y={158} width={212} height={10} rx={3} fill={color.wood} />
      <Bench x={250} width={660} />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${490 + i * 236} 60)`}>
          <Paper x={0} y={0} width={196} height={188}>
            <path d="M0 4Q0 0 4 0H192Q196 0 196 4V12H0Z" fill={i ? color.sauce : BLUE} />
            {i ? <Pizza x={98} y={70} size={48} order={0} baked={1} /> : <Cone x={98} y={108} scale={1.35} />}
            <text x={98} y={168} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.ink}>{i ? tonight.pizza : tonight.ice}</text>
          </Paper>
        </g>
      ))}
      <Person x={112} y={364} look={OWNER} time={time} mood={0.7} arms="point" />
      <Node x={112} y={112} width={168} height={44} size={25} text={fill(w.evening, { n: n + 1 })} fill="#fff" />
    </g>
  )
}

/** Ice cream and pizza side by side for every evening. */
function Pairs({ time }: Part) {
  const shown = time < at('dots') ? counted(time) : evenings.length
  const current = time >= at('dots') ? popped(time) - 1 : -1
  return (
    <g>
      {evenings.map((evening, i) => {
        const x = 68 + i * 117
        const grow = ease(clamp((shown - i) * 1.6))
        return (
          <g key={i}>
            {i === Math.floor(current) && current < evenings.length && <rect x={x - 48} y={380} width={98} height={156} rx={8} fill={color.cheese} opacity={0.6} />}
            {[evening.ice, evening.pizza].map((value, k) => {
              const height = value * 1.5 * grow
              return (
                <g key={k} transform={`translate(${x - 22 + k * 44} 0)`}>
                  <rect x={-18} y={498 - height} width={36} height={height} rx={4} fill={k ? color.sauce : BLUE} />
                  {grow > 0.5 && <text y={492 - height} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={grow}>{value}</text>}
                  {k ? <Pizza x={0} y={516} size={16} order={0} baked={1} /> : <Cone x={0} y={533} scale={0.5} />}
                </g>
              )
            })}
          </g>
        )
      })}
      <path d="M16 499H944" stroke={color.ink} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

const popped = (time: number) => clamp((time - at('dots') - 0.5) / 4.2) * (evenings.length + 0.99)

/** The chart on the easel. The same dots stay, only the question changes. */
function Chart({ time, w }: Part) {
  const shown = time < at('idea') ? popped(time) : 99
  const idea = time >= at('idea') && time < at('truck')
  const nothing = time >= at('nothing') && time < at('hidden')
  const named = (time >= at('name') && time < at('computer')) || time >= at('recap')
  const useful = time >= at('useful') && time < at('reasons')
  const warm = named ? (time >= at('recap') ? 1 : ramp(time, at('name') + 0.6)) : 0
  const start = at(useful ? 'useful' : nothing ? 'nothing' : 'idea')
  const [x, y] = [chartX(area, ASK), chartY(area, START + SLOPE * ASK)]
  const [up, across] = [ramp(time, start + 2.4, 1), ramp(time, start + 3.4, 1)]
  const mood = nothing ? mix(0, -0.8, ramp(time, start + 2)) : named ? 0.8 : idea ? 1 : 0.6
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <Easel x={334} width={590}>
        <ChartAxes area={area} xTicks={[0, 10, 20, 30, 40, 50]} yTicks={[0, 20, 40, 60]} xLabel={w.icesSold} yLabel={w.pizzasSold} />
        {(idea || useful) && <ChartLine area={area} start={START} slope={SLOPE} from={2} to={48} grow={ramp(time, start + (idea ? 1.5 : 0.8), 1.4)} stroke={color.muted} width={7} />}
        {idea && <Arrow from={[chartX(area, 30), chartY(area, 60)]} to={[chartX(area, 40), chartY(area, 60 + SLOPE * 10)]} grow={ramp(time, start + 3)} stroke={color.leaf} width={7} />}
        {evenings.map((evening, i) => (
          <ChartDot key={i} area={area} at={[evening.ice, evening.pizza]} r={mix(10, 18, warm)} fill={warm > 0.5 ? heat(evening.degrees) : color.sauce} text={warm > 0.5 ? `${evening.degrees}°` : undefined}
            opacity={clamp((shown - i) * 2)} ring={time < at('idea') && Math.floor(shown - 1) === i ? 1 : 0} />
        ))}
        {nothing && (
          <g>
            <ChartDot area={area} at={[experiment.ice, guess(experiment.ice)]} r={12} hollow opacity={ramp(time, start + 0.6)} />
            <text x={chartX(area, experiment.ice) - 22} y={chartY(area, guess(experiment.ice)) - 14} fontSize={23} fontWeight={650} textAnchor="end" fill={color.inkSoft} opacity={ramp(time, start + 0.6)}>{w.hoped}</text>
            <Arrow from={[chartX(area, experiment.ice), chartY(area, guess(experiment.ice)) + 20]} to={[chartX(area, experiment.ice), chartY(area, experiment.pizza) - 24]} grow={ramp(time, start + 2, 0.8)} stroke={color.sauce} width={5} />
            <ChartDot area={area} at={[experiment.ice, experiment.pizza]} r={12} fill={BLUE} ring={0.6 + Math.sin(time * 5) * 0.4} opacity={ramp(time, start + 2.6)} />
            <text x={chartX(area, experiment.ice) - 28} y={chartY(area, experiment.pizza) + 8} fontSize={23} fontWeight={700} textAnchor="end" fill={color.ink} opacity={ramp(time, start + 2.6)}>{w.real}</text>
          </g>
        )}
        {useful && (
          <g>
            <path d={`M${x} ${area.y + area.height}V${mix(area.y + area.height, y, up)}`} stroke={BLUE} strokeWidth={6} strokeLinecap="round" />
            {across > 0 && <Arrow from={[x, y]} to={[mix(x, area.x + 8, across), y]} stroke={color.leaf} width={6} />}
            <circle cx={x} cy={y} r={11} fill={color.cheese} stroke={color.ink} strokeWidth={4} opacity={up} />
          </g>
        )}
      </Easel>
      <Person x={150} y={364} look={OWNER} time={time} mood={mood} arms={nothing ? 'down' : idea ? 'wave' : 'point'} />
      {nothing && <Thermometer x={262} y={340} degrees={experiment.degrees} />}
      {nothing && <Node x={262} y={184} width={76} height={42} size={26} text={`${experiment.degrees}°`} fill={BLUE} ink="#fff" />}
      <Bubble x={150} y={146} text={w.sellMore} opacity={idea ? ramp(time, start + 1) : 0} />
      <Bubble x={150} y={146} text={w.why} opacity={nothing ? ramp(time, start + 3.6) : 0} />
    </g>
  )
}

const THING = { width: 236, height: 76 }
/** A box with a small picture, a name, and an arrow up when it grows. */
function Thing({ x, y, kind, text, up = 0, opacity = 1 }: { x: number; y: number; kind: 'ice' | 'pizza'; text: string; up?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-THING.width / 2} y={-THING.height / 2} width={THING.width} height={THING.height} rx={9} fill={color.track} />
      {kind === 'ice' ? <Cone x={-88} y={30} scale={0.92} /> : <Pizza x={-82} y={0} size={28} order={0} baked={1} />}
      <text x={10} y={9} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
      {up > 0 && <path d="M96 20V-16M84-5L96-18L108-5" stroke={color.leaf} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={up} />}
    </g>
  )
}

/** The plan of the owner, and what became of it. */
function Wish({ time, w }: Part) {
  const failed = time >= at('nothing') ? ramp(time, at('nothing') + 3) : 0
  const start = at('idea')
  return (
    <g>
      <Thing x={176} y={452} kind="ice" text={w.ice} up={ramp(time, start + 1)} />
      <Arrow from={[318, 452]} to={[634, 452]} grow={ramp(time, start + 2.2, 1)} width={8} stroke={failed > 0.5 ? color.muted : color.ink} />
      {failed < 1 && <Node x={476} y={452} width={64} height={64} size={42} text="?" fill={color.cheese} opacity={ramp(time, start + 3) * (1 - failed)} />}
      <Mark x={476} y={452} ok={false} r={32} opacity={failed} />
      <Thing x={784} y={452} kind="pizza" text={w.pizza} up={time < at('nothing') ? ramp(time, start + 3.4) : 0} opacity={ramp(time, start + 2.4)} />
    </g>
  )
}

function IceTruck({ x, time, moving, text }: { x: number; time: number; moving: boolean; text: string }) {
  return (
    <g transform={`translate(${x} ${354 + (moving ? Math.sin(time * 16) * 1.2 : 0)})`}>
      <ellipse rx={196} ry={8} fill="url(#ground)" />
      <rect x={-96} y={-196} width={280} height={176} rx={10} fill="#fffaf0" />
      <rect x={-96} y={-62} width={280} height={42} fill="#f7b8c9" />
      <path d="M-96-62q17.500 18 35 0t35 0 35 0 35 0 35 0 35 0 35 0 35 0V-70H-96Z" fill="#8a5a3c" />
      <path d="M-186-20V-84Q-186-92-180-98L-152-140Q-148-146-140-146H-100V-20Z" fill="#f7b8c9" />
      <path d="M-170-90L-144-130H-114V-90Z" fill="#dff0f2" />
      <rect x={-190} y={-30} width={376} height={14} rx={5} fill={color.ink} />
      {[-138, 116].map((cx) => (
        <g key={cx} transform={`translate(${cx} -16) rotate(${moving ? time * -420 : 0})`}>
          <circle r={24} fill={color.ink} /><circle r={11} fill="#c9d7d2" /><path d="M-11 0H11M0-11V11" stroke={color.ink} strokeWidth={3} />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => <Cone key={i} x={-52 + i * 64} y={-78} scale={1.05} />)}
      <Node x={44} y={-168} width={230} height={40} size={26} text={text} fill={color.sauce} ink="#fff" />
    </g>
  )
}

const flakes = Array.from({ length: 34 }, (_, i) => [(i * 137) % 960, (i * 71) % 330, 3 + (i % 3) * 1.4, 0.8 + (i % 4) * 0.25] as const)
function Snow({ time, from = 0, to = 960 }: { time: number; from?: number; to?: number }) {
  return (
    <g fill="#fff">
      {flakes.map(([x, y, r, speed], i) => {
        const fx = x + Math.sin(time + i) * 12
        return fx > from && fx < to && <circle key={i} cx={fx} cy={(y + time * 46 * speed) % 336} r={r} opacity={0.95} />
      })}
    </g>
  )
}

function ColdDay({ time, w }: Part) {
  const start = at('truck')
  const drive = ease(clamp((time - start - 0.2) / 2.6))
  return (
    <g>
      <Street />
      <rect width={960} height={368} fill="#5f86a8" opacity={0.42} />
      <Snow time={time} />
      <Thermometer x={64} y={318} degrees={experiment.degrees} height={190} />
      <Node x={64} y={92} width={84} height={46} size={29} text={`${experiment.degrees}°`} fill={BLUE} ink="#fff" />
      <IceTruck x={mix(1200, 676, drive)} time={time} moving={drive > 0 && drive < 1} text={w.free} />
      <Person x={228} y={358} look={OWNER} time={time} mood={mix(0.9, 0.1, ramp(time, start + 4.4))} arms={time < start + 3.4 ? 'wave' : 'down'} />
      <Person x={396} y={358} look={4} time={time} mood={-0.3} scale={0.95} opacity={ramp(time, start + 3)} />
      <Bubble x={396} y={182} text={w.brr} opacity={ramp(time, start + 4)} />
    </g>
  )
}

/** The same street on a cold and on a warm evening. */
function TwoEvenings({ time, w }: Part) {
  const start = at('hidden')
  const half = (left: number, warm: boolean, children: ReactNode) => (
    <g>
      <clipPath id={`half${left}`}><rect x={left} width={480} height={368} /></clipPath>
      <g clipPath={`url(#half${left})`}>
        <Street />
        <rect width={960} height={368} fill={warm ? '#ff9d3c' : '#5f86a8'} opacity={warm ? 0.26 : 0.46} />
        {children}
      </g>
    </g>
  )
  const label = (x: number, text: string, value: number, tone: string, opacity: number) => (
    <g opacity={opacity}>
      <Thermometer x={x} y={190} degrees={value} height={150} />
      <Node x={x + 136} y={56} width={212} height={46} size={27} text={text} fill={tone} ink="#fff" />
      <Node x={x + 72} y={112} width={84} height={44} size={27} text={`${value}°`} fill="#fff" />
    </g>
  )
  return (
    <g>
      {half(0, false, (
        <>
          <Snow time={time} to={480} />
          {label(48, w.cold, 8, '#3f7fb5', 1)}
          <Person x={330} y={358} look={4} time={time} mood={-0.3} arms="hold" />
          <Pizza x={330} y={296} size={26} order={0} baked={1} />
        </>
      ))}
      {half(480, true, (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const enter = ramp(time, start + 1.8 + i * 0.35, 1)
            const x = 540 + i * 74
            return enter > 0 && (
              <g key={i}>
                <Person x={mix(1040, x, enter)} y={i % 2 ? 350 : 362} look={[0, 1, 2, 3, 5, 6][i]!} time={time} facing={-1} walking={enter < 1} mood={1} arms="hold" scale={0.92} />
                {enter === 1 && (i % 2 ? <Cone x={x + 14} y={304} scale={0.8} /> : <Pizza x={x} y={302} size={25} order={0} baked={1} />)}
                {enter === 1 && i % 3 === 2 && <Cone x={x + 26} y={312} scale={0.8} />}
              </g>
            )
          })}
          {label(528, w.warm, 29, color.sauce, 1)}
        </>
      ))}
      <rect x={476} width={8} height={368} fill="#fff" />
    </g>
  )
}

/** One hidden reason with two results. */
function Cause({ time, w }: Part) {
  const start = at('hidden')
  return (
    <g>
      <Node x={150} y={452} width={220} height={76} size={27} text={w.warm} fill={color.cheese} opacity={ramp(time, start + 1)} />
      <Arrow from={[270, 452]} to={[330, 452]} grow={ramp(time, start + 2)} width={7} />
      <Node x={452} y={452} width={228} height={76} size={25} text={w.guests} fill="#dff1e7" opacity={ramp(time, start + 2.4)} />
      <Arrow from={[576, 438]} to={[664, 418]} grow={ramp(time, start + 3.6)} width={7} />
      <Arrow from={[576, 466]} to={[664, 488]} grow={ramp(time, start + 4.2)} width={7} />
      <Thing x={802} y={412} kind="ice" text={w.ice} up={ramp(time, start + 4.2)} opacity={ramp(time, start + 3.8)} />
      <Thing x={802} y={496} kind="pizza" text={w.pizza} up={ramp(time, start + 4.8)} opacity={ramp(time, start + 4.4)} />
    </g>
  )
}

/** The two words next to each other. */
function Two({ time, w }: Part) {
  const start = at('name')
  const [a, b] = [ramp(time, start + 0.6), ramp(time, start + 4)]
  return (
    <g>
      <g opacity={a}>
        <Node x={132} y={418} width={212} height={54} size={29} text="Correlation" fill={color.counter} ink="#fff" />
        <Cone x={284} y={440} scale={0.85} />
        <text x={330} y={428} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
        <Pizza x={384} y={418} size={27} order={0} baked={1} />
        <text x={446} y={428} fontSize={29} fontWeight={650} fill={color.ink}>{w.together}</text>
      </g>
      <g opacity={b}>
        <Node x={132} y={490} width={212} height={54} size={29} text="Causation" fill={color.ink} ink="#fff" />
        <circle cx={284} cy={490} r={15} fill="#f2a71b" />
        <path d="M284 466v-6M284 514v6M260 490h-6M308 490h6M267 473l-4-4M301 507l4 4M301 473l4-4M267 507l-4 4" stroke="#f2a71b" strokeWidth={4} strokeLinecap="round" />
        <Arrow from={[322, 490]} to={[352, 490]} width={5} />
        <g fill={color.counter}>{[376, 396, 416].map((x) => <g key={x}><circle cx={x} cy={476} r={8} /><path d={`M${x - 10} 510V496Q${x - 10} 486 ${x} 486T${x + 10} 496V510Z`} /></g>)}</g>
        <text x={446} y={500} fontSize={29} fontWeight={650} fill={color.ink}>{w.leads}</text>
      </g>
    </g>
  )
}

function Recap({ time, w }: Part) {
  const start = at('recap')
  const [a, b, c] = [ramp(time, start + 0.8), ramp(time, start + 5), ramp(time, start + 4)]
  return (
    <g>
      <g opacity={a}>
        <Node x={216} y={434} width={310} height={76} size={36} text="Correlation" fill={color.counter} ink="#fff" />
        <text x={216} y={512} fontSize={28} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.together}</text>
      </g>
      <text x={480} y={455} fontSize={66} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={c}>≠</text>
      <g opacity={b}>
        <Node x={744} y={434} width={310} height={76} size={36} text="Causation" fill={color.ink} ink="#fff" />
        <text x={744} y={512} fontSize={28} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.leads}</text>
      </g>
    </g>
  )
}

/** Many small charts at once. The computer picks those that move together. */
function Screen({ time }: Part) {
  const start = at('computer')
  const scan = clamp((time - start - 0.6) / 4.6) * 10
  const together = [0, 3, 6, 8]
  return (
    <g>
      <PlainWall tint="#c9d6e2" />
      <Bench x={210} width={560} />
      <Monitor x={490} y={258} width={540} height={210}>
        {Array.from({ length: 10 }, (_, i) => {
          const [x, y] = [10 + (i % 5) * 105, 8 + Math.floor(i / 5) * 100]
          const found = together.includes(i) && scan > i + 0.6
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect width={99} height={94} rx={6} fill={found ? '#dff1e7' : '#fff'} stroke={Math.floor(scan) === i ? color.ink : found ? color.leaf : '#d5e2de'} strokeWidth={Math.floor(scan) === i ? 5 : 3} />
              <path d="M14 12V82H88" stroke={color.inkSoft} strokeWidth={3} fill="none" />
              {Array.from({ length: 7 }, (_, k) => {
                const line = together.includes(i) ? k * 8 + ((k * 7 + i * 3) % 5) * 2 : (k * 23 + i * 17 + k * k * 11) % 58
                return <circle key={k} cx={22 + k * 9.5} cy={74 - line} r={4} fill={found ? color.leaf : BLUE} />
              })}
              <Mark x={84} y={16} ok r={12} opacity={found ? clamp((scan - i - 0.6) * 3) : 0} />
            </g>
          )
        })}
      </Monitor>
      <Person x={118} y={364} look={OWNER} time={time} mood={0.4} arms="point" />
    </g>
  )
}

function Machine({ time, w }: Part) {
  const start = at('computer')
  return (
    <g>
      <Node x={126} y={452} width={196} height={82} size={28} text={w.computer} fill={color.counter} ink="#fff" />
      <Arrow from={[234, 440]} to={[312, 418]} grow={ramp(time, start + 1)} width={6} />
      <Arrow from={[234, 466]} to={[312, 488]} grow={ramp(time, start + 4)} width={6} />
      <Node x={536} y={416} width={426} height={54} size={27} text={w.moves} opacity={ramp(time, start + 1.4)} />
      <Mark x={790} y={416} ok r={22} opacity={ramp(time, start + 2.6)} />
      <Node x={536} y={490} width={426} height={54} size={27} text={w.reason} opacity={ramp(time, start + 4.4)} />
      <g opacity={ramp(time, start + 5.2)}>
        <circle cx={790} cy={490} r={22} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
        <text x={790} y={500} fontSize={29} fontWeight={750} textAnchor="middle" fill={color.ink}>?</text>
      </g>
    </g>
  )
}

/** One evening, two rooms. Only the ice cream is different. */
function Compare({ time, w }: Part) {
  const start = at('test')
  return (
    <g>
      {[0, 1].map((side) => (
        <g key={side} transform={`translate(${side * 482} 0)`}>
          <PlainWall width={478} tint={side ? '#c9d6e2' : '#f0c9a0'} />
          <Bench x={250} width={196} />
          {side === 0 ? [0, 1, 2].map((i) => <Cone key={i} x={296 + i * 52} y={252 - Math.abs(Math.sin(time * 3 + i)) * 5} scale={1.25} />)
            : <g opacity={0.45}><path d="M322 252L348 192L374 252Z" fill="none" stroke={color.inkSoft} strokeWidth={4} strokeDasharray="8 7" /><circle cx={348} cy={180} r={25} fill="none" stroke={color.inkSoft} strokeWidth={4} strokeDasharray="8 7" /></g>}
          {side === 1 && <Mark x={348} y={206} ok={false} r={24} opacity={ramp(time, start + 1.6)} />}
          {[0, 1].map((i) => {
            const enter = ramp(time, start + 0.6 + i * 0.6, 1)
            const x = mix(-60, 68 + i * 104, enter)
            return (
              <g key={i}>
                <Person x={x} y={364} look={[[1, 2], [5, 6]][side]![i]!} time={time} mood={0.8} walking={enter < 1} arms="hold" />
                <Pizza x={x} y={302} size={27} order={0} baked={1} />
              </g>
            )
          })}
          <Node x={170} y={52} width={264} height={50} size={27} text={side ? w.without : w.withIce} fill={side ? color.ink : color.sauce} ink="#fff" />
        </g>
      ))}
      <rect x={477} width={6} height={368} fill="#fff" />
    </g>
  )
}

function Result({ time, w }: Part) {
  const start = at('test')
  return (
    <g>
      {[[w.withIce, compared.withIce], [w.without, compared.without]].map(([name, value], i) => {
        const y = 412 + i * 54
        const grow = ramp(time, start + 2.4, 2)
        return (
          <g key={i}>
            <text x={28} y={y + 9} fontSize={25} fontWeight={650} fill={color.ink}>{name}</text>
            <rect x={262} y={y - 19} width={560} height={38} rx={6} fill={color.track} />
            <rect x={262} y={y - 19} width={(Number(value) / 50) * 560 * grow} height={38} rx={6} fill={i ? color.ink : color.sauce} />
            <Pizza x={862} y={y} size={20} order={0} baked={1} />
            <text x={892} y={y + 11} fontSize={29} fontWeight={750} fill={color.ink}>{Math.round(Number(value) * grow)}</text>
          </g>
        )
      })}
      <text x={28} y={524} fontSize={25} fontWeight={650} fill={color.inkSoft}>{w.same}</text>
      <text x={542} y={524} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={ramp(time, start + 4.6)}>{w.almost}</text>
    </g>
  )
}

function Guess({ time, w }: Part) {
  const start = at('useful')
  return (
    <g>
      <Cone x={118} y={496} scale={1.4} />
      <text x={166} y={472} fontSize={56} fontWeight={750} fill={color.ink}>{ASK}</text>
      <Arrow from={[270, 452]} to={[506, 452]} grow={ramp(time, start + 2.4, 1.2)} width={8} />
      <text x={384} y={428} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 3)}>{w.expect}</text>
      <g opacity={ramp(time, start + 4)}>
        <Pizza x={606} y={452} size={52} order={0} baked={1} />
        <text x={690} y={469} fontSize={46} fontWeight={750} fill={color.leaf}>{fill(w.roughly, { n: guess(ASK) })}</text>
      </g>
    </g>
  )
}

const REASONS = ['weather', 'holiday', 'match', 'luck', 'hidden'] as const
/** Pictures on the wall, one for each reason. The last one is covered. */
function Reasons({ time, w }: Part) {
  const start = at('reasons')
  const pictures: Record<(typeof REASONS)[number], ReactNode> = {
    weather: <g><circle r={26} fill="#f2a71b" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M0-36V-47" stroke="#f2a71b" strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 45 + time * 20})`} />)}</g>,
    holiday: <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${-28 + i * 28} ${i === 1 ? -12 : 0})`}><path d="M0 18Q4 34 0 48" stroke={color.inkSoft} strokeWidth={2.5} fill="none" /><ellipse rx={17} ry={21} fill={[color.sauce, color.cheese, color.leaf][i]} /></g>)}</g>,
    match: <g transform={`rotate(${time * 30})`}><circle r={36} fill="#fff" stroke={color.ink} strokeWidth={4} /><path d="M0-15L14-5L9 12H-9L-14-5Z" fill={color.ink} /><path d="M0-15V-34M14-5L32-12M9 12L20 29M-9 12L-20 29M-14-5L-32-12" stroke={color.ink} strokeWidth={4} /></g>,
    luck: <g transform={`rotate(${Math.sin(time * 3) * 10})`}><rect x={-32} y={-32} width={64} height={64} rx={12} fill={color.sauce} />{[[-16, -16], [16, -16], [0, 0], [-16, 16], [16, 16]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={6.5} fill="#fff" />)}</g>,
    hidden: <g><path d="M-58-50H58V46Q44 56 29 46T0 46T-29 46T-58 46Z" fill="#8a5aa8" /><path d="M-29-50V44M0-50V44M29-50V44" stroke="#0d231e" strokeWidth={3} opacity={0.2} /><text y={18} fontSize={56} fontWeight={750} textAnchor="middle" fill="#fff">?</text></g>,
  }
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      {REASONS.map((reason, i) => {
        const shown = ramp(time, start + 0.3 + i * 0.7)
        const x = 280 + i * 146
        return (
          <g key={reason} opacity={shown} transform={`translate(${x} ${150 + (1 - shown) * -20}) rotate(${(1 - shown) * 8})`}>
            <path d="M-40-82L0-116L40-82" stroke={color.woodDark} strokeWidth={4} fill="none" />
            <rect x={-68} y={-84} width={136} height={196} rx={5} fill={color.woodDark} />
            <rect x={-60} y={-76} width={120} height={180} rx={2} fill="#fffdf6" />
            <g transform="translate(0 -14)">{pictures[reason]}</g>
            <text y={86} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{w[reason]}</text>
          </g>
        )
      })}
      <Person x={104} y={364} look={OWNER} time={time} mood={0.2} arms="point" />
      <Bubble x={104} y={146} text={w.reason} opacity={ramp(time, start + 0.8)} />
    </g>
  )
}

function Many({ time, w }: Part) {
  const start = at('reasons')
  return (
    <g>
      {REASONS.map((reason, i) => {
        const x = 110 + i * 185
        const shown = ramp(time, start + 0.5 + i * 0.7)
        return (
          <g key={reason}>
            <Node x={x} y={406} width={168} height={46} size={25} text={reason === 'hidden' ? '?' : w[reason]} dashed={reason === 'hidden'} stroke={reason === 'hidden' ? color.ink : 'none'} fill={reason === 'hidden' ? '#fff' : color.cheese} opacity={shown} />
            <Arrow from={[x, 434]} to={[mix(x, 480, 0.72), 474 + (i % 4 ? 0 : 14)]} grow={shown} width={5} />
          </g>
        )
      })}
      <Pizza x={480} y={502} size={58} order={0} baked={1} steam={time} />
    </g>
  )
}
