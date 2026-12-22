import { fill } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, Track } from '../../../shop/Board'
import { TeamCook } from '../../../shop/DotnetParts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Bubble, Cut, Mark, Plate } from '../../../shop/Labels'
import { DoughTub } from '../../../shop/Machine'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TOP = COUNTER_Y - 12
const WALL = 606

type Words = (typeof words)['en']
interface PartProps { time: number; w: Words }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const old = time < at('back')
  return (
    <>
      {old ? <OneCook time={time} w={w} /> : <TwoRooms time={time} w={w} />}
      <Plate x={782} y={38} size={27} text="Background service" opacity={show('name', 'crash') + show('recap')} />
      <Board>
        <OneLane time={time} w={w} opacity={old ? 1 : 0} />
        <TwoLanes time={time} w={w} opacity={show('back', 'use') + show('stop', 'crash') + show('recap')} />
        <Uses time={time} w={w} opacity={show('use', 'stop')} />
        <PowerCut time={time} w={w} opacity={show('crash', 'recap')} />
      </Board>
      <Cut time={time} at={[at('back'), at('name'), at('crash'), at('recap')]} />
    </>
  )
}

/** A sign that hangs on the wall. */
function DoorSign({ x, y, text, shut }: { x: number; y: number; text: string; shut: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-34 0L0-24L34 0" fill="none" stroke={color.inkSoft} strokeWidth={3} />
      <rect x={-60} width={120} height={44} rx={7} fill={shut ? color.sauce : color.leaf} />
      <text y={31} fontSize={fitSize(text, 26, 104)} fontWeight={750} textAnchor="middle" fill="#fff">{text}</text>
    </g>
  )
}

/** First part: one cook, one tub. */
function OneCook({ time, w }: PartProps) {
  const empty = at('empty')
  const taken = Math.min(3, Math.floor((time + 0.4) / 1.9))
  const full = time < empty ? 1 - taken * 0.3 - ramp((time + 0.4) % 1.9, 0, 0.3) * 0.02 : Math.max(0, 0.1 - ramp(time, empty, 0.6))
  const kneading = time > empty + 1.6
  const served = Math.max(0, taken - 1)
  const crowd = time >= at('queue')
  const looks = [0, 1, 4, 5]
  return (
    <g>
      <PlainWall />
      <OvenAt x={838} scale={0.84} time={time} heat={kneading ? 0.5 : 1}>
        {!kneading && <Pizza x={818} y={258} size={44} order={taken} baked={(time % 1.9) / 1.9} />}
      </OvenAt>
      <DoorSign x={90} y={42} text={w.open} shut={false} />
      <TeamCook x={478} y={312} n={1} time={time} mood={kneading ? -0.5 : 0.7} pose="make" facing={0} />
      <Bench x={370} width={330} />
      <DoughTub x={624} y={TOP + 1} width={120} full={Math.max(0, full)} time={time} />
      {kneading
        ? <ellipse cx={478 + Math.sin(time * 7) * 4} cy={TOP - 10} rx={44 + Math.sin(time * 7) * 6} ry={15 - Math.sin(time * 7) * 2} fill={color.dough} stroke="#d9b577" strokeWidth={2.5} />
        : <Pizza x={478} y={TOP - 4} size={40} order={taken} made={clamp(((time + 0.4) % 1.9) / 1.4)} />}
      {looks.map((look, i) => {
        const late = i === 3
        const come = late ? ramp(time, at('queue') + 0.4, 1) : 1
        return (come > 0 && (
          <g key={look}>
            <Person x={mix(-60, 318 - i * 86, come)} y={360} look={look} time={time} mood={kneading ? (crowd ? -0.8 : -0.2) : 0.7} walking={come < 1} arms={!kneading && i < served ? 'hold' : 'down'} />
            {i < served && !crowd && !kneading && <Pizza x={318 - i * 86} y={290} size={27} order={i} baked={0.9} />}
          </g>
        ))
      })}
      <Bubble x={232} y={184} shift={0} text={w.when} size={27} opacity={ramp(time, at('queue') + 2)} />
      <Mark x={624} y={150} ok={false} r={20} opacity={kneading ? 1 : 0} />
    </g>
  )
}

/** The work of cook 2. */
function backAt(time: number) {
  if (time < at('full')) return { works: true, full: clamp(0.2 + (time - at('back')) / 8), leaves: 0 }
  if (time < at('close')) {
    const t = time - at('full')
    return { works: t > 4.6, full: t < 4.6 ? 1 - ramp(t, 3, 1.2) * 0.35 : 0.65 + (t - 4.6) * 0.1, leaves: 0 }
  }
  if (time < at('name')) return { works: time < at('close') + 4.4, full: 0.9 + ramp(time, at('close') + 4) * 0.1, leaves: ramp(time, at('close') + 5, 0.4) }
  if (time >= at('stop') && time < at('crash')) return { works: time < at('stop') + 4.6, full: 0.9 + ramp(time, at('stop') + 4.2) * 0.1, leaves: ramp(time, at('stop') + 5, 0.4) }
  if (time >= at('crash') && time < at('recap')) return { works: time < at('crash') + 1.4, full: 0.85, leaves: 0 }
  return { works: (time % 7) < 4.8, full: 0.75 + Math.sin(time * 0.9) * 0.15, leaves: 0 }
}

/** Second part: the same shop with a room behind the wall. */
function TwoRooms({ time, w }: PartProps) {
  const back = backAt(time)
  const closing = (time >= at('close') && time < at('name')) || (time >= at('stop') && time < at('crash'))
  const from = time >= at('stop') ? at('stop') : at('close')
  const shut = closing && time > from + 0.6
  const cut = time >= at('crash') && time < at('recap')
  const dark = cut ? ramp(time, at('crash') + 1.4, 0.2) : 0
  const cycle = (time % 3.2) / 3.2
  const n = Math.floor(time / 3.2)
  const guests = !shut
  const looks = [0, 1, 4]
  const ball = back.works ? (time % 1.7) / 1.7 : 0
  return (
    <g>
      <PlainWall width={WALL} />
      <PlainWall x={WALL} width={960 - WALL} tint="#f7dfc0" />
      <DoorSign x={90} y={42} text={shut ? w.closed : w.open} shut={shut} />
      <TeamCook x={418} y={312} n={1} time={time} mood={dark > 0.5 ? -0.3 : 0.8} pose={shut || dark > 0.5 ? 'down' : 'make'} facing={0} />
      <TeamCook x={810} y={312} n={2} time={time} mood={dark > 0.5 ? -0.7 : 0.8} pose={back.works ? 'make' : back.leaves > 0.5 ? 'wave' : 'down'} facing={back.works ? 0 : -1} />
      <Bench x={320} width={206} />
      <Bench x={706} width={214} />
      {back.works && <ellipse cx={810 + Math.sin(time * 7) * 4} cy={TOP - 10} rx={42 + Math.sin(time * 7) * 6} ry={14 - Math.sin(time * 7) * 2} fill={color.dough} stroke="#d9b577" strokeWidth={2.5} />}
      <rect x={WALL - 11} width={22} height={150} fill={color.counterDark} />
      <rect x={WALL - 11} y={COUNTER_Y - 2} width={22} height={104} fill={color.counterDark} />
      <rect x={WALL - 80} y={COUNTER_Y - 6} width={160} height={14} rx={5} fill={color.wood} />
      <DoughTub x={WALL} y={COUNTER_Y - 5} width={126} full={clamp(back.full)} time={time} />
      {ball > 0.55 && <circle cx={mix(770, WALL + 20, (ball - 0.55) / 0.45)} cy={mix(TOP - 14, 192, (ball - 0.55) / 0.45) - Math.sin(((ball - 0.55) / 0.45) * Math.PI) * 50} r={13} fill={color.dough} stroke="#d9b577" strokeWidth={2} />}
      {!shut && dark < 0.5 && <Pizza x={418} y={TOP - 4} size={40} order={n % 3} made={clamp(cycle * 1.4)} />}
      {shut && <g fill="#fff" opacity={0.9}><path d={`M352 ${TOP + 1}Q360 ${TOP - 18} 378 ${TOP - 10}T398 ${TOP + 1}Z`} fill="#7fb3c9" /></g>}
      {guests && [0, 1, 2].map((i) => {
        // Every guest gets a pizza in turn, and eats it while the others get theirs.
        const age = ((n - i + 300) % 3) + cycle - 0.8
        const eats = age > 0 && age < 1.7
        return (
          <g key={i}>
            <Person x={252 - i * 88} y={360} look={looks[i]!} time={time} mood={dark > 0.5 ? 0 : 0.8} arms={eats ? 'hold' : 'down'} />
            {eats && <Pizza x={252 - i * 88} y={290} size={28 * (1 - Math.max(0, age - 0.4) * 0.55)} order={i} baked={0.9} />}
          </g>
        )
      })}
      {closing && shut && <Person x={214} y={360} look={OWNER} time={time} mood={0.7} arms="point" />}
      <Bubble x={214} y={146} shift={44} text={w.stop} size={27} opacity={closing ? ramp(time, from + 1) * (1 - ramp(time, from + 5.6)) : 0} />
      <Mark x={896} y={160} ok r={22} opacity={closing ? back.leaves : 0} />
      <Plate x={872} y={80} size={22} text={w.rests} fill={color.leaf} opacity={time >= at('full') && time < at('close') && !back.works ? 1 : 0} />
      <Plate x={706} y={38} size={25} text={w.back} fill={color.counter} opacity={during(script, time, 'back', 'name')} />
      {cut && <Thoughts time={time} dark={dark} />}
    </g>
  )
}

/** The lights go out. Dough and paper are still there, the thought is not. */
function Thoughts({ time, dark }: { time: number; dark: number }) {
  const forgot = ramp(time, at('crash') + 2, 0.6)
  return (
    <g>
      <rect width={960} height={368} fill="#0d1b2a" opacity={dark * 0.62} />
      {dark > 0.5 && <DoughTub x={WALL} y={COUNTER_Y - 5} width={126} full={0.85} time={0} />}
      <g opacity={1 - forgot * 0.75}>
        <circle cx={760} cy={128} r={7} fill="#fff" /><circle cx={748} cy={108} r={11} fill="#fff" />
        <rect x={644} y={20} width={166} height={78} rx={34} fill="#fff" stroke={forgot > 0.5 ? color.sauce : 'none'} strokeWidth={3} strokeDasharray="8 7" />
        {forgot < 0.5
          ? <Envelope x={727} y={59} />
          : <text x={727} y={75} fontSize={44} fontWeight={800} textAnchor="middle" fill={color.sauce}>?</text>}
      </g>
      <Note x={896} y={34} width={104} height={96} tone={color.leaf} opacity={ramp(time, at('crash') + 4.4)}>
        <Envelope x={0} y={52} />
      </Note>
    </g>
  )
}

function Envelope({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x={-30} y={-20} width={60} height={42} rx={5} fill="#fff6d8" stroke={color.ink} strokeWidth={4} />
      <path d="M-28-17L0 6L28-17" fill="none" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
    </g>
  )
}

/** Everything in one line: pizza, pizza, pizza, and then dough. */
function OneLane({ time, w, opacity }: PartProps & { opacity: number }) {
  const end = at('back')
  const x = (t: number) => 170 + clamp(t / end) * 758
  const start = at('empty') + 1.6
  const name = fill(w.cook, { n: 1 })
  return (
    <g opacity={opacity}>
      {[name, w.guests].map((text, i) => (
        <g key={text}>
          <text x={32} y={427 + i * 68} fontSize={fitSize(text, 26, 128)} fontWeight={700} fill={color.ink}>{text}</text>
          <Track x={170} y={392 + i * 68} width={758} height={52} />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => {
        const a = i * 1.9
        const b = Math.min(a + 1.9, start)
        if (time <= a) return null
        const right = Math.min(x(time), x(b))
        return (
          <g key={i}>
            <rect x={x(a) + 1} y={392} width={Math.max(0, right - x(a) - 3)} height={52} rx={6} fill={color.leaf} />
            {right - x(a) > 54 && <Pizza x={(x(a) + right) / 2} y={418} size={19} order={i % 3} baked={0.8} />}
            {time > b && <g><circle cx={x(b) - 36} cy={486} r={20} fill="#e2f3e8" stroke={color.leaf} strokeWidth={3} /><Pizza x={x(b) - 36} y={487} size={13} order={i % 3} baked={0.8} /></g>}
          </g>
        )
      })}
      {time > start && (
        <g>
          <rect x={x(start)} y={392} width={x(time) - x(start)} height={52} rx={6} fill="#c98a2b" />
          {x(time) - x(start) > 110 && <text x={x(start) + 18} y={427} fontSize={27} fontWeight={700} fill="#fff">{w.dough}</text>}
          <rect x={x(start) + 2} y={462} width={Math.max(0, x(time) - x(start) - 4)} height={48} rx={6} fill="#fff" stroke={color.sauce} strokeWidth={3} strokeDasharray="8 6" />
          {x(time) - x(start) > 130 && <text x={x(start) + 18} y={495} fontSize={fitSize(w.wait, 27, 150)} fontWeight={700} fill={color.sauce}>{w.wait}</text>}
        </g>
      )}
    </g>
  )
}

/** Both kinds of work beside each other. */
function TwoLanes({ time, w, opacity }: PartProps & { opacity: number }) {
  const last = time >= at('recap')
  const named = time >= at('name')
  const stopping = time >= at('stop') && !last
  const from = last ? at('recap') : stopping ? at('stop') : named ? at('name') : at('back')
  const seconds = last || stopping || named ? 7 : at('name') - at('back')
  const p = clamp((time - from) / seconds)
  const X = 206
  const W = 720
  const signal = stopping ? 0.16 : !named ? (at('close') + 0.8 - at('back')) / seconds : 2
  const finish = stopping ? 0.66 : !named ? (at('close') + 4.4 - at('back')) / seconds : 2
  const parts = !named
    ? [[0, (at('full') - at('back')) / seconds, 1], [(at('full') - at('back')) / seconds, (at('full') + 4.6 - at('back')) / seconds, 0], [(at('full') + 4.6 - at('back')) / seconds, finish, 1]]
    : stopping ? [[0, finish, 1]] : [[0, 0.28, 1], [0.28, 0.5, 0], [0.5, 0.78, 1], [0.78, 1, 0]]
  const blocks = stopping ? 9 : 16
  const names = named ? [w.requests, w.service] : [fill(w.cook, { n: 1 }), fill(w.cook, { n: 2 })]
  return (
    <g opacity={opacity}>
      {names.map((name, i) => (
        <g key={name}>
          <text x={32} y={435 + i * 62} fontSize={fitSize(name, 26, 162)} fontWeight={700} fill={color.ink}>{name}</text>
          <Track x={X} y={402 + i * 62} width={W} height={48} />
        </g>
      ))}
      {Array.from({ length: blocks }, (_, i) => {
        const a = i / blocks
        const b = (i + 1) / blocks
        const right = Math.min(b, p)
        return right > a && a < signal - 0.02 && (
          <g key={i}>
            <rect x={X + a * W + 1} y={402} width={Math.max(0, (Math.min(right, signal) - a) * W - 3)} height={48} rx={6} fill={color.leaf} />
            {right === b && b <= signal && <Pizza x={X + ((a + b) / 2) * W} y={427} size={14} order={i % 3} baked={0.8} />}
          </g>
        )
      })}
      {parts.map(([a, b, works], i) => {
        const right = Math.min(b!, p)
        if (right <= a!) return null
        const width = (right - a!) * W - 3
        const text = works ? (stopping ? w.finish : named ? '' : w.dough) : w.rests
        return (
          <g key={i}>
            <rect x={X + a! * W + 1} y={464} width={Math.max(0, width)} height={48} rx={6} fill={works ? '#c98a2b' : '#fff'} stroke={works ? 'none' : color.muted} strokeWidth={3} strokeDasharray="8 6" />
            {width > 138 && text && <text x={X + a! * W + (stopping ? 140 : 16)} y={497} fontSize={fitSize(text, 25, Math.min(width - 26, 190))} fontWeight={700} fill={works ? '#fff' : color.inkSoft} opacity={stopping && width < 330 ? 0 : 1}>{text}</text>}
          </g>
        )
      })}
      {named && !stopping && <Flag x={X} text={w.start} tone={color.leaf} />}
      {p > signal && <Flag x={X + signal * W} text={named ? w.end : w.closed} tone={color.sauce} />}
      {p > finish && <Mark x={X + finish * W + 26} y={488} ok r={19} />}
    </g>
  )
}

/** A line through both lanes, with a word on top. */
function Flag({ x, text, tone }: { x: number; text: string; tone: string }) {
  return (
    <g>
      <path d={`M${x} 394V522`} stroke={tone} strokeWidth={6} strokeLinecap="round" />
      <text x={x + 8} y={394} fontSize={22} fontWeight={800} fill={tone}>{text}</text>
    </g>
  )
}

/** Three jobs that nobody has to wait for. */
function Uses({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('use')
  return (
    <g opacity={opacity}>
      {[w.mail, w.files, w.prices].map((name, i) => (
        <g key={name} transform={`translate(${32 + i * 304} 390)`} opacity={ramp(t, 0.4 + i * 1.3)}>
          <rect width={288} height={134} rx={10} fill={color.track} />
          {i === 0 && <g><Envelope x={144 + ramp(t, 1.2, 1.2) * 22} y={50} size={1.2} /><path d="M66 38H96M54 52H92M66 66H96" stroke={color.leaf} strokeWidth={5} strokeLinecap="round" /></g>}
          {i === 1 && <g transform="translate(144 50)"><path d="M-22-14L-17 34H17L22-14Z" fill="#fff" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" /><path d="M-30-14H30M-8-24H8" stroke={color.ink} strokeWidth={5} strokeLinecap="round" /><path d="M-6-2L-4 22M6-2L4 22" stroke={color.ink} strokeWidth={3.5} strokeLinecap="round" /></g>}
          {i === 2 && <g transform="translate(144 52)"><path d="M-40-6L-14-32H36V26H-14Z" fill="#fff0c4" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" /><circle cx={-20} cy={-4} r={5} fill={color.ink} /><text x={12} y={6} fontSize={26} fontWeight={800} textAnchor="middle" fill={color.ink}>95</text></g>}
          <text x={144} y={118} fontSize={fitSize(name, 27, 260)} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
        </g>
      ))}
    </g>
  )
}

/** Two copies of the same job, and what is left of them. */
function PowerCut({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('crash')
  const gone = ramp(t, 2, 0.6)
  const kept = ramp(t, 4.4)
  return (
    <g opacity={opacity}>
      {[w.memory, w.written].map((name, i) => (
        <g key={name} transform={`translate(${36 + i * 454} 390)`} opacity={i ? 0.25 + kept * 0.75 : 1}>
          <rect width={434} height={134} rx={10} fill={i ? '#e2f3e8' : gone > 0.5 ? '#fbe3df' : color.track} />
          <text x={24} y={78} fontSize={fitSize(name, 29, 190)} fontWeight={750} fill={color.ink}>{name}</text>
          <g opacity={i ? 1 : 1 - gone}><Envelope x={278} y={66} size={1.2} /></g>
          {!i && gone > 0.5 && <rect x={240} y={40} width={76} height={54} rx={6} fill="none" stroke={color.sauce} strokeWidth={3.5} strokeDasharray="8 6" />}
          <Mark x={378} y={67} ok={i === 1} r={25} opacity={i ? kept : gone} />
        </g>
      ))}
    </g>
  )
}
