import { fill } from '../../../engine/language'
import { clamp, during, follow, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { CheeseWork, Sign } from '../../../shop/IosParts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import { Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const WALL = 312
/** When the guests knock on the glass. The first two are answered at once, the next two are not. */
const KNOCKS = [
  at('open') + 1.6, at('open') + 4.4, at('freeze') + 0.6, at('freeze') + 2.6,
  at('split') + 1.8, at('split') + 4.2, at('back') + 0.8, at('back') + 3.6,
  at('name') + 1.6, at('name') + 3.6, at('name') + 5.4, at('away') + 1.2, at('away') + 3.4, at('return') + 0.5, at('recap') + 1.2, at('recap') + 3,
]
const LANE = { x: 206, width: 724 }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const alone = time < at('split')
  const away = alone ? ramp(time, at('heavy') + 0.8, 1.8) : 0
  const frozen = alone ? ramp(time, at('freeze') + 0.3, 1) : 0
  const knock = Math.max(0, ...KNOCKS.map((start) => 1 - Math.abs(time - start) / 0.4))
  const answers = away === 0 && KNOCKS.some((start) => time >= start + 0.3 && time < start + 1.2)
  const sold = KNOCKS.filter((start) => time >= start + 0.9 && (start < at('heavy') || (start >= at('split') && start < at('back')))).length

  const grated = alone ? 0.25 * ramp(time, at('heavy') + 3, at('split') - at('heavy') - 3) : follow([[at('split') + 0.5, 0.1], [at('back') + 0.8, 1]], time)
  const again = time >= at('away') && time < at('recap')
  const second = clamp((time - at('away')) / (at('return') + 1 - at('away')))
  const cheese = again ? second : grated
  const working = !alone && cheese < 1 && cheese > 0
  const signed = !alone && time >= at('sign') + 1.6
  const told = show('back', 'sign') * ramp(time, at('back') + 1.6)
  const waiterX = mix(408, 700, away)

  return (
    <>
      <clipPath id="outside"><rect width={WALL} height={346} /></clipPath>
      <g clipPath="url(#outside)"><Street /></g>
      <PlainWall x={WALL} width={960 - WALL} />
      <PlainWall x={592} width={368} tint="#ffe3b0" />
      <rect y={346} width={WALL} height={22} fill="#b9c5c2" />
      <path d="M90 346L76 368M230 346L216 368" stroke="#94a5a1" strokeWidth={2} />

      {/* The wall with the glass, seen from the side. */}
      <rect x={WALL - 12} width={24} height={118} fill="url(#brick)" />
      <rect x={WALL - 12} y={262} width={24} height={84} fill="url(#brick)" />
      <rect x={WALL - 22} y={254} width={44} height={12} rx={4} fill="url(#marble)" />
      <rect x={WALL - 6} y={118} width={12} height={136} fill="#bfe3ec" stroke={color.counterDark} strokeWidth={2.5} />
      <path d={`M${WALL - 2} 126V246`} stroke="#fff" strokeWidth={3} />
      {frozen > 0 && (
        <g opacity={frozen}>
          <rect x={WALL - 15} y={116} width={30} height={140} rx={8} fill="#e9f8fc" stroke="#7fc0d4" strokeWidth={4} />
          {[140, 185, 230].map((y) => <path key={y} d={`M${WALL} ${y - 14}V${y + 14}M${WALL - 12} ${y - 7}L${WALL + 12} ${y + 7}M${WALL + 12} ${y - 7}L${WALL - 12} ${y + 7}`} stroke="#4d9db6" strokeWidth={3.5} strokeLinecap="round" />)}
        </g>
      )}
      {knock > 0 && <path d={`M${WALL - 26} 236Q${WALL - 38} 250 ${WALL - 26} 266M${WALL - 38} 228Q${WALL - 56} 250 ${WALL - 38} 274`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" fill="none" opacity={knock} />}
      <path d="M592 0V96Q592 112 606 112H620V0Z" fill={color.woodDark} />

      <path d="M96 0V24M240 0V24" stroke={color.ink} strokeWidth={4} />
      <Sign x={168} y={22} width={228} text={signed ? w.extra : fill(w.slices, { n: Math.max(1, 8 - sold) })} fill={signed ? color.sauce : color.ink} ink={signed ? '#fff' : color.cheese} />
      <Person x={92} y={362} look={4} time={time} mood={frozen > 0.5 ? -0.8 : 0.7} />
      <Person x={216} y={362} look={0} time={time} mood={frozen > 0.5 ? -0.8 : 0.7} arms={knock > 0 ? 'point' : 'down'} />

      {away < 0.02 && !alone && <Cook x={mix(700, 676, told)} time={time} pose={working ? 'making' : 'standing'} look={told > 0.3 ? -1 : 0} mood={0.8} />}
      {away > 0 && <Person x={waiterX} y={away > 0.95 ? 330 : 362} look={WAITER} time={time} walking={away < 1} facing={1} mood={-0.2} arms={away === 1 ? 'hold' : 'down'} />}
      <Bench x={632} width={308} />
      <CheeseWork x={858} y={COUNTER_Y - 6} time={time} done={cheese} busy={away === 1 || working} />
      {away === 0 && <Person x={waiterX} y={362} look={WAITER} time={time} facing={told > 0.5 && !answers ? 1 : -1} mood={0.9} arms={answers ? 'point' : !alone && Math.abs(time - at('sign') - 1.6) < 0.9 ? 'wave' : 'down'} />}

      <Bubble x={96} y={180} shift={38} size={24} text={w.hello} opacity={frozen * ramp(time, at('freeze') + 1)} />
      <Bubble x={676} y={86} shift={66} size={24} text={w.ready} opacity={told} />
      <Plate x={452} y={56} size={30} text="Main thread" opacity={show('name', 'fast') + show('recap')} />
      <Plate x={778} y={56} size={26} text="Background thread" fill="#8a5a00" opacity={show('away', 'fast') + show('recap')} />

      <Board>
        {alone && <Lanes time={time} from={at('open')} to={at('split')} rows={[w.knocks, w.waiter]} heavy={[at('heavy') + 0.8, at('split')]} heavyRow={1} text={w.cheese} />}
        {!alone && time < at('name') && <Lanes time={time} from={at('split')} to={at('name')} rows={[w.knocks, w.waiter, w.cook]} heavy={[at('split') + 0.5, at('back') + 0.8]} heavyRow={2} text={w.cheese} back={[at('back') + 1.6, at('sign') + 0.8, at('sign') + 2.4]} backText={w.extra} />}
        {time >= at('name') && (time < at('fast') || time >= at('recap')) && (
          <Lanes time={time >= at('recap') ? at('fast') : time} from={at('name')} to={at('fast')} rows={[w.tap, w.main, w.background]} heavy={[at('away') + 0.2, at('return') + 1]} heavyRow={2} text={w.heavy} back={[at('return') + 1, at('return') + 2.4, at('return') + 3.4]} backText={w.show} />
        )}
        <g opacity={show('fast', 'recap')}>
          <Slides time={time} y={424} text={w.smooth} stop={false} />
          <Slides time={time} y={494} text={w.stop} stop />
        </g>
      </Board>
      <Cut time={time} at={[at('split')]} />
    </>
  )
}

/** Who does what, from left to right in time. A knock is a dot, an answer is a small block below it. */
function Lanes({ time, from, to, rows, heavy, heavyRow, text, back, backText = '' }: {
  time: number; from: number; to: number; rows: string[]
  heavy: readonly [number, number]; heavyRow: number; text: string
  /** When the result is handed over, and the block in which it is shown. */
  back?: readonly [number, number, number]; backText?: string
}) {
  const x = (t: number) => LANE.x + (clamp(t, from, to) - from) / (to - from) * LANE.width
  const height = rows.length === 3 ? 42 : 48
  const y = (row: number) => (rows.length === 3 ? 384 + row * 49 : 398 + row * 64)
  const block = (start: number, end: number, row: number, tone: string, word?: string, ink = '#fff') => {
    const right = x(Math.min(end, time))
    const left = x(start)
    if (time <= start || right <= left) return null
    return (
      <g key={start}>
        <rect x={left} y={y(row)} width={right - left} height={height} rx={6} fill={tone} />
        {word && time >= Math.min(end, start + (end - start) * 0.6) && <text x={(left + right) / 2} y={y(row) + height / 2 + 8} fontSize={fitSize(word, 24, right - left - 10)} fontWeight={700} textAnchor="middle" fill={ink}>{word}</text>}
      </g>
    )
  }
  const knocks = KNOCKS.filter((start) => start >= from && start < to)
  const blocked = (start: number) => heavyRow === 1 && start > heavy[0]
  return (
    <g>
      {rows.map((row, i) => (
        <g key={row}>
          <text x={28} y={y(i) + height / 2 + 8} fontSize={fitSize(row, 25, 166)} fontWeight={650} fill={color.ink}>{row}</text>
          {i > 0 && <Track x={LANE.x} y={y(i)} width={LANE.width} height={height} />}
        </g>
      ))}
      {block(heavy[0], heavy[1], heavyRow, heavyRow === 1 ? color.sauce : '#d9930d', text)}
      {knocks.map((start) => time >= start && (
        <g key={start}>
          <circle cx={x(start)} cy={y(0) + height / 2} r={11} fill={color.ink} />
          {!blocked(start) && block(start + 0.15, start + 0.95, 1, color.leaf)}
          <Mark x={x(start) + 26} y={y(0) + height / 2} r={13} ok={!blocked(start)} opacity={ramp(time, start + (blocked(start) ? 0.8 : 0.5), 0.3)} />
        </g>
      ))}
      {back && block(back[1], back[2], 1, color.counter)}
      {back && <text x={x(back[2]) + 10} y={y(1) + height / 2 + 8} fontSize={fitSize(backText, 24, 926 - x(back[2]) - 10)} fontWeight={700} fill={color.ink} opacity={ramp(time, back[2], 0.4)}>{backText}</text>}
      {back && <Arrow from={[x(back[0]) + 6, y(2) + 10]} to={[x(back[1]) + 4, y(1) + height + 1]} width={5} grow={ramp(time, back[0], back[1] - back[0])} />}
      {time < (back?.[2] ?? to) && <path d={`M${x(time)} ${y(0) - 4}V${y(rows.length - 1) + height + 4}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />}
    </g>
  )
}

/** A pizza that slides over the screen. In the second row it hangs for a moment and then jumps. */
function Slides({ time, y, text, stop }: { time: number; y: number; text: string; stop: boolean }) {
  const way = ((time - at('fast')) % 2.6) / 2.6
  const held = stop && way > 0.4 && way < 0.62
  const place = held ? 0.4 : way
  const x = 300 + place * 590
  return (
    <g>
      <RowLabel x={28} y={y + 9}>{text}</RowLabel>
      <Track x={270} y={y - 24} width={650} height={48} />
      {Array.from({ length: 14 }, (_, i) => {
        const dot = i / 13
        const missing = stop && dot > 0.42 && dot < 0.62
        return <circle key={i} cx={300 + dot * 590} cy={y} r={missing ? 8 : 5} fill={missing ? 'none' : color.muted} stroke={missing ? color.sauce : 'none'} strokeWidth={3} />
      })}
      <Pizza x={x} y={y - 2} size={27} order={0} baked={0.9} />
      <Mark x={910} y={y - 22} r={16} ok={!stop} opacity={ramp(time, at('fast') + 2.4)} />
    </g>
  )
}
