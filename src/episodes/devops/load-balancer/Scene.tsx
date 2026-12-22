import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { Smoke } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Booth, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { COUNTERS, route } from './routing'
import { code, script } from './script'

const { at } = script
const words = {
  en: { counter: 'Counter', guests: 'Guests', ok: 'Are you okay?', yes: 'Yes!', where: 'Your order?\nI don’t know it.', spare: 'spare' },
  tr: { counter: 'Kasa', guests: 'Müşteri', ok: 'İyi misin?', yes: 'İyiyim!', where: 'Siparişin mi?\nBende yok.', spare: 'yedek' },
} satisfies Record<Lang, Record<string, string>>

const BOOTHS = [456, 654, 852] as const
const HOST = 214
const START = at('host') + 1.6
const BROKEN = 1
const breaks = at('broken') + 1
const fixed = at('back') + 0.6
/** How long a guest walks to the host, walks to a counter, and waits there. */
const [TO_HOST, TO_COUNTER, WAITS] = [1.5, 2, 2.6]
const isUp = (counter: number, second: number) => {
  const time = second + START + TO_HOST
  return counter !== BROKEN || time < breaks || time > fixed
}
const guests = route(Math.ceil((script.duration - START) / 1.25), 1.25, isUp)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const hosted = time >= at('host')
  const broken = ramp(time, breaks, 0.4) * (1 - ramp(time, fixed, 0.4))
  const asking = show('health', 'code')
  const lone = clamp((time - at('open') + 1.4) / 6) * 6

  const here = guests.map((guest) => ({ ...guest, age: time - START - guest.arrives })).filter((g) => g.age > 0 && g.age < TO_HOST + TO_COUNTER + WAITS + 0.7)
  const atCounter = (counter: number) => hosted
    ? here.filter((g) => g.counter === counter && g.age > TO_HOST && g.age < TO_HOST + TO_COUNTER + WAITS).length
    : counter === 0 ? Math.floor(lone) : 0
  const memory = show('memory', 'single')

  return (
    <>
      <PlainWall />
      <Door />
      {BOOTHS.map((x, i) => {
        const down = i === BROKEN ? broken : 0
        const busy = atCounter(i) > 0 && down < 0.5
        return (
          <Booth key={x} x={x} number={i + 1} broken={down}>
            <Cook x={x} time={time} seed={i * 1.7} pose={busy ? 'making' : 'standing'} mood={down > 0.5 || (!hosted && i === 0) ? -1 : busy ? 1 : 0}
              skin={['#e2ac84', '#8a5a3c', '#f3cba9'][i]} scarf={['#d8412f', '#e0a326', '#2b8a57'][i]} />
          </Booth>
        )
      })}
      {broken > 0 && <Smoke time={time} amount={broken * 0.9} x={BOOTHS[BROKEN]} y={210} />}

      {!hosted && Array.from({ length: 6 }, (_, i) => (
        <Person key={i} x={mix(-60, BOOTHS[0] - 6 - i * 70, ease(clamp(lone - i)))} y={364} look={i} time={time} scale={0.86} mood={time > at('line') ? -0.8 : 0} walking={lone > i && lone < i + 1} />
      ))}
      {hosted && (
        <>
          <Person x={HOST} y={352} look={WAITER} time={time} scale={0.94} mood={1} arms={here.some((g) => g.age > TO_HOST - 0.3 && g.age < TO_HOST + 0.8) ? 'point' : 'down'} opacity={ramp(time, at('host') + 0.5)} />
          {here.map((g) => {
            const step1 = clamp(g.age / TO_HOST)
            const step2 = ease(clamp((g.age - TO_HOST) / TO_COUNTER))
            const leaving = clamp((g.age - TO_HOST - TO_COUNTER - WAITS) / 0.7)
            const fed = g.age > TO_HOST + TO_COUNTER + WAITS * 0.6
            const x = mix(mix(-50, HOST - 74, step1), BOOTHS[g.counter]! + (g.id % 2 ? 34 : -34), step2)
            return (
              <g key={g.id} opacity={1 - leaving}>
                <Person x={x} y={364 + (g.id % 2) * 2} look={g.id % 7} time={time} scale={0.8} walking={step2 < 1 && (step1 < 1 || step2 > 0)} mood={fed ? 1 : 0.3} arms={fed ? 'hold' : 'down'} />
                {fed && <Pizza x={x} y={314} size={24} order={g.id} baked={1} />}
              </g>
            )
          })}
        </>
      )}
      <Bubble x={HOST} y={190} shift={-20} text={w.ok} opacity={asking} />
      {BOOTHS.map((x, i) => <Bubble key={x} x={x} y={122} shift={0} text={w.yes} opacity={ramp(time, at('health') + 1.4 + i * 0.6) * asking} />)}
      <Bubble x={BOOTHS[2]} y={122} shift={-24} text={w.where} opacity={memory} />
      <Plate x={244} y={56} size={27} text="Load balancer" opacity={show('name', 'health') + show('recap')} />

      <Board>
        <Map time={time} w={w} hosted={hosted} load={BOOTHS.map((_, i) => atCounter(i))} broken={broken} asking={asking} />
      </Board>
      <CodeCard source={code} title="nginx" opacity={show('code', 'memory')} size={22} />
      <Cut time={time} at={[at('host')]} />
    </>
  )
}

function Door() {
  return (
    <g>
      <rect x={18} y={96} width={118} height={250} rx={6} fill={color.woodDark} />
      <rect x={27} y={105} width={100} height={241} fill="url(#night)" />
      <g fill="#ffcf70">
        <rect x={40} y={250} width={8} height={11} />
        <rect x={58} y={236} width={8} height={11} />
        <rect x={98} y={244} width={8} height={11} />
      </g>
      <circle cx={100} cy={138} r={12} fill="#ffeec2" />
      <rect x={27} y={300} width={100} height={46} fill="#3d4a5c" />
    </g>
  )
}

function Map({ time, w, hosted, load, broken, asking }: {
  time: number; w: (typeof words)[Lang]; hosted: boolean; load: number[]; broken: number; asking: number
}) {
  const spare = during(script, time, 'single', 'recap')
  const named = time >= at('name')
  return (
    <g>
      <Node x={160} y={452 - spare * 34} width={228} height={58} size={25} text={hosted ? (named ? 'load balancer' : '→ 1 · 2 · 3') : w.guests} fill={hosted ? color.ink : color.track} ink={hosted ? '#fff' : color.ink} />
      <Node x={160} y={492} width={228} height={48} size={24} text={w.spare} dashed stroke={color.muted} fill="#fff" ink={color.inkSoft} opacity={spare} />
      {Array.from({ length: COUNTERS }, (_, i) => {
        const y = 402 + i * 50
        const down = i === BROKEN && broken > 0.5
        const used = hosted ? !down : i === 0
        return (
          <g key={i}>
            <Arrow from={[286, 452 + (i - 1) * 10]} to={[404, y]} stroke={down ? color.sauce : used ? color.counter : color.track} opacity={down ? 0.35 : 1} />
            <Node x={496} y={y} width={164} height={40} size={24} text={named ? `server ${i + 1}` : `${w.counter} ${i + 1}`} fill={down ? color.sauce : color.counter} ink="#fff" />
            {load[i]! > 0 && Array.from({ length: Math.min(load[i]!, 8) }, (_, n) => (
              <circle key={n} cx={606 + n * 32} cy={y} r={12} fill={!hosted && n > 1 ? color.sauce : '#d9930d'} />
            ))}
            <Mark x={888} y={y} ok={!down} opacity={Math.max(asking, i === BROKEN ? broken : 0)} />
          </g>
        )
      })}
    </g>
  )
}
