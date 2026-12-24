import { useId } from 'react'
import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { PriceTag } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { BLUE, GOLD, nice, Pixels, pizzaColour, RoundPizza, trace, Word, type Point } from '../../../shop/GeometryParts'
import { Arrow, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

/** Everything is measured in centimetres. */
const area = (diameter: number) => Math.PI * (diameter / 2) ** 2
const around = (diameter: number) => Math.PI * diameter
const [SMALL, BIG] = [20, 30]
const PRICE = 90

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('twice') ? <Offer {...part} />
        : time < at('name') || time >= at('recap') ? <Twice {...part} />
        : time < at('circle') ? <Squares {...part} />
        : time < at('use1') ? <Circle {...part} />
        : time < at('use2') ? <Photos {...part} />
        : time < at('use3') ? <Screens {...part} />
        : time < at('crust') ? <Printer {...part} />
        : <Crusts {...part} />}
      <Plate x={176} y={52} size={29} text="Area & scaling" opacity={show('name', 'circle') + show('recap')} />
      <Board>
        {time < at('squares') ? <Widths {...part} />
          : time < at('twice') ? <Areas {...part} />
          : time < at('name') || time >= at('recap') ? <Double {...part} />
          : time < at('circle') ? <Table {...part} />
          : time < at('use1') ? <Pi {...part} />
          : time < at('use2') ? <PhotoSums {...part} />
          : time < at('use3') ? <ScreenSums {...part} />
          : time < at('crust') ? <Plastic {...part} />
          : <CrustSums {...part} />}
      </Board>
      <Cut time={time} at={[at('twice'), at('name'), at('circle'), at('use1'), at('use2'), at('use3'), at('crust'), at('recap')]} />
    </>
  )
}

function Wood() {
  return (
    <g>
      <rect width={960} height={368} fill="#b98a5a" />
      <path d={[0, 1, 2, 3, 4, 5].map((i) => `M0 ${i * 74 - 2}H960M${(i * 337) % 900 + 40} ${i * 74}v74`).join('')} stroke="#94683c" strokeWidth={4} />
      <path d="M60 32Q240 20 420 34M520 118Q700 104 900 122M100 190Q300 204 460 186M580 262Q760 250 930 268M40 330Q220 342 380 326" stroke="#a37548" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  )
}

/** A measure above or below something: how wide it is. */
function Measure({ x, y, width, text, opacity = 1 }: { x: number; y: number; width: number; text: string; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <path d={`M${x - width / 2} ${y - 11}V${y + 11}M${x + width / 2} ${y - 11}V${y + 11}M${x - width / 2} ${y}H${x + width / 2}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <Node x={x} y={y} text={text} size={26} height={38} fill={color.ink} ink="#fff" />
    </g>
  )
}

/** A field of squares, cut off at the edge of the pizza. `amount` lays them from the top. */
function Covered({ x, y, r, step, amount }: { x: number; y: number; r: number; step: number; amount: number }) {
  const id = useId()
  if (amount <= 0) return null
  const count = Math.round(r / step)
  const lines = Array.from({ length: count * 2 + 1 }, (_, i) => (i - count) * step)
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}><circle r={r} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={-r} y={-r} width={r * 2} height={r * 2 * amount} fill="#fff" opacity={0.42} />
        <path d={lines.map((n) => `M${n} ${-r}V${-r + r * 2 * amount}${n <= -r + r * 2 * amount ? `M${-r} ${n}H${r}` : ''}`).join('')} stroke={color.ink} strokeOpacity={0.65} strokeWidth={1.4} />
      </g>
      <circle r={r} fill="none" stroke={color.ink} strokeWidth={3} />
    </g>
  )
}

const CM = 8.4
const PLACES = [{ x: 210, d: BIG }, { x: 590, d: SMALL }, { x: 790, d: SMALL }] as const
const covered = (time: number) => clamp((time - at('squares') - 2) / 3)

function Offer({ time }: Part) {
  const amount = covered(time)
  const win = ramp(time, at('result') + 3)
  return (
    <>
      <Wood />
      {win > 0 && <circle cx={PLACES[0].x} cy={196} r={(BIG / 2) * CM + 16} fill={color.cheese} opacity={win} />}
      {PLACES.map(({ x, d }, i) => (
        <g key={x} opacity={i ? ramp(time, at('open') + 1.4 + i * 0.4) : 1}>
          <circle cx={x + 3} cy={201} r={(d / 2) * CM + 4} fill="#0d231e" opacity={0.25} />
          <RoundPizza x={x} y={196} r={(d / 2) * CM} order={i ? 1 : 0} />
          <Covered x={x} y={196} r={(d / 2) * CM} step={CM} amount={amount} />
          <Measure x={x} y={i ? 82 : 38} width={d * CM} text={`${d} cm`} />
        </g>
      ))}
      <PriceTag x={PLACES[0].x + 158} y={326} text={`${PRICE}`} width={74} fill={color.sauce} ink="#fff" />
      <PriceTag x={690} y={326} text={`${PRICE}`} width={74} fill={color.sauce} ink="#fff" opacity={ramp(time, at('open') + 2.4)} />
      <path d="M520 296V306H860V296" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ramp(time, at('open') + 2.4)} />
      <Mark x={PLACES[0].x + 116} y={92} ok r={27} opacity={win} />
    </>
  )
}

/** Looking at the width only: a trap. */
function Widths({ time, w }: Part) {
  const unit = 13
  const guess = time >= at('guess')
  const seen = (d: number) => ramp(time, at('guess') + d)
  return (
    <g>
      <Word x={28} y={426} text={w.one} size={27} room={150} />
      <Word x={28} y={504} text={w.two} size={27} room={150} />
      <rect x={196} y={394} width={BIG * unit} height={48} rx={6} fill={color.sauce} opacity={ramp(time, at('open') + 0.5)} />
      <text x={196 + (BIG * unit) / 2} y={428} fontSize={30} fontWeight={750} textAnchor="middle" fill="#fff">{BIG} cm</text>
      {[0, 1].map((i) => (
        <g key={i} opacity={ramp(time, at('open') + 1.8 + i * 0.4)}>
          <rect x={196 + i * SMALL * unit} y={472} width={SMALL * unit - 4} height={48} rx={6} fill={color.leaf} />
          <text x={196 + (i + 0.5) * SMALL * unit} y={506} fontSize={30} fontWeight={750} textAnchor="middle" fill="#fff">{SMALL} cm</text>
        </g>
      ))}
      {guess ? (
        <g>
          <text x={730} y={508} fontSize={36} fontWeight={750} fill={color.leaf} opacity={seen(1.4)}>= {SMALL * 2} cm</text>
          <Word x={730} y={432} text={w.more} size={34} room={200} weight={750} opacity={seen(3)} />
        </g>
      ) : <text x={790} y={482} fontSize={80} fontWeight={750} textAnchor="middle" fill={GOLD} opacity={ramp(time, at('open') + 3)}>?</text>}
    </g>
  )
}

function Areas({ time, w, lang }: Part) {
  const amount = covered(time)
  // The covered part of a circle, from the top down.
  const part = (() => { const h = 1 - 2 * amount; return amount >= 1 ? 1 : (Math.acos(h) - h * Math.sqrt(1 - h * h)) / Math.PI })()
  const unit = 520 / area(BIG)
  const both = time >= at('result') ? ramp(time, at('result') + 0.6, 0.8) : 0
  const count = (d: number) => formatNumber(Math.round(area(d) * part), lang)
  return (
    <g>
      <Word x={28} y={426} text={w.one} size={27} room={150} />
      <Word x={28} y={504} text={w.two} size={27} room={150} />
      <rect x={196} y={394} width={area(BIG) * unit * part} height={48} rx={6} fill={color.sauce} />
      <rect x={196} y={472} width={area(SMALL) * unit * part} height={48} rx={6} fill={color.leaf} />
      <rect x={196 + area(SMALL) * unit + mix(70, 4, both)} y={472} width={area(SMALL) * unit * part * (time < at('result') ? 0.82 : 1) - 4} height={48} rx={6} fill={color.leaf} opacity={time < at('result') ? 0 : 1} />
      {time < at('result')
        ? <text x={214 + area(SMALL) * unit * part} y={508} fontSize={34} fontWeight={750} fill={color.leaf}>{count(SMALL)}  + {count(SMALL)}</text>
        : <text x={744} y={508} fontSize={42} fontWeight={750} fill={color.leaf}>{formatNumber(Math.round(area(SMALL) * 2), lang)}</text>}
      <text x={time < at('result') ? 214 + area(BIG) * unit * part : 744} y={431} fontSize={42} fontWeight={750} fill={color.sauce}>{count(BIG)}</text>
      <Mark x={890} y={418} ok r={24} opacity={time >= at('result') ? ramp(time, at('result') + 3) : 0} />
      {time < at('result') && <text x={930} y={506} fontSize={25} fontWeight={650} textAnchor="end" fill={color.inkSoft}>□ = 1 cm²</text>}
    </g>
  )
}

/** The small pizza in its box. Four such boxes make the box of one that is twice as wide. */
function Twice({ time }: Part) {
  const from = time >= at('recap') ? at('recap') : at('twice')
  const s = 156
  const seen = (d: number) => ramp(time, from + d)
  const [x, y] = [560, 26]
  return (
    <>
      <Wood />
      <rect x={196} y={y + s} width={s} height={s} fill="#fff4d8" stroke="#fff" strokeWidth={5} />
      <RoundPizza x={196 + s / 2} y={y + s * 1.5} r={s / 2} order={1} />
      {[0, 1, 2, 3].map((i) => {
        const [bx, by] = [x + (i % 2) * s, y + Math.floor(i / 2) * s]
        const go = i === 2 ? 1 : seen(0.6 + [2, 1, 0, 1.6][i]! * 0.6)
        return <rect key={i} x={mix(196, bx, go)} y={mix(y + s, by, go)} width={s} height={s} fill="#fff4d8" stroke="#fff" strokeWidth={5} opacity={go > 0 ? 1 : 0} />
      })}
      <g opacity={seen(2.4)}>
        <RoundPizza x={x + s} y={y + s} r={s} order={1} />
        <path d={`M${x + s} ${y}v${s * 2}M${x} ${y + s}h${s * 2}`} stroke="#fff" strokeWidth={5} strokeDasharray="13 9" />
        {[0, 1, 2, 3].map((i) => <Node key={i} x={x + (i % 2 ? s * 2 - 22 : 22)} y={y + (i < 2 ? 24 : s * 2 - 24)} width={38} height={38} size={28} text={`${i + 1}`} fill={color.ink} ink="#fff" />)}
      </g>
      <Arrow from={[392, y + s * 1.5]} to={[518, y + s * 1.5]} stroke="#fff" width={8} />
      <Node x={455} y={y + s * 1.5 - 38} text="× 2" size={34} fill={color.ink} ink="#fff" />
    </>
  )
}
function Double({ time, w, lang }: Part) {
  const from = time >= at('recap') ? at('recap') : at('twice')
  const seen = (d: number) => ramp(time, from + d)
  return (
    <g>
      <Word x={36} y={426} text={w.side} size={30} room={150} />
      <Tally x={210} y={394} total={2} done={seen(0.8) * 2} size={46} gap={5} fill={BLUE} />
      <text x={600} y={429} fontSize={36} fontWeight={750} textAnchor="middle" fill={BLUE}>{SMALL} cm → {SMALL * 2} cm</text>
      <Node x={860} y={418} width={110} height={54} size={36} text="× 2" fill={BLUE} ink="#fff" />
      <Word x={36} y={506} text={w.area} size={30} room={150} />
      <Tally x={210} y={474} total={4} done={clamp((time - from - 2) / 0.4, 0, 4)} size={46} gap={5} fill={color.leaf} />
      <g opacity={seen(3.4)}>
        <text x={600} y={508} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.leaf}>{formatNumber(Math.round(area(SMALL)), lang)} → {formatNumber(Math.round(area(SMALL * 2)), lang)}</text>
        <Node x={860} y={497} width={110} height={54} size={36} text="× 4" fill={color.leaf} ink="#fff" />
      </g>
    </g>
  )
}

/** Square pizzas with sides of 1, 2 and 3. */
const TIMES = [1, 2, 3] as const
function Squares({ time }: Part) {
  const s = 84
  return (
    <>
      <Wood />
      {TIMES.map((n, i) => {
        const x = [90, 320, 636][i]!
        const y = 330 - n * s
        return (
          <g key={n}>
            {Array.from({ length: n * n }, (_, k) => {
              const [cx, cy] = [x + (k % n) * s, y + (n - 1 - Math.floor(k / n)) * s]
              return (
                <g key={k} opacity={ramp(time, at('name') + 0.4 + i * 1.3 + k * 0.12, 0.3)}>
                  <rect x={cx + 1} y={cy + 1} width={s - 2} height={s - 2} rx={5} fill="#c9853a" />
                  <rect x={cx + 7} y={cy + 7} width={s - 14} height={s - 14} rx={4} fill="#c23625" />
                  <rect x={cx + 10} y={cy + 10} width={s - 20} height={s - 20} rx={4} fill={color.cheese} />
                  <text x={cx + s / 2} y={cy + s / 2 + 13} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>{k + 1}</text>
                </g>
              )
            })}
            <path d={`M${x} 346H${x + n * s}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          </g>
        )
      })}
    </>
  )
}
function Table({ time, w }: Part) {
  return (
    <g>
      <Word x={28} y={428} text={w.side} size={30} room={140} />
      <Word x={28} y={508} text={w.area} size={30} room={140} />
      {TIMES.map((n, i) => (
        <g key={n} opacity={ramp(time, at('name') + 0.6 + i * 1.3)}>
          <Node x={270 + i * 256} y={418} width={150} height={60} size={38} text={`× ${n}`} fill={BLUE} ink="#fff" />
          <Node x={270 + i * 256} y={498} width={226} height={60} size={36} text={`${n} × ${n} = ${n * n}`} fill={color.leaf} ink="#fff" opacity={ramp(time, at('name') + 1 + i * 1.3)} />
        </g>
      ))}
    </g>
  )
}

/** The square over the radius, and how many of them are as large as the circle. */
function Circle({ time }: Part) {
  const seen = (d: number) => ramp(time, at('circle') + d)
  const r = 126
  const [x, y] = [176, 186]
  return (
    <>
      <Wood />
      <RoundPizza x={x} y={y} r={r} />
      <rect x={x} y={y - r} width={r} height={r} fill={BLUE} fillOpacity={0.55 * seen(1.2)} stroke="#fff" strokeWidth={5} opacity={seen(1.2)} />
      <path d={`M${x} ${y}H${x + r}`} stroke={color.ink} strokeWidth={8} strokeLinecap="round" />
      <circle cx={x} cy={y} r={9} fill={color.ink} />
      <Node x={x + r / 2} y={y + 26} text="r" size={32} width={46} height={42} fill={color.ink} ink="#fff" />
      <text x={394} y={y + 22} fontSize={64} fontWeight={750} textAnchor="middle" fill="#fff" opacity={seen(2)}>=</text>
      {[0, 1, 2, 3].map((i) => {
        const wide = i === 3 ? (Math.PI - 3) * r : r
        const left = 460 + i * (r + 8)
        return (
          <g key={i} opacity={seen(2.2 + i * 0.5)}>
            <rect x={left} y={y - r / 2} width={wide} height={r} fill={BLUE} stroke="#fff" strokeWidth={4} />
            <Node x={left + wide / 2} y={y + r / 2 + 32} text={i === 3 ? '+' : `${i + 1}`} size={30} width={44} height={42} fill={color.ink} ink="#fff" />
          </g>
        )
      })}
      <Plate x={650} y={56} size={36} text="π" opacity={seen(4.2)} />
    </>
  )
}
function Pi({ time, w, lang }: Part) {
  const seen = (d: number) => ramp(time, at('circle') + d)
  const r = BIG / 2
  return (
    <g textAnchor="middle" fontWeight={750} fill={color.ink}>
      <text x={150} y={468} fontSize={62}>π r²</text>
      <text x={262} y={466} fontSize={46}>=</text>
      <text x={352} y={446} fontSize={44} fill={GOLD}>{time < at('circle') + 4 ? '?' : nice(Math.PI, lang, 2)}</text>
      <text x={352} y={504} fontSize={36} fill={GOLD}>π</text>
      <text x={440} y={446} fontSize={40}>×</text>
      <g opacity={seen(1.6)}>
        <text x={560} y={446} fontSize={44} fill={BLUE}>{r} × {r}</text>
        <Word x={560} y={504} text={w.radius} size={30} room={220} anchor="middle" fill={BLUE} />
      </g>
      <g opacity={seen(5)}>
        <text x={674} y={446} fontSize={42}>=</text>
        <Node x={808} y={440} width={220} height={74} size={42} text={`${formatNumber(Math.round(area(BIG)), lang)} cm²`} fill={color.leaf} ink="#fff" />
      </g>
    </g>
  )
}

/** The photo: the shop on a hill, drawn in a square of 100. */
function Photo({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 100})`}>
      <rect width={100} height={100} fill="url(#day)" />
      <circle cx={80} cy={20} r={9} fill="#fff3c4" />
      <path d="M0 70Q30 48 60 64T100 60V100H0Z" fill="#8cc08a" />
      <rect x={28} y={42} width={40} height={32} fill="#c4523f" />
      <path d="M22 44L48 22L74 44Z" fill="#7d2c1f" />
      <rect x={42} y={54} width={12} height={20} fill="#fff0c9" />
      <rect x={31} y={52} width={8} height={9} fill="#ffe9b0" /><rect x={57} y={52} width={8} height={9} fill="#ffe9b0" />
      <path d="M48 74Q46 88 38 100H58Q56 86 52 74Z" fill="#ecd9b4" />
    </g>
  )
}
const [SIDE1, SIDE2] = [100, 200]
function Photos({ time }: Part) {
  const s = 146
  const seen = (d: number) => ramp(time, at('use1') + d)
  const [x, y] = [540, 34]
  return (
    <>
      <PlainWall tint="#cfd6f2" />
      <rect x={170} y={y + s - 10} width={s + 20} height={s + 20} rx={4} fill="#fffdf6" />
      <Photo x={180} y={y + s} size={s} />
      <g opacity={seen(0.8)}>
        <rect x={x - 10} y={y - 10} width={s * 2 + 20} height={s * 2 + 20} rx={4} fill="#fffdf6" />
        <Photo x={x} y={y} size={s * 2} />
      </g>
      <Arrow from={[372, y + s * 1.5]} to={[500, y + s * 1.5]} width={7} />
      <Node x={436} y={y + s * 1.5 - 38} text="× 2" size={32} fill={BLUE} ink="#fff" />
      <g opacity={seen(2)}>
        <path d={`M${x + s} ${y}v${s * 2}M${x} ${y + s}h${s * 2}`} stroke={color.ink} strokeWidth={5} strokeDasharray="12 8" />
        {[0, 1, 2, 3].map((i) => <Node key={i} x={x + (i % 2 ? s * 2 - 26 : 26)} y={y + (i < 2 ? 26 : s * 2 - 26)} width={42} height={42} size={30} text={`${i + 1}`} fill={color.ink} ink="#fff" opacity={seen(2 + i * 0.3)} />)}
      </g>
    </>
  )
}
function PhotoSums({ time, w, lang }: Part) {
  return (
    <g>
      {[SIDE1, SIDE2].map((side, i) => (
        <g key={side} opacity={i ? ramp(time, at('use1') + 2.4) : 1}>
          <text x={40} y={430 + i * 76} fontSize={33} fontWeight={750} fill={color.ink}>{side} × {side} = {formatNumber(side * side, lang)}</text>
          <Tally x={500} y={398 + i * 76} total={4} done={i ? clamp((time - at('use1') - 4) / 0.3, 0, 4) : 1} size={46} gap={8} fill={i ? GOLD : BLUE} />
        </g>
      ))}
      <Word x={740} y={432} text={w.memory} size={30} room={190} />
      <text x={740} y={510} fontSize={44} fontWeight={750} fill={GOLD} opacity={ramp(time, at('use1') + 5)}>× {(SIDE2 * SIDE2) / (SIDE1 * SIDE1)}</text>
    </g>
  )
}

/** The same icon at the same size, with 12 and with 36 pixels on a side. */
const [COARSE, SHARP] = [12, 36]
function Screens({ time }: Part) {
  const size = 264
  const seen = ramp(time, at('use2') + 1)
  const paint = (n: number) => (c: number, r: number) => pizzaColour(((c + 0.5) / n) * 2.16 - 1.08, ((r + 0.5) / n) * 2.16 - 1.08, '#e6f4f3')
  const [bx, by] = [3, 3]
  return (
    <>
      <PlainWall tint="#f1cfd8" />
      {[COARSE, SHARP].map((n, i) => {
        const x = 130 + i * 440
        const px = size / n
        return (
          <g key={n} opacity={i ? seen : 1}>
            <rect x={x - 18} y={24} width={size + 36} height={size + 56} rx={30} fill="#22312d" />
            <rect x={x - 6} y={40} width={size + 12} height={size + 12} rx={8} fill="#e6f4f3" />
            <Pixels x={x} y={46} columns={n} rows={n} size={px} gap={i ? 0.5 : 1} paint={paint(n)} />
            <rect x={x + (bx * size) / COARSE} y={46 + (by * size) / COARSE} width={size / COARSE} height={size / COARSE} fill="none" stroke={color.ink} strokeWidth={4} />
          </g>
        )
      })}
    </>
  )
}
function ScreenSums({ time, w, lang }: Part) {
  const seen = (d: number) => ramp(time, at('use2') + d)
  return (
    <g>
      <Word x={130} y={410} text={w.old} size={25} room={330} />
      <rect x={130} y={430} width={84} height={84} rx={4} fill={BLUE} />
      <text x={240} y={484} fontSize={34} fontWeight={750} fill={color.ink}>{COARSE} × {COARSE} = {COARSE * COARSE}</text>
      <g opacity={seen(2)}>
        <Word x={540} y={410} text={w.new} size={25} room={270} />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={540 + (i % 3) * 29} y={430 + Math.floor(i / 3) * 29} width={26} height={26} rx={3} fill={BLUE} opacity={seen(2.2 + i * 0.18)} />)}
        <text x={644} y={484} fontSize={31} fontWeight={750} fill={color.ink} opacity={seen(4)}>{SHARP} × {SHARP} = {formatNumber(SHARP * SHARP, lang)}</text>
      </g>
      <Node x={884} y={408} width={96} height={48} size={36} text={`× ${(SHARP / COARSE) ** 2}`} fill={GOLD} ink="#fff" opacity={seen(4.6)} />
    </g>
  )
}

/** A cube made of small ones, seen from a corner. `x`, `y` is its lowest corner. */
function Cubes({ x, y, n, unit, shown }: { x: number; y: number; n: number; unit: number; shown: number }) {
  const [ax, ay] = [unit * 0.87, unit * 0.5]
  const spot = (i: number, j: number, k: number): Point => [x + (i - j) * ax, y - (i + j) * ay - k * unit]
  const all: readonly [number, number, number][] = Array.from({ length: n ** 3 }, (_, c) => [n - 1 - (c % n), n - 1 - (Math.floor(c / n) % n), Math.floor(c / (n * n))])
  return (
    <g stroke="#7a3d10" strokeWidth={2} strokeLinejoin="round">
      {all.map(([i, j, k], c) => (
        <g key={c} opacity={clamp(shown - c)}>
          <path d={trace([spot(i, j, k), spot(i + 1, j, k), spot(i + 1, j, k + 1), spot(i, j, k + 1)], true)} fill="#d9822b" />
          <path d={trace([spot(i, j, k), spot(i, j + 1, k), spot(i, j + 1, k + 1), spot(i, j, k + 1)], true)} fill="#f0a04a" />
          <path d={trace([spot(i, j, k + 1), spot(i + 1, j, k + 1), spot(i + 1, j + 1, k + 1), spot(i, j + 1, k + 1)], true)} fill="#ffc887" />
        </g>
      ))}
    </g>
  )
}
const printed = (time: number) => clamp((time - at('use3') - 1) / 0.45, 0, 8)
function Printer({ time }: Part) {
  const u = 74
  const machine = (x: number, n: number, done: number, moving: boolean) => {
    const head = x + (moving ? Math.sin(time * 5) * 52 : 0)
    const top = 322 - n * u * 0.5 - Math.min(n, Math.ceil(done / (n * n))) * u - (moving ? 10 : 24)
    const nozzle = Math.max(66, top - n * u * 0.5 + 18)
    return (
      <g>
        <path d={`M${x - 166} 348V26H${x + 166}V348`} stroke="#5d7378" strokeWidth={18} strokeLinejoin="round" fill="none" />
        <path d={`M${x - 160} ${nozzle - 22}H${x + 160}`} stroke="#8aa0a4" strokeWidth={10} />
        <rect x={x - 186} y={330} width={372} height={24} rx={6} fill={color.ink} />
        <path d={`M${x} 330L${x + 142} 296L${x} 246L${x - 142} 296Z`} fill="#c9d7d2" transform="translate(0 4)" />
        <Cubes x={x} y={324} n={n} unit={u} shown={done} />
        <rect x={head - 24} y={nozzle - 42} width={48} height={36} rx={6} fill={color.sauce} />
        <path d={`M${head - 12} ${nozzle - 6}H${head + 12}L${head + 4} ${nozzle + 10}H${head - 4}Z`} fill={color.ink} />
      </g>
    )
  }
  const done = printed(time)
  return (
    <>
      <PlainWall tint="#d9d2f0" />
      {machine(240, 1, 1, false)}
      {machine(700, 2, done, done < 8)}
    </>
  )
}
function Plastic({ time, w }: Part) {
  const done = printed(time)
  return (
    <g>
      <Word x={28} y={464} text={w.plastic} size={28} room={120} />
      <Tally x={170} y={428} total={1} done={1} size={52} fill="#d9822b" />
      <Tally x={272} y={428} total={8} done={done} size={52} gap={5} fill="#d9822b" />
      <text x={838} y={466} fontSize={33} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('use3') + 4.6)}>2 × 2 × 2 = 8</text>
    </g>
  )
}

/** Only the edge counts here. */
function Crusts({ time }: Part) {
  const go = clamp((time - at('crust') - 1.4) / 3)
  const cm = 8.2
  return (
    <>
      <Wood />
      {[SMALL, SMALL * 2].map((d, i) => {
        const r = (d / 2) * cm
        const [x, y] = [i ? 640 : 210, i ? 186 : 262]
        return (
          <g key={d}>
            <RoundPizza x={x} y={y} r={r} order={1} />
            <circle cx={x} cy={y} r={r} pathLength={1} fill="none" stroke={BLUE} strokeWidth={13} strokeDasharray={`${go} 2`} transform={`rotate(-90 ${x} ${y})`} opacity={go > 0 ? 1 : 0} />
            <Measure x={x} y={y} width={d * cm - 16} text={`${d} cm`} />
          </g>
        )
      })}
    </>
  )
}
function CrustSums({ time, w, lang }: Part) {
  const go = clamp((time - at('crust') - 1.4) / 3)
  const unit = 500 / around(SMALL * 2)
  return (
    <g>
      <Word x={28} y={464} text={w.crust} size={28} room={120} />
      {[SMALL, SMALL * 2].map((d, i) => (
        <g key={d}>
          <rect x={170} y={404 + i * 74} width={around(d) * unit} height={26} rx={13} fill={color.track} />
          <rect x={170} y={404 + i * 74} width={around(d) * unit * go} height={26} rx={13} fill={BLUE} />
          <text x={184 + around(d) * unit} y={428 + i * 74} fontSize={30} fontWeight={750} fill={BLUE} opacity={ramp(time, at('crust') + 4)}>{nice(around(d), lang)} cm</text>
        </g>
      ))}
      <Node x={884} y={456} width={104} height={62} size={38} text="× 2" fill={BLUE} ink="#fff" opacity={ramp(time, at('crust') + 4.6)} />
    </g>
  )
}
