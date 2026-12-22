import { clamp, during, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { STAGE } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Booth, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { CLOSES, countersFor, guestsAt, MAX, MIN, OPENS } from './scale'
import { script } from './script'

const { at } = script
const words = {
  en: { guests: 'Guests', counters: 'Counters', closed: 'closed', perCounter: 'per counter', busy: 'busy', empty: 'empty', max: 'max', min: 'min', needed: 'needed', open: 'open', late: 'late', server: 'server', wait: 'all wait here' },
  tr: { guests: 'Müşteri', counters: 'Kasa', closed: 'kapalı', perCounter: 'kasa başına', busy: 'dolu', empty: 'boş', max: 'en çok', min: 'en az', needed: 'gereken', open: 'açık', late: 'geç', server: 'sunucu', wait: 'hepsi burada bekliyor' },
} satisfies Record<Lang, Record<string, string>>

const BOOTH_X = [100, 290, 480, 670, 860] as const

/** The hour on the clock at each moment of the episode. */
export function hourAt(time: number): number {
  if (time < at('lunch')) return 8 + clamp((time - at('open')) / 6) * 1.5
  if (time < at('all')) return 12
  if (time < at('rule')) return 15.7
  if (time < at('day')) return 12
  if (time < at('name')) return mix(OPENS, CLOSES, clamp((time - at('day') - 0.4) / 8))
  if (time < at('slow')) return 19.5
  if (time < at('oven')) return mix(17.6, 20.5, clamp((time - at('slow') - 0.6) / 6.6))
  return 19.5
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const hour = hourAt(time)
  const guests = guestsAt(hour)
  const slow = time >= at('slow') && time < at('oven')
  const open = time < at('all') ? 1
    : time < at('rule') ? MAX
    : time < at('day') ? mix(1, 4, clamp((time - at('rule') - 3) / 3))
    : slow ? countersFor(guestsAt(hour - 0.9)) : countersFor(guests)
  const queue = time < at('all') && guests > 6

  return (
    <>
      <PlainWall />
      <rect y={306} width={STAGE.width} height={62} fill={color.wood} />
      <rect y={306} width={STAGE.width} height={62} fill="url(#planks)" />
      {BOOTH_X.map((x, i) => {
        const up = clamp(open - i)
        const here = queue ? 0 : Math.min(Math.ceil(guests / Math.max(1, Math.floor(open))), guests - i * Math.ceil(guests / Math.max(1, Math.floor(open))))
        return (
          <g key={x} transform={`translate(${x} 312) scale(0.86) translate(${-x} -368)`}>
            <Booth x={x} number={i + 1}>
              {up > 0.4 && <Cook x={x} time={time} seed={i * 1.3} pose={(queue ? i === 0 : here > 0) ? 'making' : 'standing'} mood={queue ? -0.8 : here > 0 ? 1 : -0.2} skin={['#e2ac84', '#8a5a3c', '#f3cba9', '#c98d63', '#e2ac84'][i]} />}
            </Booth>
            {up < 1 && <Shutter x={x} down={1 - up} text={w.closed} />}
          </g>
        )
      })}
      {queue
        ? Array.from({ length: guests }, (_, i) => {
            const come = ramp(time, at('lunch') + i * 0.14, 0.8)
            return <Person key={i} x={mix(1000, 80 + i * 45, come)} y={365} look={i % 7} time={time} scale={0.46} mood={i > 4 ? -0.8 : 0} walking={come > 0 && come < 1} opacity={come > 0 ? 1 : 0} />
          })
        : BOOTH_X.flatMap((x, i) => {
            const lines = Math.max(1, Math.floor(open + 0.01))
            const share = Math.floor(guests / lines) + (i < guests % lines ? 1 : 0)
            if (i >= lines) return []
            return Array.from({ length: Math.min(share, 8) }, (_, g) => (
              <Person key={`${i}-${g}`} x={x - 64 + (g % 5) * 32} y={365} look={(i * 3 + g) % 7} time={time} scale={0.46} mood={share > 5 ? -0.6 : 0.6} />
            ))
          })}
      <Plate x={480} y={34} size={31} text="Autoscaling" opacity={show('name', 'limits') + show('recap')} />

      <Board>
        {show('oven', 'recap') > 0 ? <OneDatabase time={time} w={w} />
          : time < at('rule') ? <Simple w={w} guests={guests} open={open} />
          : time < at('day') ? <Rule time={time} w={w} />
          : <Day time={time} w={w} hour={time < at('name') ? hour : slow ? hour : CLOSES} limits={show('limits', 'slow')} late={slow} />}
      </Board>
      <Cut time={time} at={[at('all'), at('rule'), at('slow'), at('oven')]} />
    </>
  )
}

function Shutter({ x, down, text }: { x: number; down: number; text: string }) {
  const height = 186 * down
  return (
    <g>
      <rect x={x - 75} y={70} width={150} height={height} fill="#8f9d99" />
      {Array.from({ length: Math.floor(height / 15) }, (_, i) => <path key={i} d={`M${x - 75} ${84 + i * 15}h150`} stroke="#6d7a77" strokeWidth={3} />)}
      {down > 0.9 && <Plate x={x} y={166} size={25} text={text} />}
    </g>
  )
}

function Simple({ w, guests, open }: { w: (typeof words)[Lang]; guests: number; open: number }) {
  const lines = Math.floor(open)
  return (
    <g>
      <RowLabel y={426}>{w.guests}</RowLabel>
      {Array.from({ length: guests }, (_, i) => <circle key={i} cx={210 + i * 33} cy={417} r={12} fill={i < lines * 5 ? '#d9930d' : color.sauce} />)}
      <text x={888} y={428} fontSize={32} fontWeight={750} fill={color.ink}>{guests}</text>
      <RowLabel y={496}>{w.counters}</RowLabel>
      {Array.from({ length: MAX }, (_, i) => {
        const on = i < lines
        const busy = on && guests > i * 5
        return <Node key={i} x={256 + i * 128} y={486} width={116} height={44} size={23} text={on ? (busy ? w.busy : w.empty) : '–'} fill={busy ? color.counter : color.track} ink={busy ? '#fff' : color.ink} stroke={on && !busy ? color.sauce : 'none'} dashed />
      })}
      <text x={888} y={498} fontSize={32} fontWeight={750} fill={color.ink}>{lines}</text>
    </g>
  )
}

function Rule({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const part = (x: number, value: string, label: string, wait: number, fill?: string) => (
    <g opacity={ramp(time, at('rule') + wait)}>
      <Node x={x} y={436} width={130} height={78} size={46} text={value} fill={fill} ink={fill ? '#fff' : color.ink} />
      <text x={x} y={510} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{label}</text>
    </g>
  )
  return (
    <g>
      {part(190, '20', w.guests, 0.6)}
      <text x={335} y={452} fontSize={46} fontWeight={700} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('rule') + 1.6)}>÷</text>
      {part(480, '5', w.perCounter, 1.6)}
      <text x={625} y={452} fontSize={46} fontWeight={700} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('rule') + 4)}>=</text>
      {part(770, '4', w.counters, 4, color.counter)}
    </g>
  )
}

const X = (hour: number) => 190 + ((hour - OPENS) / (CLOSES - OPENS)) * 640
const Y = (guests: number) => 500 - guests * 4.4

/** Guests as bars, room for guests as a line. The line should follow the bars. */
function Day({ time, w, hour, limits, late }: { time: number; w: (typeof words)[Lang]; hour: number; limits: number; late: boolean }) {
  const hours = Array.from({ length: (CLOSES - OPENS) * 2 }, (_, i) => OPENS + i / 2)
  const line = hours.filter((h) => h <= hour).map((h) => {
    const y = Y(countersFor(guestsAt(late ? h - 0.9 : h)) * 5)
    return `${h === OPENS ? 'M' : 'L'}${X(h)} ${y}H${X(h + 0.5)}`
  }).join('')
  return (
    <g>
      <g fontSize={22} fontWeight={650}>
        <rect x={28} y={404} width={20} height={20} rx={4} fill="#e8b85c" />
        <text x={56} y={422} fill={color.ink}>{w.guests}</text>
        <path d="M28 460H48" stroke={color.counter} strokeWidth={6} />
        <text x={56} y={467} fill={color.ink}>{w.counters}</text>
      </g>
      {hours.map((h) => {
        const guests = guestsAt(h)
        const short = late && guests > countersFor(guestsAt(h - 0.9)) * 5
        return h <= hour ? <rect key={h} x={X(h) + 1} y={Y(guests)} width={18} height={500 - Y(guests)} rx={2} fill={short ? color.sauce : '#e8b85c'} /> : null
      })}
      <path d={line} fill="none" stroke={color.counter} strokeWidth={5} />
      <path d={`M190 500H830`} stroke={color.muted} strokeWidth={2} />
      {[8, 12, 16, 20, 24].map((h) => <text key={h} x={X(h)} y={526} fontSize={21} textAnchor="middle" fill={color.inkSoft}>{h}</text>)}
      {limits > 0 && (
        <g opacity={limits}>
          <path d={`M190 ${Y(25)}H830M190 ${Y(5)}H830`} stroke={color.sauce} strokeWidth={3} strokeDasharray="8 6" />
          <text x={842} y={Y(25) + 9} fontSize={23} fontWeight={700} fill={color.sauce}>{w.max} {MAX}</text>
          <text x={842} y={Y(5) + 9} fontSize={23} fontWeight={700} fill={color.sauce}>{w.min} {MIN}</text>
        </g>
      )}
      {late && <text x={842} y={444} fontSize={25} fontWeight={700} fill={color.sauce} opacity={ramp(time, at('slow') + 3)}>{w.late}!</text>}
    </g>
  )
}

function OneDatabase({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  return (
    <g>
      {BOOTH_X.map((x, i) => (
        <g key={x}>
          <Node x={96 + i * 128} y={412} width={114} height={42} size={22} text={`${w.server} ${i + 1}`} fill={color.counter} ink="#fff" />
          <Arrow from={[96 + i * 128, 438]} to={[318 + i * 17, 474]} grow={ramp(time, at('oven') + 1 + i * 0.3)} stroke={color.sauce} />
        </g>
      ))}
      <Node x={352} y={504} width={230} height={48} size={26} text="database" fill={color.ink} ink="#fff" />
      <text x={490} y={513} fontSize={25} fontWeight={650} fill={color.sauce} opacity={ramp(time, at('oven') + 2.6)}>← {w.wait}</text>
      <Mark x={808} y={440} ok={false} r={26} opacity={ramp(time, at('oven') + 3)} />
    </g>
  )
}
