import { activeAt, clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { PlateCart, TeamCook } from '../../../shop/DotnetParts'
import { CleanPlate } from '../../../shop/Dishes'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Cable, Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza, Slice } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import { Fridge } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TOP = COUNTER_Y - 9
/** Eight places on the long table. */
const place = (i: number) => 190 + i * 82
const COLLECTOR = 5

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const part = time < at('ask') ? 'full' : time < at('young') ? 'ask' : time < at('using') ? 'ages' : time < at('hold') ? 'using' : 'hold'
  return (
    <>
      <PlainWall tint={part === 'ages' ? '#ffe9c4' : undefined} />
      {part === 'full' && <Crowded time={time} w={w} />}
      {part === 'ask' && <Asking time={time} />}
      {part === 'ages' && <Ages time={time} w={w} />}
      {part === 'using' && <Closing time={time} />}
      {part === 'hold' && <Holding time={time} />}
      <Plate x={part === 'hold' ? 200 : 480} y={44} size={33} text="Garbage collection" opacity={show('name', 'gen') + show('recap')} />
      <Plate x={250} y={48} size={34} text="using" opacity={show('using', 'hold')} />
      <Board>
        <Places time={time} w={w} opacity={part === 'full' ? 1 : 0} />
        <Question time={time} w={w} opacity={part === 'ask' ? 1 : 0} />
        <Visits time={time} w={w} opacity={show('young', 'name') + show('gen', 'pause')} />
        <Reach time={time} w={w} opacity={show('name', 'gen') + show('recap')} />
        <Pause time={time} w={w} opacity={show('pause', 'using')} />
        <Files time={time} w={w} opacity={show('using', 'hold')} />
        <Kept time={time} w={w} opacity={show('hold', 'recap')} />
      </Board>
      <Cut time={time} at={[at('ask'), at('young'), at('using'), at('hold')]} />
    </>
  )
}

type Words = (typeof words)['en']
interface PartProps { time: number; w: Words }

/** An empty plate with a few crumbs, or one with a slice. */
function Used({ x, y = TOP, slice = false }: { x: number; y?: number; slice?: boolean }) {
  return (
    <g>
      <CleanPlate x={x} y={y} size={34} />
      {slice ? <Slice x={x} y={y - 11} size={20} /> : (
        <g fill="#c98a42"><circle cx={x - 8} cy={y - 1} r={2.6} /><circle cx={x + 5} cy={y + 1} r={2} /><circle cx={x + 13} cy={y - 1} r={2.4} /></g>
      )}
    </g>
  )
}

/** When every plate lands on the table, and when its slice is eaten. */
const landed = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i < 3 ? at('open') - 1 : at('full') + 0.3 + (i - 3) * 0.8))
const plateCount = (time: number) => landed.filter((t) => time >= t).length - (time > at('wrong') + 2.6 ? 1 : 0)

function Crowded({ time, w }: PartProps) {
  const left = ramp(time, at('open') + 3, 1.6)
  const eaten = time > at('open') + 2
  const grab = ramp(time, at('wrong') + 1.8, 1)
  const away = ramp(time, at('wrong') + 3, 1.4)
  const full = time >= at('full') + 3.8
  return (
    <g>
      {left < 1 && [0, 1, 2].map((i) => <Person key={i} x={place(i * 2) - left * 60} y={344} look={i} time={time} mood={1} opacity={1 - left} />)}
      {time >= at('full') && [3, 4, 6].map((look, i) => (
        <Person key={look} x={place(i * 2 + 2)} y={344} look={look} time={time} mood={i === 2 && grab > 0.2 ? -1 : 0.7} opacity={ramp(time, at('full') + 0.1 + i * 0.8)} />
      ))}
      <Table x={140} width={660} />
      {landed.map((t, i) => {
        if (time < t) return null
        const drop = (1 - ramp(time, t, 0.4)) * 50
        const slot = i < 3 ? [0, 2, 4][i]! : [1, 3, 6, 5, 7][i - 3]!
        const slice = i < 3 ? !eaten : i === 5 || time < t + 1.4
        const mine = slot === 6
        if (mine && grab > 0) return null
        return <Used key={i} x={place(slot)} y={TOP - drop} slice={mine || slice} />
      })}
      {time >= at('full') + 3 && time < at('wrong') + 0.6 && (
        <g opacity={ramp(time, at('full') + 3)}>
          <Person x={878} y={360} look={WAITER} time={time} mood={-0.7} facing={-1} arms="hold" />
          <Pizza x={878} y={288} size={34} order={0} baked={0.8} steam={time} />
          <Bubble x={874} y={168} shift={-22} text={w.full} opacity={full ? 1 : 0} />
        </g>
      )}
      {time >= at('wrong') + 0.4 && (
        <g>
          <TeamCook x={mix(900, 770, ramp(time, at('wrong') + 0.4, 1.2)) + away * 130} n={1} time={time} mood={0} facing={away > 0 ? 1 : -1} pose={grab > 0 ? 'hold' : 'point'} walking={away > 0 && away < 1} />
          {grab > 0 && <Used x={mix(place(6), 770, grab) + away * 130} y={mix(TOP, 292, grab)} slice />}
          <Bubble x={place(6)} y={152} shift={-20} text={w.hey} size={27} opacity={ramp(time, at('wrong') + 2.6)} />
        </g>
      )}
    </g>
  )
}

/** A cord shows who holds which plate. Plates 1, 4 and 6 are held. */
const holders: Record<number, { x: number; look: number }> = { 1: { x: place(1) + 34, look: 1 }, 4: { x: place(4) - 30, look: 4 }, 6: { x: place(6) - 34, look: 0 } }

function Asking({ time }: { time: number }) {
  const from = at('ask') + 1.8
  const speed = 1.15
  const step = (time - from) / speed
  const now = clamp(Math.floor(step), -1, 7)
  const come = ramp(time, at('ask') + 0.2, 1.4)
  const cartX = mix(1010, 838, come)
  const taken = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !holders[i] && step > i + 1.4)
  return (
    <g>
      {Object.entries(holders).map(([i, h]) => <Person key={i} x={h.x} y={344} look={h.look} time={time} mood={0.7} />)}
      <Table x={140} width={660} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const h = holders[i]
        if (taken.includes(i)) return null
        const go = h ? 0 : ramp(step, i + 0.45, 0.9)
        return (
          <g key={i}>
            <Used x={mix(place(i), 838, go)} y={mix(TOP, 276, go * go * go)} slice={Boolean(h)} />
            {h && <Cable from={[h.x, 236]} to={[place(i) + (h.x > place(i) ? 24 : -24), TOP - 2]} sag={16} stroke={color.sauce} width={6} />}
          </g>
        )
      })}
      <PlateCart x={cartX} plates={taken.length} turn={cartX * 5} />
      <Person x={cartX + 70} y={362} look={COLLECTOR} time={time} mood={0.6} facing={-1} walking={come > 0 && come < 1} />
      {now >= 0 && step < 8 && (holders[now]
        ? <Mark x={place(now)} y={TOP + 44} ok r={20} />
        : <Bubble x={place(now)} y={TOP - 14} text="?" size={28} opacity={1 - clamp((step - now - 0.6) * 5)} />)}
    </g>
  )
}

/** Three tables. Plates that are still needed move on to the next one. */
const TABLES = [60, 366, 672] as const
const trips = [
  { from: at('young') + 0.6, table: 0 }, { from: at('young') + 2.2, table: 0 }, { from: at('young') + 3.8, table: 1 },
  { from: at('name') + 1.2, table: 0 }, { from: at('name') + 4, table: 0 },
  { from: at('gen') + 0.8, table: 0 }, { from: at('gen') + 2.6, table: 1 }, { from: at('gen') + 4.6, table: 2 },
  { from: at('pause') + 1.6, table: 0 }, { from: at('pause') + 4.2, table: 0 },
]

function Ages({ time, w }: PartProps) {
  const trip = activeAt([{ from: 0, table: 0 }, ...trips].map((t) => ({ ...t, start: t.from })), time)
  const since = clamp((time - trip.from) / 1.3)
  const before = [...trips].reverse().find((t) => t.from < trip.from)?.table ?? 0
  const x = mix(TABLES[before]! + 150, TABLES[trip.table]! + 150, ramp(since, 0, 0.3))
  const stopped = pausedAt(time)
  // The guests stand still while the collector works.
  const calm = stopped ? Math.floor(time * 1.2) / 1.2 : time
  const numbered = time >= at('gen')
  const names = [w.young, w.older, w.old]
  return (
    <g>
      {[[1, 0], [4, 1], [6, 2]].map(([look, i]) => <Person key={i} x={TABLES[i!]! + 44} y={344} look={look!} time={calm} mood={0.7} />)}
      {TABLES.map((left, i) => (
        <g key={left}>
          <Table x={left} width={230} />
          <Plate x={left + 142} y={106} size={numbered ? 34 : 27} text={numbered ? `${i}` : names[i]!} fill={[color.leaf, '#d9930d', '#8a5aa8'][i]} />
          <Used x={left + 106} slice />
          <Cable from={[left + 48, 240]} to={[left + 82, TOP - 1]} sag={10} stroke={color.sauce} width={6} />
        </g>
      ))}
      {/* New plates keep coming to the first table. */}
      {[0, 1].map((k) => {
        const fresh = trip.table === 0 && since < 1 ? since < 0.4 + k * 0.12 : time > trip.from + 1.3 + k * 0.1 || trip.table !== 0
        return fresh && <Used key={k} x={TABLES[0] + 160 + k * 42} />
      })}
      {trip.table !== 1 || since < 0.5 ? <Used x={TABLES[1] + 174} /> : null}
      {time < at('gen') + 5.2 && <Used x={TABLES[2] + 174} />}
      <Moving time={time} from={at('young') + 1.7} table={0} />
      <Moving time={time} from={at('gen') + 1.9} table={0} />
      <Moving time={time} from={at('gen') + 3.7} table={1} />
      <PlateCart x={x} plates={2 + (since > 0.6 ? 2 : 0)} turn={x * 5} />
      <Person x={x + (trip.table === 2 ? 72 : 80)} y={362} look={COLLECTOR} time={time} mood={0.6} facing={-1} walking={since > 0 && since < 0.3} />
      {stopped && (
        <g transform="translate(480 48)">
          <circle r={34} fill={color.ink} />
          <path d="M-10-14V14M10-14V14" stroke={color.cheese} strokeWidth={10} strokeLinecap="round" />
        </g>
      )}
    </g>
  )
}

/** A plate that is still needed goes one table to the right. */
function Moving({ time, from, table }: { time: number; from: number; table: 0 | 1 }) {
  const go = ramp(time, from, 1)
  if (go <= 0 || go >= 1) return null
  return <Used x={mix(TABLES[table] + 160, TABLES[table + 1]! + 200, go)} y={TOP - Math.sin(go * Math.PI) * 90} slice />
}

const pauses = [at('pause') + 1.6, at('pause') + 4.2] as const
const pausedAt = (time: number) => pauses.some((from) => time >= from && time < from + 0.9)

/** Not everything can wait for the collector: an open fridge has to be closed at once. */
function Closing({ time }: { time: number }) {
  const t = time - at('using')
  const open = ramp(t, 1, 0.6) * (1 - ramp(t, 3.4, 0.6))
  const has = t > 2.2
  return (
    <g>
      <PlateCart x={150} plates={3} />
      <Person x={250} y={362} look={COLLECTOR} time={time} mood={0.4} facing={1} />
      <Table x={400} width={200} />
      <g transform="translate(790 0)">
        <Fridge x={0} y={356} open={open}>
          {!has && <Mozz x={0} y={-100} />}
          <Mozz x={-24} y={-182} />
          <Mozz x={26} y={-182} />
        </Fridge>
      </g>
      <TeamCook x={mix(610, 668, ramp(t, 0.2, 0.8))} n={1} time={time} mood={0.9} facing={1} pose={t > 0.8 && t < 2.2 ? 'point' : t > 3.2 && t < 4.2 ? 'point' : 'hold'} />
      {has && t < 3.2 && <Mozz x={668} y={300} />}
      {t >= 3.2 && <Mozz x={mix(668, 500, ramp(t, 3.2, 0.6))} y={mix(300, TOP + 6, ramp(t, 3.2, 0.6))} />}
      <Mark x={790} y={52} ok r={24} opacity={ramp(t, 4)} />
    </g>
  )
}

function Mozz({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-17-10Q-17-29 0-29T17-10Q17 0 0 0T-17-10Z" fill="#fffdf4" stroke="#d6cfb0" strokeWidth={2} />
      <path d="M-5-29Q0-37 5-29" fill="#fffdf4" stroke="#d6cfb0" strokeWidth={2} />
    </g>
  )
}

/** A guest who keeps every empty plate. The collector has to leave them all. */
function Holding({ time }: { time: number }) {
  const t = time - at('hold')
  const ended = time >= at('recap')
  const held = ended ? 0 : Math.min(6, 2 + Math.floor(Math.max(0, t) / 0.9))
  const x = ended ? mix(836, 420, ramp(time, at('recap') + 0.4, 2.4)) : mix(930, 836, ramp(t, 0.4, 1.2))
  const taken = ended ? [0, 1, 2, 3, 4, 5].filter((i) => x < 330 + i * 78 + 40).length : 0
  return (
    <g>
      <Person x={232} y={344} look={3} time={time} mood={0.6} />
      <Table x={170} width={600} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const px = 330 + i * 78
        if (i >= (ended ? 6 : held) || (ended && x < px + 40)) return null
        return (
          <g key={i}>
            <Used x={px} />
            {!ended && <Cable from={[252, 232 + i * 2]} to={[px - 20, TOP - 2]} sag={-14 - i * 11} stroke={color.sauce} width={5} />}
          </g>
        )
      })}
      <PlateCart x={x} plates={taken} turn={x * 5} />
      <Person x={x + 80} y={362} look={COLLECTOR} time={time} mood={ended ? 0.9 : -0.5} facing={-1} walking={ended && x > 421 && x < 835} />
      <Mark x={x} y={266} ok={false} r={20} opacity={ended ? 0 : ramp(t, 2.4)} />
    </g>
  )
}

/** The places on the table, taken one after the other. */
function Places({ time, w, opacity }: PartProps & { opacity: number }) {
  const used = plateCount(time)
  return (
    <g opacity={opacity}>
      <text x={60} y={420} fontSize={fitSize(w.room, 26, 420)} fontWeight={650} fill={color.ink}>{w.room}</text>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i} transform={`translate(${96 + i * 88} 474)`}>
          <rect x={-36} y={-32} width={72} height={64} rx={8} fill={i < used ? '#f2dcc0' : '#fff'} stroke={i < used ? '#c98a42' : color.muted} strokeWidth={3} strokeDasharray={i < used ? undefined : '7 6'} />
          {i < used && <CleanPlate x={0} y={2} size={28} />}
        </g>
      ))}
      <Node x={850} y={474} width={130} height={64} size={34} text={`${used} / 8`} fill={used === 8 ? color.sauce : color.track} ink={used === 8 ? '#fff' : color.ink} />
    </g>
  )
}

/** One question with two answers. */
function Question({ time, w, opacity }: PartProps & { opacity: number }) {
  const both = ramp(time, at('take') + 0.2)
  return (
    <g opacity={opacity}>
      <Node x={170} y={454} width={250} height={70} size={30} text={w.held} fill={color.cheese} opacity={ramp(time, at('ask') + 0.6)} />
      {[[w.yes, color.leaf, 414], [w.no, color.sauce, 494]].map(([text, tone, y], i) => (
        <g key={i} opacity={0.25 + both * 0.75}>
          <Arrow from={[306, 454]} to={[390, Number(y)]} stroke={String(tone)} width={5} />
          <g transform={`translate(450 ${y})`}>
            <CleanPlate x={0} y={8} size={34} />
            {i === 0 && <><path d="M-26 6Q-34-22-8-22" stroke={color.sauce} strokeWidth={6} strokeLinecap="round" fill="none" /><circle cx={0} cy={-20} r={9} fill="#c98d64" stroke={color.ink} strokeWidth={2} /></>}
          </g>
          <Node x={650} y={Number(y)} width={270} height={56} size={28} text={String(text)} fill={String(tone)} ink="#fff" />
          <Mark x={830} y={Number(y)} ok={i === 0} r={23} />
        </g>
      ))}
    </g>
  )
}

/** How often the collector comes to each table. */
function Visits({ time, w, opacity }: PartProps & { opacity: number }) {
  const gen = time >= at('gen')
  const p = clamp((time - (gen ? at('gen') + 0.4 : at('young') + 0.6)) / 4)
  const names = [w.young, w.older, w.old]
  return (
    <g opacity={opacity}>
      {[12, 4, 1].map((total, i) => (
        <g key={i} transform={`translate(0 ${390 + i * 48})`}>
          {gen
            ? <text x={36} y={29} fontSize={25} fontWeight={700} fill={color.ink}>Generation {i}</text>
            : <text x={36} y={29} fontSize={fitSize(names[i]!, 25, 170)} fontWeight={700} fill={color.ink}>{names[i]}</text>}
          <Track x={230} y={0} width={690} height={40} />
          {Array.from({ length: total }, (_, k) => {
            const when = (k + 1) / total
            return p >= when - 0.02 && (
              <g key={k} transform={`translate(${230 + when * 660} 20)`}>
                <circle r={15} fill={[color.leaf, '#d9930d', '#8a5aa8'][i]} />
                <path d="M-7 0L-2 5L7-5" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )
          })}
        </g>
      ))}
    </g>
  )
}

/** What the program can reach, and what it cannot. */
function Reach({ time, w, opacity }: PartProps & { opacity: number }) {
  const from = time >= at('recap') ? at('recap') : at('name')
  const lost = ramp(time, from + 2)
  const gone = ramp(time, from + (time >= at('recap') ? 3 : 4.2))
  return (
    <g opacity={opacity}>
      <Node x={130} y={454} width={170} height={66} size={28} text={w.program} fill={color.ink} ink="#fff" />
      <Arrow from={[222, 454]} to={[300, 454]} stroke={color.leaf} width={5} />
      <Node x={384} y={454} width={150} height={60} size={27} text={w.guest} fill="#e2f3e8" stroke={color.leaf} />
      <Arrow from={[466, 454]} to={[544, 454]} stroke={color.leaf} width={5} opacity={1 - lost} />
      {lost > 0 && lost < 1 && <path d="M492 436L518 472M518 436L492 472" stroke={color.sauce} strokeWidth={6} strokeLinecap="round" />}
      <g opacity={1 - gone * 0.8}>
        <Node x={628} y={454} width={150} height={60} size={27} text={w.order} fill={lost > 0.5 ? '#fff' : '#e2f3e8'} stroke={lost > 0.5 ? color.muted : color.leaf} dashed={lost > 0.5} />
        <Arrow from={[710, 454]} to={[752, 454]} stroke={lost > 0.5 ? color.muted : color.leaf} width={5} />
        <Node x={832} y={454} width={144} height={60} size={27} text={w.bill} fill={lost > 0.5 ? '#fff' : '#e2f3e8'} stroke={lost > 0.5 ? color.muted : color.leaf} dashed={lost > 0.5} />
      </g>
      <Mark x={628} y={404} ok={false} r={18} opacity={gone} />
      <Mark x={832} y={404} ok={false} r={18} opacity={gone} />
      <Mark x={384} y={404} ok r={18} opacity={gone} />
    </g>
  )
}

/** The work of the program, with two very small gaps. */
function Pause({ time, w, opacity }: PartProps & { opacity: number }) {
  const from = at('pause') + 0.3
  const x = (t: number) => 190 + clamp((t - from) / 5.6) * 730
  const now = x(time)
  return (
    <g opacity={opacity}>
      <text x={28} y={466} fontSize={fitSize(w.program, 26, 150)} fontWeight={650} fill={color.ink}>{w.program}</text>
      <Track x={190} y={426} width={730} height={62} />
      <rect x={190} y={426} width={Math.max(0, now - 190)} height={62} rx={7} fill={color.leaf} />
      {pauses.map((p) => now > x(p) && (
        <g key={p}>
          <rect x={x(p)} y={422} width={Math.min(14, now - x(p))} height={70} fill="#fbfdfc" />
          <g transform={`translate(${x(p) + 7} 400)`} opacity={ramp(time, p, 0.3)}>
            <circle r={17} fill={color.ink} />
            <path d="M-5-7V7M5-7V7" stroke={color.cheese} strokeWidth={5} strokeLinecap="round" />
          </g>
        </g>
      ))}
    </g>
  )
}

function Files({ time, w, opacity }: PartProps & { opacity: number }) {
  const shut = (i: number) => time > at('using') + 3.4 + i * 0.7
  return (
    <g opacity={opacity}>
      {[w.file, w.link].map((name, i) => (
        <g key={name} transform={`translate(0 ${422 + i * 66})`}>
          <Node x={130} y={0} width={190} height={50} size={27} text={name} fill={color.track} />
          <Arrow from={[236, 0]} to={[276, 0]} />
          <Node x={356} y={0} width={130} height={50} size={27} text={w.open} fill={shut(i) ? color.track : color.cheese} />
          <Arrow from={[432, 0]} to={[472, 0]} opacity={shut(i) ? 1 : 0.2} />
          <Node x={560} y={0} width={150} height={50} size={27} text={w.closed} fill={shut(i) ? color.leaf : color.track} ink={shut(i) ? '#fff' : color.muted} />
          <Mark x={664} y={0} ok r={20} opacity={shut(i) ? 1 : 0} />
        </g>
      ))}
      <text x={818} y={464} fontSize={fitSize(w.right, 28, 230)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.right}</text>
    </g>
  )
}

/** Memory fills up with things that are still held. */
function Kept({ time, w, opacity }: PartProps & { opacity: number }) {
  const held = Math.min(6, 2 + Math.floor(Math.max(0, time - at('hold')) / 0.9))
  return (
    <g opacity={opacity}>
      <RowLabel x={40} y={466}>{w.memory}</RowLabel>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(${206 + i * 84} 456)`}>
          <rect x={-35} y={-33} width={70} height={66} rx={8} fill={i < held ? '#fbe3df' : '#fff'} stroke={i < held ? color.sauce : color.muted} strokeWidth={3} strokeDasharray={i < held ? undefined : '7 6'} />
          {i < held && <><CleanPlate x={0} y={10} size={28} /><path d="M0 4Q-4-16 12-24" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" fill="none" /></>}
        </g>
      ))}
      <Node x={806} y={456} width={250} height={62} size={27} text={w.held2} fill={color.sauce} ink="#fff" opacity={ramp(time, at('hold') + 1.6)} />
    </g>
  )
}
