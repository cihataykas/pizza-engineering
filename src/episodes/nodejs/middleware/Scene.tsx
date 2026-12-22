import { activeAt, clamp, during, follow, mix, ramp, type Keyframe } from '../../../engine/timeline'
import { Coin } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Flame } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TOP = COUNTER_Y - 6
type Job = 'time' | 'paid' | 'write'
const HELPERS = [196, 344, 492] as const
/** Where the order stops: at the guest, next to each helper, and at the cook. */
const STOPS = [128, 268, 416, 564, 612] as const
const LOOK: Record<Job, number> = { time: 4, paid: 5, write: 6 }

/** How far the order has come, 0 to 4, for every line. Seconds count from the start of the line. */
const through: Keyframe[] = [[0.5, 0], [1.3, 1], [2.3, 1], [2.9, 2], [3.8, 2], [4.4, 3], [5.2, 3], [5.7, 4]]
const trips: Record<string, Keyframe[]> = {
  open: [[0.6, 0], [2.6, 4]],
  check: [[0, 4]],
  burn: [[0, 4]],
  stop: [[0.3, 0], [1, 1], [1.7, 1], [2.3, 2], [3.6, 2], [4.8, 0]],
  order: [[1.5, 0], [2, 1], [2.5, 1], [2.9, 2], [3.7, 2], [4.1, 3], [4.9, 3], [5.6, 0]],
  forget: [[0.3, 0], [0.9, 1], [1.6, 1], [2.2, 2]],
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const cue = activeAt(script.cues, time)
  const since = time - cue.start
  const frames = trips[cue.id] ?? through
  const step = follow(frames, since)
  /** Has the order been with the helper at this place for a moment? */
  const seen = (place: number) => ramp(since, (frames.find(([, value]) => value >= place)?.[0] ?? 99) + 0.35, 0.3)
  const direct = time < at('chain')
  const unpaid = cue.id === 'stop' || cue.id === 'order'
  const single = cue.id === 'same'

  const swap = cue.id === 'order' ? ramp(since, 0.2, 1.1) : 0
  const jobs: Job[] = cue.id === 'order' ? ['time', 'write', 'paid'] : ['time', 'paid', 'write']
  const place = (job: Job) => 1 + jobs.indexOf(job)
  const homeOf = (job: Job) => mix(HELPERS[['time', 'paid', 'write'].indexOf(job)]!, HELPERS[place(job) - 1]!, cue.id === 'order' ? swap : 1)
  const back = unpaid && since > (cue.id === 'stop' ? 3.6 : 4.9)
  const x = mix(STOPS[Math.floor(step)]!, STOPS[Math.min(4, Math.floor(step) + 1)]!, step % 1)
  const sheetX = back ? mix(STOPS[0], STOPS[cue.id === 'stop' ? 2 : 3]!, clamp(step / (cue.id === 'stop' ? 2 : 3))) : x
  const moving = (step % 1) > 0.02
  const asleep = cue.id === 'forget' && since > 2.8

  const asks = [at('check') + 0.4, at('check') + 2, at('check') + 3.8]
  const asking = direct ? asks.filter((ask) => time > ask).length : 0
  const burnt = direct ? clamp((time - at('check')) / (at('burn') + 2 - at('check'))) * 1.9 : 0.4 + (since / 8) * 0.5
  const waiterX = single ? clamp(sheetX - 72, 196, 540) : 0

  return (
    <>
      <PlainWall />
      <OvenAt x={846} scale={0.84} time={time} smoke={direct ? ramp(time, at('burn') + 0.6, 1) : 0}>
        {(direct || step > 3.9 || cue.id === 'next') && <Pizza x={818} y={254} size={48} order={0} baked={burnt} />}
      </OvenAt>
      <Cook x={684} time={time} pose={!direct && step > 3.9 ? 'making' : 'standing'} look={-1} mood={direct ? (time > at('burn') + 0.8 ? -1 : -0.2) : 0.8} />
      {!direct && !single && (['time', 'paid', 'write'] as const).map((job, i) => {
        const busy = Math.abs(step - place(job)) < 0.05
        const born = cue.id === 'chain' ? ramp(since, i * 0.3, 0.4) : 1
        return (
          <g key={job} opacity={born}>
            <Person x={homeOf(job)} y={301} look={LOOK[job]} time={time} mood={asleep && job === 'paid' ? -0.1 : busy && unpaid && job === 'paid' ? -0.5 : 0.7} arms={busy && !(asleep && job === 'paid') ? 'point' : 'down'} walking={swap > 0 && swap < 1 && job !== 'time'} />
          </g>
        )
      })}
      {single && <Person x={waiterX} y={301} look={WAITER} time={time} mood={0.8} walking={moving} arms={moving ? 'down' : 'point'} />}
      <Bench x={direct ? 520 : 146} width={direct ? 216 : 590} />
      {!direct && (['time', 'paid', 'write'] as const).map((job) => (
        <g key={job} transform={`translate(${homeOf(job)} 324)`}>
          <circle r={25} fill="#fffdf6" stroke={color.cheese} strokeWidth={4} />
          <JobIcon job={job} />
        </g>
      ))}
      <Person x={56} y={362} look={3} time={time} mood={(back && since > 4.4) || (asleep && since > 4) || (direct && time > at('burn')) ? -0.8 : 0.6} arms={step < 0.05 || (direct && step < 1) ? 'point' : 'down'} />

      <Order x={direct ? mix(STOPS[0], STOPS[4], clamp(step / 4)) : sheetX} y={step < 1 && !back ? mix(312, TOP, clamp(step * 1.4)) : back ? mix(312, TOP, clamp(step * 1.4)) : TOP}
        stamped={direct ? 0 : seen(1)} paid={direct || cue.id === 'forget' ? 0 : seen(place('paid'))} neat={direct ? 0 : seen(place('write'))} refused={unpaid} />
      {direct && asking > 0 && time < at('burn') + 0.4 && (
        <g>
          <Bubble x={684} y={90} shift={-36} text={'\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0'} />
          <g transform="translate(622 51)"><JobIcon job={(['paid', 'time', 'write'] as const)[Math.min(2, asking - 1)]!} /></g>
          <text x={666} y={62} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text>
        </g>
      )}
      {asleep && (
        <g>
          {[-5.5, 11.5].map((dx) => (
            <g key={dx} transform={`translate(${HELPERS[1] + dx} ${158 + Math.sin(time * 2.2 + 10)})`}>
              <circle r={5} fill="#f0c29c" />
              <path d="M-4 0Q0 4 4 0" stroke={color.ink} strokeWidth={2.4} strokeLinecap="round" fill="none" />
            </g>
          ))}
          <text x={HELPERS[1]} y={108} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.inkSoft} opacity={0.75 + Math.sin(time * 3) * 0.25}>z z z</text>
        </g>
      )}
      <Plate x={190} y={44} size={32} text={single ? w.thread : 'Middleware'} opacity={show('name', 'next') + show('same')} />
      <Plate x={190} y={44} size={32} text="next" opacity={show('next', 'same')} />

      <Board>
        {direct && (
          <g>
            {(['paid', 'time', 'write'] as const).map((job, i) => (
              <g key={job} transform={`translate(${140 + i * 228} 454)`}>
                <rect x={-108} y={-46} width={216} height={92} rx={10} fill={time > asks[i]! ? '#fff2c4' : color.track} stroke={time > asks[i]! ? '#d9930d' : 'none'} strokeWidth={3} />
                <g transform="translate(-68 0) scale(1.15)"><JobIcon job={job} /></g>
                <text x={-34} y={9} fontSize={fitSize(w[job], 25, 100)} fontWeight={700} fill={color.ink}>{w[job]}</text>
                <text x={90} y={13} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('open') + 3 + i * 0.6)}>?</text>
              </g>
            ))}
            <g opacity={ramp(time, at('burn') + 0.8)}>
              <Arrow from={[722, 454]} to={[762, 454]} />
              <Pizza x={840} y={462} size={52} order={0} baked={1.9} />
              <Flame x={840} y={448} size={0.8} time={time} />
              <Mark x={914} y={424} r={20} ok={false} />
            </g>
          </g>
        )}
        <g opacity={show('chain', 'next') + show('forget')}>
          <Chain time={time} w={w} step={step} since={since} jobs={jobs} back={back} named={time >= at('name')} refused={unpaid ? place('paid') : 0} wasted={cue.id === 'order' && since > 5.2} stuck={asleep} single={single} />
        </g>
        <g opacity={show('next', 'forget')}>
          {[w.add, w.pass, w.stop].map((text, i) => (
            <g key={i} transform={`translate(${166 + i * 314} 0)`} opacity={ramp(time, at('next') + 0.4 + i * 1.7)}>
              <rect x={-142} y={386} width={284} height={138} rx={12} fill={['#fff2c4', '#e2f3e8', '#fbe3df'][i]} stroke={['#d9930d', color.leaf, color.sauce][i]} strokeWidth={3} />
              <text y={422} fontSize={fitSize(text, 28, 260)} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>
              <Node x={i === 0 ? 0 : -34} y={476} width={104} height={54} size={24} text="fn" mono fill="#fff" stroke={color.ink} />
              {i === 0 && <g transform="translate(58 452)"><circle r={18} fill="#d9930d" /><path d="M-8 0H8M0-8V8" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></g>}
              {i === 1 && <Arrow from={[28, 476]} to={[108, 476]} stroke={color.leaf} width={6} />}
              {i === 2 && <g><path d="M22 476H72V512H-108V484" stroke={color.sauce} strokeWidth={6} strokeLinejoin="round" fill="none" /><Arrow from={[-108, 496]} to={[-108, 474]} stroke={color.sauce} width={6} /></g>}
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('chain'), at('stop'), at('order'), at('name'), at('same'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

function JobIcon({ job }: { job: Job }) {
  if (job === 'paid') return <Coin x={0} y={-1} r={15} />
  if (job === 'time') return <g><circle r={16} fill="#fff" stroke={color.ink} strokeWidth={4} /><path d="M0-9V0L7 4" stroke={color.sauce} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
  return <path d="M10-17L17-10L-7 14L-16 17L-13 7Z" fill="#4b6cb0" stroke={color.ink} strokeWidth={2.4} strokeLinejoin="round" />
}

/** The order. `x` is its middle, `y` its bottom. Every helper changes one line of it. */
function Order({ x, y, stamped, paid, neat, refused }: { x: number; y: number; stamped: number; paid: number; neat: number; refused: boolean }) {
  const empty = { fill: 'none', stroke: color.muted, strokeWidth: 2, strokeDasharray: '5 4' }
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-37} y={-81} width={80} height={83} rx={5} fill="#0d231e" opacity={0.17} />
      <rect x={-40} y={-84} width={80} height={84} rx={5} fill="#fffdf6" stroke="#d9c9a2" strokeWidth={1.8} />
      <rect x={-40} y={-84} width={80} height={7} rx={3} fill={color.sauce} />
      <rect x={-32} y={-73} width={64} height={20} rx={4} {...empty} opacity={1 - stamped} />
      <g opacity={stamped}>
        <rect x={-33} y={-74} width={66} height={23} rx={4} fill={color.counter} />
        <text className="code" y={-55.5} fontSize={20} fontWeight={700} textAnchor="middle" fill="#fff">19:05</text>
      </g>
      <path d="M-30-37q5-12 9 0t10-2t8-5q5 14 10 2t9 3t10-7" stroke={color.inkSoft} strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={1 - neat} />
      <text y={-31} fontSize={21} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={neat}>Napoli</text>
      <rect x={-32} y={-23} width={64} height={18} rx={4} {...empty} opacity={1 - paid} />
      <g opacity={paid}>
        <Coin x={-14} y={-14} r={10} />
        <Mark x={14} y={-13} r={11} ok={!refused} />
      </g>
    </g>
  )
}

/** The same way on the board: guest, three steps, cook. */
function Chain({ time, w, step, since, jobs, back, named, refused, wasted, stuck, single }: {
  time: number; w: Words; step: number; since: number; jobs: Job[]; back: boolean; named: boolean; refused: number; wasted: boolean; stuck: boolean; single: boolean
}) {
  const names = [named ? w.request : w.guest, ...jobs.map((job) => w[job]), named ? w.answer : w.cook]
  const x = (i: number) => 104 + i * 188
  const reached = back ? refused : step
  return (
    <g>
      {single && <rect x={202} y={394} width={556} height={114} rx={14} fill="none" stroke={color.counter} strokeWidth={5} />}
      {single && <text x={x(2)} y={492} fontSize={fitSize(w.thread, 25, 300)} fontWeight={700} textAnchor="middle" fill={color.counter}>{w.thread}</text>}
      {names.map((name, i) => {
        const outer = i === 0 || i === 4
        const on = reached >= i - 0.02
        const bad = refused === i && refused > 0 && (back || (since > 2.6 && reached >= i))
        return (
          <g key={i}>
            {i > 0 && <Arrow from={[x(i) - 114, 440]} to={[x(i) - 80, 440]} stroke={on ? color.ink : color.muted} opacity={on ? 1 : 0.45} />}
            <Node x={x(i)} y={440} width={148} height={62} size={25} text={name} fill={outer ? (on ? color.counter : color.track) : bad ? '#fbe3df' : on ? color.cheese : color.track} ink={outer && on ? '#fff' : color.ink} stroke={bad ? color.sauce : 'none'} />
            {!outer && on && (step > 0.9 || back) && !bad && !(stuck && i === 2) && <Mark x={x(i) + 66} y={412} r={15} ok={!(wasted && jobs[i - 1] === 'write')} />}
            {bad && <Mark x={x(i) + 66} y={412} r={15} ok={false} />}
            {wasted && jobs[i - 1] === 'write' && <text x={x(i)} y={510} fontSize={fitSize(w.free, 24, 160)} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.free}</text>}
          </g>
        )
      })}
      {back && !wasted && <g opacity={ramp(since, refused === 2 ? 3.6 : 4.9, 0.4)}><path d={`M${x(refused)} 474V506H${x(0)}`} stroke={color.sauce} strokeWidth={5} strokeLinejoin="round" fill="none" /><Arrow from={[x(0), 506]} to={[x(0), 480]} stroke={color.sauce} width={5} /></g>}
      {stuck && (
        <g>
          <text x={x(2)} y={510} fontSize={fitSize(w.forever, 25, 200)} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.forever}</text>
          <g transform={`translate(${x(2) + 74} 408)`}><circle r={17} fill="#fff" stroke={color.sauce} strokeWidth={4} /><path d="M0-10V0" stroke={color.sauce} strokeWidth={4} strokeLinecap="round" transform={`rotate(${time * 200})`} /></g>
        </g>
      )}
    </g>
  )
}
