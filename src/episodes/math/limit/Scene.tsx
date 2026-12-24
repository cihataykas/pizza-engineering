import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Scooter } from '../../../shop/AlgorithmParts'
import { Board, RowLabel } from '../../../shop/Board'
import { Cloth, Curve, decimals, FlatPlate, Fraction, PizzaPart, Term, WallSheet } from '../../../shop/ChanceParts'
import { chartX, chartY, type ChartArea } from '../../../shop/Charts'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import { Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

/** What has been eaten after n guests: 1 − 1/2ⁿ. */
const eaten = (n: number) => 1 - 1 / 2 ** n
const TONES = [color.sauce, '#d9930d', color.leaf, '#4b6cb0', '#8a5aa8', '#2f8f94']
const tone = (i: number) => TONES[i % TONES.length]!

const PIZZA = { x: 212, y: 205, r: 126 }
const PLATES = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 488 + (i % 3) * 172, y: 104 + Math.floor(i / 3) * 178, r: 66 }))
/** When each guest takes a piece. */
const BITES = [at('again') + 0.5, at('again') + 2.2, at('again') + 3.7, at('ask') + 0.4, at('ask') + 1.3, at('ask') + 2.2]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  return (
    <>
      {time < at('close') ? <TableTop time={time} w={w} />
        : time < at('name') ? <Almost time={time} w={w} lang={lang} n={Math.min(10, 3 + Math.floor(clamp((time - at('close') - 0.4) / 0.42, 0, 7)))} />
        : time < at('use1') ? <Steps time={time} w={w} />
        : time < at('use2') ? <BigO time={time} w={w} lang={lang} />
        : time < at('use3') ? <Root time={time} lang={lang} w={w} />
        : time < at('past') ? <Speed time={time} w={w} />
        : time < at('recap') ? <Towers time={time} w={w} />
        : <Almost time={time} w={w} lang={lang} plate n={Math.min(10, 1 + Math.floor(clamp((time - at('recap') - 0.2) / 0.42, 0, 9)))} />}
      <Board>
        {time < at('close') ? <Bar time={time} w={w} />
          : time < at('name') ? <Missing time={time} w={w} lang={lang} />
          : time < at('write') ? <Chain time={time} lang={lang} />
          : time < at('use1') ? <Formula time={time} w={w} />
          : time < at('use2') ? <Share time={time} w={w} lang={lang} />
          : time < at('use3') ? <Guesses time={time} w={w} lang={lang} />
          : time < at('past') ? <Shorter time={time} w={w} lang={lang} />
          : time < at('recap') ? <Passes time={time} w={w} lang={lang} />
          : <Homing time={time} />}
      </Board>
      <Cut time={time} at={[at('close'), at('name'), at('use1'), at('use2'), at('use3'), at('past'), at('recap')]} />
    </>
  )
}

/** The pizza, and what every guest has taken from it. All parts are exact. */
function TableTop({ time, w }: { time: number; w: Words }) {
  const taken = BITES.filter((bite) => time >= bite).length
  const summing = time >= at('sum')
  const lit = summing ? Math.floor((time - at('sum') - 0.3) / 1.7) : -1
  return (
    <g>
      <Cloth />
      <FlatPlate {...PIZZA} r={PIZZA.r + 18} />
      <PizzaPart {...PIZZA} from={eaten(taken)} />
      {time < BITES[0]! && <path d={`M${PIZZA.x} ${PIZZA.y - PIZZA.r - 12}V${PIZZA.y + PIZZA.r + 12}`} stroke={color.ink} strokeWidth={5} strokeDasharray="13 11" strokeLinecap="round" opacity={ramp(time, at('open') + 1.6)} />}
      <g opacity={during(script, time, 'open', 'again') * ramp(time, at('open') + 2.2)}>
        {[-1, 1].map((side) => (
          <g key={side}>
            <circle cx={PIZZA.x + side * 58} cy={PIZZA.y} r={42} fill={color.ink} />
            <Fraction x={PIZZA.x + side * 58} y={PIZZA.y} top="1" bottom="2" size={32} fill="#fff" />
          </g>
        ))}
      </g>
      {PLATES.map((plate, i) => {
        const go = ramp(time, BITES[i]!, 0.9)
        const size = mix(PIZZA.r, 58, go)
        // The piece turns so that it lies in the middle of its plate.
        const middle = (eaten(i) + eaten(i + 1)) / 2
        const far = mix(0, i === 0 ? 26 : 34, go)
        const x = mix(PIZZA.x, plate.x - Math.sin(middle * Math.PI * 2) * far, go)
        const y = mix(PIZZA.y, plate.y + Math.cos(middle * Math.PI * 2) * far, go)
        return (
          <g key={i} opacity={lit >= 0 && lit < 3 && lit !== i ? 0.45 : 1}>
            <FlatPlate {...plate} />
            <GuestHead x={plate.x - 62} y={plate.y - 54} look={i} r={24} />
            {go > 0 && <PizzaPart x={x} y={y} r={size} from={eaten(i)} to={eaten(i + 1)} />}
            <Fraction x={plate.x + 86} y={plate.y + 34} top="1" bottom={`${2 ** (i + 1)}`} size={28} opacity={ramp(time, BITES[i]! + 0.7, 0.4)} />
          </g>
        )
      })}
      <Plate x={PIZZA.x} y={32} size={26} text={w.rule} fill={color.sauce} opacity={during(script, time, 'open', 'again')} />
      <Plate x={PIZZA.x} y={32} size={25} text={w.where} opacity={during(script, time, 'ask', 'sum') * ramp(time, at('ask') + 2.6)} />
    </g>
  )
}

const LANE = { x: 150, width: 690, y: 392, height: 46 }
const laneX = (part: number) => LANE.x + part * LANE.width

/** One whole pizza as a bar. Every piece that was eaten fills its real part of it. */
function Bar({ time, w }: { time: number; w: Words }) {
  const summing = time >= at('sum')
  const starts = summing ? [0, 1, 2].map((i) => at('sum') + 0.4 + i * 1.7) : BITES.map((bite) => bite + 0.5)
  const step = starts.filter((start) => time >= start).length
  return (
    <g>
      <RowLabel y={424}>{w.eaten}</RowLabel>
      <rect x={LANE.x} y={LANE.y} width={LANE.width} height={LANE.height} fill={color.track} />
      {starts.map((start, i) => {
        const grown = ramp(time, start, 0.5)
        return grown > 0 && (
          <g key={i}>
            <rect x={laneX(eaten(i))} y={LANE.y} width={Math.max(1, (LANE.width / 2 ** (i + 1)) * grown - 2)} height={LANE.height} fill={tone(i)} />
            {i < 4 && <text x={laneX((eaten(i) + eaten(i + 1)) / 2)} y={LANE.y + 32} fontSize={i === 3 ? 20 : 25} fontWeight={700} textAnchor="middle" fill="#fff" opacity={grown}>1/{2 ** (i + 1)}</text>}
          </g>
        )
      })}
      <path d={`M${laneX(1)} ${LANE.y - 10}V${LANE.y + LANE.height + 10}`} stroke={color.ink} strokeWidth={4} strokeDasharray="8 7" strokeLinecap="round" />
      <text x={laneX(1) + 12} y={424} fontSize={fitSize(w.whole, 24, 94)} fontWeight={700} fill={color.ink}>{w.whole}</text>
      {summing && [1, 2, 3].map((n) => (
        <g key={n} opacity={ramp(time, starts[n - 1]! + 0.3, 0.4)}>
          <path d={`M${laneX(eaten(n))} ${LANE.y + LANE.height + 4}v14`} stroke={tone(n - 1)} strokeWidth={4} strokeLinecap="round" />
          <Fraction x={laneX(eaten(n))} y={492} top={`${2 ** n - 1}`} bottom={`${2 ** n}`} size={27} fill={step === n ? color.ink : color.inkSoft} />
        </g>
      ))}
      {!summing && step === 0 && [1, 2, 3, 4].map((n) => <text key={n} x={laneX(eaten(n))} y={492} fontSize={30} fontWeight={700} textAnchor="middle" fill={color.muted}>?</text>)}
    </g>
  )
}

/** All eaten pieces back together. What is missing is so thin that we need a lens. */
function Almost({ time, w, lang, n, plate = false }: { time: number; w: Words; lang: Lang; n: number; plate?: boolean }) {
  const big = { x: 300, y: 186, r: 148 }
  // The lens gets stronger with every guest, and there is always a gap.
  const zoom = Math.max(1, 2 ** (n - 4))
  const gap = (2 * Math.PI * big.r) / 2 ** n
  const lens = { x: 720, y: 190, r: 128 }
  const wide = Math.min(lens.r * 2, gap * zoom)
  return (
    <g>
      <Cloth />
      <FlatPlate {...big} r={big.r + 18} />
      {Array.from({ length: n }, (_, i) => <PizzaPart key={i} {...big} from={eaten(i)} to={eaten(i + 1)} edge={i < 7} />)}
      <circle cx={big.x - 4} cy={big.y - big.r + 4} r={15} fill="none" stroke={color.ink} strokeWidth={4} />
      <path d={`M${big.x + 12} ${big.y - big.r - 2}L${lens.x - 60} ${lens.y - 116}M${big.x + 8} ${big.y - big.r + 14}L${lens.x - 84} ${lens.y + 98}`} stroke={color.ink} strokeWidth={3} strokeDasharray="8 8" opacity={0.55} />
      <circle cx={lens.x + 3} cy={lens.y + 5} r={lens.r + 8} fill="#0d231e" opacity={0.2} />
      <clipPath id="limit-lens"><circle cx={lens.x} cy={lens.y} r={lens.r} /></clipPath>
      <g clipPath="url(#limit-lens)">
        <rect x={lens.x - lens.r} y={lens.y - lens.r} width={lens.r * 2} height={lens.r * 2} fill="#fbfdfc" />
        {/* The crust left and right of the gap. */}
        {[-1, 1].map((side) => (
          <g key={side}>
            <rect x={side < 0 ? lens.x - 200 : lens.x + wide / 2} y={lens.y - 70} width={200 - (side < 0 ? wide / 2 : 0)} height={260} fill="#c9853a" />
            <rect x={side < 0 ? lens.x - 200 : lens.x + wide / 2} y={lens.y + 22} width={200 - (side < 0 ? wide / 2 : 0)} height={200} fill="#e2a656" />
          </g>
        ))}
      </g>
      <circle cx={lens.x} cy={lens.y} r={lens.r + 4} fill="none" stroke={color.ink} strokeWidth={9} />
      <Fraction x={lens.x} y={lens.y + 40} top="1" bottom={formatNumber(2 ** n, lang)} size={40} opacity={wide > 90 ? 1 : 0} />
      {wide <= 90 && (
        <g>
          <rect x={lens.x + 32} y={lens.y - 8} width={92} height={94} rx={10} fill="#fffdf6" opacity={0.94} />
          <Fraction x={lens.x + 78} y={lens.y + 38} top="1" bottom={formatNumber(2 ** n, lang)} size={28} />
        </g>
      )}
      <Plate x={lens.x + 118} y={40} size={24} text={`× ${zoom}`} />
      <Plate x={92} y={44} size={24} text={`${w.guests}: ${n}`} fill={color.counter} />
      <Plate x={538} y={338} size={30} text="Limit" opacity={plate ? ramp(time, at('recap') + 0.3) : 0} />
    </g>
  )
}

function Missing({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const n = Math.min(10, 3 + Math.floor(clamp((time - at('close') - 0.4) / 0.42, 0, 7)))
  const whole = 2 ** n
  return (
    <g>
      <RowLabel y={424}>{w.eaten}</RowLabel>
      <rect x={200} y={392} width={440} height={46} fill={color.track} />
      <rect x={200} y={392} width={440 * eaten(n)} height={46} fill={color.leaf} />
      <path d="M640 384V446" stroke={color.ink} strokeWidth={4} strokeDasharray="8 7" strokeLinecap="round" />
      <text x={672} y={426} fontSize={32} fontWeight={750} fill={color.leaf} direction="ltr">{formatNumber(whole - 1, lang)}/{formatNumber(whole, lang)}</text>
      <RowLabel y={498}>{w.missing}</RowLabel>
      <rect x={200} y={466} width={440} height={46} fill={color.track} />
      <rect x={200} y={466} width={Math.max(1, 440 / whole)} height={46} fill={color.sauce} />
      <text x={672} y={500} fontSize={32} fontWeight={750} fill={color.sauce} direction="ltr">1/{formatNumber(whole, lang)}</text>
    </g>
  )
}

const SHEET = { x: 212, y: 18, width: 724, height: 332 }
const STAIRS: ChartArea = { x: 282, y: 78, width: 500, height: 210, maxX: 8, maxY: 1 }

/** Every guest is one step up, and every step is half as high as the one before. */
function Steps({ time, w }: { time: number; w: Words }) {
  const shown = time < at('write') ? clamp((time - at('name') - 0.4) / 0.5, 0, 8) : 8
  const line = ramp(time, at('name') + 1.2, 0.8)
  const top = chartY(STAIRS, 1)
  return (
    <g>
      <PlainWall tint="#d6e6c8" />
      <Person x={104} y={362} look={WAITER} time={time} mood={0.9} arms="point" />
      <WallSheet {...SHEET} />
      <path d={`M${STAIRS.x} 60V${STAIRS.y + STAIRS.height}H${STAIRS.x + STAIRS.width + 20}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" fill="none" />
      {Array.from({ length: 8 }, (_, i) => {
        const grown = clamp(shown - i)
        const x = chartX(STAIRS, i) + 6
        return (
          <g key={i}>
            <rect x={x} y={chartY(STAIRS, eaten(i) + (grown / 2 ** (i + 1)))} width={51} height={(STAIRS.height / 2 ** (i + 1)) * grown} fill={tone(i)} />
            <rect x={x} y={chartY(STAIRS, eaten(i))} width={51} height={STAIRS.height * eaten(i)} fill="#f0d9a8" opacity={grown} />
            <text x={x + 25} y={STAIRS.y + STAIRS.height + 28} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{i + 1}</text>
          </g>
        )
      })}
      <text x={STAIRS.x + STAIRS.width + 16} y={STAIRS.y + STAIRS.height + 28} fontSize={fitSize(w.guests, 23, 118)} fontWeight={650} fill={color.inkSoft}>{w.guests}</text>
      <path d={`M${STAIRS.x} ${top}H${STAIRS.x + STAIRS.width * line + 20 * line}`} stroke={color.sauce} strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" />
      <text x={STAIRS.x - 16} y={top + 9} fontSize={27} fontWeight={750} textAnchor="end" fill={color.sauce}>1</text>
      <text x={STAIRS.x - 16} y={STAIRS.y + STAIRS.height + 6} fontSize={25} fontWeight={650} textAnchor="end" fill={color.inkSoft}>0</text>
      <Plate x={862} y={top} size={30} text="Limit" fill={color.sauce} opacity={line} />
    </g>
  )
}

/** The sums as numbers. */
function Chain({ time, lang }: { time: number; lang: Lang }) {
  return (
    <g>
      {[1, 2, 3, 4, 5].map((n) => (
        <g key={n} opacity={ramp(time, at('name') + 0.3 + n * 0.5, 0.4)}>
          <Fraction x={92 + (n - 1) * 148} y={414} top={`${2 ** n - 1}`} bottom={`${2 ** n}`} size={30} fill={tone(n - 1)} />
          <text x={92 + (n - 1) * 148} y={502} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.ink}>{decimals(eaten(n), Math.min(n, 3), lang)}</text>
          <Arrow from={[142 + (n - 1) * 148, 414]} to={[188 + (n - 1) * 148, 414]} stroke={color.muted} />
        </g>
      ))}
      <Node x={862} y={446} width={110} height={112} size={64} text="1" fill={color.sauce} ink="#fff" opacity={ramp(time, at('name') + 3.4)} />
    </g>
  )
}

function Formula({ time, w }: { time: number; w: Words }) {
  const show = (d: number) => ramp(time, at('write') + d, 0.5)
  return (
    <g direction="ltr">
      <Term x={184} y={436} size={56} text="lim" opacity={show(0.4)} />
      <text x={184} y={470} fontSize={27} fontWeight={700} textAnchor="middle" fill="#4b6cb0" opacity={show(1.4)}>n → ∞</text>
      <text x={184} y={510} fontSize={fitSize(w.guest, 22, 290)} fontWeight={650} textAnchor="middle" fill="#4b6cb0" opacity={show(1.4)}>{w.guest}</text>
      <g opacity={show(2.8)}>
        <text x={398} y={438} fontSize={56} fontWeight={750} textAnchor="middle" fill={color.leaf}>( 1 −</text>
        <Fraction x={500} y={420} top="1" bottom="" size={38} fill={color.leaf} />
        <text x={494} y={457} fontSize={38} fontWeight={700} textAnchor="middle" fill={color.leaf}>2</text>
        <text x={514} y={443} fontSize={26} fontWeight={750} textAnchor="middle" fill="#4b6cb0">n</text>
        <text x={552} y={438} fontSize={56} fontWeight={750} textAnchor="middle" fill={color.leaf}>)</text>
        <text x={468} y={510} fontSize={fitSize(w.sum, 22, 260)} fontWeight={650} textAnchor="middle" fill={color.leaf}>{w.sum}</text>
      </g>
      <Term x={654} y={438} size={56} text="=" opacity={show(4.4)} />
      <g opacity={show(4.6)}>
        <text x={776} y={440} fontSize={66} fontWeight={750} textAnchor="middle" fill={color.sauce}>1</text>
        <text x={776} y={510} fontSize={fitSize(w.limit, 22, 200)} fontWeight={650} textAnchor="middle" fill={color.sauce}>{w.limit}</text>
      </g>
    </g>
  )
}

/** For work of n² + 10n, the part of the extra 10n in the whole work. */
const extra = (n: number) => (10 * n) / (n * n + 10 * n)
const SIZES = [10, 100, 1000] as const

function BigO({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      <Bench x={150} width={790} />
      <Person x={76} y={362} look={5} time={time} mood={0.7} arms="point" />
      <Monitor x={545} y={262} width={620} height={206}>
        <text x={18} y={33} fontSize={24} fontWeight={700} fill={color.ink} direction="ltr">{w.work} = <tspan fill={color.counter}>n × n</tspan> + <tspan fill={color.sauce}>10 × n</tspan></text>
        {SIZES.map((n, i) => {
          const seen = ramp(time, at('use1') + 0.8 + i * 1.3, 0.6)
          const part = extra(n)
          return (
            <g key={n} opacity={seen}>
              <text x={18} y={78 + i * 50} fontSize={24} fontWeight={650} fill={color.ink} direction="ltr">n = {formatNumber(n, lang)}</text>
              <rect x={158} y={52 + i * 50} width={440 * (1 - part)} height={38} fill={color.counter} />
              <rect x={158 + 440 * (1 - part)} y={52 + i * 50} width={440 * part} height={38} fill={color.sauce} />
              {i === 0 && <text x={158 + 220 + 110} y={79} fontSize={fitSize(w.extra, 23, 200)} fontWeight={700} textAnchor="middle" fill="#fff">{w.extra}</text>}
            </g>
          )
        })}
      </Monitor>
      <Plate x={82} y={44} size={27} text="Big O" />
    </g>
  )
}

function Share({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      <text x={28} y={462} fontSize={fitSize(w.extra, 27, 130)} fontWeight={700} fill={color.sauce}>{w.extra}</text>
      {SIZES.map((n, i) => (
        <g key={n} opacity={ramp(time, at('use1') + 1.2 + i * 1.3, 0.4)}>
          <Node x={250 + i * 210} y={452} width={140} height={76} size={38} text={formatNumber(Math.round(extra(n) * 100), lang) + '%'} fill="#fbe3df" ink={color.sauce} />
          <Arrow from={[330 + i * 210, 452]} to={[380 + i * 210, 452]} stroke={color.muted} />
        </g>
      ))}
      <Node x={868} y={452} width={110} height={76} size={46} text="0" fill={color.leaf} ink="#fff" opacity={ramp(time, at('use1') + 4.8)} />
    </g>
  )
}

/** Newton's way: the next guess is the middle of the two sides of a sheet with area 2. */
const GUESSES = Array.from({ length: 3 }).reduce<number[]>((list) => [...list, (list.at(-1)! + 2 / list.at(-1)!) / 2], [1])
const guessTime = (i: number) => at('use2') + 0.4 + i * 1.3

function Root({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const unit = 92
  return (
    <g>
      <PlainWall tint="#e6dcf2" />
      <WallSheet x={30} y={18} width={900} height={312} />
      {GUESSES.map((guess, i) => {
        const [width, height] = [(2 / guess) * unit, guess * unit]
        const x = 150 + i * 216
        return (
          <g key={i} opacity={ramp(time, guessTime(i), 0.5)}>
            <rect x={x - width / 2} y={270 - height} width={width} height={height} fill={i === 3 ? color.leaf : '#8fc0e0'} stroke={color.ink} strokeWidth={3.5} />
            <text x={x} y={270 - height / 2 + 14} fontSize={40} fontWeight={750} textAnchor="middle" fill={i === 3 ? '#fff' : color.ink}>2</text>
            <text x={x - width / 2 - 10} y={270 - height / 2 + 8} fontSize={22} fontWeight={700} textAnchor="end" fill={color.sauce}>{formatNumber(Math.round(guess * 1000) / 1000, lang)}</text>
            <text x={x} y={300} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{formatNumber(Math.round((2 / guess) * 1000) / 1000, lang)}</text>
          </g>
        )
      })}
      <Plate x={800} y={52} size={28} text={w.stop} fill={color.leaf} opacity={ramp(time, guessTime(3) + 0.6)} />
    </g>
  )
}

function Guesses({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      <RowLabel y={418}>{w.guess}</RowLabel>
      {GUESSES.map((guess, i) => (
        <g key={i} opacity={ramp(time, guessTime(i) + 0.2, 0.4)}>
          <Node x={222 + i * 190} y={410} width={142} height={56} size={30} text={decimals(guess, i === 0 ? 0 : i === 1 ? 1 : 5, lang)} fill={i === 3 ? color.leaf : color.track} ink={i === 3 ? '#fff' : color.ink} />
          {i < 3 && <Arrow from={[298 + i * 190, 410]} to={[336 + i * 190, 410]} stroke={color.muted} />}
        </g>
      ))}
      <Mark x={898} y={410} r={23} ok opacity={ramp(time, guessTime(3) + 0.6)} />
      <text x={28} y={500} fontSize={44} fontWeight={750} fill={color.ink} direction="ltr">√2</text>
      <text x={130} y={498} fontSize={34} fontWeight={700} fill={color.leaf} direction="ltr">= {decimals(Math.SQRT2, 9, lang)}…</text>
      <text x={480} y={498} fontSize={fitSize(w.close, 27, 380)} fontWeight={650} fill={color.inkSoft} opacity={ramp(time, guessTime(3) + 0.6)}>{w.close}</text>
    </g>
  )
}

/** The scooter has gone t² metres after t seconds. This is its average speed from second 3 on. */
const pace = (seconds: number) => ((3 + seconds) ** 2 - 9) / seconds
const PIECES = [1, 0.1, 0.01] as const

function Speed({ time, w }: { time: number; w: Words }) {
  const step = Math.floor(clamp((time - at('use3') - 0.6) / 1.5, 0, 3))
  const reach = [330, 96, 34, 14][step]!
  return (
    <g>
      <Street />
      <rect x={330 - reach} y={334} width={reach} height={18} rx={4} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
      <Scooter x={330} y={352} time={time} size={1.25} moving />
      <Phone x={640} y={24} width={264} height={312} fill="#e8f0dc">
        <path d="M-10 250L90 190L150 110L280 60" stroke="#fff" strokeWidth={34} fill="none" strokeLinejoin="round" />
        <path d="M-10 250L90 190L150 110" stroke="#4b8fc4" strokeWidth={14} fill="none" strokeLinejoin="round" />
        <circle cx={150} cy={110} r={17} fill="#4b8fc4" stroke="#fff" strokeWidth={6} />
        <rect x={16} y={218} width={232} height={78} rx={12} fill={color.ink} />
        <text x={132} y={270} fontSize={42} fontWeight={750} textAnchor="middle" fill="#fff" direction="ltr">6 m/s</text>
      </Phone>
      <Plate x={545} y={50} size={23} text={w.speed} fill={color.counter} />
    </g>
  )
}

function Shorter({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      {[w.time, w.way, w.speed].map((name, i) => <text key={i} x={28} y={410 + i * 52} fontSize={fitSize(name, 25, 120)} fontWeight={650} fill={color.ink}>{name}</text>)}
      {PIECES.map((piece, i) => (
        <g key={piece} opacity={ramp(time, at('use3') + 0.6 + i * 1.5, 0.4)} direction="ltr" fontSize={27} fontWeight={650} textAnchor="middle" fill={color.ink}>
          <text x={240 + i * 190} y={410}>{formatNumber(piece, lang)} s</text>
          <text x={240 + i * 190} y={462}>{decimals(pace(piece) * piece, [0, 2, 4][i]!, lang)} m</text>
          <text x={240 + i * 190} y={516} fontSize={34} fontWeight={750} fill={color.leaf}>{formatNumber(Math.round(pace(piece) * 100) / 100, lang)}</text>
          {i < 3 && <Arrow from={[290 + i * 190, 504]} to={[376 + i * 190, 504]} stroke={color.muted} />}
        </g>
      ))}
      <Node x={852} y={500} width={140} height={62} size={38} text="6 m/s" fill={color.leaf} ink="#fff" opacity={ramp(time, at('use3') + 4.8)} />
      <text x={852} y={446} fontSize={fitSize(w.now, 25, 150)} fontWeight={650} textAnchor="middle" fill={color.leaf} opacity={ramp(time, at('use3') + 4.8)}>{w.now}</text>
    </g>
  )
}

/** 1 + 1/2 + 1/3 + …: the sum after n pieces, and the first n that passes a number. */
const SUMS = Array.from({ length: 90 }).reduce<number[]>((list, _, i) => [...list, (list.at(-1) ?? 0) + 1 / (i + 1)], [])
function passing(goal: number) {
  let sum = 0
  let n = 0
  while (sum <= goal) sum += 1 / ++n
  return n
}
const GOALS = [3, 5, 10] as const
const PASSED = GOALS.map(passing)

/** Two towers of pizza boxes. In one, every box is half as thick. In the other: 1, 1/2, 1/3, 1/4. */
function Towers({ time, w }: { time: number; w: Words }) {
  const unit = 63
  const foot = 346
  const count = Math.floor(mix(1, 90, ease(clamp((time - at('past') - 0.4) / 5.4)) ** 2))
  const halves = Math.min(count, 12)
  return (
    <g>
      <PlainWall tint="#ffe3b0" />
      {[1, 2, 3, 4, 5].map((n) => (
        <g key={n}>
          <path d={`M170 ${foot - n * unit}H900`} stroke={color.ink} strokeOpacity={n === 2 ? 0 : 0.22} strokeWidth={3} />
          <text x={150} y={foot - n * unit + 9} fontSize={25} fontWeight={700} textAnchor="end" fill={color.ink}>{n}</text>
        </g>
      ))}
      <path d={`M170 ${foot - 2 * unit}H900`} stroke={color.sauce} strokeWidth={4} strokeDasharray="13 10" />
      {Array.from({ length: halves }, (_, i) => (
        <rect key={i} x={250} y={foot - (2 - 1 / 2 ** i) * unit} width={150} height={unit / 2 ** i} fill={i % 2 ? '#e9c48d' : '#d6a566'} stroke={color.woodDark} strokeWidth={i < 4 ? 2 : 0} />
      ))}
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={560} y={foot - SUMS[i]! * unit} width={150} height={unit / (i + 1)} fill={i % 2 ? '#e9c48d' : '#d6a566'} stroke={color.woodDark} strokeWidth={i < 9 ? 2 : 0} />
      ))}
      <Plate x={325} y={182} size={23} text={w.hasLimit} fill={color.leaf} opacity={ramp(time, at('past') + 2.4)} />
      <Plate x={828} y={90} size={23} text={w.noLimit} fill={color.sauce} opacity={ramp(time, at('past') + 5)} />
    </g>
  )
}

function Passes({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      <text x={28} y={414} fontSize={28} fontWeight={700} fill={color.ink} direction="ltr">1 + 1/2 + 1/3 + 1/4 + 1/5 + …</text>
      {GOALS.map((goal, i) => (
        <g key={goal} transform={`translate(${172 + i * 308} 480)`} opacity={ramp(time, at('past') + 1.2 + i * 1.7, 0.5)}>
          <rect x={-144} y={-40} width={288} height={82} rx={9} fill="#fbe3df" />
          <text y={-7} fontSize={fitSize(fill(w.passes, { n: goal }), 27, 270)} fontWeight={750} textAnchor="middle" fill={color.sauce}>{fill(w.passes, { n: goal })}</text>
          <text y={28} fontSize={fitSize(w.after, 24, 270)} fontWeight={650} textAnchor="middle" fill={color.ink}>{fill(w.after, { n: formatNumber(PASSED[i]!, lang) })}</text>
        </g>
      ))}
    </g>
  )
}

const LINE: ChartArea = { x: 90, y: 400, width: 780, height: 60, maxX: 1, maxY: 1 }

/** The sums on a line of numbers. They come closer and closer to 1. */
function Homing({ time }: { time: number }) {
  const shown = clamp((time - at('recap') - 0.2) / 0.42, 0, 9)
  return (
    <g>
      <Curve area={LINE} f={() => 0} from={0} to={1} stroke={color.ink} width={5} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const x = chartX(LINE, eaten(i + 1))
        const [a, b] = [chartX(LINE, eaten(i)), x]
        const seen = i <= shown ? 1 : 0
        return seen > 0 && (
          <g key={i}>
            <path d={`M${a} 460Q${(a + b) / 2} ${460 - Math.max(8, (b - a) * 0.28)} ${b} 460`} stroke={tone(i)} strokeWidth={5} fill="none" />
            <circle cx={x} cy={460} r={Math.max(3, 9 - i)} fill={tone(i)} />
            {i < 4 && <Fraction x={x} y={500} top={`${2 ** (i + 1) - 1}`} bottom={`${2 ** (i + 1)}`} size={i === 3 ? 20 : 25} fill={tone(i)} />}
          </g>
        )
      })}
      <text x={90} y={506} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.ink}>0</text>
      <path d="M870 398V476" stroke={color.sauce} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
      <text x={870} y={518} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.sauce}>1</text>
    </g>
  )
}
