import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, follow, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Binder, Scissors } from '../../../shop/Library'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { NotePaper, Robot } from '../../../shop/Robot'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { binder, question, retrieve, score } from './binder'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const LEO = 0
const [LEO_X, ROBOT_X, BINDER_X] = [88, 372, 806] as const
const found = retrieve(binder, question, 2)
const [best, second] = [found[0]!, found[1]!]

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      <PlainWall tint="#cfdcb4" />
      {time < at('find') ? <OldNews {...part} />
        : time < at('pieces') ? <Shop {...part} />
        : time < at('prompt') ? <Cutting {...part} />
        : time < at('wrong') ? <Delivery {...part} />
        : time < at('recap') ? <Checking {...part} />
        : <Shop {...part} />}
      <Plate x={590} y={44} size={34} text="RAG" opacity={show('name', 'pieces') + show('recap')} />
      <Board>
        {time < at('find') ? <Years {...part} />
          : time < at('answer') ? <Search {...part} />
          : time < at('name') ? <FromPages {...part} />
          : time < at('pieces') ? <TwoSteps {...part} />
          : time < at('prompt') ? <TwoSearches {...part} />
          : time < at('wrong') ? <FromPages {...part} />
          : time < at('source') ? <WrongPage {...part} />
          : time < at('recap') ? <Source {...part} />
          : <TwoSteps {...part} />}
      </Board>
      <Cut time={time} at={[at('find'), at('name'), at('pieces'), at('prompt'), at('wrong'), at('source'), at('recap')]} />
    </>
  )
}

/** What the robot remembers, next to what is true today. */
function OldNews({ time, w }: Part) {
  const start = at('stale')
  const memory = ramp(time, start + 0.6)
  const today = ramp(time, start + 3.2)
  return (
    <g>
      <Bench x={520} width={400} />
      <Pizza x={720} y={COUNTER_Y - 12} size={58} order={1} baked={1} steam={time} />
      <Plate x={720} y={318} size={26} text="Pesto" fill="#fffdf6" ink={color.ink} />
      <Person x={LEO_X} y={364} look={LEO} time={time} mood={time < start + 5.6 ? 0 : 0.5} arms={time < 3 ? 'wave' : 'down'} />
      <Robot x={ROBOT_X} y={364} time={time} look={-0.7} mood={0.9} arms={time > start + 5 ? 'wave' : 'down'} />
      {[0, 1, 2].map((i) => <circle key={i} cx={ROBOT_X + 56 + i * 22} cy={176 - i * 17} r={5 + i * 3} fill="#fff" opacity={memory} />)}
      <ellipse cx={556} cy={108} rx={104} ry={96 + Math.sin(time * 2) * 2} fill="#fff" opacity={memory} />
      <NotePaper x={556} y={50} width={146} height={118} size={23} tone={color.muted} text={`${w.last}\nPesto:\n${w.none}`} lines={1} opacity={memory} />
      <g opacity={today}>
        <path d="M806 34V66" stroke={color.woodDark} strokeWidth={5} />
        <circle cx={806} cy={34} r={8} fill={color.ink} />
        <NotePaper x={806} y={66} width={184} height={138} size={27} text={`${w.today}\nPesto:\n${w.walnuts}`} lines={1} turn={Math.sin(time * 1.6) * 2} />
      </g>
      <Mark x={556} y={196} ok={false} r={22} opacity={ramp(time, start + 5.4)} />
      <Mark x={894} y={72} ok r={22} opacity={ramp(time, start + 4)} />
      <Bubble x={LEO_X} y={184} shift={14} text={w.ask} opacity={during(script, time, 'open', 'find')} />
      <Bubble x={ROBOT_X} y={128} shift={-24} text={w.no} opacity={ramp(time, start + 5)} />
    </g>
  )
}

/** The helper goes to the binder, takes two pages and puts them on the counter. */
function Shop({ time, w }: Part) {
  const recap = time >= at('recap')
  const named = time >= at('name') && !recap
  const [go, back] = recap ? [at('recap') + 0.3, at('recap') + 2.2] : named ? [at('name') + 1.6, at('name') + 4.2] : [at('find') + 1, at('put') + 1.4]
  const drop = back + 1.6
  const x = follow([[go, 590], [go + 1.1, 664], [back, 664], [drop - 0.2, 584]], time, ease)
  const walking = (time > go && time < go + 1.1) || (time > back && time < drop - 0.2)
  const landed = ramp(time, drop, 0.5)
  const reading = time > drop + 0.6
  const speaks = recap ? ramp(time, at('recap') + 4.8) : named ? ramp(time, at('name') + 6.8) : ramp(time, at('answer') + 2.6)
  const carrying = time > back - 0.7 && landed < 1
  return (
    <g>
      <Robot x={ROBOT_X} y={314} time={time} look={speaks > 0.5 ? -0.8 : reading ? 0.3 : 0.7} mood={0.8} arms={reading && speaks < 0.5 ? 'work' : 'down'} />
      <Bench x={204} width={330} />
      <NotePaper x={252} y={COUNTER_Y - 72} width={78} height={64} size={34} text="?" tone={color.cheese} />
      {found.map((page, i) => (
        <NotePaper key={page.number} x={mix(x - 26, 432 + i * 62, landed)} y={mix(262, COUNTER_Y - 74, landed) - Math.sin(landed * Math.PI) * 40} width={58} height={66} size={22}
          text={fill(w.short, { n: page.number })} lines={1} tone={i ? color.leaf : color.sauce} glow={i === 0 ? speaks * 0.9 : 0} opacity={landed > 0 ? 1 : 0} />
      ))}
      <Binder x={BINDER_X} time={time} flipping={time > go + 1 && time < back - 0.7} />
      <Person x={x} y={364} look={WAITER} time={time} facing={time > back ? -1 : 1} walking={walking} mood={0.7} arms={carrying ? 'hold' : time > go + 1 && time < back - 0.7 ? 'point' : 'down'} />
      {carrying && landed === 0 && <NotePaper x={x} y={262} width={54} height={60} size={20} text="" lines={3} tone={color.sauce} />}
      <Person x={LEO_X} y={364} look={LEO} time={time} mood={speaks > 0.5 ? 0.9 : 0} arms={speaks > 0.8 ? 'wave' : 'down'} />
      <Bubble x={LEO_X} y={184} shift={14} text={w.ask} opacity={time < at('answer') ? during(script, time, 'find', 'answer') : 0} />
      <Bubble x={LEO_X} y={184} shift={24} text={w.thanks} opacity={recap ? ramp(time, at('recap') + 5.6) : 0} />
      <g opacity={speaks} transform={`translate(0 ${(1 - speaks) * 8})`}>
        <path d="M318 150L292 122L268 132Z" fill="#fff" />
        <rect x={62} y={24} width={234} height={92} rx={12} fill="#fff" />
        <path d="M296 104L318 150L262 112Z" fill="#fff" />
        <text x={179} y={60} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.yes}</text>
        <Node x={179} y={88} width={130} height={36} size={23} text={fill(w.page, { n: best.number })} fill={color.cheese} />
      </g>
    </g>
  )
}

/** One long document becomes four pieces. */
function Cutting({ time, w }: Part) {
  const start = at('pieces')
  const cuts = [1, 2, 3].map((i) => ramp(time, start + 0.4 + i * 1, 0.5))
  const gap = cuts.reduce((sum, cut) => sum + cut, 0)
  const active = clamp(Math.floor(time - start - 0.8), 0, 2)
  const cutting = time > start + 0.8 && time < start + 3.9
  const chosen = ramp(time, start + 5.4)
  const left = (i: number) => 250 + i * 116 + [0, 1, 2, 3].slice(1, i + 1).reduce((sum, k) => sum + cuts[k - 1]! * 30, 0) - gap * 15
  return (
    <g>
      <Person x={96} y={364} look={WAITER} time={time} mood={0.8} arms="point" />
      {[0, 1, 2, 3].map((i) => {
        const picked = i === 1 || i === 2
        return (
          <g key={i} transform={`translate(${left(i)} ${(picked ? -14 * chosen : 10 * chosen) + Math.sin(time * 2 + i) * 2 * Math.min(1, gap)})`} opacity={picked ? 1 : 1 - chosen * 0.45}>
            {picked && chosen > 0 && <rect x={-7} y={83} width={130} height={204} rx={8} fill={color.cheese} opacity={chosen} />}
            <rect x={3} y={94} width={116} height={190} fill="#0d231e" opacity={0.18} />
            <rect y={90} width={116} height={190} fill="#fffdf6" />
            <rect y={90} width={116} height={11} fill={color.sauce} />
            <text x={58} y={134} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{[w.hours, w.recipe, w.allergy, w.courier][i]}</text>
            {Array.from({ length: 7 }, (_, row) => <path key={row} d={`M14 ${158 + row * 17}H${row % 3 === 2 ? 74 : 102}`} stroke={picked && chosen > 0.5 && row % 3 === 0 ? color.leaf : '#c9d7d2'} strokeWidth={6} strokeLinecap="round" />)}
          </g>
        )
      })}
      {cutting && <Scissors x={left(active) + 131} y={mix(300, 120, ((time - start - 0.8) % 1))} time={time} turn={-90} />}
      <Robot x={866} y={364} time={time} look={-0.8} mood={0.6} />
    </g>
  )
}

/** The pieces and the question fly to the robot together. */
function Delivery({ time, w }: Part) {
  const start = at('prompt')
  const papers = [
    { text: '?', tone: color.cheese, from: [136, 110] },
    { text: fill(w.page, { n: best.number }), tone: color.sauce, from: [270, 70] },
    { text: fill(w.page, { n: second.number }), tone: color.leaf, from: [404, 110] },
  ] as const
  const arrived = ramp(time, start + 3.4)
  return (
    <g>
      {papers.map((paper, i) => {
        const go = ease(clamp((time - start - 1 - i * 0.7) / 1.3))
        return (
          <NotePaper key={i} x={mix(paper.from[0], 640, go)} y={mix(paper.from[1] + Math.sin(time * 2 + i) * 5, 216, go) - Math.sin(go * Math.PI) * 50} width={mix(116, 70, go)} height={mix(110, 60, go)} size={go > 0.6 ? 20 : 24}
            text={go > 0.6 && i ? '' : paper.text} lines={i ? 3 : 0} tone={paper.tone} opacity={1 - ramp(go, 0.85, 0.15)} />
        )
      })}
      <Robot x={690} y={364} size={1.3} time={time} look={arrived > 0.5 ? 0 : -0.8} mood={0.8} arms={arrived > 0.5 ? 'work' : 'hold'} />
      <Person x={96} y={364} look={LEO} time={time} mood={0.5} arms="point" />
      <NotePaper x={556} y={214 - ramp(time, start + 4.4, 1) * 44} width={124} height={92} size={24} text={w.answer} lines={3} opacity={ramp(time, start + 4.4)} />
      <Plate x={852} y={84} size={25} text={w.model} fill={color.counter} />
      <g transform="translate(852 160)">
        <rect x={-34} y={-8} width={68} height={56} rx={9} fill="#f2b632" />
        <path d="M-20-8V-22Q-20-42 0-42T20-22V-8" stroke="#8aa0a4" strokeWidth={9} fill="none" />
        <circle cy={16} r={7} fill={color.ink} />
        <path d="M0 16V32" stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
      </g>
    </g>
  )
}

/** First the wrong page, then a source that Leo can check. */
function Checking({ time, w }: Part) {
  const good = time >= at('source')
  const start = good ? at('source') : at('wrong')
  const said = ramp(time, start + (good ? 0.6 : 2.6))
  const reads = ramp(time, start + 3)
  return (
    <g>
      <Robot x={ROBOT_X + 30} y={314} time={time} look={-0.6} mood={0.9} arms={said > 0.5 && !good ? 'wave' : 'down'} />
      <Bench x={234} width={386} />
      {!good && (
        <g>
          <NotePaper x={mix(690, 540, ramp(time, start + 0.6, 1.4))} y={mix(230, 178, ramp(time, start + 0.6, 1.4))} width={128} height={78} size={21} tone={color.muted} text={`${w.last}\n${w.none}`} />
          <Mark x={606} y={178} ok={false} r={20} opacity={ramp(time, start + 4.6)} />
        </g>
      )}
      {good && <NotePaper x={mix(540, LEO_X + 6, reads)} y={mix(170, 262, reads)} width={104} height={86} size={22} text={`${fill(w.short, { n: best.number })}\n${w.walnuts}`} opacity={1} glow={reads * 0.8} />}
      <Person x={LEO_X} y={364} look={LEO} time={time} mood={good ? 0.9 : ramp(time, start + 4.6) > 0.5 ? -0.8 : 0} arms={good && reads > 0.5 ? 'hold' : 'down'} />
      {good && reads > 0.5 && <NotePaper x={LEO_X + 6} y={262} width={104} height={86} size={22} text={`${fill(w.short, { n: best.number })}\n${w.walnuts}`} />}
      <Person x={good ? 654 : mix(690, 660, ramp(time, start + 0.4))} y={364} look={WAITER} time={time} facing={-1} mood={good ? 0.8 : 0.3} arms={good ? 'down' : 'point'} />
      <Binder x={824} y={362} time={time} />
      <Bubble x={ROBOT_X + 30} y={78} shift={0} text={good ? `${w.yes} ${fill(w.page, { n: best.number })}` : w.no} opacity={said} />
      <Bubble x={LEO_X} y={184} shift={14} text={good ? w.sourceShort : w.ask} opacity={good ? ramp(time, start + 4.2) : 1 - ramp(time, start + 2.2)} />
    </g>
  )
}

function Years({ time, w }: Part) {
  const stale = at('stale')
  const stops = [
    { x: 190, label: w.last, text: w.learned, fill: color.muted, ink: color.ink, when: stale + 0.6 },
    { x: 500, label: '', text: w.newRecipe, fill: color.leaf, ink: '#fff', when: stale + 3.2 },
    { x: 790, label: w.today, text: w.question, fill: color.cheese, ink: color.ink, when: 1.4 },
  ]
  return (
    <g>
      <Arrow from={[60, 486]} to={[900, 486]} width={6} />
      {stops.map((stop) => {
        const shown = ramp(time, stop.when)
        return (
          <g key={stop.x} opacity={shown}>
            <Node x={stop.x} y={426} width={236} height={58} size={27} text={stop.text} fill={stop.fill} ink={stop.ink} />
            <path d={`M${stop.x} 456V474`} stroke={color.ink} strokeWidth={4} />
            <circle cx={stop.x} cy={486} r={11 + (stop.x === 790 ? Math.sin(time * 5) * 2 : 0)} fill={color.ink} />
            <text x={stop.x} y={527} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{stop.label}</text>
          </g>
        )
      })}
    </g>
  )
}

/** The binder as a computer sees it: how many words does each page share with the question? */
function Search({ time, w }: Part) {
  const start = at('find') + 2.4
  const put = time >= at('put')
  return (
    <g>
      <RowLabel y={522}>{w.match}</RowLabel>
      {binder.map((page, i) => {
        const x = 262 + i * 146
        const counted = ramp(time, start + i * 0.6, 0.4)
        const chosen = found.includes(page)
        const lift = chosen ? ramp(time, at('put') + 0.3 + found.indexOf(page) * 0.4) : 0
        return (
          <g key={page.number} opacity={put && !chosen ? 1 - ramp(time, at('put') + 0.3) * 0.55 : 1}>
            {lift > 0 && <rect x={x - 68} y={378} width={136} height={158} rx={9} fill={color.cheese} opacity={lift} />}
            <Node x={x} y={431} width={124} height={86} size={24} text="" fill="#fff" stroke={color.ink} />
            <text x={x} y={424} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.sauce}>{fill(w.short, { n: page.number })}</text>
            <text x={x} y={456} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{w[page.about]}</text>
            <text x={x} y={523} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={counted}>{score(page, question)}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Question and pages go in, an answer with its page comes out. */
function FromPages({ time, w }: Part) {
  const prompt = time >= at('prompt')
  const start = prompt ? at('prompt') : at('answer')
  const parts = [
    { text: w.question, tone: color.cheese },
    { text: fill(w.page, { n: best.number }), tone: '#ffd9cf' },
    { text: fill(w.page, { n: second.number }), tone: '#d3ecdd' },
  ]
  return (
    <g>
      {parts.map((part, i) => <Node key={i} x={136} y={402 + i * 50} width={196} height={43} size={25} text={part.text} fill={part.tone} opacity={ramp(time, start + 0.4 + i * 0.5)} />)}
      <Arrow from={[250, 452]} to={[344, 452]} grow={ramp(time, start + 2)} width={6} />
      <Node x={460} y={452} width={200} height={84} size={32} text={w.model} fill={color.counter} ink="#fff" />
      <Arrow from={[574, 452]} to={[660, 452]} grow={ramp(time, start + 3)} width={6} />
      {prompt
        ? <Node x={792} y={452} width={226} height={84} size={30} text={w.answer} fill="#fff" stroke={color.ink} opacity={ramp(time, start + 3.4)} />
        : (
          <g opacity={ramp(time, start + 3.2)}>
            <rect x={674} y={396} width={252} height={112} rx={9} fill="#fff" stroke={color.ink} strokeWidth={3} />
            <text x={800} y={437} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.yes}</text>
            <Node x={800} y={478} width={160} height={40} size={24} text={fill(w.page, { n: best.number })} fill={color.cheese} />
          </g>
        )}
      {prompt && <text x={460} y={526} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 4.4)}>{w.same}</text>}
    </g>
  )
}

function TwoSteps({ time, w }: Part) {
  const recap = time >= at('recap')
  const start = recap ? at('recap') : at('name')
  const steps = recap
    ? [[w.look, '1', color.cheese], [w.answer, '2', color.leaf], [w.source, '3', color.sauce]]
    : [[w.find, 'retrieval', color.cheese], [w.write, 'generation', color.leaf]]
  const gap = recap ? 306 : 400
  const first = 480 - (gap * (steps.length - 1)) / 2
  return (
    <g>
      {steps.map(([text, under, tone], i) => {
        const when = recap ? start + 1.2 + i * 1.5 : start + (i ? 5.8 : 1.4)
        return (
          <g key={i}>
            <g opacity={ramp(time, when)}>
              <Node x={first + i * gap} y={436} width={recap ? 216 : 260} height={78} size={34} text={text!} fill={tone} ink={i ? '#fff' : color.ink} />
              <text x={first + i * gap} y={515} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.ink}>{under}</text>
            </g>
            {i < steps.length - 1 && <Arrow from={[first + i * gap + (recap ? 116 : 142), 436]} to={[first + (i + 1) * gap - (recap ? 120 : 146), 436]} grow={ramp(time, when + 0.7)} width={6} />}
          </g>
        )
      })}
    </g>
  )
}

/** The same pieces can be found by their words or by their place on a map. */
function TwoSearches({ time, w }: Part) {
  const start = at('pieces')
  const tones = ['#c9d7d2', color.cheese, color.cheese, '#c9d7d2']
  return (
    <g>
      <RowLabel x={52} y={416}>{w.pieces}</RowLabel>
      {tones.map((tone, i) => <rect key={i} x={52 + i * 52} y={440} width={42} height={58} rx={5} fill={ramp(time, start + 5.4) > 0.5 ? tone : '#c9d7d2'} opacity={ramp(time, start + 0.6 + i * 0.8)} />)}
      <Arrow from={[284, 456]} to={[356, 424]} grow={ramp(time, start + 4)} width={5} />
      <Arrow from={[284, 484]} to={[356, 502]} grow={ramp(time, start + 5.4)} width={5} />
      <g opacity={ramp(time, start + 4.2)}>
        <circle cx={398} cy={416} r={16} stroke={color.ink} strokeWidth={6} fill="#fff" />
        <path d="M410 428L424 442" stroke={color.ink} strokeWidth={8} strokeLinecap="round" />
        <Node x={620} y={420} width={330} height={56} size={28} text={w.search} />
      </g>
      <g opacity={ramp(time, start + 5.6)}>
        <path d="M382 474V520H430" stroke={color.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={404} cy={496} r={6} fill={color.sauce} />
        <circle cx={418} cy={486} r={6} fill={color.sauce} />
        <Node x={620} y={498} width={330} height={56} size={28} text="embedding" />
      </g>
    </g>
  )
}

function WrongPage({ time, w }: Part) {
  const start = at('wrong')
  return (
    <g>
      <Node x={176} y={452} width={256} height={78} size={29} text={w.wrong} fill="#ffd9cf" stroke={color.sauce} opacity={ramp(time, start + 0.8)} />
      <Arrow from={[316, 452]} to={[392, 452]} grow={ramp(time, start + 2)} width={6} />
      <Node x={490} y={452} width={180} height={78} size={30} text={w.model} fill={color.counter} ink="#fff" />
      <Arrow from={[592, 452]} to={[660, 452]} grow={ramp(time, start + 3)} width={6} />
      <Node x={792} y={452} width={246} height={78} size={29} text={w.wrongAnswer} fill="#ffd9cf" stroke={color.sauce} opacity={ramp(time, start + 3.6)} />
      <Mark x={296} y={412} ok={false} r={18} opacity={ramp(time, start + 1.4)} />
      <Mark x={908} y={412} ok={false} r={18} opacity={ramp(time, start + 4.4)} />
    </g>
  )
}

function Source({ time, w }: Part) {
  const start = at('source')
  return (
    <g>
      <Node x={200} y={452} width={280} height={82} size={28} text={w.yes} fill="#fff" stroke={color.ink} opacity={ramp(time, start + 0.6)} />
      <path d="M346 452H424" stroke={color.ink} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" opacity={ramp(time, start + 1.6)} />
      <g opacity={ramp(time, start + 1.6)}>
        <text x={540} y={404} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.source}</text>
        <Node x={540} y={452} width={210} height={70} size={31} text={fill(w.page, { n: best.number })} fill={color.cheese} />
      </g>
      <Arrow from={[656, 452]} to={[744, 452]} grow={ramp(time, start + 3.4)} width={6} />
      <Mark x={810} y={452} ok r={36} opacity={ramp(time, start + 4.4)} />
    </g>
  )
}
