import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { PaneFrame } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

/** Guests from 12 to 13, from 13 to 14, and so on. */
const GUESTS = [2, 5, 3, 4, 7, 8, 5, 3, 1]
const FIRST_HOUR = 12
const SIZE = 3
/** English clocks count to twelve twice. */
const hourText = (hour: number, lang: Lang) => (lang === 'en' ? `${((hour - 1) % 12) + 1} pm` : `${hour}`)

/** One place of the frame. The sum comes from the sum before, with one number in and one out. */
interface Place { start: number; sum: number; best: number; bestAt: number; comes?: number; goes?: number }

function slide(numbers: readonly number[], size: number): Place[] {
  let sum = 0
  for (let i = 0; i < size; i++) sum += numbers[i]!
  const places: Place[] = [{ start: 0, sum, best: sum, bestAt: 0 }]
  for (let i = size; i < numbers.length; i++) {
    const [comes, goes] = [numbers[i]!, numbers[i - size]!]
    sum += comes - goes
    const before = places.at(-1)!
    const start = i - size + 1
    places.push({ start, sum, comes, goes, best: Math.max(before.best, sum), bestAt: sum > before.best ? start : before.bestAt })
  }
  return places
}
const PLACES = slide(GUESTS, SIZE)
const BEST = PLACES.at(-1)!

/** 140 days with quiet and busy times. Always the same ones. */
const DAYS = Array.from({ length: 140 }, (_, i) => Math.round(34 + 16 * Math.sin(i / 17) + 12 * Math.sin(i * 0.9) + ((i * 7919) % 23) - 8))
const LONG = 100
/** 28 days for the line on the screen, and the average of the last 7. */
const MONTH = DAYS.slice(20, 48)
const WEEK = 7
const AVERAGES = slide(MONTH, WEEK).map((place) => place.sum / WEEK)

/** When the frame starts to move to each place. */
const STARTS = PLACES.map((_, i) => (i === 0 ? at('frame') + 0.8 : i === 1 ? at('slide') + 0.5 : at('best') + 0.4 + (i - 2) * 0.75))
const REPLAY = PLACES.map((_, i) => at('name') + (i === 0 ? 0 : 0.2 + i * 0.7))
const UNDO = [PLACES.length - 2, PLACES.length - 1]

const COLUMN = 80
const columnX = (i: number) => 250 + i * COLUMN
const PAPER = { x: 200, y: 18, width: 742, height: 334 }

function frameAt(time: number, starts: readonly number[]) {
  const k = starts.findLastIndex((start) => start <= time)
  const go = k <= 0 ? 1 : ramp(time, starts[k]!, 0.5)
  return { k, place: PLACES[Math.max(0, k)]!, at: Math.max(0, k - 1 + go), go }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const long = time >= at('big') && time < at('real')
  const screen = time >= at('real') && time < at('undo')
  const undo = time >= at('undo') && time < at('recap')
  const recap = time >= at('recap')
  const starts = time < at('name') ? STARTS : recap ? PLACES.map((_, i) => at('recap') + (i === 0 ? 0 : 0.1 + i * 0.6)) : REPLAY
  const f = frameAt(time, starts)
  const hop = Math.floor(clamp((time - at('open') - 1.6) / 0.6, 0, PLACES.length - 1))
  const window = again(time)
  const start = time < at('list') ? hop : time < at('frame') ? window : undo ? UNDO[0]! + ramp(time, at('undo') + 1.2) : f.at

  return (
    <>
      <PlainWall tint="#cfd6f2" />
      <Person x={98} y={362} look={WAITER} time={time} mood={time >= at('again') && time < at('frame') ? -0.6 : 0.8} arms={time < at('list') ? 'down' : 'point'} />
      <Bubble x={98} y={164} text={w.which} size={22} opacity={show('open', 'list')} />
      <Plate x={99} y={44} size={21} text="Sliding window" opacity={show('name', 'big') + show('recap')} />
      {screen ? <Screen time={time} w={w} /> : long ? <Days time={time} /> : (
        <g>
          <Paper />
          {GUESTS.map((count, i) => (
            <g key={i}>
              <text x={columnX(i)} y={335} fontSize={lang === 'en' ? 22 : 26} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{hourText(FIRST_HOUR + i, lang)}</text>
              {Array.from({ length: count }, (_, g) => (
                <GuestHead key={g} x={columnX(i) + (count === 1 ? 0 : g % 2 === 0 ? -17 : 17)} y={285 - Math.floor(g / 2) * 36} r={15.5} look={(i * 3 + g) % 7} opacity={time < at('list') ? 0 : ramp(time, at('list') + 0.4 + i * 0.45 + g * 0.05, 0.25)} />
              ))}
            </g>
          ))}
          <path d={`M${PAPER.x + 12} 307H${PAPER.x + PAPER.width - 12}`} stroke={color.muted} strokeWidth={4} strokeLinecap="round" />
          <path d="M206 100H936" stroke="#8aa0a4" strokeWidth={9} strokeLinecap="round" opacity={time >= at('frame') ? ramp(time, at('frame'), 0.4) : 0} />
          {time < at('frame')
            ? !(time >= at('list') && time < at('again')) && <rect x={columnX(start) - 40} y={112} width={COLUMN * SIZE - 2} height={236} rx={9} fill={color.cheese} fillOpacity={0.25} stroke={color.sauce} strokeWidth={5} strokeDasharray="14 10" opacity={ramp(time, at('open') + 1.4)} />
            : <PaneFrame x={columnX(start) - 40} y={mix(-260, 106, time < at('name') ? ramp(time, at('frame') + 0.2, 0.9) : 1)} width={COLUMN * SIZE - 2} height={244} panes={SIZE} />}
          {time >= at('best') + 1 && time < at('name') && f.place.best === BEST.best && f.k > BEST.bestAt && <Best lang={lang} />}
        </g>
      )}

      <Board>
        {time < at('list') ? <Helper time={time} hop={hop} lang={lang} />
          : time < at('again') ? <Counts time={time} w={w} lang={lang} />
          : time < at('frame') ? <AddAll time={time} w={w} window={window} />
          : time < at('name') ? <Slide w={w} f={f} time={time} />
          : time < at('big') ? <List f={f} w={w} />
          : time < at('real') ? <Steps time={time} w={w} />
          : time < at('undo') ? <Average time={time} w={w} lang={lang} />
          : time < at('recap') ? <Largest time={time} w={w} />
          : <InOut w={w} f={f} />}
      </Board>
      <Cut time={time} at={[at('frame'), at('name'), at('big'), at('real'), at('undo'), at('recap')]} />
    </>
  )
}

/** A big sheet of paper on the wall. */
function Paper() {
  return (
    <g>
      <rect x={PAPER.x + 4} y={PAPER.y + 6} width={PAPER.width} height={PAPER.height} rx={5} fill="#0d231e" opacity={0.2} />
      <rect {...PAPER} rx={5} fill="#fffdf6" />
      {[PAPER.x + 20, PAPER.x + PAPER.width - 20].map((x) => <circle key={x} cx={x} cy={PAPER.y + 16} r={8} fill={color.sauce} />)}
    </g>
  )
}

/** The best three hours stay marked. */
function Best({ lang }: { lang: Lang }) {
  const x = columnX(BEST.bestAt) - 40
  const width = COLUMN * SIZE - 2
  const from = FIRST_HOUR + BEST.bestAt
  const hours = `${lang === 'en' ? ((from - 1) % 12) + 1 : from}–${hourText(from + SIZE, lang)}`
  return (
    <g>
      <path d={`M${x} 92V78H${x + width}V92`} stroke={color.leaf} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" fill="none" />
      <Node x={x + width / 2} y={56} width={236} height={42} size={26} text={`${hours}: ${BEST.best}`} fill={color.leaf} ink="#fff" />
    </g>
  )
}

/** Three hours in a row, on the clock. */
function Helper({ time, hop, lang }: { time: number; hop: number; lang: Lang }) {
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const hour = FIRST_HOUR + hop + i
        const x = 300 + i * 180
        const turn = ((hour % 12) / 12) * 360
        return (
          <g key={i} opacity={ramp(time, at('open') + 0.4 + i * 0.4)}>
            <circle cx={x} cy={440} r={46} fill="#fff" stroke={color.ink} strokeWidth={5} />
            {[0, 90, 180, 270].map((a) => <path key={a} d="M0-37V-30" transform={`translate(${x} 440) rotate(${a})`} stroke={color.ink} strokeWidth={4} />)}
            <path d="M0 0V-20" transform={`translate(${x} 440) rotate(${turn})`} stroke={color.sauce} strokeWidth={6} strokeLinecap="round" />
            <path d="M0 0V-30" transform={`translate(${x} 440)`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
            <text x={x} y={522} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.ink}>{lang === 'en' ? ((hour - 1) % 12) + 1 : hour}–{hourText(hour + 1, lang)}</text>
            {i < 2 && <text x={x + 90} y={453} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.inkSoft}>+</text>}
          </g>
        )
      })}
    </g>
  )
}

function Counts({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      <text x={28} y={420} fontSize={fitSize(w.hour, 26, 165)} fontWeight={650} fill={color.inkSoft}>{w.hour}</text>
      <text x={28} y={490} fontSize={fitSize(w.guests, 26, 165)} fontWeight={650} fill={color.ink}>{w.guests}</text>
      {GUESTS.map((count, i) => (
        <g key={i}>
          <text x={columnX(i)} y={420} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{hourText(FIRST_HOUR + i, lang)}</text>
          <Node x={columnX(i)} y={480} width={70} height={62} size={38} text={`${count}`} fill="#fff" stroke={color.muted} opacity={ramp(time, at('list') + 0.6 + i * 0.45, 0.3)} />
        </g>
      ))}
    </g>
  )
}

const again = (time: number) => (time < at('again') ? 0 : Math.floor(clamp((time - at('again') - 0.3) / 1.4, 0, 2)))

/** The first three sums under each other. Yellow numbers have been added before. */
function AddAll({ time, w, window }: { time: number; w: Words; window: number }) {
  return (
    <g>
      {[0, 1, 2].map((row) => {
        const y = 404 + row * 52
        if (row > window) return null
        return (
          <g key={row} opacity={ramp(time, at('again') + 0.3 + row * 1.4, 0.3)}>
            {[0, 1, 2].map((i) => {
              const before = row > 0 && i < SIZE - 1
              return (
                <g key={i}>
                  <Node x={columnX(row + i)} y={y} width={56} height={44} size={30} text={`${GUESTS[row + i]}`} fill={before ? color.cheese : '#fff'} stroke={before ? '#d9930d' : color.muted} />
                  <text x={columnX(row + i) + COLUMN / 2} y={y + 10} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.ink}>{i < 2 ? '+' : '='}</text>
                </g>
              )
            })}
            <text x={columnX(row + 3)} y={y + 12} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink}>{PLACES[row]!.sum}</text>
          </g>
        )
      })}
      <g opacity={ramp(time, at('again') + 4)}>
        <rect x={716} y={482} width={36} height={36} rx={6} fill={color.cheese} stroke="#d9930d" strokeWidth={3} />
        <text x={764} y={509} fontSize={fitSize(w.again, 26, 180)} fontWeight={650} fill={color.ink}>{w.again}</text>
      </g>
    </g>
  )
}

/** old sum + in - out = new sum, and the best one so far. */
function Slide({ w, f, time }: { w: Words; f: ReturnType<typeof frameAt>; time: number }) {
  const { place, k } = f
  if (k < 0) return null
  const before = PLACES[k - 1]
  const told = k === 0 ? 1 : ramp(f.go, 0.8, 0.2)
  const step = (d: number) => (k === 0 ? ramp(time, at('frame') + 3 + d * 0.5, 0.3) : 1)
  return (
    <g>
      {k === 0 ? GUESTS.slice(0, SIZE).map((n, i) => (
        <g key={i}>
          <Node x={110 + i * 130} y={453} width={84} height={76} size={44} text="" fill="#fff" stroke={color.muted} dashed />
          <Node x={110 + i * 130} y={453} width={84} height={76} size={44} text={`${n}`} fill="#fff" stroke={color.muted} opacity={step(i)} />
          <text x={175 + i * 130} y={468} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{i < 2 ? '+' : '='}</text>
        </g>
      )) : (
        <g>
          <Node x={110} y={446} width={96} height={76} size={44} text={`${before!.sum}`} fill="#fff" stroke={color.muted} />
          <Node x={244} y={446} width={110} height={76} size={44} text={`+${place.comes}`} fill="#d6ebe0" stroke={color.leaf} />
          <Node x={378} y={446} width={110} height={76} size={44} text={`−${place.goes}`} fill="#fbe3df" stroke={color.sauce} />
          <text x={244} y={516} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.leaf}>{w.comes}</text>
          <text x={378} y={516} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.sauce}>{w.goes}</text>
          <text x={468} y={461} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
        </g>
      )}
      <Node x={k === 0 ? 512 : 546} y={k === 0 ? 453 : 446} width={104} height={76} size={46} text={`${place.sum}`} fill={color.ink} ink="#fff" opacity={k === 0 ? step(3) : told} />
      {k > 0 && (
        <g>
          <text x={730} y={516} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.leaf}>{w.best}</text>
          <Node x={730} y={446} width={110} height={76} size={46} text={`${told < 1 ? before!.best : place.best}`} fill={color.leaf} ink="#fff" />
          <Mark x={816} y={446} ok r={20} opacity={told === 1 && place.bestAt === k ? 1 : 0} />
        </g>
      )}
    </g>
  )
}

/** The same thing over a plain list. */
function List({ f, w }: { f: ReturnType<typeof frameAt>; w: Words }) {
  const x = (i: number) => 160 + i * 80
  return (
    <g>
      {GUESTS.map((n, i) => {
        const inside = i >= f.at - 0.5 && i <= f.at + SIZE - 0.5
        return <Node key={i} x={x(i)} y={430} width={68} height={60} size={36} text={`${n}`} fill={inside ? '#fff3cf' : color.track} ink={inside ? color.ink : color.inkSoft} />
      })}
      <rect x={x(f.at) - 40} y={390} width={80 * SIZE} height={80} rx={10} fill="none" stroke="#d9930d" strokeWidth={7} />
      <Node x={x(f.at + 1)} y={504} width={170} height={42} size={27} text={`${w.sum}: ${f.place.sum}`} fill={color.ink} ink="#fff" />
    </g>
  )
}

/** 140 days in a row, and a frame of 100 of them. */
function Days({ time }: { time: number }) {
  const step = 5.1
  const at0 = Math.floor(clamp((time - at('big') - 1) / 0.13, 0, DAYS.length - LONG))
  const x = PAPER.x + 14 + at0 * step
  return (
    <g>
      <Paper />
      {DAYS.map((n, i) => <rect key={i} x={PAPER.x + 14 + i * step} y={330 - n * 2.9} width={3.6} height={n * 2.9} fill={i === at0 + LONG - 1 ? color.leaf : i === at0 - 1 ? color.sauce : i >= at0 && i < at0 + LONG ? color.counter : color.muted} />)}
      <PaneFrame x={x - 6} y={58} width={LONG * step + 10} height={286} panes={1} />
    </g>
  )
}

/** What one step costs: 100 numbers, or only two. */
function Steps({ time, w }: { time: number; w: Words }) {
  const all = Math.round(ramp(time, at('big') + 2.4, 1.2) * LONG)
  return (
    <g>
      <text x={28} y={422} fontSize={fitSize(w.all, 26, 190)} fontWeight={650} fill={color.ink}>{w.all}</text>
      {Array.from({ length: LONG }, (_, i) => <rect key={i} x={226 + (i % 25) * 20} y={386 + Math.floor(i / 25) * 17} width={16} height={12} rx={3} fill={i < all ? color.sauce : color.track} />)}
      <text x={924} y={434} fontSize={fitSize(`${LONG} ${w.numbers}`, 32, 150)} fontWeight={750} textAnchor="end" fill={color.sauce} opacity={ramp(time, at('big') + 3)}>{LONG} {w.numbers}</text>
      <text x={28} y={506} fontSize={fitSize(w.slide, 26, 190)} fontWeight={650} fill={color.ink}>{w.slide}</text>
      <g opacity={ramp(time, at('big') + 4.4)}>
        <Node x={262} y={497} width={54} height={46} size={34} text="+" fill="#d6ebe0" stroke={color.leaf} />
        <Node x={330} y={497} width={54} height={46} size={34} text="−" fill="#fbe3df" stroke={color.sauce} />
        <text x={924} y={508} fontSize={fitSize(`2 ${w.numbers}`, 32, 150)} fontWeight={750} textAnchor="end" fill={color.leaf}>2 {w.numbers}</text>
      </g>
    </g>
  )
}

/** The last day that the line on the screen has reached. */
const lineDay = (time: number) => Math.floor(clamp(WEEK - 1 + (time - at('real') - 1) / 0.2, WEEK - 1, MONTH.length - 1))

function Screen({ time, w }: { time: number; w: Words }) {
  const x = (i: number) => 26 + i * 21.8
  const y = (n: number) => 204 - n * 2.35
  const day = lineDay(time)
  const path = (points: readonly (readonly [number, number])[]) => points.map(([px, py], i) => `${i ? 'L' : 'M'}${px} ${py}`).join('')
  return (
    <g>
      <Bench x={200} width={742} />
      <Monitor x={571} y={262} width={640} height={214}>
        <path d="M20 206H626" stroke={color.muted} strokeWidth={3} />
        <rect x={x(day - WEEK + 1) - 11} y={6} width={21.8 * WEEK} height={200} rx={6} fill={color.cheese} fillOpacity={0.35} stroke="#d9930d" strokeWidth={4} />
        <path d={path(MONTH.map((n, i) => [x(i), y(n)] as const))} stroke={color.muted} strokeWidth={4} strokeLinejoin="round" fill="none" />
        {MONTH.map((n, i) => <circle key={i} cx={x(i)} cy={y(n)} r={4} fill={color.inkSoft} />)}
        <path d={path(AVERAGES.slice(0, day - WEEK + 2).map((n, i) => [x(i + WEEK - 1), y(n)] as const))} stroke={color.sauce} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <circle cx={x(day)} cy={y(AVERAGES[day - WEEK + 1]!)} r={8} fill={color.sauce} />
      </Monitor>
      <Plate x={571} y={318} size={24} text={w.average} fill={color.sauce} />
    </g>
  )
}

/** The numbers inside the frame on the screen, and their average. */
function Average({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const day = lineDay(time)
  const days = MONTH.slice(day - WEEK + 1, day + 1)
  const average = AVERAGES[day - WEEK + 1]!
  return (
    <g>
      {days.map((n, i) => (
        <g key={i}>
          <rect x={36 + i * 78} y={500 - n * 1.6} width={64} height={n * 1.6} rx={4} fill="#c9d7d2" />
          <text x={68 + i * 78} y={526} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{n}</text>
        </g>
      ))}
      <path d={`M30 ${500 - average * 1.6}H580`} stroke={color.sauce} strokeWidth={6} strokeLinecap="round" />
      <text x={760} y={414} fontSize={fitSize(`${w.sum} ÷ ${WEEK}`, 30, 300)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.sum} ÷ {WEEK}</text>
      <Node x={760} y={472} width={190} height={76} size={46} text={formatNumber(Math.round(average * 10) / 10, lang)} fill={color.sauce} ink="#fff" />
    </g>
  )
}

/** The 8 goes out. The sum only needs that one number. For the largest one, all that are left are looked at. */
function Largest({ time, w }: { time: number; w: Words }) {
  const [old, next] = [PLACES[UNDO[0]!]!, PLACES[UNDO[1]!]!]
  const gone = time >= at('undo') + 1.5
  const inside = GUESTS.slice(next.start, next.start + SIZE)
  const before = GUESTS.slice(old.start, old.start + SIZE)
  const seen = (d: number) => ramp(time, at('undo') + d, 0.4)
  const lookAt = Math.floor((time - at('undo') - 4) / 0.5)
  return (
    <g>
      <text x={28} y={424} fontSize={fitSize(w.sum, 28, 160)} fontWeight={650} fill={color.ink}>{w.sum}</text>
      <Node x={250} y={415} width={90} height={56} size={36} text={`${old.sum}`} fill="#fff" stroke={color.muted} />
      <Node x={356} y={415} width={90} height={56} size={36} text={`+${next.comes}`} fill="#d6ebe0" stroke={color.leaf} opacity={seen(1.6)} />
      <Node x={462} y={415} width={90} height={56} size={36} text={`−${next.goes}`} fill="#fbe3df" stroke={color.sauce} opacity={seen(1.6)} />
      <text x={536} y={428} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(2.1)}>=</text>
      <Node x={610} y={415} width={90} height={56} size={38} text={`${next.sum}`} fill={color.leaf} ink="#fff" opacity={seen(2.1)} />
      <Mark x={694} y={415} ok r={21} opacity={seen(2.4)} />
      <text x={28} y={502} fontSize={fitSize(w.largest, 28, 160)} fontWeight={650} fill={color.ink}>{w.largest}</text>
      <Node x={250} y={493} width={90} height={56} size={36} text={`${Math.max(...before)}`} fill="#fff" stroke={color.muted} />
      {gone && <path d="M216 512L284 474" stroke={color.sauce} strokeWidth={6} strokeLinecap="round" />}
      <Arrow from={[312, 493]} to={[344, 493]} opacity={seen(3.4)} />
      {inside.map((n, i) => <Node key={i} x={394 + i * 72} y={493} width={62} height={56} size={34} text={`${n}`} fill={lookAt === i ? color.cheese : '#fff'} stroke={lookAt >= i ? '#d9930d' : color.muted} opacity={seen(3.4)} />)}
      <Arrow from={[586, 493]} to={[618, 493]} opacity={seen(5.5)} />
      <Node x={672} y={493} width={80} height={56} size={38} text={`${Math.max(...inside)}`} fill="#d9930d" ink="#fff" opacity={seen(5.5)} />
      <text x={730} y={502} fontSize={fitSize(w.search, 27, 200)} fontWeight={650} fill="#a56b05" opacity={seen(3.6)}>{w.search}</text>
    </g>
  )
}

/** What comes in on the right, and what goes out on the left. */
function InOut({ w, f }: { w: Words; f: ReturnType<typeof frameAt> }) {
  const { place } = f
  return (
    <g>
      <Node x={480} y={453} width={210} height={92} size={54} text={`${place.sum}`} fill="#fff3cf" stroke="#d9930d" />
      <Arrow from={[330, 453]} to={[240, 453]} stroke={color.sauce} width={8} />
      <Node x={156} y={453} width={104} height={76} size={44} text={`−${place.goes ?? 0}`} fill="#fbe3df" stroke={color.sauce} opacity={place.goes === undefined ? 0 : 1} />
      <text x={286} y={500} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.sauce}>{w.goes}</text>
      <Arrow from={[720, 453]} to={[630, 453]} stroke={color.leaf} width={8} />
      <Node x={804} y={453} width={104} height={76} size={44} text={`+${place.comes ?? 0}`} fill="#d6ebe0" stroke={color.leaf} opacity={place.comes === undefined ? 0 : 1} />
      <text x={674} y={500} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.leaf}>{w.comes}</text>
    </g>
  )
}
