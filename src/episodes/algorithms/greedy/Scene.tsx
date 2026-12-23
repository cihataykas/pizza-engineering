import { fill } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { CoinDrawer, coinRadius, ValueCoin } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import { Garland } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

const AMOUNT = 18
const COINS = [10, 5, 2, 1]
const FAIR_AMOUNT = 6
const FAIR_COINS = [4, 3, 1]

/** Always the largest coin that still fits. `coins` go from large to small. */
function greedy(amount: number, coins: readonly number[]) {
  const steps: { coin: number; left: number }[] = []
  let left = amount
  for (const coin of coins) {
    while (left >= coin) {
      left -= coin
      steps.push({ coin, left })
    }
  }
  return steps
}

/** Every way to make the amount, as lists of coins from large to small. */
function allWays(amount: number, coins: readonly number[]): number[][] {
  if (amount === 0) return [[]]
  const [coin, ...rest] = coins
  if (coin === undefined) return []
  return [...(amount >= coin ? allWays(amount - coin, coins).map((way) => [coin, ...way]) : []), ...allWays(amount, rest)]
}
const GIVEN = greedy(AMOUNT, COINS)
const WAYS = allWays(AMOUNT, COINS).sort((a, b) => a.length - b.length)
const FAIR_GIVEN = greedy(FAIR_AMOUNT, FAIR_COINS)
const FAIR_BEST = allWays(FAIR_AMOUNT, FAIR_COINS).reduce((a, b) => (b.length < a.length ? b : a))

/** One table on one evening: every booking has a start and an end. */
interface Booking { name: string; from: number; to: number }
const BOOKINGS: readonly Booking[] = [
  { name: 'A', from: 12, to: 14 }, { name: 'B', from: 13, to: 16 }, { name: 'C', from: 14, to: 17 }, { name: 'D', from: 13, to: 20 }, { name: 'E', from: 16, to: 19 }, { name: 'F', from: 18, to: 20 }, { name: 'G', from: 20, to: 22 },
]
/** Takes the bookings in the given order, each one if the table is still free. */
const pick = (order: readonly Booking[]) => order.reduce<Booking[]>((taken, next) => (taken.every((one) => next.from >= one.to || next.to <= one.from) ? [...taken, next] : taken), [])
const EARLY = pick([...BOOKINGS].sort((a, b) => a.to - b.to))
const LONG = pick([...BOOKINGS].sort((a, b) => (b.to - b.from) - (a.to - a.from)))

type Run = { amount: number; coins: readonly number[]; steps: readonly { coin: number; left: number }[]; starts: readonly number[] }
const SHOP: Run = { amount: AMOUNT, coins: COINS, steps: GIVEN, starts: GIVEN.map((_, i) => at('go') + 0.2 + i * 0.95) }
const AGAIN: Run = { ...SHOP, starts: GIVEN.map((_, i) => at('name') + 1.6 + i * 1.05) }
const LAST: Run = { ...SHOP, starts: GIVEN.map((_, i) => at('recap') + 0.5 + i * 0.85) }
const FAIR: Run = { amount: FAIR_AMOUNT, coins: FAIR_COINS, steps: FAIR_GIVEN, starts: FAIR_GIVEN.map((_, i) => at('fair') + [2.6, 4, 4.9][i]!) }
const BETTER: Run = { amount: FAIR_AMOUNT, coins: FAIR_COINS, steps: FAIR_BEST.map((coin, i) => ({ coin, left: FAIR_AMOUNT - FAIR_BEST.slice(0, i + 1).reduce((sum, n) => sum + n, 0) })), starts: FAIR_BEST.map((_, i) => at('better') + 2 + i * 0.8) }

const runAt = (time: number) => (time < at('name') ? SHOP : time < at('fair') ? AGAIN : time < at('better') ? FAIR : time < at('table') ? BETTER : LAST)

const DRAWER = { x: 236, y: 212, width: 488, height: 138 }
const TRAY = { x: 256, y: 66, width: 448, height: 104 }
const placeX = (i: number, places: number) => DRAWER.x + 10 + ((DRAWER.width - 20) / places) * (i + 0.5) - 1

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  if (time >= at('table') && time < at('proof')) return <Bookings time={time} w={w} />
  if (time >= at('proof') && time < at('recap')) return <Proof time={time} w={w} />
  const run = runAt(time)
  const fair = run === FAIR || run === BETTER
  const done = run.starts.filter((start) => start + 0.6 <= time).length
  const finished = done === run.steps.length
  const looking = time >= at('rule') + 2.6 && time < at('go') ? 0 : -1
  const queue = time >= at('line') && time < at('rule')

  return (
    <>
      <PlainWall tint={fair ? '#b9b4ea' : '#f6e2ae'} />
      {fair && <Garland y={8} time={time} />}
      <Tray />
      <CoinDrawer {...DRAWER} places={run.coins.length} />
      {run.coins.map((coin, i) => {
        const x = placeX(i, run.coins.length)
        const r = Math.min(34, coinRadius(coin) * 1.12)
        return (
          <g key={coin}>
            {[2, 1, 0].map((under) => <ValueCoin key={under} x={x + (under === 0 ? 0 : under === 1 ? -11 : 12)} y={282 - under * 11 + 8} value={coin} r={r} glow={under === 0 && looking === i ? 1 : 0} />)}
          </g>
        )
      })}
      {run.steps.map(({ coin }, i) => {
        const go = clamp((time - run.starts[i]!) / 0.6)
        if (go <= 0) return null
        const from = placeX(run.coins.indexOf(coin), run.coins.length)
        const to = TRAY.x + 72 + i * 100
        return <ValueCoin key={i} x={mix(from, to, ease(go))} y={mix(290, 118, ease(go)) - Math.sin(go * Math.PI) * 14} value={coin} r={Math.min(34, coinRadius(coin) * 1.12)} />
      })}
      <Person x={112} y={362} look={WAITER} time={time} mood={finished ? 1 : queue ? -0.6 : 0.4} arms="point" />
      {done === 0 && time >= at('open') && <text x={480} y={138} fontSize={58} fontWeight={750} textAnchor="middle" fill="#fff" opacity={0.45 * (1 - ramp(time, run.starts[0]! - 0.3, 0.3))}>{run.amount}</text>}
      <Person x={queue ? mix(836, 786, ramp(time, at('line') + 0.2)) : 836} y={362} look={fair ? 4 : 1} time={time} facing={-1} mood={finished ? 1 : queue ? -0.7 : 0.3} arms={finished ? 'hold' : 'down'} />
      {queue && [0, 1].map((i) => <Person key={i} x={mix(1010, 856 + i * 64, ramp(time, at('line') + 0.4 + i * 0.6, 0.9))} y={360 - i * 3} look={[5, 2][i]!} time={time} facing={-1} mood={-0.7} scale={0.94 - i * 0.05} />).reverse()}
      <Bubble x={112} y={164} text={w.few} size={22} opacity={ramp(time, at('open') + 3) * show('open', 'drawer')} />
      <Bubble x={786} y={166} text={w.wait} size={22} opacity={ramp(time, at('line') + 1) * show('line', 'rule')} />
      <Plate x={112} y={44} size={fitSize('Greedy algorithm', 23, 180)} text="Greedy algorithm" opacity={show('name', 'fair') + show('recap')} />
      <Plate x={836} y={92} size={27} text={w.fair} fill="#5a4bb0" opacity={show('fair', 'table')} />

      <Board>
        {time < at('drawer') ? <Owed time={time} w={w} />
          : time < at('rule') ? <AllWays time={time} w={w} />
          : time < at('go') ? <Rule time={time} w={w} />
          : time < at('better') || time >= at('recap') ? <Chain run={run} time={time} w={w} />
          : <Both time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('rule'), at('name'), at('fair'), at('better'), at('table'), at('proof'), at('recap')]} />
    </>
  )
}

/** Where the coins for the guest are put down. */
function Tray() {
  return (
    <g>
      <path d={`M${TRAY.x + 60} ${TRAY.y + TRAY.height}V212M${TRAY.x + TRAY.width - 60} ${TRAY.y + TRAY.height}V212`} stroke={color.woodDark} strokeWidth={16} />
      <rect x={TRAY.x + 4} y={TRAY.y + 6} width={TRAY.width} height={TRAY.height} rx={14} fill="#0d231e" opacity={0.18} />
      <rect {...TRAY} rx={14} fill="#1d5a4a" />
      <rect x={TRAY.x + 9} y={TRAY.y + 9} width={TRAY.width - 18} height={TRAY.height - 18} rx={9} fill="#2f7a66" />
    </g>
  )
}

function Owed({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <Node x={180} y={453} width={230} height={86} size={38} text={w.back} fill={color.ink} ink={color.cheese} />
      <Arrow from={[312, 453]} to={[380, 453]} grow={ramp(time, at('open') + 1)} width={6} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} opacity={ramp(time, at('open') + 1.6 + i * 0.35)}>
          <circle cx={440 + i * 92} cy={453} r={36} fill="none" stroke={color.muted} strokeWidth={4} strokeDasharray="9 8" />
          <text x={440 + i * 92} y={465} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.inkSoft}>?</text>
        </g>
      ))}
    </g>
  )
}

/** One bar for each way. Its height is the number of coins. */
function AllWays({ time, w }: { time: number; w: Words }) {
  const line = time >= at('line')
  const shown = line ? WAYS.length : clamp((time - at('drawer') - 2) / 0.1, 0, WAYS.length)
  return (
    <g>
      <text x={30} y={432} fontSize={fitSize(fill(w.ways, { n: WAYS.length }), 34, 160)} fontWeight={750} fill={color.ink} opacity={line ? 1 : ramp(time, at('drawer') + 1.8)}>{fill(w.ways, { n: WAYS.length })}</text>
      <text x={30} y={484} fontSize={fitSize(w.coins, 25, 140)} fontWeight={650} fill={color.inkSoft}>{w.coins} ▸</text>
      {WAYS.map((way, i) => (
        <g key={i} opacity={clamp(shown - i)}>
          {way.map((coin, k) => <rect key={k} x={206 + i * 23.6} y={515 - (k + 1) * 7.2} width={19} height={6} rx={1.5} fill={coin === 10 ? '#b9770b' : coin === 5 ? '#f2b632' : coin === 2 ? '#5d7378' : '#a9bcc0'} />)}
        </g>
      ))}
      {line && [0, 1, 2, 3, 4].map((i) => <GuestHead key={i} x={236 + i * 62} y={402} look={i + 1} r={24} opacity={ramp(time, at('line') + 0.8 + i * 0.4)} />)}
    </g>
  )
}

/** The rule: from large to small, the first coin that is not larger than what is left. */
function Rule({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <text x={30} y={424} fontSize={fitSize(w.left, 27, 110)} fontWeight={650} fill={color.inkSoft}>{w.left}</text>
      <text x={30} y={490} fontSize={64} fontWeight={750} fill={color.ink}>{AMOUNT}</text>
      {COINS.map((coin, i) => {
        const x = 250 + i * 150
        const chosen = i === 0 && time > at('rule') + 2.8
        return (
          <g key={coin} opacity={ramp(time, at('rule') + 0.6 + i * 0.4)}>
            {chosen && <rect x={x - 60} y={384} width={120} height={138} rx={12} fill="#d6ebe0" stroke={color.leaf} strokeWidth={5} />}
            <ValueCoin x={x} y={434} value={coin} r={36} />
            <text x={x} y={508} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('rule') + 2.4)}>{coin} {'<'} {AMOUNT}</text>
          </g>
        )
      })}
      <Node x={860} y={453} width={140} height={60} size={30} text={w.fits} fill={color.leaf} ink="#fff" opacity={ramp(time, at('rule') + 3)} />
    </g>
  )
}

/** 18 → 8 → 3 → 1 → 0, with the coin that is taken over each arrow. */
function Chain({ run, time, w }: { run: Run; time: number; w: Words }) {
  const step = run === FAIR ? 200 : 158
  const x = (i: number) => 170 + i * step
  const done = run.starts.filter((start) => start + 0.6 <= time).length
  const end = done === run.steps.length
  const named = run === AGAIN
  return (
    <g>
      <text x={24} y={497} fontSize={fitSize(w.left, 26, 90)} fontWeight={650} fill={color.inkSoft}>{w.left}</text>
      <Node x={x(0)} y={488} width={74} height={56} size={36} text={`${run.amount}`} fill={color.ink} ink="#fff" />
      {run.steps.map(({ coin, left }, i) => {
        const seen = ramp(time, run.starts[i]! + 0.25, 0.4)
        return (
          <g key={i} opacity={seen}>
            <Arrow from={[x(i) + 44, 488]} to={[x(i + 1) - 44, 488]} width={5} />
            <ValueCoin x={(x(i) + x(i + 1)) / 2} y={430} value={coin} r={Math.max(25, coinRadius(coin))} />
            <Node x={x(i + 1)} y={488} width={74} height={56} size={36} text={`${left}`} fill={left === 0 ? color.leaf : '#fff'} ink={left === 0 ? '#fff' : color.ink} stroke={left === 0 ? 'none' : color.ink} />
          </g>
        )
      })}
      {named
        ? <Node x={868} y={408} width={170} height={42} size={23} text={w.never} fill={color.sauce} ink="#fff" opacity={ramp(time, at('name') + 4.2)} />
        : end && <Node x={868} y={408} width={160} height={48} size={27} text={`${run.steps.length} ${w.coins}`} fill={run === FAIR ? '#d9930d' : color.leaf} ink="#fff" opacity={ramp(time, run.starts.at(-1)! + 0.7)} />}
    </g>
  )
}

/** The same 6, by the rule and in the best way. */
function Both({ time, w }: { time: number; w: Words }) {
  const rows = [{ name: w.greedy, coins: FAIR_GIVEN.map((step) => step.coin) }, { name: w.best, coins: FAIR_BEST }]
  return (
    <g>
      {rows.map(({ name, coins }, row) => (
        <g key={name}>
          <text x={36} y={424 + row * 78} fontSize={fitSize(name, 30, 160)} fontWeight={700} fill={color.ink}>{name}</text>
          {coins.map((coin, i) => {
            const seen = row === 0 ? ramp(time, at('better') + 0.2 + i * 0.2) : ramp(time, BETTER.starts[i]! + 0.4)
            return (
              <g key={i} opacity={seen}>
                <ValueCoin x={250 + i * 116} y={414 + row * 78} value={coin} r={32} />
                <text x={308 + i * 116} y={427 + row * 78} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>{i < coins.length - 1 ? '+' : '='}</text>
              </g>
            )
          })}
          <g opacity={row === 0 ? ramp(time, at('better') + 0.9) : ramp(time, BETTER.starts.at(-1)! + 0.8)}>
            <text x={366 + (coins.length - 1) * 116} y={428 + row * 78} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.ink}>{FAIR_AMOUNT}</text>
            <Node x={770} y={414 + row * 78} width={170} height={54} size={30} text={`${coins.length} ${w.coins}`} fill={row ? color.leaf : '#d9930d'} ink="#fff" />
            {row === 1 && <Mark x={888} y={414 + 78} ok r={23} />}
          </g>
        </g>
      ))}
    </g>
  )
}

const hourX = (hour: number) => 262 + (hour - 12) * 66

/** The bookings of one table. The one that ends first is taken, then the next one that still fits. */
function Bookings({ time, w }: { time: number; w: Words }) {
  const taken = EARLY.map((booking, i) => ({ booking, start: at('table') + 2.6 + i * 0.8 }))
  return (
    <>
      <PlainWall tint="#cfe0c4" />
      <rect x={206} y={22} width={736} height={336} rx={5} fill="#0d231e" opacity={0.2} />
      <rect x={202} y={16} width={736} height={336} rx={5} fill="#fffdf6" />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <path d={`M${hourX(12 + i)} 30V312`} stroke="#dfe6df" strokeWidth={3} />
          <text x={hourX(12 + i)} y={341} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{12 + i}</text>
        </g>
      ))}
      {BOOKINGS.map((booking, i) => {
        const y = 34 + i * 40
        const mine = taken.find((one) => one.booking === booking)
        const on = mine && time >= mine.start
        const blocked = !on && taken.some((one) => time >= one.start + 0.2 && booking.from < one.booking.to && booking.to > one.booking.from)
        const width = (booking.to - booking.from) * 66 - 6
        return (
          <g key={booking.name} opacity={ramp(time, at('table') + 0.2 + i * 0.2, 0.3)}>
            <rect x={hourX(booking.from) + 3} y={y} width={width} height={32} rx={6} fill={on ? color.leaf : blocked ? '#e4eae7' : '#a9c8f2'} />
            <text x={hourX(booking.from) + 24} y={y + 24} fontSize={24} fontWeight={750} textAnchor="middle" fill={on ? '#fff' : blocked ? color.muted : color.ink}>{booking.name}</text>
            {on && <Mark x={hourX(booking.to) - 22} y={y + 16} ok r={12} />}
            {blocked && <path d={`M${hourX(booking.from) + 44} ${y + 16}H${hourX(booking.to) - 14}`} stroke={color.muted} strokeWidth={4} strokeLinecap="round" />}
          </g>
        )
      })}
      <Person x={98} y={362} look={WAITER} time={time} mood={0.8} arms="point" />
      <Plate x={98} y={44} size={30} text="Greedy" />
      <Board>
        {[{ name: w.earliest, list: EARLY, from: at('table') + 2.6, tone: color.leaf }, { name: w.longest, list: LONG, from: at('table') + 4.4, tone: '#8d9a96' }].map(({ name, list, from, tone }, row) => (
          <g key={name} opacity={ramp(time, row === 0 ? at('table') + 1.8 : from)}>
            <text x={30} y={426 + row * 74} fontSize={fitSize(name, 27, 210)} fontWeight={650} fill={color.ink}>{name}</text>
            {list.map((booking, i) => <Node key={booking.name} x={300 + i * 86} y={416 + row * 74} width={72} height={52} size={32} text={booking.name} fill={tone} ink="#fff" opacity={ramp(time, from + i * (row === 0 ? 0.8 : 0.25))} />)}
            <text x={930} y={427 + row * 74} fontSize={fitSize(`${list.length} ${w.bookings}`, 31, 270)} fontWeight={750} textAnchor="end" fill={row === 0 ? color.leaf : color.inkSoft} opacity={ramp(time, row === 0 ? from + list.length * 0.8 - 0.3 : from + 0.6)}>{list.length} {w.bookings}</text>
          </g>
        ))}
      </Board>
      <Cut time={time} at={[at('table'), at('proof')]} />
    </>
  )
}

/** Two drawers: one where the rule is right for every amount, and one where it is not. */
function Proof({ time, w }: { time: number; w: Words }) {
  const seen = (d: number) => ramp(time, at('proof') + d)
  return (
    <>
      <PlainWall tint="#f6e2ae" />
      <Person x={480} y={362} look={WAITER} time={time} mood={0.3} />
      {[{ x: 40, coins: COINS, ok: true, name: w.shop, from: 1.2 }, { x: 580, coins: FAIR_COINS, ok: false, name: w.fair, from: 2.6 }].map(({ x, coins, ok, name, from }) => (
        <g key={x}>
          <path d={`M${x + 30} 268V362M${x + 310} 268V362`} stroke={color.woodDark} strokeWidth={14} />
          <CoinDrawer x={x} y={140} width={340} height={130} places={coins.length} />
          {coins.map((coin, i) => <ValueCoin key={coin} x={x + 9 + (320 / coins.length) * (i + 0.5)} y={204} value={coin} r={Math.min(32, coinRadius(coin) * 1.05)} />)}
          <Plate x={x + 170} y={100} size={26} text={name} />
          <Mark x={x + 170} y={312} ok={ok} r={28} opacity={seen(from)} />
        </g>
      ))}
      <Board>
        {[{ coins: COINS, x: 40 }, { coins: FAIR_COINS, x: 520 }].map(({ coins, x }, side) => (
          <g key={x}>
            {Array.from({ length: 30 }, (_, i) => {
              const right = greedy(i + 1, coins).length === FEWEST[side]![i]
              return (
                <g key={i} opacity={ramp(time, at('proof') + 1 + side * 1.4 + i * 0.04, 0.3)}>
                  <rect x={x + (i % 10) * 40} y={386 + Math.floor(i / 10) * 32} width={35} height={28} rx={5} fill={right ? '#d6ebe0' : color.sauce} />
                  <text x={x + 17.5 + (i % 10) * 40} y={407 + Math.floor(i / 10) * 32} fontSize={20} fontWeight={700} textAnchor="middle" fill={right ? color.ink : '#fff'}>{i + 1}</text>
                </g>
              )
            })}
          </g>
        ))}
        <text x={480} y={518} fontSize={fitSize(`${w.other}: ${w.proof}`, 29, 500)} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={seen(4.6)}>{w.other}: {w.proof}</text>
      </Board>
      <Cut time={time} at={[at('proof'), at('recap')]} />
    </>
  )
}

/** The fewest coins for 1 to 30, by looking at every way. */
const FEWEST = [COINS, FAIR_COINS].map((coins) => {
  const best = [0]
  for (let amount = 1; amount <= 30; amount++) best.push(1 + Math.min(...coins.filter((coin) => coin <= amount).map((coin) => best[amount - coin]!)))
  return best.slice(1)
})
