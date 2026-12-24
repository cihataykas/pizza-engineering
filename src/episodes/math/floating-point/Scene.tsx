import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, follow, ramp } from '../../../engine/timeline'
import { Coin } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { type ChartArea, chartX, chartY } from '../../../shop/Charts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { BeamScale, BrassWeight, Chip, decimalText, DESK_Y, LongNumber, Workroom } from '../../../shop/NumberParts'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import { Cellar, CellarLamp } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

/** What a computer really says. */
const SUM = `${0.1 + 0.2}`
const GOAL = 0.1

/** The weights 1/2, 1/4, 1/8 ... We take each one that still fits. */
function weigh(goal: number, count: number) {
  let sum = 0
  return Array.from({ length: count }, (_, i) => {
    const part = 2 ** -(i + 1)
    const fits = sum + part <= goal
    if (fits) sum += part
    return { name: `1/${2 ** (i + 1)}`, part, fits, sum }
  })
}
const STEPS = weigh(GOAL, 9)
const TAKEN = STEPS.filter((step) => step.fits)
const LONGER = weigh(GOAL, 28).filter((step) => step.fits)

/** The 53 digits that the computer keeps of 0.1. The first one is always 1, so it is not even written down. */
const KEPT = (() => {
  const view = new DataView(new ArrayBuffer(8))
  view.setFloat64(0, GOAL)
  const bits = [0, 1].map((half) => view.getUint32(half * 4).toString(2).padStart(32, '0')).join('')
  return `1${bits.slice(12)}`
})()
/** 0.1 as it is really kept. */
const REAL = GOAL.toFixed(20)

/** 0.1 added again and again, and how far that is from the right answer. */
const DRIFT = (() => {
  let sum = 0
  return Array.from({ length: 10_000 }, (_, i) => {
    sum += 0.1
    return { sum, error: sum - (i + 1) / 10 }
  })
})()
const MOST = 10_000

/** The place of the ball in the game, always 0.1 further. */
const PLACES = DRIFT.slice(0, 10).map(({ sum }) => sum)

/** Where a number starts to be wrong. */
const wrongFrom = (text: string, right: string) => [...text].findIndex((digit, i) => digit !== (right[i] ?? '0'))

/** When the weights are put on: the whole row is tried in one line. */
const tryAt = (i: number) => at('tenth') + 0.8 + i * 0.6
const tiltOf = (sum: number) => 13 * Math.sqrt((GOAL - sum) / GOAL)

export function Scene({ time, lang }: SceneProps) {
  const part = { time, lang, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('broken') ? <Counter {...part} />
        : time < at('weights') ? <Down time={time} />
        : time < at('tenth') ? <Row time={time} />
        : time < at('name') || time >= at('recap') ? <Weighing {...part} />
        : time < at('room') ? <Balloon {...part} />
        : time < at('use1') ? <Places {...part} />
        : time < at('use2') ? <Game {...part} />
        : time < at('use3') ? <Cash {...part} />
        : time < at('drift') ? <Test {...part} />
        : <Drift {...part} />}
      <Plate x={136} y={42} size={29} text="Floating point" opacity={show('name', 'use1')} />
      <Plate x={136} y={62} size={29} text="Floating point" opacity={show('recap')} />
      <Board>
        {time < at('broken') ? <Compare {...part} />
          : time < at('weights') ? <Again {...part} />
          : time < at('tenth') ? <Halves {...part} />
          : time < at('never') ? <Tries {...part} />
          : time < at('name') ? <Closer {...part} />
          : time < at('room') ? <TwoParts {...part} />
          : time < at('use1') ? <Kept {...part} />
          : time < at('use2') ? <Steps {...part} />
          : time < at('use3') ? <Cents {...part} />
          : time < at('drift') ? <Near {...part} />
          : time < at('recap') ? <Growing {...part} />
          : <Almost {...part} />}
      </Board>
      <Cut time={time} at={[at('broken'), at('weights'), at('tenth'), at('name'), at('use1'), at('use2'), at('use3'), at('drift'), at('recap')]} />
    </>
  )
}

function CheeseBlock({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-44 0V-30L34-46Q44-36 44-24V0Z" fill="#f5b93a" />
      <path d="M-44-30L34-46Q44-36 44-24Z" fill="#ffe08a" />
      <circle cx={-20} cy={-13} r={7} fill="#d9930d" /><circle cx={6} cy={-9} r={5} fill="#d9930d" /><circle cx={27} cy={-15} r={7} fill="#d9930d" />
    </g>
  )
}

function Ham({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-50-4Q-60-44-20-52Q34-58 46-30Q54-6 34 0H-40Z" fill="#c9647a" />
      <path d="M8 0Q-10-26 16-46Q42-50 46-28Q52-6 34 0Z" fill="#f3b1bd" />
      <circle cx={28} cy={-22} r={8} fill="#fff4ec" />
    </g>
  )
}

function Counter({ time, w, lang }: Part) {
  const typed = Math.floor(clamp((time - at('open') - 3) / 1.6) * SUM.length)
  return (
    <g>
      <PlainWall tint="#f3cdb8" />
      <Cook x={196} time={time} pose="standing" look={1} mood={typed >= SUM.length ? -0.3 : 0.7} />
      <Bench x={60} width={840} />
      {[[330, 0.1, w.cheese], [500, 0.2, w.ham]].map(([x, kilos, name], i) => (
        <g key={i} opacity={ramp(time, at('open') + 0.4 + i * 1.1)}>
          <rect x={Number(x) - 70} y={COUNTER_Y - 16} width={140} height={9} rx={4} fill="#8aa0a4" />
          {i ? <Ham x={500} y={COUNTER_Y - 16} /> : <CheeseBlock x={330} y={COUNTER_Y - 16} />}
          <Chip x={Number(x)} y={COUNTER_Y - 106} size={26} text={`${decimalText(`${kilos}`, lang)} kg`} />
          <text x={Number(x)} y={COUNTER_Y - 134} fontSize={fitSize(`${name}`, 24, 150)} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
        </g>
      ))}
      <text x={415} y={COUNTER_Y - 30} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('open') + 1.6)}>+</text>
      <g>
        <path d={`M730 ${COUNTER_Y - 7}L742 ${COUNTER_Y - 40}H798L810 ${COUNTER_Y - 7}Z`} fill="#5d7378" />
        <rect x={600} y={92} width={340} height={130} rx={12} fill={color.ink} />
        <rect x={612} y={104} width={316} height={106} rx={6} fill="#0f211d" />
        <LongNumber x={920} y={168} size={25} anchor="end" ink="#a8f0c6" bad="#ff8d78" text={decimalText(SUM, lang).slice(0, typed) || '0'} from={typed >= SUM.length ? SUM.length - 1 : undefined} />
        {typed >= SUM.length && <circle cx={912} cy={160} r={21} fill="none" stroke="#ff8d78" strokeWidth={5} />}
      </g>
    </g>
  )
}

/** The right answer above, the one of the computer below. */
function Compare({ time, lang }: Part) {
  const seen = (d: number) => ramp(time, at('open') + d)
  return (
    <g>
      <LongNumber x={60} y={434} size={44} text={decimalText('0.1 + 0.2', lang)} opacity={seen(0.2)} />
      <LongNumber x={340} y={434} size={44} text={`= ${decimalText('0.3', lang)}`} opacity={seen(2)} ink={color.leaf} />
      <Mark x={520} y={420} r={21} ok opacity={seen(2.4)} />
      <LongNumber x={340} y={504} size={44} text={`= ${decimalText(SUM, lang)}`} from={SUM.length + 1} opacity={seen(3.6)} />
    </g>
  )
}

function Down({ time }: { time: number }) {
  return (
    <Cellar>
      <CellarLamp x={520} />
      <BeamScale x={520} y={112} tilt={Math.sin(time * 1.6) * 3} />
      <Person x={150} y={356} look={OWNER} time={time} mood={0.7} arms="point" />
    </Cellar>
  )
}

/** The same sum again and again. A broken machine would not do that. */
function Again({ time, w, lang }: Part) {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={ramp(time, at('broken') + 0.1 + i * 0.7)}>
          <text x={36} y={418 + i * 46} fontSize={fitSize(w.again, 24, 130)} fontWeight={650} fill={color.inkSoft}>{i ? w.again : ''}</text>
          <LongNumber x={174} y={418 + i * 46} size={27} text={`${decimalText('0.1', lang)} + ${decimalText('0.2', lang)} = ${decimalText(SUM, lang)}`} from={SUM.length + 11} />
        </g>
      ))}
      <Chip x={829} y={455} size={25} text={w.same} fill="#d5efdf" stroke={color.leaf} width={218} opacity={ramp(time, at('broken') + 2.6)} />
    </g>
  )
}

const heightOf = (i: number) => 96 - i * 7

/** All the weights on a table, each half as heavy as the one before. */
function Row({ time }: { time: number }) {
  return (
    <Cellar>
      <CellarLamp x={520} />
      <rect x={176} y={272} width={764} height={16} rx={5} fill={color.wood} />
      <path d="M220 288V352M896 288V352" stroke={color.woodDark} strokeWidth={16} />
      {STEPS.map((step, i) => <BrassWeight key={i} x={228 + i * 82} y={272} text={step.name} width={74 - i} height={heightOf(i)} opacity={ramp(time, at('weights') + 0.4 + i * 0.42, 0.3)} />)}
      <Person x={92} y={356} look={OWNER} time={time} mood={0.8} arms="point" />
    </Cellar>
  )
}

/** One kilo, cut in half, and the rest in half again. */
function Halves({ time, w, lang }: Part) {
  const full = 880
  const tones = ['#e3ad45', '#f0c46a', '#f7d791', '#fbe6b8']
  // Before each piece lies everything that is larger: 1 minus twice the piece.
  const boxes = STEPS.slice(0, 7).map((step, i) => ({ x: 40 + full * (1 - 2 * step.part), width: full * step.part, ...step, i }))
  return (
    <g>
      <path d="M40 396V386H920V396" stroke={color.inkSoft} strokeWidth={3} fill="none" />
      <text x={480} y={414} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.kilo}</text>
      {boxes.map(({ x, width, name, part, i }) => (
        <g key={i} opacity={ramp(time, at('weights') + 0.4 + i * 0.42, 0.3)}>
          <rect x={x} y={430} width={width - 2} height={54} rx={Math.min(6, width / 4)} fill={tones[i % 4]} stroke="#a8741a" strokeWidth={2} />
          {i < 4 && <text x={x + width / 2} y={466} fontSize={i < 3 ? 27 : 20} fontWeight={750} textAnchor="middle" fill="#4a2f06">{name}</text>}
          {i < 3 && <text x={x + width / 2} y={516} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{decimalText(`${part}`, lang)}</text>}
        </g>
      ))}
    </g>
  )
}

/** The scale with a tenth of a kilo of cheese on the left and our weights on the right. */
function Weighing({ time, lang }: Part) {
  const done = time >= at('never')
  const on = TAKEN.filter((step) => done || time >= tryAt(STEPS.indexOf(step)))
  const frames = [[tryAt(0), 13] as const, ...STEPS.flatMap((step, i) => [[tryAt(i), tiltOf(i ? STEPS[i - 1]!.sum : 0)] as const, [tryAt(i) + 0.4, tiltOf(step.sum)] as const])]
  const tilt = done ? tiltOf(TAKEN.at(-1)!.sum) : follow(frames, time, ease)
  const lens = time >= at('never') && time < at('name') ? ramp(time, at('never') + 0.4) : during(script, time, 'recap')
  return (
    <Cellar>
      <CellarLamp x={520} y={62} />
      <BeamScale x={520} y={104} tilt={tilt}
        left={<g><CheeseBlock x={0} y={0} size={0.9} /><Chip x={0} y={-66} size={26} text={decimalText(`${GOAL}`, lang)} /></g>}
        right={on.map((step, i) => <BrassWeight key={step.name} x={i % 2 ? 36 : -36} y={i < 2 ? 0 : -58} text={step.name} width={i < 2 ? 70 : 66} height={i < 2 ? 42 : 34} opacity={done ? 1 : ramp(time, tryAt(STEPS.indexOf(step)), 0.2)} />)} />
      <Person x={104} y={356} look={OWNER} time={time} mood={done ? 0.1 : 0.7} arms={done ? 'down' : 'point'} />
      {lens > 0 && (
        <g transform="translate(876 88)" opacity={lens}>
          <path d="M-336 12L-58-28M-336 20L-46 42" stroke="#fff" strokeWidth={3} strokeDasharray="8 7" />
          <circle r={66} fill="#fffdf6" stroke={color.ink} strokeWidth={8} />
          <path d="M-58 0H58" stroke={color.leaf} strokeWidth={4} strokeDasharray="9 7" />
          <path d="M-56 11L56-11" stroke="#c48b2c" strokeWidth={9} strokeLinecap="round" />
        </g>
      )}
    </Cellar>
  )
}

function Tries({ time, w, lang }: Part) {
  const now = STEPS.findLastIndex((_, i) => time >= tryAt(i))
  const sum = now < 0 ? 0 : STEPS[now]!.sum
  return (
    <g>
      {STEPS.map((step, i) => {
        const seen = ramp(time, tryAt(i), 0.2)
        return (
          <g key={i}>
            <Node x={76 + i * 101} y={414} width={90} height={48} size={26} text={step.name} fill={seen && step.fits ? '#ffe27a' : color.track} stroke={i === now ? color.ink : seen && step.fits ? '#d9930d' : 'none'} ink={seen && !step.fits ? color.muted : color.ink} />
            <Mark x={76 + i * 101} y={456} r={14} ok={step.fits} opacity={ramp(time, tryAt(i) + 0.15, 0.2)} />
          </g>
        )
      })}
      <text x={36} y={516} fontSize={fitSize(w.sum, 26, 130)} fontWeight={650} fill={color.ink}>{w.sum}</text>
      <LongNumber x={180} y={518} size={36} text={decimalText(`${sum}`, lang)} />
      <text x={700} y={516} fontSize={fitSize(w.goal, 26, 110)} fontWeight={650} textAnchor="end" fill={color.leaf}>{w.goal}</text>
      <LongNumber x={724} y={518} size={36} text={decimalText(`${GOAL}`, lang)} ink={color.leaf} />
    </g>
  )
}

/** More and more weights, more and more digits: neither of them ends. */
function Closer({ time, w, lang }: Part) {
  const start = at('never')
  const step = LONGER[Math.floor(clamp((time - start - 0.4) / 5, 0, 0.999) * (LONGER.length - 3)) + 3]!
  const threes = 3 + Math.floor(clamp((time - start - 3) / 3) * 11)
  const text = step.sum.toFixed(14)
  return (
    <g>
      <text x={36} y={430} fontSize={fitSize(w.tenth, 27, 150)} fontWeight={650} fill={color.ink}>{w.tenth}</text>
      <LongNumber x={200} y={432} size={38} text={decimalText(text, lang)} from={2 + [...text.slice(2)].findIndex((digit, i) => i > 0 && digit !== '9')} />
      <text x={608} y={432} fontSize={36} fontWeight={750} fill={color.ink}>…</text>
      <Arrow from={[668, 420]} to={[748, 420]} width={7} />
      <LongNumber x={776} y={432} size={38} text={decimalText(`${GOAL}`, lang)} ink={color.leaf} />
      <circle cx={708} cy={420} r={17} fill="#fff" /><Mark x={708} y={420} r={15} ok={false} opacity={ramp(time, start + 2)} />
      <g opacity={ramp(time, start + 3)}>
        <text x={36} y={502} fontSize={fitSize(w.third, 27, 150)} fontWeight={650} fill={color.ink}>{w.third}</text>
        <LongNumber x={200} y={504} size={38} text={decimalText(`0.${'3'.repeat(threes)}`, lang)} />
        <text x={608} y={504} fontSize={36} fontWeight={750} fill={color.ink}>…</text>
      </g>
    </g>
  )
}

const DIGITS = '31416'
/** After which digit the point stands. It floats from place to place. */
const pointAt = (time: number) => follow([[at('name') + 1.6, 1], [at('name') + 2.4, 2], [at('name') + 3.4, 2], [at('name') + 4.2, 4], [at('name') + 5, 4], [at('name') + 5.8, 3]], time, ease)

/** The digits stay. The point hangs from a balloon and moves. */
function Balloon({ time }: Part) {
  const spot = pointAt(time)
  const x = 480 + (spot - DIGITS.length / 2) * 128
  const y = 246 - Math.abs(Math.sin(spot * Math.PI)) * 56
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      {[...DIGITS].map((digit, i) => (
        <g key={i} transform={`translate(${480 + (i - 2) * 128} 0)`}>
          <rect x={-44} y={176} width={92} height={120} rx={10} fill="#0d231e" opacity={0.18} />
          <rect x={-47} y={172} width={94} height={120} rx={10} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
          <text y={261} fontSize={84} fontWeight={750} textAnchor="middle" fill={color.ink}>{digit}</text>
        </g>
      ))}
      <rect x={140} y={292} width={680} height={14} rx={5} fill={color.wood} />
      <path d="M200 306V360M760 306V360" stroke={color.woodDark} strokeWidth={14} />
      <path d={`M${x} ${y + 24}Q${x + Math.sin(time * 2) * 9} ${y - 60} ${x} ${y - 124}`} stroke={color.ink} strokeWidth={3} fill="none" />
      <path d={`M${x} ${y - 124}l-8 12h16Z`} fill="#b3301f" />
      <ellipse cx={x} cy={y - 164} rx={34} ry={41} fill={color.sauce} />
      <path d={`M${x - 18} ${y - 178}q5-14 16-15`} stroke="#fff" strokeOpacity={0.7} strokeWidth={6} strokeLinecap="round" fill="none" />
      <circle cx={x} cy={y + 30} r={13} fill={color.sauce} stroke="#fff" strokeWidth={3} />
    </g>
  )
}

function TwoParts({ time, w, lang }: Part) {
  const start = at('name')
  const spot = Math.round(pointAt(time))
  const number = `${DIGITS.slice(0, spot)}.${DIGITS.slice(spot)}`
  return (
    <g>
      <text x={190} y={414} fontSize={fitSize(w.digits, 26, 260)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 0.4)}>{w.digits}</text>
      <Node x={190} y={466} width={250} height={74} size={46} text={DIGITS} fill="#fff" stroke={color.ink} opacity={ramp(time, start + 0.4)} />
      <text x={352} y={481} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 1)}>+</text>
      <text x={510} y={414} fontSize={fitSize(w.point, 26, 250)} fontWeight={650} textAnchor="middle" fill={color.sauce} opacity={ramp(time, start + 1)}>{w.point}</text>
      <Node x={510} y={466} width={260} height={74} size={29} text={fill(w.spot, { n: spot })} fill="#fbe3df" stroke={color.sauce} opacity={ramp(time, start + 1)} />
      <text x={668} y={481} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 1.6)}>=</text>
      <Node x={812} y={466} width={236} height={74} size={46} text={decimalText(number, lang)} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 1.6)} />
    </g>
  )
}

/** The 53 places for the digits of 0.1. Then there is no more room. */
function Places({ time, w }: Part) {
  const start = at('room')
  const filled = clamp((time - start - 0.8) / 3, 0, 1) * KEPT.length
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      <rect x={92} y={84} width={776} height={256} rx={14} fill={color.ink} />
      {Array.from({ length: 56 }, (_, i) => {
        const [c, r] = [i % 14, Math.floor(i / 14)]
        const room = i < KEPT.length
        const on = room && filled > i
        const bit = KEPT[i]
        return (
          <g key={i} transform={`translate(${129 + c * 54} ${120 + r * 61})`}>
            {room && <rect x={-23} y={-25} width={46} height={50} rx={6} fill={on ? (bit === '1' ? '#ffe27a' : '#c9d3d6') : '#33474b'} />}
            {on && <text y={11} fontSize={31} fontWeight={750} textAnchor="middle" fill={color.ink}>{bit}</text>}
          </g>
        )
      })}
      <Mark x={723} y={303} r={19} ok={false} opacity={ramp(time, start + 4)} />
      <Plate x={758} y={44} size={25} text={w.full} fill={color.sauce} opacity={ramp(time, start + 4)} />
      <Plate x={480} y={44} size={29} text={`${Math.floor(filled)}`} fill={color.leaf} opacity={filled > 0 ? 1 : 0} />
    </g>
  )
}

function Kept({ time, w, lang }: Part) {
  const start = at('room')
  return (
    <g>
      <LongNumber x={60} y={470} size={52} text={decimalText(`${GOAL}`, lang)} opacity={ramp(time, start + 0.3)} />
      <Arrow from={[176, 453]} to={[246, 453]} width={7} grow={ramp(time, start + 3)} />
      <text x={274} y={416} fontSize={fitSize(w.kept, 25, 200)} fontWeight={650} fill={color.inkSoft} opacity={ramp(time, start + 4)}>{w.kept}</text>
      <LongNumber x={272} y={470} size={46} text={`${decimalText(REAL, lang)}…`} from={wrongFrom(REAL, `${GOAL}`)} opacity={ramp(time, start + 4)} />
    </g>
  )
}

const flight = (time: number) => Math.min(PLACES.length - 1, Math.floor(clamp((time - at('use1') - 0.4) / 5) * PLACES.length))
/** A ball that flies over the screen, one step of 0.1 after another. */
function Game({ time }: Part) {
  const [width, height] = [470, 214]
  const now = flight(time)
  const px = (place: number) => 24 + place * 420
  const py = (place: number) => 172 - 4 * 128 * place * (1 - place)
  return (
    <Workroom time={time} person={120} arms="point" desk={[230, 706]}>
      <Monitor x={580} y={DESK_Y} width={width} height={height}>
        <rect width={width} height={height} fill="#9fd3ea" />
        <circle cx={416} cy={36} r={18} fill="#fff3c4" />
        <path d="M0 214V170Q90 128 180 168T360 160T470 172V214Z" fill="#8cc79a" />
        <rect y={186} width={width} height={28} fill="#4f9a5b" />
        {PLACES.map((place, i) => i <= now && <circle key={i} cx={px(place)} cy={py(place)} r={i === now ? 15 : 7} fill={i === now ? color.sauce : '#fff'} stroke={color.ink} strokeWidth={i === now ? 3 : 0} opacity={i === now ? 1 : 0.85} />)}
        <g transform={`translate(${px(1) + 2} 186)`}><path d="M0 0V-62" stroke={color.ink} strokeWidth={5} /><path d="M0-62L-34-50L0-38Z" fill={color.cheese} stroke={color.ink} strokeWidth={2.5} strokeLinejoin="round" /></g>
      </Monitor>
    </Workroom>
  )
}

/** The place as the computer knows it, and the dot it draws. The tiny error is gone. */
function Steps({ time, w, lang }: Part) {
  const now = flight(time)
  const text = `${PLACES[now]}`
  const right = ((now + 1) / 10).toFixed(1)
  return (
    <g>
      <text x={40} y={424} fontSize={fitSize(w.place, 25, 400)} fontWeight={650} fill={color.inkSoft}>{w.place}</text>
      <LongNumber x={40} y={486} size={44} text={decimalText(text, lang)} from={text.length > 3 ? wrongFrom(text, right) : undefined} />
      <Arrow from={[600, 470]} to={[676, 470]} width={7} />
      <text x={924} y={424} fontSize={fitSize(w.dot, 25, 320)} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.dot}</text>
      <Node x={774} y={472} width={120} height={70} size={44} text={`${Math.round(PLACES[now]! * 100)}`} fill={color.leaf} ink="#fff" />
      <Mark x={876} y={472} r={24} ok />
    </g>
  )
}

/** Ten coins and twenty coins are thirty coins. */
function Cash({ time, w, lang }: Part) {
  const start = at('use2')
  const money = (cents: number) => decimalText((cents / 100).toFixed(2), lang)
  const stack = (x: number, seen: number) => Array.from({ length: 10 }, (_, i) => (
    <g key={i} opacity={clamp(seen * 10 - i)}>
      <ellipse cx={x} cy={DESK_Y - 6 - i * 13} rx={32} ry={10} fill="#a8741a" />
      <ellipse cx={x} cy={DESK_Y - 10 - i * 13} rx={32} ry={10} fill="#f2b632" stroke="#fff0c0" strokeWidth={1.5} />
    </g>
  ))
  const rows = [[w.cheese, 10], [w.ham, 20]] as const
  return (
    <Workroom time={time} person={96} desk={[180, 756]}>
      <Phone x={262} y={26} width={212} height={264}>
        <rect width={212} height={44} fill={color.counter} />
        <circle cx={106} cy={22} r={9} fill={color.cheese} />
        {rows.map(([name, cents], i) => (
          <g key={name} opacity={ramp(time, start + 0.4 + i * 1)}>
            <text x={14} y={92 + i * 48} fontSize={fitSize(name, 24, 110)} fontWeight={650} fill={color.ink}>{name}</text>
            <text x={198} y={92 + i * 48} fontSize={25} fontWeight={700} textAnchor="end" fill={color.ink}>{money(cents)}</text>
          </g>
        ))}
        <path d="M14 166H198" stroke={color.ink} strokeWidth={3} />
        <text x={14} y={210} fontSize={fitSize(w.sum, 24, 92)} fontWeight={700} fill={color.ink}>{w.sum}</text>
        <text x={198} y={212} fontSize={32} fontWeight={750} textAnchor="end" fill={color.leaf} opacity={ramp(time, start + 4)}>{money(30)}</text>
      </Phone>
      {stack(562, ramp(time, start + 0.6, 0.8))}
      <text x={630} y={256} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
      {stack(700, ramp(time, start + 1.6, 0.8))}
      {stack(784, ramp(time, start + 2.1, 0.8))}
      <Chip x={562} y={140} size={28} text="10" opacity={ramp(time, start + 1)} />
      <Chip x={742} y={140} size={28} text="20" opacity={ramp(time, start + 2.4)} />
    </Workroom>
  )
}

function Cents({ time, w, lang }: Part) {
  const start = at('use2')
  return (
    <g>
      <Coin x={62} y={418} r={24} />
      <LongNumber x={110} y={433} size={42} text="10 + 20 = 30" opacity={ramp(time, start + 3)} ink={color.leaf} />
      <text x={440} y={431} fontSize={fitSize(w.cents, 30, 130)} fontWeight={700} fill={color.leaf} opacity={ramp(time, start + 3)}>{w.cents}</text>
      <Mark x={900} y={418} r={22} ok opacity={ramp(time, start + 3.6)} />
      <g opacity={ramp(time, start + 0.6)}>
        <LongNumber x={110} y={506} size={35} text={`${decimalText('0.1', lang)} + ${decimalText('0.2', lang)} = ${decimalText(SUM, lang)}`} from={SUM.length + 11} />
        <Mark x={900} y={494} r={22} ok={false} />
      </g>
    </g>
  )
}

function Test({ time, w, lang }: Part) {
  const start = at('use3')
  const rows = [[w.equal, '=', false, start + 1.4], [w.near, '≈', true, start + 4]] as const
  return (
    <Workroom time={time} person={120} arms="point" desk={[230, 706]}>
      <Monitor x={580} y={DESK_Y} width={560} height={214}>
        <rect width={560} height={214} fill="#17302b" />
        {rows.map(([name, sign, ok, from], i) => (
          <g key={name} opacity={0.35 + ramp(time, from) * 0.65}>
            <rect x={14} y={14 + i * 96} width={532} height={86} rx={9} fill={ok ? '#1f4a39' : '#4a2a26'} />
            <text x={32} y={48 + i * 96} fontSize={fitSize(name, 25, 400)} fontWeight={700} fill="#fff">{name}</text>
            <LongNumber x={32} y={86 + i * 96} size={29} ink="#fff" text={`${decimalText('0.1', lang)} + ${decimalText('0.2', lang)} ${sign} ${decimalText('0.3', lang)}`} />
            <Mark x={504} y={57 + i * 96} r={26} ok={ok} opacity={ramp(time, from + 0.3)} />
          </g>
        ))}
      </Monitor>
    </Workroom>
  )
}

/** Very close to 0.3: the green zone counts as the same. One step of the ruler is the smallest step that such a number can take here. */
function Near({ time, w, lang }: Part) {
  const start = at('use3')
  const step = 74
  const far = Math.round((0.1 + 0.2 - 0.3) / 2 ** -54)
  const zone = ramp(time, start + 3.4, 0.8)
  const spot = 480 + far * step
  return (
    <g>
      <rect x={480 - 300 * zone} y={410} width={600 * zone} height={64} rx={10} fill="#bfe6cc" />
      <path d="M60 474H900" stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${480 + (i - 5) * step} 466V482`} stroke={color.ink} strokeWidth={3} />)}
      <path d="M480 402V490" stroke={color.leaf} strokeWidth={6} strokeLinecap="round" />
      <LongNumber x={470} y={518} size={29} anchor="end" text={decimalText('0.3', lang)} ink={color.leaf} />
      <circle cx={spot} cy={448} r={13} fill={color.sauce} stroke="#fff" strokeWidth={3} opacity={ramp(time, start + 0.6)} />
      <LongNumber x={spot - 20} y={518} size={29} text={decimalText(SUM, lang)} from={SUM.length - 1} opacity={ramp(time, start + 0.6)} />
      <text x={480} y={398} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.leaf} opacity={zone}>{w.enough}</text>
    </g>
  )
}

const soFar = (time: number) => clamp((time - at('drift') - 1) / 5) ** 1.3 * MOST
/** How far the sum is from the right answer, after every single step. */
function Drift({ time, w, lang }: Part) {
  const [width, height] = [560, 214]
  const top = Math.max(...DRIFT.map(({ error }) => Math.abs(error)))
  const area: ChartArea = { x: 62, y: 22, width: 470, height: 148, maxX: MOST, maxY: top, minY: -top * 0.25 }
  const seen = Math.max(1, Math.floor(soFar(time)))
  const line = Array.from({ length: Math.floor(seen / 50) + 1 }, (_, i) => `${chartX(area, i * 50).toFixed(1)} ${chartY(area, i ? DRIFT[i * 50 - 1]!.error : 0).toFixed(1)}`).join('L')
  return (
    <Workroom time={time} person={120} mood={0} desk={[230, 706]}>
      <Monitor x={580} y={DESK_Y} width={width} height={height}>
        <text x={72} y={34} fontSize={24} fontWeight={700} fill={color.sauce}>{w.error}</text>
        <path d={`M${area.x} 14V${chartY(area, area.minY!)}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
        <path d={`M${area.x} ${chartY(area, 0)}H${area.x + area.width}`} stroke={color.ink} strokeWidth={3} strokeDasharray="9 7" />
        <text x={area.x - 12} y={chartY(area, 0) + 8} fontSize={24} fontWeight={700} textAnchor="end" fill={color.ink}>0</text>
        <path d={`M${line}`} stroke={color.sauce} strokeWidth={6} strokeLinejoin="round" fill="none" />
        <text x={area.x + area.width} y={202} fontSize={24} fontWeight={650} textAnchor="end" fill={color.ink}>{fill(w.sums, { n: formatNumber(MOST, lang) })}</text>
      </Monitor>
    </Workroom>
  )
}

function Growing({ time, w, lang }: Part) {
  const rows = [10, 1000, MOST] as const
  return (
    <g>
      {rows.map((n, i) => {
        const text = `${DRIFT[n - 1]!.sum}`
        const right = n < 10 ? `${n / 10}` : `${n / 10}.0`
        const reached = n === MOST ? soFar(time) >= n - 1 : soFar(time) >= n
        return (
          <g key={n} opacity={reached ? 1 : 0.15}>
            <text x={40} y={420 + i * 47} fontSize={fitSize(fill(w.sums, { n: '10.000' }), 27, 220)} fontWeight={650} fill={color.ink}>{fill(w.sums, { n: formatNumber(n, lang) })}</text>
            <LongNumber x={290} y={421 + i * 47} size={34} text={reached ? decimalText(text, lang) : '…'} from={reached ? wrongFrom(text, right) : undefined} />
            <LongNumber x={916} y={421 + i * 47} size={34} anchor="end" text={formatNumber(n / 10, lang)} ink={color.leaf} />
            <text x={778} y={421 + i * 47} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.inkSoft}>≈</text>
          </g>
        )
      })}
    </g>
  )
}

function Almost({ time, w, lang }: Part) {
  const start = at('recap')
  return (
    <g>
      <LongNumber x={480} y={436} size={42} anchor="middle" text={`${decimalText(`${GOAL}`, lang)} ≈ ${decimalText(REAL, lang)}…`} from={6 + wrongFrom(REAL, `${GOAL}`)} opacity={ramp(time, start + 0.2)} />
      <Node x={300} y={496} width={270} height={54} size={30} text={w.fast} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 1.6)} />
      <Node x={660} y={496} width={330} height={54} size={30} text={w.almost} fill={color.cheese} opacity={ramp(time, start + 2.8)} />
    </g>
  )
}
