import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { COUNTER_Y, Smoke } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, minutes as minuteUnit } from '../../../shop/palette'
import { Cook } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, OvenAt, PlainWall, SteelOven } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { checksFor, halve, MANY, minutes, suspects } from './halving'
import { script } from './script'

const { at } = script
const words = {
  en: { flour: 'Flour', dough: 'Dough', sauce: 'Sauce', cheese: 'Cheese', heat: 'Heat', door: 'Door', shelf: 'Shelf', timer: 'Timer', left: 'Suspects left', new: 'new', which: 'Which one helped?', try: 'Try', same: 'same steps, same result', in: 'In', out: 'Out', watch: 'My watch', bug: 'bug', bugIs: 'a mistake', fix: 'find it, fix it', log1: 'Order received', log2: 'Price found', log3: 'Address is empty', checks: 'checks', oven: 'This oven', rare: 'A rare bug' },
  tr: { flour: 'Un', dough: 'Hamur', sauce: 'Sos', cheese: 'Peynir', heat: 'Isı', door: 'Kapak', shelf: 'Raf', timer: 'Sayaç', left: 'Kalan şüpheli', new: 'yeni', which: 'Hangisi işe yaradı?', try: 'Deneme', same: 'aynı adımlar, aynı sonuç', in: 'Girdi', out: 'Çıktı', watch: 'Saatim', bug: 'bug', bugIs: 'bir hata', fix: 'bul ve düzelt', log1: 'Sipariş geldi', log2: 'Fiyat bulundu', log3: 'Adres boş', checks: 'kontrol', oven: 'Bu fırın', rare: 'Nadir bir bug' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const TOP = COUNTER_Y - 7
const COOK = 330
const REST = { x: 480, y: TOP - 12 }
const BRICK = 792
const STEEL = 104
const TIMER = 634
const AMBER = '#d9930d'

/** Every part of the story: how its pizza starts, and the oven it goes through. */
interface Part { cue: string; baked: number; bake?: { wait: number; oven: 'brick' | 'steel'; result: number } }
const parts: Part[] = [
  { cue: 'open', baked: 2 },
  { cue: 'all', baked: 0, bake: { wait: 2.6, oven: 'brick', result: 1 } },
  { cue: 'repeat', baked: 0, bake: { wait: 2.2, oven: 'brick', result: 2 } },
  { cue: 'clues', baked: 2 },
  { cue: 'halve', baked: 0, bake: { wait: 1.4, oven: 'steel', result: 1 } },
  { cue: 'again', baked: 1 },
  { cue: 'fix', baked: 0, bake: { wait: 2.2, oven: 'brick', result: 1 } },
  { cue: 'name', baked: 1 },
  { cue: 'rare', baked: 2 },
  { cue: 'recap', baked: 1 },
]
const TRAVEL = 0.8
const BAKING = 1.8
/** When a pizza that went into the oven is back on the counter. */
const outAt = (cue: string) => at(cue) + parts.find((part) => part.cue === cue)!.bake!.wait + TRAVEL * 2 + BAKING

function pizzaAt(time: number) {
  const part = parts.findLast(({ cue }) => time >= at(cue)) ?? parts[0]!
  const passed = time - at(part.cue) - (part.bake?.wait ?? 0)
  if (!part.bake || passed < 0) return { ...REST, size: 50, baked: part.baked, inside: null, part }
  const { oven, result } = part.bake
  const door = oven === 'brick' ? { x: BRICK, y: 240 } : { x: STEEL + 40, y: TOP - 30 }
  const go = ease(clamp(passed / TRAVEL)) * (1 - ease(clamp((passed - TRAVEL - BAKING) / TRAVEL)))
  const cooked = clamp((passed - TRAVEL) / BAKING)
  const inside = passed > TRAVEL && passed < TRAVEL + BAKING ? oven : null
  return { x: mix(REST.x, door.x, go), y: mix(REST.y, door.y, go) - Math.sin(go * Math.PI) * 26, size: mix(50, 28, go), baked: cooked * result, inside, part }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const pizza = pizzaAt(time)
  const burnt = pizza.baked > 1.5
  const resting = !pizza.inside && pizza.x === REST.x
  const inPair = time >= at('clues') && time < at('halve')
  const measuring = show('again', 'fix')
  const fresh = time > at('fix') + 1.3 && time < at('rare') || time >= at('recap')
  const less = during(script, time, 'all', 'repeat')

  return (
    <>
      <PlainWall />
      <SteelOven x={STEEL} time={time} degrees={300}>
        {pizza.inside === 'steel' && <Pizza x={0} y={0} size={44} order={0} baked={pizza.baked} />}
      </SteelOven>
      <OvenAt x={850} time={time} scale={0.84} heat={1 - less * 0.45} smoke={pizza.inside === 'brick' ? clamp(pizza.baked - 1) : 0}>
        {pizza.inside === 'brick' && <Pizza x={818} y={252 - less * 12} size={27} order={0} baked={pizza.baked} />}
      </OvenAt>
      <Cook x={COOK} time={time} pose={time > at('all') && time < at('all') + 2.4 ? 'making' : 'standing'} mood={burnt ? -0.9 : time >= at('repeat') && time < at('fix') + 5 ? 0.1 : 0.9} look={pizza.inside === 'steel' ? -0.9 : 0.8} />
      <Bench x={214} width={492} />
      {!inPair && !pizza.inside && <Pizza x={pizza.x} y={pizza.y} size={pizza.size} order={0} baked={pizza.baked} steam={resting && pizza.baked === 1 ? time : undefined} />}
      {burnt && resting && !inPair && <Smoke time={time} amount={0.45} x={REST.x} y={REST.y - 8} />}
      {inPair && (
        <g>
          <Pizza x={446} y={REST.y} size={46} order={0} />
          <Pizza x={556} y={REST.y} size={46} order={0} baked={2} />
          <Mark x={446} y={REST.y - 48} ok r={20} opacity={ramp(time, at('clues') + 2.2, 0.3)} />
          <Mark x={556} y={REST.y - 48} ok={false} r={20} opacity={ramp(time, at('clues') + 3.8, 0.3)} />
          <Glass x={mix(446, 556, ease(clamp((time - at('clues') - 2.4) / 1.2)))} y={REST.y - 4} />
        </g>
      )}
      <Timer x={TIMER} y={TOP} value={minutes.timer} fresh={fresh} pop={ramp(time, at('fix') + 1.1, 0.3) * (1 - ramp(time, at('fix') + 1.5, 0.4))} />
      {measuring > 0 && (
        <g opacity={measuring}>
          <Plate x={850} y={62} size={26} text="300°" opacity={ramp(time, at('again') + 0.5)} />
          <Mark x={908} y={62} ok r={18} opacity={ramp(time, at('again') + 1.2)} />
          <Dial x={470} y={146} text={w.timer} value={minutes.timer} unit={minuteUnit[lang]} tone={color.sauce} opacity={ramp(time, at('again') + 2.4)} />
          <text x={544} y={156} fontSize={42} fontWeight={800} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('again') + 4.8)}>≠</text>
          <Dial x={618} y={146} text={w.watch} value={minutes.watch} unit={minuteUnit[lang]} tone="#2f6f94" opacity={ramp(time, at('again') + 4.2)} />
        </g>
      )}
      <Mark x={REST.x} y={REST.y - 66} ok r={22} opacity={ramp(time, outAt('fix') + 0.1, 0.3) * show('fix', 'name')} />
      <Mark x={REST.x} y={REST.y - 66} ok={false} r={22} opacity={ramp(time, outAt('repeat') + 0.1, 0.3) * show('repeat', 'clues')} />
      <text x={REST.x} y={REST.y - 40} fontSize={50} fontWeight={800} textAnchor="middle" fill={color.sauce} opacity={ramp(time, outAt('all') + 0.1, 0.3) * show('all', 'repeat')}>?</text>
      <Plate x={452} y={42} size={34} text="Debugging" opacity={show('name', 'rare') + show('recap')} />

      <Board>
        {time >= at('repeat') && time < at('clues') ? <Tries time={time} w={w} />
          : time >= at('clues') && time < at('halve') ? <Clues time={time} w={w} />
          : time >= at('name') && time < at('logs') ? <Names time={time} w={w} />
          : time >= at('logs') && time < at('thousand') ? <Log time={time} w={w} />
          : time >= at('thousand') && time < at('rare') ? <Halves time={time} w={w} />
          : time >= at('rare') && time < at('recap') ? <Rare time={time} w={w} />
          : <Suspects time={time} w={w} />}
      </Board>
      <Cut time={time} at={parts.slice(1).filter(({ cue }) => cue !== 'name').map(({ cue }) => at(cue))} />
    </>
  )
}

/** The kitchen timer on the counter. */
function Timer({ x, y, value, fresh, pop }: { x: number; y: number; value: number; fresh: boolean; pop: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${1 + pop * 0.25})`}>
      <rect x={-8} y={-62} width={16} height={10} rx={3} fill={color.ink} />
      <path d="M-20 0L-14-8H14L20 0Z" fill={color.ink} />
      <circle cy={-29} r={26} fill={fresh ? color.leaf : color.sauce} />
      <circle cy={-29} r={19} fill="#fffdf6" />
      <text y={-20} fontSize={26} fontWeight={800} textAnchor="middle" fill={color.ink}>{value}</text>
    </g>
  )
}

/** A big clock face with a number, to compare two of them. */
function Dial({ x, y, text, value, unit, tone, opacity }: { x: number; y: number; text: string; value: number; unit: string; tone: string; opacity: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle cx={3} cy={4} r={48} fill="#0d231e" opacity={0.18} />
      <circle r={48} fill={tone} />
      <circle r={39} fill="#fffdf6" />
      <text y={8} fontSize={38} fontWeight={800} textAnchor="middle" fill={color.ink}>{value}</text>
      <text y={28} fontSize={20} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{unit}</text>
      <Plate x={0} y={-66} size={21} text={text} fill={tone} />
    </g>
  )
}

function Glass({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M22 22L46 44" stroke={color.woodDark} strokeWidth={11} strokeLinecap="round" />
      <circle r={30} fill="#dff0f2" opacity={0.3} />
      <circle r={30} fill="none" stroke={color.ink} strokeWidth={6} />
      <path d="M-18-10Q-12-20 0-21" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** Cleared suspects, in the order of the checks. The last one is guilty. */
const cleared = [
  { from: 0, to: 4, when: outAt('halve') },
  { from: 4, to: 6, when: at('again') + 1.6 },
  { from: 6, to: 7, when: at('again') + 5.4 },
]
const changed: readonly string[] = ['flour', 'heat', 'shelf']

function Suspects({ time, w }: { time: number; w: Words }) {
  const all = time >= at('all') && time < at('repeat')
  const end = time >= at('recap')
  const steps = cleared.filter(({ when }) => time >= when && (time >= at('halve'))).length
  const left = halve(suspects.length)
  const guilty = steps === cleared.length
  const fixed = time > outAt('fix')
  return (
    <g>
      {suspects.map((name, i) => {
        const x = 74 + i * 116
        const gone = cleared.some(({ from, to, when }) => i >= from && i < to && time >= when)
        const isNew = all && changed.includes(name)
        const isBug = guilty && i === suspects.length - 1
        return (
          <g key={name}>
            <Node x={x} y={412} width={108} height={46} size={23} text={w[name]}
              fill={isBug ? (fixed ? color.leaf : color.sauce) : gone ? '#fff' : isNew ? color.cheese : color.track}
              ink={isBug ? '#fff' : gone ? color.muted : color.ink} stroke={gone ? color.track : isNew ? AMBER : 'none'} />
            {isNew ? <text x={x} y={466} fontSize={24} fontWeight={750} textAnchor="middle" fill="#8a5a00">{w.new}</text>
              : gone ? <Mark x={x} y={458} ok r={14} />
              : isBug ? <Mark x={x} y={458} ok={fixed} r={18} />
              : <text x={x} y={468} fontSize={30} fontWeight={800} textAnchor="middle" fill={color.sauce} opacity={all ? 0 : 1}>?</text>}
          </g>
        )
      })}
      {all && <text x={480} y={518} fontSize={29} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, outAt('all'))}>{w.which}</text>}
      {(time < at('all') || time >= at('halve') || end) && (
        <g>
          <text x={28} y={517} fontSize={25} fontWeight={650} fill={color.ink}>{w.left}</text>
          {left.map((count, i) => i <= steps && (
            <g key={count}>
              {i > 0 && <Arrow from={[218 + i * 110 - 4, 509]} to={[218 + i * 110 + 26, 509]} stroke={color.muted} />}
              <text x={286 + i * 110} y={520} fontSize={33} fontWeight={800} textAnchor="middle" fill={i === steps ? color.sauce : color.muted}>{count}</text>
            </g>
          ))}
        </g>
      )}
    </g>
  )
}

function Tries({ time, w }: { time: number; w: Words }) {
  const second = ramp(time, outAt('repeat'))
  return (
    <g>
      {[1, 2].map((n, i) => (
        <g key={n} transform={`translate(${180 + i * 250} 0)`}>
          <text y={404} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.try} {n}</text>
          <ellipse cy={458} rx={58} ry={24} fill="none" stroke={color.muted} strokeWidth={3} strokeDasharray="6 5" />
          <g opacity={i ? second : 1}><Pizza x={0} y={456} size={52} order={0} baked={2} /><Mark x={62} y={434} ok={false} r={18} /></g>
        </g>
      ))}
      <text x={305} y={472} fontSize={44} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={second}>=</text>
      <text x={530} y={467} fontSize={27} fontWeight={700} fill={color.ink} opacity={second}>{w.same}</text>
    </g>
  )
}

function Clues({ time, w }: { time: number; w: Words }) {
  const start = at('clues')
  return (
    <g>
      <text x={150} y={466} fontSize={28} fontWeight={700} textAnchor="end" fill={color.ink}>{w.in}</text>
      <Pizza x={230} y={456} size={54} order={0} />
      <Mark x={308} y={456} ok r={20} opacity={ramp(time, start + 2.2)} />
      <Arrow from={[372, 456]} to={[420, 456]} stroke={color.muted} />
      <rect x={440} y={412} width={140} height={90} rx={12} fill={color.brick} />
      <path d="M464 502V460Q464 428 510 428T556 460V502Z" fill={color.soot} />
      <text x={510} y={490} fontSize={46} fontWeight={800} textAnchor="middle" fill={color.cheese} opacity={ramp(time, start + 4.4)}>?</text>
      <Arrow from={[600, 456]} to={[648, 456]} stroke={color.muted} />
      <Pizza x={726} y={456} size={54} order={0} baked={2} />
      <Mark x={804} y={456} ok={false} r={20} opacity={ramp(time, start + 3.8)} />
      <text x={842} y={466} fontSize={28} fontWeight={700} fill={color.ink}>{w.out}</text>
    </g>
  )
}

function Names({ time, w }: { time: number; w: Words }) {
  const start = at('name')
  const second = ramp(time, start + 3.4)
  return (
    <g>
      <g transform="translate(96 456)" stroke={color.ink} strokeWidth={5} strokeLinecap="round" fill="none">
        <path d="M-34-18L-48-28M-36 4H-54M-32 22L-46 34M34-18L48-28M36 4H54M32 22L46 34M-9-32L-18-46M9-32L18-46" />
        <ellipse cy={4} rx={32} ry={34} fill={color.sauce} stroke="none" />
        <path d="M-26-14Q0-50 26-14Z" fill={color.ink} stroke="none" />
        <path d="M0-14V38" strokeWidth={4} />
        <g fill={color.ink} stroke="none"><circle cx={-14} cy={4} r={5} /><circle cx={14} cy={4} r={5} /><circle cx={-11} cy={22} r={5} /><circle cx={11} cy={22} r={5} /></g>
      </g>
      <text x={176} y={450} fontSize={34} fontWeight={800} fill={color.sauce}>{w.bug}</text>
      <text x={176} y={486} fontSize={25} fontWeight={600} fill={color.ink}>{w.bugIs}</text>
      <Arrow from={[372, 456]} to={[452, 456]} grow={second} />
      <g opacity={second}>
        <Glass x={536} y={446} />
        <text x={616} y={450} fontSize={34} fontWeight={800} fill={color.leaf}>debugging</text>
        <text x={616} y={486} fontSize={25} fontWeight={600} fill={color.ink}>{w.fix}</text>
        <Mark x={850} y={456} ok r={24} />
      </g>
    </g>
  )
}

/** The diary of a program. The last line is the clue. */
function Log({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <rect x={120} y={382} width={720} height={148} rx={10} fill={color.track} />
      {[w.log1, w.log2, w.log3].map((text, i) => {
        const y = 408 + i * 48
        const bad = i === 2
        const shown = ramp(time, at('logs') + 0.6 + i * 1.3, 0.3)
        return (
          <g key={text} opacity={shown}>
            {bad && <rect x={130} y={y - 21} width={700} height={42} rx={7} fill="#fff" stroke={color.sauce} strokeWidth={3} />}
            <text className="code" x={150} y={y + 9} fontSize={24} fill={color.inkSoft}>12:0{i + 1}</text>
            <text x={262} y={y + 9} fontSize={26} fontWeight={bad ? 750 : 600} fill={bad ? color.sauce : color.ink}>{text}</text>
            <Mark x={796} y={y} ok={!bad} r={15} />
          </g>
        )
      })}
    </g>
  )
}

/** A thousand suspects, cut in half until one is left. */
function Halves({ time, w }: { time: number; w: Words }) {
  const left = halve(MANY)
  const step = clamp((time - at('thousand') - 1.6) / 4) * checksFor(MANY)
  return (
    <g>
      {left.map((count, i) => {
        const height = Math.max(4, (count / MANY) * 116)
        return (
          <g key={i} opacity={ramp(step, i - 0.6, 0.6)}>
            <rect x={34 + i * 82} y={502 - height} width={62} height={height} rx={4} fill={i === left.length - 1 ? color.sauce : '#2f6f94'} />
            <text x={65 + i * 82} y={529} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{count}</text>
          </g>
        )
      })}
      <text x={920} y={424} fontSize={38} fontWeight={800} textAnchor="end" fill={color.sauce}>{Math.floor(step + 0.01)} {w.checks}</text>
    </g>
  )
}

function Rare({ time, w }: { time: number; w: Words }) {
  const shown = (time - at('rare') - 0.4) * 5
  return (
    <g>
      {[w.oven, w.rare].map((name, r) => (
        <g key={name}>
          <text x={28} y={428 + r * 72} fontSize={25} fontWeight={650} fill={color.ink}>{name}</text>
          {Array.from({ length: 16 }, (_, i) => {
            const start = r ? 14 : 0
            const bad = r === 0 || i === 11
            return shown > start + i ? <Mark key={i} x={246 + i * 45} y={419 + r * 72} ok={!bad} r={bad && r ? 20 : 16} /> : <circle key={i} cx={246 + i * 45} cy={419 + r * 72} r={16} fill={color.track} />
          })}
        </g>
      ))}
    </g>
  )
}
