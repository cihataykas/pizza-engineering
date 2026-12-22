import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Desk, Ledger, TeamCook } from '../../../shop/DotnetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const CLERK = 6
const BOOK = { y: 42, orders: 604, pizzas: 776, row: 32 }
const rowY = (r: number) => BOOK.y + 32 + BOOK.row * (r + 1.5)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const alone = time < at('clerk')
  const running = time >= at('trips') && time < at('recap')
  return (
    <>
      <PlainWall />
      {alone ? <Alone time={time} w={w} /> : running ? <Trips time={time} w={w} /> : <WithClerk time={time} w={w} />}
      <Plate x={440} y={48} size={31} text="EF Core" opacity={show('name', 'track') + show('sql', 'trips') + show('recap')} />
      <Plate x={440} y={48} size={27} text="Change tracking" opacity={show('track', 'sql') * (1 - ramp(time, at('track') + 3.2))} />
      <Plate x={440} y={48} size={29} text="SaveChanges" opacity={show('track', 'sql') * ramp(time, at('track') + 3.2)} />
      <Board>
        <Shapes time={time} w={w} opacity={show('open', 'watch') + show('name', 'track') + show('recap')} />
        <Changes time={time} w={w} opacity={show('watch', 'name')} />
        <AllOrNothing time={time} w={w} opacity={show('track', 'sql')} />
        <Translate time={time} w={w} opacity={show('sql', 'trips')} />
        <Count time={time} w={w} opacity={show('trips', 'recap')} />
      </Board>
      <Cut time={time} at={[at('clerk'), at('trips'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']
interface PartProps { time: number; w: Words }

/** The order as the cook sees it: one card. `y` is its foot. */
function OrderCard({ x, y, name = 'Ada', pizzas = [0, 2], size = 1, opacity = 1, fresh = 0, bad = 0 }: {
  x: number; y: number; name?: string; pizzas?: readonly number[]; size?: number; opacity?: number; fresh?: number; bad?: number
}) {
  if (opacity <= 0) return null
  const step = pizzas.length > 2 ? 40 : 54
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <rect x={-65} y={-128} width={136} height={130} rx={8} fill="#0d231e" opacity={0.16} />
      <rect x={-68} y={-132} width={136} height={132} rx={8} fill="#fffdf6" stroke={bad > 0.5 ? color.sauce : '#e0d2ae'} strokeWidth={bad > 0.5 ? 4 : 2} />
      <path d="M-68-92V-124Q-68-132-60-132H60Q68-132 68-124V-92Z" fill={color.leaf} />
      <text y={-102} fontSize={29} fontWeight={800} textAnchor="middle" fill="#fff">7</text>
      {fresh > 0 && <rect x={-50} y={-86} width={100} height={34} rx={6} fill="#ffe59a" opacity={fresh} />}
      <text y={-60} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
      {pizzas.map((order, i) => {
        const px = (i - (pizzas.length - 1) / 2) * step
        return order < 0
          ? <text key={i} x={px} y={-16} fontSize={34} fontWeight={800} textAnchor="middle" fill={color.sauce}>?</text>
          : <Pizza key={i} x={px} y={-26} size={pizzas.length > 2 ? 18 : 23} order={order} baked={0.7} />
      })}
    </g>
  )
}

/** The two pages of the notebook that belong to orders. */
function Books({ w, lit = 0, wrong = 0, changed = 0 }: { w: Words; lit?: number; wrong?: number; changed?: number }) {
  const on = lit > 0.5
  const rows = [['6', 'Orto'], ['7', 'Napoli'], [wrong > 0.5 ? '8' : '7', 'Funghi'], ['8', 'Pesto'], changed > 0.5 ? ['7', 'Orto'] : ['', '']]
  return (
    <g>
      <Ledger x={BOOK.orders} y={BOOK.y} stand title={w.orders} columns={[{ name: w.no, width: 52 }, { name: w.guest, width: 88 }]} rows={[['6', 'Can'], ['7', changed > 0.5 ? 'Ada L.' : 'Ada'], ['8', 'Eli']]} lit={on ? [1] : []} marks={{ '1-1': changed }} />
      <Ledger x={BOOK.pizzas} y={BOOK.y} stand title={w.pizzas} columns={[{ name: w.no, width: 52 }, { name: w.pizza, width: 104 }]} rows={rows} lit={on ? (changed > 0.5 ? [1, 2, 4] : wrong > 0.5 ? [1] : [1, 2]) : []} marks={{ '2-0': wrong, '4-1': changed }} />
      {wrong > 0.5 && <Mark x={BOOK.pizzas - 8} y={rowY(2)} ok={false} r={16} />}
    </g>
  )
}

/** The three rows of order 7, on their way from the pages (0) to the card (1). */
function Pieces({ p, x, y, name = 'Ada', more = false }: { p: number; x: number; y: number; name?: string; more?: boolean }) {
  const from = [[BOOK.orders + 70, rowY(1)], [BOOK.pizzas + 78, rowY(1)], [BOOK.pizzas + 78, rowY(2)], ...(more ? [[BOOK.pizzas + 78, rowY(4)]] : [])] as [number, number][]
  return (
    <g>
      {from.map(([fx, fy], i) => {
        const q = clamp(p * 1.5 - i * 0.15)
        if (q <= 0 || q >= 1) return null
        const e = q * q * (3 - 2 * q)
        const px = mix(fx, x, e)
        const py = mix(fy, y, e) - Math.sin(e * Math.PI) * 40
        return i === 0
          ? <Node key={i} x={px} y={py} width={82} height={34} size={24} text={name} fill="#ffe59a" stroke="#d9930d" />
          : <g key={i}><circle cx={px} cy={py} r={27} fill="#ffe59a" stroke="#d9930d" strokeWidth={2.5} /><Pizza x={px} y={py + 1} size={19} order={[0, 0, 2, 1][i]!} baked={0.7} /></g>
      })}
    </g>
  )
}

/** First part: the cook does the paperwork. */
function Alone({ time, w }: PartProps) {
  const t = time - at('apart')
  const wrong = ramp(time, at('slip') + 2.6, 0.3)
  // Apart and to the pages, then together again.
  const writing = t > 0.6 && t < 3.4
  const reading = t > 3.6 && t < 6.2
  const p = writing ? 1 - (t - 0.6) / 2.8 : reading ? (t - 3.6) / 2.6 : 0
  const whole = t < 0.6 ? 1 : t < 5.9 ? 0.25 : 1
  const lit = time < at('apart') ? ramp(time, 3.6) : t > 3 ? 1 : 0
  return (
    <g>
      <Books w={w} lit={lit} wrong={wrong} />
      <OrderCard x={150} y={252} size={1.2} opacity={whole} pizzas={wrong > 0.5 ? [0, -1] : [0, 2]} bad={wrong} />
      <Bench x={40} width={220} />
      <TeamCook x={t > 0 && t < 6.4 ? 430 + Math.sin(t * 1.1) * 40 : 400} n={1} time={time} mood={wrong > 0.5 ? -0.9 : t > 0 ? -0.2 : 0.6} facing={reading || time < at('apart') ? -1 : 1} pose={writing ? 'point' : reading ? 'hold' : 'down'} />
      <Pieces p={p} x={150} y={170} />
    </g>
  )
}

/** Second part: cook, clerk and notebook. */
function WithClerk({ time, w }: PartProps) {
  const first = time < at('watch')
  const last = time >= at('recap')
  const t = first ? time - at('clerk') : last ? (time - at('recap')) * 1.5 : 99
  const fetch = clamp((t - 2) / 2.2)
  const give = ramp(t, 4.6, 0.9)
  const seen = (cue: string, delay: number) => ramp(time, at(cue) + delay, 0.4)
  const later = time >= at('watch')
  const changed1 = later ? seen('watch', 1) : 0
  const changed2 = later ? seen('watch', 2.4) : 0
  const saved = later ? ramp(time, at('save') + 2, 0.4) : 0
  const tracking = time >= at('track') && time < at('sql')
  const again = tracking ? ramp(time, at('track') + 4.6, 0.4) : 0
  const memory = tracking ? 1 - again : later && time < at('name') ? 1 - saved : 0
  const books = tracking ? again : saved
  const fly = tracking ? clamp((time - at('track') - 3.6) / 1.1) : clamp((time - at('save') - 1) / 1.1)
  const cards = later ? [0, 2, ...(changed2 > 0.3 ? [1] : [])] : [0, 2]
  const cardX = mix(504, 206, give)
  return (
    <g>
      <Books w={w} lit={t > 1.4 ? 1 : 0} changed={last ? 1 : later ? books : 0} />
      <TeamCook x={90} y={312} n={1} time={time} mood={0.8} pose={during(script, time, 'watch', 'save') > 0.5 ? 'make' : 'down'} />
      <Person x={390} y={318} look={CLERK} time={time} mood={0.8} facing={t > 1.4 && t < 4.4 ? 1 : -1} />
      <Bench x={20} width={270} />
      <Desk x={320} width={250} sign={time < at('name') ? w.clerk : 'EF Core'} />
      {t > 4 && <OrderCard x={cardX} y={252 - Math.sin(give * Math.PI) * 30} name={changed1 > 0.3 ? 'Ada L.' : 'Ada'} pizzas={cards} fresh={during(script, time, 'watch', 'name') * changed1} />}
      <Pieces p={fetch} x={504} y={190} name={last ? 'Ada L.' : 'Ada'} more={last} />
      {memory > 0 && fly <= 0 && (
        <g>
          <rect x={446} y={120} width={118} height={134} rx={7} fill={color.woodDark} />
          <rect x={453} y={132} width={104} height={115} rx={3} fill="#fffdf6" />
          <rect x={485} y={112} width={40} height={18} rx={5} fill="#8da39d" />
          {(tracking || changed1 > 0.5) && <text x={505} y={176} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>Ada L.</text>}
          {(tracking || changed2 > 0.5) && <g><text x={482} y={222} fontSize={31} fontWeight={800} textAnchor="middle" fill={color.leaf}>+</text><Pizza x={522} y={214} size={21} order={1} baked={0.7} /></g>}
        </g>
      )}
      {fly > 0 && fly < 1 && (
        <g>
          <Node x={mix(505, BOOK.orders + 96, fly)} y={mix(168, rowY(1), fly) - Math.sin(fly * Math.PI) * 40} width={82} height={34} size={24} text="Ada L." fill="#ffe59a" stroke="#d9930d" />
          <g transform={`translate(${mix(520, BOOK.pizzas + 100, fly)} ${mix(214, rowY(4), fly) - Math.sin(fly * Math.PI) * 20})`}><circle r={27} fill="#ffe59a" stroke="#d9930d" strokeWidth={2.5} /><Pizza x={0} y={1} size={19} order={1} baked={0.7} /></g>
        </g>
      )}
      <Bubble x={92} y={96} shift={34} text={w.please} size={24} opacity={first ? during(script, time, 'clerk', 'watch') * (1 - ramp(t, 4.8)) : 0} />
      <Bubble x={92} y={96} shift={24} text={w.save} size={27} opacity={during(script, time, 'save', 'name')} />
      <Bubble x={92} y={96} shift={34} text={w.ask} size={25} opacity={during(script, time, 'sql', 'trips')} />
    </g>
  )
}

/** Fourth part: many small trips, then one big one. */
function Trips({ time, w }: PartProps) {
  const t = time - at('trips')
  const once = t > 5
  const speed = 2.6
  const swing = once ? 0 : (t * speed) % 2
  const there = swing < 1 ? swing : 2 - swing
  const big = once ? (t - 5.1) / 1 : 0
  const x = once ? mix(330, 548, big < 1 ? clamp(big) : 1 - clamp(big - 1.1)) : mix(330, 548, there)
  const carries = once ? big > 1.05 : swing > 1
  const trips = tripsAt(time)
  const hoard = once ? (big > 2 ? 50 : 0) : Math.min(50, trips)
  return (
    <g>
      <Books w={w} lit={1} changed={1} />
      <TeamCook x={82} y={312} n={1} time={time} mood={once && big > 2 ? 0.9 : -0.1} />
      <Bench x={20} width={250} />
      {Array.from({ length: Math.ceil(hoard / 10) }, (_, i) => <rect key={i} x={150 + (i % 2) * 3} y={238 - i * 13} width={84} height={12} rx={3} fill="#fffdf6" stroke={color.leaf} strokeWidth={2.5} />)}
      <Person x={x} y={362} look={CLERK} time={time} mood={once ? 0.8 : -0.8} facing={(once ? big < 1.05 : swing < 1) ? 1 : -1} walking={once ? big < 2.1 : true} arms={carries ? 'hold' : 'down'} />
      {carries && (once
        ? [0, 1, 2, 3, 4].map((i) => <rect key={i} x={x - 38} y={296 - i * 12} width={76} height={11} rx={3} fill="#fffdf6" stroke={color.leaf} strokeWidth={2.5} />)
        : <rect x={x - 24} y={282} width={48} height={32} rx={4} fill="#fffdf6" stroke={color.leaf} strokeWidth={3} />)}
      <Plate x={440} y={62} size={30} text={`${w.trips}: ${once ? (big > 0.5 ? 1 : 0) : trips}`} fill={once ? color.leaf : color.sauce} />
    </g>
  )
}
const tripsAt = (time: number) => Math.min(51, Math.floor(clamp((time - at('trips') - 0.2) / 4) * 51))

/** One card on the left, three rows on the right. The same order twice. */
function Shapes({ time, w, opacity }: PartProps & { opacity: number }) {
  const named = time >= at('name')
  const t = time < at('apart') ? 99 : time - at('apart')
  const wrong = ramp(time, at('slip') + 2.6, 0.3) * (time < at('clerk') ? 1 : 0)
  const out = named || t < 3.6
  const back = named || t > 3.6
  const rows = [['7', named ? 'Ada L.' : 'Ada'], ['7', 'Napoli'], [wrong > 0.5 ? '8' : '7', 'Funghi'], ...(named ? [['7', 'Orto']] : [])]
  const step = named ? 36 : 46
  const high = named ? 32 : 39
  return (
    <g opacity={opacity}>
      <text x={48} y={464} fontSize={fitSize(named ? w.object : w.one, 29, 180)} fontWeight={750} fill={color.ink}>{named ? w.object : w.one}</text>
      <OrderCard x={306} y={524} size={1.02} name={named ? 'Ada L.' : 'Ada'} pizzas={named ? [0, 2, 1] : wrong > 0.5 ? [0, -1] : [0, 2]} bad={wrong} />
      {named && <Node x={482} y={456} width={130} height={48} size={26} text="EF Core" fill={color.ink} ink="#fff" />}
      <Arrow from={[396, 418]} to={[568, 418]} stroke={color.leaf} width={6} opacity={out ? 1 : 0.2} />
      <Arrow from={[568, 494]} to={[396, 494]} stroke="#4b6cb0" width={6} opacity={back ? 1 : 0.2} />
      {rows.map((row, i) => (
        <g key={i}>
          <Node x={616} y={(named ? 402 : 410) + i * step} width={46} height={high} size={25} text={row[0]!} fill={i === 2 && wrong > 0.5 ? '#fbe3df' : '#ffe59a'} stroke={i === 2 && wrong > 0.5 ? color.sauce : '#d9930d'} />
          <Node x={704} y={(named ? 402 : 410) + i * step} width={120} height={high} size={25} text={row[1]!} fill={color.track} />
          {i === 2 && wrong > 0.5 && <Mark x={574} y={502} ok={false} r={15} />}
        </g>
      ))}
      <text x={788} y={464} fontSize={fitSize(named ? w.table : w.rows, 29, 150)} fontWeight={750} fill={color.ink}>{named ? w.table : w.rows}</text>
    </g>
  )
}

/** The changes: first only remembered, then written. */
function Changes({ time, w, opacity }: PartProps & { opacity: number }) {
  const saved = ramp(time, at('save') + 2, 0.4)
  const seen = [ramp(time, at('watch') + 1), ramp(time, at('watch') + 2.4)]
  return (
    <g opacity={opacity}>
      <text x={250} y={404} fontSize={fitSize(w.remembered, 25, 330)} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{w.remembered}</text>
      <text x={710} y={404} fontSize={fitSize(w.written, 25, 330)} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{w.written}</text>
      {['Ada → Ada L.', '+ Orto'].map((text, i) => (
        <g key={text}>
          <Node x={250} y={442 + i * 56} width={330} height={46} size={26} text={text} fill="#fff6d8" stroke="#d9930d" dashed opacity={seen[i]! * (1 - saved * 0.7)} />
          <Arrow from={[436, 442 + i * 56]} to={[524, 442 + i * 56]} opacity={0.2 + saved * 0.8} />
          <rect x={545} y={419 + i * 56} width={330} height={46} rx={8} fill="none" stroke={color.muted} strokeWidth={2.5} strokeDasharray="7 6" />
          <Node x={710} y={442 + i * 56} width={330} height={46} size={26} text={text} fill="#e2f3e8" stroke={color.leaf} opacity={saved} />
          <Mark x={906} y={442 + i * 56} ok r={18} opacity={saved} />
        </g>
      ))}
    </g>
  )
}

/** Both changes, or none of them. Never only one. */
function AllOrNothing({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('track')
  return (
    <g opacity={opacity}>
      {[w.all, w.none].map((name, i) => (
        <g key={name} transform={`translate(${36 + i * 454} 388)`} opacity={ramp(t, 0.4 + i * 4.6)}>
          <rect width={434} height={138} rx={10} fill={i ? color.track : '#e2f3e8'} />
          <text x={24} y={79} fontSize={fitSize(name, 32, 116)} fontWeight={800} fill={color.ink}>{name}</text>
          {['Ada L.', '+ Orto'].map((text, k) => (
            <g key={text}>
              <Node x={246} y={40 + k * 58} width={170} height={44} size={25} text={text} fill="#fff" stroke={i ? color.muted : color.leaf} dashed={i === 1} ink={i ? color.inkSoft : color.ink} />
              <Mark x={376} y={40 + k * 58} ok={i === 0} r={19} opacity={i ? 1 : ramp(t, 4.4)} />
            </g>
          ))}
        </g>
      ))}
    </g>
  )
}

/** The question in C#, the same question in SQL. */
function Translate({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('sql')
  const stops = [126, 372, 618, 846]
  return (
    <g opacity={opacity}>
      {[0, 1, 2].map((i) => <Arrow key={i} from={[stops[i]! + 92, 456]} to={[stops[i + 1]! - (i === 2 ? 60 : 92), 456]} width={6} opacity={0.2 + ramp(t, 1.4 + i * 1.3) * 0.8} />)}
      <Node x={stops[0]!} y={456} width={164} height={92} size={40} text="C#" fill="#dfe7f6" stroke="#4b6cb0" />
      <Node x={stops[1]!} y={456} width={164} height={92} size={32} text="EF Core" fill={color.ink} ink="#fff" opacity={0.2 + ramp(t, 1.4) * 0.8} />
      <Node x={stops[2]!} y={456} width={164} height={92} size={40} text="SQL" fill="#fff0c4" stroke="#d9930d" opacity={0.2 + ramp(t, 2.7) * 0.8} />
      <g opacity={0.2 + ramp(t, 4) * 0.8} transform={`translate(${stops[3]} 448)`}>
        <path d="M-42-34V32Q-42 48 0 48T42 32V-34Z" fill="#e2f3e8" stroke={color.leaf} strokeWidth={4} />
        <ellipse cy={-34} rx={42} ry={15} fill="#fff" stroke={color.leaf} strokeWidth={4} />
        <path d="M-42-2Q-42 14 0 14T42-2" fill="none" stroke={color.leaf} strokeWidth={4} />
        <text y={78} fontSize={fitSize(w.database, 23, 180)} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.database}</text>
      </g>
    </g>
  )
}

/** 51 trips against one. */
function Count({ time, w, opacity }: PartProps & { opacity: number }) {
  const trips = tripsAt(time)
  const one = ramp(time, at('trips') + 5.6)
  return (
    <g opacity={opacity}>
      <text x={36} y={432} fontSize={fitSize(w.single, 26, 180)} fontWeight={700} fill={color.ink}>{w.single}</text>
      {Array.from({ length: 51 }, (_, i) => <rect key={i} x={236 + (i % 26) * 23} y={394 + Math.floor(i / 26) * 32} width={18} height={26} rx={4} fill={i < trips ? color.sauce : color.track} />)}
      <text x={924} y={436} fontSize={36} fontWeight={800} textAnchor="end" fill={color.sauce}>{trips}</text>
      <text x={36} y={504} fontSize={fitSize(w.once, 26, 180)} fontWeight={700} fill={color.ink}>{w.once}</text>
      <rect x={236} y={476} width={78} height={42} rx={6} fill={color.leaf} opacity={one} />
      <path d="M250 488H300M250 497H300M250 506H284" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={one} />
      <Mark x={346} y={497} ok r={19} opacity={one} />
      <text x={924} y={509} fontSize={36} fontWeight={800} textAnchor="end" fill={color.leaf} opacity={one}>1</text>
    </g>
  )
}
