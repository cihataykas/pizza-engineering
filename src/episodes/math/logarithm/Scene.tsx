import { fill, formatNumber, lower, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Chip, ComboPizza, COMBOS, DESK_Y, Formula, Workroom } from '../../../shop/NumberParts'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import { WallClock } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const PIZZAS = 16
/** What is left after each round, down to one. An odd one out has no partner and simply stays. */
function halves(count: number): number[] {
  return count <= 1 ? [count] : [count, ...halves(Math.ceil(count / 2))]
}
const rounds = (count: number) => halves(count).length - 1
const MILLION = halves(1_000_000)

/** How good each pizza is. The better one of two always stays. */
const TASTE = Array.from({ length: 32 }, (_, i) => (i * 13 + 5) % 32)
const best = (level: number, i: number): number => {
  if (level === 0) return i
  const [a, b] = [best(level - 1, i * 2), best(level - 1, i * 2 + 1)]
  return TASTE[a]! > TASTE[b]! ? a : b
}

const INDEX = [1_000_000, 10_000, 100, 1] as const
const VALUES = [10, 1000, 100_000] as const
const TOP = 1_000_000
const PURPLE = '#7a4f9c'

export function Scene({ time, lang }: SceneProps) {
  const part = { time, lang, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('halve') ? <Hall {...part} />
        : time < at('million') || time >= at('recap') ? <Contest {...part} />
        : time < at('name') ? <LongWay {...part} />
        : time < at('write') ? <Strip time={time} />
        : time < at('use1') ? <UpAndDown {...part} />
        : time < at('use2') ? <Index {...part} />
        : time < at('use3') ? <TwoCharts {...part} />
        : time < at('share') ? <Quake {...part} />
        : <OneByOne {...part} />}
      <Plate x={112} y={44} size={27} text="Logarithm" opacity={show('name', 'use1') + show('recap')} />
      <Board>
        {time < at('ask') ? <Pairs time={time} />
          : time < at('halve') ? <HowMany {...part} />
          : time < at('plus') ? <Steps time={time} start={at('halve') + 0.6} pace={1} w={part.w} />
          : time < at('million') ? <OneMore {...part} />
          : time < at('name') ? <FewRounds {...part} />
          : time < at('write') ? <Count time={time} />
          : time < at('use1') ? <Turned time={time} />
          : time < at('use2') ? <ThreeSteps {...part} />
          : time < at('use3') ? <TimesTen {...part} />
          : time < at('share') ? <Scale {...part} />
          : time < at('recap') ? <Shares {...part} />
          : <Steps time={time} start={at('recap')} pace={0.6} w={part.w} />}
      </Board>
      <Cut time={time} at={[at('halve'), at('million'), at('name'), at('write'), at('use1'), at('use2'), at('use3'), at('share'), at('recap')]} />
    </>
  )
}

function Hall({ time, w }: Part) {
  const ask = time >= at('ask')
  const hour = 7 + (ask ? clamp((time - at('ask') - 1) / 4) * 3 : 0)
  return (
    <g>
      <PlainWall tint="#efc9a4" />
      <path d="M0 14Q120 56 240 14T480 14T720 14T960 14" stroke={color.ink} strokeWidth={3} fill="none" />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${18 + i * 60} ${30 + Math.sin(i * 1.57) * 6}h34l-17 32Z`} fill={[color.sauce, color.cheese, color.leaf, '#3f66ad'][i % 4]} />)}
      <Plate x={480} y={96} size={34} text={w.contest} />
      <g opacity={ask ? 1 : 0}>
        <WallClock x={848} y={122} hour={Math.floor(hour)} minute={(hour % 1) * 60} r={52} />
        <Chip x={848} y={208} size={24} text={w.close} fill="#fbe3df" ink={color.sauce} width={210} opacity={ramp(time, at('ask') + 3)} />
      </g>
      <Person x={96} y={362} look={OWNER} time={time} arms="point" mood={0.8} />
      <Bubble x={98} y={150} shift={26} size={24} text={w.best} opacity={ramp(time, at('open') + 0.6) * (ask ? 0 : 1)} />
      {!ask && <Person x={878} y={362} look={1} time={time} facing={-1} arms="wave" mood={1} />}
      <path d="M190 252H790L816 330H164Z" fill="#fffdf6" />
      <path d="M164 330H816V346H164Z" fill="#d8dfdc" />
      <path d="M210 346V362M770 346V362" stroke={color.woodDark} strokeWidth={14} />
      {Array.from({ length: PIZZAS }, (_, i) => {
        const [c, r] = [i % 8, Math.floor(i / 8)]
        return (
          <g key={i} transform={`translate(${mix(224, 208, r) + c * mix(73, 77.5, r)} ${272 + r * 38}) scale(1 0.62)`} opacity={ramp(time, at('open') + 0.2 + i * 0.1, 0.25)}>
            <ellipse rx={34} ry={34} fill="#e3e9e7" />
            <ComboPizza x={0} y={0} r={29} {...COMBOS[(i * 3) % 8]!} />
          </g>
        )
      })}
    </g>
  )
}

/** Eight pairs. In each pair the better one stays. */
function Pairs({ time }: { time: number }) {
  return (
    <g>
      {Array.from({ length: 8 }, (_, k) => {
        const x = 66 + k * 118
        const start = at('open') + 2.4 + k * 0.2
        const winner = best(1, k)
        return (
          <g key={k}>
            <rect x={x - 54} y={386} width={108} height={138} rx={12} fill={color.track} />
            {[k * 2, k * 2 + 1].map((i) => {
              const out = i === winner ? 0 : ramp(time, start + 1.4)
              return (
                <g key={i}>
                  <ComboPizza x={x - 8} y={421 + (i % 2) * 68} r={27} {...COMBOS[(i * 3) % 8]!} opacity={1 - out * 0.65} />
                  <Mark x={x + 34} y={421 + (i % 2) * 68} r={13} ok={i === winner} opacity={ramp(time, start + 1.4)} />
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

function HowMany({ time, w }: Part) {
  return (
    <g>
      <Node x={130} y={450} width={170} height={90} size={56} text={`${PIZZAS}`} fill={color.cheese} stroke="#d9930d" />
      {[0, 1, 2, 3].map((i) => {
        const t = ramp(time, at('ask') + 0.6 + i * 0.7)
        return (
          <g key={i} opacity={t}>
            <Arrow from={[226 + i * 138, 450]} to={[276 + i * 138, 450]} width={7} />
            <Node x={322 + i * 138} y={450} width={76} height={76} size={44} text="?" fill={color.track} ink={color.sauce} />
          </g>
        )
      })}
      <text x={530} y={520} fontSize={fitSize(`${w.rounds}: ?`, 29, 300)} fontWeight={700} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('ask') + 1.6)}>{w.rounds}: ?</text>
      <Node x={880} y={450} width={100} height={90} size={56} text="1" fill={color.leaf} ink="#fff" />
    </g>
  )
}

/** The whole contest as a tree: the pizzas stand below, the winner is at the top. */
function Contest({ time, w }: Part) {
  const plus = time >= at('plus') && time < at('million')
  const recap = time >= at('recap')
  const levels = plus ? 5 : 4
  const [left, width] = plus ? [196, 752] : [210, 730]
  const gap = plus ? 60 : 72
  const floor = plus ? 340 : 330
  const radius = (level: number) => (plus ? [10.5, 17, 21, 24, 25, 27] : [19, 24, 28, 29, 32])[level]!
  const start = recap ? at('recap') + 0.3 : plus ? at('plus') + 0.4 : at('halve') + 0.6
  const pace = recap ? 0.6 : 1
  const spot = (level: number, i: number) => [left + ((i + 0.5) / 2 ** (levels - level)) * width, floor - level * gap] as const
  /** With 32 only the lowest round is new. The other four are known already. */
  const played = (level: number) => (plus ? (level === 1 ? ramp(time, start + 1.6, 0.8) : ramp(time, start + 3 + level * 0.12, 0.3)) : ramp(time, start + (level - 1) * pace, Math.min(0.6, pace)))
  return (
    <g>
      <PlainWall tint="#efc9a4" />
      {plus && <rect x={left - 12} y={floor - gap + 24} width={width + 20} height={gap - 2} rx={10} fill="#fff2c4" stroke="#d9930d" strokeWidth={4} />}
      {Array.from({ length: levels }, (_, k) => k + 1).map((level) => (
        <g key={level}>
          {Array.from({ length: 2 ** (levels - level + 1) }, (_, i) => {
            const [from, to] = [spot(level - 1, i), spot(level, Math.floor(i / 2))]
            const wins = best(level, Math.floor(i / 2)) === best(level - 1, i)
            const mid = (from[1] + to[1]) / 2
            return <path key={i} d={`M${from.join(' ')}V${mid}H${to[0]}V${to[1]}`} stroke={wins ? color.leaf : '#c4ab91'} strokeWidth={wins ? 5 : 3} fill="none" strokeLinejoin="round" opacity={played(level)} />
          })}
        </g>
      ))}
      {Array.from({ length: levels + 1 }, (_, level) => (
        <g key={level}>
          {Array.from({ length: 2 ** (levels - level) }, (_, i) => {
            const [x, y] = spot(level, i)
            const who = best(level, i)
            const out = level < levels && best(level + 1, Math.floor(i / 2)) !== who ? played(level + 1) : 0
            return <ComboPizza key={i} x={x} y={y} r={radius(level)} {...COMBOS[(who * 3) % 8]!} opacity={(level ? clamp(played(level) * 2 - 1) : 1) * (1 - out * 0.6)} />
          })}
        </g>
      ))}
      <g opacity={played(levels)}><Mark x={spot(levels, 0)[0] + 46} y={spot(levels, 0)[1]} r={17} ok /></g>
      <Person x={96} y={362} look={OWNER} time={time} arms="point" mood={0.9} />
      {plus && <Chip x={100} y={92} size={28} text={w.plusOne} fill={color.cheese} width={172} opacity={ramp(time, start + 1.8)} />}
    </g>
  )
}

/** 16, 8, 4, 2, 1, and the number of the round over each arrow. */
function Steps({ time, start, pace, w }: { time: number; start: number; pace: number; w: Words }) {
  return (
    <g>
      {halves(PIZZAS).map((n, i) => {
        const x = 90 + i * 194
        const t = i ? ramp(time, start + (i - 1) * pace + 0.2) : 1
        return (
          <g key={n} opacity={t}>
            <Node x={x} y={464} width={96} height={86} size={52} text={`${n}`} fill={n === 1 ? color.leaf : i ? color.track : color.cheese} ink={n === 1 ? '#fff' : color.ink} />
            {i > 0 && (
              <g>
                <Arrow from={[x - 142, 464]} to={[x - 54, 464]} width={7} />
                <text x={x - 98} y={436} fontSize={fitSize(fill(w.round, { n: i }), 25, 84)} fontWeight={700} textAnchor="middle" fill={PURPLE}>{fill(w.round, { n: i })}</text>
                <text x={x - 98} y={502} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.inkSoft}>÷2</text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

function OneMore({ time, w, lang }: Part) {
  return (
    <g>
      {[16, 32].map((n, k) => {
        const y = 418 + k * 72
        const start = at('plus') + (k ? 1.8 : 0.2)
        return (
          <g key={n} opacity={ramp(time, start)}>
            <Node x={86} y={y} width={112} height={56} size={40} text={`${n}`} fill={color.cheese} stroke="#d9930d" />
            <text x={166} y={y + 9} fontSize={fitSize(w.pizzas, 27, 120)} fontWeight={650} fill={color.ink}>{w.pizzas}</text>
            <Arrow from={[300, y]} to={[350, y]} width={6} />
            {Array.from({ length: rounds(n) }, (_, i) => <rect key={i} x={374 + i * 76} y={y - 26} width={66} height={52} rx={8} fill={i === 4 ? color.sauce : PURPLE} opacity={ramp(time, start + 0.3 + i * 0.25, 0.2)} />)}
            {Array.from({ length: rounds(n) }, (_, i) => <text key={`t${i}`} x={407 + i * 76} y={y + 11} fontSize={30} fontWeight={750} textAnchor="middle" fill="#fff" opacity={ramp(time, start + 0.3 + i * 0.25, 0.2)}>{i + 1}</text>)}
            <text x={934} y={y + 12} fontSize={fitSize(`${rounds(n)} ${lower(w.rounds, lang)}`, 34, 160)} fontWeight={750} textAnchor="end" fill={PURPLE}>{rounds(n)} {lower(w.rounds, lang)}</text>
          </g>
        )
      })}
    </g>
  )
}

const deep = (time: number) => clamp((time - at('million') - 1) / 3.2) * (MILLION.length - 1)
/** A million, halved again and again: twenty boxes until one is left. */
function LongWay({ time, lang }: Part) {
  const now = deep(time)
  return (
    <g>
      <PlainWall tint="#efc9a4" />
      <rect x={176} y={12} width={768} height={318} rx={12} fill={color.woodDark} />
      <rect x={185} y={21} width={750} height={300} rx={7} fill="#24433b" />
      {MILLION.map((n, i) => {
        const row = Math.floor(i / 7)
        const [x, y] = [i % 7 ? 263 + (i % 7) * 102.5 : 252, 58 + row * 101]
        const wide = i ? 96 : 122
        const on = now >= i
        return (
          <g key={i} opacity={on ? 1 : 0.18}>
            <rect x={x - wide / 2} y={y - 25} width={wide} height={50} rx={7} fill={i === 0 ? color.cheese : n === 1 ? '#9fdcb4' : '#fffdf6'} />
            <text x={x} y={y + 9} fontSize={fitSize(formatNumber(n, lang), 27, wide - 18)} fontWeight={750} textAnchor="middle" fill={color.ink}>{formatNumber(n, lang)}</text>
            <text x={x} y={y + 48} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.cheese}>{i || ''}</text>
          </g>
        )
      })}
      <Person x={92} y={362} look={OWNER} time={time} arms="point" mood={1} />
    </g>
  )
}

function FewRounds({ time, w, lang }: Part) {
  const rows = [[1000, rounds(1000), 0.2], [1_000_000, rounds(1_000_000), 1]] as const
  return (
    <g>
      {rows.map(([n, count, from], k) => {
        const y = 418 + k * 72
        const done = k ? Math.floor(deep(time) + 0.01) : Math.floor(clamp((time - at('million') - from) / 1.4) * count)
        return (
          <g key={n} opacity={ramp(time, at('million') + from)}>
            <Node x={128} y={y} width={208} height={54} size={36} text={formatNumber(n, lang)} fill={color.cheese} stroke="#d9930d" />
            <Tally x={262} y={y - 19} total={count} done={done} size={20} gap={5} fill={PURPLE} />
            <text x={934} y={y + 12} fontSize={fitSize(`${count} ${lower(w.rounds, lang)}`, 34, 150)} fontWeight={750} textAnchor="end" fill={PURPLE} opacity={done >= count ? 1 : 0}>{count} {lower(w.rounds, lang)}</text>
          </g>
        )
      })}
    </g>
  )
}

/** A strip of dough, 16 pieces long. A cut goes through the middle, again and again. */
function Strip({ time }: { time: number }) {
  const start = at('name') + 2
  const unit = 44
  return (
    <g>
      <PlainWall tint="#efc9a4" />
      <Person x={106} y={362} look={OWNER} time={time} arms="point" mood={0.8} />
      <rect x={206} y={90} width={734} height={236} rx={10} fill={color.wood} />
      <path d="M206 136H940M206 184H940M206 232H940M206 280H940" stroke={color.woodDark} strokeWidth={2} opacity={0.4} />
      {halves(PIZZAS).map((n, i) => {
        const y = 114 + i * 47
        const t = i ? ramp(time, start + (i - 1) * 1, 0.6) : 1
        return (
          <g key={n} opacity={t}>
            <rect x={222} y={mix(y - 47, y, i ? t : 1) - 17} width={n * unit} height={36} rx={9} fill={n === 1 ? '#9fdcb4' : '#f6e3b6'} stroke="#c9a45a" strokeWidth={3} />
            {Array.from({ length: n }, (_, k) => <circle key={k} cx={222 + (k + 0.5) * unit} cy={mix(y - 47, y, i ? t : 1) + 1} r={10} fill={color.sauce} />)}
            {n > 1 && <path d={`M${222 + (n * unit) / 2} ${y - 23}V${y + 25}`} stroke={color.ink} strokeWidth={5} strokeDasharray="7 6" opacity={ramp(time, start + i * 1 - 0.3, 0.3)} />}
          </g>
        )
      })}
    </g>
  )
}

function Count({ time }: { time: number }) {
  const start = at('name') + 2
  const cuts = Math.min(4, Math.max(0, Math.floor(time - start + 0.7)))
  return (
    <g>
      <Node x={110} y={454} width={130} height={92} size={58} text={`${PIZZAS}`} fill={color.cheese} stroke="#d9930d" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} opacity={0.2 + 0.8 * ramp(time, start + i, 0.3)}>
          <Arrow from={[196 + i * 112, 454]} to={[292 + i * 112, 454]} width={7} />
          <text x={242 + i * 112} y={434} fontSize={29} fontWeight={750} textAnchor="middle" fill={PURPLE}>÷2</text>
          <text x={242 + i * 112} y={500} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{i + 1}</text>
        </g>
      ))}
      <Node x={692} y={454} width={90} height={80} size={50} text="1" fill="#9fdcb4" opacity={0.3 + 0.7 * ramp(time, start + 3.4)} />
      <Node x={866} y={454} width={130} height={104} size={74} text={`${cuts}`} fill={PURPLE} ink="#fff" />
    </g>
  )
}

/** Up the stairs we double, down the stairs we halve. */
function UpAndDown({ time, w }: Part) {
  const start = at('write')
  const up = clamp((time - start - 1.6) / 2)
  const down = clamp((time - start - 4) / 2)
  const x = (i: number) => 250 + i * 138
  const y = (i: number) => 300 - i * 50
  return (
    <g>
      <PlainWall tint="#efc9a4" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={x(i) - 69} y={y(i)} width={138} height={346 - y(i)} fill={i % 2 ? '#c98d55' : '#b87c45'} />
          <rect x={x(i) - 69} y={y(i)} width={138} height={9} fill="#e4b27c" />
          <text x={x(i)} y={y(i) + 40} fontSize={36} fontWeight={750} textAnchor="middle" fill="#fff">{2 ** i}</text>
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => {
        const [a, b] = [clamp(up * 4 - i), clamp(down * 4 - (3 - i))]
        return (
          <g key={i}>
            {b === 0 && a > 0 && <g opacity={a}><Arrow from={[x(i) + 8, y(i) - 14]} to={[x(i + 1) - 26, y(i + 1) - 20]} width={6} stroke={color.leaf} /><text x={x(i) + 32} y={y(i) - 52} fontSize={28} fontWeight={750} textAnchor="middle" fill="#1d6f4f">×2</text></g>}
            {b > 0 && <g opacity={b}><Arrow from={[x(i + 1) - 26, y(i + 1) - 20]} to={[x(i) + 8, y(i) - 14]} width={6} stroke={PURPLE} /><text x={x(i) + 32} y={y(i) - 52} fontSize={28} fontWeight={750} textAnchor="middle" fill={PURPLE}>÷2</text></g>}
          </g>
        )
      })}
      <Chip x={400} y={56} size={26} text={down > 0 ? w.halving : w.doubling} fill={down > 0 ? '#ebe0f3' : '#d5efdf'} opacity={up > 0 ? 1 : 0} />
      <Person x={104} y={362} look={OWNER} time={time} arms="point" mood={0.8} />
    </g>
  )
}

function Turned({ time }: { time: number }) {
  const start = at('write')
  return (
    <g>
      <rect x={40} y={390} width={350} height={124} rx={16} fill="#d5efdf" stroke={color.leaf} strokeWidth={4} opacity={0.3 + 0.7 * ramp(time, start + 1.6)} />
      <Formula x={215} y={474} size={62} pieces={[{ text: '2' }, { text: '4', up: true, tone: PURPLE }, { text: ' = 16' }]} opacity={ramp(time, start + 1.6)} />
      <Arrow from={[416, 432]} to={[492, 432]} width={7} stroke={PURPLE} grow={ramp(time, start + 3.4)} />
      <Arrow from={[492, 474]} to={[416, 474]} width={7} stroke={color.leaf} grow={ramp(time, start + 3.8)} />
      <rect x={518} y={390} width={402} height={124} rx={16} fill="#ebe0f3" stroke={PURPLE} strokeWidth={4} opacity={0.3 + 0.7 * ramp(time, start + 3.6)} />
      <Formula x={719} y={472} size={62} pieces={[{ text: 'log' }, { text: '2', down: true, tone: '#a86c00' }, { text: ' 16 = ' }, { text: '4', tone: PURPLE }]} opacity={ramp(time, start + 3.6)} />
    </g>
  )
}

const stepAt = (i: number) => at('use1') + 1.2 + i * 1.5
/** The index is a tree. Every step keeps one part of a hundred. */
function Index({ time, lang }: Part) {
  const levels = [0, 1, 2]
  /** Which of the hundred parts we take. */
  const take = [37, 62, 18]
  const [left, width] = [250, 660]
  const y = (i: number) => 24 + i * 78
  return (
    <Workroom time={time} person={96} arms="point" desk={[190, 752]}>
      <rect x={228} y={6} width={704} height={300} rx={12} fill="#fffdf6" stroke={color.ink} strokeWidth={5} />
      {levels.map((i) => {
        const t = ramp(time, stepAt(i))
        const mark = left + ((take[i]! + 0.5) / 100) * width
        const shown = i === 0 ? 1 : ramp(time, stepAt(i - 1) + 0.6)
        return (
          <g key={i} opacity={shown}>
            <path d={Array.from({ length: 100 }, (_, k) => `M${left + k * (width / 100)} ${y(i)}h${width / 100 - 1.6}v34h${-(width / 100 - 1.6)}Z`).join('')} fill="#c3d4ea" />
            <rect x={mark - 4.5} y={y(i) - 5} width={9} height={44} rx={2} fill={color.sauce} opacity={t} />
            {i < 2 && t > 0 && <path d={`M${mark - 4} ${y(i) + 41}L${left} ${y(i + 1) - 3}H${left + width}L${mark + 4} ${y(i) + 41}Z`} fill="#f4b5a8" opacity={0.45 * t} />}
          </g>
        )
      })}
      <g opacity={ramp(time, stepAt(2) + 0.6)}>
        <Arrow from={[left + (18.5 / 100) * width, y(2) + 42]} to={[left + (18.5 / 100) * width, y(2) + 66]} width={5} stroke={color.sauce} />
        <rect x={left} y={258} width={width} height={36} rx={6} fill="#d5efdf" stroke={color.leaf} strokeWidth={3} />
        <text x={left + 16} y={284} fontSize={24} fontWeight={700} fill={color.ink}>{formatNumber(37 * 10_000 + 62 * 100 + 18 + 1, lang)}</text>
        <path d={`M${left + 180} 276H${left + 340}M${left + 370} 276H${left + 560}`} stroke={color.inkSoft} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
        <Mark x={left + width - 24} y={276} r={13} ok />
      </g>
    </Workroom>
  )
}

function ThreeSteps({ time, w, lang }: Part) {
  const xs = [130, 412, 658, 866]
  const widths = [220, 170, 120, 100]
  return (
    <g>
      {INDEX.map((n, i) => (
        <g key={n} opacity={i ? ramp(time, stepAt(i - 1) + 0.3) : 1}>
          <Node x={xs[i]!} y={456} width={widths[i]!} height={76} size={39} text={formatNumber(n, lang)} fill={n === 1 ? color.leaf : i ? color.track : color.cheese} ink={n === 1 ? '#fff' : color.ink} />
          {i > 0 && (
            <g>
              <Arrow from={[xs[i - 1]! + widths[i - 1]! / 2 + 8, 456]} to={[xs[i]! - widths[i]! / 2 - 8, 456]} width={7} />
              <text x={(xs[i - 1]! + widths[i - 1]! / 2 + xs[i]! - widths[i]! / 2) / 2} y={408} fontSize={fitSize(fill(w.step, { n: i }), 25, 130)} fontWeight={700} textAnchor="middle" fill={PURPLE}>{fill(w.step, { n: i })}</text>
              <text x={(xs[i - 1]! + widths[i - 1]! / 2 + xs[i]! - widths[i]! / 2) / 2} y={516} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>÷100</text>
            </g>
          )}
        </g>
      ))}
      <text x={130} y={522} fontSize={fitSize(w.rows, 25, 200)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.rows}</text>
    </g>
  )
}

/** The same three bars twice: with even steps, and with steps of ten times. */
function TwoCharts({ time, w, lang }: Part) {
  const start = at('use2')
  const [base, high] = [196, 156]
  const tones = ['#e6a417', color.leaf, color.sauce]
  const grow = (i: number, from: number) => ramp(time, start + from + i * 0.4)
  const logY = (v: number) => base - (Math.log10(v) / 6) * high
  return (
    <Workroom time={time} person={92} arms="point" desk={[176, 772]}>
      <Monitor x={350} y={DESK_Y} width={300} height={226}>
        <rect width={300} height={226} fill="#fffdf6" />
        <text x={286} y={26} fontSize={fitSize(w.normal, 22, 190)} fontWeight={700} textAnchor="end" fill={color.ink}>{w.normal}</text>
        {[0, 0.5, 1].map((k) => <path key={k} d={`M104 ${base - k * high}H290`} stroke="#dbe5e1" strokeWidth={3} />)}
        {[0, 500_000, TOP].map((v) => <text key={v} x={98} y={base - (v / TOP) * high + 7} fontSize={fitSize(formatNumber(v, lang), 20, 92)} textAnchor="end" fill={color.inkSoft}>{formatNumber(v, lang)}</text>)}
        {VALUES.map((v, i) => <rect key={v} x={122 + i * 58} y={base - Math.max(1, (v / TOP) * high * grow(i, 0.4))} width={40} height={Math.max(1, (v / TOP) * high * grow(i, 0.4))} fill={tones[i]} />)}
        {VALUES.slice(0, 2).map((v, i) => <Mark key={v} x={142 + i * 58} y={base - 22} r={12} ok={false} opacity={ramp(time, start + 1.8)} />)}
      </Monitor>
      <Monitor x={750} y={DESK_Y} width={330} height={226}>
        <rect width={330} height={226} fill="#fffdf6" />
        <text x={316} y={26} fontSize={fitSize(w.log, 22, 190)} fontWeight={700} textAnchor="end" fill={PURPLE}>{w.log}</text>
        {[0, 1, 2, 3, 4, 5, 6].map((k) => {
          const t = ramp(time, start + 2 + k * 0.25, 0.3)
          return (
            <g key={k} opacity={t}>
              <path d={`M116 ${base - (k / 6) * high}H316`} stroke="#d9cbe6" strokeWidth={3} />
              <text x={108} y={base - (k / 6) * high + 7} fontSize={20} fontWeight={600} textAnchor="end" fill={PURPLE}>{formatNumber(10 ** k, lang)}</text>
            </g>
          )
        })}
        {VALUES.map((v, i) => <rect key={v} x={136 + i * 62} y={mix(base, logY(v), grow(i, 4))} width={44} height={mix(0, base - logY(v), grow(i, 4))} fill={tones[i]} />)}
        {VALUES.map((v, i) => <Mark key={v} x={158 + i * 62} y={base + 16} r={11} ok opacity={grow(i, 4.4)} />)}
      </Monitor>
    </Workroom>
  )
}

function TimesTen({ time, lang }: Part) {
  const xs = [40, 122, 222, 344, 496, 674, 860]
  return (
    <g>
      {xs.map((x, k) => {
        const v = 10 ** k
        const mine = VALUES.findIndex((value) => value === v)
        return (
          <g key={k} opacity={ramp(time, at('use2') + 0.4 + k * 0.6)}>
            <Node x={x} y={466} width={[44, 58, 76, 96, 122, 144, 170][k]!} height={58} size={34} text={formatNumber(v, lang)} fill={mine >= 0 ? ['#f7d27a', '#bfe6cc', '#ffc2b7'][mine] : color.track} />
            {k > 0 && <text x={(x + xs[k - 1]!) / 2} y={418} fontSize={26} fontWeight={750} textAnchor="middle" fill={PURPLE}>×10</text>}
            <text x={x} y={526} fontSize={26} fontWeight={700} textAnchor="middle" fill={PURPLE}>{k}</text>
          </g>
        )
      })}
    </g>
  )
}

const quakeAt = (time: number) => (time < at('use3') + 2.6 ? 0 : 1)
/** The pen of the seismograph draws the same shaking, once small, once ten times larger. */
function Quake({ time, w }: Part) {
  const start = at('use3')
  const big = quakeAt(time)
  const line = (swing: number, from: number) => Array.from({ length: 121 }, (_, i) => i / 120).filter((t) => t <= clamp((time - from) / 1.8)).map((t) => {
    const strength = Math.exp(-((t - 0.42) ** 2) / 0.03)
    return `${(16 + t * 408).toFixed(1)} ${(-Math.sin(t * 118) * swing * strength).toFixed(2)}`
  }).join('L')
  return (
    <Workroom time={time} person={100} arms="point" mood={big ? -0.2 : 0.5} desk={[186, 760]}>
      <Phone x={246} y={34} width={176} height={256}>
        <rect width={176} height={256} fill={big ? '#f7d8d0' : '#fdf2d2'} />
        <text x={88} y={34} fontSize={fitSize(w.day, 24, 150)} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.day}</text>
        {[22, 42, 62].map((r, i) => <circle key={r} cx={88} cy={112} r={r} fill="none" stroke={big ? color.sauce : '#d9930d'} strokeWidth={5} opacity={0.9 - ((time * 1.2 + i * 0.33) % 1) * 0.7} />)}
        <circle cx={88} cy={112} r={9} fill={big ? color.sauce : '#d9930d'} />
        <text x={88} y={240} fontSize={62} fontWeight={750} textAnchor="middle" fill={big ? color.sauce : '#a86c00'}>{4 + big}</text>
      </Phone>
      <Monitor x={696} y={DESK_Y} width={440} height={226}>
        <rect width={440} height={226} fill="#fffdf6" />
        <path d={Array.from({ length: 11 }, (_, i) => `M${i * 44} 0V226`).join('')} stroke="#e8efec" strokeWidth={2} />
        <g transform="translate(0 38)">
          <path d={`M${line(6.5, start + 0.4) || '16 0'}`} stroke="#d9930d" strokeWidth={3} strokeLinejoin="round" fill="none" />
          <text x={16} y={-12} fontSize={26} fontWeight={750} fill="#a86c00">4</text>
        </g>
        <path d="M0 74H440" stroke="#c9d7d2" strokeWidth={2} />
        <g transform="translate(0 150)" opacity={big}>
          <path d={`M${line(65, start + 2.8) || '16 0'}`} stroke={color.sauce} strokeWidth={3} strokeLinejoin="round" fill="none" />
          <text x={16} y={-42} fontSize={26} fontWeight={750} fill={color.sauce}>5</text>
        </g>
      </Monitor>
    </Workroom>
  )
}

function Scale({ time, w, lang }: Part) {
  const start = at('use3')
  return (
    <g>
      <text x={24} y={502} fontSize={fitSize(w.shaking, 25, 130)} fontWeight={650} fill={color.ink}>{w.shaking}</text>
      {[4, 5, 6, 7].map((m, i) => {
        const x = 240 + i * 204
        const times = 10 ** i
        return (
          <g key={m} opacity={ramp(time, start + [0.4, 2.8, 4.4, 5][i]!)}>
            <Node x={x} y={420} width={76} height={62} size={40} text={`${m}`} fill={['#f7d27a', '#f3a58e', '#ea7f66', '#d8412f'][i]} ink={i === 3 ? '#fff' : color.ink} />
            <text x={x} y={504} fontSize={fitSize(formatNumber(times, lang), 40, 130)} fontWeight={750} textAnchor="middle" fill={color.ink}>{formatNumber(times, lang)}</text>
            {i > 0 && (
              <g>
                <text x={x - 102} y={414} fontSize={28} fontWeight={750} textAnchor="middle" fill={PURPLE}>+1</text>
                <Arrow from={[x - 146, 428]} to={[x - 56, 428]} width={5} stroke={PURPLE} />
                <text x={x - 102} y={500} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.sauce}>×10</text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

const gone = (time: number) => clamp((time - at('share') - 2.6) / 3.4) * 15
/** Now only one pizza leaves in each round. That takes long. */
function OneByOne({ time, w }: Part) {
  const out = gone(time)
  const hour = 7 + (out / 15) * 5
  return (
    <g>
      <PlainWall tint="#efc9a4" />
      <Person x={96} y={362} look={OWNER} time={time} mood={out > 8 ? -0.8 : 0.3} arms="down" />
      <rect x={200} y={300} width={600} height={16} rx={5} fill={color.wood} />
      <path d="M240 316V360M760 316V360" stroke={color.woodDark} strokeWidth={14} strokeLinecap="round" />
      <rect x={200} y={170} width={600} height={12} rx={4} fill={color.woodDark} />
      {Array.from({ length: PIZZAS }, (_, i) => {
        const [c, r] = [i % 8, Math.floor(i / 8)]
        // The last one on the shelf goes first. The first one wins.
        const t = clamp(out - (PIZZAS - 1 - i))
        return <g key={i}><ComboPizza x={238 + c * 75} y={(r ? 268 : 138) - t * 14} r={31} {...COMBOS[(i * 3) % 8]!} opacity={1 - t * 0.85} /><Mark x={238 + c * 75} y={r ? 268 : 138} r={13} ok={false} opacity={t} /></g>
      })}
      <WallClock x={878} y={88} hour={Math.floor(hour)} minute={(hour % 1) * 60} r={50} />
      <Chip x={500} y={50} size={30} text={fill(w.round, { n: Math.ceil(out) })} fill="#fbe3df" ink={color.sauce} width={210} opacity={out > 0 ? 1 : 0} />
    </g>
  )
}

function Shares({ time, w, lang }: Part) {
  const start = at('share')
  const rows = [[w.half, rounds(PIZZAS), PURPLE, Math.floor(clamp((time - start - 0.6) / 1.4) * 4)], [w.single, PIZZAS - 1, color.sauce, Math.floor(gone(time) + 0.01)]] as const
  return (
    <g>
      {rows.map(([name, total, tone, done], k) => {
        const y = 418 + k * 72
        return (
          <g key={name}>
            <text x={28} y={y + 10} fontSize={fitSize(name, 28, 200)} fontWeight={650} fill={color.ink}>{name}</text>
            <Tally x={246} y={y - 16} total={total} done={done} size={29} gap={7} fill={tone} />
            <text x={934} y={y + 12} fontSize={fitSize(`${total} ${lower(w.rounds, lang)}`, 32, 140)} fontWeight={750} textAnchor="end" fill={tone} opacity={done >= total ? 1 : 0}>{total} {lower(w.rounds, lang)}</text>
          </g>
        )
      })}
    </g>
  )
}
