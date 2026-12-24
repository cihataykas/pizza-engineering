import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { NumberDisc } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { Chip, DESK_Y, Formula, ServerBox, Wire, Workroom } from '../../../shop/NumberParts'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

/** The couriers, by number: who it is and which color the slips have. */
const COURIERS = [{ look: 0, tone: '#c8371f' }, { look: 3, tone: '#1d6f4f' }, { look: 4, tone: '#3f66ad' }, { look: 6, tone: '#8a5aa8' }, { look: 2, tone: '#a8660a' }] as const
const ORDER = 14
/** What each one has when all just grab. Together 14. */
const GRABBED = [7, 4, 3, 0] as const
/** The place in the hash map: a big number from the letters, then modulo. */
const PLACES = 8
const hash = (name: string) => [...name].reduce((h, letter) => h * 31 + letter.charCodeAt(0), 0)
const NAMES = ['Ada', 'Mia', 'Eva'] as const
const ALL = Array.from({ length: 20 }, (_, i) => i)
const CHANGED = ALL.filter((n) => n % 4 !== n % 5)

export function Scene({ time, lang }: SceneProps) {
  const part = { time, lang, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('rows') ? <AtTheDoor {...part} />
        : time < at('round') ? <SlipWall time={time} />
        : time < at('name') || time >= at('recap') ? <Round time={time} />
        : time < at('clock') ? <SlipWall time={time} named />
        : time < at('use1') ? <DayClock time={time} />
        : time < at('use2') ? <Servers {...part} />
        : time < at('use3') ? <Shelf time={time} />
        : time < at('fifth') ? <Calendar time={time} />
        : <Five {...part} />}
      <Plate x={112} y={52} size={31} text="Modulo" opacity={show('name', 'clock') + show('recap')} />
      <Board>
        {time < at('unfair') ? <Waiting {...part} />
          : time < at('rows') ? <Grabbed time={time} />
          : time < at('round') ? <Groups {...part} />
          : time < at('name') ? <Fair {...part} />
          : time < at('clock') ? <Divide {...part} />
          : time < at('use1') ? <Hours {...part} />
          : time < at('use2') ? <Requests {...part} />
          : time < at('use3') ? <Places {...part} />
          : time < at('fifth') ? <Days {...part} />
          : time < at('recap') ? <Hands {...part} />
          : <Circle time={time} />}
      </Board>
      <Cut time={time} at={[at('rows'), at('round'), at('name'), at('clock'), at('use1'), at('use2'), at('use3'), at('fifth'), at('recap')]} />
    </>
  )
}

/** The slip of one order. `x`, `y` is its middle. */
function Slip({ x, y, n, tone = color.inkSoft, width = 84, height = 46, opacity = 1, dashed = false, turn = 0 }: { x: number; y: number; n: string | number; tone?: string; width?: number; height?: number; opacity?: number; dashed?: boolean; turn?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      {!dashed && <rect x={-width / 2 + 2} y={-height / 2 + 4} width={width} height={height} rx={5} fill="#0d231e" opacity={0.2} />}
      <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={5} fill="#fffdf6" stroke={tone} strokeWidth={3} strokeDasharray={dashed ? '7 6' : undefined} />
      <path d={`M${-width / 2 + 7} ${-height / 2 + 7}V${height / 2 - 7}`} stroke={tone} strokeWidth={6} strokeLinecap="round" />
      <text x={4} y={height * 0.24} fontSize={height * 0.66} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
    </g>
  )
}

function Courier({ x, i, time, arms = 'down', mood = 0.6, facing = -1, opacity = 1, lit = 0 }: { x: number; i: number; time: number; arms?: 'down' | 'hold' | 'wave'; mood?: number; facing?: number; opacity?: number; lit?: number }) {
  const { look, tone } = COURIERS[i]!
  return (
    <g opacity={opacity}>
      <Person x={x} y={362} look={look} time={time} facing={facing} arms={arms} mood={mood} />
      {lit > 0 && <circle cx={x} cy={136} r={36} fill={color.cheese} opacity={lit} />}
      <NumberDisc x={x} y={136} r={27} text={`${i}`} fill={tone} stroke="#fff" />
    </g>
  )
}

const SPOTS = [404, 556, 708, 860] as const
/** First nobody knows, then all grab. */
function AtTheDoor({ time, w }: Part) {
  const grab = time >= at('unfair')
  return (
    <g>
      <PlainWall tint="#f2d8a8" />
      <Person x={118} y={362} look={WAITER} time={time} arms={grab ? 'down' : 'hold'} mood={grab ? -0.4 : 0.3} />
      {!grab && <Slip x={118} y={276} n={ORDER} />}
      <Bubble x={122} y={180} shift={30} size={24} text={w.who} opacity={grab ? 0 : ramp(time, at('open') + 1.6)} />
      {COURIERS.slice(0, 4).map((_, i) => <Courier key={i} x={SPOTS[i]!} i={i} time={time} arms={!grab && Math.floor(time * 1.4) % 4 === i ? 'wave' : 'down'} mood={grab ? [0.9, 0.5, 0.2, -0.8][i] : 0.7} />)}
      {grab && GRABBED.flatMap((count, i) => Array.from({ length: count }, (_, k) => {
        const before = GRABBED.slice(0, i).reduce<number>((sum, c) => sum + c, 0)
        const t = ramp(time, at('unfair') + 0.4 + (before + k) * 0.22, 0.4)
        return <Slip key={`${i}-${k}`} x={SPOTS[i]! + 58} y={mix(-20, 338 - k * 25, t)} n={before + k} width={52} height={31} tone={COURIERS[i]!.tone} opacity={clamp(t * 4)} />
      }))}
    </g>
  )
}

function Waiting({ time, w }: Part) {
  return (
    <g>
      <text x={28} y={414} fontSize={fitSize(w.orders, 26, 300)} fontWeight={650} fill={color.inkSoft}>{w.orders}</text>
      {Array.from({ length: ORDER }, (_, n) => <Slip key={n} x={54 + n * 56} y={474} n={n} width={50} height={46} opacity={ramp(time, 0.1 + n * 0.08, 0.2)} />)}
      <g transform={`translate(${880} 470) scale(${1 + Math.sin(time * 5) * 0.03})`}>
        <Slip x={0} y={0} n={ORDER} width={104} height={66} tone={color.sauce} />
      </g>
      <text x={880} y={420} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text>
    </g>
  )
}

function Grabbed({ time }: { time: number }) {
  return (
    <g>
      {GRABBED.map((count, i) => {
        const before = GRABBED.slice(0, i).reduce<number>((sum, c) => sum + c, 0)
        const done = clamp(Math.floor((time - at('unfair') - 0.6) / 0.22) - before, 0, count)
        const y = 393 + i * 40
        return (
          <g key={i}>
            <NumberDisc x={70} y={y} r={18} text={`${i}`} fill={COURIERS[i]!.tone} />
            <Tally x={120} y={y - 14} total={7} done={done} size={28} gap={9} fill={COURIERS[i]!.tone} />
            <text x={416} y={y + 11} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{done}</text>
          </g>
        )
      })}
      <g opacity={ramp(time, at('unfair') + 4.2)}>
        <Node x={620} y={454} width={130} height={86} size={50} text="7" fill={COURIERS[0]!.tone} ink="#fff" />
        <text x={722} y={471} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>≠</text>
        <Node x={824} y={454} width={130} height={86} size={50} text="0" fill={COURIERS[3]!.tone} ink="#fff" />
      </g>
    </g>
  )
}

const cell = (n: number) => [384 + (n % 4) * 128, 104 + Math.floor(n / 4) * 62] as const
/** The slips in rows of four. Every column belongs to one courier. */
function SlipWall({ time, named = false }: { time: number; named?: boolean }) {
  const start = named ? at('name') : at('rows')
  const laid = (n: number) => (named ? 1 : ramp(time, start + 0.4 + n * 0.2, 0.3))
  const away = named ? ramp(time, start + 1.6, 0.8) : 0
  const last = named ? 1 : ramp(time, start + 5.6)
  return (
    <g>
      <PlainWall tint="#f2d8a8" />
      <rect x={300} y={10} width={620} height={318} rx={12} fill={color.woodDark} />
      <rect x={309} y={19} width={602} height={300} rx={7} fill="#e8cfa0" />
      <rect x={cell(2)[0] - 58} y={22} width={116} height={294} rx={8} fill={color.cheese} opacity={last * 0.85} />
      {COURIERS.slice(0, 4).map((c, i) => <NumberDisc key={i} x={cell(i)[0]} y={48} r={23} text={`${i}`} fill={c.tone} stroke="#fff" />)}
      {Array.from({ length: ORDER }, (_, n) => {
        const [x, y] = cell(n)
        const full = n < 12
        const t = laid(n)
        return <Slip key={n} x={mix(170, x, t)} y={mix(230, y, t)} n={n} width={92} height={48} tone={COURIERS[n % 4]!.tone} opacity={clamp(t * 4) * (full ? 1 - away * 0.72 : 1)} />
      })}
      <Slip x={cell(ORDER)[0]} y={cell(ORDER)[1]} n={ORDER} width={92} height={48} tone={COURIERS[2]!.tone} opacity={last} dashed={!named && time < start + 6} />
      {[0, 1, 2].map((r) => <Mark key={r} x={874} y={104 + r * 62} r={18} ok opacity={named ? 1 - away * 0.6 : ramp(time, start + 1.3 + r * 0.8)} />)}
      <Person x={named ? 210 : 150} y={362} look={named ? COURIERS[2]!.look : WAITER} time={time} arms={named ? 'wave' : 'point'} mood={0.8} />
      {named && <NumberDisc x={210} y={136} r={27} text="2" fill={COURIERS[2]!.tone} stroke="#fff" />}
    </g>
  )
}

/** 14 dots: three groups of four, and two that are left over. */
function Groups({ time, w }: Part) {
  const start = at('rows')
  return (
    <g>
      {[0, 1, 2, 3].map((g) => {
        const rest = g === 3
        const x = 40 + g * 208
        return (
          <g key={g} opacity={ramp(time, start + (rest ? 3.4 : 1.2 + g * 0.8))}>
            <rect x={x} y={388} width={rest ? 252 : 190} height={86} rx={14} fill={rest ? '#fff2c4' : color.track} stroke={rest ? '#d9930d' : 'none'} strokeWidth={4} />
            {Array.from({ length: rest ? 2 : 4 }, (_, i) => <circle key={i} cx={x + 32 + i * 42} cy={431} r={15} fill={COURIERS[i]!.tone} />)}
            {rest && <text x={x + 196} y={446} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink}>2</text>}
          </g>
        )
      })}
      <text x={344} y={518} fontSize={fitSize(`3 × 4  ${w.full}`, 28, 560)} fontWeight={700} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 3)}>3 × 4 {w.full}</text>
      <text x={790} y={518} fontSize={fitSize(w.over, 28, 270)} fontWeight={750} textAnchor="middle" fill="#8a5a00" opacity={ramp(time, start + 3.8)}>{w.over}</text>
    </g>
  )
}

/** Which order is up. Smooth, so that the hand glides. */
function turnAt(time: number) {
  if (time >= at('recap')) return 12 + clamp((time - at('recap') - 0.2) / 5) * 8
  const s = time - at('round')
  return ORDER + ramp(time, at('round') + 0.9, 0.5) + ramp(time, at('round') + 2.6, 0.5) + clamp((s - 4.2) / 1.8) * 3
}

/** The couriers in a circle, seen from above. The hand goes round and round. */
function Round({ time }: { time: number }) {
  const turn = turnAt(time)
  const n = Math.round(turn)
  const angle = (turn / 4) * 360
  return (
    <g>
      <rect width={960} height={368} fill="#e9dcc0" />
      <path d="M0 92H960M0 184H960M0 276H960M160 0V92M480 0V92M800 0V92M320 92V184M640 92V184M160 184V276M480 184V276M800 184V276M320 276V368M640 276V368" stroke="#d8c7a2" strokeWidth={3} />
      <circle cx={483} cy={190} r={104} fill="#0d231e" opacity={0.18} />
      <circle cx={480} cy={184} r={104} fill={color.woodDark} />
      <circle cx={480} cy={184} r={96} fill={color.wood} />
      <g transform={`rotate(${angle} 480 184)`}>
        <path d="M472 184V112H458L480 84L502 112H488V184Z" fill={color.sauce} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
      </g>
      <Slip x={480} y={184} n={n} width={92} height={56} tone={COURIERS[n % 4]!.tone} />
      {COURIERS.slice(0, 4).map((c, i) => {
        const a = (i / 4) * Math.PI * 2 - Math.PI / 2
        const [x, y] = [480 + Math.cos(a) * 206, 184 + Math.sin(a) * 138]
        const near = n % 4 === i
        const side = i === 3 ? -1 : 1
        return (
          <g key={i}>
            {near && <circle cx={x} cy={y} r={45} fill={color.cheese} />}
            <GuestHead x={x} y={y} look={c.look} r={34} />
            <NumberDisc x={x + side * 62} y={y} r={24} text={`${i}`} fill={c.tone} stroke="#fff" />
          </g>
        )
      })}
    </g>
  )
}

/** Everybody gets the same: five each after twenty orders. */
function Fair({ time, w }: Part) {
  const next = Math.round(turnAt(time))
  return (
    <g>
      {COURIERS.slice(0, 4).map((c, i) => {
        const done = ALL.filter((n) => n % 4 === i && n <= next).length
        const x = 128 + i * 235
        return (
          <g key={i}>
            <rect x={x - 108} y={384} width={216} height={100} rx={12} fill={next % 4 === i ? '#fff2c4' : color.track} stroke={next % 4 === i ? '#d9930d' : 'none'} strokeWidth={4} />
            <NumberDisc x={x - 70} y={412} r={18} text={`${i}`} fill={c.tone} />
            <text x={x + 40} y={423} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{done}</text>
            <Tally x={x - 88} y={442} total={5} done={done} size={28} gap={9} fill={c.tone} />
          </g>
        )
      })}
      <text x={480} y={522} fontSize={fitSize(w.each, 28, 500)} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={ramp(time, at('round') + 6)}>{fill(w.each, { n: 5 })}</text>
    </g>
  )
}

function Divide({ time, w }: Part) {
  const start = at('name')
  const away = ramp(time, start + 2.4)
  return (
    <g>
      <g opacity={1 - away * 0.55}>
        <Formula x={44} y={448} size={42} anchor="start" pieces={[{ text: '14 ÷ 4 = 3' }]} opacity={ramp(time, start + 0.4)} />
        <text x={150} y={498} fontSize={fitSize(w.full, 25, 220)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 0.4)}>{w.full}</text>
      </g>
      <g opacity={ramp(time, start + 1.4)}>
        <Node x={376} y={434} width={92} height={74} size={48} text="2" fill="#ffe27a" stroke="#d9930d" />
        <text x={376} y={498} fontSize={fitSize(w.over, 25, 190)} fontWeight={700} textAnchor="middle" fill="#8a5a00">{w.over}</text>
      </g>
      <Arrow from={[448, 436]} to={[512, 436]} width={7} grow={ramp(time, start + 3.2)} />
      <rect x={530} y={390} width={400} height={100} rx={14} fill={color.ink} opacity={ramp(time, start + 3.6)} />
      <Formula x={730} y={455} size={46} pieces={[{ text: '14 mod 4 = ', tone: '#fff' }, { text: '2', tone: '#ffd66b' }]} opacity={ramp(time, start + 3.6)} />
    </g>
  )
}

const hourAt = (time: number) => 22 + ramp(time, at('clock') + 2, 2.4) * 5
/** A wall clock for the whole day. After 23 comes 0. */
function DayClock({ time }: { time: number }) {
  const hour = hourAt(time)
  const spot = (h: number, r: number) => {
    const a = (h / 24) * Math.PI * 2 - Math.PI / 2
    return [480 + Math.cos(a) * r, 184 + Math.sin(a) * r] as const
  }
  const way = Array.from({ length: Math.max(0, Math.round((hour - 22) * 12)) + 1 }, (_, i) => spot(22 + i / 12, 98).map((v) => v.toFixed(1)).join(' ')).join('L')
  return (
    <g>
      <PlainWall tint="#e4c9b0" />
      <Cook x={820} time={time} pose="standing" look={-1} mood={0.6} />
      <Bench x={690} width={246} />
      <Person x={140} y={362} look={WAITER} time={time} arms="point" mood={0.7} />
      <circle cx={484} cy={190} r={172} fill="#0d231e" opacity={0.18} />
      <circle cx={480} cy={184} r={172} fill={color.ink} />
      <circle cx={480} cy={184} r={160} fill="#fffdf6" />
      {Array.from({ length: 24 }, (_, h) => {
        const [x, y] = spot(h, 137)
        const on = h === 22 || (h === 3 && hour > 26.8)
        return (
          <g key={h}>
            {on && <circle cx={x} cy={y} r={18} fill={h === 22 ? color.cheese : '#9fdcb4'} />}
            <text x={x} y={y + 7.5} fontSize={on ? 23 : 21} fontWeight={on ? 750 : 650} textAnchor="middle" fill={color.ink}>{h}</text>
          </g>
        )
      })}
      <path d={`M${way}`} stroke={color.leaf} strokeWidth={11} strokeLinecap="round" fill="none" opacity={hour > 22.05 ? 1 : 0} />
      <path d={`M480 184L${spot(hour, 84).join(' ')}`} stroke={color.sauce} strokeWidth={10} strokeLinecap="round" />
      <circle cx={480} cy={184} r={12} fill={color.ink} />
    </g>
  )
}

function Hours({ time, w }: Part) {
  const start = at('clock')
  const now = Math.floor(hourAt(time) + 0.02)
  return (
    <g>
      {[22, 23, 24, 25, 26, 27].map((h, i) => {
        const x = 78 + i * 92
        const on = now >= h
        return (
          <g key={h} opacity={on ? 1 : 0.25}>
            <Node x={x} y={436} width={78} height={62} size={36} text={`${h % 24}`} fill={i === 0 ? color.cheese : i === 5 ? '#9fdcb4' : color.track} stroke={h === now ? color.ink : 'none'} />
          </g>
        )
      })}
      <path d="M216 396V478" stroke={color.sauce} strokeWidth={5} strokeDasharray="8 7" />
      <text x={78} y={502} fontSize={fitSize(w.now, 25, 110)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.now}</text>
      <text x={446} y={502} fontSize={fitSize(w.later, 25, 330)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 4)}>{w.later}</text>
      <rect x={616} y={392} width={320} height={96} rx={14} fill={color.ink} opacity={ramp(time, start + 4)} />
      <Formula x={776} y={453} size={38} pieces={[{ text: '27 mod 24 = ', tone: '#fff' }, { text: '3', tone: '#9fdcb4' }]} opacity={ramp(time, start + 4)} />
    </g>
  )
}

const REQUESTS = [12, 13, 14, 15, 16, 17] as const
const requestAt = (i: number) => at('use1') + 0.4 + i * 0.95
/** Four servers. Every request finds its own by the rest. */
function Servers({ time, w }: Part) {
  const now = REQUESTS.findLastIndex((_, i) => time >= requestAt(i))
  const target = now < 0 ? -1 : REQUESTS[now]! % 4
  const y = (i: number) => 26 + i * 68
  return (
    <Workroom time={time} person={110} arms="point" desk={[196, 744]}>
      <rect x={620} y={8} width={272} height={298} rx={10} fill="#22312d" />
      {[0, 1, 2, 3].map((i) => <Wire key={i} d={`M452 164C540 164 530 ${y(i) + 29} 620 ${y(i) + 29}`} width={target === i ? 9 : 5} tone={target === i ? COURIERS[i]!.tone : '#8aa0a4'} />)}
      {[0, 1, 2, 3].map((i) => <ServerBox key={i} x={636} y={y(i)} width={240} height={58} text={`${w.server} ${i}`} time={time} busy={target === i ? 1 : 0} lit={target === i ? 1 : 0} tone={COURIERS[i]!.tone} />)}
      <path d="M372 218V306M330 306H414" stroke="#5d7378" strokeWidth={14} strokeLinecap="round" />
      <rect x={284} y={110} width={176} height={108} rx={14} fill={color.ink} />
      <Formula x={372} y={177} size={34} pieces={[{ text: `${now < 0 ? 12 : REQUESTS[now]} mod 4`, tone: '#fff' }]} />
      {REQUESTS.map((n, i) => {
        const s = time - requestAt(i)
        if (s < 0.2 || s > 0.95) return null
        const t = ease(clamp((s - 0.2) / 0.6))
        const to = y(n % 4) + 29
        return <NumberDisc key={n} x={mix(460, 606, t)} y={mix(164, to, t * t * (3 - 2 * t))} r={24} text={`${n}`} fill="#fffdf6" ink={color.ink} stroke={COURIERS[n % 4]!.tone} />
      })}
    </Workroom>
  )
}

function Requests({ time, w }: Part) {
  return (
    <g>
      <text x={28} y={430} fontSize={fitSize(w.request, 26, 130)} fontWeight={650} fill={color.ink}>{w.request}</text>
      <text x={28} y={506} fontSize={fitSize(w.server, 26, 130)} fontWeight={650} fill={color.ink}>{w.server}</text>
      {REQUESTS.map((n, i) => {
        const x = 230 + i * 130
        const seen = ramp(time, requestAt(i), 0.3)
        return (
          <g key={n} opacity={0.15 + seen * 0.85}>
            {n === ORDER && <rect x={x - 58} y={382} width={116} height={152} rx={12} fill="#fff2c4" stroke="#d9930d" strokeWidth={4} />}
            <text x={x} y={432} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
            <Arrow from={[x, 444]} to={[x, 470]} width={5} />
            <NumberDisc x={x} y={497} r={25} text={`${n % 4}`} fill={COURIERS[n % 4]!.tone} />
          </g>
        )
      })}
    </g>
  )
}

const nameAt = (i: number) => at('use2') + 0.4 + i * 1.9
/** A shelf with eight places. The rest says where a name goes. */
function Shelf({ time }: { time: number }) {
  const left = 300
  return (
    <Workroom time={time} person={130} arms="point" desk={[236, 700]}>
      <rect x={left - 14} y={122} width={636} height={184} rx={8} fill={color.woodDark} />
      {Array.from({ length: PLACES }, (_, i) => {
        const x = left + i * 77
        const name = NAMES.findIndex((n) => hash(n) % PLACES === i)
        const lit = name >= 0 ? ramp(time, nameAt(name) + 1.3, 0.3) : 0
        return (
          <g key={i}>
            <rect x={x} y={134} width={69} height={112} rx={5} fill={lit > 0.5 ? '#ffe9a8' : '#4a2f1a'} />
            <text x={x + 34.5} y={284} fontSize={31} fontWeight={750} textAnchor="middle" fill="#fff">{i}</text>
          </g>
        )
      })}
      {NAMES.map((name, i) => {
        const place = hash(name) % PLACES
        const t = ramp(time, nameAt(i) + 0.8, 0.7)
        const to = left + place * 77 + 34.5
        return (
          <g key={name} transform={`translate(${mix(480, to, t)} ${mix(60, 194, t)})`} opacity={ramp(time, nameAt(i), 0.3)}>
            <rect x={-32} y={-38} width={64} height={80} rx={7} fill="#fffdf6" stroke={color.ink} strokeWidth={3} />
            <GuestHead x={0} y={-10} look={[1, 3, 4][i]!} r={18} />
            <text y={34} fontSize={22} fontWeight={750} textAnchor="middle" fill={color.ink}>{name}</text>
          </g>
        )
      })}
    </Workroom>
  )
}

function Places({ time, w, lang }: Part) {
  return (
    <g>
      {[[w.name, 90], [w.number, 330], [w.place, 846]].map(([text, x]) => <text key={x} x={x} y={400} fontSize={fitSize(`${text}`, 23, 170)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{text}</text>)}
      {NAMES.map((name, i) => {
        const y = 430 + i * 42
        const h = hash(name)
        return (
          <g key={name} opacity={0.12 + ramp(time, nameAt(i)) * 0.88}>
            <text x={90} y={y + 10} fontSize={31} fontWeight={750} textAnchor="middle" fill={color.ink}>{name}</text>
            <Arrow from={[150, y]} to={[214, y]} width={5} />
            <text x={330} y={y + 11} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{formatNumber(h, lang)}</text>
            <Arrow from={[446, y]} to={[510, y]} width={5} />
            <Formula x={630} y={y + 11} size={31} pieces={[{ text: `mod ${PLACES} =`, tone: color.inkSoft }]} />
            <Node x={846} y={y} width={90} height={37} size={29} text={`${h % PLACES}`} fill={color.cheese} opacity={ramp(time, nameAt(i) + 0.9)} />
          </g>
        )
      })}
    </g>
  )
}

/** A calendar on the screen, and a list with stripes on the phone. */
function Calendar({ time }: { time: number }) {
  const start = at('use3')
  const day = Math.round(ramp(time, start + 0.8, 2.6) * 100)
  const stripes = ramp(time, start + 4.8)
  return (
    <Workroom time={time} person={104} arms="point" desk={[196, 744]}>
      <Monitor x={452} y={DESK_Y} width={390} height={222}>
        <rect width={390} height={222} fill="#fffdf6" />
        {/* Day 0 is on a Monday here. The grid shows the first days, then the week of day 100. */}
        {Array.from({ length: 7 }, (_, c) => <rect key={c} x={10 + c * 53} y={8} width={48} height={24} rx={5} fill={c === 0 ? color.cheese : c === 2 ? '#9fdcb4' : '#dfe9e6'} />)}
        {Array.from({ length: 28 }, (_, i) => {
          const base = Math.max(0, Math.floor(day / 7) - 3) * 7
          const n = base + i
          const [x, y] = [10 + (i % 7) * 53, 40 + Math.floor(i / 7) * 45]
          const on = n === day
          return (
            <g key={i}>
              <rect x={x} y={y} width={48} height={40} rx={6} fill={on ? color.sauce : n === 0 ? color.cheese : i % 7 === 2 ? '#e2f4e8' : '#f1f5f4'} />
              <text x={x + 24} y={y + 28} fontSize={22} fontWeight={on ? 750 : 600} textAnchor="middle" fill={on ? '#fff' : color.ink}>{n}</text>
            </g>
          )
        })}
      </Monitor>
      <Phone x={742} y={42} width={158} height={250}>
        <rect width={158} height={34} fill={color.counter} />
        {Array.from({ length: 6 }, (_, r) => (
          <g key={r}>
            <rect y={34 + r * 36} width={158} height={36} fill={r % 2 ? '#bcdccb' : '#fffdf6'} fillOpacity={r % 2 ? Math.max(0.12, stripes) : 1} />
            <text x={20} y={60 + r * 36} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{r}</text>
            <path d={`M44 ${52 + r * 36}H${[128, 104, 136, 112, 124, 98][r]}`} stroke={color.inkSoft} strokeWidth={7} strokeLinecap="round" opacity={0.55} />
          </g>
        ))}
      </Phone>
    </Workroom>
  )
}

function Days({ time, w }: Part) {
  const start = at('use3')
  const x = (i: number) => 60 + i * 74
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => <Node key={i} x={x(i)} y={414} width={64} height={42} size={26} text={`${i}`} fill={i === 0 ? color.cheese : i === 2 && time > start + 3.4 ? '#9fdcb4' : color.track} />)}
      <text x={28} y={468} fontSize={fitSize(w.today, 23, 90)} fontWeight={650} fill={color.inkSoft}>{w.today}</text>
      <text x={x(2)} y={468} fontSize={fitSize(w.after, 23, 190)} fontWeight={700} textAnchor="middle" fill={color.leaf} opacity={ramp(time, start + 3.4)}>{w.after}</text>
      <Formula x={28} y={518} size={34} anchor="start" pieces={[{ text: '100 = 14 × 7 + ' }, { text: '2', tone: color.leaf }]} opacity={ramp(time, start + 2.8)} />
      <Chip x={452} y={506} size={24} text={w.weeks} fill={color.track} opacity={ramp(time, start + 3)} />
      <path d="M586 388V524" stroke={color.muted} strokeWidth={3} />
      <g opacity={0.15 + 0.85 * ramp(time, start + 4.8)}>
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <text x={636 + i * 56} y={424} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.ink}>{i}</text>
            <Node x={636 + i * 56} y={460} width={46} height={42} size={26} text={`${i % 2}`} fill={i % 2 ? '#bcdccb' : '#fff'} stroke={color.leaf} />
          </g>
        ))}
        <text x={776} y={518} fontSize={fitSize(w.striped, 25, 320)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.striped}: mod 2</text>
      </g>
    </g>
  )
}

const fiveAt = (i: number) => at('fifth') + 2.6 + i * 0.13
/** The fifth courier walks in, and many slips change hands. */
function Five({ time, w }: Part) {
  const come = ramp(time, at('fifth') + 0.2, 1.4)
  const seen = CHANGED.filter((n) => time >= fiveAt(n)).length
  return (
    <g>
      <PlainWall tint="#f2d8a8" />
      {COURIERS.map((_, i) => <Courier key={i} x={i < 4 ? 96 + i * 148 : mix(1010, 688, come)} i={i} time={time} facing={i === 4 ? -1 : 1} arms={i === 4 && come > 0.9 ? 'wave' : 'down'} mood={i < 4 && seen > 4 ? -0.3 : 0.7} />)}
      <g opacity={ramp(time, at('fifth') + 2.4)}>
        <rect x={768} y={92} width={172} height={150} rx={14} fill={color.ink} />
        <text x={854} y={130} fontSize={fitSize(w.changed, 26, 150)} fontWeight={650} textAnchor="middle" fill="#fff">{w.changed}</text>
        <text x={854} y={186} fontSize={52} fontWeight={750} textAnchor="middle" fill="#ff9a8a">{seen}</text>
        <text x={854} y={226} fontSize={27} fontWeight={650} textAnchor="middle" fill="#fff">/ {ALL.length}</text>
      </g>
    </g>
  )
}

/** Orders 0 to 19: who had them by four, and who has them by five. */
function Hands({ time, w }: Part) {
  const x = (n: number) => 128 + n * 42
  return (
    <g>
      {[[w.four, 440], [w.five, 484]].map(([text, y]) => <text key={y} x={18} y={Number(y) + 8} fontSize={fitSize(`${text}`, 24, 84)} fontWeight={650} fill={color.ink}>{text}</text>)}
      {ALL.map((n) => {
        const five = ramp(time, fiveAt(n), 0.2)
        const moved = n % 4 !== n % 5
        return (
          <g key={n}>
            {moved && five > 0 && <rect x={x(n) - 20} y={382} width={40} height={150} rx={7} fill="#fbe3df" opacity={five} />}
            <text x={x(n)} y={411} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{n}</text>
            <NumberDisc x={x(n)} y={440} r={16} text={`${n % 4}`} fill={COURIERS[n % 4]!.tone} />
            <NumberDisc x={x(n)} y={484} r={16} text={`${n % 5}`} fill={COURIERS[n % 5]!.tone} opacity={five} />
            <text x={x(n)} y={526} fontSize={25} fontWeight={750} textAnchor="middle" fill={moved ? color.sauce : color.leaf} opacity={five}>{moved ? '≠' : '='}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Numbers go on and on, the rest goes round. */
function Circle({ time }: { time: number }) {
  const n = Math.round(turnAt(time))
  return (
    <g>
      <rect x={250} y={392} width={460} height={118} rx={16} fill={color.ink} />
      <Formula x={480} y={470} size={56} pieces={[{ text: `${n} mod 4 = `, tone: '#fff' }, { text: `${n % 4}`, tone: '#ffd66b' }]} />
      {[0, 1, 2, 3].map((i) => <NumberDisc key={i} x={i < 2 ? 70 + i * 100 : 790 + (i - 2) * 100} y={451} r={n % 4 === i ? 38 : 27} text={`${i}`} fill={COURIERS[i]!.tone} stroke={n % 4 === i ? color.cheese : '#fff'} />)}
    </g>
  )
}
