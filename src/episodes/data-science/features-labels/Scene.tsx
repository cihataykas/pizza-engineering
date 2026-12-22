import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y, OVEN_SLOTS } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Line, Photo, PLATE, TopPizza } from '../../../shop/Lessons'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Robot } from '../../../shop/Robot'
import { Room } from '../../../shop/Room'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { type Example, examples, fresh, learn, mislabeled, trap } from './photos'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }
type Seen = Omit<Example, 'ready'>

const SCARF = '#d9930d'
const TRAINEE = 112
const big = { ...examples[1]!, blue: 0 } as Example

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)

  return (
    <>
      {time < at('photo') ? <AtTheOven {...part} />
        : time < at('guess') ? <OnePhoto {...part} />
        : time >= at('name') && time < at('supervised') ? <TwoSides {...part} />
        : time >= at('supervised') && time < at('plate') ? <Machine {...part} />
        : time >= at('blind') && time < at('recap') ? <HotOven {...part} />
        : <Wall {...part} />}
      <Plate x={480} y={38} size={30} text="Supervised learning" opacity={show('supervised', 'plate')} />
      <Plate x={458} y={52} size={34} text="Features & labels" opacity={show('recap')} />

      <Board>
        {time < at('rule') ? <Which {...part} />
          : time < at('photo') ? <NoRule {...part} />
          : time < at('supervised') ? <Table {...part} />
          : time < at('plate') ? <Learning {...part} />
          : time < at('wrong') ? <BlueRule {...part} />
          : time < at('blind') ? <MovedRule {...part} />
          : time < at('recap') ? <Missing {...part} />
          : <Recap {...part} />}
      </Board>
      <Cut time={time} at={['photo', 'guess', 'name', 'supervised', 'plate', 'blind', 'recap'].map(at)} />
    </>
  )
}

/** Raw at 3 minutes, golden at 9. */
const bakedAt = (minutes: number) => clamp((minutes - 2) / 7, 0, 2)
const Front = ({ of: e, r = 38, y = -12, min, opacity }: { of: Seen; r?: number; y?: number; min: string; opacity?: number }) => (
  <g>
    <TopPizza x={0} y={y} r={r} baked={bakedAt(e.minutes)} bubbles={e.bubbles} plate={e.blue ? PLATE.blue : undefined} />
    <text y={r * 1.28 + y + 24} fontSize={r > 60 ? 28 : 21} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={opacity}>{fill(min, { n: e.minutes })}</text>
  </g>
)
const Back = ({ ready, w, size = 22, r = 20 }: { ready: boolean; w: Words; size?: number; r?: number }) => (
  <g>
    <Mark x={0} y={-r * 0.9} ok={ready} r={r} />
    <text y={r * 0.7 + size} fontSize={size} fontWeight={750} textAnchor="middle" fill={color.ink}>{ready ? w.ready : w.not}</text>
  </g>
)

function AtTheOven({ time, w }: Part) {
  const asks = time < at('rule')
  return (
    <g>
      <Room
        time={time}
        back={<Cook x={560} time={time} pose="standing" scarf={SCARF} skin="#f0c29c" look={asks ? 0.9 : -0.9} mood={-0.1} />}
        baking={<Pizza x={OVEN_SLOTS[1]} y={258} size={44} order={0} baked={0.35 + clamp(time / at('photo')) * 0.65} />}
        front={<Person x={130} y={364} look={OWNER} time={time} mood={0.8} arms={asks ? 'down' : 'point'} />}
      />
      <Bubble x={560} y={92} text={w.now} opacity={ramp(time, 1.6) * during(script, time, 'open', 'rule')} />
      <Bubble x={130} y={142} shift={4} text={w.see} opacity={during(script, time, 'rule', 'photo')} />
      <Plate x={560} y={318} size={24} text={w.trainee} fill={color.cheese} ink={color.ink} opacity={ramp(time, 0.4)} />
    </g>
  )
}

function Which({ time, w }: Part) {
  const turn = Math.floor(time / 1.1) % 2
  return (
    <g>
      <TopPizza x={150} y={454} r={48} baked={0.35 + (time / at('photo')) * 0.65} bubbles={4} />
      {[0, 1].map((i) => (
        <g key={i} opacity={ramp(time, 1.4 + i * 0.7)}>
          <Arrow from={[232, 454 + (i ? 14 : -14)]} to={[348, i ? 492 : 416]} />
          <Node x={490} y={i ? 492 : 416} width={250} height={58} size={30} text={i ? w.not : w.ready} fill={turn === i ? color.cheese : color.track} />
        </g>
      ))}
      <text x={720} y={478} fontSize={72} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, 3)}>?</text>
    </g>
  )
}

function NoRule({ time, w }: Part) {
  const start = at('rule')
  return (
    <g>
      <RowLabel y={462}>{w.rule}</RowLabel>
      {[fill(w.min, { n: 9 }), w.golden, w.bubbles].map((text, i) => (
        <g key={i} opacity={ramp(time, start + 1 + i * 1.2)}>
          <Node x={290 + i * 244} y={438} width={216} height={62} size={29} text={`${text} ?`} dashed stroke={color.muted} fill="#fff" />
          <text x={290 + i * 244} y={506} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.sauce} opacity={ramp(time, start + 1.8 + i * 1.2)}>{w.often}</text>
        </g>
      ))}
    </g>
  )
}

const Trainee = ({ time, mood = 0.6, look = 0.9 }: { time: number; mood?: number; look?: number }) => (
  <g>
    <Cook x={TRAINEE} time={time} pose="standing" scarf={SCARF} skin="#f0c29c" look={look} mood={mood} />
    <Bench x={-10} width={236} />
  </g>
)

/** The three clues on the front, then the answer on the back. */
function OnePhoto({ time, w }: Part) {
  const start = at('photo')
  const flip = ramp(time, at('back') + 0.6, 0.9)
  const clues = 1 - ramp(time, at('back'), 0.5)
  const flash = Math.max(0, 1 - Math.abs(time - start - 0.9) / 0.25)
  const line = (i: number) => ramp(time, start + 4.2 + i * 1.1)
  const spots = [[412, 118, 84, `${w.crust}: ${w.golden}`], [466, 300, 296, `${w.minutes}: ${big.minutes}`], [430, 186, 190, `${w.bubbles}: ${big.bubbles}`]] as const
  return (
    <g>
      <PlainWall tint="#d8c9a0" />
      <Trainee time={time} />
      <Photo x={mix(400, 366, clues ? 0 : ramp(time, at('back') + 0.5, 0.8))} y={182} width={248} height={300} turn={-2} flip={flip} back={<Back ready={big.ready} w={w} size={40} r={46} />}>
        <Front of={big} r={84} y={-26} min={w.min} />
      </Photo>
      {flip > 0 && <Photo x={610} y={194} width={206} height={246} turn={2} flip={ramp(time, at('back') + 3.2, 0.9)} opacity={ramp(time, at('back') + 2.2)} back={<Back ready={false} w={w} size={32} r={38} />}><Front of={examples[0]!} r={68} y={-22} min={w.min} /></Photo>}
      {flash > 0 && <rect width={960} height={368} fill="#fff" opacity={flash * 0.9} />}
      {clues > 0 && spots.map(([x, y, ty, text], i) => (
        <g key={i} opacity={clues}>
          <Arrow from={[590, ty]} to={[x + (i === 0 ? 38 : i === 2 ? 58 : 0), y]} grow={line(i)} stroke={color.sauce} width={5} />
          <Node x={740} y={ty} width={290} height={62} size={29} text={text} fill="#fffefa" opacity={line(i)} />
        </g>
      ))}
      {flip > 0 && <Person x={mix(1040, 836, ramp(time, at('back'), 1))} y={364} look={OWNER} time={time} facing={-1} mood={0.9} arms="point" walking={time < at('back') + 1} />}
    </g>
  )
}

const COL = { pizza: 70, crust: 212, minutes: 380, bubbles: 550, answer: 790 }
const isNew = (e: Example | Seen) => !('ready' in e)

/** Every photo is one row: clues on the left, the answer on the right. */
function Table({ time, w }: Part) {
  const [photo, back, guess, name] = [at('photo'), at('back'), at('guess'), at('name')]
  const rows: (Example | Seen)[] = time < guess ? [big] : time < name ? [examples[0]!, big, fresh] : [examples[0]!, big]
  const tall = time < guess
  const step = tall ? 66 : time < name ? 37 : 40
  const top = tall ? 470 : time < name ? 438 : 446
  const size = tall ? 32 : 25
  const col = (i: number) => (tall ? ramp(time, photo + 4.4 + i * 1.1) : 1)
  const answers = time < back ? 0 : tall ? ramp(time, back + 2) : 1
  const names = time >= name
  return (
    <g fontWeight={650} textAnchor="middle" fill={color.ink}>
      {names && (
        <g>
          <rect x={132} y={378} width={510} height={148} rx={9} fill="#dff1e7" stroke={color.leaf} strokeWidth={3} opacity={ramp(time, name + 0.8)} />
          <rect x={668} y={378} width={244} height={148} rx={9} fill="#fff3cf" stroke="#c99a1e" strokeWidth={3} opacity={ramp(time, name + 3)} />
        </g>
      )}
      <g fontSize={24} fill={color.inkSoft}>
        <text x={COL.crust} y={404} opacity={col(0)}>{w.crust}</text>
        <text x={COL.minutes} y={404} opacity={col(1)}>{w.minutes}</text>
        <text x={COL.bubbles} y={404} opacity={col(2)}>{w.bubbles}</text>
        <text x={COL.answer} y={404} opacity={answers}>{w.answer}</text>
      </g>
      {!names && <path d={`M${COL.pizza - 40} 416H920`} stroke={color.track} strokeWidth={4} />}
      {rows.map((e, i) => {
        const y = top + i * step
        const last = isNew(e)
        const seen = tall || names ? 1 : ramp(time, guess + 0.6 + (last ? 3 : i * 0.7))
        const solved = !last || time > guess + 6
        const ready = 'ready' in e ? e.ready : learn(examples, 'minutes').says(e)
        return (
          <g key={i} opacity={seen} fontSize={size}>
            {last && <rect x={24} y={y - 20} width={896} height={37} rx={7} fill="#fff3cf" />}
            <TopPizza x={COL.pizza} y={y - 2} r={tall ? 30 : 13} baked={bakedAt(e.minutes)} bubbles={tall ? e.bubbles : 0} />
            <text x={COL.crust} y={y + size * 0.33} opacity={col(0)}>{e.crust ? w.golden : w.pale}</text>
            <text x={COL.minutes} y={y + size * 0.33} opacity={col(1)}>{e.minutes}</text>
            <text x={COL.bubbles} y={y + size * 0.33} opacity={col(2)}>{e.bubbles}</text>
            {solved ? (
              <g opacity={last ? ramp(time, guess + 6) : answers}>
                <Mark x={COL.answer - 90} y={y - 1} ok={ready} r={tall ? 20 : 14} />
                <text x={COL.answer + 16} y={y + size * 0.33} fontWeight={750}>{ready ? w.ready : w.not}</text>
              </g>
            ) : <text x={COL.answer} y={y + size * 0.33} fontWeight={750} fill={color.sauce}>?</text>}
          </g>
        )
      })}
    </g>
  )
}

const place = (i: number) => [326 + (i % 3) * 132, 98 + Math.floor(i / 3) * 158] as const

/** Six photos on two lines, and the pizza that nobody has answered yet. */
function Wall({ time, w }: Part) {
  const [guess, plate, wrong, recap] = [at('guess'), at('plate'), at('wrong'), at('recap')]
  const fooled = time >= plate && time < wrong
  const mislabel = time >= wrong && time < recap
  const pizza: Seen = fooled ? trap : mislabel ? { ...fresh, minutes: 5, crust: 0, bubbles: 2 } : fresh
  const start = fooled ? plate + 4.4 : mislabel ? wrong + 4.6 : time >= recap ? recap + 3.6 : guess + 3
  const answer = start + (fooled || mislabel ? 1.6 : 3)
  const comes = ramp(time, start, 0.8)
  const said = ramp(time, answer, 0.4)
  const good = !fooled && !mislabel
  const swap = mislabel ? ramp(time, wrong + 2, 0.5) : 0
  const flipOf = (i: number) => {
    if (fooled) return ramp(time, plate + 1 + i * 0.12, 0.6) - ramp(time, plate + 3 + i * 0.12, 0.6)
    if (mislabel) return i === 2 ? ramp(time, wrong + 0.8, 0.6) : ramp(time, wrong + 0.6 + i * 0.1, 0.6) * (1 - ramp(time, wrong + 3.6 + i * 0.1, 0.6))
    const t = time - (time >= recap ? recap : guess) - 0.6 - i * 0.3
    return ramp(t, 0, 0.6) - ramp(t, 1.7, 0.6)
  }
  return (
    <g>
      <PlainWall tint="#d8c9a0" />
      <Trainee time={time} mood={good ? 0.5 + said * 0.5 : 0.7} />
      {time < recap && <Line x={250} y={30} width={418} />}
      <Line x={250} y={time < recap ? 188 : 122} width={418} />
      {(mislabel ? mislabeled : examples).slice(0, time >= recap ? 3 : 6).map((e, i) => {
        const [x, y] = time >= recap ? [place(i)[0], 190] as const : place(i)
        const lie = mislabel && i === 2
        return (
          <Photo key={i} x={x} y={y} width={122} height={128} peg turn={Math.sin(time * 1.5 + i) * 1.4} flip={flipOf(i)}
            back={<Back ready={lie ? swap > 0.5 : e.ready} w={w} size={22} />}>
            <Front of={good ? { ...e, blue: 0 } : fooled ? e : { ...e, blue: 0 }} min={w.min} r={33} y={-14} />
          </Photo>
        )
      })}
      {mislabel && swap > 0 && <rect x={place(2)[0] - 66} y={place(2)[1] - 70} width={132} height={142} rx={9} fill="none" stroke={color.sauce} strokeWidth={6} opacity={swap} />}
      <g opacity={comes} transform={`translate(0 ${(1 - comes) * -30})`}>
        <Photo x={816} y={176} width={196} height={232} turn={2}>
          <Front of={pizza} min={w.min} r={62} y={-18} />
        </Photo>
        <Plate x={816} y={46} size={24} text={w.fresh} fill={color.cheese} ink={color.ink} />
        <Mark x={904} y={280} ok={good} r={28} opacity={ramp(time, answer + 0.8)} />
      </g>
      <Bubble x={TRAINEE} y={92} text={w.say} size={26} opacity={said * (1 - ramp(time, (fooled ? wrong : mislabel ? at('blind') : time >= recap ? script.duration + 9 : at('name')) - 0.4, 0.4))} />
    </g>
  )
}

/** The front and the back of the same photo, with their names. */
function TwoSides({ time, w }: Part) {
  const start = at('name')
  return (
    <g>
      <PlainWall tint="#d8c9a0" />
      <Trainee time={time} mood={0.9} />
      <Photo x={396} y={204} width={210} height={256} turn={Math.sin(time * 1.4) * 1.2 - 1}><Front of={big} r={70} y={-22} min={w.min} /></Photo>
      <Arrow from={[530, 204]} to={[626, 204]} width={7} grow={ramp(time, start + 2.4)} />
      <Photo x={762} y={204} width={210} height={256} turn={Math.sin(time * 1.4 + 2) * 1.2 + 1} flip={1} back={<Back ready w={w} size={36} r={40} />} opacity={ramp(time, start + 2.6)} />
      <Plate x={396} y={42} size={32} text="Features" opacity={ramp(time, start + 0.8)} fill={color.leaf} />
      <Plate x={762} y={42} size={32} text="Label" opacity={ramp(time, start + 3)} fill={color.cheese} ink={color.ink} />
    </g>
  )
}

/** The same table on a computer, much longer. */
function Machine({ time, w }: Part) {
  const start = at('supervised')
  const scroll = (time - start) * 46
  const ROW = 38
  return (
    <g>
      <PlainWall tint="#b9cfd6" />
      <rect x={222} y={330} width={500} height={38} fill="url(#front)" />
      <rect x={210} y={320} width={524} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={472} y={322} width={430} height={206}>
        <clipPath id="features-screen"><rect width={430} height={206} /></clipPath>
        <g clipPath="url(#features-screen)" fontSize={23} fontWeight={650} fill={color.ink}>
          {Array.from({ length: 8 }, (_, i) => {
            const n = Math.floor(scroll / ROW) + i
            const e = examples[(n * 5) % 6]!
            const y = i * ROW - (scroll % ROW)
            return (
              <g key={n} transform={`translate(0 ${y})`}>
                <rect width={430} height={ROW} fill={n % 2 ? '#fbfdfc' : color.track} />
                <TopPizza x={34} y={19} r={12} baked={bakedAt(e.minutes)} />
                <text x={76} y={27}>{e.crust ? w.golden : w.pale}</text>
                <text x={202} y={27} textAnchor="middle">{e.minutes}</text>
                <text x={250} y={27} textAnchor="middle">{e.bubbles}</text>
                <Mark x={300} y={19} ok={e.ready} r={12} />
                <text x={320} y={27} fontSize={21}>{e.ready ? w.ready : w.not}</text>
              </g>
            )
          })}
        </g>
      </Monitor>
      <Robot x={846} y={362} time={time} look={-0.9} mood={0.9} arms="work" size={1.12} />
      <Person x={106} y={364} look={OWNER} time={time} mood={0.8} />
    </g>
  )
}

function Learning({ time, w }: Part) {
  const s = at('supervised')
  const dot = (time - s) % 1.6 / 1.6
  return (
    <g>
      <Node x={150} y={438} width={250} height={74} size={30} text={w.examples} fill="#dff1e7" />
      <text x={150} y={508} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.rows}</text>
      <Arrow from={[284, 438]} to={[374, 438]} width={6} grow={ramp(time, s + 1)} />
      {time > s + 1.6 && <circle cx={mix(284, 366, ease(dot))} cy={438} r={9} fill={color.leaf} />}
      <Node x={480} y={438} width={190} height={74} size={32} text={w.model} fill={color.ink} ink="#fff" opacity={ramp(time, s + 1.6)} />
      <Arrow from={[584, 438]} to={[674, 438]} width={6} grow={ramp(time, s + 5)} />
      <Node x={800} y={438} width={230} height={74} size={32} text={w.answer} fill={color.cheese} opacity={ramp(time, s + 5.4)} />
      <text x={480} y={508} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, s + 4)}>+ {w.fresh}</text>
    </g>
  )
}

/** A clue that fits every photo and is still nonsense. */
function BlueRule({ time, w }: Part) {
  const s = at('plate')
  const { right } = learn(examples, 'blue')
  return (
    <g>
      {[0, 1].map((i) => {
        const y = 418 + i * 68
        return (
          <g key={i} opacity={ramp(time, s + (i ? 4.8 : 1.4))}>
            <RowLabel y={y + 9}>{i ? w.fresh : w.practice}</RowLabel>
            <Node x={330} y={y} width={210} height={52} size={27} text={w.blue} fill={PLATE.blue} ink="#fff" />
            <Arrow from={[444, y]} to={[504, y]} width={5} />
            <Node x={606} y={y} width={180} height={52} size={27} text={w.ready} fill={color.cheese} />
            <Mark x={742} y={y} ok={i === 0} r={21} opacity={ramp(time, s + (i ? 6.8 : 2.6))} />
            <text x={780} y={y + 10} fontSize={28} fontWeight={750} fill={color.ink} opacity={ramp(time, s + (i ? 6.8 : 2.6))}>{i ? w.raw : fill(w.right, { n: right, all: examples.length })}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Minutes on a line. One wrong answer pulls the border to the left. */
function MovedRule({ time, w, lang }: Part) {
  const s = at('wrong')
  const X = (minute: number) => 90 + (minute - 2) * 92
  const moved = ramp(time, s + 3.4, 1.2)
  const [before, after] = [learn(examples, 'minutes').cut, learn(mislabeled, 'minutes').cut]
  const cut = mix(before, after, moved)
  const swap = ramp(time, s + 2, 0.4)
  return (
    <g>
      <rect x={60} y={434} width={X(cut) - 60} height={38} rx={6} fill={color.track} />
      <rect x={X(cut)} y={434} width={912 - X(cut)} height={38} rx={6} fill={color.cheese} />
      {examples.map((e, i) => (
        <g key={i}>
          <Mark x={X(e.minutes)} y={453} ok={i === 2 ? swap > 0.5 : e.ready} r={i === 2 ? 17 + 6 * Math.sin(swap * Math.PI) : 17} />
          <text x={X(e.minutes)} y={504} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{e.minutes}</text>
        </g>
      ))}
      <path d={`M${X(cut)} 418V486`} stroke={color.sauce} strokeWidth={6} strokeLinecap="round" />
      <text x={X(cut)} y={408} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.sauce}>{fill(w.from, { n: formatNumber(moved > 0.5 ? after : before, lang) })}</text>
      <text x={912} y={532} fontSize={21} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.minutes}</text>
    </g>
  )
}

/** Nine minutes in an oven that is much too hot. */
function HotOven({ time, w }: Part) {
  const s = at('blind')
  const out = ramp(time, s + 4.6, 1)
  const baked = 1 + ramp(time, s + 1, 3.6)
  return (
    <g>
      <Room
        time={time} heat={1.25 + Math.sin(time * 6) * 0.1} smoke={ramp(time, s + 2.4, 1.5)}
        back={<Cook x={470} time={time} pose="standing" scarf={SCARF} skin="#f0c29c" look={0.9} mood={mix(0.9, -1, ramp(time, s + 5.4))} />}
        baking={out === 0 && <Pizza x={OVEN_SLOTS[1]} y={258} size={44} order={0} baked={baked} />}
        front={out > 0 && <Pizza x={mix(OVEN_SLOTS[1], 600, out)} y={mix(258, COUNTER_Y - 10, out)} size={44} order={0} baked={2} />}
      />
      <Bubble x={470} y={92} text={w.say} size={26} opacity={ramp(time, s + 2.4, 0.4) * (1 - ramp(time, s + 4.8, 0.3))} />
      <Plate x={600} y={318} size={26} text={w.burnt} fill={color.sauce} opacity={ramp(time, s + 5.8)} />
    </g>
  )
}

function Missing({ time, w }: Part) {
  const s = at('blind')
  const items = [`${w.crust}: ${w.golden}`, fill(w.min, { n: 9 }), `${w.bubbles}: 6`]
  return (
    <g>
      {items.map((text, i) => (
        <g key={i} opacity={ramp(time, s + 0.5 + i * 0.5)}>
          <Node x={148 + i * 218} y={424} width={208} height={58} size={24} text={text} fill="#dff1e7" />
          <Arrow from={[148 + i * 218, 458]} to={[148 + i * 218, 492]} stroke={color.leaf} />
        </g>
      ))}
      <g opacity={ramp(time, s + 3.6)}>
        <Node x={818} y={424} width={224} height={58} size={25} text={`${w.heat}: ?`} dashed stroke={color.sauce} fill="#fff" />
        <Mark x={818} y={478} ok={false} r={18} />
      </g>
      <rect x={44} y={498} width={644} height={30} rx={6} fill={color.ink} />
      <text x={366} y={521} fontSize={23} fontWeight={700} textAnchor="middle" fill="#fff">{w.model}</text>
    </g>
  )
}

function Recap({ time, w }: Part) {
  const s = at('recap')
  return (
    <g>
      <Node x={170} y={418} width={240} height={58} size={29} text={w.clues} fill="#dff1e7" opacity={ramp(time, s + 1.4)} />
      <Node x={170} y={492} width={240} height={58} size={29} text={w.answers} fill="#fff3cf" opacity={ramp(time, s + 2.4)} />
      <Arrow from={[300, 418]} to={[400, 446]} width={6} grow={ramp(time, s + 2.6)} />
      <Arrow from={[300, 492]} to={[400, 464]} width={6} grow={ramp(time, s + 2.8)} />
      <Node x={500} y={455} width={196} height={76} size={30} text={w.learning} fill={color.ink} ink="#fff" opacity={ramp(time, s + 3)} />
      <Arrow from={[600, 455]} to={[686, 455]} width={6} grow={ramp(time, s + 4)} />
      <Node x={806} y={455} width={220} height={76} size={32} text={w.rule} fill={color.cheese} opacity={ramp(time, s + 4.4)} />
    </g>
  )
}
