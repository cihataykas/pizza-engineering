import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { STAGE } from '../../../shop/Kitchen'
import { Arrow, Cut, Node, Plate, Tally } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Park, ROAD, Truck, Wheel } from '../../../shop/Truck'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { shared: 'Shared', buttons: 'Buttons', gestures: 'Back gesture', asks: 'Permissions', special: 'Widgets, watch, AR', same: 'Menu, cart, account' },
  tr: { shared: 'Ortak', buttons: 'Düğmeler', gestures: 'Geri hareketi', asks: 'İzinler', special: 'Widget, saat, AR', same: 'Menü, sepet, hesap' },
} satisfies Record<Lang, Record<string, string>>

const LEFT = 236
const RIGHT = 724
const SIZE = 0.8
/** Jobs for one separate truck, and jobs that both trucks can share. */
const JOBS = 6
const SHARED = 5

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const together = time >= at('one')
  const split = together ? ease(clamp((time - at('shared') - 0.4) / 1.6)) : 1
  const drive = Math.max(0, time - at('shared') - 3) * 60
  const bump = drive > 0 ? Math.abs(Math.sin(drive / 21)) * -4 : 0
  const built = (i: number) => clamp((time - at('two') - 0.6 - i * 0.5) / 3.6)
  const added = (i: number) => ramp(time, at('change') + 1 + i * 2)
  const swap = Math.floor((time - at('one') - 2) / 1.5)
  const alone = split < 0.02
  const roads = together ? split : ramp(time, at('open') + 1)

  return (
    <>
      <Park drive={drive}>
        <Stones drive={drive} opacity={roads} />
        <rect x={476} y={0} width={8} height={STAGE.shop} fill="#fff" opacity={roads} />
        <Plate x={mix(480, LEFT, split)} y={124} text="iOS" opacity={roads} fill={color.counter} />
        <Plate x={mix(480, RIGHT, split)} y={124} text="Android" opacity={roads} fill={color.counter} />

        {!together && (
          <>
            {[LEFT, RIGHT].map((x, i) => (
              <Truck key={x} x={x} y={ROAD - (1 - ramp(built(i), 0, 0.5)) * 40} scale={SIZE} time={time} seed={i * 2} tone={i ? '#2f8f94' : color.sauce}
                tires={built(i) < 0.8 ? 'none' : i ? 'trail' : 'road'} opacity={ramp(built(i), 0, 0.3)} badge="PIZZA"
                pose={time > at('change') + 0.6 + i * 2 && time < at('change') + 2.4 + i * 2 ? 'making' : 'standing'} skin={i ? '#8a5a3c' : undefined}>
                {added(i) > 0 && <Pizza x={70} y={-12} size={28 * added(i)} order={1} baked={0.8} />}
              </Truck>
            ))}
            <Person x={480} y={360} look={OWNER} time={time} scale={0.86} mood={time > at('change') + 2 ? -0.6 : 0.6} opacity={1 - ramp(time, at('one') - 0.5)} />
          </>
        )}

        {together && (
          <>
            {(alone ? [480] : [mix(480, LEFT, split), mix(480, RIGHT, split)]).map((x, i) => (
              <Truck key={i} x={x} y={ROAD + (i ? bump : 0)} scale={SIZE} time={time} badge="PIZZA" rolled={drive / SIZE} pose={drive > 0 ? 'standing' : 'making'}
                tires={alone ? (swap < 0 ? 'none' : swap % 2 ? 'trail' : 'road') : i ? 'trail' : 'road'}>
                <Pizza x={70} y={-12} size={28} order={1} baked={0.8} />
              </Truck>
            ))}
            {alone && [0, 1].map((i) => (
              <g key={i}>
                <g transform={`translate(${170 + i * 64} ${ROAD}) scale(${SIZE})`}><Wheel x={0} kind="road" turn={0} /></g>
                <g transform={`translate(${730 + i * 72} ${ROAD}) scale(${SIZE})`}><Wheel x={0} kind="trail" turn={0} /></g>
              </g>
            ))}
            {alone && <Person x={80} y={360} look={OWNER} time={time} scale={0.86} mood={1} arms="point" />}
          </>
        )}
        <Plate x={480} y={52} size={31} text="Native vs cross-platform" opacity={show('name', 'languages') + show('recap')} />
      </Park>

      <Board>
        {time < at('one') ? <TwoTrucks time={time} done={[built(0), built(1)]} added={[added(0), added(1)]} /> :
          time < at('name') ? <OneTruck time={time} w={w} /> :
            time < at('languages') || time >= at('recap') ? <Compare time={time} /> :
              time < at('more') ? <Languages time={time} /> :
                time < at('choose') ? <Differences time={time} w={w} /> : <Choose time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('one')]} />
    </>
  )
}

/** The rough road on the right half. */
function Stones({ drive, opacity }: { drive: number; opacity: number }) {
  return (
    <g opacity={opacity}>
      <clipPath id="rough-road"><rect x={484} width={476} height={STAGE.shop} /></clipPath>
      <g clipPath="url(#rough-road)">
        <rect x={484} y={325} width={476} height={43} fill="#b48a5e" />
        {Array.from({ length: 14 }, (_, i) => {
          const x = 480 + ((((i * 43 - drive) % 602) + 602) % 602) - 40
          return <path key={i} d={`M${x} ${354 + (i % 3) * 4}q3-${12 + (i % 2) * 5} 15-${11 + (i % 3) * 2}t15 ${12}Z`} fill={i % 2 ? '#8a6843' : '#7a7f7c'} />
        })}
      </g>
    </g>
  )
}

function TwoTrucks({ time, done, added }: { time: number; done: [number, number]; added: [number, number] }) {
  return (
    <g opacity={ramp(time, at('open') + 1.5)}>
      {(['iOS', 'Android'] as const).map((name, i) => {
        const y = 392 + i * 74
        return (
          <g key={name}>
            <RowLabel y={y + 34}>{name}</RowLabel>
            <Tally x={170} y={y} total={JOBS} done={done[i]! * JOBS} size={48} gap={9} fill={i ? '#2f8f94' : color.sauce} />
            <Node x={580} y={y + 24} text="+ pizza" size={24} width={120} height={46} fill={color.leaf} ink="#fff" opacity={added[i]} />
          </g>
        )
      })}
      <Node x={806} y={454} text={`${JOBS} + ${JOBS} = ${JOBS * 2}`} size={32} width={210} height={72} fill={color.ink} ink="#fff" opacity={ramp(time, at('two') + 4.4)} />
    </g>
  )
}

function OneTruck({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const done = clamp((time - at('one') - 0.6) / 3) * SHARED
  const extra = (i: number) => clamp((time - at('shared') - 1.6 - i * 0.8) / 0.6)
  return (
    <g>
      <RowLabel y={412}>{w.shared}</RowLabel>
      <Tally x={170} y={384} total={SHARED} done={done} size={40} gap={9} />
      <RowLabel y={462}>iOS</RowLabel>
      <Tally x={170} y={434} total={1} done={extra(0)} size={40} fill={color.sauce} />
      <RowLabel y={512}>Android</RowLabel>
      <Tally x={170} y={484} total={1} done={extra(1)} size={40} fill="#2f8f94" />
      <Node x={740} y={454} text={`${SHARED} + 1 + 1 = ${SHARED + 2}`} size={32} width={260} height={72} fill={color.ink} ink="#fff" opacity={ramp(time, at('shared') + 3.6)} />
    </g>
  )
}

function Compare({ time }: { time: number }) {
  const start = time >= at('recap') ? at('recap') : at('name')
  const grow = (wait: number) => clamp((time - start - wait) / 1.4)
  return (
    <g>
      <RowLabel y={426}>Native</RowLabel>
      <Tally x={232} y={398} total={JOBS * 2} done={grow(0.2) * JOBS * 2} size={40} gap={8} fill={(i) => (i < JOBS ? color.sauce : '#2f8f94')} />
      <text x={884} y={429} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{JOBS * 2}</text>
      <RowLabel y={500}>Cross-platform</RowLabel>
      <Tally x={232} y={472} total={SHARED + 2} done={grow(1.8) * (SHARED + 2)} size={40} gap={8} fill={(i) => (i < SHARED ? color.counter : i === SHARED ? color.sauce : '#2f8f94')} />
      <text x={884} y={503} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{SHARED + 2}</text>
    </g>
  )
}

function Languages({ time }: { time: number }) {
  const t = time - at('languages')
  const dot = (t * 0.5) % 1
  return (
    <g>
      {([['Swift', 'iOS app', color.sauce], ['Kotlin', 'Android app', '#2f8f94']] as const).map(([from, to, fill], i) => {
        const y = 412 + i * 82
        const on = ramp(t, 1.4 + i * 1.6)
        return (
          <g key={from} opacity={0.25 + on * 0.75}>
            <Node x={210} y={y} text={from} size={27} width={200} height={58} fill={fill} ink="#fff" />
            <Arrow from={[326, y]} to={[618, y]} />
            <circle cx={mix(330, 600, dot)} cy={y} r={9} fill={fill} opacity={on} />
            <Node x={744} y={y} text={to} size={27} width={230} height={58} />
          </g>
        )
      })}
    </g>
  )
}

/** The same thing, drawn the way each phone does it. */
function Differences({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const slide = ((time - at('more')) * 0.7) % 1
  const names = [w.buttons, w.gestures, w.asks]
  return (
    <g>
      <text x={28} y={440} fontSize={22} fontWeight={650} fill={color.ink}>iOS</text>
      <text x={28} y={504} fontSize={22} fontWeight={650} fill={color.ink}>Android</text>
      {names.map((name, i) => {
        const x = 230 + i * 260
        return (
          <g key={name} opacity={ramp(time, at('more') + 1.6 + i * 0.9)}>
            <text x={x} y={400} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
            {i === 0 && (
              <>
                <rect x={x - 68} y={412} width={136} height={42} rx={21} fill={color.counter} />
                <rect x={x - 68} y={476} width={136} height={42} rx={5} fill={color.counter} />
                <path d={`M${x - 26} 433H${x + 26}M${x - 26} 497H${x + 26}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
              </>
            )}
            {i === 1 && (
              <>
                {[433, 497].map((y) => <rect key={y} x={x - 84} y={y - 21} width={168} height={42} rx={8} fill={color.track} />)}
                <Arrow from={[x - 76, 433]} to={[mix(x - 40, x + 30, slide), 433]} />
                <Arrow from={[x - 76, 497]} to={[mix(x - 40, x - 12, slide), 497]} />
                <Arrow from={[x + 76, 497]} to={[mix(x + 40, x + 12, slide), 497]} />
              </>
            )}
            {i === 2 && (
              <>
                <rect x={x - 92} y={410} width={184} height={46} rx={14} fill={color.track} />
                <rect x={x - 92} y={474} width={184} height={46} rx={5} fill={color.track} />
                {[-46, 46].map((dx) => <rect key={dx} x={x + dx - 34} y={422} width={68} height={22} rx={11} fill={color.counter} />)}
                {[0, 1, 2].map((n) => <rect key={n} x={x - 78} y={480 + n * 13} width={156} height={8} rx={2} fill={color.counter} />)}
              </>
            )}
          </g>
        )
      })}
    </g>
  )
}

function Choose({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  return (
    <g>
      {([[w.special, 'Native', color.sauce], [w.same, 'Cross-platform', color.counter]] as const).map(([what, way, fill], i) => {
        const y = 412 + i * 82
        const wait = at('choose') + 1.4 + i * 2
        return (
          <g key={way} opacity={ramp(time, wait)}>
            <Node x={220} y={y} text={what} size={26} width={350} height={58} />
            <Arrow from={[410, y]} to={[606, y]} grow={ramp(time, wait + 0.3, 0.8)} />
            <Node x={760} y={y} text={way} size={27} width={270} height={58} fill={fill} ink="#fff" opacity={ramp(time, wait + 0.9)} />
          </g>
        )
      })}
    </g>
  )
}
