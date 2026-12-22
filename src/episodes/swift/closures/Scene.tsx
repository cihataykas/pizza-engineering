import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { CartOven } from '../../../shop/Drawers'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { TableSign } from '../../../shop/SwiftParts'
import { Park } from '../../../shop/Truck'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const HELPER = 668
const OVEN = 836
const TONE = '#4b6cb0'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const real = time >= at('name')
  const planned = time >= at('card')

  // The waiter: at the oven, over at the other table, and then with a card.
  const out = ramp(time, at('forget') + 0.4, 1.4)
  const away = ramp(time, at('pocket') + 2.4, 1.6)
  const waiter = planned ? (real ? 452 : mix(566, 452, away)) : time < at('stand') ? mix(456, 566, ramp(time, at('open') + 2.4, 1)) : mix(566, 452, out)
  const waiterWalks = planned ? away > 0 && away < 1 : (time < at('stand') && time > at('open') + 2.4 && time < at('open') + 3.4) || (out > 0 && out < 1)

  // The helper: takes the pizza out, puts the card away, later walks to table 4.
  const lost = !planned && time >= at('forget') + 2.4
  const ready = time >= at('run') + 0.6
  const give = ramp(time, at('card') + 2.8, 1)
  const pocket = ramp(time, at('pocket') + 0.6, 1)
  const read = ready ? ramp(time, at('run') + 1, 0.6) : 0
  const walk = real ? 0 : ramp(time, at('run') + 2.4, 2)
  const helper = mix(HELPER, 236, walk)
  const served = walk >= 0.98
  const changed = time >= at('live') + 2.6 && time < at('recap')
  const flip = ramp(time, at('live') + 2.2, 0.8)
  const four = changed ? '9' : '4'

  return (
    <>
      <Park />
      <rect y={320} width={960} height={48} fill="#a5c98f" />
      <path d="M0 322H960" stroke="#86b073" strokeWidth={5} />
      <g fill="none" stroke={color.woodDark} strokeWidth={2.5}>
        <path d="M0 58Q160 104 320 60T640 60T960 58" />
      </g>
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} cx={30 + i * 60} cy={74 + Math.sin(((30 + i * 60) / 320) * Math.PI * 2 - 0.4) * 14} r={6} fill={i % 2 ? color.cheese : '#ff9d6b'} />
      ))}

      <CartOven kind="brick" x={OVEN} y={360} time={time} cart={false}>
        {(!ready || real) && !lost && <Pizza x={0} y={6} size={34} order={0} baked={0.7} />}
      </CartOven>

      {/* The two tables, with their guests behind them. */}
      <Person x={112} y={344} look={0} time={time} mood={served ? 1 : lost ? -0.4 : 0.4} />
      <Table x={34} width={168} />
      <TableSign x={62} y={257} text={four} flip={flip >= 1 ? 0 : flip} />
      {served && <Pizza x={138} y={246} size={42} order={0} baked={0.9} steam={time} />}
      <Person x={356} y={344} look={1} time={time} mood={show('stand', 'forget') > 0.5 ? -0.7 : away > 0.9 || out > 0.9 || real ? 1 : 0.3} arms={show('stand', 'forget') > 0.5 ? 'wave' : 'down'} />
      <Table x={264} width={142} />
      <TableSign x={294} y={257} text="7" tone={color.leaf} />

      <Person x={waiter} y={364} look={WAITER} time={time} walking={waiterWalks} mood={show('stand', 'forget') > 0.5 ? -0.3 : 0.8}
        facing={planned ? (away > 0 && (away < 1 || real) ? -1 : 1) : out > 0 ? -1 : 1} arms={planned && give < 1 ? 'point' : 'down'} />
      <Person x={helper} y={364} look={5} time={time} walking={walk > 0 && walk < 0.98} mood={lost ? -0.6 : 0.7} facing={ready || planned ? -1 : 1}
        arms={(ready && !served && !real) || lost ? 'hold' : 'down'} />
      {planned && pocket > 0.9 && !read && <Pocket x={helper} />}
      {lost && <Pizza x={helper} y={296} size={36} order={0} baked={0.9} />}
      {ready && !served && !real && <Pizza x={helper} y={300} size={36} order={0} baked={0.9} />}
      {planned && !real && (pocket < 1 || read > 0) && (
        <Card
          w={w}
          x={read > 0 ? helper : pocket > 0 ? mix(HELPER, HELPER + 12, pocket) : mix(566, HELPER, give)}
          y={read > 0 ? mix(290, 58, read) : pocket > 0 ? mix(58, 294, pocket) : 58}
          scale={read > 0 ? read : pocket > 0 ? 1 - pocket * 0.8 : ramp(time, at('card') + 0.5, 0.6)}
        />
      )}
      {real && <Card w={w} x={HELPER} y={58} scale={1} />}

      <Bubble x={360} y={156} shift={0} text={w.hello} opacity={show('stand', 'forget') * ramp(time, at('stand') + 1.2)} />
      <Bubble x={HELPER} y={174} shift={-20} text={w.whose} opacity={lost ? ramp(time, at('forget') + 3) * show('forget', 'card') : 0} />
      <Plate x={420} y={64} size={35} text="Closure" opacity={show('name', 'capture') + show('use')} />
      <Plate x={420} y={64} size={35} text="Capture" opacity={show('capture', 'use')} />

      <Board>
        <g opacity={planned ? 0 : 1}>
          <RowLabel x={36} y={424}>{w.oven}</RowLabel>
          <RowLabel x={36} y={492}>{w.waiter}</RowLabel>
          <Track x={190} y={392} width={730} height={48} />
          <Track x={190} y={460} width={730} height={48} />
          <rect x={190} y={392} width={730 * clamp((time - at('open') - 0.8) / (at('forget') + 2.2 - at('open') - 0.8))} height={48} rx={6} fill={color.sauce} />
          <text x={210} y={425} fontSize={25} fontWeight={700} fill="#fff" opacity={ramp(time, at('open') + 2.4)}>{w.min}</text>
          {time >= at('stand') && time < at('forget') + 0.8 && <rect x={190} y={460} width={470 * clamp((time - at('stand')) / 4)} height={48} rx={6} fill="#fbfdfc" stroke={color.muted} strokeWidth={3} strokeDasharray="8 6" />}
          <text x={210} y={493} fontSize={fitSize(w.stuck, 26, 400)} fontWeight={650} fill={color.inkSoft} opacity={time < at('forget') + 0.8 ? ramp(time, at('stand') + 1.8) : 0}>{w.stuck}</text>
          {time >= at('forget') + 0.8 && <rect x={190} y={460} width={470} height={48} rx={6} fill="#dff0e5" />}
          <text x={210} y={493} fontSize={fitSize(w.free, 26, 400)} fontWeight={650} fill={color.leaf} opacity={time >= at('forget') + 0.8 ? 1 : 0}>{w.free}</text>
          <Node x={796} y={484} width={230} height={48} size={26} text={w.whose} fill={color.cheese} opacity={ramp(time, at('forget') + 2.8)} />
        </g>
        <Timeline time={time} w={w} opacity={planned && !real ? 1 : 0} />
        <g opacity={show('name', 'use') + show('recap')}>
          <Node x={250} y={456} width={330} height={76} size={31} text={w.take} fill="#fffdf6" stroke={TONE} />
          <path d="M424 456H500" stroke={color.ink} strokeWidth={5} />
          <circle cx={462} cy={456} r={10} fill={color.ink} />
          <rect x={508} y={400} width={300} height={112} rx={12} fill={time >= at('capture') ? '#fff3c9' : color.track} stroke={time >= at('capture') ? '#d9930d' : 'none'} strokeWidth={4} />
          <text x={658} y={432} fontSize={fitSize(w.knows, 24, 270)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('capture') + 1.4)}>{w.knows}</text>
          <Node x={658} y={474} width={220} height={52} size={28} text={`${w.table} 4`} fill={color.sauce} ink="#fff" opacity={ramp(time, at('name') + 1)} />
        </g>
        <g opacity={show('use', 'live')}>
          {[[w.button, w.tap], [w.list, w.order]].map(([thing, what], i) => (
            <g key={i} opacity={ramp(time, at('use') + 0.8 + i * 1.8)}>
              <Node x={140} y={420 + i * 72} width={200} height={54} size={28} text={thing!} fill={i ? '#8a5aa8' : color.leaf} ink="#fff" />
              <Arrow from={[252, 420 + i * 72]} to={[312, 420 + i * 72]} />
              <Node x={470} y={420 + i * 72} width={290} height={54} size={27} text={what!} fill="#fffdf6" stroke={TONE} />
              {i === 0
                ? <g transform={`translate(740 420) scale(${1 - 0.08 * Math.max(0, Math.sin(time * 5))})`}><rect x={-80} y={-26} width={160} height={52} rx={26} fill={color.leaf} /><circle r={11} fill="#fff" /><circle r={11 + ((time * 1.4) % 1) * 34} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - ((time * 1.4) % 1)} /></g>
                : [3, 1, 2].map((n, j) => <Node key={n} x={mix(680 + j * 62, 680 + (n - 1) * 62, ramp(time, at('use') + 3.4, 0.8))} y={492} width={54} height={50} size={28} text={`${n}`} />)}
            </g>
          ))}
        </g>
        <g opacity={show('live', 'recap')}>
          {[[w.now, four, color.ink], [w.ink, '4', TONE], ['Closure', four, color.leaf]].map(([name, value, fill], i) => (
            <g key={i} opacity={ramp(time, at('live') + 0.3 + i * 0.5)}>
              <text x={170 + i * 300} y={414} fontSize={fitSize(name!, 27, 250)} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
              <Node x={170 + i * 300} y={470} width={130} height={72} size={42} text={value!} fill={fill!} ink="#fff" />
              {i > 0 && <Mark x={266 + i * 300} y={470} r={22} ok={i === 2} opacity={ramp(time, at('live') + 3.4)} />}
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('card'), at('name')]} />
    </>
  )
}

/** The card with the job. The number of the table sits in a corner of its own. */
function Card({ w, x, y, scale }: { w: Words; x: number; y: number; scale: number }) {
  if (scale <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-11 94L0 114L11 94Z" fill="#fffdf6" stroke="#e6d9bb" strokeWidth={1.5} />
      <Note x={0} y={0} width={150} height={98} tone={TONE}>
        <text y={40} fontSize={fitSize(w.take, 23, 136)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.take}</text>
        <rect x={-62} y={51} width={124} height={38} rx={6} fill={color.sauce} />
        <text y={78} fontSize={fitSize(`${w.table} 4`, 24, 116)} fontWeight={750} textAnchor="middle" fill="#fff">{w.table} 4</text>
      </Note>
    </g>
  )
}

/** The card looks out of a pocket. */
function Pocket({ x }: { x: number }) {
  return (
    <g transform={`translate(${x + 12} 306)`}>
      <rect x={-11} y={-17} width={22} height={24} rx={2} fill="#fffdf6" />
      <rect x={-11} y={-17} width={22} height={6} rx={2} fill={TONE} />
      <path d="M-14-6H14V8Q14 15 0 15T-14 8Z" fill="#1f6b70" />
    </g>
  )
}

/** The card is written now, and done ten minutes later. */
function Timeline({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const go = clamp((time - at('card') - 1) / (at('run') + 1 - at('card') - 1))
  const x = mix(180, 760, go)
  return (
    <g opacity={opacity}>
      <path d="M180 440H760" stroke={color.track} strokeWidth={16} strokeLinecap="round" />
      <path d={`M180 440H${x}`} stroke={color.sauce} strokeWidth={16} strokeLinecap="round" />
      <Node x={112} y={440} width={150} height={60} size={28} text={w.write} fill={TONE} ink="#fff" opacity={ramp(time, at('card') + 0.6)} />
      <Node x={840} y={440} width={150} height={60} size={28} text={w.run} fill={go >= 1 ? color.leaf : '#fff'} ink={go >= 1 ? '#fff' : color.inkSoft} stroke={go >= 1 ? 'none' : color.muted} dashed={go < 1} />
      <circle cx={x} cy={440} r={14} fill="#fff" stroke={color.ink} strokeWidth={5} />
      <text x={470} y={418} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.later}</text>
      <text x={36} y={516} fontSize={25} fontWeight={650} fill={color.ink} opacity={ramp(time, at('pocket') + 1.8)}>{w.waiter}</text>
      <rect x={180} y={488} width={580 * ramp(time, at('pocket') + 2, 2)} height={40} rx={7} fill="#dff0e5" />
      <text x={470} y={516} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.leaf} opacity={ramp(time, at('pocket') + 3.6)}>{w.free}</text>
    </g>
  )
}
