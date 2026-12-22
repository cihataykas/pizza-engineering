import { activeAt, clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { DiningWall, GuestTable } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const DOOR = 232
const WIDE = 182
const ROOMS = [0, 1, 2, 3] as const
const left = (room: number) => DOOR + room * WIDE
const LOOKS = [3, 5, 0, 4, 2, 6, 1] as const
const TINTS = [color.leaf, '#4b6cb0', '#a8541c', '#7a4a9a'] as const
/** The moment each guest leaves the line, in seconds after the start of the line. */
const SENT = [0.4, 1.4, 2.4, 3.4]
const WALKS = 1.1

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const cue = activeAt(script.cues, time)
  const since = time - cue.start
  const id = cue.id
  const alone = time < at('four')
  const later = time >= at('replace')
  const come = (room: number) => alone ? (room ? 0 : 1) : id === 'four' ? ramp(since, 0.4 + room * 0.9, 0.6) : 1
  const seated = (room: number) => alone || id === 'four' ? (room ? 0 : 1) : id === 'door' ? (room ? ramp(since, SENT[room - 1]! + WALKS + room * 0.12, 0.2) : 1) : 1

  // In room 3 the waiter falls ill, and number 5 comes.
  const ill = id === 'replace' ? ramp(since, 0.6, 0.4) : 0
  const gone = id === 'replace' ? ramp(since, 2, 0.6) : later ? 1 : 0
  const fresh = id === 'replace' ? ramp(since, 3.2, 1.4) : later ? 1 : 0
  /** Waiter 2 goes and looks at the notes of waiter 1. */
  const peek = id === 'memory' ? ramp(since, 0.3, 0.9) - ramp(since, 4.2, 0.9) : 0
  const waiting = alone ? (time < at('line') ? 1 : 2 + Math.min(4, Math.floor((time - at('line')) / 0.8))) : id === 'four' ? 6 : id === 'door' ? 6 - SENT.slice(0, 3).filter((t) => since > t).length : 3

  return (
    <>
      <defs>
        <linearGradient id="cluster-sky" x2="0" y2="1"><stop offset="0" stopColor="#8fc4de" /><stop offset="1" stopColor="#e3f1ec" /></linearGradient>
      </defs>
      <rect width={DOOR} height={368} fill="url(#cluster-sky)" />
      <path d="M0 236Q30 206 62 226Q92 190 130 218Q170 196 232 232V330H0Z" fill="#7db58a" />
      <rect y={322} width={DOOR} height={46} fill="#b9c4c1" />
      <path d="M0 324H232" stroke="#8fa09c" strokeWidth={5} />

      {ROOMS.map((room) => {
        const x = left(room)
        const lit = room === 2 && later && id === 'replace' ? 1 - ramp(since, 2, 0.4) + ramp(since, 4.2, 0.4) : come(room)
        const sick = room === 2 ? ill : 0
        const swap = room === 2 && later
        return (
          <g key={room}>
            <DiningWall x={x} width={WIDE} />
            <path d={`M${x + WIDE / 2} 0V52`} stroke={color.woodDark} strokeWidth={5} />
            <path d={`M${x + WIDE / 2 - 26} 74Q${x + WIDE / 2} 34 ${x + WIDE / 2 + 26} 74Z`} fill={TINTS[room]} />
            <ellipse cx={x + WIDE / 2} cy={76} rx={14} ry={7} fill={lit > 0.5 ? '#ffe9a6' : '#6d7f7a'} />
            <GuestTable x={x + 58} time={time} scale={0.84} look={seated(room) > 0 ? LOOKS[room]! : undefined} here={seated(room)} mood={room === 2 && sick > 0 && fresh < 1 ? -0.6 : 0.8} />
            {come(room) > 0 && !(swap && gone === 1) && (
              <g opacity={come(room) * (swap ? 1 - gone : 1)}>
                <Helper x={x + 140 - (room === 1 ? peek * 128 : 0)} walking={room === 1 && peek > 0 && peek < 1} n={room + 1} time={time} tint={TINTS[room]!} mood={sick > 0 ? -1 : 0.7} lean={sick * 7} />
                {sick > 0 && <Mark x={x + 140} y={196} r={18} ok={false} opacity={sick} />}
              </g>
            )}
            {lit < 1 && <rect x={x} width={WIDE} height={368} fill="#0d1f2b" opacity={(1 - lit) * 0.78} />}
            <g>
              <circle cx={x + 30} cy={36} r={21} fill="#fff" stroke={color.ink} strokeWidth={4} />
              <text x={x + 30} y={45} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>{room + 1}</text>
            </g>
          </g>
        )
      })}
      {later && fresh > 0 && <Helper x={mix(DOOR + 24, left(2) + 140, fresh)} n={5} time={time} tint="#c2317a" mood={0.8} walking={fresh < 1} />}
      {ROOMS.slice(1).map((room) => <rect key={room} x={left(room) - 5} width={10} height={290} fill={color.woodDark} />)}

      <Mark x={left(1) - 16} y={206} r={18} ok opacity={peek === 1 ? 1 : 0} />

      {/* The front wall with the only door. */}
      <rect x={DOOR - 9} width={18} height={196} fill="#a5402f" />
      <rect x={DOOR - 9} width={18} height={196} fill="url(#bricks)" />
      <rect x={DOOR - 14} y={190} width={28} height={12} rx={3} fill={color.woodDark} />
      <Person x={194} y={362} look={OWNER} time={time} scale={0.8} mood={alone && time > at('line') ? -0.5 : 0.7} arms={(id === 'door' && since < 5) || id === 'replace' ? 'point' : 'down'} />
      {Array.from({ length: waiting }, (_, i) => {
        // The line stands two deep, the first guest next to the owner.
        const who = id === 'door' ? i + 6 - waiting : i
        const enter = alone && time >= at('line') && i > 0 ? ramp(time, at('line') + (i - 1) * 0.8, 0.6) : 1
        return { x: 142 - i * 27 - (1 - enter) * 60, y: 362 - (i % 2) * 26, who, i, enter }
      }).reverse().sort((a, b) => a.y - b.y).map(({ x, y, who, i, enter }) => (
        <Person key={i} x={x} y={y} look={[5, 0, 4, 2, 6, 1][who % 6]!} time={time} scale={0.76} mood={alone && time > at('line') + 1 ? -0.7 : 0.3} opacity={enter} walking={enter < 1} />
      ))}
      {id === 'door' && [1, 2, 3].map((room) => {
        const go = clamp((since - SENT[room - 1]!) / (WALKS + room * 0.12))
        return go > 0 && go < 1 && <Person key={room} x={mix(DOOR + 10, left(room) + 58, go)} y={366} look={LOOKS[room]!} time={time} scale={0.76} walking mood={0.8} />
      })}

      <Plate x={596} y={128} size={34} text="Cluster" opacity={show('name', 'own') + show('threads', 'memory') + show('recap')} />
      <Plate x={116} y={44} size={30} text="Port" opacity={show('own', 'threads') + show('recap')} />
      <Plate x={596} y={128} size={30} text="Process" opacity={show('own', 'threads')} />

      <Board>
        <g opacity={show('open', 'four')}>
          {ROOMS.map((room) => (
            <g key={room} opacity={ramp(time, 0.2 + room * 0.9, 0.3)}>
              <Cell x={left(room) + 8} width={WIDE - 16} on={room === 0} name={`${w.room} ${room + 1}`} state={room ? w.dark : w.full} known={room ? ramp(time, at('dark') + 0.8 + room * 0.7, 0.3) : ramp(time, 1)} />
            </g>
          ))}
          <RowLabel y={432}>{w.outside}</RowLabel>
          <text x={28} y={500} fontSize={52} fontWeight={750} fill={waiting > 2 ? color.sauce : color.ink}>{waiting}</text>
          <Mark x={92} y={482} r={21} ok={false} opacity={ramp(time, at('line') + 2)} />
        </g>
        <g opacity={show('four', 'name')}>
          <RowLabel y={462}>{id === 'door' ? w.guest : w.room}</RowLabel>
          {ROOMS.map((room) => {
            const stopped = room === 2 && id === 'replace' && ill > 0 && fresh < 1
            const on = id === 'four' ? come(room) : 1
            const guest = id === 'door' && room > 0 ? ramp(since, SENT[room - 1]!, 0.3) : 1
            return (
              <g key={room} opacity={on}>
                <rect x={left(room) + 8} y={392} width={WIDE - 16} height={128} rx={12} fill={stopped ? '#fbe3df' : color.track} stroke={stopped ? color.sauce : TINTS[room]} strokeWidth={4} />
                {id === 'door'
                  ? <g opacity={guest}><text x={left(room) + 91} y={440} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.room} {room + 1}</text><circle cx={left(room) + 91} cy={482} r={24} fill={TINTS[room]} /><text x={left(room) + 91} y={491} fontSize={27} fontWeight={750} textAnchor="middle" fill="#fff">{room + 1}</text></g>
                  : (
                    <g>
                      <Pad x={left(room) + 58} y={456} n={room === 2 && fresh === 1 ? 5 : room + 1} tint={room === 2 && fresh === 1 ? '#c2317a' : TINTS[room]!} size={1.5} />
                      <Mark x={left(room) + 132} y={room === 2 && id === 'replace' && ill > 0 ? 440 : 456} r={22} ok={!stopped} />
                      {room === 2 && id === 'replace' && ill > 0 && <text x={left(room) + 128} y={502} fontSize={fitSize(stopped ? w.ill : w.fresh, 25, 76)} fontWeight={700} textAnchor="middle" fill={stopped ? color.sauce : color.leaf}>{stopped ? w.ill : w.fresh}</text>}
                    </g>
                  )}
              </g>
            )
          })}
        </g>
        <g opacity={show('name', 'own')}>
          <Node x={116} y={456} width={180} height={72} size={26} text="shop.js" mono fill="#fff" stroke={color.ink} />
          {ROOMS.map((room) => {
            const born = ramp(since, 1.4 + room * 0.9, 0.5)
            return (
              <g key={room} opacity={born}>
                <Program x={left(room) + 8} tint={TINTS[room]!} />
                <text x={left(room) + 91} y={432} fontSize={24} fontWeight={700} textAnchor="middle" fill={TINTS[room]}>process {room + 1}</text>
                <Node x={left(room) + 91} y={478} width={136} height={50} size={24} text="shop.js" mono fill="#fff" stroke={color.ink} />
              </g>
            )
          })}
        </g>
        <g opacity={show('own', 'threads')}>
          {ROOMS.map((room) => (
            <g key={room} opacity={ramp(since, 0.3 + room * 0.4, 0.4)}>
              <Program x={left(room) + 8} tint={TINTS[room]!} />
              <Loop x={left(room) + 50} y={444} time={time} tint={TINTS[room]!} />
              <g transform={`translate(${left(room) + 128} 444)`}>
                {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-28 + (i % 3) * 20} y={-20 + Math.floor(i / 3) * 21} width={16} height={17} rx={3} fill={i < 2 + room ? TINTS[room] : '#fff'} stroke={TINTS[room]} strokeWidth={2.5} />)}
              </g>
              <text x={left(room) + 91} y={506} fontSize={fitSize(`loop + ${w.memory}`, 22, 154)} fontWeight={650} textAnchor="middle" fill={color.ink}>loop + {w.memory}</text>
            </g>
          ))}
          <g opacity={ramp(since, 3.2, 0.5)}>
            <Node x={100} y={456} width={160} height={84} size={27} text="Port 3000" fill={color.ink} ink="#fff" />
            <Arrow from={[186, 456]} to={[230, 456]} width={6} />
          </g>
        </g>
        <g opacity={show('threads', 'memory')}>
          <text x={240} y={404} fontSize={fitSize(`Worker thread: ${w.one}`, 25, 440)} fontWeight={700} textAnchor="middle" fill={color.ink}>Worker thread: {w.one}</text>
          <rect x={24} y={416} width={432} height={106} rx={12} fill={color.track} stroke={color.leaf} strokeWidth={5} />
          <Loop x={84} y={469} time={time} tint={color.leaf} size={1.15} />
          {[0, 1, 2].map((i) => <Node key={i} x={186 + i * 104} y={469} width={96} height={56} size={24} text={w.helper} fill="#4b6cb0" ink="#fff" opacity={ramp(since, 0.8 + i * 0.5, 0.4)} />)}
          <g opacity={ramp(since, 3, 0.5)}>
            <text x={720} y={404} fontSize={fitSize(`Cluster: ${w.many}`, 25, 440)} fontWeight={700} textAnchor="middle" fill={color.ink}>Cluster: {w.many}</text>
            {ROOMS.map((room) => (
              <g key={room} opacity={ramp(since, 3.2 + room * 0.4, 0.4)}>
                <rect x={506 + room * 109} y={416} width={101} height={106} rx={12} fill={color.track} stroke={TINTS[room]} strokeWidth={5} />
                <Loop x={556 + room * 109} y={469} time={time} tint={TINTS[room]!} size={1.15} />
              </g>
            ))}
          </g>
        </g>
        <g opacity={show('memory', 'recap')}>
          {ROOMS.map((room) => (
            <g key={room}>
              <rect x={28 + room * 144} y={392} width={126} height={128} rx={12} fill={color.track} stroke={TINTS[room]} strokeWidth={4} />
              <Pad x={91 + room * 144} y={446} n={room === 2 ? 5 : room + 1} tint={TINTS[room]!} size={1.3} />
              {room < 3 && <Mark x={163 + room * 144} y={430} r={17} ok={false} opacity={ramp(since, 1.4 + room * 0.5, 0.3)} />}
              <path d={`M${91 + room * 144} 486V506`} stroke={color.ink} strokeWidth={5} opacity={ramp(since, 4.2, 0.4)} />
            </g>
          ))}
          <g opacity={ramp(since, 4.2, 0.6)}>
            <path d="M91 506H690" stroke={color.ink} strokeWidth={5} />
            <Arrow from={[680, 506]} to={[738, 506]} width={5} />
            <g transform="translate(836 452)">
              <path d="M-88-46V46Q-88 66 0 66T88 46V-46Z" fill="#2f6f94" />
              <ellipse cy={-46} rx={88} ry={18} fill="#5b97b8" />
              <text y={20} fontSize={fitSize(w.data, 27, 160)} fontWeight={750} textAnchor="middle" fill="#fff">{w.data}</text>
            </g>
          </g>
        </g>
        <g opacity={show('recap')}>
          <Node x={110} y={456} width={164} height={84} size={29} text={`1 ${w.door}`} fill={color.ink} ink="#fff" />
          {ROOMS.map((room) => {
            const born = ramp(since, 0.8 + room * 0.7, 0.4)
            return (
              <g key={room} opacity={born}>
                <Program x={left(room) + 8} tint={TINTS[room]!} />
                <Node x={left(room) + 91} y={456} width={140} height={60} size={24} text="shop.js" mono fill="#fff" stroke={color.ink} />
              </g>
            )
          })}
          <Arrow from={[198, 456]} to={[232, 456]} width={6} opacity={ramp(since, 0.5)} />
        </g>
      </Board>
      <Cut time={time} at={[at('four'), at('name'), at('threads'), at('memory')]} />
    </>
  )
}

/** A waiter with a notepad of their own. */
function Helper({ x, n, time, tint, mood, lean = 0, walking = false }: { x: number; n: number; time: number; tint: string; mood: number; lean?: number; walking?: boolean }) {
  return (
    <g transform={`rotate(${lean} ${x} 362)`}>
      <Person x={x} y={362} look={WAITER} time={time + n} scale={0.8} mood={mood} arms="hold" walking={walking} />
      <Pad x={x} y={316} n={n} tint={tint} />
    </g>
  )
}

/** A notepad with the number of its owner. */
function Pad({ x, y, n, tint, size = 1 }: { x: number; y: number; n: number; tint: string; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x={-17} y={-21} width={34} height={42} rx={4} fill="#fffdf6" stroke={tint} strokeWidth={3.5} />
      <rect x={-17} y={-21} width={34} height={9} rx={3} fill={tint} />
      <text y={12} fontSize={23} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
    </g>
  )
}

function Program({ x, tint }: { x: number; tint: string }) {
  return <rect x={x} y={392} width={WIDE - 16} height={128} rx={12} fill={color.track} stroke={tint} strokeWidth={5} />
}

/** A small turning loop. */
function Loop({ x, y, time, tint, size = 1 }: { x: number; y: number; time: number; tint: string; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size}) rotate(${time * 90})`} fill="none" stroke={tint} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M15-13A20 20 0 1 0 20 2" />
      <path d="M17-25V-12H4" />
    </g>
  )
}

function Cell({ x, width, on, name, state, known }: { x: number; width: number; on: boolean; name: string; state: string; known: number }) {
  return (
    <g>
      <rect x={x} y={392} width={width} height={128} rx={12} fill={on ? '#e2f3e8' : color.track} stroke={on ? color.leaf : color.muted} strokeWidth={4} />
      {!on && <rect x={x - 2} y={390} width={width + 4} height={132} rx={13} fill="#3a4a52" opacity={known} />}
      <text x={x + width / 2} y={444} fontSize={fitSize(name, 28, width - 20)} fontWeight={750} textAnchor="middle" fill={!on && known > 0.5 ? '#fff' : color.ink}>{name}</text>
      <text x={x + width / 2} y={492} fontSize={fitSize(state, 26, width - 20)} fontWeight={650} textAnchor="middle" fill={on ? color.leaf : '#cfdad6'} opacity={known}>{state}</text>
    </g>
  )
}
