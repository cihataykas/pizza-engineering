import type { ReactNode } from 'react'
import { fill } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, Track } from '../../../shop/Board'
import { Coin } from '../../../shop/Backroom'
import { DeckOven, deckSlot, Seat, TeamCook } from '../../../shop/DotnetParts'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const tones = [color.sauce, color.leaf, '#d9930d', '#4b6cb0'] as const
const RAIL = { x: 340, y: 26, step: 66 }
const SEATS = [92, 184] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const old = time < at('note')
  const part = old ? 'old' : time < at('name') ? 'new' : time < at('fast') ? 'named' : time < at('recap') ? 'fast' : 'named'
  return (
    <>
      <PlainWall />
      {part === 'old' && <Waiting time={time} />}
      {part === 'new' && <Freed time={time} w={w} />}
      {part === 'named' && <Named time={time} w={w} />}
      {part === 'fast' && <Kneading time={time} />}
      <Plate x={140} y={112} size={27} text="Thread pool" opacity={show('name', 'fast') + show('recap')} />
      <Plate x={540} y={112} size={27} text="Thread" opacity={show('name', 'await')} fill={color.counter} />
      <Plate x={782} y={48} size={30} text="Task" opacity={show('name', 'fast') + show('recap')} />
      <Plate x={440} y={48} size={33} text="await" opacity={show('await', 'fast') + show('recap')} />
      <Board>
        <Lanes time={time} w={w} opacity={time < at('name') ? 1 : 0} />
        <Meaning time={time} opacity={show('name', 'await')} w={w} />
        <Handover time={time} w={w} opacity={show('await', 'many') + show('recap')} />
        <Many time={time} w={w} opacity={show('many', 'fast')} />
        <Honest time={time} w={w} opacity={show('fast', 'recap')} />
      </Board>
      <Cut time={time} at={[at('note'), at('name'), at('fast'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']
interface PartProps { time: number; w: Words }

/** An order with its number, on the rail. */
function Ticket({ x, y, n, opacity = 1 }: { x: number; y: number; n: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-23} y={4} width={50} height={58} rx={4} fill="#0d231e" opacity={0.16} />
      <rect x={-25} width={50} height={58} rx={4} fill="#fffdf6" />
      <rect x={-25} width={50} height={12} rx={4} fill={tones[n - 1]} />
      <text y={45} fontSize={30} fontWeight={800} textAnchor="middle" fill={tones[n - 1]}>{n}</text>
    </g>
  )
}

function Rail({ children }: { children: ReactNode }) {
  return (
    <g>
      <rect x={RAIL.x - 40} y={RAIL.y - 6} width={RAIL.step * 4 + 14} height={10} rx={4} fill="#8da39d" />
      {children}
    </g>
  )
}

/** A pizza in one of the four ovens, with the number of its order on the door. */
function InOven({ n, baked, time, ready = false }: { n: number; baked: number; time: number; ready?: boolean }) {
  const s = deckSlot(n - 1)
  return (
    <g>
      <Pizza x={s.x} y={s.y + 22} size={36} order={n - 1} baked={baked} steam={ready ? time : undefined} />
      <circle cx={s.x - 48} cy={s.y - 34} r={17} fill={tones[n - 1]} stroke="#fff" strokeWidth={2} />
      <text x={s.x - 48} y={s.y - 26} fontSize={23} fontWeight={800} textAnchor="middle" fill="#fff">{n}</text>
      {ready && <Mark x={s.x + 46} y={s.y - 33} ok r={17} />}
    </g>
  )
}

/** The note on an oven door: what comes next. */
function Sticker({ n, opacity, time }: { n: number; opacity: number; time: number }) {
  if (opacity <= 0) return null
  const s = deckSlot(n - 1)
  return (
    <g transform={`translate(${s.x + 34} ${s.y - 28}) rotate(${4 + Math.sin(time * 2 + n) * 2}) scale(${0.7 + opacity * 0.3})`} opacity={opacity}>
      <rect x={-25} y={-20} width={50} height={42} rx={3} fill={color.cheese} stroke="#b98a1f" strokeWidth={2} />
      <path d="M-14 1Q-8-14 3-11Q2 3-14 1ZM16 9Q3 12 1 3Q14-2 16 9Z" fill={color.leaf} />
      <path d="M-14 13H4" stroke={color.ink} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

/** First part: a cook stands in front of the oven until the pizza is ready. */
function Waiting({ time }: { time: number }) {
  const more = ramp(time, at('hire') + 1, 1.4)
  const load = [ramp(time, 0.8, 0.8), ramp(time, 1.6, 0.8)]
  const slow = clamp(time / 24)
  return (
    <g>
      <Rail>
        {[1, 2].map((n) => <Ticket key={n} x={RAIL.x + (n - 1) * RAIL.step} y={RAIL.y} n={n} opacity={1 - load[n - 1]!} />)}
        {[3, 4].map((n) => <Ticket key={n} x={RAIL.x + (n - 3) * RAIL.step} y={RAIL.y - (1 - ramp(time, at('third') + 0.5 + (n - 3) * 0.8)) * 60} n={n} opacity={ramp(time, at('third') + 0.5 + (n - 3) * 0.8) * (1 - ramp(more, 0.8, 0.2))} />)}
      </Rail>
      <DeckOven time={time} on={[load[0]!, load[1]!, 0.12 + (more > 0.95 ? 0.9 : 0), 0.12 + (more > 0.95 ? 0.9 : 0)]}>
        {[1, 2].map((n) => load[n - 1]! > 0.9 && <InOven key={n} n={n} baked={slow} time={time} />)}
        {more > 0.95 && [3, 4].map((n) => <InOven key={n} n={n} baked={0.1} time={time} />)}
      </DeckOven>
      {[1, 2].map((n) => load[n - 1]! <= 0.9 && <Pizza key={n} x={mix(n === 1 ? 570 : 480, deckSlot(n - 1).x, load[n - 1]!)} y={mix(292, deckSlot(n - 1).y + 22, load[n - 1]!)} size={34} order={n - 1} />)}
      <TeamCook x={480} n={2} time={time} mood={time > at('third') ? -0.3 : 0.1} facing={1} pose={load[1]! < 0.9 ? 'hold' : 'down'} />
      <TeamCook x={572} n={1} time={time} mood={time > at('third') ? -0.3 : 0.1} facing={1} pose={load[0]! < 0.9 ? 'hold' : 'down'} />
      {more > 0 && [3, 4].map((n, i) => <TeamCook key={n} x={mix(-60, 300 - i * 92, more)} n={n as 3 | 4} time={time} mood={0} walking={more < 1} opacity={1} />)}
      {more > 0.9 && [3, 4].map((n, i) => (
        <g key={n}>
          {[0, 1, 2].map((k) => <Coin key={k} x={300 - i * 92 - 26 + k * 26} y={126 - Math.sin(clamp((time - at('hire') - 2.6 - k * 0.2) / 0.5) * Math.PI) * 14} r={13} opacity={ramp(time, at('hire') + 2.5 + k * 0.2, 0.3)} />)}
        </g>
      ))}
    </g>
  )
}

/** One trip of a cook: from the bench to the oven and back. */
interface Trip { cook: 1 | 2; order: number; go: number; put: number; back: number }
const trips: Trip[] = [
  { cook: 1, order: 1, go: at('note') - 2, put: at('note') + 0.8, back: at('note') + 3.4 },
  { cook: 2, order: 2, go: at('note') - 2, put: at('note') + 1.5, back: at('note') + 4.1 },
  { cook: 1, order: 3, go: at('take') + 0.9, put: at('take') + 2.2, back: at('take') + 3.1 },
  { cook: 2, order: 4, go: at('take') + 0.3, put: at('take') + 1.7, back: at('take') + 3.6 },
]
const TAKE = at('ready') + 1.6
const STAND = [478, 560] as const

function cookAt(cook: 1 | 2, time: number) {
  const seat = SEATS[cook - 1]!
  if (cook === 2 && time >= TAKE) {
    const go = ramp(time, TAKE, 1.2)
    const back = ramp(time, TAKE + 2, 1)
    return { x: mix(mix(seat, STAND[1], go), 424, back), sit: 1 - ramp(time, TAKE, 0.3), walking: (go > 0 && go < 1) || (back > 0 && back < 1), holds: time < TAKE + 1.5 ? 0 : 1 }
  }
  const trip = trips.findLast((t) => t.cook === cook && time >= t.go)!
  const go = ramp(time, trip.go, 1.1)
  const back = ramp(time, trip.back, 1.1)
  return { x: mix(mix(seat, STAND[cook - 1]!, go), seat, back), sit: Math.max(1 - ramp(time, trip.go, 0.3), ramp(time, trip.back + 1.1, 0.3)), walking: (go > 0 && go < 1) || (back > 0 && back < 1), holds: time < trip.put ? trip.order : 0 }
}

function Freed({ time, w }: PartProps) {
  const cooks = [cookAt(1, time), cookAt(2, time)] as const
  const rung = time >= at('ready') + 0.3
  const taken = time >= TAKE + 1.5
  const inOven = trips.filter((t) => time >= t.put + 0.3)
  const basil = ramp(time, TAKE + 2.8, 0.5)
  return (
    <g>
      <Rail>
        {[3, 4].map((n) => <Ticket key={n} x={RAIL.x + (n - 3) * RAIL.step} y={RAIL.y} n={n} opacity={1 - ramp(time, trips[n - 1]!.go + 0.3, 0.4)} />)}
      </Rail>
      <DeckOven time={time} on={[1, 2, 3, 4].map((n) => (inOven.some((t) => t.order === n) && !(n === 1 && taken) ? 1 : 0.12))}>
        {inOven.map((t) => !(t.order === 1 && taken) && (
          <g key={t.order}>
            <InOven n={t.order} baked={clamp((time - t.put) / (at('ready') - at('note')) * 0.95)} time={time} />
            <Sticker n={t.order} opacity={ramp(time, t.put + 1, 0.3)} time={time} />
          </g>
        ))}
        {rung && !taken && (
          <g stroke={color.cheese} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.6 + Math.sin(time * 14) * 0.4}>
            <path d={`M${deckSlot(0).x - 70} ${deckSlot(0).y - 58}l-10-12M${deckSlot(0).x - 48} ${deckSlot(0).y - 62}v-14M${deckSlot(0).x - 26} ${deckSlot(0).y - 58}l10-12`} />
          </g>
        )}
      </DeckOven>
      <Seat x={40} width={200} />
      <Plate x={140} y={116} size={25} text={w.bench} fill={color.leaf} />
      {basil > 0 && <Table x={306} width={70} />}
      {([1, 2] as const).map((n) => {
        const c = cooks[n - 1]!
        return (
          <g key={n}>
            <TeamCook x={c.x} n={n} time={time} mood={0.8} facing={c.x > 380 ? 1 : c.walking ? -1 : 1} walking={c.walking} sit={c.sit} pose={c.holds ? 'hold' : 'down'} />
            {c.holds > 0 && !(n === 2 && basil > 0) && <Pizza x={c.x} y={290} size={34} order={c.holds - 1} baked={n === 2 && time > TAKE ? 0.9 : 0.05} />}
          </g>
        )
      })}
      {basil > 0 && (
        <g>
          <Pizza x={341} y={250} size={36} order={0} baked={0.9} steam={time} />
          <g fill={color.leaf} opacity={basil}><path d="M331 246Q337 234 347 239Q345 250 331 246ZM357 254Q345 256 343 248Q354 243 357 254Z" /></g>
          <Mark x={341} y={196} ok r={19} opacity={ramp(time, TAKE + 3.2)} />
        </g>
      )}
    </g>
  )
}

/** Third part: the same kitchen with its real names. The two cooks take turns for all four ovens. */
function Named({ time }: PartProps) {
  const t = (time - at('name')) % 9
  // One comes back while the other one goes. 0 is the bench, 1 is the oven.
  const first = 1 - ramp(t, 0.6, 1.1) + ramp(t, 5, 1.1)
  const second = ramp(t, 0.6, 1.1) - ramp(t, 5, 1.1)
  return (
    <g>
      <DeckOven time={time} on={[1, 1, 1, 1]}>
        {[1, 2, 3, 4].map((n) => (
          <g key={n}>
            <InOven n={n} baked={0.3 + n * 0.14} time={time} />
            <Sticker n={n} opacity={n === 1 ? ramp(t, 2.6, 0.3) * (1 - ramp(t, 7.4, 0.3)) : 1} time={time} />
          </g>
        ))}
      </DeckOven>
      <Seat x={40} width={200} />
      {[first, second].map((out, i) => (
        <TeamCook key={i} x={mix(SEATS[i]!, STAND[1], out)} n={i ? 2 : 1} time={time} mood={0.8} facing={(i === 0) === (t < 4) && out > 0 && out < 1 ? -1 : 1} walking={out > 0 && out < 1} sit={out === 0 ? 1 : 0} pose={out === 1 ? 'point' : 'down'} />
      ))}
    </g>
  )
}

/** Baking needs no cook. Kneading does. */
function Kneading({ time }: { time: number }) {
  const t = time - at('fast')
  return (
    <g>
      <DeckOven time={time} on={[1, 1, 0.12, 0.12]}>
        <InOven n={1} baked={clamp(t / 7)} time={time} />
        <Sticker n={1} opacity={1} time={time} />
        <InOven n={2} baked={clamp(t / 7)} time={time} />
        <Sticker n={2} opacity={1} time={time} />
      </DeckOven>
      <Seat x={40} width={200} />
      <TeamCook x={SEATS[0]} n={1} time={time} mood={0.8} sit={1} />
      <TeamCook x={430} y={312} n={2} time={time} mood={0.2} pose="make" facing={0} />
      <Bench x={330} width={200} />
      <ellipse cx={430 + Math.sin(time * 7) * 4} cy={246} rx={44 + Math.sin(time * 7) * 6} ry={15 - Math.sin(time * 7) * 2} fill={color.dough} stroke="#d9b577" strokeWidth={2.5} />
    </g>
  )
}

const LANE = { x: 156, width: 776, short: 650 }

/** What each cook does with the time. */
function Lanes({ time, w, opacity }: PartProps & { opacity: number }) {
  const old = time < at('note')
  const from = old ? 0 : at('note')
  const end = old ? at('note') : at('name')
  const width = old ? LANE.short : LANE.width
  const x = (t: number) => LANE.x + clamp((t - from) / (end - from)) * width
  const now = x(time)
  const jobs = old
    ? [[{ n: 1, a: 0, b: 1.8 }], [{ n: 2, a: 0, b: 2.6 }]]
    : [1, 2].map((cook) => [
      ...trips.filter((t) => t.cook === cook).map((t) => ({ n: t.order, a: Math.max(t.go, from), b: t.back + 0.5 })),
      ...(cook === 2 ? [{ n: 1, a: TAKE, b: TAKE + 3.4 }] : []),
    ])
  return (
    <g opacity={opacity}>
      {jobs.map((list, i) => {
        const y = 392 + i * 68
        const name = fill(w.cook, { n: i + 1 })
        const last = list.at(-1)!
        return (
          <g key={i}>
            <text x={28} y={y + 35} fontSize={fitSize(name, 25, 118)} fontWeight={700} fill={color.ink}>{name}</text>
            <Track x={LANE.x} y={y} width={width} height={52} />
            {old && now > x(last.b) && (
              <g>
                <rect x={x(last.b) + 2} y={y + 2} width={Math.max(0, now - x(last.b) - 4)} height={48} rx={6} fill="#fbfdfc" stroke={color.sauce} strokeWidth={3} strokeDasharray="8 6" />
                {now - x(last.b) > 140 && <text x={x(last.b) + 14} y={y + 35} fontSize={fitSize(w.waits, 26, 118)} fontWeight={700} fill={color.sauce}>{w.waits}</text>}
              </g>
            )}
            {!old && list.map((job, k) => {
              const until = Math.min(now, x(list[k + 1]?.a ?? end))
              const start = x(job.b)
              return until - start > 96 && <text key={k} x={start + 14} y={y + 35} fontSize={fitSize(w.free, 24, 90)} fontWeight={650} fill={color.leaf}>{w.free}</text>
            })}
            {list.map((job, k) => {
              const right = Math.min(now, x(job.b))
              return right > x(job.a) && (
                <g key={k}>
                  <rect x={x(job.a)} y={y} width={right - x(job.a)} height={52} rx={7} fill={tones[job.n - 1]} />
                  {right - x(job.a) > 34 && <text x={(x(job.a) + right) / 2} y={y + 36} fontSize={29} fontWeight={800} textAnchor="middle" fill="#fff">{job.n}</text>}
                </g>
              )
            })}
          </g>
        )
      })}
      {time >= at('third') && old && [3, 4].map((n, i) => <g key={n} opacity={ramp(time, at('third') + 0.5 + i * 0.8)}><circle cx={858 + i * 52} cy={452} r={21} fill={tones[n - 1]} stroke="#fff" strokeWidth={4} /><text x={858 + i * 52} y={461} fontSize={26} fontWeight={800} textAnchor="middle" fill="#fff">{n}</text></g>)}
    </g>
  )
}

/** Which picture stands for which word. */
function Meaning({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('name')
  return (
    <g opacity={opacity}>
      {[[fill(w.cook, { n: 1 }), 'Thread'], [w.bench, 'Thread pool'], [w.note, 'Task']].map(([shop, real], i) => (
        <g key={i} transform={`translate(${32 + i * 304} 0)`} opacity={0.2 + ramp(t, 0.5 + i * 1.7) * 0.8}>
          <rect y={388} width={288} height={138} rx={10} fill={color.track} />
          {i === 0 && <g transform="translate(56 458) scale(0.9)"><path d="M-26 28V6Q-44 1-36-14Q-28-27-14-20Q0-35 14-20Q28-27 36-14Q44 1 26 6V28Z" fill="#fff" stroke={color.ink} strokeWidth={3} /><text y={22} fontSize={26} fontWeight={800} textAnchor="middle" fill={color.ink}>1</text></g>}
          {i === 1 && <path d="M22 470H90M32 470V490M80 470V490M22 446H90M32 446V470M80 446V470" stroke={color.woodDark} strokeWidth={8} strokeLinecap="round" />}
          {i === 2 && <g transform="translate(56 458)"><rect x={-28} y={-24} width={56} height={48} rx={4} fill={color.cheese} stroke="#b98a1f" strokeWidth={3} /><path d="M-15 1Q-8-16 4-12Q3 4-15 1Z" fill={color.leaf} /><path d="M-15 13H12" stroke={color.ink} strokeWidth={4} strokeLinecap="round" /></g>}
          <text x={112} y={440} fontSize={fitSize(shop!, 24, 160)} fontWeight={600} fill={color.inkSoft}>{shop}</text>
          <text x={112} y={482} fontSize={fitSize(real!, 30, 166)} fontWeight={800} fill={color.ink}>{real}</text>
        </g>
      ))}
    </g>
  )
}

/** One job, two threads: the first goes away, any other one carries on. */
function Handover({ time, w, opacity }: PartProps & { opacity: number }) {
  const from = time >= at('recap') ? at('recap') : at('await')
  const p = clamp((time - from - 0.4) / 4.6)
  const parts = [{ a: 0, b: 0.25, fill: color.leaf, text: 'Thread 1' }, { a: 0.25, b: 0.72, fill: '', text: w.waits }, { a: 0.72, b: 1, fill: '#8a5aa8', text: 'Thread 2' }]
  const x = (v: number) => 60 + v * 840
  return (
    <g opacity={opacity}>
      <Track x={60} y={424} width={840} height={66} />
      {parts.map((part) => {
        const right = Math.min(part.b, p)
        if (right <= part.a) return null
        return (
          <g key={part.text}>
            <rect x={x(part.a) + 2} y={426} width={Math.max(0, (right - part.a) * 840 - 4)} height={62} rx={8} fill={part.fill || '#fbfdfc'} stroke={part.fill ? 'none' : color.muted} strokeWidth={3} strokeDasharray="8 6" />
            {right >= part.b - 0.02 && <text x={x((part.a + part.b) / 2)} y={467} fontSize={fitSize(part.text, 27, (part.b - part.a) * 800)} fontWeight={700} textAnchor="middle" fill={part.fill ? '#fff' : color.inkSoft}>{part.text}</text>}
          </g>
        )
      })}
      {p > 0.25 && <Node x={x(0.25)} y={400} text="await" size={24} width={90} height={36} fill={color.ink} ink="#fff" opacity={ramp(p, 0.25, 0.06)} />}
      {p > 0.3 && <Arrow from={[x(0.3), 494]} to={[x(0.42), 520]} stroke={color.leaf} width={5} opacity={ramp(p, 0.3, 0.1)} />}
      {p > 0.3 && <text x={x(0.44)} y={527} fontSize={24} fontWeight={700} fill={color.leaf} opacity={ramp(p, 0.3, 0.1)}>Thread 1: {w.free}</text>}
    </g>
  )
}

/** The same two threads, two requests before and sixteen now. */
function Many({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('many')
  const count = Math.min(16, Math.floor(Math.max(0, t - 2) * 5))
  return (
    <g opacity={opacity}>
      <text x={330} y={404} fontSize={fitSize(w.threads, 24, 150)} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{w.threads}</text>
      <text x={670} y={404} fontSize={fitSize(w.requests, 24, 200)} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{w.requests}</text>
      {[w.before, 'await'].map((name, i) => (
        <g key={name} transform={`translate(0 ${442 + i * 60})`}>
          <text x={48} y={9} fontSize={fitSize(name, 27, 170)} fontWeight={750} fill={color.ink}>{name}</text>
          {[0, 1].map((k) => (
            <g key={k} transform={`translate(${304 + k * 52} 0)`}>
              <circle r={21} fill={color.counter} />
              <text y={9} fontSize={25} fontWeight={800} textAnchor="middle" fill="#fff">{k + 1}</text>
            </g>
          ))}
          <Arrow from={[402, 0]} to={[446, 0]} />
          {Array.from({ length: i ? 16 : 2 }, (_, k) => (i === 0 ? t > 0.6 : k < count) && <rect key={k} x={468 + k * 28} y={-19} width={22} height={38} rx={5} fill={tones[k % 4]} />)}
        </g>
      ))}
    </g>
  )
}

/** Waiting can be given away. Work cannot. */
function Honest({ time, w, opacity }: PartProps & { opacity: number }) {
  const p = clamp((time - at('fast') - 0.4) / 5)
  return (
    <g opacity={opacity}>
      {[w.bake, w.knead].map((name, i) => {
        const y = 392 + i * 68
        return (
          <g key={name}>
            <text x={36} y={y + 35} fontSize={fitSize(name, 27, 130)} fontWeight={700} fill={color.ink}>{name}</text>
            <Track x={180} y={y} width={560} height={52} />
            <rect x={180} y={y} width={560 * p} height={52} rx={7} fill={i ? color.sauce : '#d9930d'} />
            {p > 0.4 && <text x={200} y={y + 35} fontSize={26} fontWeight={700} fill="#fff">{i ? fill(w.cook, { n: 2 }) : w.oven}</text>}
            <Node x={844} y={y + 26} width={170} height={48} size={26} text={i ? w.busy : w.free} fill={i ? '#fbe3df' : '#e2f3e8'} stroke={i ? color.sauce : color.leaf} opacity={ramp(p, 0.4, 0.2)} />
          </g>
        )
      })}
    </g>
  )
}
