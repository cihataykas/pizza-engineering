import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { COUNTER_Y, Tickets } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, orderColor } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { finished, ORDERS, REMEMBERED, waiting } from './orders'
import { code, script } from './script'

const { at } = script
const words = {
  en: { orders: 'Orders', done: 'Baked', left: 'Waiting', lost: 'Lost', twice: 'Ticket 7, twice', arriving: '3 arrive', baking: '2 baked', minute: 'every minute' },
  tr: { orders: 'Sipariş', done: 'Pişen', left: 'Bekleyen', lost: 'Kayıp', twice: '7. fiş, iki kez', arriving: '3 geliyor', baking: '2 pişiyor', minute: 'her dakika' },
} satisfies Record<Lang, Record<string, string>>

const shouts = ['Napoli!', 'Funghi!', 'Verdura!', 'Orto!', 'Diavola!', 'Napoli!'] as const
const crowd = [
  { x: 36, y: 340, look: 4 }, { x: 108, y: 338, look: 5 }, { x: 180, y: 340, look: 6 },
  { x: 72, y: 364, look: 0 }, { x: 148, y: 366, look: 1 }, { x: 222, y: 364, look: 2 },
] as const
const COOK_X = [360, 500, 636] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const rail = time >= at('ticket')
  const enter = ease(clamp((time - at('open') - 0.6) / 2.6))
  const hung = clamp((time - at('ticket') - 0.8) / 4.5) * ORDERS
  const done = finished(Math.min(time, at('workers') + 1) - at('pace'), time - at('workers') - 1)
  const helpers = ramp(time, at('workers') + 0.3, 0.8)
  const busy = rail && time >= at('pace') && done < ORDERS
  const next = Array.from({ length: 8 }, (_, i) => Math.floor(done) + i).filter((i) => i < Math.floor(hung))
  const beat = done % 1

  return (
    <>
      <Room
        time={time}
        back={
          <>
            {rail && <Tickets visible={next} time={time} />}
            {COOK_X.map((x, i) => (i === 0 || helpers > 0) && (
              <g key={x} opacity={i === 0 ? 1 : helpers}>
                <Cook x={x} time={time} seed={i * 1.3} pose={busy ? 'making' : 'standing'} scarf={['#d8412f', '#e0a326', '#2b8a57'][i]}
                  skin={['#e2ac84', '#8a5a3c', '#f3cba9'][i]} mood={!rail && time >= at('shout') ? -1 : 0.8} look={rail ? 0 : -1} />
              </g>
            ))}
          </>
        }
        baking={busy && <Pizza x={818} y={252} size={27} order={Math.floor(done)} baked={beat} />}
        front={
          <>
            {busy && COOK_X.map((x, i) => (i === 0 || helpers > 0.9) && (
              <Pizza key={x} x={x} y={COUNTER_Y - 12} size={36} order={Math.floor(done) + i} made={(beat + i * 0.33) % 1} />
            ))}
            {crowd.map((p, i) => {
              const happy = rail && done > (i + 1) * 5
              return (
                <Person key={i} x={mix(p.x - 300, p.x, enter)} y={p.y} look={p.look} time={time} walking={enter > 0 && enter < 1}
                  arms={!rail && time >= at('shout') ? 'wave' : 'down'} mood={happy ? 1 : !rail && time >= at('lost') + 2 ? -1 : 0.2} />
              )
            })}
          </>
        }
      />
      {shouts.map((text, i) => (
        <Bubble key={i} x={[60, 118, 206, 262, 168, 300][i]!} y={[136, 86, 150, 100, 196, 176][i]!} text={text} size={22}
          opacity={ramp(time, at('shout') + i * 0.5, 0.3) * (1 - ramp(time, at('lost') + 0.6 + i * 0.4))} />
      ))}
      <Plate x={500} y={58} size={34} text="Queue" opacity={show('name', 'worker') + show('recap')} />
      {COOK_X.map((x) => <Plate key={x} x={x} y={330} size={22} text="worker" fill={color.cheese} ink={color.ink} opacity={show('worker', 'code')} />)}

      <Board>
        {time >= at('twice') && time < at('endless') ? <Twice w={w} time={time} />
          : time >= at('endless') && time < at('recap') ? <Endless w={w} time={time} />
          : <Orders w={w} rail={rail} arrived={rail ? hung : clamp((time - at('shout') - 0.4) / 4) * ORDERS} done={rail ? done : 0} fading={rail ? 0 : ramp(time, at('lost') + 1, 2.5)} />}
      </Board>
      <CodeCard source={code} title="JavaScript" opacity={show('code', 'twice')} />
      <Cut time={time} at={[at('ticket')]} />
    </>
  )
}

/** One square per order. */
function Orders({ w, rail, arrived, done, fading }: {
  w: (typeof words)[Lang]; rail: boolean; arrived: number; done: number; fading: number
}) {
  const baked = Math.floor(done)
  const lost = rail ? 0 : Math.round(fading * (ORDERS - REMEMBERED))
  return (
    <g>
      <RowLabel y={432}>{w.orders}</RowLabel>
      {Array.from({ length: ORDERS }, (_, i) => {
        const x = 170 + (i % 25) * 30.4
        const y = 392 + Math.floor(i / 25) * 32
        const here = clamp(arrived - i)
        const gone = !rail && i >= REMEMBERED ? fading : 0
        return (
          <g key={i}>
            <rect x={x} y={y} width={25} height={25} rx={5} fill={color.track} />
            <rect x={x} y={y + gone * 14} width={25} height={25} rx={5} fill={i < baked ? color.leaf : '#d9930d'} opacity={here * (1 - gone * 0.95)} />
            {i < baked && <path d={`M${x + 7} ${y + 13}l4 4l7-9`} stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />}
          </g>
        )
      })}
      <g fontSize={26} fontWeight={650} fill={color.ink}>
        <text x={170} y={500}>{w.left}: {Math.max(0, Math.floor(arrived) - baked - lost)}</text>
        {rail && <text x={400} y={500} fill={color.leaf}>{w.done}: {baked}</text>}
        <text x={rail ? 600 : 400} y={500} fill={lost ? color.sauce : color.inkSoft}>{w.lost}: {lost}</text>
      </g>
    </g>
  )
}

function Twice({ w, time }: { w: (typeof words)[Lang]; time: number }) {
  const second = ramp(time, at('twice') + 2.6)
  return (
    <g>
      <Node x={190} y={452} text={w.twice} size={24} height={56} fill={color.cheese} />
      <Arrow from={[320, 440]} to={[446, 414]} stroke={color.muted} grow={ramp(time, at('twice') + 1)} />
      <Arrow from={[320, 464]} to={[446, 490]} stroke={color.muted} grow={second} />
      <Node x={540} y={412} text="worker 1" size={24} width={170} height={50} fill={color.counter} ink="#fff" opacity={ramp(time, at('twice') + 1)} />
      <Node x={540} y={492} text="worker 2" size={24} width={170} height={50} fill={color.counter} ink="#fff" opacity={second} />
      <Pizza x={704} y={412} size={34} order={0} baked={1} />
      <g opacity={second * 0.3}><Pizza x={704} y={492} size={34} order={0} baked={1} /></g>
      <Mark x={776} y={412} ok opacity={ramp(time, at('twice') + 2)} />
      <Mark x={776} y={492} ok={false} opacity={ramp(time, at('twice') + 4.2)} />
    </g>
  )
}

function Endless({ w, time }: { w: (typeof words)[Lang]; time: number }) {
  const minute = clamp((time - at('endless') - 0.8) / 6) * 14
  return (
    <g>
      <g fontSize={24} fontWeight={650} fill={color.ink}>
        <text x={28} y={412}>{w.minute}</text>
        <text x={28} y={452} fill={orderColor[2]}>{w.arriving}</text>
        <text x={28} y={492} fill={color.leaf}>{w.baking}</text>
      </g>
      {Array.from({ length: 14 }, (_, i) => {
        const height = Math.min(waiting(Math.min(i + 1, minute), 3, 2), i + 1) * 9
        return i < minute && <rect key={i} x={230 + i * 44} y={518 - height} width={34} height={height} rx={4} fill={i > 9 ? color.sauce : '#d9930d'} />
      })}
      <path d="M222 520H848" stroke={color.ink} strokeWidth={3} />
      <text x={862} y={420} fontSize={50} fontWeight={750} fill={color.sauce} opacity={minute >= 14 ? 1 : 0}>…</text>
    </g>
  )
}
