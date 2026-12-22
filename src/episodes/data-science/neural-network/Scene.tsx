import { fill, type Lang, percent } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { HelperCook, Photo, type PhotoKind } from '../../../shop/Machine'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Crowd } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { AFTER, BEFORE, between, type Last, look, MIDDLE, photos, sureOf, type Three } from './net'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

const [FIRST, SECOND, LAST] = [330, 566, 820] as const
const ROWS = [62, 180, 298] as const
const SKINS = ['#e2ac84', '#8f5e3f', '#f3cba9'] as const
const TONES = [['#2f6f94', color.sauce, '#d9930d'], ['#8a5a3c', '#cf5f8a', '#c98a1a']] as const

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      <PlainWall tint="#d9d2ea" />
      {time < at('dots') ? <Seen {...part} />
        : time < at('first') ? <Dots {...part} />
        : time >= at('deep') && time < at('clues') ? <Deep {...part} />
        : time >= at('brain') && time < at('recap') ? <Learners {...part} />
        : <Rows {...part} />}
      {time >= at('name') && time < at('clues') && <Plate x={time < at('deep') ? 114 : 480} y={time < at('deep') ? 40 : 38} size={time < at('deep') ? 25 : 32} text={time < at('deep') ? 'Neural network' : 'Deep learning'} opacity={show('name', 'deep') + show('deep', 'clues')} />}
      {time >= at('recap') && <Plate x={114} y={40} size={25} text="Neural network" opacity={show('recap')} />}
      <Board>
        {time < at('dots') ? <Answers {...part} />
          : time < at('first') ? <Numbers {...part} />
          : time < at('last') ? <Heard {...part} />
          : time < at('add') ? <Sure {...part} />
          : time < at('wrong') ? <Sum {...part} />
          : time < at('name') ? <Voices {...part} />
          : time < at('deep') ? <Names {...part} />
          : time < at('clues') ? <Slope {...part} />
          : time < at('brain') ? <Riddles {...part} />
          : time < at('recap') ? <Examples {...part} />
          : <Sure {...part} />}
      </Board>
      <Cut time={time} at={[at('dots'), at('first'), at('wrong'), at('name'), at('deep'), at('clues'), at('brain'), at('recap')]} />
    </>
  )
}

function Seen({ time, w }: Part) {
  return (
    <g>
      <Photo x={480} y={172} kind="pizza" size={250} turn={Math.sin(time * 1.3) * 1.5} />
      <Person x={180} y={364} look={1} time={time} mood={1} arms="point" />
      <Person x={780} y={364} look={OWNER} time={time} mood={0.1} facing={-1} />
      <Bubble x={180} y={180} text={w.pizza} opacity={ramp(time, at('open') + 0.8)} />
      <Bubble x={780} y={146} text={w.how} opacity={ramp(time, at('open') + 3)} />
    </g>
  )
}

const kinds: PhotoKind[] = ['pizza', 'ball', 'lemon', 'flag']

function Answers({ time }: Part) {
  return (
    <g>
      {kinds.map((kind, i) => (
        <g key={kind} transform={`translate(${168 + i * 208} 0)`}>
          <Photo x={-28} y={450} kind={kind} size={112} />
          <Mark x={64} y={452} ok={i === 0} r={24} opacity={ramp(time, at('open') + 1 + i * 0.7)} />
        </g>
      ))}
    </g>
  )
}

function Dots({ time, w }: Part) {
  const dots = ramp(time, at('dots') + 0.5, 1.4)
  return (
    <g>
      <Photo x={330} y={172} kind="pizza" size={250} dots={dots} />
      <HelperCook x={690} y={184} time={time} size={1.2} mood={-0.8} />
      <Bench x={570} width={240} />
      <Bubble x={690} y={86} text={w.lost} opacity={ramp(time, at('dots') + 3.4)} />
      {[0, 1, 2, 3].map((i) => {
        const t = (time * 0.6 + i / 4) % 1
        return dots > 0.9 ? <rect key={i} x={mix(470, 610, t)} y={180 + Math.sin(i * 2.4) * 40} width={14} height={14} fill={[color.cheese, '#c2301f', '#cf8f42', '#a9ccd3'][i]} opacity={Math.sin(t * Math.PI)} /> : null
      })}
    </g>
  )
}

/** Three dots of the photo, as the computer has them: only numbers. */
function Numbers({ time, w }: Part) {
  const samples = [['#ffd66b', '255 214 107'], ['#c2301f', '194 48 31'], ['#a9ccd3', '169 204 211']] as const
  return (
    <g>
      {samples.map(([tone, text], i) => {
        const shown = ramp(time, at('dots') + 1.8 + i * 0.8)
        return (
          <g key={tone} transform={`translate(${50 + i * 302} 0)`} opacity={shown}>
            <rect y={410} width={68} height={68} rx={5} fill={tone} stroke={color.ink} strokeWidth={3} />
            <text className="code" x={84} y={454} fontSize={26} fontWeight={700} fill={color.ink}>{text}</text>
          </g>
        )
      })}
      <text x={480} y={522} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('dots') + 4)}>{w.dots}</text>
    </g>
  )
}

/** The photo that is shown now, and how much the last cook has practised. */
function state(time: number): { photo: Three; kind: PhotoKind; last: Last } {
  if (time >= at('wrong') && time < at('name')) return { photo: photos.ball, kind: 'ball', last: between(learned(time)) }
  return { photo: photos.pizza, kind: 'pizza', last: AFTER }
}
const learned = (time: number) => ramp(time, at('wrong') + 5.2, 2.8)

/** When each row wakes up, counted from the start of the story in this cue. */
function wake(time: number): [number, number, number] {
  if (time >= at('recap')) return [at('recap') + 0.8, at('recap') + 2, at('recap') + 3.2]
  if (time >= at('name')) return [0, 0, 0]
  if (time >= at('wrong')) return [at('wrong') + 0.6, at('wrong') + 1.2, at('wrong') + 1.8]
  return [at('first') + 1, at('middle') + 0.4, at('last') + 0.4]
}

function Rows({ time, w, lang }: Part) {
  const { photo, kind, last } = state(time)
  const { first, middle } = look(photo, last)
  const sure = sureOf(photo, last)
  const [one, two, three] = wake(time)
  const intro = time < at('add')
  // Before a row has its turn, its cooks only wait there, a little pale.
  const seen = (start: number) => (intro ? mix(0.22, 1, ramp(time, start - 0.4)) : 1)
  const mystery = time >= at('clues') && time < at('brain')
  const adding = time >= at('add') && time < at('wrong')
  const named = time >= at('name') && time < at('deep')
  const fooled = kind === 'ball' && sure > 50
  const names = (list: string[], from: number) => (mystery ? list.map((_, i) => fill(w.clue, { n: from + i })) : list)
  const value = (x: number) => (Math.round(x * 10) / 10).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')
  return (
    <g>
      {ROWS.map((y, i) => <Wire key={i} from={[178, 188]} to={[FIRST - 34, y]} weight={0.25} time={time} start={one - 0.8} opacity={seen(one)} />)}
      {MIDDLE.map((weights, to) => weights.map((weight, from) => (
        <Wire key={`${to}${from}`} from={[FIRST + 42, ROWS[from]!]} to={[SECOND - 34, ROWS[to]!]} weight={weight} time={time} start={two - 0.4} opacity={seen(two) * (adding && to !== 1 ? 0.25 : 1)} tone={TONES[0][from]!} />
      )))}
      {last.weights.map((weight, from) => (
        <Wire key={from} from={[SECOND + 42, ROWS[from]!]} to={[LAST - 48, 186]} weight={weight * 1.25} time={time} start={three - 0.4} opacity={seen(three) * (adding ? 0.25 : 1)} tone={TONES[1][from]!} />
      ))}

      <Photo x={104} y={mystery || time < at('name') ? 184 : 196} kind={kind} size={146} turn={Math.sin(time * 1.2) * 1.2} />
      {names(w.clues, 1).map((name, i) => <Helper key={i} x={FIRST} y={ROWS[i]!} time={time} seed={i} name={name} value={value(first[i]!)} strength={first[i]! / 10} on={ramp(time, one + i * 0.7, 0.4)} tone={TONES[0][i]!} opacity={seen(one)} mystery={mystery} />)}
      {names(w.parts, 4).map((name, i) => <Helper key={i} x={SECOND} y={ROWS[i]!} time={time} seed={i + 4} name={name} value={value(middle[i]!)} strength={middle[i]! / 10} on={ramp(time, two + 0.6 + i * 0.7, 0.4)} tone={TONES[1][i]!} opacity={seen(two) * (adding && i !== 1 ? 0.45 : 1)} mystery={mystery} glow={adding && i === 1 ? 1 : 0} />)}

      <HelperCook x={LAST} y={196} time={time} seed={9} size={0.86} mood={fooled ? 0.7 : 0.8} skin="#c98d64" tone={color.leaf} glow={intro ? ramp(time, three + 0.6) * 0.8 : 0} opacity={seen(three)} />
      <Node x={LAST} y={262} text={w.sign} size={22} fill="#fffdf6" stroke={color.ink} opacity={seen(three)} />
      <Bubble x={LAST} y={122} shift={16} size={28} text={`${w.sure}\n${percent(sure, lang)}`} opacity={ramp(time, three + 0.8)} />
      {kind === 'ball' && <Mark x={LAST + 98} y={196} ok={!fooled} r={24} opacity={fooled ? ramp(time, at('wrong') + 3) : ramp(learned(time), 0.75, 0.2)} />}
      {time >= at('last') && time < at('add') && <Mark x={LAST + 98} y={196} ok r={24} opacity={ramp(time, three + 1.6)} />}

      {named && (
        <g>
          <g opacity={ramp(time, at('name') + 2)}>
            <circle cx={LAST} cy={184} r={66} fill="none" stroke={color.ink} strokeWidth={4} strokeDasharray="9 7" />
            <Plate x={LAST} y={316} size={26} text="neuron" />
          </g>
          <Plate x={448} y={62} size={24} text="weight" fill="#2f6f94" opacity={ramp(time, at('name') + 4.2)} />
          <g opacity={ramp(time, at('name') + 6.4)}>
            <rect x={SECOND - 66} y={6} width={132} height={352} rx={16} fill="none" stroke={color.sauce} strokeWidth={4} strokeDasharray="10 8" />
            <Plate x={SECOND + 116} y={336} size={24} text="layer" fill={color.sauce} />
          </g>
        </g>
      )}
    </g>
  )
}

function Helper({ x, y, time, seed, name, value, strength, on, tone, opacity, mystery, glow = 0 }: {
  x: number; y: number; time: number; seed: number; name: string; value: string; strength: number; on: number; tone: string; opacity: number; mystery: boolean; glow?: number
}) {
  return (
    <g opacity={opacity}>
      <HelperCook x={x} y={y} time={time} seed={seed} mood={on > 0.5 ? strength * 1.6 - 0.6 : 0} skin={SKINS[seed % 3]} tone={tone} glow={glow || on * (1 - on) * 4} />
      <Node x={x} y={y + 38} text={name} size={20} height={30} width={118} fill={mystery ? '#e6e9f5' : '#fffdf6'} stroke={tone} dashed={mystery} />
      <g opacity={on} transform={`translate(${x + 41} ${y - 24})`}>
        <circle r={20} fill={color.ink} />
        <text y={7} fontSize={20} fontWeight={750} textAnchor="middle" fill="#fff">{mystery ? '?' : value}</text>
      </g>
    </g>
  )
}

/** A voice on its way to the next row. The louder it is, the thicker the line. */
function Wire({ from, to, weight, time, start, opacity, tone = color.inkSoft }: {
  from: readonly [number, number]; to: readonly [number, number]; weight: number; time: number; start: number; opacity: number; tone?: string
}) {
  const quiet = weight < 0.05
  const t = (time * 0.55 + from[1] * 0.013) % 1
  const awake = time > start
  return (
    <g opacity={opacity}>
      <path d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke={quiet ? color.muted : tone} strokeWidth={quiet ? 1.5 : 2 + weight * 9} opacity={quiet ? 0.45 : 0.5} strokeLinecap="round" />
      {!quiet && awake && <circle cx={mix(from[0], to[0], t)} cy={mix(from[1], to[1], t)} r={3.5 + weight * 4.5} fill="#fff" stroke={tone} strokeWidth={3} opacity={Math.sin(t * Math.PI)} />}
    </g>
  )
}

/** What each cook of one row has found, from 0 to 10. */
function Heard({ time, w, lang }: Part) {
  const second = time >= at('middle')
  const { first, middle } = look(photos.pizza, AFTER)
  const values = second ? middle : first
  const start = second ? at('middle') + 1 : at('first') + 1
  return (
    <g>
      {(second ? w.parts : w.clues).map((name, i) => {
        const y = 404 + i * 50
        const grow = ramp(time, start + i * (second ? 0.7 : 1.4), 0.8)
        return (
          <g key={name}>
            <RowLabel y={y + 9}>{name}</RowLabel>
            <rect x={230} y={y - 17} width={600} height={34} rx={7} fill={color.track} />
            <rect x={230} y={y - 17} width={60 * values[i]! * grow} height={34} rx={7} fill={TONES[second ? 1 : 0][i]} />
            <text x={920} y={y + 10} fontSize={29} fontWeight={750} textAnchor="end" fill={color.ink} opacity={grow}>{decimal(values[i]!, lang)}</text>
          </g>
        )
      })}
    </g>
  )
}

const decimal = (x: number, lang: Lang) => (Math.round(x * 10) / 10).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')

function Sure({ time, w, lang }: Part) {
  const recap = time >= at('recap')
  const sure = sureOf(photos.pizza, AFTER)
  const grow = ramp(time, recap ? at('recap') + 3.6 : at('last') + 1, 1.4)
  return (
    <g>
      <text x={60} y={424} fontSize={29} fontWeight={700} fill={color.ink}>{w.sure}</text>
      <text x={900} y={426} fontSize={42} fontWeight={750} textAnchor="end" fill={color.leaf} opacity={clamp(grow * 4)}>{percent(Math.round(sure * grow), lang)}</text>
      <rect x={60} y={446} width={840} height={50} rx={9} fill={color.track} />
      <rect x={60} y={446} width={8.4 * sure * grow} height={50} rx={9} fill={color.leaf} />
    </g>
  )
}

/** The sum of the tomato cook: 9 times 0.3 and 8 times 0.7. */
function Sum({ time, w, lang }: Part) {
  const weights = MIDDLE[1]!
  const heard = photos.pizza
  const start = at('add')
  const total = ramp(time, start + 4.6)
  return (
    <g>
      {[0, 1].map((i) => {
        const x = 60 + i * 316
        const shown = ramp(time, start + 0.8 + i * 1.4)
        return (
          <g key={i} opacity={shown} transform={`translate(${x} 0)`}>
            <Node x={56} y={446} width={110} height={58} size={24} text={w.clues[i]!} fill={TONES[0][i]} ink="#fff" />
            <text x={128} y={457} fontSize={32} fontWeight={750} fill={color.ink}>{heard[i]} ×</text>
            <text x={228} y={457 + weights[i]! * 4} fontSize={26 + weights[i]! * 20} fontWeight={750} textAnchor="middle" fill={TONES[0][i]}>{decimal(weights[i]!, lang)}</text>
            {i === 0 && <text x={286} y={457} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 2)}>+</text>}
            <Loud x={228} y={504} amount={weights[i]!} time={time} tone={TONES[0][i]!} />
          </g>
        )
      })}
      <g opacity={total}>
        <text x={696} y={457} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.inkSoft}>=</text>
        <Node x={824} y={446} width={190} height={66} size={30} text={`${w.parts[1]!} ${decimal(look(heard, AFTER).middle[1], lang)}`} fill={TONES[1][1]} ink="#fff" />
      </g>
    </g>
  )
}

/** A loudspeaker. More waves mean a louder voice. */
function Loud({ x, y, amount, time, tone }: { x: number; y: number; amount: number; time: number; tone: string }) {
  return (
    <g transform={`translate(${x - 18} ${y})`}>
      <path d="M-12-6H-4L7-15V15L-4 6H-12Z" fill={tone} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${15 + i * 10} ${-7 - i * 4}Q${22 + i * 11} 0 ${15 + i * 10} ${7 + i * 4}`} stroke={tone} strokeWidth={4} strokeLinecap="round" fill="none" opacity={clamp(amount * 3.4 - i) * (0.75 + 0.25 * Math.sin(time * 9 - i))} />)}
    </g>
  )
}

/** The three voices the last cook hears, before and after a lot of practice. */
function Voices({ time, w, lang }: Part) {
  const { last } = state(time)
  const sure = sureOf(photos.ball, last)
  const done = learned(time)
  return (
    <g>
      <text x={28} y={404} fontSize={24} fontWeight={700} fill={color.ink}>{w.voice}</text>
      {w.parts.map((name, i) => {
        const x = 40 + i * 190
        return (
          <g key={name}>
            <rect x={x} y={424} width={158} height={30} rx={7} fill={color.track} />
            <rect x={x} y={424} width={158 * clamp(last.weights[i]! / 1.25)} height={30} rx={7} fill={TONES[1][i]} />
            <path d={`M${x + 158 * (BEFORE.weights[i]! / 1.25)} 418V460`} stroke={color.ink} strokeWidth={3} strokeDasharray="5 4" opacity={done} />
            <text x={x} y={488} fontSize={24} fontWeight={650} fill={color.ink}>{name}</text>
            <Loud x={x + 140} y={479} amount={last.weights[i]!} time={time} tone={TONES[1][i]!} />
          </g>
        )
      })}
      <path d="M622 390V516" stroke={color.track} strokeWidth={4} />
      <Photo x={700} y={446} kind="ball" size={92} />
      <text x={924} y={414} fontSize={24} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.sure}</text>
      <text x={924} y={468} fontSize={48} fontWeight={750} textAnchor="end" fill={sure > 50 ? color.sauce : color.leaf} opacity={ramp(time, at('wrong') + 2.4)}>{percent(sure, lang)}</text>
      <text x={924} y={508} fontSize={22} fontWeight={650} textAnchor="end" fill={color.leaf} opacity={ramp(done, 0.8, 0.2)}>{w.practice}</text>
    </g>
  )
}

function Names({ time, w }: Part) {
  const rows = [[w.cook, 'neuron', color.ink, 2], [w.loud, 'weight', '#2f6f94', 4.2], [w.row, 'layer', color.sauce, 6.4]] as const
  return (
    <g>
      {rows.map(([from, to, tone, start], i) => {
        const shown = ramp(time, at('name') + start)
        const x = 170 + i * 310
        return (
          <g key={to}>
            <Node x={x} y={412} width={220} height={46} size={25} text={from} />
            <Arrow from={[x, 440]} to={[x, 468]} width={5} opacity={shown} />
            <Node x={x} y={500} width={220} height={50} size={29} text={to} fill={tone} ink="#fff" opacity={shown} />
          </g>
        )
      })}
    </g>
  )
}

/** Many layers with many neurons. A wave of light runs through them. */
function Deep({ time }: Part) {
  const [columns, rows] = [10, 6]
  const X = (c: number) => 100 + c * 84.5
  const Y = (r: number) => 98 + r * 41
  const wave = ((time - at('deep')) * 0.42) % 1.25
  const lit = (c: number) => Math.max(0, 1 - Math.abs(wave * columns - c) / 1.6)
  return (
    <g>
      <rect x={52} y={70} width={856} height={262} rx={16} fill="#22312d" />
      {Array.from({ length: columns - 1 }, (_, c) => Array.from({ length: rows }, (_, r) => Array.from({ length: rows }, (_, to) => (
        <path key={`${c}-${r}-${to}`} d={`M${X(c)} ${Y(r)}L${X(c + 1)} ${Y(to)}`} stroke={lit(c + 0.5) > 0.2 ? color.cheese : '#8fb5aa'} strokeWidth={0.8 + ((c * 7 + r * 5 + to * 3) % 5) * 0.6} opacity={0.18 + lit(c + 0.5) * 0.4} />
      ))))}
      {Array.from({ length: columns }, (_, c) => Array.from({ length: rows }, (_, r) => {
        const strong = ((c * 5 + r * 3) % 7) / 7
        return <circle key={`${c}-${r}`} cx={X(c)} cy={Y(r)} r={10 + lit(c) * strong * 5} fill={lit(c) > 0.15 ? color.cheese : '#dbe6e7'} opacity={0.55 + lit(c) * strong * 0.45} />
      }))}
    </g>
  )
}

/** The voices change step by step, and the mistakes get smaller. */
function Slope({ time, w }: Part) {
  const X = (t: number) => 60 + t * 360
  const Y = (t: number) => 396 + 104 * (1 - (2 * t - 1) ** 2)
  const n = clamp((time - at('deep') - 1.4) / 0.9, 0, 6)
  const place = (k: number) => 0.5 - 0.46 * 0.6 ** k
  const p = mix(place(Math.floor(n)), place(Math.floor(n) + 1), ease(n % 1))
  return (
    <g>
      <path d={`M${Array.from({ length: 31 }, (_, i) => `${X(i / 30).toFixed(1)} ${Y(i / 30).toFixed(1)}`).join('L')}`} stroke={color.leaf} strokeWidth={7} fill="none" strokeLinecap="round" />
      <circle cx={X(p)} cy={Y(p) - 17} r={14} fill={color.sauce} stroke={color.ink} strokeWidth={3} />
      <Arrow from={[462, 446]} to={[530, 446]} width={6} grow={ramp(time, at('deep') + 1.4)} />
      <Node x={735} y={416} width={350} height={50} size={27} text="gradient descent" fill={color.ink} ink="#fff" opacity={ramp(time, at('deep') + 3)} />
      <text x={735} y={486} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.leaf} opacity={ramp(time, at('deep') + 4.4)}>{w.less}</text>
    </g>
  )
}

/** Clues as a trained layer may have them: patterns without a good name. */
function Riddles({ time }: Part) {
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const x = 62 + k * 146
        const shown = ramp(time, at('clues') + 1.6 + k * 0.5)
        return (
          <g key={k} transform={`translate(${x} 390)`} opacity={shown}>
            <rect width={104} height={104} rx={8} fill={color.ink} />
            {Array.from({ length: 36 }, (_, i) => {
              const [cx, cy] = [i % 6, Math.floor(i / 6)]
              const v = 0.5 + 0.5 * Math.sin(cx * (0.6 + k * 0.35) + cy * (1.7 - k * 0.4) + Math.cos(cx * cy * 0.3 + k) * 1.6 + time * 0.8)
              return <rect key={i} x={7 + cx * 15} y={7 + cy * 15} width={14} height={14} rx={2} fill={TONES[k % 2]![k % 3]} opacity={0.15 + v * 0.85} />
            })}
            <text x={52} y={134} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>?</text>
          </g>
        )
      })}
    </g>
  )
}

function Learners({ time, w }: Part) {
  const start = at('brain')
  return (
    <g>
      <Person x={110} y={364} look={5} time={time} mood={1} arms="wave" />
      {[0, 1, 2].map((i) => <Photo key={i} x={244 + i * 58} y={286 - i * 14} kind="pizza" size={74} turn={-8 + i * 8} opacity={ramp(time, start + 0.6 + i * 0.4)} />)}
      <Bubble x={110} y={176} text={w.pizza} opacity={ramp(time, start + 2)} />
      <path d="M470 24V336" stroke={color.woodDark} strokeWidth={5} strokeDasharray="4 13" strokeLinecap="round" />
      {Array.from({ length: 26 }, (_, i) => {
        const shown = ramp(time, start + 3 + i * 0.09, 0.3)
        const column = i % 5
        return <Photo key={i} x={760 + column * 38} y={mix(-60, 330 - Math.floor(i / 5) * 40 - column * 3, shown)} kind={kinds[(i * 3 + Math.floor(i / 5)) % 4]!} size={62} turn={((i * 37) % 24) - 12} opacity={shown > 0 ? 1 : 0} />
      })}
      <HelperCook x={600} y={170} time={time} seed={3} size={1.15} mood={0.3} tone={color.leaf} />
      <HelperCook x={534} y={212} time={time} seed={5} size={0.74} mood={0.3} skin={SKINS[1]} />
      <HelperCook x={666} y={212} time={time} seed={7} size={0.74} mood={0.3} skin={SKINS[2]} tone="#2f6f94" />
      <Bench x={496} width={208} />
    </g>
  )
}

function Examples({ time, w }: Part) {
  const more = Math.floor(ramp(time, at('brain') + 3, 3.4) * 1500)
  return (
    <g>
      <RowLabel y={412}>{w.you}</RowLabel>
      <Crowd x={176} y={404} count={3} columns={100} step={7} tone={color.leaf} />
      <text x={930} y={412} fontSize={26} fontWeight={700} textAnchor="end" fill={color.leaf}>{w.few}</text>
      <RowLabel y={482}>{w.it}</RowLabel>
      <Crowd x={176} y={438} count={more} columns={100} step={6} tone={color.sauce} />
      <text x={930} y={482} fontSize={26} fontWeight={700} textAnchor="end" fill={color.sauce} opacity={ramp(time, at('brain') + 5.4)}>{w.many}</text>
    </g>
  )
}
