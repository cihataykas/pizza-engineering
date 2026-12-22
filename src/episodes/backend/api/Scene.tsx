import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { COUNTER_Y, SPOT } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Room } from '../../../shop/Room'
import { SteelOven } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: { more: 'More cheese!', hot: 'How hot is this?', mine: 'Where is mine?', want: 'Napoli,\nplease', sushi: 'Sushi?', no: 'Not on\nthe menu', usual: 'The usual?', menu: 'Menu', orders: 'What is on the menu?', order: 'Order a pizza', check: 'Is my pizza ready?', guest: 'Guest', kitchen: 'Kitchen' },
  tr: { more: 'Bol peynir!', hot: 'Bu kaç derece?', mine: 'Benimki nerede?', want: 'Napoli\nlütfen', sushi: 'Suşi?', no: 'Menüde\nyok', usual: 'Her zamanki?', menu: 'Menü', orders: 'Menüde neler var?', order: 'Pizza sipariş et', check: 'Pizzam hazır mı?', guest: 'Müşteri', kitchen: 'Mutfak' },
} satisfies Record<Lang, Record<string, string>>

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const chaos = time < at('waiter')
  const enter = ease(clamp((time - at('open') - 1) / 3))
  const made = clamp((time - at('ask') - 4.2) / 2.4)
  const served = time >= at('answer') + 4
  // The waiter walks between the guest and the counter.
  const walk = follow([
    [at('ask') + 2.2, 0], [at('ask') + 3.4, 1], [at('answer') + 1.6, 1], [at('answer') + 3.6, 0],
  ], time, ease)
  const waiterX = mix(196, 306, walk)
  const moving = walk > 0.02 && walk < 0.98
  const carrying = time >= at('answer') + 1.6 && !served
  const inOven = made >= 1 && time < at('answer') + 0.6
  const newKitchen = time >= at('inside') + 1.6

  return (
    <>
      <Room
        time={time}
        back={chaos ? (
          <>
            <Person x={mix(60, 520, enter)} y={334} look={1} time={time} walking={enter > 0 && enter < 1} mood={0.3} arms="wave" />
            <Person x={mix(-20, 612, enter)} y={330} look={2} time={time} walking={enter > 0 && enter < 1} arms="point" />
            <Cook x={SPOT.counter} time={time} pose="standing" mood={enter > 0.8 ? -1 : 1} />
          </>
        ) : (
          <Cook x={SPOT.counter} time={time} pose={time > at('ask') + 4 && made < 1 ? 'making' : 'standing'} look={made < 1 ? -0.6 : 0}
            skin={newKitchen ? '#8a5a3c' : undefined} scarf={newKitchen ? '#e0a326' : undefined} />
        )}
        baking={inOven && <Pizza x={818} y={252} size={27} order={0} baked={clamp((time - at('ask') - 6.4) / 1)} />}
        front={chaos ? (
          <Person x={mix(130, 300, enter)} y={364} look={3} time={time} walking={enter > 0 && enter < 1} mood={0} arms="wave" />
        ) : (
          <>
            {newKitchen && <NewOven time={time} />}
            {made > 0 && made < 1 && <Pizza x={SPOT.counter} y={COUNTER_Y - 12} size={42} order={0} made={made} />}
            {made >= 1 && !inOven && time < at('answer') + 1.6 && <Pizza x={366} y={COUNTER_Y - 12} size={38} order={0} baked={1} steam={time} />}
            <Person x={70} y={362} look={0} time={time} mood={served ? 1 : 0} arms={served && time < at('exact') ? 'hold' : 'down'} />
            {served && time < at('exact') && <Pizza x={70} y={298} size={31} order={0} baked={1} steam={time} />}
            <Person x={waiterX} y={366} look={WAITER} time={time} facing={walk > 0.5 && !carrying ? 1 : -1} walking={moving} mood={0.8} arms="hold" />
            {carrying
              ? <Pizza x={waiterX} y={300} size={31} order={0} baked={1} steam={time} />
              : <MenuInHand x={waiterX} title={w.menu} />}
          </>
        )}
      />
      {chaos && enter > 0.9 && (
        <>
          <Bubble x={302} y={186} shift={-10} text={w.mine} opacity={ramp(time, at('open') + 4.6)} />
          <Bubble x={520} y={160} shift={-20} text={w.more} opacity={ramp(time, at('chaos') + 0.4)} />
          <Bubble x={614} y={110} shift={10} text={w.hot} opacity={ramp(time, at('chaos') + 1.6)} />
        </>
      )}
      <Bubble x={74} y={196} shift={14} text={w.want} opacity={show('ask', 'answer') * (1 - ramp(time, at('ask') + 3))} />
      <Bubble x={74} y={196} shift={0} text={w.sushi} opacity={show('unknown', 'name')} />
      <Bubble x={206} y={196} shift={24} text={w.no} opacity={ramp(time, at('unknown') + 2) * show('unknown', 'name')} />
      <Bubble x={74} y={196} shift={12} text={w.usual} opacity={show('exact', 'recap')} />
      <Plate x={470} y={56} size={40} text="API" opacity={show('name', 'messages') + show('recap')} />

      <Board>
        {!chaos && <Messages time={time} w={w} />}
        {chaos && <Tangle amount={enter} time={time} w={w} />}
      </Board>
      <CodeCard source={code} title="JavaScript" opacity={show('code', 'exact')} />
      <Cut time={time} at={[at('waiter'), at('inside') + 1.6]} />
    </>
  )
}

/** Covers the brick oven with a modern one. */
function NewOven({ time }: { time: number }) {
  return (
    <g>
      <rect x={702} width={258} height={340} fill="url(#wall)" />
      <rect x={702} width={258} height={340} fill="url(#tiles)" />
      <rect x={702} y={340} width={258} height={28} fill={color.wood} />
      <SteelOven x={822} time={time} degrees={400} />
    </g>
  )
}

function MenuInHand({ x, title }: { x: number; title: string }) {
  return (
    <Paper x={x - 24} y={270} width={48} height={58}>
      <text x={24} y={16} fontSize={14} fontWeight={700} textAnchor="middle" fill={color.sauce}>{title}</text>
      <path d="M9 27H39M9 36H39M9 45H30" stroke={color.inkSoft} strokeWidth={3} />
    </Paper>
  )
}

/** Lines from every guest to every corner of the kitchen. */
function Tangle({ amount, time, w }: { amount: number; time: number; w: (typeof words)[Lang] }) {
  const ys = [398, 452, 506]
  return (
    <g>
      <g opacity={amount} fill="none" strokeWidth={4} strokeLinecap="round">
        {ys.flatMap((from, i) => ys.map((to, j) => (
          <path key={`${i}${j}`} d={`M230 ${from}C420 ${from + Math.sin(time * 2 + i + j) * 40} 540 ${to - 50 * (i - j)} 730 ${to}`}
            stroke={[color.sauce, color.leaf, '#4b6cb0'][i]} opacity={0.75} />
        )))}
      </g>
      {ys.map((y) => (
        <g key={y}>
          <circle cx={218} cy={y} r={13} fill={color.ink} />
          <rect x={732} y={y - 14} width={28} height={28} rx={6} fill={color.counter} />
        </g>
      ))}
      <text x={40} y={460} fontSize={25} fontWeight={650} fill={color.ink}>{w.guest}</text>
      <text x={790} y={460} fontSize={25} fontWeight={650} fill={color.ink}>{w.kitchen}</text>
    </g>
  )
}

function Messages({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const asked = ramp(time, at('ask') + 1)
  const answered = ramp(time, at('answer') + 3)
  const unknown = time >= at('unknown') + 0.6 && time < at('name')
  const vague = time >= at('exact') + 1 && time < at('recap')
  const bad = unknown || vague
  const items = [w.orders, w.order, w.check]
  const labels = during(script, time, 'messages')
  const picked = asked > 0 && !bad ? 1 : -1
  return (
    <g>
      <g opacity={ramp(time, at('waiter') + 1)}>
        {items.map((item, i) => (
          <g key={item}>
            <rect x={24} y={384 + i * 49} width={296} height={42} rx={7} fill={i === picked ? color.counter : color.track} />
            <text x={40} y={413 + i * 49} fontSize={22} fontWeight={600} fill={i === picked ? '#fff' : color.ink}>{item}</text>
          </g>
        ))}
      </g>
      <Message x={350} title="request" shown={asked} label={labels}
        lines={unknown ? ['GET /pizzas/sushi'] : vague ? ['POST /orders', '"the usual"'] : ['POST /orders', 'pizza: "Napoli"']} />
      <Arrow from={[634, 452]} to={[668, 452]} opacity={bad ? 1 : answered} stroke={color.muted} />
      <Message x={682} title="response" shown={bad ? 1 : answered} label={labels}
        lines={unknown ? ['404', 'not found'] : vague ? ['400', 'bad request'] : ['201', 'id: 12']} tone={bad ? color.sauce : color.leaf} />
      <Mark x={914} y={418} ok={!bad} opacity={bad ? 1 : answered} />
    </g>
  )
}

function Message({ x, title, lines, shown, label, tone = color.ink }: {
  x: number; title: string; lines: string[]; shown: number; label: number; tone?: string
}) {
  if (shown <= 0) return null
  return (
    <g opacity={shown}>
      <Paper x={x} y={398} width={272} height={106}>
        <rect width={8} height={106} rx={4} fill={tone} />
        {lines.map((line, i) => (
          <text key={i} className="code" x={26} y={44 + i * 36} fontSize={23} fontWeight={i ? 450 : 700} fill={i ? color.ink : tone}>{line}</text>
        ))}
      </Paper>
      <Plate x={x + 76} y={396} size={21} text={title} opacity={label} fill={color.cheese} ink={color.ink} />
    </g>
  )
}
