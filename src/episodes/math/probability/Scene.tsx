import { fill, formatNumber, percent, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Coin } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { CaseField, Cloud, decimals, Disk, Fraction, MaskPizza, WallSheet } from '../../../shop/ChanceParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import { Crowd, Monitor } from '../../../shop/Shelf'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

/** One day in a hundred, for each oven. */
const BROKEN = 0.01
const DAYS = 100
const BOTH = BROKEN * BROKEN
/** The day on which each oven is broken. */
const [DAY_ONE, DAY_TWO] = [63, 41]
const UP = 0.99

/** The chance of k or more times heads in n throws of a fair coin. */
function luck(n: number, k: number) {
  let term = -n * Math.LN2
  let sum = 0
  for (let i = 0; i <= n; i++) {
    if (i >= k) sum += Math.exp(term)
    term += Math.log((n - i) / (i + 1))
  }
  return sum
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  return (
    <>
      {time < at('field') ? <Ovens time={time} w={w} />
        : time < at('name') ? <Field time={time} w={w} />
        : time < at('write') ? <Scale time={time} w={w} lang={lang} />
        : time < at('use1') ? <Field time={time} w={w} />
        : time < at('use2') ? <Disks time={time} />
        : time < at('use3') ? <Services time={time} lang={lang} />
        : time < at('power') ? <Likes time={time} lang={lang} />
        : time < at('recap') ? <PowerCut time={time} w={w} />
        : <Field time={time} w={w} />}
      <Board>
        {time < at('second') ? <Hundred time={time} w={w} />
          : time < at('field') ? <TwoRows time={time} w={w} />
          : time < at('cross') ? <Product time={time} w={w} lang={lang} />
          : time < at('years') ? <Kinds time={time} w={w} lang={lang} />
          : time < at('name') ? <Years time={time} w={w} lang={lang} />
          : time < at('write') ? <Share time={time} lang={lang} />
          : time < at('use1') ? <Formula time={time} w={w} lang={lang} />
          : time < at('use2') ? <Copies time={time} w={w} lang={lang} />
          : time < at('use3') ? <Chain time={time} w={w} lang={lang} />
          : time < at('power') ? <Luck time={time} w={w} lang={lang} />
          : time < at('recap') ? <Wrong time={time} w={w} lang={lang} />
          : <Answer time={time} w={w} lang={lang} />}
      </Board>
      <Cut time={time} at={[at('field'), at('name'), at('write'), at('use1'), at('use2'), at('use3'), at('power'), at('recap')]} />
    </>
  )
}

/** The oven stops on the last day. Then there is a second one, still to be paid. */
function Ovens({ time, w }: { time: number; w: Words }) {
  const broken = ramp(time, at('open') + 2, 0.8)
  const second = ease(clamp((time - at('second') - 0.4) / 0.9))
  return (
    <g>
      <PlainWall tint="#ffe3b0" />
      <OvenAt x={250} scale={0.86} time={time} heat={1 - broken} smoke={broken} />
      {second > 0 && (
        <g transform={`translate(${(1 - second) * 420} 0)`}>
          <OvenAt x={700} scale={0.86} time={time} heat={1} />
        </g>
      )}
      <Person x={mix(620, 476, second)} y={362} look={OWNER} time={time} mood={broken > 0.5 ? -0.7 : 0.7} facing={second > 0.5 ? 1 : -1} arms={second > 0.5 ? 'point' : 'down'} />
      <Bubble x={mix(620, 476, second)} y={130} text={second > 0.4 ? '$ $ $ ?' : w.noPizza} size={25} opacity={broken * (second > 0.4 ? ramp(time, at('second') + 1.4) : 1)} />
    </g>
  )
}

function Hundred({ time, w }: { time: number; w: Words }) {
  const shown = clamp((time - at('open') - 0.3) / 3) * DAYS
  return (
    <g>
      {Array.from({ length: DAYS }, (_, i) => {
        const bad = i === DAY_ONE
        return i <= shown && <rect key={i} x={36 + (i % 25) * 23} y={392 + Math.floor(i / 25) * 33} width={19} height={27} rx={3} fill={bad ? color.sauce : '#a9d3bd'} />
      })}
      {shown > DAY_ONE && <Mark x={36 + (DAY_ONE % 25) * 23 + 9.5} y={392 + Math.floor(DAY_ONE / 25) * 33 + 13.5} ok={false} r={19} opacity={clamp((shown - DAY_ONE) / 5)} />}
      <text x={654} y={428} fontSize={30} fontWeight={700} fill={color.leaf}>{w.days}</text>
      <text x={654} y={494} fontSize={fitSize(`${w.dayIn} ${w.broken}`, 36, 290)} fontWeight={750} fill={color.sauce} opacity={ramp(time, at('open') + 3)}>{w.dayIn} {w.broken}</text>
    </g>
  )
}

function TwoRows({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {[w.one, w.two].map((name, k) => (
        <g key={k} opacity={k ? ramp(time, at('second') + 0.8) : 1}>
          <RowLabel y={424 + k * 74}>{name}</RowLabel>
          {Array.from({ length: 50 }, (_, i) => {
            const bad = i === Math.floor([DAY_ONE, DAY_TWO][k]! / 2)
            return <rect key={i} x={170 + i * 8.6} y={394 + k * 74} width={6.6} height={44} rx={1.5} fill={bad ? color.sauce : '#a9d3bd'} />
          })}
          <text x={616} y={426 + k * 74} fontSize={27} fontWeight={700} fill={color.sauce}>{w.dayIn}</text>
        </g>
      ))}
      <Node x={846} y={452} width={176} height={104} size={34} text={`${w.both}: ?`} fill="#fff" stroke={color.ink} dashed opacity={ramp(time, at('second') + 3)} />
    </g>
  )
}

const FIELD = { x: 318, y: 26, cell: 3.2 }

/** The big field of all cases, and a lens on the place where the two days cross. */
function Field({ time, w }: { time: number; w: Words }) {
  const first = time < at('name')
  const shown = first ? clamp((time - at('field') - 1) / 3.4) : 1
  const across = first ? ease(clamp((time - at('cross') - 0.3) / 1)) : 1
  const down = first ? ease(clamp((time - at('cross') - 1.3) / 1)) : 1
  const lens = first ? ramp(time, at('cross') + 2.8, 0.6) : 1
  const spot = [FIELD.x + (DAY_ONE + 0.5) * FIELD.cell, FIELD.y + (DAY_TWO + 0.5) * FIELD.cell] as const
  const plate = during(script, time, 'recap')
  return (
    <g>
      <PlainWall tint="#d6e6c8" />
      <CaseField {...FIELD} column={DAY_ONE} row={DAY_TWO} across={across} down={down} shown={shown} />
      <g>
        <Node x={150} y={70} width={210} height={50} size={27} text={`${w.one} →`} fill={color.sauce} ink="#fff" />
        <text x={150} y={122} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.days}</text>
        <Node x={150} y={236} width={210} height={50} size={27} text={`${w.two} ↓`} fill={color.sauce} ink="#fff" />
        <text x={150} y={288} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.days}</text>
      </g>
      {lens > 0 && (
        <g opacity={lens}>
          <circle cx={spot[0]} cy={spot[1]} r={13} fill="none" stroke={color.ink} strokeWidth={4} />
          <path d={`M${spot[0] + 13} ${spot[1] - 5}L712 122M${spot[0] + 13} ${spot[1] + 5}L712 216`} stroke={color.ink} strokeWidth={3} />
          <g transform="translate(804 168)">
            <circle r={106} fill="#fffefa" stroke={color.ink} strokeWidth={9} />
            {[-1, 0, 1].flatMap((r) => [-1, 0, 1].map((c) => (
              <rect key={`${r}${c}`} x={c * 48 - 22} y={r * 48 - 22} width={44} height={44} rx={5} fill={r === 0 && c === 0 ? color.ink : c === 0 || r === 0 ? color.sauce : '#a5d3ba'} />
            )))}
            <Mark x={0} y={0} ok={false} r={19} />
          </g>
          <text x={804} y={318} fontSize={fitSize(w.bothBroken, 28, 250)} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={1 - plate}>{w.bothBroken}</text>
        </g>
      )}
      <Plate x={804} y={318} size={36} text="Probability" opacity={plate} />
    </g>
  )
}

function Product({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('field') + d, 0.5)
  return (
    <g direction="ltr">
      <Node x={150} y={454} width={150} height={88} size={52} text={`${DAYS}`} fill={color.sauce} ink="#fff" opacity={show(0.4)} />
      <text x={270} y={470} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={show(1.6)}>×</text>
      <Node x={390} y={454} width={150} height={88} size={52} text={`${DAYS}`} fill={color.sauce} ink="#fff" opacity={show(1.6)} />
      <text x={510} y={470} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={show(4)}>=</text>
      <text x={556} y={474} fontSize={60} fontWeight={750} fill={color.leaf} opacity={show(4)}>{formatNumber(DAYS * DAYS, lang)}</text>
      <text x={766} y={472} fontSize={fitSize(w.squares, 34, 160)} fontWeight={700} fill={color.leaf} opacity={show(4)}>{w.squares}</text>
    </g>
  )
}

function Kinds({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const kinds = [
    [w.none, (DAYS - 1) ** 2, '#cfe6da', color.ink, 0], [w.onlyOne, DAYS - 1, color.sauce, '#fff', 0.8],
    [w.onlyTwo, DAYS - 1, color.sauce, '#fff', 1.8], [w.bothBroken, 1, color.ink, '#fff', 3],
  ] as const
  return (
    <g>
      {kinds.map(([name, n, tone, ink, d], i) => (
        <g key={i} opacity={ramp(time, at('cross') + d, 0.4)}>
          <Node x={130 + i * 234} y={440} width={i === 3 ? 124 : 164} height={82} size={46} text={formatNumber(n, lang)} fill={tone} ink={ink} />
          <text x={130 + i * 234} y={512} fontSize={fitSize(name, 25, 216)} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
        </g>
      ))}
    </g>
  )
}

/** Twenty-seven years in a row. The last one has the day without pizza. */
function Years({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const years = Math.floor(1 / BOTH / 365.25)
  const shown = clamp((time - at('years') - 1.2) / 3) * years
  return (
    <g>
      <text x={40} y={424} fontSize={36} fontWeight={750} fill={color.ink} direction="ltr">1 / {formatNumber(DAYS * DAYS, lang)}</text>
      <text x={920} y={424} fontSize={36} fontWeight={750} textAnchor="end" fill={color.sauce} opacity={ramp(time, at('years') + 3.8)}>≈ {years} {w.years}</text>
      {Array.from({ length: years }, (_, i) => i < shown && (
        <g key={i}>
          <rect x={40 + i * 32.6} y={452} width={28} height={60} rx={4} fill={i === years - 1 ? color.sauce : '#a9d3bd'} />
          <path d={`M${40 + i * 32.6} 466h28`} stroke="#fff" strokeWidth={3} />
          <text x={54 + i * 32.6} y={498} fontSize={20} fontWeight={700} textAnchor="middle" fill={i === years - 1 ? '#fff' : color.ink}>{i + 1}</text>
        </g>
      ))}
    </g>
  )
}

/** Where the pointer stands on the way from 0 to 1. */
const pointer = (time: number) => {
  const t = time - at('name')
  return t < 2.4 ? 0.5 : t < 3.6 ? mix(0.5, 0, ease(clamp((t - 2.4) / 0.8))) : mix(0, 1, ease(clamp((t - 4.2) / 1)))
}

/** A long ruler from never to always. */
function Scale({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const x = (p: number) => 120 + p * 720
  const p = pointer(time)
  return (
    <g>
      <PlainWall tint="#ffe3b0" />
      <Plate x={480} y={52} size={42} text="Probability" opacity={ramp(time, at('name') + 0.3)} />
      <rect x={60} y={246} width={840} height={26} rx={6} fill={color.woodDark} />
      <rect x={60} y={238} width={840} height={16} rx={6} fill={color.wood} />
      <path d={Array.from({ length: 11 }, (_, i) => `M${x(i / 10)} 272v${i % 5 ? 14 : 24}`).join('')} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      {[0, 0.5, 1].map((v) => <text key={v} x={x(v)} y={332} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink}>{formatNumber(v, lang)}</text>)}
      <Plate x={x(0)} y={136} size={28} text={w.never} fill={color.sauce} />
      <Plate x={x(1)} y={136} size={28} text={w.always} fill={color.leaf} />
      <Coin x={x(0.5)} y={136} r={34} />
      <g transform={`translate(${x(p)} 236)`}>
        <path d="M0 0L-24-44H24Z" fill={color.ink} stroke="#fffefa" strokeWidth={4} strokeLinejoin="round" />
      </g>
    </g>
  )
}

function Share({ time, lang }: { time: number; lang: Lang }) {
  const n = Math.round(pointer(time) * DAYS)
  return (
    <g>
      {Array.from({ length: DAYS }, (_, i) => <rect key={i} x={40 + (i % 25) * 23} y={392 + Math.floor(i / 25) * 33} width={19} height={27} rx={3} fill={i < n ? color.leaf : color.track} stroke={i < n ? color.counter : color.muted} strokeWidth={1.5} />)}
      <Fraction x={704} y={455} top={`${n}`} bottom={`${DAYS}`} size={42} />
      <text x={776} y={470} fontSize={46} fontWeight={750} fill={color.ink} direction="ltr">= {formatNumber(n / DAYS, lang)}</text>
    </g>
  )
}

function Formula({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('write') + d, 0.5)
  const small = decimals(BROKEN, 2, lang)
  const cells = [
    { x: 172, top: `P(1 ${w.and} 2)`, low: decimals(BOTH, 4, lang), tone: color.ink, d: 0.4, low_d: 5.4 },
    { x: 350, top: '=', low: '=', tone: color.ink, d: 2.4, low_d: 5.4 },
    { x: 494, top: 'P(1)', low: small, tone: color.sauce, d: 2.4, low_d: 3.8 },
    { x: 640, top: '×', low: '×', tone: color.ink, d: 2.8, low_d: 4.3 },
    { x: 780, top: 'P(2)', low: small, tone: color.sauce, d: 2.8, low_d: 4.6 },
  ]
  return (
    <g direction="ltr" fontWeight={750} textAnchor="middle">
      {cells.map((c) => (
        <g key={c.x} fill={c.tone}>
          <text x={c.x} y={434} fontSize={fitSize(c.top, 48, 270)} opacity={show(c.d)}>{c.top}</text>
          <text x={c.x} y={508} fontSize={44} opacity={show(c.low_d)}>{c.low}</text>
        </g>
      ))}
    </g>
  )
}

/** One photo on three disks. A disk breaks, and the photo comes from another one. */
function Disks({ time }: { time: number }) {
  const broken = ramp(time, at('use1') + 3, 0.4)
  const back = ease(clamp((time - at('use1') - 4.2) / 1.2))
  const copied = (i: number) => ease(clamp((time - at('use1') - 0.4 - i * 0.6) / 0.8))
  const photo = (x: number, y: number, size: number, opacity = 1) => (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <rect x={-32} y={-26} width={64} height={52} rx={4} fill="#fffefa" stroke={color.ink} strokeWidth={3} />
      <rect x={-26} y={-20} width={52} height={40} fill="#9fcfe8" />
      <path d="M-26 20L-8-4L6 12L14 4L26 20Z" fill={color.leaf} />
      <circle cx={14} cy={-9} r={6} fill="#f2b632" />
    </g>
  )
  const disk = (i: number) => 470 + i * 160
  return (
    <g>
      <rect width={960} height={368} fill="#cfe6f2" />
      <rect y={330} width={960} height={38} fill="#a9cbb0" />
      <Cloud x={632} y={176} size={1.5} />
      <Phone x={90} y={50} width={160} height={250} fill="#eaf5fb">
        {photo(80, 104, 1.8)}
        <path d="M80 176v40M62 198l18 20l18-20" stroke={color.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={back} />
        <Mark x={80} y={104} ok r={26} opacity={ramp(back, 0.95, 0.05)} />
      </Phone>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Disk x={disk(i)} y={266} time={time} broken={i === 0 ? broken : 0} />
          {photo(mix(170, disk(i), copied(i)), mix(154, 126, copied(i)), mix(1.8, 0.8, copied(i)), copied(i) > 0 ? (i === 0 ? 1 - broken * 0.75 : 1) : 0)}
        </g>
      ))}
      {back > 0 && back < 1 && photo(mix(disk(1), 170, back), mix(126, 154, back) - Math.sin(back * Math.PI) * 60, mix(0.8, 1.8, back))}
    </g>
  )
}

function Copies({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      <text x={28} y={414} fontSize={fitSize(w.lost, 25, 110)} fontWeight={650} fill={color.inkSoft}>{w.photo}</text>
      <text x={28} y={490} fontSize={25} fontWeight={650} fill={color.sauce}>{w.lost}</text>
      {[1, 2, 3].map((n, i) => {
        const text = fill(w.oneIn, { n: formatNumber(Math.round(1 / BROKEN ** n), lang) }).replace('100’da', '100’de')
        return (
          <g key={n} opacity={ramp(time, at('use1') + 0.6 + i * 1.8, 0.4)}>
            {Array.from({ length: n }, (_, k) => <rect key={k} x={[246, 482, 762][i]! - n * 19 + k * 38 + 3} y={388} width={32} height={34} rx={5} fill="#4d6266" />)}
            {Array.from({ length: n }, (_, k) => <circle key={k} cx={[246, 482, 762][i]! - n * 19 + k * 38 + 19} cy={405} r={10} fill="#dfe8ea" />)}
            <Node x={[246, 482, 762][i]!} y={478} width={[180, 230, 290][i]} height={70} size={36} text={text} fill={i === 2 ? color.leaf : color.track} ink={i === 2 ? '#fff' : color.ink} />
          </g>
        )
      })}
    </g>
  )
}

const checked = (time: number) => clamp((time - at('use2') - 1.2) / 0.42, 0, 10)

/** Ten services behind one page. Each is up 99% of the time. */
function Services({ time, lang }: { time: number; lang: Lang }) {
  const n = checked(time)
  const spot = (i: number) => [500 + (i % 5) * 96, i < 5 ? 106 : 250] as const
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      <Bench x={24} width={360} />
      <Monitor x={204} y={260} width={290} height={174}>
        <rect width={290} height={34} fill={color.counter} />
        <circle cx={22} cy={17} r={7} fill="#fff" />
        <rect x={18} y={50} width={118} height={106} rx={6} fill="#ffe2a8" />
        <MaskPizza x={77} y={103} r={42} mask={0b11} />
        {[0, 1, 2].map((i) => <rect key={i} x={154} y={54 + i * 32} width={[116, 92, 104][i]} height={16} rx={5} fill={color.track} />)}
      </Monitor>
      <path d="M362 152H430M430 106V250M430 106H884M430 250H884" stroke={color.ink} strokeWidth={6} strokeLinejoin="round" fill="none" />
      {Array.from({ length: 10 }, (_, i) => {
        const [x, y] = spot(i)
        const seen = clamp(n - i)
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-41} y={-46} width={82} height={92} rx={9} fill="#33474b" stroke={color.ink} strokeWidth={3} />
            <rect x={-31} y={-35} width={62} height={10} rx={3} fill="#5d7378" />
            <circle cx={24} cy={-30} r={4} fill="#6fd39a" />
            <text y={14} fontSize={fitSize(percent(99, lang), 27, 74)} fontWeight={700} textAnchor="middle" fill="#fff" opacity={0.35 + seen * 0.65}>{percent(99, lang)}</text>
            <rect x={-30} y={26} width={60 * seen} height={8} rx={4} fill="#6fd39a" />
          </g>
        )
      })}
    </g>
  )
}

function Chain({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const n = checked(time)
  return (
    <g>
      <text x={24} y={418} fontSize={fitSize(w.chain, 25, 126)} fontWeight={650} fill={color.ink}>{w.chain}</text>
      <path d="M160 398H740" stroke={color.muted} strokeWidth={3} strokeDasharray="8 8" />
      {Array.from({ length: 11 }, (_, i) => {
        const up = UP ** i
        // The chart starts at 85%, or the steps would be too small to see.
        const high = ((up - 0.85) / 0.15) * 102
        return n >= i && (
          <g key={i}>
            <rect x={164 + i * 53} y={500 - high} width={42} height={high} rx={3} fill={i === 10 ? color.sauce : '#6f9fbf'} />
            <text x={185 + i * 53} y={526} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{i}</text>
          </g>
        )
      })}
      <Node x={850} y={452} width={166} height={88} size={44} text={percent(Math.round(1000 * UP ** Math.floor(n)) / 10, lang)} fill={n >= 10 ? color.sauce : color.track} ink={n >= 10 ? '#fff' : color.ink} />
    </g>
  )
}

/** Six of ten heads on one side, 600 of 1,000 dots on the other. */
function Likes({ time, lang }: { time: number; lang: Lang }) {
  const right = ramp(time, at('use3') + 4, 0.6)
  const heart = (x: number, y: number, size: number) => <path transform={`translate(${x} ${y}) scale(${size})`} d="M0 10C-22-6-14-20-5-18Q-1-17 0-12Q1-17 5-18C14-20 22-6 0 10Z" fill={color.sauce} />
  return (
    <g>
      <PlainWall tint="#e6dcf2" />
      <WallSheet x={40} y={24} width={420} height={312} />
      {Array.from({ length: 10 }, (_, i) => {
        const [x, y] = [100 + (i % 5) * 76, i < 5 ? 150 : 254]
        const yes = i < 6
        return (
          <g key={i} opacity={yes ? 1 : 0.55}>
            <GuestHead x={x} y={y} look={i} r={25} />
            {yes && ramp(time, at('use3') + 0.5 + i * 0.2, 0.2) > 0.5 && heart(x + 24, y - 30, 1)}
          </g>
        )
      })}
      <text x={250} y={78} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink} direction="ltr">6 / 10</text>
      <g opacity={right}>
        <WallSheet x={500} y={24} width={420} height={312} />
        <text x={710} y={78} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink} direction="ltr">600 / {formatNumber(1000, lang)}</text>
        <Crowd x={536} y={104} count={600} columns={40} step={9} tone={color.sauce} />
        <Crowd x={536} y={239} count={400} columns={40} step={9} tone="#c3cfcb" />
      </g>
    </g>
  )
}

/** How often a coin would do the same. Every bar is one number of hearts. */
function Luck({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const easy = luck(10, 6)
  const both = [
    { n: 10, x: 34, show: at('use3') + 1.6, text: `≈ ${percent(Math.round(easy * 100), lang)}`, note: w.easily, tone: color.sauce },
    { n: 1000, x: 500, show: at('use3') + 4.4, text: `< ${percent(0.1, lang)}`, note: w.hardly, tone: color.leaf },
  ]
  return (
    <g>
      {both.map(({ n, x, show, text, note, tone }) => {
        const bars = Array.from({ length: 41 }, (_, i) => i / 40).filter((p) => Number.isInteger(p * n + 1e-9) || n > 10)
        const high = (p: number) => Math.exp(-2 * n * (p - 0.5) ** 2) * 92
        return (
          <g key={n} opacity={ramp(time, show)}>
            <path d={`M${x} 496H${x + 246}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
            {(n === 10 ? Array.from({ length: 11 }, (_, i) => i / 10) : bars).map((p) => (
              <rect key={p} x={x + 6 + p * 220} y={494 - Math.max(1, high(p))} width={n === 10 ? 16 : 5} height={Math.max(1, high(p))} fill={p >= 0.6 - 1e-9 ? tone : '#b9c7c3'} />
            ))}
            <path d={`M${x + 3 + 0.6 * 220} 394V508`} stroke={color.ink} strokeWidth={3} strokeDasharray="7 6" />
            <text x={x + 12 + 0.6 * 220} y={526} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.ink}>{percent(60, lang)}</text>
            <text x={x + 262} y={446} fontSize={36} fontWeight={750} fill={tone} direction="ltr">{text}</text>
            <text x={x + 262} y={484} fontSize={fitSize(note, 26, 178)} fontWeight={650} fill={color.ink}>{note}</text>
          </g>
        )
      })}
    </g>
  )
}

/** One cable for both ovens. */
function PowerCut({ time, w }: { time: number; w: Words }) {
  const off = ramp(time, at('power') + 3.6, 0.3)
  const flash = time > at('power') + 3.4 && time < at('power') + 3.9
  return (
    <g>
      <PlainWall tint="#ffe3b0" />
      <OvenAt x={250} scale={0.8} time={time} heat={1 - off} />
      <OvenAt x={730} scale={0.8} time={time} heat={1 - off} />
      <path d="M490 26V74M490 74H250V130M490 74H730V130" stroke={off > 0.5 ? '#6b7a77' : color.ink} strokeWidth={10} strokeLinejoin="round" fill="none" />
      <g transform="translate(490 74)">
        <rect x={-42} y={-40} width={84} height={80} rx={9} fill="#fffefa" stroke={color.ink} strokeWidth={5} />
        <path d="M8-28L-16 4H0L-8 28L16-6H0Z" fill={off > 0.5 ? color.muted : '#f2b632'} stroke={color.ink} strokeWidth={3} strokeLinejoin="round" />
      </g>
      <Person x={490} y={362} look={OWNER} time={time} mood={off > 0.5 ? -0.8 : 0.7} />
      <Plate x={592} y={36} size={23} text={w.power} fill={off > 0.5 ? color.sauce : color.leaf} />
      <rect width={960} height={368} fill="#0d231e" opacity={off * 0.35} />
      {flash && <path d="M530 40l34-22M534 78h44M448 40l-34-22M446 78h-44" stroke="#f2b632" strokeWidth={8} strokeLinecap="round" />}
      <Mark x={250} y={46} ok={off < 0.5} r={26} />
      <Mark x={730} y={46} ok={off < 0.5} r={26} />
    </g>
  )
}

function Wrong({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('power') + d, 0.5)
  const small = decimals(BROKEN, 2, lang)
  return (
    <g direction="ltr">
      <g opacity={show(0.4)}>
        <Node x={230} y={434} width={360} height={76} size={40} text={`${small} × ${small}`} fill="#fbe3df" ink={color.sauce} />
        <Mark x={438} y={434} ok={false} r={24} opacity={show(4)} />
      </g>
      <g opacity={show(3.8)}>
        <RowLabel y={512}>{w.power}</RowLabel>
        <Arrow from={[176, 503]} to={[250, 503]} />
        <text x={272} y={513} fontSize={27} fontWeight={700} fill={color.sauce}>{w.bothBroken}</text>
      </g>
      <g opacity={show(3.8)}>
        <circle cx={690} cy={454} r={64} fill={color.sauce} opacity={0.75} />
        <circle cx={724} cy={454} r={64} fill={color.sauce} opacity={0.75} />
        <text x={606} y={400} fontSize={26} fontWeight={750} textAnchor="end" fill={color.sauce}>{w.one}</text>
        <text x={806} y={400} fontSize={26} fontWeight={750} fill={color.sauce}>{w.two}</text>
        <circle cx={707} cy={454} r={15} fill={color.ink} />
      </g>
    </g>
  )
}

function Answer({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('recap') + d, 0.5)
  return (
    <g>
      <g opacity={show(1.4)}>
        <text x={300} y={432} fontSize={fitSize(w.mean, 34, 380)} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.mean}</text>
        <path d="M100 454H500" stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
        <text x={300} y={504} fontSize={fitSize(w.cases, 34, 380)} fontWeight={700} textAnchor="middle" fill={color.leaf}>{w.cases}</text>
      </g>
      <g opacity={show(3)}>
        <text x={560} y={472} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
        <text x={730} y={432} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.sauce}>1</text>
        <path d="M626 454H834" stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
        <text x={730} y={508} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.leaf}>{formatNumber(DAYS * DAYS, lang)}</text>
      </g>
    </g>
  )
}
