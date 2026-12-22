import { clamp, during, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { DiningWall, GuestTable, JobNote, JobSign, KitchenPass, LongShelf, walk, type JobKind } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TABLES = [96, 282, 468] as const
const LOOKS = [3, 5, 4] as const
const HOME = 600
const beside = (table: number) => TABLES[table]! + 84
const LANE = { x: 170, width: 750 }

/** The notes of the second part, in the order in which they get ready. */
const jobs: { kind: JobKind; table: number }[] = [
  { kind: 'pizza', table: 2 }, { kind: 'order', table: 0 }, { kind: 'bill', table: 1 },
  { kind: 'coffee', table: 2 }, { kind: 'pizza', table: 0 }, { kind: 'bill', table: 2 },
]
/** One round: from the shelf to a table and back, in seconds. */
const ROUND = 2.7
const START = at('next') + 0.3

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const old = time < at('small')
  const leaving = clamp((time - at('leave') - 1) / 3.4)

  // Which job is in the waiter's hands, and how many notes have come so far.
  const passed = (time - START) / ROUND
  const round = Math.floor(passed)
  const inRound = passed - round
  const job = passed >= 0 ? jobs[round % jobs.length]! : undefined
  const target = job ? beside(job.table) : HOME
  const move = passed < 0
    ? walk([[at('small'), beside(0)], [at('small') + 0.6, beside(0)], [at('small') + 2.4, HOME]], time, 1)
    : walk([[0, HOME], [0.3, HOME], [1.05, target], [1.65, target], [2.4, HOME], [ROUND, HOME]], inRound * ROUND, 1)
  const carrying = job && inRound > 0.08 && inRound < 0.5
  const waiter = old ? { x: beside(0), walking: false, facing: -1 } : move

  // Three notes stand on the shelf. While one is done, the kitchen adds another.
  const first = passed < 0 ? 0 : inRound > 0.08 ? round + 1 : round
  const shelf = [0, 1, 2].map((i) => {
    const n = first + i
    const born = n < 3 ? at('shelf') + 1.6 + n * 1.3 : START + (n - 2.45) * ROUND
    return { ...jobs[n % jobs.length]!, n, i, shown: ramp(time, born, 0.4) }
  })
  const done = (table: number, kind: JobKind) => passed >= 0 && jobs.some((j, i) => j.table === table && j.kind === kind && passed > i + 0.5)

  return (
    <>
      <DiningWall pictures={[189, 375]} />
      <KitchenPass x={782} width={152}>
        <Cook x={858} time={time} pose={time >= at('shelf') ? 'making' : 'standing'} mood={0.8} />
      </KitchenPass>
      <LongShelf x={644} y={262} width={308} />
      {!old && shelf.map(({ n, i, kind, table, shown }) => (
        <JobNote key={n} x={704 + i * 92} y={262} kind={kind} table={table + 1} opacity={shown} glow={i === 0 && n === first ? ramp(time, START - 0.5, 0.3) : 0} />
      ))}

      {TABLES.map((x, i) => {
        const away = i === 2 && old && time > at('leave') + 1
        const mood = old ? (i === 0 ? 1 : time > at('stay') + 2 ? -0.8 : 0) : 0.8
        const fed = old ? i === 0 && time > at('stay') + 0.6 : done(i, 'pizza') || (i === 1)
        return (
          <GuestTable key={x} x={x} n={i + 1} look={away ? undefined : LOOKS[i]!} time={time} mood={mood} arms={old && i > 0 && time < at('leave') ? 'wave' : 'down'}>
            {fed && <Pizza x={0} y={-6} size={34} order={i} baked={0.9} steam={old ? time : undefined} />}
          </GuestTable>
        )
      })}
      {old && leaving > 0 && <Person x={TABLES[2] + 20 + leaving * 560} y={360} look={LOOKS[2]!} time={time} walking mood={-0.9} />}
      <Person x={waiter.x} y={364} look={WAITER} time={time} mood={old && time > at('leave') + 1.5 ? -0.3 : 0.8} walking={waiter.walking} facing={waiter.facing} arms={carrying ? 'hold' : 'down'} />
      {carrying && <JobNote x={waiter.x} y={318} kind={job.kind} table={job.table + 1} size={0.86} />}

      {old && TABLES.map((x, i) => {
        const kind = (['order', 'order', 'bill'] as const)[i]!
        return <Wish key={x} x={x} kind={kind} opacity={i === 0 ? show('open', 'stay') : i === 2 ? show('open', 'leave') : show('open', 'small')} />
      })}
      <Plate x={560} y={44} size={32} text={w.one} opacity={show('name', 'callback')} />
      <Plate x={560} y={44} size={32} text="Callback" opacity={show('callback', 'loop')} />
      <Plate x={560} y={44} size={32} text="Event loop" opacity={show('loop', 'shelves') + show('recap')} />

      <Board>
        {old && <Waiting time={time} w={w} />}
        <g opacity={show('small', 'shelf')}>
          {([['order', w.order], ['pizza', w.pizza], ['bill', w.bill]] as const).map(([kind, text], i) => (
            <g key={kind} transform={`translate(${170 + i * 310} 454)`} opacity={ramp(time, at('small') + 0.7 + i * 1.5)}>
              <rect x={-138} y={-46} width={276} height={92} rx={10} fill={color.track} />
              <g transform="translate(-100 0) scale(1.35)"><JobSign kind={kind} /></g>
              <text x={-62} y={9} fontSize={fitSize(text, 26, 192)} fontWeight={650} fill={color.ink}>{text}</text>
            </g>
          ))}
        </g>
        <g opacity={show('shelf', 'loop')}>
          <RowLabel y={462}>{w.ready}</RowLabel>
          {shelf.map(({ n, i, kind, table, shown }) => (
            <g key={n} opacity={shown}>
              <rect x={158 + i * 136} y={416} width={122} height={74} rx={9} fill={i === 0 && time > START - 0.5 ? color.cheese : color.track} />
              <g transform={`translate(${194 + i * 136} 454) scale(1.2)`}><JobSign kind={kind} /></g>
              <circle cx={248 + i * 136} cy={453} r={18} fill={color.ink} />
              <text x={248 + i * 136} y={461} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{table + 1}</text>
            </g>
          ))}
          <Arrow from={[584, 453]} to={[640, 453]} opacity={ramp(time, at('next'))} />
          <g opacity={ramp(time, at('next'))}>
            <text x={788} y={404} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{time >= at('callback') ? 'Callback' : w.now}</text>
            <rect x={668} y={416} width={240} height={74} rx={9} fill="#fff" stroke={color.counter} strokeWidth={4} />
            {job && inRound > 0.08 && inRound < 0.92 && (
              <g>
                <g transform="translate(704 454) scale(1.2)"><JobSign kind={job.kind} /></g>
                <text x={738} y={462} fontSize={fitSize(`${w.table} ${job.table + 1}`, 25, 156)} fontWeight={700} fill={color.ink}>{w.table} {job.table + 1}</text>
              </g>
            )}
          </g>
        </g>
        <Loop time={time} w={w} opacity={show('loop', 'shelves') + show('recap')} step={passed < 0 ? 0 : inRound < 0.12 ? 0 : inRound < 0.62 ? 1 : 2} />
        <Shelves time={time} w={w} opacity={show('shelves', 'recap')} />
      </Board>
      <Cut time={time} at={[at('small')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** What a guest wants, in a bubble over their head. */
function Wish({ x, kind, opacity }: { x: number; kind: JobKind; opacity: number }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <Bubble x={x} y={162} text={'\u00a0\u00a0\u00a0\u00a0\u00a0'} />
      <g transform={`translate(${x} 124) scale(0.95)`}><JobSign kind={kind} /></g>
    </g>
  )
}

/** Three tables and how long each of them waits. */
function Waiting({ time, w }: { time: number; w: Words }) {
  const end = at('small')
  const x = (t: number) => LANE.x + (clamp(t, 0, end) / end) * LANE.width
  const gone = at('leave') + 1.6
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const from = i === 0 ? at('stay') : 0
        const stop = i === 2 ? Math.min(time, gone) : time
        const wide = x(stop) - x(from)
        const y = 388 + i * 48
        return (
          <g key={i}>
            <RowLabel y={y + 26}>{w.table} {i + 1}</RowLabel>
            <Track x={LANE.x} y={y} width={LANE.width} height={36} />
            {i === 0 && <rect x={LANE.x} y={y + 2} width={x(Math.min(time, from)) - LANE.x} height={32} rx={6} fill="#fff" stroke={color.muted} strokeWidth={2.5} strokeDasharray="6 5" />}
            {wide > 4 && <rect x={x(from)} y={i ? y + 2 : y} width={wide} height={i ? 32 : 36} rx={6} fill={i ? '#fff' : color.leaf} stroke={i ? color.muted : 'none'} strokeWidth={2.5} strokeDasharray={i ? '6 5' : undefined} />}
            {wide > 130 && <text x={x(from) + 16} y={y + 26} fontSize={23} fontWeight={650} fill={i === 2 && time > gone ? color.sauce : i ? color.inkSoft : '#fff'}>{i === 2 && time > gone ? w.gone : i ? w.waits : w.served}</text>}
            {i === 2 && <Mark x={x(gone) + 26} y={y + 18} r={16} ok={false} opacity={ramp(time, gone)} />}
          </g>
        )
      })}
    </g>
  )
}

/** Take, run, look again: the box of this moment is yellow. */
function Loop({ time, w, opacity, step }: { time: number; w: Words; opacity: number; step: number }) {
  if (opacity <= 0) return null
  const appear = (i: number) => ramp(time, at('loop') + 0.3 + i * 1.5)
  return (
    <g opacity={opacity}>
      {[w.take, w.run, w.look].map((text, i) => (
        <g key={i} opacity={appear(i)}>
          <Node x={166 + i * 314} y={434} width={250} height={66} size={26} text={text} fill={step === i ? color.cheese : color.track} stroke={step === i ? '#d9930d' : 'none'} />
          {i < 2 && <Arrow from={[300 + i * 314, 434]} to={[346 + i * 314, 434]} opacity={appear(i + 1)} />}
        </g>
      ))}
      <path d="M794 474V498Q794 512 780 512H180Q166 512 166 498V482" stroke={color.ink} strokeWidth={4} strokeLinecap="round" fill="none" opacity={appear(3)} />
      <path d="M157 490L166 478L175 490" stroke={color.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={appear(3)} />
    </g>
  )
}

/** Node.js has more than one shelf and looks at them in a fixed order. */
function Shelves({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const turn = Math.floor(Math.max(0, time - at('shelves') - 2.4) / 1) % 3
  const lit = time > at('shelves') + 2.4 ? turn : -1
  return (
    <g opacity={opacity}>
      {[w.timers, w.network, 'setImmediate'].map((text, i) => (
        <g key={i} opacity={ramp(time, at('shelves') + 0.7 + i * 0.6)}>
          <rect x={52 + i * 300} y={386} width={256} height={142} rx={10} fill={lit === i ? '#fff2c4' : color.track} stroke={lit === i ? '#d9930d' : 'none'} strokeWidth={4} />
          <text x={180 + i * 300} y={418} fontSize={fitSize(text, 25, 230)} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
          <rect x={76 + i * 300} y={502} width={208} height={9} rx={4} fill={color.wood} />
          {Array.from({ length: 3 - i }, (_, n) => (
            <g key={n} transform={`translate(${112 + i * 300 + n * 66} 502)`}>
              <rect x={-24} y={-62} width={48} height={62} rx={5} fill="#fffdf6" stroke="#d9c9a2" strokeWidth={2} />
              <path d="M-13-44H13M-13-31H13M-13-18H4" stroke={[color.sauce, color.counter, '#4b6cb0'][i]} strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
        </g>
      ))}
    </g>
  )
}
