import { clamp, during, follow, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import { PizzaBox } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const HOOK = { x: 100, y: 62, step: 162 }
const TONES = ['#4b6cb0', color.sauce, '#b0720a', color.leaf, '#8a5aa8']
const OVEN_X = 858

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const names = [w.fresh, w.oven, w.way, w.done, w.picked]
  const signs = time < at('one')
  const mess = time >= at('both') + 2.4 && signs

  // The place of the ticket: 0 new, 1 oven, 2 on the way, 3 delivered.
  const place = follow([
    [at('one') + 2.2, 0], [at('one') + 3.2, 1], [at('data') + 3.2, 1], [at('data') + 4.2, 2], [at('rule') + 0.8, 2], [at('rule') + 1.8, 3],
    [at('name') - 0.2, 3], [at('name') + 0.2, 0], [at('name') + 1.6, 0], [at('name') + 2.4, 1], [at('name') + 3.4, 1], [at('name') + 4.2, 2], [at('assoc') - 0.2, 2], [at('assoc') + 0.2, 1],
    [at('assoc') + 3.4, 1], [at('assoc') + 4.2, 2], [at('switch') + 1.4, 2], [at('switch') + 2.2, 3], [at('new') + 2.6, 3], [at('new') + 3.6, 4],
  ], time, (x) => x * x * (3 - 2 * x))
  const spot = Math.round(place)
  const moving = Math.abs(place - spot) > 0.02
  const fifth = ramp(time, at('new') + 0.8, 0.8)
  const extra = time >= at('data') + 1 && (spot === 1 || spot === 2) && !moving
  const carried = mix(610, 158, clamp(place - 2))
  const served = place >= 2.98

  return (
    <>
      <PlainWall tint={signs ? '#ffe3cf' : undefined} />
      <OvenAt x={OVEN_X} scale={0.74} time={time}>
        {(signs ? time >= at('open') + 1 : spot === 1 && !moving) && <Pizza x={818} y={258} size={40} order={0} baked={0.7} />}
      </OvenAt>
      {signs ? (
        <g>
          <Note x={426} y={26} width={196} height={116} tone={color.ink} size={29} lines={[w.order]} />
          {[1, 2, 3].map((i) => {
            const start = i === 1 ? at('open') + 1 : i === 2 ? at('open') + 2.8 : at('both') + 1.6
            const off = i === 2 ? ramp(time, at('both') + 0.4, 0.8) : 0
            const on = ramp(time, start, 0.4) * (1 - off)
            const alarm = mess && i !== 2 ? 0.5 + Math.sin(time * 6) * 0.5 : 0
            return on > 0 && (
              <g key={i} transform={`translate(${[0, 316, 426, 536][i]} ${[0, 150, 196 + off * 40, 150][i]! - (1 - on) * 14}) rotate(${[0, -4, 2, 4][i]})`} opacity={on}>
                <rect x={-72} y={-20} width={144} height={44} rx={5} fill={TONES[i]} stroke={alarm > 0 ? color.cheese : '#fff'} strokeWidth={3 + alarm * 3} />
                <text y={10} fontSize={fitSize(names[i]!, 24, 130)} fontWeight={750} textAnchor="middle" fill="#fff">{names[i]}</text>
              </g>
            )
          })}
          <Bench x={330} width={196} />
          <PizzaBox x={426} y={256} width={92} opacity={ramp(time, at('both') + 1.4)} />
          <Person x={208} y={362} look={WAITER} time={time} mood={mess ? -0.6 : 0.6} arms={time >= at('open') + 0.6 && time < at('both') ? 'point' : 'down'} />
          <Person x={692} y={362} look={OWNER} time={time} mood={mess ? -0.6 : 0.6} facing={-1} />
          <Person x={74} y={362} look={2} time={time} mood={mess ? -0.5 : 0.3} />
          <Bubble x={696} y={144} shift={0} text={w.wait} opacity={show('what', 'one') * ramp(time, at('what') + 0.8)} />
          <Bubble x={208} y={172} shift={-60} text={w.thank} opacity={show('what', 'one') * ramp(time, at('what') + 1.8)} />
        </g>
      ) : (
        <g>
          <rect x={18} y={HOOK.y - 12} width={mix(652, 812, fifth)} height={20} rx={6} fill={color.woodDark} />
          {names.map((name, i) => {
            const shown = i === 4 ? fifth : ramp(time, at('one') + 0.2 + i * 0.4, 0.4)
            const x = HOOK.x + i * HOOK.step
            return shown > 0 && (
              <g key={i} opacity={shown}>
                <Node x={x} y={29} width={150} height={36} size={23} text={name} fill={TONES[i]} ink="#fff" stroke={spot === i && !moving ? color.cheese : 'none'} />
                <path d={`M${x} ${HOOK.y}V${HOOK.y + 13}Q${x} ${HOOK.y + 22} ${x + 9} ${HOOK.y + 19}`} stroke="#c3d2d4" strokeWidth={6} strokeLinecap="round" fill="none" />
              </g>
            )
          })}
          <Bench x={300} width={230} />
          <Person x={74} y={362} look={2} time={time} mood={served ? 1 : 0.3} arms={served ? 'hold' : 'down'} />
          <Person x={carried} y={364} look={WAITER} time={time} mood={0.8} facing={-1} walking={place > 2.02 && place < 2.98} arms={place >= 1.98 && place < 2.96 ? 'hold' : 'down'} />
          {spot === 0 && !moving && <Pizza x={414} y={250} size={42} order={0} made={ramp(time, at('one') + 0.4, 2)} />}
          {place >= 1.98 && place < 2.96 && <Pizza x={carried} y={294} size={34} order={0} baked={0.9} />}
          {served && <Pizza x={74} y={294} size={34} order={0} baked={0.9} />}
          {time >= at('one') + 1.4 && (
            <g transform={`translate(${HOOK.x + place * HOOK.step} ${HOOK.y + 14 - Math.sin((place % 1) * Math.PI) * -26})`}>
              <Note x={0} y={0} width={126} height={extra ? 86 : 54} tone={TONES[spot]} size={24} lines={extra ? [w.order, spot === 1 ? w.min : w.who] : [w.order]} />
            </g>
          )}
          <Person x={700} y={362} look={OWNER} time={time} mood={0.8} facing={-1} arms={time < at('data') || fifth > 0.1 ? 'point' : 'down'} />
          <Plate x={414} y={214} size={33} text="Enum" opacity={show('name', 'assoc') + show('recap')} />
          <Plate x={414} y={214} size={33} text="Switch" opacity={show('switch', 'new')} />
        </g>
      )}

      <Board>
        {signs ? (
          <g>
            {[1, 2, 3].map((i) => {
              const x = 182 + (i - 1) * 300
              const on = i === 1 ? time >= at('open') + 1 : i === 2 ? time >= at('open') + 2.8 && time < at('both') + 0.8 : time >= at('both') + 1.6
              return (
                <g key={i}>
                  <text x={x} y={414} fontSize={fitSize(names[i]!, 27, 250)} fontWeight={650} textAnchor="middle" fill={color.ink}>{names[i]}</text>
                  <rect x={x - 62} y={434} width={124} height={62} rx={31} fill={on ? TONES[i] : '#c4d3ce'} />
                  <circle cx={x + (on ? 31 : -31)} cy={465} r={25} fill="#fff" />
                  <path d={on ? `M${x + 21} 465l7 8 13-15` : `M${x - 39} 465h16`} stroke={on ? TONES[i] : color.inkSoft} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </g>
              )
            })}
            <g opacity={mess ? ramp(time, at('both') + 2.4) : 0}>
              <path d="M182 502V518H782V502" stroke={color.sauce} strokeWidth={5} fill="none" strokeLinejoin="round" />
              <Mark x={482} y={514} r={22} ok={false} />
            </g>
          </g>
        ) : (
          <g>
            <Cases time={time} w={w} names={names} spot={spot} data={extra || time >= at('data') + 1} fifth={fifth} />
            <Plans time={time} w={w} spot={spot} fifth={fifth} />
          </g>
        )}
      </Board>
      <Cut time={time} at={[at('one'), at('name'), at('assoc')]} />
    </>
  )
}

/** The list of cases. One of them is lit, never two. */
function Cases({ time, w, names, spot, data, fifth }: { time: number; w: Words; names: string[]; spot: number; data: boolean; fifth: number }) {
  const small = fifth > 0
  const width = mix(182, 150, fifth)
  const start = mix(210, 172, fifth)
  const step = mix(214, 171, fifth)
  return (
    <g>
      <RowLabel x={26} y={424}>{w.case}</RowLabel>
      {names.map((name, i) => {
        if (i === 4 && !small) return null
        const lit = spot === i && time >= at('one') + 1.4
        const extra = data && (i === 1 || i === 2)
        return (
          <g key={i} opacity={i === 4 ? fifth : ramp(time, at('one') + 0.2 + i * 0.4)}>
            <Node x={start + i * step} y={extra ? 402 : 414} width={width} height={extra ? 38 : 58} size={26} text={name} fill={lit ? TONES[i] : color.track} ink={lit ? '#fff' : color.ink} />
            {extra && <Node x={start + i * step} y={436} width={width} height={30} size={22} text={i === 1 ? w.min : w.who} fill={color.cheese} />}
          </g>
        )
      })}
      <g opacity={Math.max(during(script, time, 'one', 'rule'), during(script, time, 'name', 'switch'))}>
        <path d={`M120 476H${934}`} stroke={color.track} strokeWidth={14} strokeLinecap="round" />
        <circle cx={start + spot * step} cy={476} r={15} fill={TONES[spot]} stroke={color.ink} strokeWidth={4} />
        <text x={524} y={520} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('one') + 3.6)}>{w.one}</text>
      </g>
    </g>
  )
}

/** One plan under every case. */
function Plans({ time, w, spot, fifth }: { time: number; w: Words; spot: number; fifth: number }) {
  const shown = Math.max(during(script, time, 'rule', 'name'), during(script, time, 'switch'))
  if (shown <= 0) return null
  const plans = [w.make, w.bake, w.ask, w.bye, w.bye]
  const width = mix(182, 150, fifth)
  const start = mix(210, 172, fifth)
  const step = mix(214, 171, fifth)
  // In `switch` one plan goes missing for a while.
  const lost = during(script, time, 'switch', 'new') * ramp(time, at('switch') + 3)
  const learned = ramp(time, at('new') + 3.9)
  return (
    <g opacity={shown}>
      <RowLabel x={26} y={510}>{w.plan}</RowLabel>
      {plans.map((plan, i) => {
        if (i === 4 && fifth <= 0) return null
        const born = time < at('name') ? ramp(time, at('rule') + 0.6 + i * 0.7) : 1
        const missing = i === 1 ? lost : i === 4 ? 1 - learned : 0
        const x = start + i * step
        return (
          <g key={i} opacity={i === 4 ? fifth : born}>
            <Arrow from={[x, 456]} to={[x, 474]} stroke={missing > 0.5 ? color.muted : color.ink} />
            <Node x={x} y={502} width={width} height={44} size={24} text={plan} fill={spot === i ? '#fff3c9' : '#fff'} stroke={TONES[i]} opacity={1 - missing} />
            {missing > 0 && <Node x={x} y={502} width={width} height={44} size={22} text={i === 1 || time > at('new') + 1.6 ? w.build : '?'} dashed fill="#fff" stroke={color.sauce} ink={color.sauce} opacity={missing} />}
            <Mark x={x + width / 2 - 4} y={478} r={15} ok={false} opacity={missing} />
          </g>
        )
      })}
    </g>
  )
}
