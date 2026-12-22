import type { Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Robot } from '../../../shop/Robot'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { clear, isRight, rightOnes, testRuns, type Try, vague } from './tries'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const [ADA, EFE, ROBOT] = [60, 158, 294] as const
const ADA_LOOK = 1
const EFE_LOOK = 5
const PART_TONES = ['#4b6cb0', '#c4523f', '#a86a10', '#2b8a57', '#8a5aa8']
/** When each line of the clear order is written. */
const lines = [at('who') + 1.4, at('who') + 3.6, at('who') + 5, at('example') + 1, at('example') + 4.4]
const pizzaX = (i: number) => 426 + i * 116

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time >= at('parts') && time < at('test') ? <Computer {...part} />
        : time >= at('test') && time < at('ask') ? <Guests {...part} />
        : time >= at('ask') && time < at('magic') ? <AskBack {...part} />
        : <Shop {...part} />}
      <Plate x={667} y={33} size={34} text="Prompt engineering" opacity={show('name', 'parts') + show('recap')} />
      <Board>
        {time < at('five') ? <OpenBoard {...part} />
          : time < at('why') ? <Results {...part} tries={vague} start={at('five') + 1} />
          : time < at('who') ? <Meanings {...part} />
          : time < at('better') ? <Parts {...part} moments={lines} />
          : time < at('name') ? <Results {...part} tries={clear} start={at('better') + 0.8} />
          : time < at('parts') ? <PromptBoard {...part} />
          : time < at('test') ? <Parts {...part} moments={letterLines} />
          : time < at('ask') ? <TestBoard {...part} />
          : time < at('magic') ? <AskBoard {...part} />
          : time < at('recap') ? <MagicBoard {...part} />
          : <Loop {...part} />}
      </Board>
      <Cut time={time} at={[at('who'), at('better'), at('name'), at('parts'), at('test'), at('ask'), at('magic'), at('recap')]} />
    </>
  )
}

const wobble = [[-0.45, -0.3], [0.3, -0.5], [0.5, 0.15], [-0.15, 0.1], [-0.5, 0.35], [0.12, 0.55]] as const
/** A pizza from above, so that its slices can be counted. */
function Round({ x, y, r, pizza }: { x: number; y: number; r: number; pizza: Try }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={color.crust} />
      <circle r={r * 0.86} fill={color.sauce} />
      {pizza.cheese !== false && <circle r={r * 0.8} fill={color.cheese} />}
      {pizza.topping !== 'plain' && wobble.map(([dx, dy], i) => <g key={i} transform={`translate(${dx * r} ${dy * r}) rotate(${i * 55}) scale(${r / 34})`}><Bit topping={pizza.topping} /></g>)}
      {Array.from({ length: pizza.slices / 2 }, (_, i) => {
        const a = (i * Math.PI * 2) / pizza.slices + Math.PI / 2
        return <path key={i} d={`M${Math.cos(a) * r} ${Math.sin(a) * r}L${-Math.cos(a) * r} ${-Math.sin(a) * r}`} stroke="#fff" strokeWidth={3.2} />
      })}
    </g>
  )
}

function Bit({ topping }: { topping: Try['topping'] }) {
  if (topping === 'fish') return <path d="M-10 0Q-2-8 6 0L12-5V5L6 0Q-2 8-10 0Z" fill="#6f97b5" stroke="#3d6079" strokeWidth={1.2} />
  if (topping === 'spicy') return <path d="M-9-4Q2-6 9 5Q-3 5-9-4ZM-9-4L-13-7" fill="#c8161d" stroke="#2b8a57" strokeWidth={2} strokeLinecap="round" />
  return <circle r={4.6} fill="#b52d1d" />
}

/** The same pizza on the counter, seen from the side. */
function OnPlate({ x, pizza, opacity = 1, time }: { x: number; pizza: Try; opacity?: number; time?: number }) {
  const size = 35 * pizza.size
  return (
    <g opacity={opacity} transform={`translate(0 ${(opacity - 1) * 40})`}>
      <Pizza x={x} y={COUNTER_Y - 11} size={size} order={pizza.topping === 'tomato' ? 0 : 2} made={pizza.topping === 'plain' ? 0.5 : pizza.topping === 'tomato' ? 1 : 0.67} baked={0.9} steam={time} />
      {(pizza.topping === 'fish' || pizza.topping === 'spicy') && [[-14, -3], [4, -7], [14, 1], [-3, 4]].map(([dx, dy], i) => (
        <g key={i} transform={`translate(${x + dx!} ${COUNTER_Y - 12 + dy!}) scale(0.85 0.62)`}><Bit topping={pizza.topping} /></g>
      ))}
    </g>
  )
}

/** The order on the wall. A vague one has a single line. */
function OrderSheet({ time, w }: Part) {
  const written = time >= at('who')
  const all = time >= at('better')
  const top = time >= at('name') && time < at('parts') ? 66 : time >= at('recap') ? 66 : 20
  const rows = written ? w.order : [w.niceLine]
  const step = top > 40 ? 25 : 29
  const size = top > 40 ? 21 : 23
  return (
    <g transform={`translate(400 ${top})`}>
      <rect x={4} y={6} width={534} height={196 - (top - 20) * 0.35} rx={6} fill="#0d231e" opacity={0.18} />
      <rect width={534} height={196 - (top - 20) * 0.35} rx={6} fill="#fffdf6" />
      <rect width={534} height={32} rx={6} fill={written ? color.leaf : color.sauce} />
      <text x={267} y={24} fontSize={22} fontWeight={700} textAnchor="middle" fill="#fff">{w.title}</text>
      {[16, 518].map((x) => <circle key={x} cx={x} cy={16} r={6} fill={color.cheese} />)}
      {rows.map((row, i) => {
        const shown = !written ? ramp(time, at('open') + 1.4) : all ? 1 : ramp(time, lines[i]!, 0.7)
        const y = 34 + step * (i + 0.86)
        if (shown <= 0) return null
        return (
          <g key={i} opacity={clamp(shown * 3)}>
            {written && <rect x={18} y={y - 17} width={14} height={18} rx={4} fill={PART_TONES[i]} />}
            <text x={written ? 44 : 267} y={written ? y : 112} fontSize={written ? size : 34} fontWeight={650} textAnchor={written ? 'start' : 'middle'} fill={color.ink}>{row.slice(0, Math.ceil(shown * row.length))}{shown < 1 ? '|' : ''}</text>
          </g>
        )
      })}
    </g>
  )
}

function Shop({ time, w }: Part) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const magic = time >= at('magic') && time < at('recap')
  const recap = time >= at('recap')
  const first = time < at('who')
  const good = time >= at('better')
  const tries = first ? vague : clear
  const start = first ? at('five') + 0.6 : at('better') + 0.6
  const count = time < at('five') || (time >= at('who') && time < at('better')) || (time >= at('name') && time < at('parts')) || recap ? 0 : 5
  const making = time > at('open') + 3 && time < at('five') + 4.6 ? time > at('open') + 3 : good && time < at('better') + 4
  const answer = time >= at('name') && time < at('parts') ? ramp(time, at('name') + 5.4) : recap ? 1 : 0
  return (
    <g>
      <PlainWall tint="#f0c9a0" />
      <OrderSheet time={time} w={w} />
      <Robot x={ROBOT} y={314} time={time} look={making ? 0.2 : time < at('open') + 3 ? -0.8 : 0.7} mood={time >= at('why') && first ? -0.1 : 0.8}
        arms={making ? 'work' : time >= at('why') && first ? 'shrug' : magic ? 'wave' : 'down'} />
      {magic && <g transform={`translate(${ROBOT + 60 + Math.sin(time * 9) * 6} 188)`}><Wand time={time} /></g>}
      <Bench x={226} width={726} />
      {tries.slice(0, count).map((pizza, i) => <OnPlate key={i} x={pizzaX(i)} pizza={pizza} opacity={magic ? 1 : ramp(time, start + i * 0.75, 0.5)} />)}
      {answer > 0 && !recap && <OnPlate x={660} pizza={clear[0]!} opacity={answer} time={time} />}
      <Person x={ADA} y={364} look={ADA_LOOK} time={time} mood={first ? (time > at('five') + 2 ? -0.7 : 0.7) : 0.7} arms={time < at('open') + 3 ? 'wave' : time >= at('who') && time < at('better') ? 'point' : 'down'} />
      <Person x={EFE} y={364} look={EFE_LOOK} time={time} scale={0.74} mood={first ? 0.1 : recap ? 1 : 0.6} arms={recap ? 'hold' : time > at('who') + 1.4 && time < at('who') + 4 ? 'wave' : 'down'} />
      {recap && <Pizza x={EFE} y={318} size={27} order={0} baked={1} steam={time} />}
      <Bubble x={ADA} y={186} shift={42} text={w.nice} opacity={ramp(time, at('open') + 0.4) * show('open', 'five')} />
      <Bubble x={EFE} y={228} shift={-10} text={w.yum} opacity={recap ? ramp(time, at('recap') + 1.4) : 0} />
      {time >= at('why') && first && <Bubble x={ROBOT} y={90} text="?" size={34} opacity={ramp(time, at('why') + 1.4)} />}
      {magic && <Mark x={ROBOT - 74} y={132} ok={false} r={20} opacity={ramp(time, at('magic') + 2)} />}
    </g>
  )
}

function Wand({ time }: { time: number }) {
  return (
    <g>
      <g transform={`rotate(${-12 + Math.sin(time * 5) * 10})`}>
        <path d="M0 14V-44" stroke={color.ink} strokeWidth={8} strokeLinecap="round" />
        <path d="M0-36V-46" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      </g>
      {[0, 1, 2, 3].map((i) => {
        const p = (time * 0.7 + i / 4) % 1
        return <path key={i} d="M0-9L2.4-2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4-2.4Z" fill="#f2b632" transform={`translate(${-10 + Math.cos(i * 2.2) * 30 * p} ${-48 - p * 34 + i * 5})`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

const letterLines = [0.8, 2, 3.2, 4.2, 5.4].map((delay) => at('parts') + delay)
/** The same five parts in an order that has nothing to do with pizza. */
function Computer({ time, w }: Part) {
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      <rect x={250} y={318} width={690} height={50} fill="url(#wood)" />
      <rect x={240} y={308} width={710} height={14} rx={5} fill={color.woodDark} />
      <Monitor x={595} y={310} width={620} height={230}>
        <rect width={620} height={34} fill={color.ink} />
        {[18, 38, 58].map((x, i) => <circle key={x} cx={x} cy={17} r={6} fill={[color.sauce, color.cheese, color.leaf][i]} />)}
        {w.letter.map((row, i) => {
          const shown = clamp((time - letterLines[i]!) / 0.8)
          const y = 66 + i * 37
          return shown > 0 && (
            <g key={i}>
              <rect x={18} y={y - 20} width={16} height={26} rx={4} fill={PART_TONES[i]} />
              <text x={48} y={y + 2} fontSize={fitSize(row, 26, 540)} fontWeight={650} fill={color.ink}>{row.slice(0, Math.ceil(shown * row.length))}{shown < 1 ? '|' : ''}</text>
            </g>
          )
        })}
      </Monitor>
      <Person x={110} y={364} look={ADA_LOOK} time={time} mood={0.7} arms="point" />
    </g>
  )
}

const GUESTS = [5, 0, 3, 2, 6]
const guestX = (i: number) => 384 + i * 126
function Guests({ time }: Part) {
  const start = at('test')
  const served = (i: number) => ramp(time, start + 0.8 + (i ? 2 : 0) + i * 0.75, 0.6)
  return (
    <g>
      <PlainWall tint="#f0c9a0" />
      <Robot x={170} y={314} time={time} look={0.8} mood={0.7} arms="point" />
      <Bench x={60} width={240} />
      {GUESTS.map((look, i) => {
        const p = served(i)
        const good = testRuns[i]!
        return (
          <g key={i}>
            <Person x={guestX(i)} y={364} look={look} time={time} mood={p < 1 ? 0.2 : good ? 1 : -0.8} facing={p < 1 ? -1 : 0} arms={p >= 1 ? 'hold' : 'down'} />
            {p > 0 && <Pizza x={mix(220, guestX(i), p)} y={mix(COUNTER_Y - 12, 300, p) - Math.sin(p * Math.PI) * 60} size={good ? 32 : 46} order={i} baked={1} />}
            <Mark x={guestX(i)} y={150} ok={good} r={21} opacity={ramp(time, start + 1.5 + (i ? 2 : 0) + i * 0.75, 0.4)} />
          </g>
        )
      })}
    </g>
  )
}

function AskBack({ time, w }: Part) {
  const start = at('ask')
  const made = clamp((time - start - 2.6) / 2)
  return (
    <g>
      <PlainWall tint="#f0c9a0" />
      <Cook x={420} time={time} pose="standing" look={-0.8} mood={0.7} />
      <Robot x={700} y={314} time={time} look={made < 1 ? 0 : -0.7} mood={0.9} arms={made > 0 && made < 1 ? 'work' : 'down'} />
      <Bench x={290} width={660} />
      {made > 0 && <Pizza x={700} y={COUNTER_Y - 12} size={66} order={0} made={made} baked={ramp(time, start + 4.6)} />}
      <Person x={130} y={364} look={ADA_LOOK} time={time} mood={0.6} arms={time < start + 2 ? 'wave' : 'down'} />
      <Bubble x={130} y={184} text={w.please} opacity={ramp(time, start + 0.3)} />
      <Bubble x={420} y={94} size={21} text={w.big} opacity={ramp(time, start + 1.6)} />
      <Bubble x={700} y={90} text={w.done} opacity={ramp(time, start + 4.8)} />
    </g>
  )
}

function OpenBoard({ time, w }: Part) {
  return (
    <g>
      <Node x={250} y={450} width={400} height={84} size={34} text={w.niceLine} fill="#fff" stroke={color.ink} opacity={ramp(time, at('open') + 0.8)} />
      <Arrow from={[470, 450]} to={[570, 450]} width={6} grow={ramp(time, at('open') + 2)} />
      <g opacity={ramp(time, at('open') + 2.6)}>
        <circle cx={680} cy={450} r={56} fill={color.track} stroke={color.muted} strokeWidth={4} strokeDasharray="10 8" transform={`rotate(${time * 12} 680 450)`} />
        <text x={680} y={468} fontSize={52} fontWeight={750} textAnchor="middle" fill={color.ink}>?</text>
      </g>
    </g>
  )
}

function Results({ time, w, tries, start }: Part & { tries: readonly Try[]; start: number }) {
  const clearOrder = tries === clear
  const done = tries.filter((pizza, i) => isRight(pizza) && time > start + i * 0.75 + 0.6).length
  return (
    <g>
      {tries.map((pizza, i) => {
        const shown = ramp(time, start + i * 0.75, 0.5)
        const x = 90 + i * 150
        const ok = isRight(pizza)
        return (
          <g key={i} opacity={shown}>
            <Round x={x} y={432} r={34 * pizza.size} pizza={pizza} />
            <text x={x} y={515} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{clearOrder ? (ok ? i + 1 : w.wrong) : w.vague[i]}</text>
            <Mark x={x + 50} y={404} ok={ok} r={16} opacity={ramp(time, start + i * 0.75 + 0.5, 0.4)} />
          </g>
        )
      })}
      <text x={924} y={460} fontSize={44} fontWeight={750} textAnchor="end" fill={clearOrder ? color.leaf : color.sauce} opacity={ramp(time, start + 4)}>{clearOrder ? done : rightOnes(tries)} / {tries.length}</text>
    </g>
  )
}

function Meanings({ time, w }: Part) {
  return (
    <g>
      <Node x={150} y={450} width={210} height={90} size={42} text={w.word} fill={color.cheese} />
      {w.means.map((text, i) => {
        const [x, y] = [480 + (i % 3) * 178, 412 + Math.floor(i / 3) * 76]
        return (
          <g key={i} opacity={ramp(time, at('why') + 0.8 + i * 0.8)}>
            <Node x={x} y={y + Math.sin(time * 2 + i) * 2} width={166} height={52} size={25} text={text} />
          </g>
        )
      })}
      <Arrow from={[272, 432]} to={[372, 412]} stroke={color.muted} width={5} grow={ramp(time, at('why') + 0.6)} />
      <Arrow from={[272, 468]} to={[372, 488]} stroke={color.muted} width={5} grow={ramp(time, at('why') + 2.8)} />
    </g>
  )
}

/** The five parts of a clear order. Each one lights up when it is written. */
function Parts({ time, w, moments }: Part & { moments: readonly number[] }) {
  return (
    <g>
      {w.parts.map((text, i) => {
        const on = ramp(time, moments[i]!, 0.5)
        const x = 106 + i * 187
        return (
          <g key={i}>
            <Node x={x} y={436} width={172} height={62} size={27} text={text} />
            <Node x={x} y={436} width={172} height={62} size={27} text={text} fill={PART_TONES[i]} ink="#fff" opacity={on} />
            <circle cx={x} cy={498} r={17} fill="none" stroke={color.track} strokeWidth={4} />
            <Mark x={x} y={498} ok r={19} opacity={on} />
          </g>
        )
      })}
    </g>
  )
}

function PromptBoard({ time, w }: Part) {
  const start = at('name')
  return (
    <g>
      <Node x={176} y={450} width={250} height={84} size={38} text="Prompt" fill={color.leaf} ink="#fff" opacity={ramp(time, start + 2)} />
      <Arrow from={[316, 450]} to={[374, 450]} width={6} grow={ramp(time, start + 3.4)} />
      <Node x={490} y={450} width={210} height={84} size={34} text={w.model} fill={color.ink} ink="#fff" opacity={ramp(time, start + 3.6)} />
      <Arrow from={[608, 450]} to={[666, 450]} width={6} grow={ramp(time, start + 5)} />
      <Node x={792} y={450} width={230} height={84} size={34} text={w.answer} fill={color.cheese} opacity={ramp(time, start + 5.4)} />
    </g>
  )
}

function TestBoard({ time, w }: Part) {
  const start = at('test')
  return (
    <g>
      {[[true], testRuns].map((runs, row) => {
        const y = 420 + row * 66
        return (
          <g key={row}>
            <RowLabel x={40} y={y + 9}>{row ? w.five : w.one}</RowLabel>
            {runs.map((good, i) => {
              const shown = ramp(time, row ? start + 1.6 + (i ? 2 : 0) + i * 0.75 : start + 1.6, 0.4)
              return (
                <g key={i}>
                  <rect x={220 + i * 86} y={y - 26} width={72} height={52} rx={8} fill={color.track} />
                  <Mark x={256 + i * 86} y={y} ok={good} r={19} opacity={shown} />
                </g>
              )
            })}
            <text x={row ? 912 : 330} y={y + 11} fontSize={row ? 34 : 27} fontWeight={750} textAnchor={row ? 'end' : 'start'} fill={row ? color.ink : color.sauce} opacity={ramp(time, start + 6.4)}>
              {row ? `${testRuns.filter(Boolean).length} / ${testRuns.length}` : w.luck}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function AskBoard({ time, w }: Part) {
  return (
    <g>
      {[[w.cook, w.asks], [w.robot, w.guesses]].map(([who, what], i) => {
        const y = 420 + i * 66
        const start = at('ask') + 1.4 + i * 3
        return (
          <g key={i} opacity={ramp(time, start - 1)}>
            <RowLabel x={60} y={y + 9}>{who}</RowLabel>
            <Arrow from={[190, y]} to={[270, y]} stroke={color.muted} width={6} grow={ramp(time, start)} />
            <Node x={460} y={y} width={350} height={54} size={27} text={what!} fill={i ? '#fff3cf' : '#dff1e7'} opacity={ramp(time, start + 0.4)} />
            <text x={690} y={y + 14} fontSize={40} fontWeight={750} fill={i ? color.sauce : color.leaf} opacity={ramp(time, start + 0.8)}>{i ? '!' : '?'}</text>
          </g>
        )
      })}
    </g>
  )
}

function MagicBoard({ time, w }: Part) {
  const start = at('magic')
  const rows = [[w.magic, 0], [w.words, rightOnes(clear)]] as const
  return (
    <g>
      {rows.map(([text, right], i) => {
        const y = 420 + i * 66
        return (
          <g key={i} opacity={ramp(time, start + 0.4 + i * 2.8)}>
            <RowLabel x={40} y={y + 9}>{text}</RowLabel>
            {clear.map((_, n) => {
              // In the first row nothing helps. In the second, the same pizzas as on the counter.
              const good = i === 1 && isRight(clear[n]!)
              return (
                <g key={n}>
                  <rect x={280 + n * 86} y={y - 26} width={72} height={52} rx={8} fill={color.track} />
                  <Mark x={316 + n * 86} y={y} ok={good} r={19} opacity={ramp(time, start + 1.4 + i * 2.8 + n * 0.25, 0.4)} />
                </g>
              )
            })}
            <text x={912} y={y + 12} fontSize={36} fontWeight={750} textAnchor="end" fill={i ? color.leaf : color.sauce} opacity={ramp(time, start + 2.8 + i * 2.8)}>{right} / {clear.length}</text>
          </g>
        )
      })}
    </g>
  )
}

function Loop({ time, w }: Part) {
  const step = Math.floor((time - at('recap')) / 1.1) % 3
  return (
    <g>
      {[w.say, w.test, w.fix].map((text, i) => (
        <g key={i}>
          <Node x={170 + i * 310} y={428} width={250} height={64} size={28} text={text} fill={i === step ? color.cheese : color.track} />
          {i < 2 && <Arrow from={[304 + i * 310, 428]} to={[348 + i * 310, 428]} width={6} />}
        </g>
      ))}
      <path d="M790 466V502H480V478" stroke={color.leaf} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" fill="none" strokeDasharray="14 10" strokeDashoffset={-time * 40} />
      <path d="M468 484L480 470L492 484" stroke={color.leaf} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" fill="none" />
    </g>
  )
}
