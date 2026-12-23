import { fill, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Smell } from '../../../shop/DotnetParts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person, WAITER } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import { Topping, WallClock, type ToppingKind } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

/** What people write on the paper, and when. */
const WRITTEN: { kind: ToppingKind; time: number }[] = [
  { kind: 'basil', time: at('open') + 0.6 },
  { kind: 'corn', time: at('open') + 1.9 },
  { kind: 'tomato', time: at('open') + 3.2 },
  { kind: 'cheese', time: at('twice') + 0.8 },
  { kind: 'cheese', time: at('twice') + 3.4 },
]
/** Every topping has one place on the board, two rows of three. */
const PLACES: ToppingKind[] = ['corn', 'olive', 'cheese', 'basil', 'mushroom', 'tomato']
const NEEDED = new Set(WRITTEN.map((line) => line.kind))
const DROPS = [...NEEDED].map((kind, i) => ({ kind, time: at('tray') + 2.2 + i * 0.7 }))
const VISITS = ['Ada', 'Leo', 'Ada', 'Mia', 'Leo']
const PEOPLE = [...new Set(VISITS)]
const LOOK: Record<string, number> = { Ada: 1, Leo: 0, Mia: 3 }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('waste') ? <PaperList {...part} />
        : time < at('tray') ? <TwoCheeses {...part} />
        : time >= at('use') && time < at('order') ? <Visits {...part} />
        : time >= at('order') && time < at('recap') ? <PaperAndSet {...part} />
        : <TrayRoom {...part} />}
      <Plate x={148} y={44} size={38} text="Set" opacity={show('name', 'use') + show('recap')} />

      <Board>
        {time < at('tray') ? <Chips {...part} />
          : time < at('ask') || (time >= at('name') && time < at('how')) || time >= at('recap') ? <Members {...part} />
          : time < at('name') ? <Looks {...part} />
          : time < at('use') ? <KeyOnly {...part} />
          : time < at('order') ? <Doubles {...part} />
          : <NoOrder {...part} />}
      </Board>
      <Cut time={time} at={[at('waste'), at('tray'), at('use'), at('order'), at('recap')]} />
    </>
  )
}

/** A long paper on the wall. Everyone writes on it. */
function Paper({ x, y, lines, w, marks = 0 }: { x: number; y: number; lines: { kind: ToppingKind; on: number }[]; w: Words; marks?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-131} y={5} width={270} height={304} rx={5} fill="#0d231e" opacity={0.18} />
      <rect x={-135} width={270} height={304} rx={5} fill="#fffdf6" />
      <rect x={-135} width={270} height={42} rx={5} fill={color.sauce} />
      <circle cy={5} r={7} fill={color.cheese} stroke="#a8741a" strokeWidth={2} />
      <text y={32} fontSize={fitSize(w.list, 24, 250)} fontWeight={700} textAnchor="middle" fill="#fff">{w.list}</text>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-120 ${92 + i * 51}H120`} stroke="#d6e2de" strokeWidth={2} />)}
      {lines.map(({ kind, on }, i) => on > 0 && (
        <g key={i} transform={`translate(0 ${68 + i * 51})`} opacity={on}>
          {marks > 0 && kind === 'cheese' && <rect x={-129} y={-22} width={258} height={45} rx={7} fill={i > 3 ? '#fbe3df' : '#fff2c4'} opacity={marks} />}
          <Topping kind={kind} x={-88} y={0} size={0.66} />
          <text x={-48} y={9} fontSize={fitSize(w[kind], 26, 160)} fontWeight={650} fill={color.ink}>{w[kind]}</text>
        </g>
      ))}
    </g>
  )
}

function PaperList({ time, w }: Part) {
  const lines = WRITTEN.map(({ kind, time: start }) => ({ kind, on: ramp(time, start, 0.5) }))
  const writes = (i: number) => time > WRITTEN[i]!.time - 0.6 && time < WRITTEN[i]!.time + 0.7
  const hour = ramp(time, at('twice') + 1.7, 1.2)
  return (
    <g>
      <PlainWall />
      <WallClock x={800} y={66} hour={3} minute={60 * hour + 10} />
      <Cook x={190} time={time} pose={writes(0) || writes(3) ? 'reaching' : 'standing'} look={1} mood={0.7} />
      <Bench x={60} width={230} />
      <Paper x={480} y={26} lines={lines} w={w} marks={ramp(time, at('twice') + 4.2)} />
      <Person x={692} y={362} look={WAITER} time={time} facing={-1} arms={writes(1) || writes(4) ? 'point' : 'down'} mood={0.7} />
      <Person x={848} y={362} look={OWNER} time={time} facing={-1} arms={writes(2) ? 'point' : 'down'} mood={0.6} />
      <Mark x={628} y={299} r={21} ok={false} opacity={ramp(time, at('twice') + 4.4)} />
    </g>
  )
}

/** Two cheeses at home. One of them nobody needed. */
function TwoCheeses({ time, w }: Part) {
  const bad = ramp(time, at('waste') + 2.4, 1.4)
  return (
    <g>
      <PlainWall tint="#ffd9a0" />
      <Person x={150} y={362} look={OWNER} time={time} mood={mix(0.6, -0.9, bad)} />
      <Table x={290} width={600} />
      {[440, 730].map((x, i) => (
        <g key={x} opacity={ramp(time, at('waste') + 0.2 + i * 0.9)}>
          <Topping kind="cheese" x={x} y={COUNTER_Y - 52} size={2.05} />
          {i === 1 && bad > 0 && (
            <g opacity={bad}>
              {[[-46, 6, 11], [-20, -20, 9], [18, 22, 13], [44, -16, 12], [-8, 14, 7], [52, 18, 8]].map(([dx, dy, r]) => (
                <g key={dx}><circle cx={x + dx!} cy={COUNTER_Y - 46 + dy!} r={r} fill="#6f9a63" /><circle cx={x + dx! - 2} cy={COUNTER_Y - 48 + dy!} r={r! * 0.45} fill="#a9c79a" /></g>
              ))}
              <Smell x={x} y={COUNTER_Y - 108} time={time} />
            </g>
          )}
        </g>
      ))}
      <Mark x={532} y={150} r={24} ok opacity={ramp(time, at('waste') + 1.6)} />
      <Mark x={826} y={150} r={24} ok={false} opacity={bad} />
      <Plate x={585} y={52} size={28} text={`2 × ${w.cheese}`} fill={color.sauce} opacity={ramp(time, at('waste') + 1.4)} />
    </g>
  )
}

const TRAY = { x: 480, y: 22, w: 128, h: 118 }
const placeOf = (kind: ToppingKind) => {
  const i = PLACES.indexOf(kind)
  return [TRAY.x + ((i % 3) - 1) * TRAY.w, TRAY.y + 58 + Math.floor(i / 3) * TRAY.h] as const
}

/** A wooden board with one hole for every topping. */
function Tray({ w, has, lit, x = 0 }: { w: Words; has: (kind: ToppingKind) => number; lit?: { kind: ToppingKind; on: number }; x?: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={TRAY.x - 196} y={TRAY.y + 6} width={404} height={TRAY.h * 2 + 18} rx={12} fill="#0d231e" opacity={0.2} />
      <rect x={TRAY.x - 202} y={TRAY.y} width={404} height={TRAY.h * 2 + 18} rx={12} fill="#c78f5a" />
      <rect x={TRAY.x - 194} y={TRAY.y + 8} width={388} height={TRAY.h * 2 + 2} rx={8} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
      {PLACES.map((kind) => {
        const [px, py] = placeOf(kind)
        const on = lit?.kind === kind ? lit.on : 0
        return (
          <g key={kind}>
            {on > 0 && <rect x={px - 58} y={py - 40} width={116} height={102} rx={10} fill="#fff2c4" stroke={color.sauce} strokeWidth={5} opacity={on} />}
            <Topping kind={kind} x={px} y={py - 4} size={1.06} hole />
            <Topping kind={kind} x={px} y={py - 4 - (1 - has(kind)) * 60} size={1.06} opacity={has(kind)} />
            <text x={px} y={py + 53} fontSize={fitSize(w[kind], 22, 106)} fontWeight={700} textAnchor="middle" fill={color.ink}>{w[kind]}</text>
          </g>
        )
      })}
    </g>
  )
}

function TrayRoom({ time, w }: Part) {
  const again = time >= at('again') && time < at('ask')
  const asking = during(script, time, 'ask', 'name')
  const how = during(script, time, 'how', 'use')
  const has = (kind: ToppingKind) => {
    const drop = DROPS.find((item) => item.kind === kind)
    return drop ? ramp(time, drop.time, 0.5) : 0
  }
  // The second cheese goes to its place, finds it full and comes back.
  const go = again ? ramp(time, at('again') + 1.2, 1) - ramp(time, at('again') + 3.2, 0.9) : 0
  const [cx, cy] = placeOf('cheese')
  const held = [744, 306] as const
  const lit = again ? { kind: 'cheese' as const, on: ramp(time, at('again') + 2) } : asking > 0 ? { kind: 'olive' as const, on: asking * ramp(time, at('ask') + 2) } : how > 0 ? { kind: 'tomato' as const, on: how * ramp(time, at('how') + 2.6) } : undefined
  return (
    <g>
      <PlainWall />
      <Tray w={w} has={has} lit={lit} />
      <Cook x={150} time={time} pose={asking > 0.5 && time < at('ask') + 2 ? 'waiting' : 'standing'} look={1} mood={0.8} />
      <Bench x={40} width={220} />
      <Person x={790} y={362} look={WAITER} time={time} facing={-1} mood={0.8} arms={again && go < 0.1 ? 'hold' : go > 0.1 || asking > 0.5 ? 'point' : 'down'} />
      {again && <Topping kind="cheese" x={mix(held[0] + 42, cx + 92, go)} y={mix(held[1], cy - 4, go) - Math.sin(go * Math.PI) * 30} size={1.06} />}
      <Bubble x={790} y={176} shift={-8} size={26} text={w.again} opacity={again ? during(script, time, 'again', 'ask') * (1 - ramp(time, at('again') + 1.6)) : 0} />
      <Plate x={790} y={96} size={24} fill={color.leaf} text={w.same} opacity={again ? ramp(time, at('again') + 3.6) * during(script, time, 'again', 'ask') : 0} />
      <Bubble x={160} y={86} shift={22} size={26} text={w.olives} opacity={asking * ramp(time, at('ask') + 0.4)} />
      <Mark x={placeOf('olive')[0] + 56} y={placeOf('olive')[1] - 34} r={21} ok={false} opacity={asking * ramp(time, at('ask') + 3.2)} />
    </g>
  )
}

/** The paper list as a row. */
function Chips({ time, w }: Part) {
  return (
    <g>
      <RowLabel y={406}>{w.list}</RowLabel>
      {WRITTEN.map(({ kind, time: start }, i) => {
        const bad = i === 4 && time >= at('twice') + 4.2
        return (
          <g key={i} transform={`translate(${110 + i * 185} 464)`} opacity={i ? ramp(time, start, 0.5) : ramp(time, 0.2)}>
            <rect x={-86} y={-36} width={172} height={72} rx={9} fill={bad ? '#fbe3df' : color.track} stroke={bad ? color.sauce : 'none'} strokeWidth={4} />
            <Topping kind={kind} x={-50} y={0} size={0.72} />
            <text x={-18} y={9} fontSize={fitSize(w[kind], 24, 96)} fontWeight={650} fill={color.ink}>{w[kind]}</text>
            {bad && <Mark x={82} y={-34} r={17} ok={false} />}
          </g>
        )
      })}
    </g>
  )
}

/** Six possible things: each one is in the set once, or not at all. */
function Members({ time, w }: Part) {
  const settled = time >= at('again')
  const count = settled ? DROPS.length : DROPS.filter((drop) => time >= drop.time + 0.3).length
  const named = time >= at('name')
  return (
    <g>
      {PLACES.map((kind, i) => {
        const drop = DROPS.find((item) => item.kind === kind)
        const inside = drop && (settled || time >= drop.time + 0.3)
        const beat = kind === 'cheese' && time >= at('again') && time < at('ask') ? ramp(time, at('again') + 2.2) : 0
        return (
          <g key={kind} transform={`translate(${100 + i * 126} 440)`}>
            <rect x={-57} y={-48} width={114} height={82} rx={9} fill={inside ? '#e2f3e8' : '#fff'} stroke={beat > 0.5 ? color.sauce : inside ? color.leaf : color.muted} strokeWidth={beat > 0.5 ? 5 : 3} strokeDasharray={inside ? undefined : '7 6'} />
            {inside ? <Topping kind={kind} x={0} y={-8} size={0.95} /> : <Topping kind={kind} x={0} y={-8} size={0.95} opacity={0.16} />}
            {named
              ? <text y={66} fontSize={fitSize(inside ? w.once : w.none, 23, 118)} fontWeight={700} textAnchor="middle" fill={inside ? color.leaf : color.inkSoft} opacity={ramp(time, at('name') + 0.6 + (inside ? 0 : 2))}>{inside ? w.once : w.none}</text>
              : inside ? <Mark x={0} y={58} r={16} ok /> : <path d="M-10 58H10" stroke={color.muted} strokeWidth={6} strokeLinecap="round" />}
          </g>
        )
      })}
      <Node x={874} y={432} width={132} height={66} size={28} text={fill(w.inside, { n: count })} fill={color.counter} ink="#fff" />
    </g>
  )
}

/** An answer without reading everything. */
function Looks({ time, w }: Part) {
  const paper = clamp((time - at('ask') - 1.4) / 2.6) * WRITTEN.length
  return (
    <g>
      <RowLabel y={402}>{w.looks}</RowLabel>
      {[w.paper, 'Set'].map((name, i) => {
        const total = i ? 1 : WRITTEN.length
        const done = i ? ramp(time, at('ask') + 2, 0.4) : paper
        return (
          <g key={i}>
            <RowLabel y={448 + i * 58}>{name}</RowLabel>
            <Tally x={190} y={422 + i * 58} total={total} done={done} size={38} gap={10} fill={i ? color.leaf : color.sauce} />
            <text x={470} y={450 + i * 58} fontSize={32} fontWeight={750} fill={i ? color.leaf : color.sauce}>{Math.floor(done + 0.01)}</text>
          </g>
        )
      })}
      <g transform="translate(700 458)" opacity={ramp(time, at('ask') + 3)}>
        <rect x={-150} y={-52} width={300} height={100} rx={12} fill="#fbe3df" />
        <Topping kind="olive" x={-96} y={-2} size={1.3} />
        <text x={-52} y={8} fontSize={fitSize(w.none, 27, 140)} fontWeight={700} fill={color.ink}>{w.none}</text>
        <Mark x={118} y={-2} r={22} ok={false} />
      </g>
    </g>
  )
}

/** A hash map keeps a key and a value. A set keeps only the key. */
function KeyOnly({ time, w }: Part) {
  const start = at('how')
  return (
    <g>
      <Node x={110} y={456} width={150} height={64} size={28} text={w.tomato} fill="#fff" stroke={color.ink} />
      <Arrow from={[192, 456]} to={[226, 456]} grow={ramp(time, start + 0.9)} width={6} />
      <Node x={334} y={456} width={204} height={64} size={26} text="Hash function" fill={color.cheese} opacity={ramp(time, start + 1)} />
      <Arrow from={[442, 456]} to={[476, 456]} grow={ramp(time, start + 1.7)} width={6} />
      {['Hash map', 'Set'].map((name, i) => {
        const y = 418 + i * 74
        return (
          <g key={name} opacity={ramp(time, start + 1.9 + i * 1.6)}>
            <text x={492} y={y + 9} fontSize={25} fontWeight={700} fill={color.ink}>{name}</text>
            <Node x={696} y={y} width={136} height={54} size={25} text={w.key} fill={color.counter} ink="#fff" />
            {i === 0
              ? <Node x={846} y={y} width={136} height={54} size={25} text={w.value} fill="#d9930d" ink="#fff" />
              : <Node x={846} y={y} width={136} height={54} size={23} text={w.nothing} fill="#fff" stroke={color.muted} ink={color.inkSoft} dashed />}
          </g>
        )
      })}
    </g>
  )
}

const visitAt = (i: number) => at('use') + 0.8 + i * 0.85

/** Five visits to a page. A face that is already there does not come in again. */
function Visits({ time, w }: Part) {
  return (
    <g>
      <PlainWall tint="#cfdcf0" />
      <rect x={70} y={312} width={820} height={56} fill="url(#front)" />
      <rect x={58} y={302} width={844} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={480} y={304} width={760} height={236}>
        <rect width={760} height={34} fill="#dbe6e3" />
        {[18, 38, 58].map((x) => <circle key={x} cx={x} cy={17} r={6} fill={color.muted} />)}
        <text x={24} y={98} fontSize={fitSize(w.visits, 25, 120)} fontWeight={700} fill={color.ink}>{w.visits}</text>
        <text x={24} y={192} fontSize={30} fontWeight={750} fill={color.ink}>Set</text>
        <rect x={150} y={138} width={590} height={90} rx={12} fill="#fff2c4" stroke="#d9930d" strokeWidth={4} />
        {VISITS.map((name, i) => {
          const first = VISITS.indexOf(name) === i
          const down = ramp(time, visitAt(i) + 0.3, 0.55)
          const x = 206 + i * 118
          const tx = 250 + PEOPLE.indexOf(name) * 170
          return (
            <g key={i} opacity={ramp(time, visitAt(i) - 0.3, 0.3)}>
              <GuestHead x={x} y={76} look={LOOK[name]!} r={22} opacity={first ? 1 : 1 - ramp(time, visitAt(i) + 0.7, 0.3) * 0.55} />
              <text x={x} y={126} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
              {first
                ? <g opacity={down}><GuestHead x={mix(x, tx, down)} y={mix(76, 178, down)} look={LOOK[name]!} r={24} /><text x={tx + 38} y={192} fontSize={25} fontWeight={700} fill={color.ink} opacity={ramp(down, 0.8, 0.2)}>{name}</text></g>
                : <Mark x={x + 28} y={58} r={14} ok={false} opacity={ramp(time, visitAt(i) + 0.7, 0.3)} />}
            </g>
          )
        })}
      </Monitor>
    </g>
  )
}

function Doubles({ time, w }: Part) {
  const seen = VISITS.filter((_, i) => time >= visitAt(i))
  return (
    <g>
      {[[w.visits, seen, color.sauce, 1], [w.people, [...new Set(seen)], color.leaf, 0]].map(([name, list, tone], r) => (
        <g key={r}>
          <text x={28} y={r ? 502 : 430} fontSize={fitSize(String(name), 26, 150)} fontWeight={650} fill={color.ink}>{String(name)}</text>
          {(list as string[]).map((person, i) => <Node key={i} x={256 + i * 142} y={r ? 493 : 421} width={126} height={54} size={27} text={person} fill={r ? '#e2f3e8' : (list as string[]).indexOf(person) === i ? color.track : '#fbe3df'} stroke={r ? String(tone) : 'none'} />)}
        </g>
      ))}
    </g>
  )
}

const ORDER: ToppingKind[] = ['basil', 'cheese', 'corn']

/** What a paper can do and a set cannot: count, and keep things in order. */
function PaperAndSet({ time, w }: Part) {
  const lines: [string, ToppingKind][] = [['1.', 'basil'], ['2.', 'cheese'], ['3.', 'corn']]
  return (
    <g>
      <PlainWall tint="#ffd9a0" />
      <Person x={96} y={362} look={OWNER} time={time} mood={0.4} arms="point" />
      <g transform="translate(300 34)">
        <rect x={-121} y={5} width={250} height={248} rx={5} fill="#0d231e" opacity={0.18} />
        <rect x={-125} width={250} height={248} rx={5} fill="#fffdf6" />
        <rect x={-125} width={250} height={16} rx={5} fill={color.sauce} />
        {lines.map(([n, kind], i) => (
          <g key={kind} transform={`translate(0 ${58 + i * 74})`}>
            {i === 1 && <rect x={-119} y={-30} width={238} height={62} rx={8} fill="#fff2c4" opacity={ramp(time, at('order') + 1)} />}
            <text x={-108} y={10} fontSize={27} fontWeight={750} fill={color.sauce}>{n}</text>
            <Topping kind={kind} x={-46} y={0} size={0.8} />
            <text x={-10} y={10} fontSize={fitSize(i === 1 ? w.three : w[kind], 26, 126)} fontWeight={700} fill={color.ink}>{i === 1 ? w.three : w[kind]}</text>
          </g>
        ))}
      </g>
      <g opacity={ramp(time, at('order') + 2.4)}>
        <path d="M530 262Q520 60 700 50T884 262Z" fill="#d9b98a" stroke="#a67c45" strokeWidth={4} />
        <path d="M540 214Q706 250 878 214" stroke="#a67c45" strokeWidth={3} strokeDasharray="10 8" fill="none" />
        <path d="M646 56Q700 82 760 56" stroke={color.sauce} strokeWidth={9} strokeLinecap="round" fill="none" />
        {ORDER.map((kind, i) => {
          const turn = Math.sin(time * 1.3 + i * 2.1)
          return <Topping key={kind} kind={kind} x={[630, 712, 792][i]! + turn * 6} y={[164, 118, 172][i]! + Math.cos(time * 1.7 + i) * 6} size={1.05} />
        })}
        <rect x={524} y={256} width={368} height={16} rx={5} fill={color.wood} />
        <path d="M556 270V360M860 270V360" stroke={color.woodDark} strokeWidth={13} />
        <Plate x={708} y={308} size={29} text="Set" />
      </g>
    </g>
  )
}

function NoOrder({ time, w }: Part) {
  const other: ToppingKind[] = ['corn', 'basil', 'cheese']
  const card = (x: number, list: ToppingKind[], on: number) => (
    <g transform={`translate(${x} 440)`} opacity={on}>
      <rect x={-190} y={-48} width={380} height={96} rx={46} fill="#fff2c4" stroke="#d9930d" strokeWidth={4} />
      {list.map((kind, i) => <Topping key={kind} kind={kind} x={(i - 1) * 112} y={0} />)}
    </g>
  )
  const on = ramp(time, at('order') + 3.4)
  return (
    <g>
      {card(228, ORDER, 1)}
      {card(732, other, ramp(time, at('order') + 2.8))}
      <path d="M462 430H498M462 450H498" stroke={color.ink} strokeWidth={7} strokeLinecap="round" opacity={on} />
      <text x={480} y={522} fontSize={fitSize(w.equal, 26, 400)} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={on}>{w.equal}</text>
    </g>
  )
}
