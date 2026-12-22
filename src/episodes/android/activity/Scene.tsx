import { activeAt, during, follow, ramp } from '../../../engine/timeline'
import { BoltSign, Chamber, Speaker } from '../../../shop/AndroidParts'
import { Till } from '../../../shop/Backroom'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y, STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import { MenuCard, menu } from '../../../shop/Storefront'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const LEFT = 184
const WIDE = 254
const STEP = 260
const TINTS = ['#ffe3b0', '#cfe6c4', '#d9cdee']
/** Where the guest stands in a room. */
const SPOT = 56
const roomX = (room: number) => LEFT + room * STEP

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const told = time >= at('enter')
  const single = time >= at('one') && time < at('recap')
  const s = at('states')

  // The guest walks from room to room.
  const place = follow([
    [at('all') + 1.2, 0], [at('all') + 3, 1], [at('enter') - 0.01, 1], [at('enter'), 0], [at('enter') + 3.6, 0], [at('enter') + 5, 1],
    [at('leave') + 1.4, 1], [at('leave') + 2.8, 2], [s + 1, 2], [s + 2, 1], [s + 3.6, 1], [s + 4.5, 2],
    [at('system') + 0.4, 2], [at('system') + 1.8, 3.2], [at('one'), 3.2], [at('one') + 0.01, 0], [at('recap') - 0.01, 0], [at('recap'), 1],
  ], time)
  const walking = place % 1 !== 0 && place < 3.1
  const away = place > 3

  const on = (start: number, end = Infinity) => Math.min(ramp(time, start, 0.5), 1 - ramp(time, end, 0.5))
  const lights = told
    ? [
      Math.max(1 - ramp(time, at('enter') + 4.6, 0.5)),
      Math.max(on(at('enter') + 2.4, at('leave') + 2.6), on(s + 1.5, s + 2.6) + on(s + 2.6, s + 3.6) * 0.55, on(at('recap') - 0.2)),
      Math.max(on(at('leave') + 0.8, s + 1.5), on(s + 3.6, at('system') + 1.6)),
    ]
    : [1, 1, 1]
  const closed = ramp(time, at('system') + 3, 0.8) * (time < at('one') ? 1 : 0)
  const sets = told
    ? [
      1 - closed,
      Math.max(on(at('enter') + 1.6, at('clear') + 2), on(s + 0.4, s + 4.9), on(at('recap') - 0.2)),
      Math.max(on(at('leave') + 0.4) - closed),
    ]
    : [1, 1, 1]
  const lit = lights.map((value) => value * (1 - closed))

  const step = [s + 0.4, s + 1.5, s + 2.6, s + 3.6, s + 4.9].filter((start) => time >= start).length - 1
  const call = time < at('leave')
    ? { text: w.coming, from: at('enter') + 0.4, to: at('leave') }
    : time < at('clear') ? { text: w.leaving, from: at('leave') + 0.8, to: at('clear') } : { text: w.space, from: at('clear') + 0.5, to: at('name') }
  const calling = told && time < at('name') ? Math.min(ramp(time, call.from, 0.4), 1 - ramp(time, call.to - 0.5, 0.4)) : 0
  const screen = single ? Math.floor(((time - at('one')) / (at('recap') - at('one'))) * 3) : 0

  return (
    <>
      <PlainWall width={LEFT} />
      <Panel lit={single ? [1, 0, 0] : lit} />
      {!told && (
        <Note x={88} y={82} width={112} height={56} tone="#d9930d">
          <BoltSign x={-34} y={34} on size={0.8} />
          <text x={14} y={42} fontSize={27} fontWeight={750} textAnchor="middle" fill={time >= at('waste') ? color.sauce : color.ink}>{Math.floor(40 + time * 2 + ramp(time, at('waste') + 0.5, 3.4) * 90)}</text>
        </Note>
      )}
      <Person x={84} y={360} look={OWNER} time={time} mood={time >= at('waste') && !told ? -0.7 : 0.8} arms={calling > 0.4 ? 'point' : 'down'} />
      {single ? (
        <Chamber x={roomX(0)} width={STAGE.width - LEFT} lamp={420} lit={1} set={1} tint={TINTS[screen]}
          front={<Person x={250} y={360} look={3} time={time} mood={0.9} />}>
          <Table x={420} width={190} />
          <Thing room={screen} x={515} />
        </Chamber>
      ) : [0, 1, 2].map((room) => (
        <Chamber key={room} x={roomX(room)} width={WIDE} lamp={150} lit={lit[room]!} set={sets[room]!} tint={TINTS[room]}
          front={!away && Math.floor(place + 0.5) === room && !walking ? <Person x={SPOT} y={360} look={3} time={time} mood={0.8} /> : null}>
          <Table x={108} width={130} />
          <Thing room={room} x={173} />
        </Chamber>
      ))}
      {!single && [1, 2].map((room) => <rect key={room} x={roomX(room) - 6} width={6} height={STAGE.shop} fill={color.woodDark} />)}
      <rect x={LEFT - 8} width={8} height={STAGE.shop} fill={color.woodDark} />
      {!single && walking && <Person x={roomX(0) + SPOT + place * STEP} y={362} look={3} time={time} walking mood={0.8} />}
      {!single && [0, 1, 2].map((room) => (
        <g key={room}>
          <Plate x={roomX(room) + 58} y={36} size={22} text={w.rooms[room]!} fill={color.counter} />
          <Speaker x={roomX(room) + 230} y={38} time={time} on={(time < at('leave') ? room === 1 : time < at('clear') ? room > 0 : room === 1) ? calling : 0} />
        </g>
      ))}
      <Bubble x={84} y={172} shift={8} size={22} text={call.text} opacity={calling} />
      <Plate x={roomX(1) + 124} y={106} size={32} text="Activity" opacity={show('name', 'states') + show('recap')} />
      <Plate x={802} y={64} size={34} text="Activity" opacity={single ? 1 : 0} />
      {single && <Plate x={roomX(0) + 70} y={36} size={24} text={w.rooms[screen]!} fill={color.counter} />}

      <Board>
        {time < at('name') && (
          <g>
            <RowLabel y={426}>{w.lamp}</RowLabel>
            <RowLabel y={498}>{told ? w.table : w.guest}</RowLabel>
            {[0, 1, 2].map((room) => {
              const x = roomX(room) + WIDE / 2
              const lamp = lit[room]! > 0.5
              const table = sets[room]! > 0.5
              const here = place === room
              return (
                <g key={room}>
                  <Node x={x} y={418} width={150} height={52} size={27} text={lamp ? w.on : w.off} fill={lamp ? color.cheese : color.track} stroke={lamp ? '#d9930d' : 'none'} />
                  {told
                    ? <Node x={x} y={490} width={150} height={52} size={27} text={table ? w.set : w.empty} fill={table ? '#e2f3e8' : '#fff'} stroke={table ? color.leaf : color.muted} dashed={!table} />
                    : <Node x={x} y={490} width={150} height={52} size={27} text={here ? w.here : '–'} fill={here ? '#dbe4f5' : color.track} stroke={here ? '#4b6cb0' : 'none'} />}
                  {!told && !here && <Mark x={x + 102} y={418} r={20} ok={false} opacity={ramp(time, at('waste') + 0.8 + room * 0.4)} />}
                </g>
              )
            })}
          </g>
        )}
        <States w={w} step={step} time={time} opacity={show('name', 'system') + show('recap')} />
        <Memory w={w} time={time} opacity={show('system', 'one')} />
        <g opacity={show('one', 'recap')}>
          <rect x={90} y={384} width={780} height={144} rx={12} fill="#fff6d6" stroke="#d9930d" strokeWidth={4} />
          <text x={480} y={418} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.screens}</text>
          {w.rooms.map((name, i) => <Node key={i} x={230 + i * 250} y={474} width={210} height={62} size={29} text={name} fill={i === screen ? color.counter : '#fff'} ink={i === screen ? '#fff' : color.ink} stroke={color.counter} />)}
        </g>
      </Board>
      <Cut time={time} at={[at('enter'), at('one'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** What stands on the table of each room. */
function Thing({ room, x }: { room: number; x: number }) {
  if (room === 0) return <MenuCard x={x - 33} y={COUNTER_Y - 102} item={menu[0]} scale={0.64} />
  if (room === 1) return <Pizza x={x} y={COUNTER_Y - 16} size={48} order={0} baked={0.9} />
  return <Till x={x} y={COUNTER_Y - 6} value="90" />
}

/** The switches of the owner: one lamp for each room. */
function Panel({ lit }: { lit: number[] }) {
  return (
    <g transform="translate(88 44)">
      <rect x={-66} y={-26} width={132} height={52} rx={8} fill="#dfe8ea" stroke="#7f9399" strokeWidth={3} />
      {lit.map((value, i) => <circle key={i} cx={-40 + i * 40} r={13} fill={value > 0.5 ? color.cheese : '#5d7378'} stroke={color.ink} strokeWidth={3} />)}
    </g>
  )
}

function States({ w, step, time, opacity }: { w: Words; step: number; time: number; opacity: number }) {
  if (opacity <= 0) return null
  const now = time < at('states') ? -1 : time >= at('recap') ? 1 : step
  return (
    <g opacity={opacity}>
      {w.states.map((name, i) => {
        const active = i === now
        const lit = i === 1 ? 1 : i === 2 ? 0.55 : 0
        return (
          <g key={i} opacity={time < at('states') ? ramp(time, at('name') + 0.4 + i * 0.5) : 1}>
            <Node x={106 + i * 187} y={424} width={164} height={54} size={25} text={name} fill={active ? color.ink : color.track} ink={active ? '#fff' : color.ink} />
            {i < 4 && <Arrow from={[190 + i * 187, 424]} to={[209 + i * 187, 424]} width={3} />}
            <g transform={`translate(${106 + i * 187} 492)`}>
              <rect x={-52} y={-30} width={104} height={60} rx={7} fill={i === 4 ? '#fff' : '#ffe3b0'} stroke={color.ink} strokeWidth={3} strokeDasharray={i === 4 ? '7 6' : undefined} />
              {i < 4 && <path d="M-6 26V4H34V26" stroke={color.woodDark} strokeWidth={6} fill="none" />}
              {i < 4 && <rect x={-51} y={-29} width={102} height={58} rx={6} fill="#0d1a2b" opacity={(1 - lit) * 0.6} />}
              {i < 4 && <circle cx={-26} cy={-10} r={11} fill={lit ? color.cheese : '#5d7378'} opacity={lit === 0.55 ? 0.7 : 1} />}
              {i === 4 && <Mark x={0} y={0} r={16} ok={false} />}
            </g>
          </g>
        )
      })}
    </g>
  )
}

/** The memory of the phone fills up, and the app that nobody sees has to go. */
function Memory({ w, time, opacity }: { w: Words; time: number; opacity: number }) {
  if (opacity <= 0) return null
  const start = at('system')
  const gone = ramp(time, start + 3, 0.6)
  const tones = ['#4b6cb0', '#2f8f94', '#8a5aa8']
  const stage = activeAt([{ start, n: 2 }, { start: start + 1.6, n: 3 }], time).n
  return (
    <g opacity={opacity}>
      <RowLabel y={438}>{w.memory}</RowLabel>
      <Track x={150} y={400} width={780} height={60} />
      <g opacity={1 - gone}><Node x={246} y={430} width={186} height={56} size={26} text={w.shop} fill={color.counter} ink="#fff" /></g>
      {w.other.map((name, i) => i < stage && <Node key={i} x={440 + i * 194} y={430} width={186} height={56} size={26} text={name} fill={tones[i]} ink="#fff" opacity={i === 2 ? ramp(time, start + 1.6) : 1} />)}
      <Mark x={246} y={430} r={22} ok={false} opacity={gone} />
      <Node x={246} y={500} width={186} height={46} size={25} text={w.saved} fill="#e2f3e8" stroke={color.leaf} opacity={ramp(time, start + 4)} />
      <Mark x={366} y={500} r={18} ok opacity={ramp(time, start + 4)} />
    </g>
  )
}
