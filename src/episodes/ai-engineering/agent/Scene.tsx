import type { ReactNode } from 'react'
import { fill, type Lang, percent } from '../../../engine/language'
import { clamp, during, ease, follow, mix, ramp } from '../../../engine/timeline'
import { Slip, Till } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { OVEN_SLOTS } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Jar, Mozzarella } from '../../../shop/Props'
import { Robot } from '../../../shop/Robot'
import { Monitor } from '../../../shop/Shelf'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import { Fridge, Garland, Padlock } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { script } from './script'
import { allRight, EACH, GOAL, MANY, run } from './steps'
import { words } from './words'

const { at } = script
type W = (typeof words)[Lang]
interface Part { time: number; w: W; lang: Lang }

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const is = (from: string, to: string) => time >= at(from) && time < at(to)
  return (
    <>
      <PlainWall tint="#cfe0c4" />
      {time < at('loop') ? <OnlyText {...part} />
        : time < at('name') ? <Kitchen {...part} />
        : time < at('workflow') ? <Ring {...part} />
        : time < at('computer') ? <TwoWays {...part} />
        : time < at('errors') ? <Coding {...part} />
        : time < at('ask') ? <Path {...part} />
        : time < at('recap') ? <MayI {...part} />
        : <Party {...part} />}
      <Plate x={480} y={44} size={34} text="Agent" opacity={show('name', 'workflow')} />
      <Plate x={480} y={104} size={34} text="Agent" opacity={show('recap')} />
      <Board>
        {time < at('loop') ? <Answer {...part} />
          : time < at('surprise') ? <Loop time={time} start={at('loop')} texts={[part.w.look, part.w.decide, part.w.step]} goal={part.w.goal} />
          : time < at('name') ? <Plan {...part} />
          : is('name', 'workflow') ? <Loop time={time} start={at('name')} texts={[part.w.model, part.w.tool, part.w.result]} goal={part.w.goal} />
          : is('workflow', 'computer') ? <Rows {...part} />
          : is('computer', 'errors') ? <Tests {...part} />
          : is('errors', 'limits') ? <Chance {...part} />
          : is('limits', 'ask') ? <Limit {...part} />
          : is('ask', 'recap') ? <Yes {...part} />
          : <Loop time={time} start={at('recap')} texts={[part.w.look, part.w.decide, part.w.step]} goal={part.w.goal} done={ramp(time, at('recap') + 3.4)} />}
      </Board>
      <Cut time={time} at={['loop', 'name', 'workflow', 'computer', 'errors', 'limits', 'ask', 'recap'].map(at)} />
    </>
  )
}

/** A beautiful plan on paper, and an empty kitchen. */
function OnlyText({ time, w }: Part) {
  const later = time >= at('nothing')
  const written = clamp((time - at('open') - 2.4) / 3.6) * w.lines.length
  return (
    <g>
      <Garland y={0} time={time} width={960} opacity={0.9} />
      <OvenAt x={858} scale={0.66} time={time} heat={0.12} />
      <Fridge x={700} y={364} />
      <Person x={98} y={364} look={OWNER} time={time} mood={later ? -0.6 : 0.9} arms={later ? 'down' : 'wave'} />
      <Robot x={256} y={364} time={time} arms={later ? 'shrug' : 'work'} mood={later ? 0 : 0.9} look={later ? 0 : 0.6} />
      <g transform="translate(364 92)">
        <rect x={5} y={6} width={254} height={206} rx={6} fill="#0d231e" opacity={0.18} />
        <rect width={254} height={206} rx={6} fill="#fffdf6" />
        <rect width={254} height={12} rx={5} fill={color.sauce} />
        <text x={127} y={48} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.plan}</text>
        {w.lines.map((line, i) => (
          <text key={i} x={20} y={94 + i * 42} fontSize={24} fontWeight={600} fill={color.ink} opacity={ramp(written, i, 0.8)}>{line}</text>
        ))}
      </g>
      <Mark x={700} y={118} ok={false} r={24} opacity={ramp(time, at('nothing') + 1)} />
      <Mark x={858} y={300} ok={false} r={24} opacity={ramp(time, at('nothing') + 3)} />
      <Bubble x={98} y={176} shift={8} text={w.ask} opacity={during(script, time, 'open', 'nothing')} />
      <Bubble x={98} y={176} shift={8} text={w.hungry} opacity={during(script, time, 'nothing', 'loop')} />
    </g>
  )
}

function Answer({ time, w }: Part) {
  const later = ramp(time, at('nothing') + 0.4)
  return (
    <g>
      <Node x={140} y={420} width={190} height={56} size={27} text={w.question} fill="#fff" stroke={color.ink} />
      <Arrow from={[242, 420]} to={[312, 420]} grow={ramp(time, at('open') + 1.6)} width={5} />
      <Node x={420} y={420} width={190} height={56} size={27} text={w.model} fill={color.cheese} />
      <Arrow from={[522, 420]} to={[592, 420]} grow={ramp(time, at('open') + 3)} width={5} />
      <Node x={700} y={420} width={190} height={56} size={27} text={w.text} fill="#fff" stroke={color.ink} opacity={ramp(time, at('open') + 3.8)} />
      <g opacity={later}>
        <text x={48} y={504} fontSize={28} fontWeight={700} fill={color.ink}>{w.guests}: 20</text>
        <text x={326} y={504} fontSize={28} fontWeight={700} fill={color.sauce}>{w.pizzas}: 0 / {GOAL}</text>
        {Array.from({ length: GOAL }, (_, i) => <ellipse key={i} cx={630 + i * 66} cy={495} rx={27} ry={14} fill="none" stroke={color.muted} strokeWidth={3} strokeDasharray="6 5" />)}
      </g>
    </g>
  )
}

const FRIDGE = 92
const PLACES = Array.from({ length: GOAL }, (_, i) => 416 + i * 58)

/** The robot really goes to the fridge, finds it empty and changes its plan. */
function Kitchen({ time, w }: Part) {
  const [s, c] = [at('surprise'), at('change')]
  const x = follow([[at('loop') + 3, 372], [at('loop') + 4.6, 236], [c + 0.6, 236], [c + 1.3, 304], [c + 3.6, 304], [c + 5, 676]], time, ease)
  const stops = [at('loop') + 3, at('loop') + 4.6, c + 0.6, c + 1.3, c + 3.6, c + 5]
  const rolling = stops.some((stop, i) => i % 2 === 0 && time > stop && time < stops[i + 1]!)
  const open = ramp(time, s + 0.3, 0.8)
  const bought = ramp(time, c + 2.8, 0.7)
  const baking = time > c + 5 && time < c + 6.6
  const ready = ramp(time, c + 6.5, 0.6)
  const sad = time > s + 1.2 && time < c + 1
  const thinking = time > at('loop') + 1.2 && time < at('loop') + 3
  return (
    <g>
      <Fridge x={FRIDGE} y={364} open={open}>
        <Jar x={-34} y={-178} />
        <Jar x={32} y={-178} full={0.9} />
        <ellipse cy={-114} rx={32} ry={16} fill="none" stroke={color.sauce} strokeWidth={3.5} strokeDasharray="7 6" />
        <g fill={color.sauce}><circle cx={-30} cy={-31} r={15} /><circle cx={2} cy={-31} r={15} /><circle cx={32} cy={-31} r={15} /></g>
        <path d="M-30-46v-5M2-46v-5M32-46v-5" stroke={color.leaf} strokeWidth={5} strokeLinecap="round" />
      </Fridge>
      <Mark x={FRIDGE} y={250} ok={false} r={17} opacity={ramp(time, s + 1.4)} />
      <Person x={532} y={346} look={OWNER} time={time} facing={-1} mood={sad ? -0.4 : 0.8} />
      <Bench x={386} width={292} />
      <OvenAt x={838} scale={0.8} time={time} heat={baking ? 1.1 : 0.55}>
        {baking && OVEN_SLOTS.map((slot, i) => <Pizza key={slot} x={slot} y={262} size={24} order={i} baked={clamp((time - c - 5) / 1.5)} />)}
      </OvenAt>
      {bought > 0 && ready < 1 && [430, 488, 578, 636].map((mx, i) => <Mozzarella key={mx} x={mx} y={mix(60, 250, ramp(time, c + 2.6 + i * 0.15, 0.6))} opacity={bought * (1 - ramp(time, c + 4.8))} />)}
      {ready > 0 && PLACES.map((px, i) => <Pizza key={px} x={px} y={mix(222, 249, ramp(time, c + 6.4 + i * 0.12, 0.4))} size={29} order={i % 3} baked={1} steam={time + i} />)}
      <Robot x={x} y={366} time={time} rolling={rolling} look={x > 330 && time > c ? 0.9 : -0.9}
        arms={baking ? 'point' : sad ? 'shrug' : time > at('loop') + 4.6 && time < s + 1.2 ? 'point' : 'down'} mood={sad ? -0.8 : 0.8} />
      {thinking && [0, 1, 2].map((i) => <circle key={i} cx={412 + i * 19} cy={118 - i * 15} r={6 + i * 4} fill="#fff" stroke={color.ink} strokeWidth={2.5} opacity={ramp(time, at('loop') + 1.3 + i * 0.3, 0.3)} />)}
      <Bubble x={236} y={134} shift={24} text={w.empty} opacity={ramp(time, s + 1.5, 0.4) * (1 - ramp(time, c + 0.2, 0.4))} />
      <Bubble x={532} y={160} shift={6} text={w.ok} opacity={ramp(time, c + 1.6, 0.4) * (1 - ramp(time, c + 4, 0.4))} />
    </g>
  )
}

/** Three stops in a circle. A light travels round until the goal is reached. */
function Loop({ time, start, texts, goal, done = 0 }: { time: number; start: number; texts: string[]; goal: string; done?: number }) {
  const lap = Math.max(0, time - start - 0.8) / 2.4
  const active = Math.floor((lap % 1) * 3)
  const X = [138, 370, 602]
  return (
    <g>
      <path d="M602 448V478Q602 506 574 506H166Q138 506 138 478V462" fill="none" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      <path d="M126 474L138 458L150 474" fill="none" stroke={color.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      {texts.map((text, i) => (
        <g key={i} opacity={ramp(time, start + 0.3 + i * 0.4)}>
          <Node x={X[i]!} y={420} width={186} height={58} size={26} text={text} fill={i === active && done < 0.5 ? color.cheese : color.track} stroke={i === active && done < 0.5 ? color.ink : 'none'} />
          {i < 2 && <Arrow from={[X[i]! + 98, 420]} to={[X[i]! + 132, 420]} width={5} />}
        </g>
      ))}
      {done < 0.5 && lap > 0 && <circle cx={lap % 1 > 0.66 ? mix(602, 138, ((lap % 1) - 0.66) / 0.34) : -20} cy={506} r={10} fill={color.sauce} />}
      <Arrow from={[702, 420]} to={[742, 420]} width={5} stroke={done > 0 ? color.leaf : color.muted} />
      <Node x={840} y={420} width={174} height={58} size={27} text={goal} dashed={done < 0.5} stroke={done > 0.5 ? color.leaf : color.muted} fill={done > 0.5 ? color.leaf : '#fff'} ink={done > 0.5 ? '#fff' : color.ink} />
      <Mark x={840} y={482} ok r={22} opacity={done} />
    </g>
  )
}

/** The plan is not written in advance. It is what the loop in steps.ts really does. */
const taken = run({ looked: false, cheese: 0, baked: 0 }, MANY)
function Plan({ time, w }: Part) {
  const [s, c] = [at('surprise'), at('change')]
  const name = { look: w.fridge, buy: w.buy, bake: w.bake, done: w.done }
  const fresh = ramp(time, c + 0.2, 0.7)
  const X = [294, 498, 702, 874]
  const moments = [s + 1.4, c + 3.2, c + 6.4, c + 7]
  return (
    <g>
      <RowLabel y={426}>{w.first}</RowLabel>
      {[w.fridge, w.bake].map((text, i) => (
        <g key={i} opacity={fresh > 0.5 && i ? 0.55 : 1}>
          <Node x={X[i]!} y={417} width={178} height={46} size={24} text={text} fill={i ? '#fff' : color.track} dashed={i > 0} stroke={i ? color.sauce : 'none'} />
          <Mark x={X[i]! + 84} y={398} ok={i === 0} r={15} opacity={ramp(time, s + (i ? 3.4 : 1.4))} />
          {i === 0 && <Arrow from={[388, 417]} to={[404, 417]} />}
        </g>
      ))}
      <g opacity={fresh}>
        <RowLabel y={496}>{w.now}</RowLabel>
        {taken.map((step, i) => {
          const last = step === 'done'
          return (
            <g key={i} opacity={i === 0 ? 1 : ramp(time, c + 0.4 + i * 0.5)}>
              <Node x={X[i]!} y={487} width={last ? 118 : 178} height={50} size={24} text={name[step]} fill={step === 'buy' ? color.cheese : last && time > moments[i]! ? color.leaf : color.track} ink={last && time > moments[i]! ? '#fff' : color.ink} />
              {i < 3 && <Arrow from={[X[i]! + 94, 487]} to={[X[i]! + 109, 487]} />}
              {!last && <Mark x={X[i]! + 84} y={464} ok r={15} opacity={ramp(time, moments[i]!, 0.4)} />}
            </g>
          )
        })}
      </g>
    </g>
  )
}

/** Thought, tool and result, clockwise from the left. */
const SPOTS = [Math.PI * 1.5, Math.PI * 0.25, Math.PI * 0.75]

/** The robot in the middle of its own loop. */
function Ring({ time }: Part) {
  // The light is at a stop when the same stop is lit on the board.
  const lap = Math.max(0, time - at('name') - 0.8) / 2.4
  const turn = Math.floor(lap) * Math.PI * 2 + follow([[-1 / 6, 0.75], [1 / 6, 1.5], [1 / 2, 2.25], [5 / 6, 2.75], [7 / 6, 3.5]].map(([a, b]) => [a!, b! * Math.PI] as const), lap % 1)
  const place = (a: number) => [480 + Math.sin(a) * 250, 222 - Math.cos(a) * 118] as const
  const [dx, dy] = place(turn)
  const icons: ReactNode[] = [
    <g key="model"><path d="M-20-22H20Q28-22 28-14V8Q28 16 20 16H-6L-18 28V16H-20Q-28 16-28 8V-14Q-28-22-20-22Z" fill="#fff" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" /><path d="M-7-9Q-6-15 0-15T7-9Q7-4 0-1V3M0 9.5V10" stroke={color.ink} strokeWidth={4} strokeLinecap="round" fill="none" /></g>,
    <g key="tool" stroke={color.ink} strokeLinecap="round"><ellipse cx={-6} cy={3} rx={19} ry={12} fill="#5d7378" strokeWidth={3.5} /><path d="M13 0L31-8" strokeWidth={7} /></g>,
    <g key="result"><rect x={-17} y={-22} width={34} height={44} rx={4} fill="#fff" stroke={color.ink} strokeWidth={4} /><path d="M-8-9H8M-8 1H8M-8 11H3" stroke={color.inkSoft} strokeWidth={4} strokeLinecap="round" /></g>,
  ]
  return (
    <g>
      <ellipse cx={480} cy={222} rx={250} ry={118} fill="#fff" opacity={0.35} />
      <ellipse cx={480} cy={222} rx={250} ry={118} fill="none" stroke={color.ink} strokeWidth={6} strokeDasharray="22 14" strokeDashoffset={-time * 40} />
      <Robot x={480} y={360} time={time} mood={0.9} look={Math.sin(turn) * 0.9} arms={Math.sin(turn) > 0 ? 'work' : 'down'} />
      {icons.map((icon, i) => {
        const [x, y] = place(SPOTS[i]!)
        const near = clamp(1 - Math.hypot(x - dx, y - dy) / 130)
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${1 + near * 0.2})`}>
            <circle r={43} fill={near > 0.2 ? color.cheese : '#fffdf6'} stroke={color.ink} strokeWidth={4} />
            {icon}
          </g>
        )
      })}
      <circle cx={dx} cy={dy} r={11} fill={color.sauce} stroke="#fff" strokeWidth={3} />
    </g>
  )
}

const pick = (time: number) => [0, 2, 1, 0, 1][Math.floor(Math.max(0, time - at('workflow') - 2.6) / 1.1) % 5]!

/** On the left a fixed list, on the right a free choice. */
function TwoWays({ time }: Part) {
  const now = Math.floor(Math.max(0, time - at('workflow')) / 1.2) % 3
  const chosen = pick(time)
  const signs = [560, 724, 888]
  return (
    <g>
      <rect width={474} height={340} fill="#dbe6e7" opacity={0.55} />
      <rect x={474} width={8} height={368} fill={color.ink} />
      <Plate x={237} y={38} size={27} text="Workflow" />
      <Plate x={724} y={38} size={27} text="Agent" />
      <Cook x={mix(112, 362, now / 2)} time={time} pose="making" />
      <Bench x={30} width={414} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Slip x={112 + i * 125} y={288} text={String(i + 1)} width={58} tone={i === now ? color.sauce : color.muted} turn={i === now ? Math.sin(time * 6) * 4 : 0} />
          {i < 2 && <Arrow from={[150 + i * 125, 318]} to={[198 + i * 125, 318]} stroke="#fff" width={5} />}
        </g>
      ))}
      <Pizza x={mix(112, 362, now / 2)} y={250} size={36} order={0} made={[0.3, 0.6, 1][now]} />
      {signs.map((x, i) => {
        const on = i === chosen && time > at('workflow') + 2.6
        return (
          <g key={x}>
            <circle cx={x} cy={116} r={43} fill={on ? color.cheese : '#fffdf6'} stroke={color.ink} strokeWidth={on ? 5 : 3} />
            {i === 0 && <g transform={`translate(${x} 142) scale(0.19)`}><Fridge x={0} y={0} /></g>}
            {i === 1 && <Mozzarella x={x} y={128} />}
            {i === 2 && <path d={`M${x} 90Q${x + 26} 112 ${x + 19} 130Q${x + 13} 142 ${x} 142T${x - 19} 130Q${x - 22} 118 ${x - 10} 108Q${x - 6} 118 ${x} 90Z`} fill={color.fire} stroke={color.sauce} strokeWidth={4} />}
          </g>
        )
      })}
      <Robot x={724} y={366} time={time} size={0.84} look={chosen - 1} arms={chosen === 1 ? 'wave' : 'point'} mood={0.8} />
    </g>
  )
}

function Rows({ time, w }: Part) {
  const now = Math.floor(Math.max(0, time - at('workflow')) / 1.2) % 3
  const chosen = pick(time)
  const right = ramp(time, at('workflow') + 3)
  return (
    <g>
      <path d="M478 388V522" stroke={color.track} strokeWidth={5} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Node x={100 + i * 137} y={428} width={84} height={58} size={30} text={String(i + 1)} fill={i === now ? color.cheese : color.track} />
          {i < 2 && <Arrow from={[148 + i * 137, 428]} to={[186 + i * 137, 428]} />}
        </g>
      ))}
      <text x={237} y={504} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.fixed}</text>
      <g opacity={right}>
        <Node x={544} y={428} width={72} height={58} size={34} text="?" fill={color.ink} ink="#fff" />
        {[w.look, w.buy, w.bake].map((text, i) => (
          <g key={i}>
            <path d={`M584 428L664 ${400 + i * 50}`} stroke={i === chosen ? color.sauce : color.muted} strokeWidth={i === chosen ? 6 : 3} />
            <Node x={794} y={400 + i * 50} width={256} height={42} size={24} text={text} fill={i === chosen ? color.cheese : color.track} />
          </g>
        ))}
        <text x={556} y={504} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.chooses}</text>
      </g>
    </g>
  )
}

/** Look, act, look at the result: the same loop at a computer. */
function Coding({ time, w }: Part) {
  const t = time - at('computer')
  const rows: [string, boolean | undefined, number][] = [[w.files, true, 1.2], [w.run, false, 3], [w.change, true, 4.8], [w.run, true, 6]]
  return (
    <g>
      <Bench x={250} width={680} />
      <Monitor x={590} y={256} width={560} height={204}>
        {rows.map(([text, ok, start], i) => (
          <g key={i} opacity={ramp(t, start, 0.3)} transform={`translate(0 ${12 + i * 46})`}>
            <rect x={14} width={532} height={40} rx={6} fill={ok ? '#e4f3ea' : '#ffe3da'} />
            <text x={30} y={29} fontSize={25} fontWeight={650} fill={color.ink}>{i + 1}. {text}</text>
            <Mark x={522} y={20} ok={ok!} r={14} opacity={ramp(t, start + 0.5, 0.3)} />
          </g>
        ))}
      </Monitor>
      <Robot x={138} y={364} time={time} look={0.9} arms="work" mood={t > 3.4 && t < 4.8 ? -0.5 : 0.8} />
    </g>
  )
}

function Tests({ time, w }: Part) {
  const t = time - at('computer')
  const fixed = t > 6.5
  return (
    <g>
      <text x={40} y={436} fontSize={29} fontWeight={700} fill={color.ink}>{w.tests}</text>
      {Array.from({ length: 8 }, (_, i) => {
        const shown = ramp(t, 3 + i * 0.07, 0.3)
        return (
          <g key={i}>
            <rect x={196 + i * 68} y={398} width={56} height={56} rx={8} fill={color.track} />
            <Mark x={224 + i * 68} y={426} ok={i !== 5 || fixed} r={18} opacity={shown} />
          </g>
        )
      })}
      <text x={196} y={504} fontSize={28} fontWeight={750} fill={fixed ? color.leaf : color.sauce} opacity={ramp(t, 3.6)}>{fixed ? `8 / 8: ${w.green}` : `7 / 8: ${w.bug}`}</text>
    </g>
  )
}

const slabX = (step: number) => 66 + (step - 1) * 43.6
/** How far the robot has come on the path of twenty steps. */
const walked = (time: number) => time < at('limits') ? 1 + clamp((time - at('errors') - 2) / 5.4) * (MANY - 1) : 1 + clamp((time - at('limits') - 0.4) / 4.4) * (MANY - 1)
const CHECKS = [5, 10, 15]

/** Twenty steps in a row. Later the path gets checks and an end. */
function Path({ time, w, lang }: Part) {
  const limits = time >= at('limits')
  const step = walked(time)
  const slip = limits ? 0 : Math.max(0, 1 - Math.abs(step - 13) / 1.2)
  return (
    <g>
      <rect y={334} width={960} height={34} fill="#8fb7c9" />
      <path d={`M0 344Q30 ${338 + Math.sin(time * 2) * 3} 60 344T120 344T180 344T240 344T300 344T360 344T420 344T480 344T540 344T600 344T660 344T720 344T780 344T840 344T900 344T960 344`} stroke="#fff" strokeOpacity={0.7} strokeWidth={3} fill="none" />
      {Array.from({ length: MANY }, (_, i) => {
        const n = i + 1
        const tips = n === 13 && !limits ? slip : 0
        return (
          <g key={n} transform={`translate(${slabX(n)} ${316 + tips * 8}) rotate(${tips * 16})`}>
            <rect x={-19} width={38} height={36} rx={7} fill={n <= step + 0.4 ? '#fffdf6' : '#c9d7d2'} stroke={color.ink} strokeWidth={2.5} />
            <text y={26} fontSize={21} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
          </g>
        )
      })}
      {!limits && (
        <g>
          <path d="M936 334V150" stroke={color.woodDark} strokeWidth={7} strokeLinecap="round" />
          <path d={`M936 152Q${914} ${146 + Math.sin(time * 4) * 6} 890 ${154 + Math.sin(time * 4) * 4}V198Q914 ${190 + Math.sin(time * 4) * 6} 936 196Z`} fill={color.leaf} />
        </g>
      )}
      {limits && CHECKS.map((n) => (
        <g key={n} transform={`translate(${slabX(n)} 0)`}>
          <path d="M22 314V96" stroke={color.woodDark} strokeWidth={6} />
          <rect x={-22} y={62} width={88} height={50} rx={7} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
          <path d="M8 86L18 96L36 76" stroke={color.leaf} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={n <= step ? 1 : 0.2} />
        </g>
      ))}
      {limits && (
        <g>
          <path d="M922 314V96" stroke={color.woodDark} strokeWidth={8} />
          <path d="M897 52H935L953 70V102L935 120H897L879 102V70Z" fill={color.sauce} stroke="#fff" strokeWidth={4} />
          <text x={916} y={95} fontSize={25} fontWeight={750} textAnchor="middle" fill="#fff">{w.stop}</text>
        </g>
      )}
      <g transform={`rotate(${slip * Math.sin(time * 14) * 7} ${slabX(step)} 316)`}>
        <Robot x={slabX(step) - (limits ? step / 3 : 0)} y={317} time={time} size={0.8} look={0.7} rolling={step > 1 && step < MANY} mood={slip > 0.1 ? -0.9 : 0.7} arms={slip > 0.1 ? 'shrug' : limits && step >= MANY ? 'wave' : 'down'} />
      </g>
      {!limits && <Bubble x={slabX(step)} y={128} shift={step > 17 ? (17 - step) * 6 : 0} text={percent(Math.round(allRight(EACH, Math.round(step)) * 100), lang)} size={31} opacity={ramp(time, at('errors') + 0.6)} />}
    </g>
  )
}

/** 0.95, then 0.95 of that, and so on. */
function Chance({ time, w, lang }: Part) {
  const step = Math.round(walked(time))
  const last = step === MANY
  const H = 104
  return (
    <g>
      <text x={34} y={412} fontSize={26} fontWeight={700} fill={color.ink}>{fill(w.each, { n: step })}</text>
      <text x={34} y={466} fontSize={52} fontWeight={750} fill={last ? color.sauce : color.ink}>{percent(Math.round(allRight(EACH, step) * 100), lang)}</text>
      <text x={34} y={494} fontSize={22} fontWeight={650} fill={color.inkSoft}>{w.math}</text>
      <text x={34} y={524} fontSize={20} fontWeight={600} fill={color.inkSoft}>{w.nobody}</text>
      <path d="M312 510H934" stroke={color.muted} strokeWidth={3} />
      {Array.from({ length: MANY }, (_, i) => {
        const n = i + 1
        const height = allRight(EACH, n) * H
        const up = n <= step ? 1 : 0
        return (
          <g key={n}>
            <rect x={318 + i * 30.6} y={508 - H} width={24} height={H} rx={4} fill={color.track} />
            {up > 0 && <rect x={318 + i * 30.6} y={508 - height} width={24} height={height} rx={4} fill={n === MANY ? color.sauce : color.counter} />}
          </g>
        )
      })}
      <text x={318} y={396} fontSize={22} fontWeight={750} fill={color.ink}>{percent(EACH * 100, lang)}</text>
      <text x={926} y={396} fontSize={24} fontWeight={750} textAnchor="end" fill={color.sauce} opacity={last ? 1 : 0}>{percent(Math.round(allRight(EACH, MANY) * 100), lang)}</text>
    </g>
  )
}

function Limit({ time, w }: Part) {
  const step = Math.round(walked(time))
  return (
    <g>
      <text x={40} y={420} fontSize={30} fontWeight={750} fill={color.ink}>{fill(w.limit, { n: step, all: MANY })}</text>
      {Array.from({ length: MANY }, (_, i) => {
        const n = i + 1
        const check = CHECKS.includes(n)
        return (
          <g key={n}>
            <rect x={40 + i * 40} y={442} width={34} height={44} rx={6} fill={n <= step ? (check ? color.leaf : color.counter) : color.track} stroke={check ? color.leaf : 'none'} strokeWidth={3} />
            {check && <path d={`M${49 + i * 40} 464l6 7l11-13`} stroke={n <= step ? '#fff' : color.leaf} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
            {check && <text x={57 + i * 40} y={516} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.leaf}>{w.check}</text>}
          </g>
        )
      })}
      <Node x={892} y={464} width={90} height={56} size={26} text={w.stop} fill={color.sauce} ink="#fff" />
    </g>
  )
}

/** No money leaves the till before a person agrees. */
function MayI({ time, w }: Part) {
  const start = at('ask')
  const yes = ramp(time, start + 2.8, 0.4)
  return (
    <g>
      <Bench x={640} width={290} />
      <Till x={786} y={255} value={yes > 0.5 ? '-300' : '0'} />
      <Padlock x={786} y={262} size={1.15} opacity={1 - ramp(time, start + 3.2)} />
      <Mozzarella x={886} y={mix(180, 252, ramp(time, start + 3.8, 0.5))} opacity={ramp(time, start + 3.7, 0.4)} />
      <Robot x={530} y={364} time={time} look={yes > 0.7 ? 0.8 : -0.9} arms="point" mood={yes > 0.5 ? 1 : 0.3} />
      <Slip x={446} y={mix(262, 270, yes)} text="300" width={64} turn={Math.sin(time * 3) * 3} opacity={1 - ramp(time, start + 3, 0.4)} />
      <Person x={250} y={364} look={OWNER} time={time} mood={0.3 + yes * 0.7} arms={yes > 0.5 ? 'wave' : 'down'} />
      <Bubble x={530} y={134} shift={10} text={w.may} opacity={ramp(time, start + 0.5, 0.4) * (1 - ramp(time, start + 4.9, 0.4))} />
      <Bubble x={250} y={176} shift={-10} text={w.yes} size={28} opacity={yes * (1 - ramp(time, start + 5, 0.4))} />
    </g>
  )
}

function Yes({ time, w }: Part) {
  const start = at('ask')
  const yes = ramp(time, start + 2.8, 0.4)
  return (
    <g>
      <Node x={150} y={452} width={210} height={74} size={29} text={w.robot} fill={color.cheese} />
      <Arrow from={[264, 452]} to={[356, 452]} grow={ramp(time, start + 0.8)} width={6} />
      <Node x={480} y={452} width={230} height={74} size={29} text={w.person} fill="#fff" stroke={color.ink} />
      <Mark x={592} y={416} ok r={22} opacity={yes} />
      <Arrow from={[604, 452]} to={[696, 452]} grow={ramp(time, start + 3.1)} width={6} stroke={color.leaf} />
      <Node x={816} y={452} width={222} height={74} size={29} text={w.money} fill={yes > 0.5 ? color.leaf : '#fff'} ink={yes > 0.5 ? '#fff' : color.ink} dashed={yes < 0.5} stroke={yes > 0.5 ? 'none' : color.muted} />
    </g>
  )
}

function Party({ time }: Part) {
  return (
    <g>
      <Garland y={0} time={time} />
      {[[62, 0], [160, 1], [258, 2], [704, 3], [802, 4], [898, 5]].map(([x, look]) => (
        <Person key={x} x={x!} y={350 + (look! % 2) * 14 - Math.abs(Math.sin(time * 4 + look!)) * 7} look={look!} time={time} mood={1} arms={look! % 2 ? 'wave' : 'hold'} facing={x! < 480 ? 1 : -1} />
      ))}
      {[62, 258, 802].map((x, i) => <Pizza key={x} x={x} y={(i === 2 ? 296 : 288) - Math.abs(Math.sin(time * 4 + [0, 2, 4][i]!)) * 7} size={24} order={i} baked={1} />)}
      <Robot x={480} y={362} time={time} mood={1} arms="wave" look={Math.sin(time * 1.4) * 0.8} />
      <Person x={590} y={364} look={WAITER} time={time} mood={0.9} facing={-1} arms="hold" />
      <Pizza x={590} y={300} size={30} order={0} baked={1} steam={time} />
    </g>
  )
}
