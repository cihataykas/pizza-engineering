import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Monitor } from '../../../shop/Shelf'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { looks, NUMBERS } from './biggest'
import { script } from './script'

const { at } = script
const words = {
  en: {
    cook: 'Cook', dough: 'Dough', sauce: 'Sauce', cheese: 'Cheese', bake: 'Bake', slice: 'Slice', recipe: 'RECIPE', min: 'min', little: 'Bake a little', exact: 'Bake 8 min',
    howLong: 'How long\nis a little?', clear: '8 minutes.\nGot it!', cold: 'The cheese\nis still cold!', right: 'Right order', wrong: 'Wrong order', best: 'Biggest so far', numbers: 'Numbers', which: 'Which one is\nthe biggest?',
    found: 'Found it!', salt: 'Add some salt', pinch: 'A pinch,\nI guess.', howMuch: 'How much\nis “some”?', stop: 'STOP', trips: 'trips to the fridge', trip: 'trip to the fridge', one: 'One by one', all: 'All at once', person: 'A cook guesses', computer: 'A computer stops',
  },
  tr: {
    cook: 'Aşçı', dough: 'Hamur', sauce: 'Sos', cheese: 'Peynir', bake: 'Pişir', slice: 'Dilimle', recipe: 'TARİF', min: 'dk', little: 'Biraz pişir', exact: '8 dk pişir',
    howLong: 'Biraz dediğin\nne kadar?', clear: '8 dakika.\nTamam!', cold: 'Peynir hâlâ\nsoğuk!', right: 'Doğru sıra', wrong: 'Yanlış sıra', best: 'Şimdilik en büyük', numbers: 'Sayılar', which: 'En büyüğü\nhangisi?',
    found: 'Buldum!', salt: 'Biraz tuz at', pinch: 'Bir tutam\nyeter.', howMuch: '“Biraz”\nne kadar?', stop: 'DURDU', trips: 'kez dolaba gitti', trip: 'kez dolaba gitti', one: 'Tek tek', all: 'Hepsi birden', person: 'Aşçı tahmin eder', computer: 'Bilgisayar durur',
  },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const COOKS = [130, 830] as const
const PIZZAS = [262, 698] as const
const SKIN = ['#e2ac84', '#8a5a3c'] as const
const SCARF = [color.sauce, '#4b6cb0'] as const

/** Dough, sauce, cheese, bake, slice: how far a pizza is after `step` steps. */
const madeAt = (step: number) => clamp(step / 3) * 0.95 + (step >= 3 ? 0.05 : 0)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const counting = time >= at('biggest') && time < at('guess')
  const guessing = time >= at('guess') && time < at('choice')

  return (
    <>
      <PlainWall />
      {counting ? <Row time={time} w={w} /> : guessing ? <Guess time={time} w={w} /> : <Kitchens time={time} w={w} />}
      <Plate x={480} y={42} size={34} text="Algorithm" opacity={show('name', 'exact') + show('recap')} />

      <Board>
        {time < at('recipe') ? <FromMemory time={time} w={w} />
          : time < at('exact') ? <Recipe w={w} step={time < at('same') ? 0 : stepAt(time)} shown={(time - at('recipe') - 0.6) / 0.8} />
          : time < at('order') ? <Exact time={time} w={w} />
          : time < at('biggest') ? <Order time={time} w={w} />
          : counting ? <Compare time={time} w={w} />
          : guessing ? <GuessBoard time={time} w={w} />
          : time < at('recap') ? <Choice time={time} w={w} />
          : <Recipe w={w} step={5} shown={5} />}
      </Board>
      <Cut time={time} at={[at('same'), at('exact'), at('order'), at('biggest'), at('guess'), at('choice'), at('recap')]} />
    </>
  )
}

/** Both cooks are at the same step of the recipe. */
const stepAt = (time: number) => clamp((time - at('same') - 0.5) / 1.35, 0, 5)

interface Plan { step: number; baked: number; oven: number }

/** What the pizza of cook `i` looks like, and whether it is in the oven. */
function planFor(i: number, time: number): Plan {
  if (time < at('recipe')) {
    // From memory: one takes it out too soon, the other forgets it.
    const step = clamp((time - 0.8) / (i ? 1.7 : 1.4), 0, 3)
    const goes = at('differ') - 0.9
    const back = at('differ') + (i ? 3.8 : 1.6)
    const oven = Math.min(ramp(time, goes, 0.8), 1 - ramp(time, back, 0.8))
    return { step, oven, baked: clamp((time - goes) / (back - goes)) * (i ? 2 : 0.12) }
  }
  if (time < at('same')) return { step: 0, oven: 0, baked: 0 }
  if (time < at('exact')) {
    const step = stepAt(time)
    return { step: Math.min(step, 3), oven: Math.min(ramp(step, 3, 0.25), 1 - ramp(step, 3.8, 0.25)), baked: clamp((step - 3) / 0.9) }
  }
  if (time < at('order')) return { step: 3, oven: 0, baked: 0 }
  if (time >= at('choice') && time < at('recap')) return { step: i === 1 ? 3 : clamp((time - at('choice') - 0.6) / 6.2) * 3, oven: 0, baked: 0 }
  return { step: 3, oven: 0, baked: 1 }
}

function Kitchens({ time, w }: { time: number; w: Words }) {
  const plans = [0, 1].map((i) => planFor(i, time)) as [Plan, Plan]
  const written = time >= at('recipe')
  const order = time >= at('order') && time < at('biggest')
  const exact = time >= at('exact') && time < at('order')
  const failed = time >= at('differ') + 1 && time < at('recipe')
  const bubble = (from: number, to: number) => Math.min(ramp(time, from, 0.4), 1 - ramp(time, to - 0.4, 0.4))
  return (
    <g>
      <OvenAt x={480} time={time} smoke={!written && plans[1].baked > 1.3 ? 1 : 0}>
        {plans.map((p, i) => p.oven > 0.95 && <Pizza key={i} x={i ? 860 : 776} y={262} size={36} order={0} made={1} baked={p.baked} />)}
      </OvenAt>
      {[0, 1].map((i) => {
        const p = plans[i]!
        const x = COOKS[i]!
        const making = p.step > 0.02 && p.step < 2.98
        const mood = failed ? (i ? (p.baked > 1.2 ? -1 : 0) : -0.7) : exact ? (i ? 0.9 : -0.5) : order ? (i ? 0.9 : -0.7) : 0.8
        return (
          <g key={i}>
            {written && <WallRecipe x={PIZZAS[i]!} y={76} w={w} drop={ramp(time, at('recipe') + 0.4 + i * 0.3)} />}
            <Cook x={x} time={time} seed={i * 1.4} skin={SKIN[i]} scarf={SCARF[i]} look={i ? -1 : 1} mood={mood} pose={making ? 'making' : 'standing'} />
            <Bench x={i ? 610 : 34} width={316} />
            <Plate x={x} y={324} size={23} text={`${w.cook} ${i + 1}`} fill={color.ink} />
            {p.oven <= 0.95 && (order && i === 0
              ? <ColdCheese x={PIZZAS[0]} y={246} time={time} />
              : <Pizza x={mix(PIZZAS[i]!, 480 + (i ? 26 : -26), ease(p.oven))} y={mix(246, 300, p.oven)} size={mix(48, 30, p.oven)} order={0} made={madeAt(p.step)} baked={p.baked} steam={p.baked > 0.6 && p.oven === 0 ? time : undefined} />)}
            {time > at('differ') + (i ? 5 : 2.8) && time < at('recipe') && <Mark x={PIZZAS[i]! + (i ? -66 : 66)} y={226} ok={false} opacity={ramp(time, at('differ') + (i ? 5 : 2.8))} />}
            {time > at('same') + 6.8 && time < at('exact') && <Mark x={PIZZAS[i]! + (i ? -66 : 66)} y={226} ok opacity={ramp(time, at('same') + 6.8)} />}
          </g>
        )
      })}
      {exact && <Bubble x={COOKS[0]} y={92} shift={-14} text={w.howLong} opacity={bubble(at('exact') + 0.4, at('order'))} />}
      {exact && <Bubble x={COOKS[1]} y={92} shift={14} text={w.clear} opacity={bubble(at('exact') + 4.2, at('order'))} />}
      {order && <Bubble x={COOKS[0]} y={92} shift={-14} text={w.cold} opacity={bubble(at('order') + 3.4, at('biggest'))} />}
    </g>
  )
}

function WallRecipe({ x, y, w, drop }: { x: number; y: number; w: Words; drop: number }) {
  return (
    <Paper x={x - 54} y={y - (1 - drop) * 20} width={108} height={128} opacity={drop}>
      <text x={54} y={26} fontSize={20} fontWeight={750} textAnchor="middle" fill={color.sauce}>{w.recipe}</text>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <circle cx={20} cy={42 + i * 18} r={5.5} fill={color.counter} />
          <path d={`M34 ${42 + i * 18}h${[56, 44, 60, 50, 38][i]}`} stroke={color.muted} strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      <circle cx={54} cy={2} r={6} fill={color.sauce} />
    </Paper>
  )
}

/** Baked first, topped later: the cheese stays in white lumps. */
function ColdCheese({ x, y, time }: { x: number; y: number; time: number }) {
  return (
    <g>
      <Pizza x={x} y={y} size={48} order={0} made={0.3} baked={1} />
      {[[-20, -4], [2, -9], [20, -2], [-6, 4], [12, 7]].map(([dx, dy], i) => {
        const fall = ramp(time, at('order') + 1.8 + i * 0.25, 0.5)
        return <ellipse key={i} cx={x + dx!} cy={y + dy! - (1 - fall) * 60} rx={10} ry={6} fill="#fffbea" stroke="#d9cfae" strokeWidth={1.5} opacity={fall} />
      })}
    </g>
  )
}

/** Each cook does something else, because nothing is written down. */
function FromMemory({ time, w }: { time: number; w: Words }) {
  const rows = [
    [w.dough, w.sauce, w.cheese, `4 ${w.min}`],
    [w.dough, w.sauce, w.cheese, `20 ${w.min}`],
  ]
  return (
    <g>
      {rows.map((row, i) => (
        <g key={i}>
          <RowLabel y={424 + i * 68}>{w.cook} {i + 1}</RowLabel>
          {row.map((text, s) => {
            const starts = s < 3 ? 0.8 + s * (i ? 1.7 : 1.4) : at('differ') + (i ? 3.4 : 1)
            return (
              <g key={s} opacity={ramp(time, starts)}>
                <Node x={220 + s * 158} y={415 + i * 68} width={128} height={46} size={24} text={text} fill={s === 3 ? (i ? '#4a2f20' : '#f6dfb0') : color.track} ink={s === 3 && i ? '#fff' : color.ink} />
                {s > 0 && <path d={`M${132 + s * 158} ${415 + i * 68}h16`} stroke={color.muted} strokeWidth={4} strokeLinecap="round" />}
              </g>
            )
          })}
          <Mark x={816} y={415 + i * 68} ok={false} r={20} opacity={ramp(time, at('differ') + (i ? 5 : 2.8))} />
        </g>
      ))}
    </g>
  )
}

/** The five steps as cards. Finished steps turn green. */
function Recipe({ w, step, shown }: { w: Words; step: number; shown: number }) {
  const names = [w.dough, w.sauce, w.cheese, w.exact, w.slice]
  return (
    <g>
      {names.map((name, i) => {
        const x = 104 + i * 188
        const done = step >= i + 1
        const active = step > i && step < i + 1
        return (
          <g key={i} opacity={ramp(shown, i, 0.8)}>
            <rect x={x - 80} y={386} width={160} height={138} rx={10} fill={done ? '#dff1e7' : color.track} stroke={active ? color.sauce : done ? color.leaf : 'none'} strokeWidth={4} />
            <circle cx={x - 56} cy={410} r={17} fill={done ? color.leaf : color.ink} />
            <text x={x - 56} y={418} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{i + 1}</text>
            <Pizza x={x + 8} y={450} size={36} order={0} made={[0.32, 0.5, 1, 1, 1][i]!} baked={i > 2 ? 1 : 0} />
            {i === 4 && <path d={`M${x - 26} 450H${x + 42}M${x + 8} 436V465`} stroke="#fffdf6" strokeWidth={4} />}
            <text x={x} y={511} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
            {i > 0 && <path d={`M${x - 103} 455h16`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />}
          </g>
        )
      })}
    </g>
  )
}

function Exact({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {[w.little, w.exact].map((text, i) => {
        const x = 250 + i * 460
        const shown = ramp(time, at('exact') + 0.6 + i * 3.6)
        return (
          <g key={i} opacity={shown}>
            <Node x={x} y={454} width={320} height={86} size={36} text={text} fill={i ? '#dff1e7' : '#fbe3df'} stroke={i ? color.leaf : color.sauce} dashed={!i} />
            <Mark x={x + 158} y={412} ok={i === 1} r={22} opacity={ramp(time, at('exact') + 2 + i * 3.8)} />
          </g>
        )
      })}
    </g>
  )
}

function Order({ time, w }: { time: number; w: Words }) {
  const rows = [
    { name: w.wrong, steps: [w.dough, w.sauce, w.bake, w.cheese], ok: false },
    { name: w.right, steps: [w.dough, w.sauce, w.cheese, w.bake], ok: true },
  ]
  return (
    <g>
      {rows.map((row, i) => (
        <g key={i}>
          <RowLabel y={424 + i * 68}>{row.name}</RowLabel>
          {row.steps.map((text, s) => {
            const swapped = s > 1
            return (
              <g key={s} opacity={ramp(time, at('order') + 0.5 + s * 0.5 + i * 0.3)}>
                <Node x={272 + s * 152} y={415 + i * 68} width={122} height={46} size={24} text={`${s + 1} ${text}`} fill={swapped ? (i ? color.leaf : color.sauce) : color.track} ink={swapped ? '#fff' : color.ink} />
                {s > 0 && <path d={`M${187 + s * 152} ${415 + i * 68}h16`} stroke={color.muted} strokeWidth={4} strokeLinecap="round" />}
              </g>
            )
          })}
          <Mark x={852} y={415 + i * 68} ok={row.ok} r={20} opacity={ramp(time, at('order') + 3.8 + i * 0.6)} />
        </g>
      ))}
    </g>
  )
}

const LOOKS = looks(NUMBERS)
/** The moment the cook looks at number `i`. */
const lookAt = (i: number) => at('compare') + 0.4 + i * 2.05
const current = (time: number) => LOOKS.findLast((look) => lookAt(look.index) <= time)
const spotX = (i: number) => 330 + i * 160

/** The numbers as pizzas of different sizes. */
function Row({ time, w }: { time: number; w: Words }) {
  const now = current(time)
  const from = now ? spotX(Math.max(0, now.index - 1)) : 130
  const x = now ? mix(now.index === 0 ? 130 : from, spotX(now.index), ramp(time, lookAt(now.index) - 0.1, 0.7)) - 20 : 130
  const end = time > lookAt(3) + 1.4
  return (
    <g>
      <Cook x={x} time={time} pose="standing" look={0.6} mood={0.8} />
      <Bench x={40} width={880} />
      {NUMBERS.map((number, i) => (
        <g key={i}>
          <Pizza x={spotX(i)} y={248} size={20 + number * 5} order={i} made={1} baked={1} />
          <Plate x={spotX(i)} y={318} size={27} text={String(number)} fill={now && now.best === number ? color.sauce : color.ink} />
        </g>
      ))}
      <Bubble x={130} y={92} shift={30} text={w.which} opacity={during(script, time, 'biggest', 'compare')} />
      {end && <Bubble x={x} y={92} shift={-20} text={w.found} opacity={ramp(time, lookAt(3) + 1.4)} />}
    </g>
  )
}

function Compare({ time, w }: { time: number; w: Words }) {
  const now = current(time)
  return (
    <g>
      <RowLabel y={432}>{w.numbers}</RowLabel>
      {NUMBERS.map((number, i) => {
        const seen = now !== undefined && i <= now.index
        const here = now?.index === i
        return (
          <g key={i}>
            <Node x={spotX(i)} y={424} width={84} height={58} size={34} text={String(number)} fill={here ? color.cheese : seen ? '#dfe9e6' : color.track} stroke={here ? color.ink : 'none'} />
            {seen && <Mark x={spotX(i) + 44} y={398} ok={LOOKS[i]!.changed} r={14} opacity={ramp(time, lookAt(i) + 0.8)} />}
          </g>
        )
      })}
      <RowLabel y={508}>{w.best}</RowLabel>
      <Node x={330} y={499} width={84} height={58} size={36} text={now ? String(now.best) : '?'} fill={now ? color.sauce : color.track} ink={now ? '#fff' : color.ink} />
      {now && now.index > 0 && (
        <text x={400} y={510} fontSize={30} fontWeight={700} fill={color.ink} opacity={ramp(time, lookAt(now.index) + 0.3)}>
          {NUMBERS[now.index]} {LOOKS[now.index]!.changed ? '>' : '<'} {LOOKS[now.index - 1]!.best}
        </text>
      )}
    </g>
  )
}

function Guess({ time, w }: { time: number; w: Words }) {
  const stuck = ramp(time, at('guess') + 4)
  return (
    <g>
      <Paper x={400} y={56} width={160} height={104}>
        <text x={80} y={34} fontSize={23} fontWeight={750} textAnchor="middle" fill={color.sauce}>{w.recipe}</text>
        <path d="M18 50H142" stroke={color.track} strokeWidth={4} />
        <text x={80} y={82} fontSize={21} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.salt}</text>
      </Paper>
      <Cook x={210} time={time} pose="making" mood={1} look={0.8} />
      <Bench x={40} width={360} />
      <Pizza x={310} y={247} size={46} order={0} made={1} />
      <Bench x={560} width={360} />
      <Monitor x={740} y={256} width={230} height={118}>
        <text x={115} y={72} fontSize={stuck > 0.5 ? 40 : 34} fontWeight={750} textAnchor="middle" fill={stuck > 0.5 ? color.sauce : color.muted}>{stuck > 0.5 ? w.stop : '…'}</text>
      </Monitor>
      <Bubble x={210} y={92} shift={0} text={w.pinch} opacity={Math.min(ramp(time, at('guess') + 0.8), during(script, time, 'guess', 'choice'))} />
      <Bubble x={840} y={92} shift={-20} text={w.howMuch} opacity={Math.min(stuck, during(script, time, 'guess', 'choice'))} />
    </g>
  )
}

function GuessBoard({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {[w.person, w.computer].map((text, i) => (
        <g key={i} opacity={ramp(time, at('guess') + 0.8 + i * 3.2)}>
          <Node x={240 + i * 480} y={452} width={370} height={76} size={32} text={text} fill={i ? '#fbe3df' : '#dff1e7'} stroke={i ? color.sauce : color.leaf} />
          <Mark x={420 + i * 480} y={414} ok={!i} r={20} />
        </g>
      ))}
    </g>
  )
}

/** Two ways to the same pizza. One walks to the fridge for every topping. */
function Choice({ time, w }: { time: number; w: Words }) {
  const trips = [5, 1]
  return (
    <g>
      {trips.map((count, i) => {
        const y = 418 + i * 72
        const done = i ? clamp((time - at('choice') - 0.8) / 1.2) : clamp((time - at('choice') - 0.8) / 1.2, 0, 5)
        return (
          <g key={i}>
            <RowLabel y={y + 9}>{i ? w.all : w.one}</RowLabel>
            {Array.from({ length: count }, (_, s) => (
              <Arrow key={s} from={[232 + s * 58, y]} to={[274 + s * 58, y]} grow={clamp(done - s)} stroke={i ? color.leaf : color.sauce} width={7} />
            ))}
            <text x={540} y={y + 9} fontSize={26} fontWeight={700} fill={color.ink}>{Math.floor(done)} {Math.floor(done) === 1 ? w.trip : w.trips}</text>
            <Mark x={884} y={y} ok r={20} opacity={ramp(done, count - 0.05, 0.05)} />
          </g>
        )
      })}
      <path d={`M28 454H${STAGE.width - 28}`} stroke={color.track} strokeWidth={3} />
    </g>
  )
}
