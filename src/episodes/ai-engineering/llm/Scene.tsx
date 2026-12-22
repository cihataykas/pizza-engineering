import { percent, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Robot } from '../../../shop/Robot'
import { Room } from '../../../shop/Room'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { counts, favorites, REST, restOf, steps, tenRolls, training } from './next'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const [ADA, ROBOT] = [120, 478] as const
const BLANK = '…'
/** When each word of the sentence is picked. The first one already in `pick`. */
const picked = [at('pick') + 2.6, at('again') + 2.4, at('again') + 4.6, at('again') + 6.8]
const wordAt = (w: Words, step: number, choice: number) => w.next[step * 3 + choice]!
/** Chinese and Japanese write a sentence without spaces. */
const space = (w: Words) => (/[\u3040-\u30ff\u4e00-\u9fff]/.test(w.start) ? '' : ' ')
const sentence = (w: Words, count: number) => [w.start, ...Array.from({ length: count }, (_, i) => wordAt(w, i, 0))].join(space(w))

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const inside = time >= at('name') && time < at('likely')

  return (
    <>
      {inside ? <Machine {...part} /> : time >= at('taste') && time < at('recap') ? <Taste {...part} /> : <Shop {...part} />}
      {inside && <Plate x={176} y={50} size={42} text="LLM" opacity={show('name', 'likely')} />}
      {time >= at('recap') && <Plate x={486} y={324} size={40} text="LLM" opacity={show('recap')} />}

      <Board>
        {time < at('how') ? <Sentence {...part} />
          : time < at('read') ? <HowBoard {...part} />
          : time < at('chance') ? <ReadBoard {...part} />
          : time < at('name') ? <Chances {...part} />
          : time < at('train') ? <NameBoard {...part} />
          : time < at('inside') ? <Training {...part} />
          : time < at('likely') ? <Inside {...part} />
          : time < at('taste') ? <Likely {...part} />
          : time < at('recap') ? <TasteBoard {...part} />
          : <Loop {...part} />}
      </Board>
      <Cut time={time} at={[at('read'), at('chance'), at('name'), at('likely'), at('taste'), at('recap')]} />
    </>
  )
}

function Shop({ time, w }: Part) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const reading = time >= at('read') && time < at('chance')
  const guessing = time >= at('likely') && time < at('taste')
  const recap = time >= at('recap')
  const count = recap ? Math.min(4, Math.floor((time - at('recap')) / 1.1)) : picked.filter((moment) => time >= moment).length
  const said = time < at('how') ? time > at('open') + 3.4 : time < at('chance') || count > 0
  const text = time < at('chance') ? sentence(w, said ? 1 : 0) : sentence(w, count)
  const open = time < at('chance') ? !said : count < 4
  const inOven = time < at('read') ? ramp(time, at('open') + 4, 1) : ramp(time, recap ? at('recap') + 1.4 : at('again') + 0.4, 1)
  const wrong = guessing && time > at('likely') + 5
  return (
    <g>
      <Room
        time={time}
        back={
          <Robot
            x={ROBOT} y={314} time={time} mood={wrong ? -0.7 : 0.8}
            look={guessing || time < at('open') + 3 ? -0.8 : reading ? Math.sin(time * 5) * 0.9 : count > 0 || said ? 0.7 : 0}
            arms={reading ? 'work' : wrong ? 'shrug' : said && !guessing ? 'point' : 'down'}
          />
        }
        baking={!reading && !guessing && inOven > 0.95 && <Pizza x={818} y={258} size={40} order={0} baked={0.5} />}
        front={
          <>
            {!reading && !guessing && inOven <= 0.95 && (
              <Pizza x={mix(596, 818, inOven)} y={mix(COUNTER_Y - 12, 252, inOven) - Math.sin(inOven * Math.PI) * 46} size={40} order={0} />
            )}
            {reading && <Pages time={time} />}
            {guessing && <Pizza x={596} y={COUNTER_Y - 12} size={42} order={2} baked={1} steam={time} />}
            <Person x={ADA} y={364} look={1} time={time} mood={wrong ? -0.6 : 0.7} arms={time < at('open') + 3 ? 'wave' : guessing && time < at('likely') + 2.4 ? 'point' : 'down'} />
          </>
        }
      />
      {!reading && !guessing && (
        <Bubble x={ROBOT} y={90} shift={-34} text={open ? `${text} ${BLANK}` : text} opacity={ramp(time, at('open') + 0.6) * (time < at('read') ? show('open', 'read') : recap ? show('recap') : show('chance', 'name'))} />
      )}
      {time < at('read') && <Bubble x={ADA} y={184} shift={20} text="?" size={34} opacity={ramp(time, at('how') + 1) * show('how', 'read')} />}
      {guessing && (
        <g>
          <Bubble x={ADA} y={184} shift={24} text={wrong ? w.no : w.mine} opacity={wrong ? ramp(time, at('likely') + 5) : ramp(time, at('likely') + 0.4) * (1 - ramp(time, at('likely') + 4.5, 0.4))} />
          <Bubble x={ROBOT} y={90} text={w.guess} opacity={ramp(time, at('likely') + 2.6) * show('likely', 'taste')} />
        </g>
      )}
    </g>
  )
}

const LEFT = 366
const RIGHT = 600
/** Recipes fly past the eyes of the robot, from one pile to the other. */
function Pages({ time }: { time: number }) {
  const from = at('read')
  const seconds = script.at('chance') - from
  const done = clamp((time - from) / seconds)
  const pile = (x: number, sheets: number) => Array.from({ length: sheets }, (_, i) => (
    <rect key={i} x={x - 33 + Math.sin(i * 2.3) * 3} y={COUNTER_Y - 14 - i * 5.4} width={66} height={4.8} rx={1.2} fill={i % 4 ? '#fffdf6' : '#f1dfb4'} stroke="#cdbf98" strokeWidth={0.7} />
  ))
  return (
    <g>
      {pile(LEFT, Math.round(mix(32, 8, done)))}
      {pile(RIGHT, Math.round(mix(4, 30, done)))}
      {Array.from({ length: 5 }, (_, i) => {
        const p = (time * 0.9 + i / 5) % 1
        const x = mix(LEFT, RIGHT, p)
        const y = 156 + Math.abs(p - 0.5) ** 2 * 60
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${mix(-24, 24, p)})`} opacity={Math.min(1, p * 8, (1 - p) * 8)}>
            <rect x={-19} y={42} width={38} height={46} rx={3} fill="#fffdf6" stroke="#cdbf98" strokeWidth={1.2} />
            <circle cy={56} r={8} fill={color.cheese} stroke={color.crust} strokeWidth={3} />
            <path d="M-12 71H12M-12 79H6" stroke={color.inkSoft} strokeWidth={3} />
          </g>
        )
      })}
    </g>
  )
}

function Sentence({ time, w }: Part) {
  const found = ramp(time, at('open') + 3.4)
  return (
    <g>
      <text x={560} y={464} fontSize={40} fontWeight={700} textAnchor="end" fill={color.ink}>{w.start}</text>
      <Node x={730} y={450} width={270} height={84} size={42} text={found > 0.4 ? wordAt(w, 0, 0) : '?'} fill={found > 0.4 ? color.leaf : '#fff'} ink={found > 0.4 ? '#fff' : color.ink} stroke={found > 0.4 ? 'none' : color.muted} dashed={found <= 0.4} />
    </g>
  )
}

function HowBoard({ time, w }: Part) {
  return (
    <g>
      <Node x={200} y={450} width={300} height={78} size={28} text={w.nobody} dashed fill="#fff" stroke={color.muted} opacity={ramp(time, at('how') + 0.4)} />
      <Arrow from={[366, 450]} to={[446, 450]} grow={ramp(time, at('how') + 1.4)} width={6} />
      <Node x={514} y={450} width={110} height={78} size={46} text="?" fill={color.cheese} opacity={ramp(time, at('how') + 1.8)} />
      <Arrow from={[584, 450]} to={[664, 450]} grow={ramp(time, at('how') + 2.8)} width={6} />
      <Node x={800} y={450} width={240} height={78} size={38} text={wordAt(w, 0, 0)} fill={color.leaf} ink="#fff" opacity={ramp(time, at('how') + 3.2)} />
    </g>
  )
}

/** The same start, seen again and again. One word follows it far more often. */
function ReadBoard({ time, w }: Part) {
  const seen = clamp((time - at('read') - 1) / 5)
  return (
    <g>
      <RowLabel y={404}>{`${w.start} ${BLANK}`}</RowLabel>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <text x={176} y={443 + i * 38} fontSize={25} fontWeight={650} textAnchor="end" fill={color.ink}>{wordAt(w, 0, i)}</text>
          <Tally x={200} y={422 + i * 38} total={[22, 4, 1][i]!} done={seen * [22, 4, 1][i]!} size={25} gap={7} fill={i ? color.muted : color.leaf} />
        </g>
      ))}
    </g>
  )
}

const ROW = 30
function Chances({ time, w, lang }: Part) {
  const picking = time >= at('pick') && time < at('again')
  const step = time < at('again') ? 0 : Math.min(3, 1 + picked.slice(1).filter((moment) => time >= moment + 0.6).length)
  const start = step === 0 ? at('chance') + 0.8 : step === 1 ? at('again') + 0.3 : picked[step - 1]! + 0.6
  const { chances } = steps[step]!
  const chosen = time >= picked[step]!
  // The frame hops over the words before it stops.
  const looking = time >= picked[step]! - 1.4 && !chosen
  const frame = chosen ? 0 : [0, 2, 1, 0, 1, 0, 2][Math.floor((time - picked[step]! + 1.4) * 5) % 7]!
  const all = [...chances, restOf(chances)]
  const tried = Math.floor(clamp((time - at('pick') - 3.4) / 2.6) * tenRolls.length + 0.01)
  const results = counts(tenRolls.slice(0, tried))
  return (
    <g>
      <RowLabel y={403}>{`${sentence(w, step)} ${BLANK}`}</RowLabel>
      {all.map((chance, i) => {
        const y = 430 + i * ROW
        const grown = ease(clamp((time - start - i * 0.12) / 0.5))
        const last = i === REST
        return (
          <g key={i}>
            <text x={176} y={y + 8} fontSize={last ? 21 : 24} fontWeight={650} textAnchor="end" fill={last ? color.inkSoft : color.ink}>{last ? w.others : wordAt(w, step, i)}</text>
            <rect x={192} y={y - 11} width={400} height={22} rx={5} fill={color.track} />
            <rect x={192} y={y - 11} width={(400 * chance * grown) / 100} height={22} rx={5} fill={last ? color.muted : i ? color.crust : color.leaf} />
            <text x={606} y={y + 8} fontSize={24} fontWeight={700} fill={color.ink} opacity={grown}>{percent(chance, lang)}</text>
            {picking && i !== REST && <Tally x={716} y={y - 10} total={results[i]!} done={results[i]!} size={20} gap={5} fill={i ? color.crust : color.leaf} />}
          </g>
        )
      })}
      {(looking || chosen) && <rect x={186} y={415 + frame * ROW} width={490} height={30} rx={8} fill="none" stroke={color.ink} strokeWidth={4} />}
      {picking && <text x={716} y={403} fontSize={24} fontWeight={700} fill={color.ink} opacity={ramp(time, at('pick') + 3.2)}>{w.tries}</text>}
      {time >= at('again') && chosen && <Mark x={700} y={430} ok r={15} opacity={ramp(time, picked[step]!, 0.3)} />}
    </g>
  )
}

const KNOBS = { columns: 13, rows: 5, x: 352, y: 84, step: 46.5 }
/** The inside of the model: a wall full of knobs. Each knob is one number. */
function Machine({ time }: Part) {
  const learning = time >= at('train') && time < at('inside')
  const using = time >= at('inside')
  const round = learning ? clamp((time - at('train') - 1) / 1.9, 0, training.length - 1) : using ? training.length - 1 : 0
  const turn = Math.floor(round) + ease(clamp((round % 1) * 3 - 1.6))
  return (
    <g>
      <PlainWall tint="#c4b6dd" />
      <rect x={318} y={48} width={620} height={306} rx={12} fill="#2b4a4f" />
      <rect x={326} y={56} width={604} height={290} rx={8} fill="#3d6167" />
      {Array.from({ length: KNOBS.columns * KNOBS.rows }, (_, i) => {
        const column = i % KNOBS.columns
        const x = KNOBS.x + column * KNOBS.step
        const y = KNOBS.y + Math.floor(i / KNOBS.columns) * 58.5
        const angle = Math.sin(i * 12.9) * 130 + turn * Math.sin(i * 7.7 + 1) * 48
        const lit = using ? Math.max(0, 1 - Math.abs((((time - at('inside')) * 6) % 17) - column) / 2.2) : 0
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={18} fill="#1f383c" />
            {lit > 0 && <circle r={21} fill="none" stroke={color.cheese} strokeWidth={4} opacity={lit} />}
            <circle r={14} fill="#dbe6e7" />
            <path d="M0-2V-12" stroke={color.sauce} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${angle})`} />
          </g>
        )
      })}
      <Robot x={176} y={362} time={time} size={1.12} mood={0.8} look={time >= at('train') ? 0.9 : 0.3} arms={time < at('train') ? 'wave' : learning && round % 1 > 0.5 && round < 3 ? 'work' : 'point'} />
    </g>
  )
}

function NameBoard({ time, w }: Part) {
  return (
    <g>
      <text x={480} y={436} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('name') + 1.6)}>{w.full}</text>
      <g opacity={ramp(time, at('name') + 4)} className="code" fontSize={26} fontWeight={600} fill={color.inkSoft}>
        {Array.from({ length: 9 }, (_, i) => {
          const x = ((i * 118 - time * 40) % 1062 + 1062) % 1062 - 60
          return <text key={i} x={x} y={500} opacity={clamp(Math.min(x - 20, 860 - x) / 50)}>{(Math.sin(i * 4.7 + 2) * 0.98).toFixed(2)}</text>
        })}
      </g>
    </g>
  )
}

/** The right word gets a better chance after every round. */
function Training({ time, w, lang }: Part) {
  const round = Math.min(training.length - 1, Math.floor(clamp((time - at('train') - 1) / 1.9, 0, 9)))
  return (
    <g>
      <RowLabel y={403}>{`${w.start} ${BLANK}`}</RowLabel>
      <text x={932} y={403} fontSize={25} fontWeight={700} textAnchor="end" fill={color.leaf}>{w.right}: {wordAt(w, 0, 0)}</text>
      {training.map((chance, i) => {
        const x = 40 + i * 226
        const good = i === training.length - 1
        return (
          <g key={i} opacity={ramp(time, at('train') + 1 + i * 1.9, 0.5) * (i === round ? 1 : 0.75)}>
            <rect x={x} y={420} width={202} height={98} rx={9} fill={i === round ? '#fff3cf' : color.track} />
            <text x={x + 14} y={448} fontSize={22} fontWeight={650} fill={color.inkSoft}>{w.round} {i + 1}</text>
            <Mark x={x + 178} y={442} ok={good} r={14} />
            <text x={x + 14} y={486} fontSize={30} fontWeight={750} fill={color.ink}>{percent(chance, lang)}</text>
            <rect x={x + 14} y={496} width={174} height={12} rx={5} fill="#fff" />
            <rect x={x + 14} y={496} width={(174 * chance) / 100} height={12} rx={5} fill={good ? color.leaf : color.sauce} />
          </g>
        )
      })}
    </g>
  )
}

function Inside({ time, w }: Part) {
  const cross = ramp(time, at('inside') + 1.8)
  const sum = ramp(time, at('inside') + 3.8)
  return (
    <g>
      <Node x={186} y={418} width={270} height={56} size={27} text={w.book} fill="#fff" stroke={color.muted} dashed opacity={1 - cross * 0.4} />
      <Mark x={350} y={418} ok={false} r={20} opacity={cross} />
      <Node x={186} y={488} width={270} height={56} size={26} text={`${w.start} ${BLANK}`.length > 20 ? `… ${w.start.split(' ').slice(-3).join(' ')} …` : `${w.start} ${BLANK}`} fill="#fff" stroke={color.ink} opacity={sum} />
      <Arrow from={[334, 488]} to={[400, 488]} grow={ramp(time, at('inside') + 4.2)} width={6} />
      <Node x={510} y={488} width={204} height={56} size={27} text={w.numbers} fill={color.cheese} opacity={ramp(time, at('inside') + 4.5)} />
      <Arrow from={[624, 488]} to={[690, 488]} grow={ramp(time, at('inside') + 5)} width={6} />
      <Node x={794} y={488} width={192} height={56} size={29} text={wordAt(w, 0, 0)} fill={color.leaf} ink="#fff" opacity={ramp(time, at('inside') + 5.3)} />
      <Mark x={920} y={488} ok r={20} opacity={ramp(time, at('inside') + 5.6)} />
    </g>
  )
}

function Likely({ time, w, lang }: Part) {
  return (
    <g>
      {['Margherita', 'Diavola', 'Funghi'].map((name, i) => {
        const y = 412 + i * 44
        const grown = ramp(time, at('likely') + 0.8 + i * 0.3)
        const ada = i === 2
        return (
          <g key={name}>
            <text x={28} y={y + 9} fontSize={26} fontWeight={650} fill={color.ink}>{name}</text>
            <rect x={190} y={y - 15} width={420} height={30} rx={6} fill={color.track} />
            <rect x={190} y={y - 15} width={(420 * favorites[i]! * grown) / 100} height={30} rx={6} fill={ada ? color.leaf : i ? color.crust : color.sauce} />
            <text x={624} y={y + 9} fontSize={26} fontWeight={700} fill={color.ink} opacity={grown}>{percent(favorites[i]!, lang)}</text>
          </g>
        )
      })}
      <Node x={800} y={412} width={150} height={40} size={25} text={w.likely} fill={color.sauce} ink="#fff" opacity={ramp(time, at('likely') + 2.6)} />
      <Mark x={908} y={412} ok={false} opacity={ramp(time, at('likely') + 5.2)} />
      <Node x={800} y={500} width={150} height={40} size={25} text={w.truth} fill={color.leaf} ink="#fff" opacity={ramp(time, at('likely') + 5.4)} />
      <Mark x={908} y={500} ok opacity={ramp(time, at('likely') + 5.6)} />
    </g>
  )
}

function Taste({ time }: Part) {
  const bite = ramp(time, at('taste') + 1.2)
  const flip = (time * 0.7) % 1
  return (
    <g>
      <Room
        time={time}
        back={
          <>
            <Cook x={404} time={time} pose="holding" look={0} mood={bite} />
            <Robot x={600} y={314} time={time} mood={0.2} look={0} arms="hold" />
          </>
        }
        front={
          <>
            <Pizza x={404} y={COUNTER_Y - 14} size={46} order={0} baked={1} steam={time} />
            <g transform="translate(600 232)">
              <path d="M-46-24Q-22-32 0-22Q22-32 46-24V20Q22 12 0 22Q-22 12-46 20Z" fill="#fffdf6" stroke={color.sauce} strokeWidth={5} strokeLinejoin="round" />
              <path d="M0-22V22M-37-12H-10M-37-2H-14M-37 8H-12M10-12H37M10-2H33M10 8H36" stroke={color.inkSoft} strokeWidth={3} />
              <path d={`M0-22Q${mix(24, -24, flip)} ${-36 - Math.sin(flip * Math.PI) * 14} ${mix(44, -44, flip)} -24V18Q${mix(22, -22, flip)} 8 0 22Z`} fill="#fff" stroke="#cdbf98" strokeWidth={1.5} opacity={Math.sin(flip * Math.PI)} />
            </g>
            {[0, 1, 2].map((i) => (
              <path key={i} d="M0 6C-14-4-9-15 0-8C9-15 14-4 0 6Z" fill={color.sauce} opacity={bite * Math.sin(((time * 0.6 + i / 3) % 1) * Math.PI)} transform={`translate(${334 + i * 8 + Math.sin(time * 2 + i) * 6} ${150 - ((time * 0.6 + i / 3) % 1) * 70})`} />
            ))}
          </>
        }
      />
    </g>
  )
}

function TasteBoard({ time, w }: Part) {
  return (
    <g>
      {[[w.cook, w.tasted], [w.robot, w.read]].map(([who, what], i) => {
        const y = 420 + i * 66
        return (
          <g key={i} opacity={ramp(time, at('taste') + 0.4 + i * 3)}>
            <RowLabel x={40} y={y + 9}>{who}</RowLabel>
            <Arrow from={[180, y]} to={[246, y]} stroke={color.muted} width={5} />
            <Node x={i ? 420 : 520} y={y} width={i ? 300 : 500} height={52} size={26} text={what!} fill={i ? '#fff3cf' : '#dff1e7'} />
          </g>
        )
      })}
    </g>
  )
}

/** Chances, pick, longer text, and round again. */
function Loop({ time, w }: Part) {
  const step = Math.floor(((time - at('recap')) / 1.1) * 3) % 3
  const boxes = [w.chances, w.pick, w.longer]
  return (
    <g>
      {boxes.map((text, i) => (
        <g key={i}>
          <Node x={170 + i * 310} y={428} width={250} height={64} size={28} text={text} fill={i === step ? color.cheese : color.track} />
          {i < 2 && <Arrow from={[304 + i * 310, 428]} to={[348 + i * 310, 428]} width={6} />}
        </g>
      ))}
      <path d="M790 466V502H170V478" stroke={color.leaf} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" fill="none" strokeDasharray="14 10" strokeDashoffset={-time * 40} />
      <path d="M158 484L170 470L182 484" stroke={color.leaf} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" fill="none" />
    </g>
  )
}
