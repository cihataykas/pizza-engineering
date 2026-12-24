import { memo } from 'react'
import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ramp } from '../../../engine/timeline'
import { MapHouse, NumberDisc, TownGround } from '../../../shop/AlgorithmParts'
import { Board, RowLabel } from '../../../shop/Board'
import { bigPower, MaskPizza, TenTopping } from '../../../shop/ChanceParts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

/** Every topping doubles the number of pizzas. */
const pizzas = (toppings: number) => 2 ** toppings
const orders = (n: number): number => (n <= 1 ? 1 : n * orders(n - 1))
const LETTERS = 26

/** A few guests choose. Each number is one pizza: ten bits, one for each topping. */
const WISHES = [0b0000001011, 0b0100101000, 0b1010000101, 0b0011010010]
const wish = (time: number) => WISHES[Math.floor(clamp((time - at('open') - 1.4) / 1.1, 0, 3))]!

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  return (
    <>
      {time < at('want') ? <Choose time={time} w={w} />
        : time < at('two') ? <Want time={time} w={w} />
        : time < at('all') ? <Tree time={time} />
        : time < at('order') ? <Photos time={time} lang={lang} />
        : time < at('use1') ? <Line time={time} />
        : time < at('use2') ? <Cases time={time} />
        : time < at('use3') ? <Passwords time={time} />
        : time < at('likely') ? <Stops time={time} w={w} />
        : time < at('recap') ? <Likely time={time} />
        : <Photos time={time} lang={lang} />}
      <Board>
        {time < at('want') ? <YesNo time={time} />
          : time < at('two') ? <Guess time={time} w={w} />
          : time < at('all') ? <Doubling time={time} w={w} lang={lang} most={3} />
          : time < at('name') ? <Doubling time={time} w={w} lang={lang} most={10} />
          : time < at('write') ? <Choices time={time} />
          : time < at('order') ? <Formula time={time} w={w} lang={lang} />
          : time < at('use1') ? <Fewer time={time} w={w} />
          : time < at('use2') ? <Multiply time={time} w={w} />
          : time < at('use3') ? <Letters time={time} w={w} lang={lang} />
          : time < at('likely') ? <Routes time={time} w={w} lang={lang} />
          : time < at('recap') ? <Chosen time={time} w={w} lang={lang} />
          : <Doubling time={time} w={w} lang={lang} most={10} />}
      </Board>
      <Cut time={time} at={[at('two'), at('all'), at('order'), at('use1'), at('use2'), at('use3'), at('likely'), at('recap')]} />
    </>
  )
}

/** Ten toppings on the wall, and the pizza that a guest has chosen. */
function Choose({ time, w }: { time: number; w: Words }) {
  const mask = wish(time)
  const chosen = time >= at('open') + 1.4
  return (
    <g>
      <PlainWall tint="#ffe3b0" />
      <Person x={116} y={362} look={3} time={time} mood={0.8} arms={chosen ? 'point' : 'down'} />
      <Bubble x={116} y={170} shift={34} text={w.choice} size={24} opacity={ramp(time, at('open') + 0.5)} />
      <Bench x={250} width={680} />
      <rect x={300} y={26} width={580} height={104} rx={8} fill={color.woodDark} />
      <rect x={308} y={34} width={564} height={88} rx={5} fill="#fffaf0" />
      {Array.from({ length: 10 }, (_, i) => {
        const on = chosen && (mask & (1 << i)) > 0
        return (
          <g key={i}>
            <rect x={313 + i * 55.6} y={40} width={52} height={76} rx={7} fill={on ? '#d6ebe0' : 'none'} stroke={on ? color.leaf : 'none'} strokeWidth={3} />
            <TenTopping x={339 + i * 55.6} y={78} kind={i} size={1.25} opacity={on || !chosen ? 1 : 0.3} />
          </g>
        )
      })}
      <ellipse cx={590} cy={COUNTER_Y - 6} rx={84} ry={8} fill="#0d231e" opacity={0.16} />
      <MaskPizza x={590} y={196} r={60} mask={chosen ? mask : 0} />
    </g>
  )
}

function YesNo({ time }: { time: number }) {
  const mask = wish(time)
  const chosen = time >= at('open') + 1.4
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => {
        const on = (mask & (1 << i)) > 0
        const x = 76 + i * 90
        return (
          <g key={i}>
            <rect x={x - 38} y={386} width={76} height={138} rx={9} fill={color.track} />
            <TenTopping x={x} y={422} kind={i} size={1.4} />
            {chosen ? <Mark x={x} y={486} ok={on} r={21} /> : <text x={x} y={498} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.muted}>?</text>}
          </g>
        )
      })}
    </g>
  )
}

/** Some photos hang already. The other frames are still empty. */
function Want({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <PlainWall tint="#ffe3b0" />
      <Person x={116} y={362} look={OWNER} time={time} mood={0.9} arms="point" />
      <Bubble x={116} y={128} shift={30} text={w.howMany} size={25} opacity={ramp(time, at('want') + 2.6)} />
      {Array.from({ length: 21 }, (_, i) => {
        const [x, y] = [300 + (i % 7) * 100, 66 + Math.floor(i / 7) * 104]
        const seen = ramp(time, at('want') + 0.4 + i * 0.35, 0.3)
        return (
          <g key={i}>
            <rect x={x - 43} y={y - 43} width={86} height={86} rx={4} fill={color.woodDark} />
            <rect x={x - 36} y={y - 36} width={72} height={72} fill="#fffaf0" />
            {i < 11 ? <MaskPizza x={x} y={y} r={31} mask={(i * 389 + 37) % 1024} opacity={seen} /> : <text x={x} y={y + 13} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.muted}>?</text>}
          </g>
        )
      })}
    </g>
  )
}

function Guess({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <RowLabel y={462}>{w.photos}</RowLabel>
      {['10', '20', '100', '…'].map((text, i) => (
        <Node key={text} x={264 + i * 160} y={453} width={128} height={78} size={40} text={`${text}?`.replace('…?', '…')} fill="#fff" stroke={color.muted} dashed opacity={ramp(time, at('want') + 0.8 + i * 0.7, 0.4)} />
      ))}
      <text x={880} y={482} fontSize={84} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('want') + 3.8)}>?</text>
    </g>
  )
}

const LEVELS = [
  { y: 48, r: 34 }, { y: 134, r: 34 }, { y: 224, r: 34 }, { y: 314, r: 34 },
] as const
const nodeX = (level: number, i: number) => 160 + ((i + 0.5) / 2 ** level) * 780

/** The first three choices as a tree. Left is without, right is with. */
function Tree({ time }: { time: number }) {
  const starts = [at('two') - 1, at('two') + 1, at('double') + 0.5, at('double') + 2.7]
  return (
    <g>
      <PlainWall tint="#d6e6c8" />
      {[1, 2, 3].map((level) => {
        const seen = ramp(time, starts[level]!, 0.7)
        const above = LEVELS[level - 1]!
        const here = LEVELS[level]!
        return seen > 0 && (
          <g key={level} opacity={seen}>
            {Array.from({ length: 2 ** level }, (_, i) => (
              <path key={i} d={`M${nodeX(level - 1, i >> 1)} ${above.y + above.r}L${nodeX(level, i)} ${here.y - here.r}`} stroke={i % 2 ? color.leaf : color.muted} strokeWidth={6} strokeLinecap="round" strokeDasharray={i % 2 ? undefined : '10 9'} />
            ))}
          </g>
        )
      })}
      {LEVELS.map((here, level) => ramp(time, starts[level]!, 0.7) > 0 && (
        <g key={level} opacity={ramp(time, starts[level]!, 0.7)}>
          {level > 0 && (
            <g>
              <circle cx={64} cy={here.y - 4} r={30} fill="#fffaf0" stroke={color.leaf} strokeWidth={4} />
              <TenTopping x={64} y={here.y - 4} kind={level - 1} size={1.25} />
            </g>
          )}
          {Array.from({ length: 2 ** level }, (_, i) => {
            // The bits of i are the choices from top to bottom.
            const mask = Array.from({ length: level }, (_, k) => ((i >> (level - 1 - k)) & 1) << k).reduce((a, b) => a | b, 0)
            return <MaskPizza key={i} x={nodeX(level, i)} y={here.y} r={here.r} mask={mask} />
          })}
        </g>
      ))}
    </g>
  )
}

/** The numbers 1, 2, 4, 8 … as bars. Each one is twice as high as the one before. */
function Doubling({ time, w, lang, most }: { time: number; w: Words; lang: Lang; most: number }) {
  const starts = most === 3
    ? [at('two') + 0.2, at('two') + 1.4, at('double') + 1, at('double') + 3.2]
    : Array.from({ length: 11 }, (_, i) => (time >= at('recap') ? at('recap') + 0.2 + i * 0.33 : i < 4 ? 0 : at('all') + 0.2 + (i - 3) * 0.5))
  const step = most === 3 ? 170 : 71
  return (
    <g>
      <text x={24} y={526} fontSize={fitSize(w.toppings, 22, 122)} fontWeight={650} fill={color.inkSoft}>{w.toppings}</text>
      <text x={24} y={414} fontSize={fitSize(w.photos, 24, 122)} fontWeight={700} fill={color.ink}>{w.photos}</text>
      {starts.map((start, i) => {
        const x = (most === 3 ? 240 : 186) + i * step
        const high = most === 3 ? pizzas(i) * 10 : Math.max(2, (pizzas(i) / 1024) * 82)
        const last = i === most && most === 10
        return (
          <g key={i} opacity={ramp(time, start, 0.4)}>
            <rect x={x - step * 0.36} y={500 - high} width={step * 0.72} height={high} rx={2} fill={last ? color.sauce : color.leaf} />
            <text x={x} y={490 - high} fontSize={last ? 30 : 26} fontWeight={750} textAnchor="middle" fill={last ? color.sauce : color.ink}>{formatNumber(pizzas(i), lang)}</text>
            <text x={x} y={526} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{i}</text>
          </g>
        )
      })}
    </g>
  )
}

const WALL = { x: 32, y: 20, columns: 64, rows: 16, stepX: 14, stepY: 20 }

/** All 1,024 photos. The dots on each one are its own ten choices, so no two are the same. */
const AllPhotos = memo(function AllPhotos() {
  let frames = ''
  let bases = ''
  const dots = Array.from({ length: 10 }, () => '')
  for (let mask = 0; mask < 1024; mask++) {
    const [x, y] = [WALL.x + (mask % WALL.columns) * WALL.stepX, WALL.y + Math.floor(mask / WALL.columns) * WALL.stepY]
    frames += `M${x} ${y}h12v18h-12Z`
    bases += `M${x + 6} ${y + 9}h0`
    for (let i = 0; i < 10; i++) if (mask & (1 << i)) dots[i] += `M${x + 4 + (i % 2) * 4} ${y + 3 + Math.floor(i / 2) * 3}h0`
  }
  return (
    <g strokeLinecap="round">
      <path d={frames} fill="#fffaf0" stroke={color.woodDark} strokeWidth={1.2} />
      <path d={bases} stroke="#ffd98a" strokeWidth={10} />
      {dots.map((d, i) => <path key={i} d={d} stroke={['#4d4560', '#2f9a58', '#c98a1a', '#d8412f', '#8a6430', '#8a5aa8', '#e8743a', '#7a1f14', '#6c9422', '#4b8fc4'][i]} strokeWidth={3} />)}
    </g>
  )
})

function Photos({ time, lang }: { time: number; lang: Lang }) {
  const recap = time >= at('recap')
  const shown = recap ? 1 : clamp((time - at('all') - 0.4) / 3.2)
  const rows = Math.round(shown * WALL.rows)
  const plate = during(script, time, 'name', 'order') + during(script, time, 'recap')
  return (
    <g>
      <PlainWall tint="#ffe3b0" />
      <svg width={960} height={WALL.y - 1 + rows * WALL.stepY} overflow="hidden"><AllPhotos /></svg>
      <Plate x={480} y={180} size={48} text="Combinatorics" opacity={plate} />
      <Plate x={480} y={180} size={58} text={formatNumber(rows * WALL.columns, lang)} fill={color.sauce} opacity={during(script, time, 'all', 'name') * ramp(time, at('all') + 0.6)} />
    </g>
  )
}

/** Ten small choices in a row: 2 times 2 times 2 … */
function Choices({ time }: { time: number }) {
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} opacity={ramp(time, at('name') + 0.4 + i * 0.35, 0.3)}>
          <TenTopping x={76 + i * 90} y={414} kind={i} size={1.4} />
          <Node x={76 + i * 90} y={482} width={58} height={62} size={38} text="2" fill="#d6ebe0" stroke={color.leaf} />
          {i < 9 && <text x={121 + i * 90} y={493} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink}>×</text>}
        </g>
      ))}
    </g>
  )
}

function Formula({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('write') + d, 0.5)
  return (
    <g direction="ltr" fontWeight={750} textAnchor="middle">
      <text x={222} y={462} fontSize={34} fill={color.ink} opacity={show(0.3)}>2 × 2 × 2 × … × 2</text>
      <text x={222} y={508} fontSize={fitSize(w.times, 25, 300)} fill={color.sauce} opacity={show(1.4)}>{w.times}</text>
      <text x={434} y={466} fontSize={46} fill={color.ink} opacity={show(2.6)}>=</text>
      <g opacity={show(2.6)}>
        <text x={550} y={484} fontSize={86} fill={color.leaf}>2</text>
        <text x={608} y={432} fontSize={44} fill={color.sauce}>10</text>
      </g>
      <text x={696} y={466} fontSize={46} fill={color.ink} opacity={show(4)}>=</text>
      <text x={830} y={472} fontSize={54} fill={color.ink} opacity={show(4)}>{formatNumber(pizzas(10), lang)}</text>
    </g>
  )
}

/** The six orders of three pizzas. */
const SIX = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const

function Line({ time }: { time: number }) {
  return (
    <g>
      <PlainWall tint="#cfe6f2" />
      {SIX.map((line, i) => {
        const [x, y] = [170 + (i % 3) * 310, 106 + Math.floor(i / 3) * 160]
        const seen = ramp(time, at('order') + 0.8 + i * 0.7, 0.4)
        return (
          <g key={i} opacity={seen}>
            <rect x={x - 134} y={y + 16} width={268} height={14} rx={4} fill={color.woodDark} />
            <rect x={x - 134} y={y + 14} width={268} height={6} rx={3} fill={color.wood} />
            {line.map((order, place) => (
              <g key={place}>
                <Pizza x={x - 86 + place * 86} y={y} size={37} order={order} baked={0.8} />
                <NumberDisc x={x - 86 + place * 86} y={y - 40} r={17} text={`${order + 1}`} fill={['#d8412f', '#2b8a57', '#b06f00'][order]} />
              </g>
            ))}
          </g>
        )
      })}
    </g>
  )
}

function Fewer({ time, w }: { time: number; w: Words }) {
  const show = (d: number) => ramp(time, at('order') + d, 0.4)
  return (
    <g direction="ltr">
      {[3, 2, 1].map((n, i) => (
        <g key={n} opacity={show(1 + i * 1.3)}>
          <text x={130 + i * 180} y={412} fontSize={fitSize(fill(w.places, { n: i + 1 }), 25, 150)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{fill(w.places, { n: i + 1 })}</text>
          <Node x={130 + i * 180} y={470} width={106} height={80} size={50} text={`${n}`} fill="#fff3cf" stroke="#d9930d" />
          <text x={220 + i * 180} y={485} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{i < 2 ? '×' : '='}</text>
        </g>
      ))}
      <g opacity={show(4.6)}>
        <Node x={674} y={470} width={110} height={86} size={56} text={`${orders(3)}`} fill={color.leaf} ink="#fff" />
        <text x={748} y={481} fontSize={fitSize(w.orders, 30, 190)} fontWeight={700} fill={color.leaf}>{w.orders}</text>
      </g>
    </g>
  )
}

const CASES = { browsers: 3, phones: 4, languages: 10 }
/** The cases that a team would pick: a few in each browser. */
const PICKED = new Set([2, 14, 27, 31, 45, 58, 63, 76, 88, 94, 107, 119])

/** Three browser windows. In each: four phones across, ten languages down. */
function Cases({ time }: { time: number }) {
  const total = CASES.browsers * CASES.phones * CASES.languages
  const shown = clamp((time - at('use1') - 0.6) / 3.4) * total
  const pick = ramp(time, at('use1') + 4.6, 0.6)
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      {Array.from({ length: CASES.browsers }, (_, b) => {
        const x = 34 + b * 306
        return (
          <g key={b}>
            <rect x={x + 4} y={24} width={280} height={320} rx={10} fill="#0d231e" opacity={0.2} />
            <rect x={x} y={18} width={280} height={320} rx={10} fill="#fbfdfc" stroke={color.ink} strokeWidth={4} />
            <path d={`M${x} 48H${x + 280}`} stroke={color.ink} strokeWidth={4} />
            {[0, 1, 2].map((i) => <circle key={i} cx={x + 18 + i * 17} cy={33} r={5} fill={[color.sauce, '#d9930d', color.leaf][b]} />)}
            {Array.from({ length: CASES.phones }, (_, p) => (
              <g key={p}>
                <rect x={x + 30 + p * 62} y={57} width={34 - p * 4} height={26} rx={5} fill="none" stroke={color.ink} strokeWidth={3} />
                {Array.from({ length: CASES.languages }, (_, l) => {
                  const n = b * 40 + p * 10 + l
                  const picked = pick > 0 && PICKED.has(n)
                  return n < shown && <rect key={l} x={x + 22 + p * 62} y={92 + l * 24} width={50} height={19} rx={4} fill={picked ? color.leaf : '#b9d8c8'} opacity={picked ? 1 : 1 - pick * 0.7} />
                })}
              </g>
            ))}
          </g>
        )
      })}
    </g>
  )
}

function Multiply({ time, w }: { time: number; w: Words }) {
  const show = (d: number) => ramp(time, at('use1') + d, 0.4)
  const parts = [[w.browsers, CASES.browsers], [w.phones, CASES.phones], [w.languages, CASES.languages]] as const
  return (
    <g direction="ltr">
      {parts.map(([name, n], i) => (
        <g key={i} opacity={show(0.4 + i * 0.9)}>
          <text x={120 + i * 190} y={412} fontSize={fitSize(name, 25, 170)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{name}</text>
          <Node x={120 + i * 190} y={470} width={112} height={78} size={48} text={`${n}`} fill={color.track} />
          <text x={215 + i * 190} y={485} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{i < 2 ? '×' : '='}</text>
        </g>
      ))}
      <g opacity={show(3.4)}>
        <Node x={696} y={470} width={138} height={84} size={54} text={`${CASES.browsers * CASES.phones * CASES.languages}`} fill={color.sauce} ink="#fff" />
        <text x={782} y={481} fontSize={fitSize(w.cases, 30, 160)} fontWeight={700} fill={color.sauce}>{w.cases}</text>
      </g>
    </g>
  )
}

const typed = (time: number) => Math.floor(clamp((time - at('use2') - 0.4) / 0.42, 0, 12))
const SECRET = 'qmvtkzpwrhxb'

/** Two phones that ask for a password: one with 8 places, one with 12. */
function Passwords({ time }: { time: number }) {
  const n = typed(time)
  return (
    <g>
      <PlainWall tint="#e6dcf2" />
      {[8, 12].map((most, k) => {
        const width = most === 8 ? 320 : 440
        const x = k ? 480 : 60
        return (
          <g key={most}>
            <Phone x={x} y={36} width={width} height={280} fill="#fbfdfc">
              <g transform={`translate(${width / 2} 84)`}>
                <path d="M-24-8V-24A24 24 0 0 1 24-24V-8" stroke={color.ink} strokeWidth={10} fill="none" />
                <rect x={-38} y={-10} width={76} height={58} rx={9} fill={k ? color.leaf : '#d9930d'} />
                <circle cy={14} r={8} fill={color.ink} />
                <path d="M0 14V32" stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
              </g>
              {Array.from({ length: most }, (_, i) => (
                <g key={i}>
                  <rect x={width / 2 - (most * 34) / 2 + i * 34 + 2} y={176} width={30} height={46} rx={5} fill={color.track} stroke={i < n ? color.ink : color.muted} strokeWidth={2.5} />
                  {i < n && <text className="code" x={width / 2 - (most * 34) / 2 + i * 34 + 17} y={208} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{SECRET[i]}</text>}
                </g>
              ))}
            </Phone>
          </g>
        )
      })}
    </g>
  )
}

/** Every letter more means 26 times as many. The bars grow by the same step for each letter. */
function Letters({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const n = typed(time)
  return (
    <g>
      {[8, 12].map((most, i) => {
        const now = Math.min(n, most)
        const y = 392 + i * 72
        return (
          <g key={most}>
            <RowLabel y={y + 34}>{fill(w.letters, { n: most })}</RowLabel>
            <rect x={190} y={y} width={250} height={50} rx={6} fill={color.track} />
            <rect x={190} y={y} width={(250 * now) / 12} height={50} rx={6} fill={i ? color.leaf : '#d9930d'} />
            <text x={460} y={y + 36} fontSize={31} fontWeight={750} fill={color.ink} direction="ltr">{bigPower(LETTERS, now, lang)}</text>
          </g>
        )
      })}
    </g>
  )
}

const HOME = [480, 186] as const
const STOPS = [[150, 90], [300, 60], [640, 74], [820, 100], [870, 230], [760, 310], [600, 300], [350, 300], [190, 290], [90, 200]] as const
/** Three ways round, from bad to good. The last one goes round the town in a circle. */
const ROUTES = [[0, 5, 2, 8, 3, 7, 1, 6, 9, 4], [0, 2, 1, 4, 3, 6, 5, 8, 7, 9], [1, 0, 9, 8, 7, 6, 5, 4, 3, 2]] as const
const tour = (route: readonly number[]) => [HOME, ...route.map((i) => STOPS[i]!), HOME]
const length = (route: readonly number[]) => tour(route).slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - tour(route)[i]![0], y - tour(route)[i]![1]), 0)
const routeAt = (time: number) => Math.floor(clamp((time - at('use3') - 0.8) / 1.7, 0, 2))

function Stops({ time, w }: { time: number; w: Words }) {
  const k = routeAt(time)
  const best = k === 2
  return (
    <g>
      <TownGround />
      <path d={tour(ROUTES[k]!).map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')} stroke={best ? color.leaf : color.sauce} strokeWidth={8} strokeLinejoin="round" fill="none" strokeDasharray={best ? undefined : '16 10'} opacity={ramp(time, at('use3') + 0.8 + k * 1.7, 0.4)} />
      {STOPS.map(([x, y], i) => <NumberDisc key={i} x={x} y={y} r={20} text={`${ROUTES[k]!.findIndex((stop) => stop === i) + 1}`} fill={color.ink} stroke="#fff" />)}
      <MapHouse x={HOME[0]} y={HOME[1]} size={1.1} />
      <Plate x={480} y={334} size={25} text={w.good} fill={color.leaf} opacity={best ? ramp(time, at('use3') + 4.6) : 0} />
    </g>
  )
}

function Routes({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const k = routeAt(time)
  return (
    <g>
      {[3, 5, 10].map((n, i) => (
        <g key={n} opacity={ramp(time, at('use3') + 0.3 + i * 1, 0.4)}>
          <text x={[90, 250, 500][i]} y={414} fontSize={fitSize(`${n} ${w.stops}`, 25, 160)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{n} {w.stops}</text>
          <Node x={[90, 250, 500][i]!} y={472} width={[96, 130, 250][i]} height={72} size={40} text={formatNumber(orders(n), lang)} fill={n === 10 ? color.sauce : color.track} ink={n === 10 ? '#fff' : color.ink} />
        </g>
      ))}
      {ROUTES.map((route, i) => (
        <g key={i} opacity={k >= i ? ramp(time, at('use3') + 0.8 + i * 1.7, 0.4) : 0}>
          <rect x={690} y={390 + i * 46} width={(length(route) / length(ROUTES[0])) * 190} height={34} rx={5} fill={i === 2 ? color.leaf : '#e3a097'} />
          {i === 2 && <Mark x={920} y={407 + i * 46} ok r={17} />}
        </g>
      ))}
    </g>
  )
}

const POPULAR = ['123456', 'password', 'pizza123'] as const

/** All possible passwords are a huge field. Most people stand on the same tiny spot. */
function Likely({ time }: { time: number }) {
  const spot = { x: 690, y: 190 }
  return (
    <g>
      <PlainWall tint="#e6dcf2" />
      <Person x={104} y={362} look={0} time={time} mood={0.7} arms="hold" />
      <Phone x={190} y={64} width={270} height={230} fill="#fbfdfc">
        <rect x={20} y={88} width={230} height={56} rx={8} fill={color.track} stroke={color.ink} strokeWidth={3} />
        <text className="code" x={135} y={126} fontSize={32} fontWeight={700} textAnchor="middle" fill={color.ink}>{'pizza123'.slice(0, Math.floor(clamp((time - at('likely') - 0.6) / 0.25, 0, 8)))}</text>
      </Phone>
      <rect x={520} y={24} width={410} height={316} rx={8} fill="#fffefa" stroke={color.ink} strokeWidth={4} />
      {Array.from({ length: 19 * 14 }, (_, i) => <circle key={i} cx={542 + (i % 19) * 20.4} cy={46 + Math.floor(i / 19) * 21} r={3.4} fill={color.muted} />)}
      <circle cx={spot.x} cy={spot.y} r={62} fill="#fffefa" opacity={ramp(time, at('likely') + 2.6)} />
      <circle cx={spot.x} cy={spot.y} r={62} fill="none" stroke={color.sauce} strokeWidth={6} opacity={ramp(time, at('likely') + 2.6)} />
      {Array.from({ length: 60 }, (_, i) => {
        const [far, turn] = [Math.sqrt((i + 0.5) / 60) * 52, i * 2.4]
        return <circle key={i} cx={spot.x + Math.cos(turn) * far} cy={spot.y + Math.sin(turn) * far} r={5} fill={color.sauce} opacity={ramp(time, at('likely') + 2.8 + i * 0.035, 0.2)} />
      })}
    </g>
  )
}

function Chosen({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      <text x={28} y={424} fontSize={fitSize(w.possible, 26, 180)} fontWeight={650} fill={color.ink}>{w.possible}</text>
      <text x={230} y={426} fontSize={36} fontWeight={750} fill={color.ink} direction="ltr">{formatNumber((LETTERS + 10) ** 8, lang)}</text>
      <text x={28} y={498} fontSize={fitSize(w.chosen, 26, 190)} fontWeight={650} fill={color.sauce} opacity={ramp(time, at('likely') + 2.6)}>{w.chosen}</text>
      {POPULAR.map((text, i) => <Node key={text} x={320 + i * 222} y={488} width={200} height={56} size={29} text={text} mono fill="#fbe3df" ink={color.sauce} opacity={ramp(time, at('likely') + 2.8 + i * 0.7, 0.4)} />)}
    </g>
  )
}
