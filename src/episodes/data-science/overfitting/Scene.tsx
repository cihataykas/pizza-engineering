import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Graph, TopPizza } from '../../../shop/Lessons'
import { color } from '../../../shop/palette'
import { Cook } from '../../../shop/People'
import { NotePaper, Robot } from '../../../shop/Robot'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { always, type Dot, errors, fresh, leo, mia, practice, type Rule, shown } from './ovens'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const LEO = { x: 98, tone: '#3f66b5', skin: '#c98d64' }
const MIA = { x: 862, tone: '#c2447a', skin: '#f3cba9' }
const FLAT = '#8a6d1f'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)

  return (
    <>
      <PlainWall tint={time >= at('limit') && time < at('recap') ? '#b9cfd6' : '#c9d3a6'} />
      {time < at('leo') || (time >= at('practice') && time < at('curve')) ? <Rack {...part} />
        : time < at('mia') ? <Memorizing {...part} />
        : time < at('practice') ? <OneRule {...part} />
        : time >= at('notice') && time < at('fix') ? <Three {...part} />
        : time >= at('limit') && time < at('recap') ? <BigModel {...part} />
        : <Curves {...part} />}
      <Plate x={480} y={32} size={30} text="Overfitting" opacity={show('name', 'under') + show('recap')} />
      <Plate x={480} y={32} size={30} text="Underfitting" opacity={show('under', 'notice')} />

      <Board>
        {time < at('leo') ? <Numbers {...part} />
          : time < at('mia') ? <Notes {...part} />
          : time < at('practice') ? <Longer {...part} />
          : time < at('name') ? <Errors {...part} />
          : time < at('notice') ? <Verdict {...part} />
          : time < at('fix') ? <Signs {...part} />
          : time < at('limit') ? <Fixes {...part} />
          : time < at('recap') ? <Room {...part} />
          : <Verdict {...part} />}
      </Board>
      <Cut time={time} at={['leo', 'mia', 'practice', 'fresh', 'curve', 'notice', 'fix', 'limit', 'recap'].map(at)} />
    </>
  )
}

function Trainee({ who, time, mood = 0.7, name }: { who: typeof LEO; time: number; mood?: number; name: string }) {
  const left = who.x < 480
  return (
    <g>
      <Cook x={who.x} time={time} seed={left ? 0 : 2} pose="standing" scarf={who.tone} skin={who.skin} look={left ? 0.9 : -0.9} mood={mood} />
      <Bench x={left ? -10 : 762} width={210} />
      <Plate x={who.x + (left ? 2 : -2)} y={322} size={26} text={name} fill={who.tone} />
    </g>
  )
}

const rackX = (i: number, count: number) => 480 + (i - (count - 1) / 2) * (count > 6 ? 78 : 88)
const digit = (value: number, lang: Lang) => formatNumber(shown(value), lang)

/** The practice pizzas, then the new ones. In a test, both trainees say a time for each pizza. */
function Rack({ time, w, lang }: Part) {
  const testing = time >= at('practice')
  const isNew = time >= at('fresh')
  const dots = isNew ? fresh : practice
  const start = (isNew ? at('fresh') : at('practice')) + 0.7
  const beat = isNew ? 0.72 : 0.6
  const turn = testing ? Math.floor((time - start) / beat) : -1
  const over = turn >= dots.length
  const current = dots[clamp(turn, 0, dots.length - 1)]!
  const asking = testing && turn >= 0
  const away = isNew ? 1 : 0
  return (
    <g>
      <Trainee who={LEO} time={time} name="Leo" mood={isNew && turn > 0 ? -0.8 : 0.9} />
      <Trainee who={MIA} time={time} name="Mia" mood={0.7} />
      <rect x={212} y={212} width={536} height={13} rx={4} fill={color.woodDark} />
      {dots.map(([size, minutes], i) => {
        const x = rackX(i, dots.length)
        const come = testing ? 1 : ramp(time, 0.5 + i * 0.4, 0.4)
        const lit = asking && turn === i
        const known = testing ? turn >= i : time > 0.9 + i * 0.4
        return (
          <g key={i} opacity={come}>
            {lit && <rect x={x - 41} y={98} width={82} height={214} rx={10} fill={color.cheese} opacity={0.85} />}
            <TopPizza x={x} y={164 - (1 - come) * 20} r={size * 0.78} baked={1} bubbles={4} scratch={!isNew && i === 1} />
            <text x={x} y={248} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink}>{fill(w.cm, { n: formatNumber(size, lang) })}</text>
            {known && (
              <g>
                <rect x={x - 32} y={260} width={64} height={40} rx={7} fill={color.ink} />
                <text x={x} y={288} fontSize={25} fontWeight={750} textAnchor="middle" fill="#fff">{formatNumber(minutes, lang)}</text>
              </g>
            )}
          </g>
        )
      })}
      <Plate x={480} y={40} size={27} text={isNew ? w.fresh : w.practice} fill={away ? color.leaf : color.counter} opacity={testing ? 1 : 0} />
      {asking && [[LEO, leo], [MIA, mia]].map(([who, rule], i) => (
        <Bubble key={i} x={(who as typeof LEO).x} y={92} shift={i ? -4 : 6} size={26}
          text={over && i === 0 ? (isNew ? w.huh : w.all) : fill(w.min, { n: digit((rule as Rule)(current[0]), lang) })} />
      ))}
    </g>
  )
}

/** What they see in practice: how big, and how long. */
function Numbers({ time, w, lang }: Part) {
  return (
    <g fontWeight={700} textAnchor="middle">
      {practice.map(([size, minutes], i) => {
        const x = 216 + i * 108
        return (
          <g key={i} opacity={ramp(time, 1 + i * 0.5, 0.4)}>
            <rect x={x - 48} y={392} width={96} height={126} rx={8} fill={color.track} />
            <text x={x} y={434} fontSize={29} fill={color.ink}>{size}</text>
            <path d={`M${x - 36} 454H${x + 36}`} stroke={color.muted} strokeWidth={3} />
            <text x={x} y={498} fontSize={31} fill={color.sauce}>{formatNumber(minutes, lang)}</text>
          </g>
        )
      })}
      <g textAnchor="start"><RowLabel y={434}>{`${w.size} (cm)`}</RowLabel><RowLabel y={497}>{w.time}</RowLabel></g>
    </g>
  )
}

function Memorizing({ time, w, lang }: Part) {
  const s = at('leo')
  const [size, minutes] = practice[1]!
  const found = ramp(time, s + 3.4)
  return (
    <g>
      <Trainee who={LEO} time={time} name="Leo" mood={0.9} />
      <TopPizza x={400} y={184} r={104} baked={1} bubbles={7} scratch />
      <circle cx={507} cy={117} r={34} fill="none" stroke={color.sauce} strokeWidth={7} opacity={found} />
      <path d="M532 141L560 168" stroke={color.sauce} strokeWidth={10} strokeLinecap="round" opacity={found} />
      {[fill(w.cm, { n: size }), fill(w.min, { n: formatNumber(minutes, lang) }), w.scratch].map((text, i) => (
        <NotePaper key={i} x={680 + (i % 2) * 150} y={(i === 2 ? 196 : 48) + (i === 2 ? 0 : i * 40)} width={146} height={118} size={28} text={text} lines={3} tone={LEO.tone}
          turn={Math.sin(time * 2 + i * 2) * 2 + (i - 1) * 3} opacity={ramp(time, s + [0.8, 1.8, 4][i]!)} />
      ))}
    </g>
  )
}

/** One rule for every single pizza is no rule at all. */
function Notes({ time, w, lang }: Part) {
  const s = at('leo')
  return (
    <g>
      {practice.slice(0, 6).map(([size, minutes], i) => {
        const [x, y] = [170 + (i % 3) * 310, 420 + Math.floor(i / 3) * 68]
        return (
          <g key={i} opacity={ramp(time, s + 0.6 + i * 0.8)}>
            <rect x={x - 144} y={y - 27} width={288} height={54} rx={8} fill={i === 1 ? '#ffe2da' : color.track} />
            <TopPizza x={x - 112} y={y} r={17} scratch={i === 1} />
            <text x={x - 78} y={y + 9} fontSize={25} fontWeight={650} fill={color.ink}>{fill(w.cm, { n: size })}</text>
            <Arrow from={[x + 6, y]} to={[x + 32, y]} stroke={LEO.tone} />
            <text x={x + 134} y={y + 9} fontSize={25} fontWeight={750} textAnchor="end" fill={LEO.tone}>{fill(w.min, { n: formatNumber(minutes, lang) })}</text>
          </g>
        )
      })}
    </g>
  )
}

function OneRule({ time, w }: Part) {
  const s = at('mia')
  const grow = 0.5 - 0.5 * Math.cos(((time - s) / 3.2) * Math.PI * 2)
  const size = mix(20, 38, grow)
  return (
    <g>
      <Trainee who={MIA} time={time} name="Mia" mood={0.9} />
      <TopPizza x={250} y={176} r={size * 2.75} baked={1} bubbles={6} />
      <Arrow from={[418, 176]} to={[486, 176]} width={8} />
      <g transform="translate(610 176)">
        <circle cx={3} cy={6} r={96} fill="#0d231e" opacity={0.18} />
        <circle r={96} fill={color.ink} />
        <circle r={83} fill="#fffdf6" />
        <path d={arc(83, mia(size) / 12)} fill={MIA.tone} opacity={0.8} />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0-80V-68" stroke={color.ink} strokeWidth={i % 3 ? 4 : 7} transform={`rotate(${i * 30})`} />)}
        <path d="M0 6V-66" stroke={color.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${(mia(size) / 12) * 360})`} />
        <circle r={8} fill={color.ink} />
      </g>
      <Bubble x={MIA.x} y={92} shift={-6} text={w.bigger} opacity={ramp(time, s + 1.6)} />
    </g>
  )
}

const arc = (r: number, part: number) => {
  const a = part * Math.PI * 2
  return `M0 0V${-r}A${r} ${r} 0 ${part > 0.5 ? 1 : 0} 1 ${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}Z`
}

/** Three sizes, three bars that get longer. */
function Longer({ time, w, lang }: Part) {
  const s = at('mia')
  return (
    <g>
      {[20, 29, 38].map((size, i) => {
        const y = 404 + i * 50
        const width = mia(size) * 62 * ramp(time, s + 0.8 + i * 0.9, 0.8)
        return (
          <g key={size}>
            <TopPizza x={66} y={y} r={size * 0.5} />
            <text x={106} y={y + 9} fontSize={25} fontWeight={650} fill={color.ink}>{fill(w.cm, { n: size })}</text>
            <rect x={206} y={y - 17} width={width} height={34} rx={7} fill={MIA.tone} />
            {width > 90 && <text x={222 + width} y={y + 9} fontSize={26} fontWeight={750} fill={color.ink}>{fill(w.min, { n: digit(mia(size), lang) })}</text>}
          </g>
        )
      })}
    </g>
  )
}

/** How far off both of them are, on average. */
function Errors({ time, w, lang }: Part) {
  const curve = time >= at('curve')
  const isNew = time >= at('fresh')
  const round = isNew ? 1 : 0
  const grow = curve ? 1 : ramp(time, (isNew ? at('fresh') : at('practice')) + (isNew ? 3 : 2.4), 1)
  return (
    <g>
      <text x={28} y={400} fontSize={24} fontWeight={650} fill={color.inkSoft}>{isNew ? w.fresh : w.practice}: {w.wrong}</text>
      {([['Leo', LEO.tone, errors.leo], ['Mia', MIA.tone, errors.mia]] as const).map(([name, tone, values], i) => {
        const y = 440 + i * 58
        const value = values[round]!
        const width = Math.max(6, value * 330 * grow)
        const good = shown(value) < 1
        return (
          <g key={name}>
            <text x={28} y={y + 10} fontSize={28} fontWeight={700} fill={color.ink}>{name}</text>
            <rect x={116} y={y - 21} width={660} height={42} rx={7} fill={color.track} />
            <rect x={116} y={y - 21} width={width} height={42} rx={i || isNew ? 7 : 3} fill={tone} />
            <text x={130 + width} y={y + 10} fontSize={28} fontWeight={750} fill={color.ink} opacity={grow}>{fill(w.min, { n: digit(value, lang) })}</text>
            <Mark x={896} y={y} ok={good} r={21} opacity={grow > 0.9 ? 1 : 0} />
          </g>
        )
      })}
    </g>
  )
}

const RANGE = { x: [19, 39.4], y: [0, 12] } as const
interface Frame { x: number; y: number; width: number; height: number }
const scale = (f: Frame) => ({
  X: (size: number) => f.x + 34 + ((size - RANGE.x[0]) / (RANGE.x[1] - RANGE.x[0])) * (f.width - 46),
  Y: (minutes: number) => f.y + f.height - 34 - (minutes / RANGE.y[1]) * (f.height - 48),
})
const STEPS = 90
const line = (rule: Rule, f: Frame, upTo = 1) => {
  const { X, Y } = scale(f)
  const count = Math.max(1, Math.round(STEPS * upTo))
  return `M${Array.from({ length: count + 1 }, (_, i) => {
    const size = mix(practice[0]![0], practice.at(-1)![0], i / STEPS)
    return `${X(size).toFixed(1)} ${Y(rule(size)).toFixed(1)}`
  }).join('L')}`
}
/** Practice dots are round and full, new ones are squares with a white middle. */
function Dots({ dots, f, isNew = false, shownCount = 99, r = 9 }: { dots: readonly Dot[]; f: Frame; isNew?: boolean; shownCount?: number; r?: number }) {
  const { X, Y } = scale(f)
  return dots.map(([size, minutes], i) => {
    const o = clamp(shownCount - i)
    if (o <= 0) return null
    return isNew
      ? <rect key={i} x={-r} y={-r} width={r * 2} height={r * 2} rx={2} fill="#fff" stroke={color.leaf} strokeWidth={r * 0.55} opacity={o} transform={`translate(${X(size)} ${Y(minutes)}) rotate(45)`} />
      : <circle key={i} cx={X(size)} cy={Y(minutes)} r={r * o} fill={color.ink} />
  })
}

/** More dots of the same kind, close to the calm line. */
const extra: Dot[] = Array.from({ length: 14 }, (_, i) => {
  const size = 20.6 + i * 1.27
  return [size, mia(size) + (((i * 7) % 5) - 2) * 0.27]
})

function Curves({ time, w }: Part) {
  const [curve, name, under, fix, recap] = [at('curve'), at('name'), at('under'), at('fix'), at('recap')]
  const f: Frame = { x: 212, y: time >= name && !(time >= fix && time < recap) ? 62 : 14, width: 536, height: 0 }
  f.height = 346 - f.y
  const isUnder = time >= under && time < at('notice')
  const fixing = time >= fix && time < recap
  const first = time < name
  const calm = fixing ? ramp(time, fix + 3.6, 2.6) : 0
  const leoLine: Rule = (size) => mix(leo(size), mia(size), calm)
  const newDots = first ? (time - curve - 4.6) / 0.3 : time >= recap ? (time - recap - 3) / 0.3 : 0
  const { X, Y } = scale(f)
  return (
    <g>
      {!isUnder && <Trainee who={LEO} time={time} name="Leo" mood={fixing ? mix(-0.5, 0.9, calm) : newDots > 1 ? -0.8 : 0.7} />}
      <Trainee who={MIA} time={time} name="Mia" mood={isUnder ? -0.4 : 0.8} />
      <Graph {...f} across={`${w.size} (cm)`} up={w.time}>
        {(first || time >= recap) && <path d={line(mia, f, first ? ramp(time, curve + 3.2, 1.2) : 1)} stroke={MIA.tone} strokeWidth={7} strokeDasharray="16 9" fill="none" />}
        {!isUnder && <path d={line(leoLine, f, first ? ramp(time, curve + 0.8, 2.2) : 1)} stroke={LEO.tone} strokeWidth={7} strokeLinejoin="round" fill="none" />}
        {isUnder && <path d={line(always, f, ramp(time, under + 1, 1.4))} stroke={FLAT} strokeWidth={8} fill="none" />}
        {fixing && <Dots dots={extra} f={f} shownCount={(time - fix - 1) / 0.18} r={7} />}
        <Dots dots={practice} f={f} r={10} />
        {newDots > 0 && <Dots dots={fresh} f={f} isNew shownCount={newDots} />}
        {newDots > 0 && fresh.map(([size, minutes], i) => (
          <path key={i} d={`M${X(size)} ${Y(minutes)}V${Y(leo(size))}`} stroke={color.sauce} strokeWidth={4} strokeDasharray="5 5" opacity={ramp(newDots, 7 + i * 0.6, 1)} />
        ))}
        {time >= name && time < under && practice.map(([size, minutes], i) => (
          <circle key={i} cx={X(size)} cy={Y(minutes)} r={18 + Math.sin(time * 5 + i) * 2} fill="none" stroke={color.sauce} strokeWidth={4} opacity={ramp(time, name + 2.4 + i * 0.3, 0.3)} />
        ))}
        {newDots > 0 && (
          <g fontSize={21} fontWeight={650} fill={color.ink}>
            <circle cx={f.x + 60} cy={f.y + 30} r={9} fill={color.ink} /><text x={f.x + 76} y={f.y + 37}>{w.dot}</text>
            <rect x={-8} y={-8} width={16} height={16} rx={2} fill="#fff" stroke={color.leaf} strokeWidth={5} transform={`translate(${f.x + 60} ${f.y + 60}) rotate(45)`} /><text x={f.x + 76} y={f.y + 67}>{w.newDot}</text>
          </g>
        )}
      </Graph>
      {isUnder && <Bubble x={LEO.x + 22} y={92} shift={0} text={w.every} opacity={ramp(time, under + 2)} />}
      {isUnder && <Trainee who={{ ...LEO, tone: FLAT, skin: '#8f5e3f' }} time={time} name="?" mood={0.9} />}
    </g>
  )
}

/** Practice and test side by side, for one way of learning. */
function Verdict({ time, w, lang }: Part) {
  const recap = time >= at('recap')
  const under = !recap && time >= at('under')
  const s = recap ? at('recap') : under ? at('under') : at('name')
  const values = under ? errors.always : errors.leo
  return (
    <g>
      {values.map((value, i) => {
        const x = 250 + i * 460
        const good = shown(value) < 1
        const o = ramp(time, s + (recap ? 1.6 : 2.4) + i * 1.8)
        return (
          <g key={i}>
            <rect x={x - 206} y={390} width={412} height={130} rx={10} fill={color.track} />
            <text x={x - 184} y={428} fontSize={28} fontWeight={700} fill={color.ink}>{i ? w.test : w.practice}</text>
            <g opacity={o}>
              <text x={x - 184} y={494} fontSize={44} fontWeight={750} fill={good ? color.leaf : color.sauce}>{fill(w.min, { n: digit(value, lang) })}</text>
              <text x={x + 180} y={428} fontSize={23} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.wrong}</text>
              <Mark x={x + 154} y={478} ok={good} r={27} />
            </g>
          </g>
        )
      })}
    </g>
  )
}

const WAYS = [
  { name: 'Underfitting', tone: FLAT, rule: always, ok: [false, false] },
  { name: '', tone: MIA.tone, rule: mia, ok: [true, true] },
  { name: 'Overfitting', tone: LEO.tone, rule: leo, ok: [true, false] },
] as const

function Three({ time, w }: Part) {
  const s = at('notice')
  return (
    <g>
      {WAYS.map((way, i) => {
        const f: Frame = { x: 26 + i * 310, y: 70, width: 288, height: 270 }
        const lit = i === 2 ? ramp(time, s + 2.4) : 0
        return (
          <g key={i}>
            {lit > 0 && <rect x={f.x - 9} y={f.y - 9} width={f.width + 18} height={f.height + 18} rx={12} fill={color.cheese} opacity={lit} />}
            <Graph {...f} across={w.size} up={w.time}>
              <path d={line(way.rule, f, ramp(time, s + 0.3 + i * 0.4, 1.2))} stroke={way.tone} strokeWidth={6} fill="none" />
              <Dots dots={practice} f={f} r={7} />
              <Dots dots={fresh} f={f} isNew r={6} shownCount={(time - s - 2.4) / 0.2} />
            </Graph>
            <Plate x={f.x + 144} y={36} size={27} text={way.name || w.good} fill={way.tone} />
          </g>
        )
      })}
    </g>
  )
}

function Signs({ time, w }: Part) {
  const s = at('notice')
  return (
    <g>
      {WAYS.map((way, i) => {
        const x = 170 + i * 310
        return (
          <g key={i}>
            <rect x={x - 140} y={386} width={280} height={138} rx={10} fill={i === 2 ? '#fff3cf' : color.track} />
            {way.ok.map((ok, r) => (
              <g key={r} opacity={ramp(time, s + (i === 2 ? 2.6 : 0.8) + r * 1.4 + i * 0.2)}>
                <text x={x - 116} y={432 + r * 62} fontSize={28} fontWeight={650} fill={color.ink}>{r ? w.test : w.practice}</text>
                <Mark x={x + 102} y={422 + r * 62} ok={ok} r={22} />
              </g>
            ))}
          </g>
        )
      })}
    </g>
  )
}

function Fixes({ time, w }: Part) {
  const s = at('fix')
  return (
    <g>
      {[w.more, w.simple, w.stop].map((text, i) => {
        const x = 170 + i * 310
        const o = ramp(time, s + [1, 3.6, 5.2][i]!)
        return (
          <g key={i} opacity={o} transform={`translate(0 ${(1 - o) * 10})`}>
            <rect x={x - 142} y={388} width={284} height={134} rx={10} fill="#dff1e7" />
            <g transform={`translate(${x} 430)`} strokeLinecap="round" strokeLinejoin="round" fill="none">
              {i === 0 && Array.from({ length: 11 }, (_, k) => <circle key={k} cx={(k - 5) * 17} cy={((k * 5) % 4) * 9 - 14} r={6} fill={color.ink} opacity={ramp(time, s + 1.2 + k * 0.12, 0.2)} />)}
              {i === 1 && <path d={`M-90 14${Array.from({ length: 30 }, (_, k) => `L${-90 + (k + 1) * 6} ${(14 - k * 1.1 + Math.sin(k * 0.9) * 22 * (1 - ramp(time, s + 4, 1.8))).toFixed(1)}`).join('')}`} stroke={LEO.tone} strokeWidth={6} />}
              {i === 2 && (
                <g>
                  <path d="M-90 10H90" stroke={color.muted} strokeWidth={8} />
                  <path d={`M-90 10H${mix(-90, 20, ease(clamp((time - s - 5.2) / 1.4)))}`} stroke={color.leaf} strokeWidth={10} />
                  <path d="M20-20V22M20-20H52L44-8L52 4H20" stroke={color.sauce} strokeWidth={5} fill={color.sauce} />
                </g>
              )}
            </g>
            <text x={x} y={502} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
          </g>
        )
      })}
    </g>
  )
}

/** A model with enough room for every single example. */
function BigModel({ time, w }: Part) {
  const s = at('limit')
  const offset = ((time - s) * 90) % 56
  const first = Math.floor(((time - s) * 90) / 56)
  return (
    <g>
      <Trainee who={LEO} time={time} name="Leo" mood={-0.7} />
      <Bubble x={LEO.x} y={92} shift={6} text={w.tired} opacity={ramp(time, s + 0.8) * (1 - ramp(time, at('recap') - 0.5, 0.4))} />
      <rect x={250} y={330} width={480} height={38} fill="url(#front)" />
      <rect x={238} y={320} width={504} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={490} y={322} width={420} height={216}>
        <clipPath id="overfit-screen"><rect width={420} height={216} rx={4} /></clipPath>
        <g clipPath="url(#overfit-screen)">
          {Array.from({ length: 30 }, (_, i) => {
            const row = Math.floor(i / 6)
            const n = (first + row) * 6 + (i % 6)
            return (
              <g key={i} transform={`translate(${36 + (i % 6) * 70} ${row * 56 - offset + 26})`}>
                <TopPizza x={0} y={0} r={18} bubbles={n % 6} scratch={n % 4 === 1} plate={n % 5 === 0 ? '#5d8fd0' : undefined} />
                <path d="M12 12L18 18L28 5" stroke={color.leaf} strokeWidth={5} fill="none" strokeLinecap="round" />
              </g>
            )
          })}
        </g>
      </Monitor>
      <Robot x={852} y={362} time={time} look={-0.9} mood={0.95} arms="work" size={1.14} />
    </g>
  )
}

function Room({ time, w }: Part) {
  const s = at('limit')
  return (
    <g>
      <Node x={150} y={424} width={240} height={64} size={29} text={w.big} fill={color.ink} ink="#fff" opacity={ramp(time, s + 2)} />
      <Arrow from={[284, 424]} to={[356, 424]} width={6} grow={ramp(time, s + 2.6)} />
      <Node x={552} y={424} width={370} height={64} size={27} text={w.room} opacity={ramp(time, s + 3)} />
      <Node x={240} y={496} width={420} height={56} size={27} text={`${w.practice}: ${fill(w.min, { n: shown(errors.leo[0]) })}`} fill="#dff1e7" opacity={ramp(time, s + 4)} />
      <Node x={700} y={496} width={420} height={56} size={27} text={`${w.fresh}: ?`} fill={color.cheese} opacity={ramp(time, s + 5)} />
    </g>
  )
}
