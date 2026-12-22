import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Axis, Bar, Board, RowLabel, Track } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { Clock, COUNTER_Y, CUSTOMER_X, SPOT } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, minutes } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza, Slice } from '../../../shop/Pizza'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: { slice: 'A slice,\nplease', now: 'right away', fresh: 'fresh', old: 'too old', kitchen: 'Kitchen', copy: 'Copy', price: 'Napoli', guest: 'Guest' },
  tr: { slice: 'Bir dilim\nlütfen', now: 'hemen', fresh: 'taze', old: 'bayat', kitchen: 'Mutfak', copy: 'Kopya', price: 'Napoli', guest: 'Müşteri' },
} satisfies Record<Lang, Record<string, string>>

/** Minutes to make and bake one pizza. */
const WAIT = 8
const guests = [0, 1, 2] as const

/** When each guest gets a slice, in minutes since the start of the round. */
export const servedAt = (cached: boolean, guest: number) =>
  cached ? WAIT + guest * 0.8 : WAIT * (guest + 1)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const unit = minutes[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const cached = time >= at('case')

  const minute = !cached
    ? clamp((time - at('open') - 3) / (at('case') - at('open') - 3.6)) * 24.5
    : time < at('hit') ? clamp((time - at('miss') - 0.3) / 6.4) * 7.9
    : mix(7.9, 10.4, clamp((time - at('hit')) / 5))
  const cycle = cached ? minute : minute % WAIT
  const cooking = minute > 0 && (cached ? minute < WAIT : minute < 24)
  const made = clamp(cycle / 2)
  const age = clamp((time - at('stale') - 1) / 3.6)
  const renewed = time >= at('stale') + 5.6
  const slices = !cached || minute < WAIT ? 0 : time >= at('name') ? 3 : 5 - guests.filter((g) => minute >= servedAt(true, g)).length
  const old = renewed ? 0 : age
  const pose = cooking && made < 1 ? 'making' : 'standing'

  return (
    <>
      <Room
        time={time}
        back={
          <>
            <Clock minute={minute} unit={unit} />
            <Cook x={cooking && made >= 1 ? mix(SPOT.counter, SPOT.oven, ease(clamp((cycle - 2) / 0.4))) : SPOT.counter} time={time} pose={pose} mood={cached ? 1 : 0.2} />
          </>
        }
        baking={cooking && made >= 1 && <Pizza x={818} y={252} size={27} order={0} baked={clamp((cycle - 2) / 6)} />}
        front={
          <>
            {cooking && made < 1 && <Pizza x={SPOT.counter} y={COUNTER_Y - 12} size={42} order={0} made={made} />}
            {cached && <DisplayCase slices={slices} old={old} appear={ramp(time, at('case') + 1)} />}
            {guests.map((g) => {
              const got = minute >= servedAt(cached, g)
              return (
                <g key={g}>
                  <Person x={CUSTOMER_X[g]} y={362 + g * 2} look={g + 3} time={time} mood={got ? 1 : minute > 6 ? -0.5 : 0} arms={got ? 'hold' : 'down'} />
                  {got && <Slice x={CUSTOMER_X[g]} y={302} size={26} />}
                </g>
              )
            })}
          </>
        }
      />
      <Bubble x={206} y={196} shift={-20} text={w.slice} opacity={show('open', 'slow')} />
      <Plate x={440} y={56} size={36} text="Cache" opacity={show('name', 'words') + show('recap')} />
      <Plate x={560} y={184} size={24} text={old > 0.6 ? w.old : w.fresh} fill={old > 0.6 ? color.sauce : color.leaf} opacity={show('stale', 'code')} />

      <Board>
        {time >= at('copies') && time < at('hard') ? <ManyGuests time={time} w={w} /> : time < at('hard') || time >= at('recap') ? (
          <g>
            {guests.map((g) => {
              const y = 384 + g * 38
              const wait = cached ? (g === 0 ? WAIT : 0.6) : WAIT
              const begin = cached ? (g === 0 ? 0 : servedAt(true, g) - 0.6) : g * WAIT
              const done = minute >= begin + wait
              const label = `${g + 1}. ${w.guest}`
              return (
                <g key={g}>
                  <Track y={y} height={30} />
                  <RowLabel y={y + 23}>{lang === 'en' ? `${w.guest} ${g + 1}` : label}</RowLabel>
                  <Bar from={0} to={wait} now={minute - begin} y={y} height={30} fill={wait > 1 ? '#d9930d' : color.leaf} label={`${WAIT} ${unit}`} />
                  {wait < 1 && <text x={204} y={y + 22} fontSize={22} fontWeight={650} fill={color.leaf} opacity={done ? 1 : 0}>{w.now}</text>}
                  {cached && (
                    <Node x={860} y={y + 15} width={90} height={30} size={21} text={g === 0 ? 'miss' : 'hit'} fill={g === 0 ? '#d9930d' : color.leaf} ink="#fff" opacity={show('words')} />
                  )}
                </g>
              )
            })}
            <Axis unit={unit} marks={[0, 8, 16, 24]} />
          </g>
        ) : (
          <OldCopy time={time} w={w} />
        )}
      </Board>
      <CodeCard source={code} title="JavaScript" opacity={show('code', 'copies')} />
      <Cut time={time} at={[at('case')]} />
    </>
  )
}

function DisplayCase({ slices, old, appear }: { slices: number; old: number; appear: number }) {
  return (
    <g transform={`translate(560 ${COUNTER_Y - 7 - (1 - appear) * 30})`} opacity={appear}>
      <rect x={-104} y={-8} width={208} height={9} rx={2} fill={color.woodDark} />
      <rect x={-98} y={-58} width={196} height={50} fill="#fff4d8" />
      <ellipse cx={0} cy={-50} rx={98} ry={36} fill="url(#lamp)" />
      {Array.from({ length: Math.min(slices, 5) }, (_, i) => (
        <Slice key={i} x={-74 + i * 37} y={-30} size={18} old={old} />
      ))}
      <rect x={-98} y={-58} width={196} height={50} fill="#fff" opacity={0.18} />
      <path d="M-60-58L-84-8M-46-58L-70-8" stroke="#fff" strokeWidth={5} opacity={0.6} />
      <rect x={-102} y={-64} width={204} height={8} rx={3} fill={color.counterDark} />
      <path d="M-100-58V-8M100-58V-8" stroke={color.counterDark} strokeWidth={4} />
    </g>
  )
}

/** One copy, read again and again. */
function ManyGuests({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const served = clamp((time - at('copies') - 2) / 4) * 60
  return (
    <g>
      <Node x={130} y={452} width={190} height={64} size={25} text={`${w.price}: 90`} fill={color.leaf} ink="#fff" />
      <Arrow from={[238, 452]} to={[296, 452]} stroke={color.muted} />
      {Array.from({ length: 60 }, (_, i) => {
        const x = 330 + (i % 20) * 30
        const y = 408 + Math.floor(i / 20) * 44
        return (
          <g key={i} fill={i < served ? color.leaf : '#c9d7d2'}>
            <circle cx={x} cy={y - 7} r={7} />
            <path d={`M${x - 10} ${y + 15}Q${x - 10} ${y + 2} ${x} ${y + 2}T${x + 10} ${y + 15}Z`} />
          </g>
        )
      })}
    </g>
  )
}

/** The real price moves on while the copy stays behind. */
function OldCopy({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const changed = time >= at('hard') + 2.5
  const row = (y: number, label: string, price: number, ok: boolean) => (
    <g>
      <RowLabel y={y + 33}>{label}</RowLabel>
      <rect x={190} y={y} width={330} height={50} rx={8} fill={color.track} />
      <text x={212} y={y + 34} fontSize={26} fontWeight={650} fill={color.ink}>{w.price}</text>
      <text x={498} y={y + 34} fontSize={28} fontWeight={750} textAnchor="end" fill={ok ? color.ink : color.sauce}>{price}</text>
      <Mark x={556} y={y + 25} ok={ok} />
    </g>
  )
  return (
    <g>
      {row(394, w.kitchen, changed ? 100 : 90, true)}
      {row(462, w.copy, 90, !changed)}
    </g>
  )
}
