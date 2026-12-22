import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { NightStreet, RopeLoop } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const GUEST = 380
const STAFF = 560
const FEET = 360
/** The rope of the guest is yellow, the rope of the waiter is blue. */
const ROPE = { guest: color.cheese, waiter: '#7fc4ff' }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const leak = show('leak', 'weak')
  const first = time < at('let')

  // Both ropes at first. The waiter lets go in `let`, the guest takes the other rope along in `home`.
  const again = time >= at('name') && time < at('weak')
  const bound = first || again || (time >= at('see') && time < at('recap'))
  const loose = time < at('name') ? ramp(time, at('let') + 1, 0.7) : time < at('nil') ? ramp(time, at('weak') + 1, 0.7) : 1
  const thrown = ramp(time, at('hold') + 0.6, 0.7)
  const thrownBack = ramp(time, at('hold') + 2, 0.7)
  const guestRope = bound ? (time < at('hold') ? 0 : thrown) : 1
  const waiterRope = bound ? (time < at('hold') ? 0 : thrownBack) : 1 - loose
  const go = bound ? 0 : time < at('name') ? ramp(time, at('home') + 0.6, 2.4) : time >= at('recap') ? ramp(time, at('recap') + 1.6, 2.4) : time >= at('nil') ? 1 : 0
  const next = time < at('name') ? ramp(time, at('home') + 3.4, 2) : 0
  const guestX = mix(GUEST, 130, go)
  const staffX = mix(STAFF, 270, next)
  const number = !bound && loose > 0.6
  const stuck = show('stuck', 'let')
  const pull = bound && stuck > 0.5 ? Math.sin(time * 5) * 4 : 0
  const calls = show('nil', 'see')
  const holdsGuest = guestRope > 0 && go < 0.12

  return (
    <>
      <NightStreet sign={w.closed}>
        {leak > 0 && [0, 1].map((i) => (
          <g key={i} opacity={ramp(time, at('leak') + 1.2 + i * 1.2)}>
            <Pair time={time} x={[212, 866][i]!} looks={[[2, 3], [4, 5]][i]!} />
          </g>
        ))}
        <g>
          <Person x={guestX - pull} y={FEET} look={1} time={time} walking={go > 0.02 && go < 0.98} mood={bound && stuck > 0.5 ? -0.6 : go > 0 ? 1 : 0.4} facing={go > 0 ? -1 : 1} arms={guestRope > 0.1 && holdsGuest ? 'hold' : 'down'} opacity={1 - ramp(go, 0.93, 0.07)} />
          <Person x={staffX + pull} y={FEET} look={WAITER} time={time} walking={next > 0.02 && next < 0.98} mood={bound && stuck > 0.5 ? -0.6 : calls > 0.5 ? -0.2 : 0.6} facing={-1} arms={calls > 0.5 ? 'wave' : waiterRope > 0.1 || number ? 'hold' : 'down'} />
          {guestRope > 0 && holdsGuest && (
            <g>
              <path d={`M${guestX + 24 - pull} ${FEET - 62}Q${(GUEST + STAFF) / 2} ${FEET - 40} ${mix(guestX + 24, staffX - 30, guestRope) + pull} ${FEET - 70}`} stroke={ROPE.guest} strokeWidth={7} strokeLinecap="round" fill="none" />
              <RopeLoop x={staffX + pull} y={FEET} tone={ROPE.guest} up={70} opacity={ramp(guestRope, 0.9, 0.1)} />
            </g>
          )}
          {waiterRope > 0 && (
            <g>
              <path d={`M${staffX - 24 + pull} ${FEET - 62}Q${(GUEST + STAFF) / 2} ${FEET - 20} ${mix(staffX - 24, guestX + 30, waiterRope) - pull} ${FEET - 52}`} stroke={ROPE.waiter} strokeWidth={7} strokeLinecap="round" fill="none" />
              <RopeLoop x={guestX - pull} y={FEET} tone={ROPE.waiter} up={52} opacity={ramp(waiterRope, 0.9, 0.1)} />
            </g>
          )}
          {number && calls < 0.5 && next < 0.02 && (
            <Note x={staffX + 4} y={FEET - 92} width={84} height={50} tone={ROPE.waiter} size={25} lines={['555 12']} opacity={ramp(loose, 0.6, 0.4)} />
          )}
          {calls > 0.5 && (
            <g transform={`translate(${staffX + 42 + Math.sin(time * 9) * 6} ${FEET - 136})`}>
              <rect x={-11} y={-20} width={22} height={40} rx={5} fill={color.ink} stroke="#c3d2d4" strokeWidth={2} />
              <rect x={-7} y={-14} width={14} height={25} rx={2} fill="#8ff0d0" />
            </g>
          )}
        </g>
        {first && <OtherGuest time={time} />}
      </NightStreet>
      <Bubble x={GUEST} y={172} shift={-30} text={w.after} opacity={stuck * ramp(time, at('stuck') + 0.6)} />
      <Bubble x={STAFF} y={170} shift={30} text={w.after} opacity={stuck * ramp(time, at('stuck') + 1.6)} />
      <Bubble x={STAFF} y={170} shift={-40} text={w.nobody} opacity={calls * ramp(time, at('nil') + 1.6)} />
      <Plate x={250} y={60} size={33} text="Retain cycle" opacity={show('name', 'leak') + show('see')} />
      <Plate x={250} y={60} size={33} text="Leak" fill={color.sauce} opacity={leak} />
      <Plate x={250} y={60} size={33} text="Weak" fill={color.leaf} opacity={show('weak', 'see')} />

      <Board>
        <Circle time={time} w={w} ropes={[guestRope > 0.9 && holdsGuest, waiterRope > 0.9, loose > 0.5 && !bound]} gone={[go > 0.1, next > 0.1]} opacity={time < at('leak') ? 1 : show('weak', 'see') + show('recap')} />
        <g opacity={leak}>
          <text x={40} y={464} fontSize={fitSize(w.memory, 28, 150)} fontWeight={650} fill={color.ink}>{w.memory}</text>
          {Array.from({ length: 10 }, (_, i) => {
            const full = time >= at('leak') + 0.4 + Math.floor(i / 2) * 1
            return <rect key={i} x={206 + i * 72} y={416} width={64} height={64} rx={7} fill={full ? (i % 2 ? ROPE.waiter : ROPE.guest) : color.track} stroke={full ? color.ink : 'none'} strokeWidth={2.5} />
          })}
          {[0, 1, 2, 3, 4].map((i) => time >= at('leak') + 0.4 + i && <g key={i}><path d={`M${250 + i * 144} 438H${288 + i * 144}M${288 + i * 144} 458H${250 + i * 144}`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" /></g>)}
          <text x={560} y={516} fontSize={fitSize(w.full, 26, 600)} fontWeight={700} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('leak') + 3)}>{w.full}</text>
        </g>
        <g opacity={show('see', 'recap')}>
          {[[w.notice, false], [w.tool, true]].map(([text, ok], i) => (
            <g key={i} opacity={ramp(time, at('see') + 1.6 + i * 1.8)}>
              <Node x={330} y={418 + i * 74} width={360} height={56} size={28} text={String(text)} fill={i ? color.cheese : color.track} />
              <Mark x={552} y={418 + i * 74} r={22} ok={Boolean(ok)} />
            </g>
          ))}
          <g transform={`translate(${760 + Math.sin(time * 1.6) * 60} ${450 + Math.cos(time * 1.6) * 10})`} opacity={ramp(time, at('see') + 3.4)}>
            <circle r={42} fill="#e8f4fb" stroke={color.ink} strokeWidth={8} />
            <path d="M31 31L58 58" stroke={color.ink} strokeWidth={13} strokeLinecap="round" />
            <path d="M-20-8H18M18-8L9-16M20 10H-18M-18 10L-9 18" stroke={color.sauce} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </g>
      </Board>
      <Cut time={time} at={[at('name'), at('weak'), at('nil'), at('see'), at('recap')]} />
    </>
  )
}

/** Somebody whom nobody holds. This one can simply go home. */
function OtherGuest({ time }: { time: number }) {
  const go = clamp((time - at('open') - 1.2) / 4)
  if (go >= 1) return null
  return <Person x={mix(270, 128, go)} y={FEET} look={0} time={time} walking={go > 0} mood={1} facing={-1} opacity={1 - ramp(go, 0.92, 0.08)} />
}

/** Two more who hold each other. */
function Pair({ time, x, looks }: { time: number; x: number; looks: number[] }) {
  return (
    <g>
      <Person x={x - 50} y={FEET - 2} look={looks[0]!} time={time} mood={-0.5} arms="hold" scale={0.8} />
      <Person x={x + 50} y={FEET - 2} look={looks[1]!} time={time} mood={-0.5} arms="hold" facing={-1} scale={0.8} />
      <path d={`M${x - 30} ${FEET - 52}Q${x} ${FEET - 40} ${x + 26} ${FEET - 58}`} stroke={ROPE.guest} strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d={`M${x + 30} ${FEET - 50}Q${x} ${FEET - 24} ${x - 26} ${FEET - 42}`} stroke={ROPE.waiter} strokeWidth={6} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** Two boxes and what holds what. The black square counts the hands on a box. */
function Circle({ time, w, ropes, gone, opacity }: { time: number; w: Words; ropes: boolean[]; gone: boolean[]; opacity: number }) {
  if (opacity <= 0) return null
  const [guestHolds, waiterHolds, weakly] = ropes
  const nil = gone[0]
  const real = time >= at('weak')
  const box = (x: number, side: number, text: string, count: number, tone: string, away: boolean) => (
    <g>
      <Node x={x} y={452} width={190} height={76} size={30} text={text} fill={away ? '#fff' : tone} stroke={away ? color.muted : 'none'} ink={away ? color.inkSoft : color.ink} dashed={away} />
      {!away && <Node x={x + side * 134} y={452} width={62} height={62} size={38} text={`${count}`} fill={count ? color.ink : color.leaf} ink="#fff" />}
      {!away && <text x={x + side * 134} y={510} fontSize={fitSize(w.count, 23, 110)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.count}</text>}
    </g>
  )
  return (
    <g opacity={opacity}>
      {box(290, -1, w.guest, waiterHolds ? 1 : 0, ROPE.guest, Boolean(gone[0]))}
      {box(670, 1, w.waiter, guestHolds ? 1 : 0, ROPE.waiter, Boolean(gone[1]))}
      {guestHolds && <Arrow from={[394, 434]} to={[564, 434]} stroke="#b0720a" width={6} />}
      {waiterHolds && <Arrow from={[566, 472]} to={[396, 472]} stroke="#2f7dbf" width={6} />}
      {weakly && !gone[1] && (
        <g>
          <path d="M562 472H398" stroke={nil ? color.muted : '#2f7dbf'} strokeWidth={4} strokeDasharray="4 9" strokeLinecap="round" />
          {!nil && <path d="M409 463L398 472L409 481" stroke="#2f7dbf" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          <Node x={480} y={nil ? 472 : 506} width={nil ? 80 : 150} height={40} size={24} text={nil ? 'nil' : real ? 'weak' : w.number} fill={nil ? '#fff' : '#e4f2fd'} stroke={nil ? color.sauce : 'none'} ink={nil ? color.sauce : color.ink} dashed={nil} />
        </g>
      )}
      <g opacity={during(script, time, 'nil', 'see') * ramp(time, at('nil') + 3.4)}>
        <Node x={480} y={406} width={160} height={46} size={26} text={w.look} fill={color.cheese} />
      </g>
    </g>
  )
}
