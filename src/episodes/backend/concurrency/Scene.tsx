import type { ReactNode } from 'react'
import { between, clamp, follow, mix, ramp, type Keyframe, type Lang } from '../../../engine/timeline'
import { Axis, Bar, Board, BOARD, minuteX, Now, RowLabel } from '../../../shop/Board'
import {
  Clock, Counter, COUNTER_Y, CUSTOMER_X, Oven, OVEN_SLOTS, Plate, SPOT, STAGE, Tickets, Wall,
} from '../../../shop/Kitchen'
import { color, minutes, orderColor } from '../../../shop/palette'
import { Cook, Customer } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import type { SceneProps } from '../../types'
import { concurrentCode, sequentialCode } from './code'
import {
  cookPosition, isWaiting, oneAtATime, ORDERS, pizzaAt, switching, type Job, type Plan,
} from './kitchen'
import { script } from './script'

const { at } = script
const slow = oneAtATime()
const fast = switching()

const words = {
  en: {
    cook: 'Cook', oven: 'Oven', cook1: 'Cook 1', cook2: 'Cook 2', wait: 'waiting', saved: '12 min saved',
    request: 'request', thread: 'thread', database: 'database', databaseRow: 'Database', oneByOne: 'One by one', usual: 'usual', switches: 'Switches',
  },
  tr: {
    cook: 'Aşçı', oven: 'Fırın', cook1: '1. aşçı', cook2: '2. aşçı', wait: 'bekliyor', saved: '12 dk kazandık',
    request: 'istek', thread: 'thread', database: 'veritabanı', databaseRow: 'Veritabanı', oneByOne: 'Sırayla', usual: 'normal', switches: 'Geçişler',
  },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

/** Pizzas land with the customer a moment after they leave the oven. */
const SERVED = 0.7

/** A little before opening time: every order is still on paper. */
const BEFORE = -0.5

/** Which kitchen minute to show at each second of the episode. */
const slowMinute: Keyframe[] = [
  [at('first-prep') + 0.3, BEFORE],
  [at('first-prep') + 0.6, 0],
  [at('first-bake'), 2],
  [at('the-rest'), 8],
  [at('slow-total') - 0.6, slow.total + SERVED],
]
const fastMinute: Keyframe[] = [
  [at('overlap') - 0.3, BEFORE],
  [at('overlap'), 0],
  [at('overlap-more'), 4],
  [at('come-out'), 6],
  [at('fast-total') - 0.4, fast.total + SERVED],
  // Play it once more to look closely at the cook's hands.
  [at('one-pair-of-hands') - 0.001, fast.total + SERVED],
  [at('one-pair-of-hands'), 0],
  [at('parallel') - 0.5, 6.6],
  [at('mapping') - 0.001, 6.6],
  // One order on paper, one on the counter, one in the oven.
  [at('mapping'), 3],
  [at('no-idle') + 0.4, 3],
  [at('code'), fast.total + SERVED],
  [at('speed') - 0.001, fast.total + SERVED],
  [at('speed'), 3],
  [at('limit') - 0.001, 3],
  [at('limit'), 6],
  [at('recap') - 0.001, 6],
  [at('recap'), fast.total + SERVED],
]

/** Moments where the kitchen starts over. A short dip hides the jump. */
const cuts = ['again', 'one-pair-of-hands', 'parallel', 'mapping', 'speed', 'limit', 'recap'].map(at)
const dip = (time: number) => Math.max(0, ...cuts.map((cut) => 1 - Math.abs(time - cut) / 0.35))

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const unit = minutes[lang]
  const during = (from: string, to?: string) => between(time, at(from), to ? at(to) : script.duration + 1)

  const plan = time < at('again') ? slow : fast
  const minute = follow(plan === slow ? slowMinute : fastMinute, time)
  const twoCooks = time >= at('parallel') && time < at('mapping')
  const crowded = time >= at('limit') && time < at('recap')

  return (
    <>
      <Wall />
      {twoCooks ? (
        <TwoCooks time={time} />
      ) : (
        <Shop time={time} minute={minute} plan={plan} crowded={crowded} unit={unit} />
      )}

      <Plate x={429} y={58} size={38} text="Concurrency" opacity={during('name', 'one-pair-of-hands')} />
      <Plate x={429} y={58} size={38} text="Parallelism" opacity={during('parallel', 'mapping')} />
      <Plate x={429} y={58} size={38} text="Concurrency" opacity={during('recap')} />

      <Labels time={time} w={w} cookX={mix(SPOT.counter, SPOT.oven, cookPosition(plan, minute))} />

      {twoCooks ? (
        <TwoCooksBoard now={(time - at('parallel') - 0.5) / 2} w={w} unit={unit} />
      ) : (
        <PlanBoard plan={plan} now={minute} w={w} unit={unit} computer={time >= at('mapping')}>
          <Saved time={time} w={w} />
        </PlanBoard>
      )}
      <SwitchBoard opacity={during('speed', 'limit')} amount={(time - at('speed')) / 6} w={w} />
      <SlowDatabase opacity={during('limit', 'recap')} amount={ramp(time, at('limit') + 0.8, 5)} w={w} unit={unit} />
      <Compare opacity={during('recap')} grow={ramp(time, at('recap') + 0.4, 2)} w={w} unit={unit} />

      <CodePanel opacity={during('code', 'speed')} time={time - at('code')} w={w} />
      <rect width={STAGE.width} height={STAGE.height} fill={color.paper} opacity={dip(time)} />
    </>
  )
}

function Shop({ time, minute, plan, crowded, unit }: {
  time: number; minute: number; plan: Plan; crowded: boolean; unit: string
}) {
  const position = cookPosition(plan, minute)
  const places = plan.jobs.map((job) => pizzaAt(job, minute).place)
  const finished = minute >= plan.total
  const pose = isWaiting(plan, minute) ? 'waiting' : places.includes('counter') && position < 0.05 ? 'making' : 'standing'
  const inOven = plan.jobs.filter((_, i) => places[i] === 'oven')
  const outside = plan.jobs.filter((_, i) => places[i] === 'counter' || places[i] === 'served')

  return (
    <g>
      <Tickets visible={crowded ? [3, 4, 5, 6, 7, 8, 9, 10] : ORDERS.filter((i) => places[i] === 'ticket')} />
      <Clock minute={clamp(minute, 0, plan.total)} unit={unit} />
      {ORDERS.map((i) => (
        <Customer key={i} x={CUSTOMER_X[i]} order={i} time={time} happy={places[i] === 'served' ? 1 : 0} />
      ))}
      <Cook
        x={mix(SPOT.counter, SPOT.oven, position)}
        time={time}
        pose={finished ? 'standing' : pose}
        look={mix(0, 1, position)}
      />
      <Counter />
      <Oven time={time} smoke={crowded ? 1 : 0}>
        {inOven.map((job) => (
          <PizzaInOven key={job.order} job={job} minute={minute} plan={plan} />
        ))}
      </Oven>
      {outside.map((job) => (
        <PizzaOutside key={job.order} job={job} minute={minute} plan={plan} />
      ))}
    </g>
  )
}

const slotX = (plan: Plan, order: number) => OVEN_SLOTS[plan === slow ? 1 : order] ?? OVEN_SLOTS[1]

function PizzaInOven({ job, minute, plan }: { job: Job; minute: number; plan: Plan }) {
  const { progress } = pizzaAt(job, minute)
  return <Pizza x={slotX(plan, job.order)} y={252} size={26} order={job.order} baked={progress} />
}

function PizzaOutside({ job, minute, plan }: { job: Job; minute: number; plan: Plan }) {
  const { place, progress } = pizzaAt(job, minute)
  if (place === 'counter') {
    // The pizza rides along with the cook for the last steps to the oven.
    const carried = clamp(cookPosition(plan, minute))
    const leaving = minute > job.prep + 1 ? carried : 0
    // No dough on the counter until the cook is back from the oven.
    if (progress < 0.5 && carried > 0.2) return null
    return (
      <Pizza
        x={mix(SPOT.counter, SPOT.oven + 40, leaving)}
        y={COUNTER_Y - 12}
        size={mix(42, 30, leaving)}
        order={job.order}
        made={clamp(progress / 0.8)}
      />
    )
  }
  const home = CUSTOMER_X[job.order as 0 | 1 | 2]
  const arc = Math.sin(progress * Math.PI) * 34
  return (
    <Pizza
      x={mix(slotX(plan, job.order), home, progress)}
      y={mix(252, 300 + job.order * 7, progress) - arc}
      size={mix(26, 31, progress)}
      order={job.order}
      baked={1}
    />
  )
}

function TwoCooks({ time }: { time: number }) {
  const made = clamp((time - at('parallel') - 0.5) / 4)
  const pose = made < 1 ? 'making' : 'standing'
  return (
    <g>
      <Tickets visible={[2]} />
      {ORDERS.map((i) => (
        <Customer key={i} x={CUSTOMER_X[i]} order={i} time={time} happy={0} />
      ))}
      <Cook x={360} time={time} pose={pose} />
      <Cook x={568} time={time} pose={pose} seed={2.4} scarf="#e0a326" skin="#8a5a3c" />
      <Counter />
      <Oven time={time} />
      <Pizza x={360} y={COUNTER_Y - 12} size={42} order={0} made={made} />
      <Pizza x={568} y={COUNTER_Y - 12} size={42} order={1} made={made} />
    </g>
  )
}

/** Swaps shop words for computer words, one at a time. */
function Labels({ time, w, cookX }: { time: number; w: Words; cookX: number }) {
  const from = at('mapping')
  const end = at('code')
  return (
    <>
      <Plate x={528} y={64} text={w.request} opacity={between(time, from + 0.8, at('no-idle') + 1)} />
      <Plate x={cookX} y={322} text={w.thread} opacity={between(time, from + 2.6, end)} />
      <Plate x={818} y={322} text={w.database} opacity={between(time, from + 4.6, end)} />
    </>
  )
}

const LANES = [434, 455, 476] as const

function PlanBoard({ plan, now, w, unit, computer, children }: {
  plan: Plan; now: number; w: Words; unit: string; computer: boolean; children?: ReactNode
}) {
  // Gaps in the cook's row are the minutes spent waiting.
  const gaps = plan.jobs.map((job, i) => ({ from: job.bake, to: plan.jobs[i + 1]?.prep ?? plan.total }))
  return (
    <Board>
      <Axis unit={unit} />
      <RowLabel y={414}>{computer ? 'Thread' : w.cook}</RowLabel>
      <RowLabel y={471}>{computer ? w.databaseRow : w.oven}</RowLabel>
      {plan.jobs.map((job) => (
        <g key={job.order}>
          <Bar from={job.prep} to={job.bake} now={now} y={392} height={30} order={job.order} label={`${job.order + 1}`} />
          <Bar from={job.bake} to={job.done} now={now} y={LANES[job.order]!} height={18} order={job.order} />
        </g>
      ))}
      {gaps.filter((gap) => gap.to > gap.from).map((gap) => (
        <Bar key={gap.from} from={gap.from} to={gap.to} now={now} y={392} height={30} label={w.wait} hollow />
      ))}
      {now > 0 && now < plan.total && <Now minute={now} />}
      {children}
    </Board>
  )
}

function Saved({ time, w }: { time: number; w: Words }) {
  const show = between(time, at('fast-total') + 0.8, at('one-pair-of-hands'))
  if (show <= 0) return null
  const [a, b] = [minuteX(12), minuteX(24)]
  return (
    <g opacity={show}>
      <path d={`M${b - 4} 442H${a + 10}M${a + 22} 432L${a + 10} 442L${a + 22} 452`} stroke={color.counter} strokeWidth={4} fill="none" />
      <text x={(a + b) / 2} y={426} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.counter}>
        {w.saved}
      </text>
    </g>
  )
}

function TwoCooksBoard({ now, w, unit }: { now: number; w: Words; unit: string }) {
  return (
    <Board>
      <Axis unit={unit} />
      <RowLabel y={418}>{w.cook1}</RowLabel>
      <RowLabel y={466}>{w.cook2}</RowLabel>
      <Bar from={0} to={2} now={now} y={394} height={34} order={0} label="1" />
      <Bar from={0} to={2} now={now} y={442} height={34} order={1} label="2" />
      {now > 0 && now < 2 && <Now minute={now} />}
    </Board>
  )
}

/** One stretch of time cut into thinner and thinner turns. */
function SwitchBoard({ opacity, amount, w }: { opacity: number; amount: number; w: Words }) {
  if (opacity <= 0) return null
  const turns = 3 * 2 ** Math.floor(clamp(amount) * 6)
  const width = (24 * BOARD.minute) / turns
  return (
    <Board opacity={opacity}>
      <RowLabel y={462}>{w.switches}</RowLabel>
      {Array.from({ length: turns }, (_, i) => (
        <rect key={i} x={BOARD.left + i * width} y={420} width={width} height={66} fill={orderColor[(i % 3) as 0 | 1 | 2]} />
      ))}
    </Board>
  )
}

function SlowDatabase({ opacity, amount, w, unit }: { opacity: number; amount: number; w: Words; unit: string }) {
  if (opacity <= 0) return null
  const now = amount * 20
  return (
    <Board opacity={opacity}>
      <Axis unit={unit} />
      <RowLabel y={455}>{w.databaseRow}</RowLabel>
      {[414, 437, 460].map((y, i) => (
        <Bar key={y} from={0} to={20} now={now} y={y} height={20} order={i} />
      ))}
      <path d={`M${minuteX(6)} 402V486`} stroke={color.ink} strokeWidth={3} strokeDasharray="6 5" />
      <text x={minuteX(6)} y={396} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.ink}>
        {w.usual}
      </text>
    </Board>
  )
}

function Compare({ opacity, grow, w, unit }: { opacity: number; grow: number; w: Words; unit: string }) {
  if (opacity <= 0) return null
  const row = (y: number, total: number, fill: string) => (
    <g>
      <rect x={BOARD.left + 30} y={y} width={total * 26 * grow} height={38} rx={4} fill={fill} />
      <text x={BOARD.left + 44 + total * 26 * grow} y={y + 28} fontSize={26} fontWeight={700} fill={color.ink}>
        {Math.round(total * grow)} {unit}
      </text>
    </g>
  )
  return (
    <Board opacity={opacity}>
      <RowLabel y={426}>{w.oneByOne}</RowLabel>
      <RowLabel y={486}>Concurrency</RowLabel>
      {row(398, slow.total, '#9db2ac')}
      {row(458, fast.total, color.counter)}
    </Board>
  )
}

function CodePanel({ opacity, time, w }: { opacity: number; time: number; w: Words }) {
  if (opacity <= 0) return null
  const now = clamp((time - 1.5) / 6) * 18
  const minute = 21
  const side = (x: number, title: string, source: string, starts: number[]) => (
    <g transform={`translate(${x} 0)`}>
      <text y={82} fontSize={28} fontWeight={700} fill={color.cheese}>
        {title}
      </text>
      <text className="code" fontSize={21} fill={color.paper} xmlSpace="preserve">
        {source.split('\n').map((line, i) => (
          <tspan key={i} x={0} y={136 + i * 34}>
            {line}
          </tspan>
        ))}
      </text>
      {starts.map((start, i) => (
        <g key={i}>
          <rect y={290 + i * 48} width={18 * minute} height={34} rx={4} fill="#24453e" />
          <rect
            x={start * minute}
            y={290 + i * 48}
            width={clamp(now - start, 0, 6) * minute}
            height={34}
            rx={4}
            fill={orderColor[i as 0 | 1 | 2]}
          />
        </g>
      ))}
    </g>
  )
  return (
    <g opacity={opacity}>
      <rect width={STAGE.width} height={STAGE.height} fill={color.ink} />
      {side(48, w.oneByOne, sequentialCode, [0, 6, 12])}
      <path d="M480 56V432" stroke="#35564e" strokeWidth={2} />
      {side(528, 'Concurrent', concurrentCode, [0, 0, 0])}
    </g>
  )
}
