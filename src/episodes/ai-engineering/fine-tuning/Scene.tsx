import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Slip } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { NotePaper, Robot } from '../../../shop/Robot'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import { Dials, ExampleCard } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { EXAMPLES, numbers, scores, seen, TESTS } from './practice'
import { script } from './script'
import { words } from './words'

const { at } = script
type W = (typeof words)[Lang]
interface Part { time: number; w: W; lang: Lang }
const oneLine = (text: string) => text.replaceAll('\n', ' ')

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const scenes = [
    ['open', Stiff, TwoVoices], ['note', LongNote, Notes], ['practice', Practice, Count], ['after', ByItself, NoNote], ['name', School, Recipe],
    ['computer', Inside, Tiny], ['facts', MenuToday, Which], ['compare', Three, Table], ['bad', Rude, RudeChain], ['worse', Trade, Scores], ['recap', Happy, Chain],
  ] as const
  const [, Shop, Chart] = scenes.findLast(([id]) => time >= at(id)) ?? scenes[0]
  return (
    <>
      <PlainWall tint="#c3dbe8" />
      <Shop {...part} />
      <Plate x={480} y={40} size={33} text="Fine-tuning" opacity={show('name', 'computer') + show('recap')} />
      <Board><Chart {...part} /></Board>
      <Cut time={time} at={scenes.slice(1).map(([id]) => at(id))} />
    </>
  )
}

function Stiff({ time, w }: Part) {
  const t = time - at('open')
  return (
    <g>
      <Person x={104} y={364} look={3} time={time} mood={t > 1.6 ? -0.3 : 0.6} />
      <Robot x={330} y={364} time={time} look={-0.6} mood={0} arms="hold" holding={<g transform="translate(0 4)"><Pizza x={0} y={0} size={34} order={0} baked={1} steam={time} /></g>} />
      <Person x={620} y={364} look={OWNER} time={time} facing={t > 4 ? 1 : -1} mood={t > 4 ? 1 : -0.3} arms={t > 4 ? 'wave' : 'down'} />
      <OvenAt x={846} scale={0.8} time={time} />
      <Bubble x={330} y={134} shift={10} text={w.stiff} opacity={ramp(t, 1, 0.4) * during(script, time, 'open', 'note')} />
      <Bubble x={620} y={174} shift={0} text={w.ours} opacity={ramp(t, 4, 0.4) * during(script, time, 'open', 'note')} />
    </g>
  )
}

function TwoVoices({ time, w }: Part) {
  const t = time - at('open')
  return (
    <g>
      {[w.stiff, w.ours].map((text, i) => (
        <g key={i} opacity={ramp(t, i ? 4.2 : 1.2)}>
          <RowLabel y={431 + i * 66}>{i ? w.shop : w.robot}</RowLabel>
          <Node x={544} y={422 + i * 66} width={620} height={52} size={25} text={oneLine(text)} fill={i ? '#dff1e7' : color.track} />
          <Mark x={904} y={422 + i * 66} ok={i === 1} r={20} opacity={ramp(t, i ? 4.8 : 2.4)} />
        </g>
      ))}
    </g>
  )
}

const VISITS = [0.3, 2.6, 4.9]

/** The note with the style gets longer with every guest. */
function LongNote({ time, w }: Part) {
  const t = time - at('note')
  const length = VISITS.reduce((sum, start) => sum + ramp(t, start + 0.4, 0.9), 0)
  const height = 74 + length * 66
  const guest = Math.max(0, VISITS.findLastIndex((start) => t >= start))
  const walk = ramp(t, VISITS[guest]!, 0.8)
  return (
    <g>
      <Bench x={730} width={200} />
      <Pizza x={830} y={246} size={48} order={guest} baked={1} steam={time} />
      <Robot x={640} y={364} time={time} look={-0.7} mood={length > 2.2 ? -0.5 : 0.4} arms="point" />
      <g transform={`translate(452 42) rotate(${Math.sin(time * 2) * 1.2})`}>
        <rect x={-91} y={6} width={192} height={height} rx={5} fill="#0d231e" opacity={0.16} />
        <rect x={-96} width={192} height={height} rx={5} fill="#fffdf6" />
        <rect x={-96} width={192} height={12} rx={5} fill={color.leaf} />
        <text y={45} fontSize={25} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.note}</text>
        {Array.from({ length: Math.floor((height - 66) / 18) }, (_, i) => <path key={i} d={`M-78 ${66 + i * 18}H${i % 4 === 3 ? 20 : 78}`} stroke="#b9cbc5" strokeWidth={6} strokeLinecap="round" />)}
      </g>
      <Person x={mix(-60, 150, walk)} y={364} look={[1, 2, 6][guest]!} time={time} walking={walk > 0 && walk < 1} mood={0.5} />
      <Bubble x={150} y={176} shift={14} text={w.again} opacity={walk >= 1 ? ramp(t, VISITS[guest]! + 0.8, 0.3) * during(script, time, 'note', 'practice') : 0} />
    </g>
  )
}

function Notes({ time, w }: Part) {
  const t = time - at('note')
  return (
    <g>
      {VISITS.map((start, i) => {
        const y = 386 + i * 48
        const width = (190 + i * 190) * ramp(t, start + 0.4, 0.9)
        return (
          <g key={i} opacity={ramp(t, start, 0.3)}>
            <text x={34} y={y + 29} fontSize={26} fontWeight={750} fill={color.ink}>{i + 1}</text>
            <rect x={70} y={y} width={width} height={40} rx={6} fill={color.cheese} />
            {width > 90 && <text x={70 + width / 2} y={y + 28} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.noteWord}</text>}
            <Node x={70 + width + 78} y={y + 20} width={140} height={40} size={23} text={w.question} fill={color.counter} ink="#fff" />
          </g>
        )
      })}
    </g>
  )
}

const part = (time: number) => clamp((time - at('practice') - 0.6) / 5)

/** Two hundred cards go through its hands. */
function Practice({ time, w }: Part) {
  const p = part(time)
  const n = seen(p)
  const left = Math.ceil((1 - p) * 12)
  const done = Math.floor(p * 12)
  const working = p > 0 && p < 1
  return (
    <g>
      <Bench x={60} width={840} />
      {Array.from({ length: left }, (_, i) => <ExampleCard key={i} x={176 + Math.sin(i * 2.3) * 5} y={222 - i * 12} turn={Math.sin(i * 1.7) * 4} />)}
      {Array.from({ length: done }, (_, i) => <ExampleCard key={i} x={784 + Math.sin(i * 2.9) * 5} y={222 - i * 12} turn={Math.sin(i * 2.1) * 4} />)}
      <Robot x={480} y={318} time={time} arms="work" mood={0.5 + p * 0.5} look={working ? Math.sin(time * 5) * 0.8 : 0} />
      {working && [0, 0.34, 0.67].map((shift) => {
        const q = (time * 0.8 + shift) % 1
        return <ExampleCard key={shift} x={mix(190, 770, q)} y={218 - Math.sin(q * Math.PI) * 8} turn={mix(-14, 14, q)} size={0.9} opacity={Math.abs(q - 0.5) < 0.09 ? 0 : 1} />
      })}
      <Plate x={480} y={316} size={27} text={`${w.examples}: ${n}`} fill={color.ink} />
    </g>
  )
}

function Count({ time, w }: Part) {
  const p = part(time)
  return (
    <g>
      <text x={40} y={424} fontSize={30} fontWeight={700} fill={color.ink}>{w.practice}</text>
      <text x={920} y={424} fontSize={34} fontWeight={750} textAnchor="end" fill={color.ink}>{fill(w.of, { n: seen(p), all: EXAMPLES })}</text>
      <rect x={40} y={448} width={880} height={46} rx={8} fill={color.track} />
      <rect x={40} y={448} width={880 * p} height={46} rx={8} fill={color.leaf} />
      <Mark x={894} y={471} ok r={17} opacity={ramp(time, at('practice') + 5.7)} />
    </g>
  )
}

function ByItself({ time, w }: Part) {
  const t = time - at('after')
  const fall = ramp(t, 0.8, 1.2)
  return (
    <g>
      <Bench x={600} width={330} />
      <Pizza x={700} y={246} size={46} order={1} baked={1} steam={time} />
      <Pizza x={822} y={246} size={46} order={2} baked={1} steam={time + 1} />
      <path d="M494 290H574L564 364H504Z" fill="#8aa0a4" stroke="#5d7378" strokeWidth={4} />
      <NotePaper x={mix(470, 534, fall)} y={mix(90, 236, fall) - Math.sin(fall * Math.PI) * 30} text={w.note} width={128} height={mix(120, 62, fall)} size={23} tone={color.leaf} lines={fall > 0.6 ? 1 : 4} turn={fall * 20} />
      <path d="M498 304H570L564 364H504Z" fill="#8aa0a4" />
      <path d="M516 312L520 354M534 312V354M552 312L548 354" stroke="#5d7378" strokeWidth={4} strokeLinecap="round" />
      <Robot x={350} y={364} time={time} look={-0.7} mood={1} arms={t > 2 ? 'wave' : 'down'} />
      <Person x={124} y={364} look={3} time={time} mood={t > 2.4 ? 1 : 0.4} arms={t > 2.8 ? 'wave' : 'down'} />
      <Bubble x={350} y={134} shift={-20} text={w.ours} opacity={ramp(t, 2, 0.4) * during(script, time, 'after', 'name')} />
    </g>
  )
}

function NoNote({ time, w }: Part) {
  const t = time - at('after')
  return (
    <g>
      <g opacity={ramp(t, 0.6)}>
        <Node x={124} y={420} width={170} height={48} size={25} text={w.noteWord} fill="#fff" dashed stroke={color.muted} ink={color.inkSoft} />
        <path d="M54 442L194 398" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" />
      </g>
      <Node x={124} y={484} width={170} height={52} size={27} text={w.ask} fill={color.counter} ink="#fff" />
      <Arrow from={[218, 484]} to={[296, 466]} grow={ramp(t, 1)} width={6} />
      <Node x={400} y={452} width={186} height={76} size={29} text={w.model} fill={color.cheese} />
      <Arrow from={[502, 452]} to={[576, 452]} grow={ramp(t, 1.7)} width={6} />
      <Node x={752} y={452} width={336} height={76} size={22} text={oneLine(w.ours)} fill={color.leaf} ink="#fff" opacity={ramp(t, 2.2)} />
    </g>
  )
}

/** The owner shows examples on a board. */
function School({ time }: Part) {
  const t = time - at('name')
  return (
    <g>
      <rect x={308} y={82} width={344} height={208} rx={8} fill={color.woodDark} />
      <rect x={320} y={94} width={320} height={184} rx={4} fill="#20463b" />
      {[0, 1, 2, 3, 4, 5].map((i) => <ExampleCard key={i} x={378 + (i % 3) * 102} y={142 + Math.floor(i / 3) * 88 } turn={Math.sin(time * 1.6 + i) * 3} opacity={ramp(t, 0.6 + i * 0.5, 0.4)} tone={i % 2 ? '#4b6cb0' : color.leaf} />)}
      <path d="M340 290L322 364M620 290L638 364" stroke={color.woodDark} strokeWidth={9} strokeLinecap="round" />
      <Person x={758} y={364} look={OWNER} time={time} facing={-1} mood={0.9} arms="point" />
      <Robot x={188} y={364} time={time} look={0.8} mood={0.9} arms={t > 4 ? 'wave' : 'work'} />
      <Bench x={828} width={116} />
      <Pizza x={886} y={247} size={38} order={0} baked={1} steam={time} />
    </g>
  )
}

function Recipe({ time, w }: Part) {
  const t = time - at('name')
  return (
    <g>
      <Node x={150} y={452} width={226} height={76} size={28} text={w.ready} fill={color.cheese} opacity={ramp(t, 1.6)} />
      <text x={300} y={466} fontSize={42} fontWeight={700} textAnchor="middle" fill={color.inkSoft} opacity={ramp(t, 2.6)}>+</text>
      <Node x={464} y={452} width={256} height={76} size={28} text={fill(w.hundred, { n: EXAMPLES })} fill="#dff1e7" opacity={ramp(t, 3)} />
      <Arrow from={[604, 452]} to={[680, 452]} grow={ramp(t, 4)} width={6} />
      <Node x={806} y={452} width={226} height={76} size={28} text={w.mine} fill={color.leaf} ink="#fff" opacity={ramp(t, 4.6)} />
    </g>
  )
}

/** Many dials. Every example turns them by a very small amount. */
function Inside({ time }: Part) {
  const t = time - at('computer')
  const p = clamp((t - 1.6) / 5.4)
  return (
    <g>
      <Dials x={366} y={44} columns={12} rows={6} step={45} turn={(i) => Math.sin(i * 12.9) * 130 + p * (12 + (i % 5) * 4) * (i % 2 ? 1 : -1) + Math.sin(time * 9 + i) * (p > 0 && p < 1 ? 1.6 : 0)} />
      <Robot x={140} y={364} time={time} look={0.8} mood={0.8} arms="point" />
      {p > 0 && p < 1 && [0, 0.5].map((shift) => {
        const q = (time * 0.7 + shift) % 1
        return <ExampleCard key={shift} x={mix(120, 330, q)} y={mix(92, 150, q) - Math.sin(q * Math.PI) * 30} size={mix(0.95, 0.5, q)} turn={q * 14} opacity={Math.min(1, (1 - q) * 4)} />
      })}
    </g>
  )
}

function Tiny({ time, w, lang }: Part) {
  const t = time - at('computer')
  const changed = ramp(t, 3, 0.4)
  return (
    <g>
      <text x={40} y={412} fontSize={27} fontWeight={700} fill={color.ink}>{w.numbers}</text>
      {numbers.map(([before, after], i) => {
        const x = 142 + i * 226
        const up = after > before
        return (
          <g key={i}>
            <rect x={x - 102} y={430} width={204} height={84} rx={9} fill={color.track} />
            <text x={x - 14} y={484} fontSize={35} fontWeight={750} textAnchor="middle" fill={color.ink}>{formatNumber(changed > 0.5 ? after : before, lang)}</text>
            <path d={up ? 'M0 13V-13M-10-3L0-14L10-3' : 'M0-13V13M-10 3L0 14L10 3'} transform={`translate(${x + 66} 472)`} stroke={up ? color.leaf : color.sauce} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={changed} />
          </g>
        )
      })}
    </g>
  )
}

/** The menu changes every day, so the robot has to look. */
function MenuToday({ time, w }: Part) {
  const t = time - at('facts')
  const day = Math.min(3, Math.floor(Math.max(0, t) / 1.9))
  const flip = ramp(t, day * 1.9, 0.4)
  const looks = ramp(t, 5.4, 0.4)
  return (
    <g>
      <rect x={430} y={38} width={330} height={266} rx={9} fill={color.woodDark} />
      <rect x={443} y={51} width={304} height={240} rx={4} fill="#20463b" />
      <text x={595} y={92} fontSize={29} fontWeight={750} textAnchor="middle" fill="#fff">{w.today}</text>
      <g transform={`translate(595 170) scale(${0.6 + flip * 0.4})`} opacity={flip}><Pizza x={0} y={0} size={82} order={day + 1} baked={1} /></g>
      <path d="M490 246H700M530 268H660" stroke="#fff" strokeOpacity={0.6} strokeWidth={6} strokeLinecap="round" />
      <g transform="translate(856 86) scale(1.7)"><Slip x={0} y={0} text={String(12 + day)} width={56} turn={Math.sin(time * 2) * 2} /></g>
      <Robot x={270} y={364} time={time} look={looks > 0.5 ? 0.9 : 0} arms={looks > 0.5 ? 'point' : 'shrug'} mood={looks > 0.5 ? 0.9 : -0.1} />
      <Person x={96} y={364} look={2} time={time} mood={0.5} />
      <Bubble x={270} y={134} shift={-20} text={w.look} opacity={looks * during(script, time, 'facts', 'compare')} />
    </g>
  )
}

function Which({ time, w }: Part) {
  const t = time - at('facts')
  return (
    <g>
      {[[w.habit, 'Fine-tuning'], [w.menu, 'RAG']].map(([need, tool], i) => {
        const y = 420 + i * 68
        return (
          <g key={i} opacity={ramp(t, i ? 3.4 : 0.5)}>
            <Node x={220} y={y} width={360} height={54} size={27} text={need!} fill={i ? color.cheese : color.track} />
            <Arrow from={[412, y]} to={[508, y]} width={6} grow={ramp(t, i ? 4.4 : 1.1)} />
            <Node x={666} y={y} width={290} height={54} size={27} text={tool!} fill={color.counter} ink="#fff" opacity={ramp(t, i ? 4.8 : 1.5)} />
            <Mark x={858} y={y} ok r={20} opacity={ramp(t, i ? 5.4 : 2)} />
          </g>
        )
      })}
    </g>
  )
}

const compareAt = [0.4, 2.8, 5.2]

/** Three ways to help the same robot. */
function Three({ time, w }: Part) {
  const t = time - at('compare')
  const active = compareAt.findLastIndex((start) => t >= start)
  const lift = Math.abs(Math.sin(time * 2.4))
  return (
    <g>
      {['Prompt', 'RAG', 'Fine-tuning'].map((name, i) => {
        const x = 160 + i * 320
        return (
          <g key={name} opacity={t >= compareAt[i]! ? 1 : 0.4}>
            <rect x={x - 160} width={320} height={340} fill={['#fff3d6', '#dff1e7', '#f3dbe4'][i]} opacity={active === i ? 0.9 : 0.4} />
            {i > 0 && <rect x={x - 164} width={8} height={368} fill={color.ink} />}
            <circle cx={x - 118} cy={42} r={24} fill={color.ink} />
            <text x={x - 118} y={52} fontSize={29} fontWeight={750} textAnchor="middle" fill="#fff">{i + 1}</text>
            <Plate x={x + 22} y={42} size={27} text={name} fill={color.counter} />
            {i === 0 && <NotePaper x={x - 88} y={118} text={w.noteWord} width={104} height={106} size={24} lines={3} turn={Math.sin(time * 2) * 4} />}
            {i === 1 && (
              <g transform={`translate(${x + 98} 198)`}>
                <path d="M-46-34Q-22-46 0-32Q22-46 46-34V34Q22 22 0 36Q-22 22-46 34Z" fill="#fffdf6" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
                <path d="M0-32V36M-36-18Q-22-24-10-17M-36 0Q-22-6-10 1M12-17Q24-24 36-18" stroke={color.inkSoft} strokeWidth={4} fill="none" strokeLinecap="round" />
                <rect x={10} y={-6} width={28} height={13} rx={3} fill={color.cheese} />
              </g>
            )}
            <Robot x={i === 0 ? x + 36 : i === 1 ? x - 46 : x} y={364} time={time + i} size={0.92} mood={active === i ? 0.9 : 0.4} look={i === 0 ? -0.8 : i === 1 ? 0.8 : 0} arms={i === 2 ? 'hold' : 'point'}
              holding={i === 2 ? <g transform={`translate(0 ${2 - lift * 22})`}><path d="M-46 0H46" stroke="#5d7378" strokeWidth={9} strokeLinecap="round" />{[-1, 1].map((side) => <g key={side} fill={color.ink}><rect x={side * 54 - 9} y={-25} width={18} height={50} rx={5} /><rect x={side * 70 - 6} y={-17} width={12} height={34} rx={4} /></g>)}</g> : undefined} />
          </g>
        )
      })}
    </g>
  )
}

function Table({ time, w }: Part) {
  const t = time - at('compare')
  return (
    <g>
      {[[w.tell, w.first], [w.find, w.facts], [w.train, w.style]].map(([what, when], i) => {
        const x = 160 + i * 320
        return (
          <g key={i} opacity={ramp(t, compareAt[i]!)}>
            <rect x={x - 148} y={384} width={296} height={86} rx={9} fill={color.track} />
            <text fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>
              {what!.split('\n').map((line, n) => <tspan key={n} x={x} y={419 + n * 33}>{line}</tspan>)}
            </text>
            <Node x={x} y={500} width={296} height={44} size={24} text={when!} fill={i ? '#fff' : color.cheese} stroke={i ? color.muted : 'none'} />
          </g>
        )
      })}
    </g>
  )
}

function Rude({ time, w }: Part) {
  const t = time - at('bad')
  const angry = ramp(t, 3.4, 0.4)
  return (
    <g>
      <Bench x={600} width={330} />
      {Array.from({ length: 10 }, (_, i) => <ExampleCard key={i} x={(i % 2 ? 810 : 706) + Math.sin(i * 2.3) * 5} y={222 - Math.floor(i / 2) * 15} turn={Math.sin(i * 1.7) * 4} bad />)}
      {t < 3.4 && [0, 0.5].map((shift) => {
        const q = (time * 0.75 + shift) % 1
        return <ExampleCard key={shift} bad x={mix(690, 450, q)} y={mix(140, 220, q) - Math.sin(q * Math.PI) * 50} turn={-q * 20} opacity={Math.min(1, (1 - q) * 5)} />
      })}
      <g transform={`translate(${angry * Math.sin(time * 26) * 1.6} 0)`}><Robot x={410} y={364} time={time} look={angry > 0.5 ? -0.8 : 0.8} mood={mix(0.4, -1, angry)} arms={angry > 0.5 ? 'shrug' : 'work'} /></g>
      <Person x={mix(150, 118, angry)} y={364} look={1} time={time} mood={mix(0.5, -1, angry)} />
      <Bubble x={410} y={134} shift={-20} text={w.rude} size={26} opacity={angry * during(script, time, 'bad', 'worse')} />
    </g>
  )
}

function RudeChain({ time, w }: Part) {
  const t = time - at('bad')
  return (
    <g>
      <Node x={166} y={452} width={262} height={76} size={28} text={w.rudeCards} fill="#ffe3da" stroke={color.sauce} opacity={ramp(t, 0.4)} />
      <Arrow from={[308, 452]} to={[384, 452]} grow={ramp(t, 1.4)} width={6} />
      <Node x={490} y={452} width={184} height={76} size={28} text={w.practice} fill={color.cheese} opacity={ramp(t, 1.8)} />
      <Arrow from={[592, 452]} to={[660, 452]} grow={ramp(t, 3)} width={6} />
      <Node x={770} y={452} width={194} height={76} size={28} text={w.rudeRobot} fill={color.sauce} ink="#fff" opacity={ramp(t, 3.4)} />
      <Mark x={908} y={452} ok={false} r={23} opacity={ramp(t, 4)} />
    </g>
  )
}

/** Better at one thing, worse at another. */
function Trade({ time, w }: Part) {
  const t = time - at('worse')
  const tilt = (ramp(t, 1.4, 1) * 9) + Math.sin(time * 2) * 0.8
  const rad = (tilt * Math.PI) / 180
  const pan = (side: 1 | -1) => [480 + side * 262 * Math.cos(rad), 128 + side * 262 * Math.sin(rad)] as const
  return (
    <g>
      <path d="M480 110V330" stroke={color.woodDark} strokeWidth={16} strokeLinecap="round" />
      <path d="M396 352Q480 296 564 352Z" fill={color.woodDark} />
      <g transform={`rotate(${tilt} 480 128)`}><rect x={206} y={120} width={548} height={16} rx={8} fill={color.wood} /><circle cx={480} cy={128} r={16} fill={color.cheese} stroke={color.ink} strokeWidth={4} /></g>
      {([-1, 1] as const).map((side) => {
        const [x, y] = pan(side)
        const good = side < 0
        return (
          <g key={side}>
            <path d={`M${x} ${y}L${x - 76} ${y + 148}M${x} ${y}L${x + 76} ${y + 148}`} stroke={color.ink} strokeWidth={3.5} />
            <path d={`M${x - 88} ${y + 146}H${x + 88}Q${x + 60} ${y + 172} ${x} ${y + 172}T${x - 88} ${y + 146}Z`} fill={good ? color.leaf : color.sauce} />
            {good
              ? <ExampleCard x={x} y={y + 106} size={1.2} />
              : <g><rect x={x - 60} y={y + 84} width={120} height={58} rx={6} fill="#fffdf6" stroke={color.ink} strokeWidth={3} /><text x={x} y={y + 122} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>7 × 8 = ?</text></g>}
          </g>
        )
      })}
      <Plate x={96} y={40} size={24} text={w.ourStyle} fill={color.leaf} />
      <Plate x={856} y={40} size={24} text={w.other} fill={color.sauce} />
      <Robot x={94} y={364} time={time} size={0.86} look={0.8} mood={t > 2 ? -0.1 : 0.7} arms={t > 2 ? 'shrug' : 'point'} />
      <Person x={890} y={364} look={OWNER} time={time} facing={-1} mood={t > 2 ? -0.2 : 0.6} arms="down" />
    </g>
  )
}

function Scores({ time, w }: Part) {
  const t = time - at('worse')
  const X = (n: number) => (n / TESTS) * 520
  return (
    <g>
      {[scores.style, scores.other].map(([before, after], i) => {
        const y = 384 + i * 78
        const grown = ramp(t, i ? 2.6 : 1.2, 0.9)
        const up = after > before
        return (
          <g key={i}>
            <RowLabel y={y + 42}>{i ? w.other : w.ourStyle}</RowLabel>
            {[before, after].map((n, k) => (
              <g key={k}>
                <rect x={280} y={y + k * 33} width={520} height={29} rx={5} fill={color.track} />
                <rect x={280} y={y + k * 33} width={k ? X(mix(before, n, grown)) : X(n)} height={29} rx={5} fill={k ? (up ? color.leaf : color.sauce) : color.muted} opacity={k ? ramp(t, i ? 2.4 : 1, 0.3) : 1} />
                <text x={292} y={y + k * 33 + 22} fontSize={21} fontWeight={700} fill={k ? '#fff' : color.ink} opacity={k ? grown : 1}>{k ? w.after : w.before}</text>
                <text x={814} y={y + k * 33 + 23} fontSize={23} fontWeight={750} fill={color.ink} opacity={k ? grown : 1}>{n} / {TESTS}</text>
              </g>
            ))}
            <Mark x={932} y={y + 47} ok={up} r={15} opacity={grown} />
          </g>
        )
      })}
    </g>
  )
}

function Happy({ time, w }: Part) {
  const t = time - at('recap')
  return (
    <g>
      <Bench x={330} width={300} />
      <Robot x={480} y={318} time={time} look={Math.sin(time * 1.5) * 0.8} mood={1} arms="wave" />
      <Pizza x={394} y={246} size={42} order={0} baked={1} steam={time} />
      <Pizza x={570} y={246} size={42} order={1} baked={1} steam={time + 1} />
      {[[90, 0], [204, 3], [756, 2], [870, 6]].map(([x, look], i) => <Person key={x} x={x!} y={364 - Math.abs(Math.sin(time * 4 + i)) * 6} look={look!} time={time} mood={1} facing={x! < 480 ? 1 : -1} arms={i % 2 ? 'wave' : 'down'} />)}
      <Bubble x={204} y={166} shift={-10} text={w.again} opacity={ramp(t, 0.8, 0.4) * (1 - ramp(t, 2.8, 0.4))} />
      <Bubble x={540} y={178} shift={110} text={w.ours} opacity={ramp(t, 3, 0.4)} />
    </g>
  )
}

function Chain({ time, w }: Part) {
  const t = time - at('recap')
  const texts = [w.examples, w.practice, w.becomes]
  return (
    <g>
      {texts.map((text, i) => (
        <g key={i} opacity={ramp(t, 0.5 + i * 1.2)}>
          <Node x={160 + i * 320} y={452} width={226} height={76} size={29} text={text} fill={['#dff1e7', color.cheese, color.leaf][i]} ink={i === 2 ? '#fff' : color.ink} />
          {i > 0 && <Arrow from={[284 + (i - 1) * 320, 452]} to={[354 + (i - 1) * 320, 452]} width={6} />}
        </g>
      ))}
    </g>
  )
}
