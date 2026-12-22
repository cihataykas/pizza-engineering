import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { FormSheet } from '../../../shop/Library'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Robot } from '../../../shop/Robot'
import { PlainWall, SteelOven } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { fitsForm, makesSense, MOST, type Order } from './order'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const ADA = 6
const [ADA_X, ROBOT_X, OVEN_X] = [84, 262, 830] as const
const good: Order = { pizza: 'margherita', size: 'large', count: 2 }
const silly: Order = { ...good, count: 1000 }

const rowsOf = (w: Words, values: readonly [string, string, string]) => [[w.pizza, values[0]], [w.size, values[1]], [w.number, values[2]]] as const

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      <PlainWall tint="#f0cfa8" />
      {time < at('form') ? <Letters {...part} />
        : time < at('schema') ? <Form {...part} />
        : time < at('strict') ? <EmptyForm {...part} />
        : time < at('thousand') ? <Strict {...part} />
        : time < at('recap') ? <Silly {...part} />
        : <Form {...part} />}
      <Plate x={236} y={40} size={32} text="Structured output" opacity={show('name', 'schema') + show('recap')} />
      <Board>
        {time < at('differ') ? <Needs {...part} />
          : time < at('form') ? <Where {...part} />
          : time < at('name') ? <Boxes {...part} />
          : time < at('schema') ? <Chain {...part} />
          : time < at('strict') ? <Schema {...part} />
          : time < at('thousand') ? <NextWord {...part} />
          : time < at('check') ? <Verdict {...part} />
          : time < at('recap') ? <Range {...part} />
          : <Chain {...part} />}
      </Board>
      <Cut time={time} at={[at('form'), at('name'), at('schema'), at('strict'), at('thousand'), at('recap')]} />
    </>
  )
}

function Oven({ time, degrees, bad = 0, good: fine = 0, pizzas = 0 }: { time: number; degrees: number; bad?: number; good?: number; pizzas?: number }) {
  return (
    <g>
      <SteelOven x={OVEN_X} time={time} degrees={degrees}>
        {pizzas > 0 && <g opacity={ramp(pizzas, 0, 0.3)}><Pizza x={-32} y={0} size={29} order={1} baked={pizzas} /><Pizza x={32} y={0} size={29} order={1} baked={pizzas} /></g>}
      </SteelOven>
      {/* The slot where the oven takes its orders. */}
      <rect x={OVEN_X - 118} y={196} width={30} height={76} rx={6} fill="#a9b8b9" />
      <rect x={OVEN_X - 112} y={204} width={9} height={60} rx={3} fill={color.ink} />
      <Mark x={OVEN_X} y={122} ok={false} r={25} opacity={bad} />
      <Mark x={OVEN_X} y={122} ok r={25} opacity={fine} />
    </g>
  )
}

function Letter({ x, y, text, turn = 0, written = 1, opacity = 1 }: { x: number; y: number; text: string; turn?: number; written?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const lines = text.split('\n')
  const letters = Math.floor(text.replaceAll('\n', '').length * written)
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      <rect x={-112} y={6} width={232} height={206} rx={5} fill="#0d231e" opacity={0.16} />
      <rect x={-116} width={232} height={206} rx={5} fill="#fff7dc" />
      <path d="M-96-1a9 9 0 0 1 16-6a9 9 0 0 1 16 6q-1 10-16 19q-15-9-16-19Z" fill={color.sauce} transform="translate(166 178)" />
      <g fontSize={Math.min(...lines.map((line) => fitSize(line, 22, 212)))} fontWeight={600} fontStyle="italic" fill={color.ink}>
        {lines.map((line, i) => {
          const before = lines.slice(0, i).join('').length
          const shown = line.slice(0, Math.max(0, letters - before))
          return <text key={i} x={-100} y={38 + i * 33}>{shown}</text>
        })}
      </g>
    </g>
  )
}

function Letters({ time, w }: Part) {
  const poem = time - at('poem')
  const differ = time - at('differ')
  const slide = ease(clamp((poem - 0.4) / 1.2))
  const which = differ < 0 ? 0 : Math.min(2, Math.floor(differ / 2.1))
  const swap = differ < 0 ? 1 : ramp(differ - which * 2.1, 0.2, 0.3)
  const lost = ramp(poem, 1.8)
  return (
    <g>
      <Oven time={time} degrees={0} bad={lost} />
      <Person x={ADA_X} y={364} look={ADA} time={time} mood={lost > 0.5 ? -0.4 : 0.7} arms={time < 2 ? 'wave' : 'down'} />
      <Robot x={ROBOT_X} y={364} time={time} look={0.6} mood={differ > 1 ? 0 : 1} arms={poem < 0 ? 'work' : differ > 4 ? 'shrug' : 'point'} />
      {[w.letterA, w.letterB, w.letterC].map((text, i) => (
        <Letter key={i} x={mix(476, 520, slide) + (i === which ? (1 - swap) * -60 : 0)} y={70 + Math.sin(time * 2) * 3} text={text} turn={[-2, 2, -3][i]} written={i ? 1 : clamp((time - 1.6) / 4.6)} opacity={i === which ? (i ? swap : 1) : i === which - 1 ? 1 - ramp(differ - which * 2.1, 0, 0.2) : 0} />
      ))}
      <Bubble x={ADA_X} y={182} shift={16} text={w.want} opacity={during(script, time, 'open', 'poem')} />
      <Bubble x={OVEN_X} y={96} size={34} text="?" opacity={differ > 0 ? 0.75 + Math.sin(time * 5) * 0.25 : ramp(poem, 2.4)} />
    </g>
  )
}

/** When each box is filled. */
const fillAt = (box: number, start: number) => start + 3 + box * 1

/** The robot fills in the form, the oven reads it and bakes. */
function Form({ time, w }: Part) {
  const [named, recap] = [time >= at('name'), time >= at('recap')]
  const start = recap ? at('recap') - 2.4 : named ? at('name') - 2.4 : at('form')
  const filled = [0, 1, 2].filter((box) => time > fillAt(box, start)).length
  const send = recap ? at('recap') + 4 : named ? at('name') + 3.6 : at('read') + 1.6
  const go = ramp(time, send, 1.1)
  const baking = clamp((time - send - 1.2) / 3)
  const values = [w.margherita, w.large, String(good.count)].map((value, i) => (i < filled ? value : '')) as [string, string, string]
  return (
    <g>
      <Person x={ADA_X} y={364} look={ADA} time={time} mood={0.4 + baking * 0.6} arms={baking > 0.8 ? 'wave' : 'down'} />
      <Robot x={ROBOT_X} y={364} time={time} look={0.7} mood={0.9} arms={filled < 3 && time > start + 2 ? 'work' : 'point'} />
      <clipPath id="oven-slot"><rect width={OVEN_X - 108} height={368} /></clipPath>
      <g clipPath="url(#oven-slot)">
        <FormSheet x={mix(named || recap ? 420 : 372, 730, go)} y={mix(64, 188, go)} width={262} scale={mix(1, 0.4, go)} title={w.form} rows={rowsOf(w, values)} glow={filled < 3 ? filled : undefined} opacity={ramp(time, recap || named ? 0 : start + 0.5)} />
      </g>
      <Oven time={time} degrees={baking > 0 ? 300 : 0} good={ramp(baking, 0.05, 0.15)} pizzas={baking} />
    </g>
  )
}

function EmptyForm({ time, w }: Part) {
  const start = at('schema')
  const box = clamp(Math.floor((time - start - 3) / 1.6), -1, 2)
  return (
    <g>
      <Person x={ADA_X + 20} y={364} look={WAITER} time={time} mood={0.8} arms="point" />
      <FormSheet x={300} y={16} width={360} scale={1.42} title={w.form} rows={rowsOf(w, ['', '', ''])} glow={box < 0 ? undefined : box} />
      <Robot x={878} y={364} time={time} look={-0.8} mood={0.7} />
      {box >= 0 && <Arrow from={[232, 119 + box * 82]} to={[290, 119 + box * 82]} width={7} stroke={color.sauce} />}
    </g>
  )
}

/** Only words that fit the box may come next. */
function Strict({ time, w }: Part) {
  const start = at('strict')
  const tries = [{ text: w.huge, ok: false }, { text: w.small, ok: true }, { text: w.large, ok: true }]
  return (
    <g>
      <Robot x={140} y={364} size={1.15} time={time} look={0.8} mood={0.7} arms="point" />
      <path d="M470 20V96M470 216V340" stroke={color.woodDark} strokeWidth={26} strokeLinecap="round" />
      <path d="M470 100V212" stroke={color.cheese} strokeWidth={8} strokeDasharray="10 8" />
      {tries.map((word, i) => {
        const t = clamp((time - start - 0.6 - i * 1.7) / 1.5)
        const bounce = word.ok ? 0 : Math.max(0, t - 0.55)
        const last = i === 2
        const x = word.ok ? mix(284, last ? 690 : 600, ease(t)) : mix(284, 390, ease(Math.min(1, t / 0.55))) - bounce * 130
        const y = 156 + bounce * bounce * 780
        const gone = word.ok && !last ? ramp(t, 0.85, 0.15) : 0
        return t > 0 && y < 360 ? (
          <g key={word.text} opacity={ramp(t, 0, 0.12) * (1 - gone) * (last && t >= 1 ? 0 : 1)} transform={`rotate(${bounce * -60} ${x} ${y})`}>
            <Node x={x} y={y} width={134} height={50} size={25} text={word.text} fill={word.ok ? '#dff1e7' : '#ffd9cf'} />
          </g>
        ) : null
      })}
      <Mark x={470} y={62} ok={false} r={22} opacity={during2(time, start + 1.4, start + 2.8)} />
      <Mark x={470} y={62} ok r={22} opacity={during2(time, start + 3, start + 9)} />
      <FormSheet x={600} y={52} width={320} title={w.form} rows={rowsOf(w, [w.margherita, time > start + 5.5 ? w.large : '', ''])} glow={time > start + 5.6 ? 2 : 1} />
    </g>
  )
}
const during2 = (time: number, from: number, to: number) => Math.min(ramp(time, from, 0.3), 1 - ramp(time, to, 0.3))

/** A mountain of pizzas, then the person who checks. */
function Silly({ time, w }: Part) {
  const checking = time >= at('check')
  const start = checking ? at('check') : at('thousand')
  const grow = checking ? 1 - ramp(time, start + 0.6, 1) : clamp((time - start - 2.4) / 3.4)
  const fixed = checking && time > start + 6
  const count = Math.floor(grow * 54)
  const guard = checking ? ramp(time, start + 0.6, 0.9) : 0
  return (
    <g>
      <Oven time={time} degrees={checking ? 0 : grow > 0 ? 300 : 0} />
      {Array.from({ length: count }, (_, i) => {
        const [column, row] = [i % 6, Math.floor(i / 6)]
        const wobble = Math.sin(time * 4 + column) * row * 0.7
        return <Pizza key={i} x={666 + column * 54 + wobble + (row % 2) * 12} y={344 - row * 27} size={33} order={1} baked={1} />
      })}
      <Person x={ADA_X} y={364} look={ADA} time={time} mood={checking ? (fixed ? 0.9 : 0.1) : grow > 0.3 ? -0.9 : 0.3} arms={checking && time > start + 5 ? 'wave' : 'down'} />
      <Robot x={ROBOT_X} y={364} time={time} look={checking ? 0.4 : 0.7} mood={fixed ? 0.8 : checking ? 0 : 0.9} arms="point" />
      <FormSheet x={364} y={62} width={256} title={w.form} rows={rowsOf(w, [w.margherita, w.large, fixed ? String(good.count) : w.thousand])} bad={!fixed && (checking ? time > start + 1.4 : time > start + 4.6) ? 2 : undefined} />
      {checking && (
        <g>
          <Person x={mix(990, 684, guard)} y={364} look={WAITER} time={time} facing={-1} walking={guard > 0 && guard < 1} mood={fixed ? 0.8 : -0.1} arms={guard === 1 && !fixed ? 'point' : 'down'} />
          <Bubble x={684} y={184} shift={24} text={w.sure} opacity={during2(time, start + 3, start + 6.4)} />
          <Mark x={600} y={76} ok={fixed} r={22} opacity={ramp(time, start + 2)} />
          <Bubble x={ADA_X} y={182} shift={14} text={w.two} opacity={ramp(time, start + 5.2)} />
        </g>
      )}
      <Bubble x={ADA_X} y={182} shift={0} text={w.help} opacity={checking ? 0 : ramp(time, start + 5.4)} />
    </g>
  )
}

function Needs({ time, w }: Part) {
  const start = at('poem')
  const early = time < start
  return (
    <g>
      <Node x={150} y={452} width={200} height={82} size={31} text={w.letter} fill="#fff7dc" stroke={color.ink} opacity={ramp(time, 1.6)} />
      <Arrow from={[262, 452]} to={[338, 452]} grow={early ? ramp(time, 5) : 1} width={6} />
      {[w.pizza, w.size, w.number].map((label, i) => (
        <g key={label} opacity={ramp(time, start + 3 + i * 0.8)}>
          <text x={450 + i * 184} y={408} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{label}</text>
          <Node x={450 + i * 184} y={462} width={158} height={72} size={38} text="?" dashed stroke={color.muted} fill="#fff" />
        </g>
      ))}
      <Mark x={300} y={412} ok={false} r={20} opacity={ramp(time, start + 2)} />
    </g>
  )
}

/** Three letters. The number hides in another place each time. */
function Where({ time }: Part) {
  const start = at('differ')
  const spots = [[1, 0.18], [4, 0.24], [2, 0.76]] as const
  return (
    <g>
      {spots.map(([line, along], i) => {
        const x = 120 + i * 270
        return (
          <g key={i} opacity={ramp(time, start + i * 2.1)}>
            <rect x={x} y={386} width={190} height={138} rx={7} fill="#fff7dc" stroke={color.ink} strokeWidth={3} />
            {[0, 1, 2, 3, 4].map((row) => <path key={row} d={`M${x + 16} ${402 + row * 26}H${x + (row === 4 ? 130 : 174)}`} stroke="#d9cba0" strokeWidth={7} strokeLinecap="round" />)}
            <g opacity={ramp(time, start + 0.8 + i * 2.1)}>
              <circle cx={x + 190 * along} cy={402 + line * 26} r={20} fill={color.sauce} />
              <text x={x + 190 * along} y={411 + line * 26} fontSize={26} fontWeight={750} textAnchor="middle" fill="#fff">2</text>
            </g>
          </g>
        )
      })}
      <text x={908} y={474} fontSize={54} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, start + 5.4)}>?</text>
    </g>
  )
}

/** The same three boxes as in the form. */
function Boxes({ time, w }: Part) {
  const reading = time - at('read')
  const values = [w.margherita, w.large, String(good.count)]
  return (
    <g>
      {[w.pizza, w.size, w.number].map((label, i) => {
        const filled = time > fillAt(i, at('form'))
        const read = ramp(reading, 0.3 + i * 0.7)
        const x = 180 + i * 270
        return (
          <g key={label}>
            <text x={x} y={412} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.ink}>{label}</text>
            <Node x={x} y={466} width={236} height={76} size={32} text={filled ? values[i]! : ''} fill={filled ? color.cheese : '#fff'} stroke={color.ink} />
            <Mark x={x + 112} y={430} ok r={18} opacity={read} />
          </g>
        )
      })}
    </g>
  )
}

function Chain({ time, w }: Part) {
  const recap = time >= at('recap')
  const start = recap ? at('recap') : at('name')
  const steps = recap ? [w.formWord, w.check, w.bake] : [w.model, w.formWord, w.program]
  return (
    <g>
      {steps.map((text, i) => {
        const x = 170 + i * 310
        const when = start + 1.6 + i * 1.3
        const form = i === (recap ? 0 : 1)
        return (
          <g key={text}>
            <g opacity={ramp(time, when)}>
              <Node x={x} y={452} width={216} height={96} size={32} text={form ? '' : text} fill={form ? '#fff' : i === 2 ? color.leaf : color.counter} ink="#fff" stroke={form ? color.ink : 'none'} />
              {form && <text x={x} y={440} fontSize={29} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>}
              {form && [0, 1, 2].map((box) => <rect key={box} x={x - 84 + box * 60} y={456} width={48} height={28} rx={4} fill={ramp(time, when + 0.4 + box * 0.3) > 0.5 ? color.cheese : '#fff'} stroke={color.ink} strokeWidth={3} />)}
            </g>
            {i < 2 && <Arrow from={[x + 118, 452]} to={[x + 192, 452]} grow={ramp(time, when + 0.7)} width={6} />}
          </g>
        )
      })}
    </g>
  )
}

function Schema({ time, w }: Part) {
  const start = at('schema')
  const rules = [[w.pizza, w.choice], [w.size, w.sizes], [w.number, w.whole]]
  return (
    <g>
      {rules.map(([label, rule], i) => (
        <g key={i} opacity={ramp(time, start + 3 + i * 1.6)}>
          <RowLabel x={90} y={415 + i * 49}>{label}</RowLabel>
          <Arrow from={[250, 406 + i * 49]} to={[318, 406 + i * 49]} width={5} />
          <Node x={560} y={406 + i * 49} width={420} height={42} size={26} text={rule!} fill={['#ffe0c8', '#fff2c4', '#dff1e7'][i]} />
        </g>
      ))}
      <Plate x={866} y={456} size={28} text="Schema" opacity={ramp(time, start + 1)} />
    </g>
  )
}

function NextWord({ time, w }: Part) {
  const start = at('strict')
  return (
    <g>
      <text x={40} y={462} fontSize={27} fontWeight={700} fill={color.ink}>{w.next}</text>
      {[w.huge, w.small, w.large].map((word, i) => (
        <g key={word} opacity={ramp(time, start + 0.6 + i * 1.7)}>
          <Node x={390 + i * 204} y={452} width={178} height={74} size={29} text={word} fill={i ? '#dff1e7' : '#ffd9cf'} stroke={i ? color.leaf : color.sauce} dashed={i === 0} />
          <Mark x={470 + i * 204} y={418} ok={i > 0} r={17} opacity={ramp(time, start + 1.4 + i * 1.7)} />
        </g>
      ))}
    </g>
  )
}

/** The first check looks at the shape, the second one at the value. */
function Verdict({ time, w }: Part) {
  const start = at('thousand')
  const rows = [[w.shape, fitsForm(silly)], [w.value, makesSense(silly)]] as const
  return (
    <g>
      <Node x={210} y={452} width={270} height={84} size={34} text={`${w.number}: ${w.thousand}`} fill="#fff" stroke={color.ink} />
      {rows.map(([label, ok], i) => (
        <g key={label} opacity={ramp(time, start + 2.4 + i * 2.4)}>
          <Arrow from={[364, 452]} to={[470, 420 + i * 66]} width={5} />
          <Node x={610} y={420 + i * 66} width={250} height={56} size={29} text={label} fill={ok ? '#dff1e7' : '#ffd9cf'} />
          <Mark x={778} y={420 + i * 66} ok={ok} r={23} />
        </g>
      ))}
    </g>
  )
}

/** What makes sense in this shop: 1 to 20. */
function Range({ time, w }: Part) {
  const start = at('check')
  const x = (count: number) => 90 + count * 24
  const far = 850
  const move = ramp(time, start + 5.6, 1)
  return (
    <g>
      <rect x={x(1) - 14} y={440} width={x(MOST) - x(1) + 28} height={42} rx={9} fill="#cdebd9" />
      <path d={`M60 461H${far + 60}`} stroke={color.ink} strokeWidth={4} />
      {[1, 5, 10, 15, MOST].map((count) => (
        <g key={count}>
          <path d={`M${x(count)} 452V470`} stroke={color.ink} strokeWidth={4} />
          <text x={x(count)} y={512} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{count}</text>
        </g>
      ))}
      <path d={`M${x(MOST) + 14} 424V498`} stroke={color.sauce} strokeWidth={7} strokeLinecap="round" />
      <text x={x(MOST) + 30} y={428} fontSize={26} fontWeight={700} fill={color.sauce}>{fill(w.most, { n: MOST })}</text>
      <text x={far} y={512} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.thousand}</text>
      <circle cx={mix(far, x(good.count), move)} cy={461 - Math.sin(move * Math.PI) * 8} r={15 + Math.sin(time * 5)} fill={move > 0.9 ? color.leaf : color.sauce} stroke="#fff" strokeWidth={3} />
      <Mark x={far + 34} y={420} ok={false} r={20} opacity={Math.min(ramp(time, start + 2), 1 - move)} />
      <Mark x={x(good.count)} y={414} ok r={20} opacity={ramp(move, 0.9, 0.1)} />
    </g>
  )
}
