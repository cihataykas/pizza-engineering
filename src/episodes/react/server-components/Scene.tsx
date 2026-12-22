import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { CartOven } from '../../../shop/Drawers'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bell } from '../../../shop/Shelf'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const heavy = time < at('kitchen')
  // Three heavy things travel to the table, one after the other.
  const trip = (i: number) => ramp(time, at('carry') + 0.5 + i * 1.5, 1.5)
  const arrived = [0, 1, 2].filter((i) => trip(i) > 0.98).length
  const cooked = clamp((time - at('kitchen') - 0.6) / 2.2)
  const out = ramp(time, at('kitchen') + 3, 1.6)
  const cheese = time >= at('near') ? Math.sin(clamp((time - at('near') - 1.4) / 3) * Math.PI) : 0
  const ring = Math.max(0, 1 - Math.abs(((time - at('table')) % 2.2) - 1.5) / 0.5) * (time >= at('table') && time < at('server') ? 1 : 0)
  const bell = ramp(time, at('table') + 0.4)
  const walker = heavy ? 0 : out > 0 && out < 1

  return (
    <>
      <PlainWall width={520} />
      <PlainWall x={520} width={440} tint="#ffe3b0" />
      <rect x={512} width={16} height={346} fill={color.woodDark} />
      <OvenAt x={400} scale={0.74} time={time} heat={heavy ? 0.25 : 1} />
      <g transform={`translate(${cheese * 74} 0)`}>
        <Cook x={156} time={time} pose={!heavy && cooked < 1 ? 'making' : 'standing'} look={cheese > 0 ? 1 : 0} mood={heavy ? 0 : 0.9} />
      </g>
      <Bench x={24} width={262} />
      {heavy && trip(0) < 0.02 && <Sack x={76} y={COUNTER_Y - 4} text={w.flour} />}
      {!heavy && cooked > 0 && out < 0.02 && <Pizza x={156} y={COUNTER_Y - 12} size={42} order={0} made={cooked} baked={cooked} />}

      <Person x={908} y={360} look={5} time={time} mood={heavy ? (time >= at('wait') ? -0.9 : 0) : 0.9} facing={-1} arms={ring > 0 ? 'point' : 'down'} />
      <Table x={582} width={270} />
      {heavy ? (
        <g>
          <g transform={`translate(${mix(76, 626, trip(0))} ${COUNTER_Y - 6 - Math.sin(trip(0) * Math.PI) * 70})`}>{trip(0) >= 0.02 && <Sack x={0} y={0} text={w.flour} />}</g>
          {trip(1) > 0 && (
            <g transform={`translate(${mix(380, 730, trip(1))} ${COUNTER_Y - 6 - Math.sin(trip(1) * Math.PI) * 60}) scale(0.62)`} opacity={ramp(trip(1), 0, 0.1)}>
              <CartOven kind="electric" x={0} y={0} time={time} cart={false} />
            </g>
          )}
          {trip(2) > 0 && (
            <g transform={`translate(${mix(200, 822, trip(2))} ${COUNTER_Y - 6 - Math.sin(trip(2) * Math.PI) * 70})`} opacity={ramp(trip(2), 0, 0.1)}>
              <rect x={-32} y={-86} width={64} height={86} rx={5} fill={color.sauce} />
              <rect x={-32} y={-86} width={10} height={86} rx={4} fill="#8f2a1d" />
              <text x={5} y={-38} fontSize={fitSize(w.book, 20, 48)} fontWeight={700} textAnchor="middle" fill="#fff">{w.book}</text>
            </g>
          )}
        </g>
      ) : (
        <g>
          {walker && <Person x={mix(250, 560, out)} y={362} look={WAITER} time={time} walking mood={1} arms="hold" />}
          {out > 0.01 && <Pizza x={mix(252, 690, ramp(out, 0, 0.95))} y={out < 0.95 ? 288 : COUNTER_Y - 14} size={mix(30, 48, ramp(out, 0.85, 0.15))} order={0} baked={0.9} steam={time} />}
          {bell > 0 && <g opacity={bell}><Bell x={806} y={COUNTER_Y - 6} time={time} ring={ring} scale={0.7} /></g>}
        </g>
      )}
      <Bubble x={904} y={176} shift={-62} text={w.wait} opacity={show('wait', 'kitchen')} />
      <Plate x={120} y={38} size={25} text={time >= at('server') ? w.server : w.kitchen} fill={color.counter} />
      <Plate x={650} y={38} size={25} text={time >= at('server') ? w.browser : w.table} fill="#8a5a00" />
      <Plate x={345} y={38} size={29} text="Server Component" opacity={show('server', 'client') + show('mix', 'names') + show('recap')} />
      <Plate x={730} y={110} size={29} text="Client Component" opacity={show('client', 'names')} />

      <Board>
        <g opacity={time < at('table') ? 1 : 0}>
          <RowLabel y={464}>{w.sent}</RowLabel>
          <Track x={150} y={424} width={780} height={64} />
          {heavy
            ? [[w.flour, 170, '#d9930d'], [w.oven, 380, '#5d7378'], [w.book, 230, color.sauce]].map(([text, size, fill], i) => {
              const x = 150 + [0, 170, 550][i]!
              const grown = Number(size) * trip(i)
              return grown > 0 && (
                <g key={i}>
                  <rect x={x} y={424} width={grown - 3} height={64} rx={7} fill={String(fill)} />
                  <text x={x + Number(size) / 2} y={465} fontSize={27} fontWeight={700} textAnchor="middle" fill="#fff" opacity={ramp(trip(i), 0.7, 0.3)}>{text}</text>
                </g>
              )
            })
            : (
              <g>
                <rect x={150} y={424} width={130 * out} height={64} rx={7} fill={color.leaf} />
                <text x={215} y={465} fontSize={27} fontWeight={700} textAnchor="middle" fill="#fff" opacity={ramp(out, 0.8, 0.2)}>Pizza</text>
                <Mark x={312} y={456} r={20} ok opacity={ramp(out, 0.9, 0.1)} />
              </g>
            )}
        </g>
        <Halves time={time} w={w} opacity={show('table', 'mix')} />
        <Page time={time} w={w} opacity={show('mix', 'names') + show('recap')} />
        <g opacity={show('names', 'recap')}>
          <Node x={170} y={454} width={250} height={62} size={25} text="Client Component" fill="#8a5a00" ink="#fff" />
          <Arrow from={[310, 454]} to={[364, 454]} opacity={ramp(time, at('names') + 1.6)} />
          <Node x={486} y={454} width={220} height={62} size={25} text={w.first} fill={color.counter} ink="#fff" opacity={ramp(time, at('names') + 1.6)} />
          <text x={486} y={412} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('names') + 1.6)}>{w.server}</text>
          <text x={802} y={412} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('names') + 4)}>{w.browser}</text>
          <Arrow from={[610, 454]} to={[664, 454]} opacity={ramp(time, at('names') + 4)} />
          <Node x={802} y={454} width={250} height={62} size={25} text={w.live} fill={color.cheese} opacity={ramp(time, at('names') + 4)} />
        </g>
      </Board>
      <Cut time={time} at={[at('kitchen')]} />
      {arrived === 3 && <Mark x={716} y={COUNTER_Y + 44} r={20} ok={false} opacity={heavy ? ramp(time, at('wait') + 0.8) : 0} />}
    </>
  )
}

type Words = (typeof words)['en']

function Sack({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-30 0Q-40-34-28-66L-34-82H34L28-66Q40-34 30 0Z" fill="#f3e3c0" stroke="#cdb07a" strokeWidth={2.5} />
      <path d="M-28-66Q0-60 28-66" stroke="#b98d52" strokeWidth={4} fill="none" />
      <text y={-22} fontSize={fitSize(text, 23, 54)} fontWeight={750} textAnchor="middle" fill={color.woodDark}>{text}</text>
    </g>
  )
}

/** What belongs to which side. */
function Halves({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const named = time >= at('server')
  const lit = [during(script, time, 'server', 'client'), Math.max(during(script, time, 'client', 'mix'), time < at('server') ? 1 : 0)]
  return (
    <g opacity={opacity}>
      {[named ? w.server : w.kitchen, named ? w.browser : w.table].map((name, i) => (
        <g key={i}>
          <rect x={28 + i * 462} y={384} width={442} height={144} rx={10} fill={lit[i]! > 0.5 ? '#fff6d6' : color.track} stroke={lit[i]! > 0.5 ? '#d9930d' : 'none'} strokeWidth={4} />
          <text x={50 + i * 462} y={418} fontSize={25} fontWeight={700} fill={color.ink}>{name}</text>
        </g>
      ))}
      <Node x={120} y={474} width={130} height={56} size={25} text={w.oven} fill={color.counter} ink="#fff" />
      <Node x={262} y={474} width={130} height={56} size={25} text={w.book} fill={color.counter} ink="#fff" />
      <Node x={396} y={474} width={118} height={56} size={25} text={w.store} fill={color.counter} ink="#fff" />
      <g transform="translate(600 474)">
        <rect x={-62} y={-28} width={124} height={56} rx={8} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
        <path d="M-8-16L16 6L4 7L10 20L2 23L-3 10L-12 17Z" fill={color.ink} />
      </g>
      <g transform="translate(736 474)">
        <rect x={-62} y={-28} width={124} height={56} rx={8} fill="#fff" stroke={color.ink} strokeWidth={3} />
        <text x={-48} y={9} fontSize={26} fontWeight={650} fill={color.ink}>{'abc'.slice(0, Math.floor(time * 1.5) % 4)}{Math.sin(time * 7) > 0 ? '|' : ''}</text>
      </g>
      <Node x={866} y={474} width={108} height={56} size={30} text={`${Math.floor(time) % 10}`} fill="#fff" stroke={color.ink} />
    </g>
  )
}

/** One page: finished parts and live parts. */
function Page({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const beat = 1 + Math.max(0, Math.sin(time * 5)) * 0.18
  return (
    <g opacity={opacity}>
      <rect x={250} y={382} width={460} height={150} rx={9} fill="#fff" stroke={color.ink} strokeWidth={4} />
      <path d="M250 404H710" stroke={color.ink} strokeWidth={3} />
      {[268, 284, 300].map((x) => <circle key={x} cx={x} cy={393} r={4.5} fill={color.muted} />)}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${268 + i * 222} 414)`}>
          <rect width={202} height={106} rx={7} fill="#e2f3e8" />
          <Pizza x={56} y={40} size={42} order={i} baked={0.8} />
          <path d="M14 78H96M14 92H74" stroke="#9cc7ae" strokeWidth={7} strokeLinecap="round" />
          <rect x={120} y={24} width={70} height={58} rx={9} fill={color.cheese} stroke="#d9930d" strokeWidth={3} />
          <path transform={`translate(155 54) scale(${beat})`} d="M0 14Q-22-2-14-12Q-6-19 0-9Q6-19 14-12Q22-2 0 14Z" fill={color.sauce} />
        </g>
      ))}
      <Node x={126} y={456} width={190} height={56} size={25} text={w.read} fill="#e2f3e8" stroke={color.leaf} />
      <Node x={834} y={456} width={190} height={56} size={25} text={w.touch} fill={color.cheese} stroke="#d9930d" />
    </g>
  )
}
