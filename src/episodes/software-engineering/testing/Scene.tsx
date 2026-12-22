import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Bowl, SaucePot, Spoon } from '../../../shop/Dishes'
import { COUNTER_Y, Wall } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza, Slice } from '../../../shop/Pizza'
import { Bench, OvenAt } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { minutesFor, sizes } from './tests'

const { at } = script
const words = {
  en: { yuck: 'Yuck!', stone: 'Ouch!\nA stone!', dough: 'Dough', sauce: 'Sauce', cheese: 'Cheese', together: 'Together', one: 'One part', two: 'Two parts', all: 'Whole pizza', min: 'min', question: 'Question', expected: 'Should be', got: 'The app says', price1: 'Price of 1 pizza?', price2: 'Price of 2 pizzas?', pizza: 'Pizza', computer: 'Computer', eaten: 'eaten', runs: 'runs', stones: 'Olive stones?', none: 'no test' },
  tr: { yuck: 'Iyy!', stone: 'Ah!\nÇekirdek!', dough: 'Hamur', sauce: 'Sos', cheese: 'Peynir', together: 'Birlikte', one: 'Tek parça', two: 'İki parça', all: 'Bütün pizza', min: 'dk', question: 'Soru', expected: 'Olması gereken', got: 'Uygulama', price1: '1 pizza kaç para?', price2: '2 pizza kaç para?', pizza: 'Pizza', computer: 'Bilgisayar', eaten: 'yendi', runs: 'kez', stones: 'Çekirdek var mı?', none: 'test yok' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const TOP = COUNTER_Y - 7
const COOK = 428
const GUEST = 96
const PARTS = { dough: 282, sauce: 544, cheese: 650 } as const
const MOUTH = [COOK + 9, 181] as const

/** Each taste of a small part: when it starts, what it is, and if it is good. */
const tastes = [
  { part: 'dough', start: at('small') + 0.5, ok: true, fill: color.dough },
  { part: 'cheese', start: at('small') + 2.3, ok: true, fill: color.cheese },
  { part: 'sauce', start: at('small') + 4.3, ok: false, fill: '#9c9440' },
] as const
const TASTE = 1.5
const swapped = at('swap') + 3.4

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const taste = tastes.find(({ start }) => time >= start && time < start + TASTE)
  const sip = taste ? Math.sin(clamp((time - taste.start) / TASTE) * Math.PI) : 0
  const lift = ease(clamp(sip * 1.5))
  const sourTaste = time > tastes[2].start + 0.7 && time < swapped
  const fresh = ramp(time, swapped, 0.6)
  const parts = time < at('pair') || (time >= at('name') && time < at('proof'))
  const early = time < at('small')
  const late = time >= at('proof')

  return (
    <>
      <Wall />
      <OvenAt x={850} time={time} scale={0.84}>
        {time > at('whole') + 1.2 && time < at('whole') + 3.6 && <Pizza x={818} y={252} size={27} order={1} baked={clamp((time - at('whole') - 1.2) / 2.2)} />}
      </OvenAt>
      <Cook x={COOK} time={time} pose={late || early || taste || time >= at('name') ? 'standing' : 'holding'} mood={sourTaste || early || soggy(time) > 0.5 ? -0.8 : late ? -0.3 : 0.9} look={early || late ? -1 : taste ? (taste.part === 'dough' ? -0.6 : 0.6) : 0} />
      <Bench x={206} width={510} />
      {(parts || early) && (
        <g>
          <Bowl x={PARTS.dough} y={TOP} filling="dough" />
          <SaucePot x={PARTS.sauce} y={TOP - ramp(time, swapped - 1, 0.7) * 40} sour={1} opacity={time < swapped ? 1 - ramp(time, swapped - 1, 0.7) : 0} />
          <SaucePot x={PARTS.sauce} y={TOP - (1 - fresh) * 40} opacity={fresh} />
          <Bowl x={PARTS.cheese} y={TOP} filling="cheese" />
        </g>
      )}
      {taste && <Spoon x={mix(PARTS[taste.part], MOUTH[0], lift)} y={mix(TOP - 50, MOUTH[1], lift)} fill={taste.fill} />}
      {tastes.map(({ part, start, ok }) => (
        <Mark key={part} x={PARTS[part]} y={TOP - 84} ok={ok || time > swapped} r={20}
          opacity={ramp(time, start + 0.9, 0.3) * (time < at('pair') ? 1 - ramp(time, at('pair') - 0.4, 0.4) : 0) * (part === 'sauce' && Math.abs(time - swapped) < 0.5 ? 0 : 1)} />
      ))}
      {time >= at('pair') && time < at('whole') && <Pair time={time} />}
      {time >= at('whole') && time < at('name') && <Whole time={time} />}
      {show('which', 'small') > 0 && (['dough', 'sauce', 'cheese'] as const).map((part, i) => (
        <text key={part} x={PARTS[part]} y={TOP - 72} fontSize={46} fontWeight={800} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('which') + 0.4 + i * 0.8, 0.3) * show('which', 'small')}>?</text>
      ))}
      {(early || late) && (
        <g>
          <Person x={GUEST} y={364} look={early ? 4 : 5} time={time} mood={(early ? time > 2 : time > at('proof') + 2.4 && time < at('recap')) ? -1 : 0.7} arms="hold" facing={0.6} />
          <Pizza x={GUEST} y={302} size={38} order={early ? 0 : 2} baked={1} />
          <Bubble x={GUEST + 30} y={184} shift={22} text={early ? w.yuck : w.stone} opacity={early ? ramp(time, 2.2) * (1 - ramp(time, at('small') - 0.5)) : ramp(time, at('proof') + 2.6) * show('proof', 'recap')} />
        </g>
      )}
      <Plate x={428} y={42} size={34} text="Testing" opacity={show('name', 'computer') + show('recap')} />

      <Board>
        {time < at('small') ? <Unknown time={time} w={w} />
          : time >= at('computer') && time < at('repeat') ? <Answers time={time} w={w} />
          : time >= at('repeat') && time < at('proof') ? <Again time={time} w={w} />
          : <Tiers time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('small'), at('pair'), at('whole'), at('name'), at('proof')]} />
    </>
  )
}

/** How wet the dough is. Later the cook uses a thicker sauce. */
const soggy = (time: number) => ramp(time, at('pair') + 3.4, 1.4) * (1 - ramp(time, at('pair') + 6, 0.6))

/** Dough and sauce, each fine alone, meet for the first time. */
function Pair({ time }: { time: number }) {
  const start = at('pair')
  const meet = ease(clamp((time - start - 1) / 1.2))
  const wet = soggy(time)
  const joined = meet >= 1
  return (
    <g>
      <Pizza x={mix(320, COOK, meet)} y={TOP - 14} size={62} order={0} made={joined ? 0.5 : 0.36} />
      <SaucePot x={mix(640, 582, meet)} y={TOP} />
      <g opacity={wet} fill="#e2665a">
        <ellipse cx={COOK} cy={TOP + 4} rx={78 + wet * 12} ry={9} opacity={0.75} />
        {[-60, -22, 30, 66].map((dx, i) => <path key={dx} d={`M${COOK + dx} ${TOP + 8}q-6 ${12 + i * 3} 0 ${18 + i * 4}q6-6 0-${18 + i * 4}Z`} />)}
      </g>
      <Mark x={320} y={TOP - 62} ok opacity={ramp(time, start + 0.3, 0.3) * (1 - ramp(time, start + 1))} />
      <Mark x={640} y={TOP - 76} ok opacity={ramp(time, start + 0.3, 0.3) * (1 - ramp(time, start + 1))} />
      <Mark x={318} y={TOP - 28} ok={wet < 0.5 && time > start + 6} r={22} opacity={ramp(time, start + 4, 0.3)} />
    </g>
  )
}

/** One pizza through the whole kitchen, eaten the way a guest would. */
function Whole({ time }: { time: number }) {
  const start = at('whole')
  const go = ease(clamp((time - start - 0.3) / 0.9))
  const back = ease(clamp((time - start - 3.6) / 0.9))
  const bite = clamp((time - start - 4.8) / 1)
  const inside = go >= 1 && back <= 0
  if (inside) return null
  const x = back > 0 ? mix(790, 540, back) : mix(540, 790, go)
  return (
    <g>
      <Pizza x={x} y={TOP - 12} size={52} order={1} baked={back > 0 ? 1 : 0} steam={back >= 1 ? time : undefined} />
      {bite > 0 && <Slice x={mix(506, COOK + 26, ease(bite))} y={mix(TOP - 20, 206, ease(bite))} size={24} />}
      <Mark x={540} y={TOP - 70} ok r={22} opacity={ramp(time, start + 6.2, 0.3)} />
    </g>
  )
}

/** Before any test: every part is a suspect. */
function Unknown({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {[w.dough, w.sauce, w.cheese, w.together].map((name, i) => (
        <g key={name} opacity={ramp(time, 0.2 + i * 0.3)}>
          <Node x={134 + i * 230} y={422} width={204} height={52} size={27} text={name} />
          <text x={134 + i * 230} y={502} fontSize={42} fontWeight={800} textAnchor="middle" fill={color.sauce}>?</text>
        </g>
      ))}
    </g>
  )
}

const tierY = [502, 452, 402] as const

/** The tests as a pyramid: many small ones below, one big one on top. */
function Tiers({ time, w }: { time: number; w: Words }) {
  const named = time >= at('name')
  const plain = [w.one, w.two, w.all]
  return (
    <g>
      {sizes.map((size, i) => {
        const y = tierY[i]!
        const starts = [at('small') + 1.4, at('pair') + 4.4, at('whole') + 6.2][i]!
        const nameIn = ramp(time, at('name') + 2 + i * 1.6, 0.4)
        const highlighted = (i === 0 && time > at('many') + 1.4) || (i === 2 && time > at('many') + 4.6)
        const label = named && nameIn > 0.5
        const cells = time >= at('many') ? 1 + (size.count - 1) * ramp(time, at('many') + 0.2, 1.4) : i === 0 ? 3 : 1
        const wide = [38, 80, 200][i]!
        const total = Math.ceil(cells)
        const left = 510 - (total * (wide + 6) - 6) / 2
        return (
          <g key={size.id}>
            <text x={28} y={y + 9} fontSize={25} fontWeight={650} fill={label ? color.counter : color.ink}>{label ? size.id : plain[i]}</text>
            {Array.from({ length: total }, (_, n) => {
              const mine = i === 0 && n < 3 ? tastes[n]! : null
              const wait = mine ? mine.start + 0.9 : starts
              const failed = time < at('name') && (mine ? !mine.ok && time < swapped : i === 1 && soggy(time) > 0.4)
              const done = time >= wait
              return (
                <g key={n} transform={`translate(${left + n * (wide + 6)} ${y - 19})`}>
                  <rect width={wide} height={38} rx={6} fill={!done ? color.track : failed ? color.sauce : color.leaf} />
                  {done && <path d={failed ? 'M-6-6L6 6M6-6L-6 6' : 'M-8 0L-2 6L8-6'} transform={`translate(${wide / 2} 19)`} stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
                </g>
              )
            })}
            {time >= at('many') && time < at('proof') && (
              <text x={932} y={y + 9} fontSize={highlighted ? 29 : 25} fontWeight={750} textAnchor="end" fill={highlighted ? color.sauce : color.ink} opacity={ramp(time, at('many') + 1.2)}>{minutesFor(size)} {w.min}</text>
            )}
          </g>
        )
      })}
      {time >= at('proof') && time < at('recap') && (
        <g opacity={ramp(time, at('proof') + 3)}>
          <Node x={850} y={424} width={190} height={46} size={21} text={w.stones} fill="#fff" stroke={color.sauce} dashed />
          <text x={850} y={476} fontSize={25} fontWeight={750} textAnchor="middle" fill={color.sauce}>{w.none}</text>
        </g>
      )}
    </g>
  )
}

/** Two questions to one small piece of an app. The second answer is wrong. */
function Answers({ time, w }: { time: number; w: Words }) {
  const rows = [{ ask: w.price1, want: 90, got: 90 }, { ask: w.price2, want: 180, got: 190 }]
  return (
    <g>
      <g fontSize={22} fontWeight={650} fill={color.inkSoft}>
        <text x={28} y={402}>{w.question}</text>
        <text x={470} y={402} textAnchor="middle">{w.expected}</text>
        <text x={694} y={402} textAnchor="middle">{w.got}</text>
      </g>
      {rows.map(({ ask, want, got }, i) => {
        const y = 438 + i * 58
        const answered = ramp(time, at('computer') + 2.4 + i * 2, 0.3)
        return (
          <g key={ask}>
            <text x={28} y={y + 9} fontSize={27} fontWeight={650} fill={color.ink}>{ask}</text>
            <Node x={470} y={y} width={130} height={46} size={28} text={String(want)} />
            <Arrow from={[552, y]} to={[600, y]} stroke={color.muted} grow={answered} />
            <Node x={694} y={y} width={130} height={46} size={28} text={String(got)} fill={want === got ? color.leaf : color.sauce} ink="#fff" opacity={answered} />
            <Mark x={840} y={y} ok={want === got} r={22} opacity={ramp(time, at('computer') + 2.9 + i * 2, 0.3)} />
          </g>
        )
      })}
    </g>
  )
}

/** A tasted pizza is used up. A test can run again and again. */
function Again({ time, w }: { time: number; w: Words }) {
  const runs = Math.max(1, Math.floor((time - at('repeat') - 2.6) * 6))
  return (
    <g>
      <text x={28} y={427} fontSize={26} fontWeight={650} fill={color.ink}>{w.pizza}</text>
      <text x={28} y={501} fontSize={26} fontWeight={650} fill={color.ink}>{w.computer}</text>
      {[0, 1, 2].map((i) => {
        const eaten = ramp(time, at('repeat') + 0.8 + i * 0.5, 0.4)
        return <g key={i}><Pizza x={250 + i * 110} y={420} size={40} order={i} baked={1} />{eaten > 0 && <ellipse cx={250 + i * 110} cy={422} rx={46} ry={23} fill="#fbfdfc" opacity={eaten} />}{eaten > 0 && <ellipse cx={250 + i * 110} cy={422} rx={38} ry={15} fill="none" stroke={color.muted} strokeWidth={3} strokeDasharray="6 5" opacity={eaten} />}</g>
      })}
      <text x={560} y={429} fontSize={26} fontWeight={700} fill={color.sauce} opacity={ramp(time, at('repeat') + 2.2)}>{w.eaten}</text>
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={206 + i * 38} y={476} width={30} height={32} rx={5} fill={i <= (runs - 1) % 14 || runs > 14 ? color.leaf : color.track} />)}
      <text x={760} y={502} fontSize={29} fontWeight={750} fill={color.leaf}>{runs} {w.runs}</text>
    </g>
  )
}
