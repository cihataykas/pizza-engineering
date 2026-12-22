import type { ReactNode } from 'react'
import { fill } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Coin } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { HangingBell, Ledger } from '../../../shop/IosParts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza, Slice } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
/** When a line of the notebook changes: 0 pizzas, 1 tables, 2 money. */
const NEWS = [
  { time: at('bell') + 1, line: 2, by: 90 },
  { time: at('money') + 1, line: 2, by: 80 },
  { time: at('pizzas') + 1.2, line: 0, by: 1 },
  { time: at('update') + 0.8, line: 1, by: 1 },
  { time: at('update') + 3, line: 2, by: 90 },
  { time: at('recap') + 1, line: 0, by: 1 },
]
const START = [12, 5, 480]
const ICONS: ReactNode[] = [
  <Slice key="0" x={0} y={0} size={17} />,
  <path key="1" d="M-17-8H17M-11-8V14M11-8V14" stroke={color.wood} strokeWidth={6} strokeLinecap="round" />,
  <Coin key="2" x={0} y={0} r={14} />,
]
/** The strings run from a line of the notebook, along the ceiling, to a bell. */
const STRINGS = ['M322 162L262 40H206V84', 'M638 210L672 36H884V84', 'M638 258L716 58H748V84']
const BELLS = [206, 884, 748]
const TONES = ['#d9930d', '#4b6cb0', color.leaf]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const single = time < at('strings')
  const news = NEWS.filter((item) => time >= item.time)
  const last = news.at(-1)
  const since = last ? time - last.time : 99
  const values = START.map((value, i) => value + news.reduce((sum, item) => sum + (item.line === i ? item.by : 0), 0))
  const ringing = (i: number) => (!single && last?.line === i ? clamp(1.8 - since, 0, 1) : 0)

  // In the first chapter everyone comes at every change. Two of them go back for nothing.
  const come = single ? ramp(time, at('bell') + 1.6, 1.2) : 0
  const tied = (i: number) => (single ? 0 : ramp(time, at('strings') + 1 + i * 0.9, 1))
  const stay = (i: number) => (single ? come > 0.5 : ringing(i) > 0)
  const making = !stay(0)

  return (
    <>
      <PlainWall />
      {STRINGS.map((d, i) => tied(i) > 0 && (
        <path key={i} d={d} fill="none" stroke={TONES[i]} strokeWidth={ringing(i) > 0 ? 7 : 4.5} strokeLinejoin="round" pathLength={1} strokeDasharray={`${tied(i)} 2`} />
      ))}
      {BELLS.map((x, i) => <HangingBell key={x} x={x} y={86} time={time} ring={ringing(i)} opacity={ramp(tied(i), 0.7, 0.3)} />)}
      {single && (
        <g>
          <path d="M480 0V14" stroke={color.ink} strokeWidth={4} />
          <HangingBell x={480} y={16} time={time} size={1.35} ring={time >= at('bell') ? clamp(2.6 - since, 0, 1) : 0} />
        </g>
      )}

      <Cook x={mix(110, 222, come)} time={time} pose={making ? 'making' : 'standing'} look={making ? 0 : 1} mood={single && time >= at('waste') ? -0.7 : 0.8} />
      <Bench x={24} width={262} />
      <Pizza x={110} y={COUNTER_Y - 10} size={36} order={0} made={making ? 0.35 + ((time * 0.12) % 0.65) : 0.6} />
      <Ledger x={480} y={104} title={w.book} width={316}
        lines={w.lines.map((text, i) => ({ icon: ICONS[i], text, value: `${values[i]}`, glow: last?.line === i ? clamp(2.6 - since, 0, 1) : 0 }))} />
      <Person x={mix(748, 700, come)} y={362} look={OWNER} time={time} facing={stay(2) ? -1 : 1} walking={come > 0 && come < 1} mood={0.8} arms={stay(2) ? 'down' : 'hold'} />
      {!stay(2) && come === 0 && <Coin x={748} y={294} r={13} />}
      <Person x={mix(884, 806, come)} y={362} look={WAITER} time={time} facing={stay(1) ? -1 : 1} walking={come > 0 && come < 1} mood={single && time >= at('waste') ? -0.7 : 0.8} arms={stay(1) ? 'down' : 'hold'} />
      {!stay(1) && come === 0 && <Pizza x={884} y={296} size={27} order={1} baked={0.9} />}
      {single && (
        <g>
          <Mark x={222} y={62} r={22} ok={false} opacity={ramp(time, at('waste') + 1.6)} />
          <Mark x={806} y={146} r={22} ok={false} opacity={ramp(time, at('waste') + 2)} />
          <Mark x={700} y={116} r={22} ok opacity={ramp(time, at('waste') + 0.6)} />
        </g>
      )}
      <Plate x={480} y={52} size={31} text="@Observable" opacity={show('name', 'when') + show('recap')} />

      <Board>
        <g opacity={time < at('name') ? 1 : show('update', 'when')}>
          {[0, 1, 2].map((i) => {
            const named = time >= at('update')
            const active = single ? come > 0.5 : last?.line === i && time >= at('money') && (time < at('name') || since < 3.4)
            const quiet = single ? time >= at('bell') + 1.6 : last !== undefined && time >= at('money') + 1
            const text = active ? (named ? w.updated : w.looks) : named ? w.same : w.works
            return (
              <g key={i} transform={`translate(${168 + i * 312} 0)`}>
                <text y={402} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{named ? fill(w.view, { n: i + 1 }) : w.people[i]}</text>
                <g opacity={ramp(time, at('open') + 0.6 + i * 1.5)}>
                  <rect x={-120} y={413} width={240} height={46} rx={7} fill="#fff" stroke={TONES[i]} strokeWidth={4} />
                  <g transform="translate(-90 436)">{ICONS[i]}</g>
                  <text x={-64} y={445} fontSize={25} fontWeight={650} fill={color.ink}>{w.lines[i]}</text>
                </g>
                <Node x={0} y={498} width={240} height={46} size={24} text={text} fill={active ? color.cheese : color.track} opacity={active || quiet ? 1 : 0.45} />
                <Mark x={122} y={476} r={17} ok={!single || i === 2} opacity={single ? ramp(time, at('waste') + [1.6, 2, 0.6][i]!) : active ? 1 : 0} />
              </g>
            )
          })}
        </g>
        <Links time={time} w={w} opacity={show('name', 'update') + show('recap')} last={time >= at('recap') && since < 4 ? 0 : -1} />
        <When time={time} w={w} opacity={show('when', 'recap')} />
      </Board>
      <Cut time={time} at={[at('strings')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** One notebook, three views, and a line for everything that is read. */
function Links({ time, w, opacity, last }: { time: number; w: Words; opacity: number; last: number }) {
  const recap = time >= at('recap')
  const read = (i: number) => (recap ? 1 : ramp(time, at('track') + 0.8 + i * 1.3, 0.8))
  return (
    <g opacity={opacity}>
      <rect x={60} y={382} width={360} height={148} rx={10} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
      <rect x={60} y={382} width={128} height={148} rx={10} fill={color.ink} />
      <text x={124} y={450} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.cheese}>class</text>
      <text x={124} y={480} fontSize={22} fontWeight={650} textAnchor="middle" fill="#fff">{w.book}</text>
      {[0, 1, 2].map((i) => {
        const y = 406 + i * 50
        const lit = last === i
        return (
          <g key={i}>
            {i > 0 && <path d={`M196 ${y - 25}H412`} stroke="#d6cfb8" strokeWidth={2} />}
            <g transform={`translate(218 ${y}) scale(0.9)`}>{ICONS[i]}</g>
            <text x={246} y={y + 8} fontSize={24} fontWeight={650} fill={color.ink}>{w.lines[i]}</text>
            <Arrow from={[634, y]} to={[440, y]} stroke={TONES[i]} width={5} grow={read(i)} />
            <text x={540} y={y - 8} fontSize={20} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(read(i), 0.6, 0.4)}>{w.reads}</text>
            <Node x={756} y={y} width={230} height={42} size={25} text={fill(w.view, { n: i + 1 })} fill={lit ? color.cheese : color.track} stroke={TONES[i]} />
            <Mark x={890} y={y} r={16} ok opacity={lit ? 1 : 0} />
          </g>
        )
      })}
    </g>
  )
}

/** Only what is read while the view is being drawn counts. */
function When({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const now = clamp((time - at('when') - 1) / 4.6)
  const eye = (x: number, seen: number, ok: boolean, text: string) => (
    <g opacity={seen}>
      <g transform={`translate(${x} 437)`}>
        <path d="M-26 0Q0-26 26 0Q0 26-26 0Z" fill="#fff" stroke={color.ink} strokeWidth={4} />
        <circle r={8.5} fill={color.ink} />
      </g>
      <Mark x={x - 74} y={504} r={18} ok={ok} />
      <text x={x - 46} y={512} fontSize={25} fontWeight={650} fill={color.ink}>{text}</text>
    </g>
  )
  return (
    <g opacity={opacity}>
      <rect x={50} y={410} width={400} height={54} rx={8} fill={color.cheese} />
      <rect x={458} y={410} width={452} height={54} rx={8} fill={color.track} />
      <text x={250} y={402} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.drawing}</text>
      <text x={684} y={402} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.later}</text>
      {eye(250, ramp(now, 0.2, 0.08), true, w.counts)}
      {eye(684, ramp(now, 0.7, 0.08), false, w.not)}
      <path d={`M${50 + now * 860} 404V470`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}
