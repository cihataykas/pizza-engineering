import { clamp, during, ease, follow, mix, ramp } from '../../../engine/timeline'
import { formatNumber } from '../../../engine/language'
import { JobFolder } from '../../../shop/AndroidParts'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { HelperCook } from '../../../shop/Machine'
import { color, orderColor } from '../../../shop/palette'
import { Cook } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall, SteelOven } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const FOLDER = [84, 264, 444]
const PLACE = [174, 354, 534]
const OVEN = 824
const TOP = COUNTER_Y - 7

type Step = 'none' | 'todo' | 'now' | 'wait' | 'done'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const marked = time >= at('mark')
  const n = at('next')
  const r = at('resume')
  const s = at('suspend')
  const many = time >= at('many') && time < at('mark')
  const wall = time >= at('thread') && time < at('scope')
  const heavy = time >= at('heavy') && time < at('recap')
  const again = time >= at('recap')

  const x = follow([
    [at('mark') + 0.3, 622], [at('mark') + 1.3, PLACE[0]!], [n + 0.1, PLACE[0]!], [n + 0.6, PLACE[1]!], [n + 1.9, PLACE[1]!], [n + 2.4, PLACE[2]!], [r + 1, PLACE[2]!], [r + 2, PLACE[0]!],
    [s + 3.2, PLACE[0]!], [s + 3.9, PLACE[1]!], [at('thread') - 0.01, PLACE[1]!], [at('thread'), 622], [at('heavy') - 0.01, 622], [at('heavy'), PLACE[1]!],
    [at('recap') - 0.01, PLACE[1]!], [at('recap'), PLACE[0]!],
  ], time, ease)
  const making = (time > n + 0.6 && time < n + 1.9) || (time > n + 2.4 && time < n + 3.7) || (time > r + 2.3 && time < r + 4.8)
    || (time > s + 4 && time < s + 5.4) || heavy || (again && time > at('recap') + 3)

  // Where each pizza is: 0 on the counter, 1 in the oven.
  const inOven = [
    time < r + 0.01 ? 1 : 1 - ramp(time, r + 1.1, 0.9),
    time < n + 1.9 ? 0 : time < s ? ramp(time, n + 1.9, 0.6) : 1 - ramp(time, s + 2.9, 0.9),
    time < n + 3.6 ? 0 : ramp(time, n + 3.6, 0.6),
  ]
  const made = [1, ramp(time, n + 0.6, 1.2), ramp(time, n + 2.4, 1.2)]
  const ribbons = [
    marked ? ramp(time, at('mark') + 1.9, 0.8) * (1 - ramp(time, r + 2, 0.4)) : 0,
    ramp(time, n + 1.5, 0.4) * (1 - ramp(time, s + 3.6, 0.4)),
    ramp(time, n + 3.3, 0.4),
  ]
  const steps = (job: number): Step[] => {
    if (job === 0) return time < r + 0.6 ? ['done', 'wait', 'todo'] : time < r + 2.2 ? ['done', 'done', 'todo'] : time < r + 4.8 ? ['done', 'done', 'now'] : ['done', 'done', 'done']
    if (time < n) return ['todo', 'todo', 'todo']
    const begin = job === 1 ? n + 0.6 : n + 2.4
    return time < begin ? ['todo', 'todo', 'todo'] : time < begin + 1.2 ? ['now', 'todo', 'todo'] : ['done', 'wait', 'todo']
  }
  const arrived = (job: number) => job === 0 || marked ? 1 : ramp(time, at('stuck') + 0.4 + (job - 1) * 1.2)
  const ring = Math.max(0, 1 - Math.abs(time - r - 0.9) / 0.7)
  const cancelled = ramp(time, at('scope') + 4.2)
  const list = time < at('suspend') && !many
  const status = !marked ? w.stuck : making ? w.works : time < at('mark') + 3 ? w.works : w.free
  const plain = !wall && !heavy && !many

  return (
    <>
      <PlainWall />
      {wall && <Archive time={time} />}
      {many && (
        <g>
          {Array.from({ length: 30 }, (_, i) => {
            const row = Math.floor(i / 10)
            return <HelperCook key={i} x={52 + (i % 10) * 64 + (row % 2) * 22} y={78 + row * 68} time={time} seed={i} size={0.74} mood={-0.3} opacity={ramp(time, at('many') + 0.3 + i * 0.12, 0.3)} />
          })}
        </g>
      )}
      {!many && <Cook x={x} time={time} pose={making ? 'making' : !marked ? 'waiting' : ribbons[0]! > 0 && ribbons[0]! < 1 ? 'holding' : 'standing'} look={!marked || wall ? 1 : 0} mood={!marked ? -0.4 : heavy ? 0 : 0.9} />}
      <Bench x={24} width={650} />
      <SteelOven x={OVEN} time={time} degrees={280}>
        {inOven.map((inside, i) => inside > 0.98 && (i === 0 || marked) && !(cancelled > 0.5 && plain && time < at('heavy')) && <Pizza key={i} x={(i - 1) * 44} y={0} size={25} order={i} baked={0.7} />)}
        {wall && [0, 1].map((i) => <Pizza key={`more${i}`} x={(i - 1) * 44} y={0} size={25} order={i} baked={0.7} />)}
      </SteelOven>
      {ring > 0 && (
        <g stroke={color.cheese} strokeWidth={7} strokeLinecap="round" fill="none" opacity={ring}>
          <path d={`M${OVEN - 106} 160Q${OVEN - 122} 190 ${OVEN - 106} 220M${OVEN + 106} 160Q${OVEN + 122} 190 ${OVEN + 106} 220M${OVEN - 60} 138Q${OVEN} 118 ${OVEN + 60} 138`} />
        </g>
      )}
      {plain && FOLDER.map((fx, i) => (
        <g key={i}>
          <JobFolder x={fx} y={TOP} n={i + 1} tone={orderColor[i]} ribbon={ribbons[i]} done={steps(i).filter((step) => step === 'done').length} opacity={arrived(i) * (time >= at('scope') && time < at('heavy') ? 1 - cancelled * 0.6 : 1)} />
          {time >= at('scope') && time < at('heavy') && <Mark x={fx} y={TOP - 46} r={24} ok={false} opacity={ramp(time, at('scope') + 4.2 + i * 0.25)} />}
          {i === 0 && time > r + 4.8 && time < at('scope') && <Mark x={fx + 42} y={TOP - 92} r={18} ok opacity={ramp(time, r + 4.8)} />}
        </g>
      ))}
      {plain && !(cancelled > 0) && inOven.map((inside, i) => {
        if (inside > 0.98 || made[i]! <= 0 || (i > 0 && !marked)) return null
        return <Pizza key={i} x={mix(PLACE[i]!, OVEN + (i - 1) * 44, inside)} y={mix(TOP - 5, 216, inside) - Math.sin(inside * Math.PI) * 80} size={mix(40, 25, inside)} order={i} made={made[i]} baked={i === 0 || time > s ? 0.9 : 0.1} />
      })}
      {time >= at('scope') && time < at('heavy') && (
        <g opacity={ramp(time, at('scope') + 0.5) * (1 - cancelled * 0.4)}>
          <rect x={26} y={138} width={482} height={122} rx={12} fill="none" stroke="#4b6cb0" strokeWidth={6} strokeDasharray="14 9" />
          <Plate x={267} y={112} size={29} text="Scope" fill="#4b6cb0" />
        </g>
      )}
      {heavy && (
        <g>
          <ellipse cx={PLACE[1]} cy={TOP + 3} rx={150} ry={9} fill="#0d231e" opacity={0.2} />
          <path d={`M${PLACE[1]! - 146} ${TOP + 4}Q${PLACE[1]! - 160} ${TOP - 22} ${PLACE[1]! - 70} ${TOP - 25 - Math.sin(time * 7) * 3}T${PLACE[1]! + 80} ${TOP - 24 + Math.sin(time * 7) * 3}Q${PLACE[1]! + 158} ${TOP - 20} ${PLACE[1]! + 146} ${TOP + 4}Z`} fill={color.dough} stroke="#d9b577" strokeWidth={3} />
          <JobFolder x={90} y={TOP} n={4} tone="#8a5aa8" done={1} />
        </g>
      )}
      <Plate x={446} y={52} size={34} text="Coroutine" opacity={show('name', 'suspend') + show('recap')} />
      <Plate x={446} y={52} size={34} text={time < s + 3.2 ? 'Suspend' : 'Resume'} opacity={show('suspend', 'thread')} />
      <Plate x={646} y={54} size={28} text="Thread" opacity={show('thread', 'scope')} />

      <Board>
        <g opacity={list ? 1 : 0}>
          {[0, 1, 2].map((job) => <Row key={job} job={job} steps={steps(job)} ribbon={ribbons[job]!} w={w} opacity={arrived(job)} />)}
          <text x={826} y={420} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.cook}</text>
          <Node x={826} y={468} width={186} height={62} size={29} text={status} fill={!marked ? '#fbe3df' : status === w.free ? '#e2f3e8' : color.cheese} stroke={!marked ? color.sauce : status === w.free ? color.leaf : '#d9930d'} />
        </g>
        <g opacity={show('many', 'mark')}>
          <text x={210} y={478} fontSize={66} fontWeight={750} textAnchor="middle" fill={color.sauce}>{1 + Math.round(clamp((time - at('many') - 0.3) / 3.7) * 29)}</text>
          <text x={310} y={468} fontSize={34} fontWeight={650} fill={color.ink}>{w.cooks}</text>
          <Mark x={860} y={456} r={30} ok={false} opacity={ramp(time, at('many') + 4)} />
        </g>
        <Pause time={time} w={w} start={s} opacity={show('suspend', 'thread')} />
        <Pause time={time} w={w} start={at('recap') - 0.6} opacity={show('recap')} short />
        <g opacity={show('thread', 'scope')}>
          <RowLabel y={424}>Thread</RowLabel>
          <Node x={214} y={415} width={56} height={52} size={32} text="1" fill={color.counter} ink="#fff" />
          <RowLabel y={492}>{w.waiting}</RowLabel>
          <text x={186} y={497} fontSize={40} fontWeight={750} fill={color.ink}>{formatNumber(Math.round(10 ** (1 + 3 * ramp(time, at('thread') + 1.6, 3))), lang)}</text>
          <g fill={color.sauce}>
            {Array.from({ length: Math.round(180 * ramp(time, at('thread') + 1.6, 3)) }, (_, i) => <path key={i} d={`M${350 + Math.floor(i / 5) * 16} ${434 + (i % 5) * 18}h10v13l-5-4l-5 4Z`} />)}
          </g>
        </g>
        <g opacity={show('scope', 'heavy')}>
          <rect x={130} y={384} width={700} height={144} rx={14} fill={cancelled > 0.5 ? '#f2f4f3' : '#dbe4f5'} stroke="#4b6cb0" strokeWidth={5} strokeDasharray={cancelled > 0.5 ? '12 9' : undefined} />
          <text x={480} y={418} fontSize={26} fontWeight={700} textAnchor="middle" fill="#3a558d">{w.screen} = Scope</text>
          {[0, 1, 2].map((i) => (
            <Node key={i} x={250 + i * 230} y={474} width={190} height={62} size={cancelled > 0.5 ? 26 : 31} text={cancelled > 0.5 ? w.cancelled : `${i + 1}`} fill={cancelled > 0.5 ? '#fff' : orderColor[i]} ink={cancelled > 0.5 ? color.sauce : '#fff'} stroke={cancelled > 0.5 ? color.sauce : 'none'} dashed={cancelled > 0.5} />
          ))}
        </g>
        <g opacity={show('heavy', 'recap')}>
          <RowLabel y={430}>{w.waiting}</RowLabel>
          <RowLabel y={498}>{w.heavy}</RowLabel>
          {[0, 1].map((i) => (
            <g key={i}>
              <Track x={210} y={398 + i * 68} width={620} height={50} />
              <rect x={210} y={398 + i * 68} width={620 * ramp(time, at('heavy') + 0.6 + i * 1.8, 1.8)} height={50} rx={7} fill={i ? color.sauce : '#fff'} stroke={i ? 'none' : color.leaf} strokeWidth={3} strokeDasharray={i ? undefined : '8 6'} />
              <text x={520} y={432 + i * 68} fontSize={27} fontWeight={700} textAnchor="middle" fill={i ? '#fff' : color.leaf} opacity={ramp(time, at('heavy') + 1.8 + i * 1.8)}>{i ? w.busy : w.idle}</text>
              <Mark x={876} y={423 + i * 68} r={22} ok={i === 0} opacity={ramp(time, at('heavy') + 2 + i * 1.9)} />
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('many'), at('mark'), at('thread'), at('scope'), at('heavy'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** One job: three steps, and a ribbon where it stopped. */
function Row({ job, steps, ribbon, w, opacity }: { job: number; steps: Step[]; ribbon: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const y = 404 + job * 50
  const look = {
    none: ['none', 'none', color.ink], todo: [color.track, 'none', color.inkSoft], now: [color.cheese, '#d9930d', color.ink],
    wait: ['#fff', color.sauce, color.ink], done: ['#e2f3e8', color.leaf, color.ink],
  } as const
  return (
    <g opacity={opacity}>
      <circle cx={52} cy={y} r={20} fill={orderColor[job]} />
      <text x={52} y={y + 9} fontSize={25} fontWeight={750} textAnchor="middle" fill="#fff">{job + 1}</text>
      {steps.map((step, i) => (
        <g key={i}>
          <Node x={182 + i * 208} y={y} width={180} height={42} size={25} text={w.steps[i]!} fill={look[step][0]} stroke={look[step][1]} ink={look[step][2]} dashed={step === 'wait'} />
          {step === 'done' && <Mark x={182 + i * 208 + 82} y={y - 12} r={12} ok />}
        </g>
      ))}
      {ribbon > 0 && <path d={`M${480} ${y - 24}h16v${46 * ribbon}l-8-8l-8 8Z`} fill={color.sauce} />}
    </g>
  )
}

/** Work, a pause without a thread, and work again. */
function Pause({ time, w, start, opacity, short = false }: { time: number; w: Words; start: number; opacity: number; short?: boolean }) {
  if (opacity <= 0) return null
  const grown = clamp((time - start - 0.6) / (short ? 3.6 : 4.4))
  const part = (from: number, to: number) => clamp((grown - from) / (to - from))
  const bar = { left: 80, unit: 800 }
  const at1 = bar.left + 0.3 * bar.unit
  const at2 = bar.left + 0.66 * bar.unit
  return (
    <g opacity={opacity}>
      <rect x={bar.left} y={440} width={bar.unit} height={64} rx={8} fill={color.track} />
      <rect x={bar.left} y={440} width={0.3 * bar.unit * part(0, 0.3)} height={64} rx={8} fill={color.counter} />
      {grown > 0.3 && <rect x={at1 + 4} y={442} width={Math.max(0, 0.36 * bar.unit * part(0.3, 0.66) - 8)} height={60} rx={8} fill="#fff" stroke={color.sauce} strokeWidth={3} strokeDasharray="9 7" />}
      {grown > 0.66 && <rect x={at2} y={440} width={0.34 * bar.unit * part(0.66, 1)} height={64} rx={8} fill={color.counter} />}
      <text x={bar.left + 0.15 * bar.unit} y={482} fontSize={28} fontWeight={700} textAnchor="middle" fill="#fff" opacity={part(0.2, 0.3)}>{w.work}</text>
      <text x={(at1 + at2) / 2} y={482} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.sauce} opacity={part(0.5, 0.6)}>{w.wait}</text>
      <text x={at2 + 0.17 * bar.unit} y={482} fontSize={28} fontWeight={700} textAnchor="middle" fill="#fff" opacity={part(0.88, 0.96)}>{w.work}</text>
      {[[at1, 'suspend', 0.3], [at2, 'resume', 0.66]].map(([x, text, from], i) => grown > Number(from) && (
        <g key={i}>
          <text x={Number(x)} y={400} fontSize={27} fontWeight={750} textAnchor="middle" fill={i ? color.leaf : color.sauce}>{text}</text>
          <Arrow from={[Number(x), 408]} to={[Number(x), 438]} stroke={i ? color.leaf : color.sauce} width={5} />
        </g>
      ))}
    </g>
  )
}

/** A wall full of small jobs that wait. */
function Archive({ time }: { time: number }) {
  const count = Math.round(39 * ramp(time, at('thread') + 1, 3))
  return (
    <g>
      {[0, 1, 2].map((row) => <rect key={row} x={20} y={78 + row * 76} width={540} height={9} rx={3} fill={color.woodDark} />)}
      {Array.from({ length: count }, (_, i) => {
        const x = 32 + (i % 13) * 40
        const y = 78 + Math.floor(i / 13) * 76
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M0-52H12L16-47H34V0H0Z" fill={['#d8412f', '#2b8a57', '#d9930d', '#4b6cb0', '#8a5aa8'][(i * 7) % 5]} />
            <rect x={4} y={-42} width={27} height={38} rx={2} fill="#fffdf6" />
            <path d="M18-56H27V-24L22.5-29L18-24Z" fill="#8f2a1d" />
          </g>
        )
      })}
    </g>
  )
}
